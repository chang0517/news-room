import { NextResponse } from "next/server";
import { getBriefings } from "@/lib/briefings";
import { emailHtml, emailSubject, emailText } from "@/lib/email";
import { MailError, SITE, listSubscribers, mailReady, makeToken, sendBatch } from "@/lib/mail";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * 새 소식이 배포되면 GitHub Actions(.github/workflows/send-mail.yml)가 바로 부르고,
 * 놓쳤을 때를 위해 Vercel Cron(vercel.json)이 한 번 더 부름. 여러 번 불려도 하루치는 한 번만 감 (Idempotency-Key).
 * 최신 소식이 20시간 안에 올라온 것일 때만 보냄 → 소식을 건너뛴 날엔 메일도 없음.
 * 미리보기: ?preview=1
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = getBriefings()[0];
  if (!b) return NextResponse.json({ sent: 0, reason: "소식 없음" });
  if (new URL(req.url).searchParams.get("preview")) {
    return new NextResponse(emailHtml(b, SITE, `${SITE}/news/subscribe/stop`), { headers: { "content-type": "text/html; charset=utf-8" } });
  }

  const ageHours = (Date.now() - Date.parse(b.publishedAt)) / 3_600_000;
  if (!(ageHours < 20)) return NextResponse.json({ sent: 0, reason: `${b.id} 소식은 새로 올라온 게 아니라서 안 보냄` });
  if (!mailReady()) return NextResponse.json({ sent: 0, reason: "RESEND_API_KEY가 없음" }, { status: 503 });

  try {
    const to = await listSubscribers();
    let sent = 0;
    for (let i = 0; i < to.length; i += 100) {
      const mails = to.slice(i, i + 100).map((email) => {
        const t = makeToken("stop", email);
        const stop = `${SITE}/news/subscribe/stop?t=${t}`;
        return {
          to: email,
          subject: emailSubject(b),
          html: emailHtml(b, SITE, stop),
          text: emailText(b, SITE, stop),
          headers: { "List-Unsubscribe": `<${SITE}/api/subscribe/stop?t=${t}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        };
      });
      if (await sendBatch(mails, `radar-${b.id}-${i / 100}`)) sent += mails.length;
    }
    return NextResponse.json({ id: b.id, subscribers: to.length, sent });
  } catch (e) {
    console.error("send briefing", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: e instanceof MailError ? e.message : "발송 실패" }, { status: 502 });
  }
}
