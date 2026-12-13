import { NextResponse } from "next/server";
import { getBriefing, getBriefings } from "@/lib/briefings";
import { emailHtml, emailSubject, emailText } from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * Vercel Cron이 월요일 09:00 KST(vercel.json)에 부름.
 * 최신 브리핑이 최근 36시간 안에 올라왔을 때만 메일을 보냄 → 예약 작업이 실패한 주에 지난 브리핑을 또 보내지 않음.
 *
 * 필요한 환경 변수: CRON_SECRET, RESEND_API_KEY, MAIL_FROM, MAIL_TO(쉼표로 여러 명), SITE_URL
 * 미리보기: /api/cron/send-briefing?preview=1 (Authorization: Bearer CRON_SECRET)
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const b = id ? getBriefing(id) : getBriefings()[0];
  if (!b) return NextResponse.json({ sent: false, reason: "브리핑 없음" });

  const site = process.env.SITE_URL ?? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? url.host}`;

  if (url.searchParams.get("preview")) {
    return new NextResponse(emailHtml(b, site), { headers: { "content-type": "text/html; charset=utf-8" } });
  }

  const ageHours = (Date.now() - Date.parse(b.publishedAt)) / 3_600_000;
  if (!id && ageHours > 36) {
    return NextResponse.json({ sent: false, reason: `최신 브리핑(${b.id})이 ${Math.round(ageHours)}시간 전 것이라 안 보냄` });
  }

  const { RESEND_API_KEY, MAIL_FROM, MAIL_TO } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM || !MAIL_TO) {
    return NextResponse.json({ sent: false, reason: "RESEND_API_KEY, MAIL_FROM, MAIL_TO 환경 변수가 필요함" }, { status: 500 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: MAIL_TO.split(",").map((s) => s.trim()).filter(Boolean),
      subject: emailSubject(b),
      html: emailHtml(b, site),
      text: emailText(b, site),
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ sent: false, status: res.status, error: await res.text() }, { status: 502 });
  }
  return NextResponse.json({ sent: true, id: b.id });
}
