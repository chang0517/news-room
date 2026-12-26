import { NextResponse } from "next/server";
import { getBriefings } from "@/lib/briefings";
import type { Briefing } from "@/lib/schema";
import { emailHtml, emailSubject, emailText } from "@/lib/email";
import { SITE, mailReady, makeToken, openMailer, tag } from "@/lib/mail";
import { listSubscribers, readLog, writeLog, type SendLog } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * 새 소식이 배포되면 GitHub Actions(.github/workflows/send-mail.yml)가 바로 부르고,
 * 놓쳤을 때를 위해 Vercel Cron(vercel.json)이 한 번 더 부름. 누구에게 보냈는지 적어 두므로 여러 번 불려도 한 사람에게 한 번만 감.
 * 45초 안에 다 못 보내면 left를 돌려주고, 다시 부르면 이어서 보냄.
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
  if (!mailReady()) return NextResponse.json({ sent: 0, reason: "메일 설정 전" }, { status: 503 });

  const start = Date.now();
  const mailer = openMailer();
  try {
    const to = await listSubscribers();
    if (!to.length) return NextResponse.json({ id: b.id, sent: 0, left: 0, reason: "신청자 없음" });

    const prev = await readLog(b.id);
    if (prev?.log.finished) return NextResponse.json({ id: b.id, sent: 0, left: 0, reason: "이미 보냄" });
    if (prev && prev.log.busyUntil > start) return NextResponse.json({ id: b.id, sent: 0, left: 0, reason: "지금 보내는 중" });
    const log: SendLog = { done: prev?.log.done ?? [], finished: false, busyUntil: start + 90_000 };
    let etag = await writeLog(b.id, log, prev?.etag);
    if (!etag) return NextResponse.json({ id: b.id, sent: 0, left: 0, reason: "지금 보내는 중" });

    const done = new Set(log.done);
    const todo = to.filter((email) => !done.has(tag(email)));
    let sent = 0;
    let failed = 0;
    let i = 0;
    // 15명씩 보내고 기록. 한 묶음이 전부 실패하면(비밀번호·하루 한도 문제) 멈춤
    for (; i < todo.length && Date.now() - start < 35_000; i += 15) {
      const group = todo.slice(i, i + 15);
      const results = await Promise.allSettled(group.map((email) => mailer.send(mailFor(b, email))));
      const good = group.filter((_, n) => results[n].status === "fulfilled");
      const bad = results.find((r) => r.status === "rejected");
      if (bad) console.error("send briefing", (bad.reason as { code?: string })?.code, (bad.reason as { responseCode?: number })?.responseCode);
      sent += good.length;
      failed += group.length - good.length;
      log.done.push(...good.map(tag));
      const next = await writeLog(b.id, log, etag);
      if (!next) throw new Error("발송 기록이 겹침");
      etag = next;
      if (!good.length) break;
    }
    const left = Math.max(0, todo.length - i);
    log.finished = left === 0 && failed === 0;
    log.busyUntil = 0;
    await writeLog(b.id, log, etag);
    return NextResponse.json({ id: b.id, subscribers: to.length, sent, failed, left }, { status: failed && !sent ? 502 : 200 });
  } catch (e) {
    console.error("send briefing", (e as Error)?.name, (e as Error)?.message);
    return NextResponse.json({ error: "발송 실패" }, { status: 502 });
  } finally {
    mailer.close();
  }
}

function mailFor(b: Briefing, email: string) {
  const t = makeToken("stop", email);
  const stop = `${SITE}/news/subscribe/stop?t=${t}`;
  return {
    to: email,
    subject: emailSubject(b),
    html: emailHtml(b, SITE, stop),
    text: emailText(b, SITE, stop),
    headers: { "List-Unsubscribe": `<${SITE}/api/subscribe/stop?t=${t}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}
