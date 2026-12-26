import { NextResponse } from "next/server";
import { confirmHtml, confirmSubject, confirmText, stopHtml, stopSubject, stopText } from "@/lib/email";
import { SITE, mailReady, makeToken, normalizeEmail, sendOne, shortHash } from "@/lib/mail";

const SLOT = 600_000; // 10분
// 한 곳에서 마구 누르는 것 막기 (서버 하나 안에서만 셈)
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < SLOT);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

/**
 * 신청이든 취소든 그 주소로 링크만 보냄. 링크에서 한 번 더 눌러야 처리됨 → 로그인 없이도 주소 주인만 바꿀 수 있음.
 * 구독 중인 주소인지 아닌지는 응답으로 알려 주지 않음.
 */
export async function POST(req: Request) {
  if (!mailReady()) return NextResponse.json({ error: "메일 기능을 아직 준비하고 있어." }, { status: 503 });
  if (!req.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "잘못된 요청이야." }, { status: 415 });
  const body = await req.json().catch(() => null);
  // 사람 눈에 안 보이는 칸이 채워졌으면 봇
  if (body?.website) return NextResponse.json({ ok: true });
  const email = normalizeEmail(body?.email);
  if (!email) return NextResponse.json({ error: "메일 주소를 다시 확인해 줘." }, { status: 400 });
  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "")) return NextResponse.json({ error: "너무 자주 눌렀어. 10분 뒤에 다시 해 줘." }, { status: 429 });

  // 같은 주소에는 10분에 한 통만: 만료 시각(이틀)을 10분 단위로 맞춰서 내용도 key도 같게 만듦
  const slot = Math.floor(Date.now() / SLOT);
  const use = body.stop ? "stop" : "confirm";
  const url = `${SITE}/news/subscribe/${use}?t=${makeToken(use, email, (slot + 289) * SLOT)}`;
  const mail = body.stop ? { subject: stopSubject, html: stopHtml(url), text: stopText(url) } : { subject: confirmSubject, html: confirmHtml(url), text: confirmText(url) };
  try {
    await sendOne({ to: email, ...mail }, `${use}-${slot}-${shortHash(email)}`);
  } catch (e) {
    console.error("link mail", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "메일을 못 보냈어. 잠시 뒤에 다시 해 줘." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
