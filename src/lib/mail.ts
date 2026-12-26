import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// 메일 신청·발송. 신청자 목록은 Resend의 Contacts에 있음 (따로 DB 없음).
// 필요한 환경 변수: RESEND_API_KEY(Full access), CRON_SECRET. 나머지는 기본값이 있음.
export const SITE = (process.env.SITE_URL ?? "https://mini-project.co.kr").replace(/\/$/, "");
const FROM = process.env.MAIL_FROM ?? "외부 신기술 레이더 <radar@mini-project.co.kr>";
const API = process.env.RESEND_BASE_URL ?? "https://api.resend.com";

export const mailReady = () => !!process.env.RESEND_API_KEY && !!process.env.CRON_SECRET;

export type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

export class MailError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(`Resend ${status} ${code}`);
  }
}

async function call(method: string, path: string, body?: unknown, key?: string) {
  const res = await fetch(API + path, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok) throw new MailError(res.status, String(data?.name ?? data?.message ?? ""));
  return data;
}

/** 보낸 적 있는 key면 다시 보내지 않고 false (Resend가 24시간 기억) */
async function once(path: string, body: unknown, key: string) {
  try {
    await call("POST", path, body, key);
    return true;
  } catch (e) {
    // 같은 key인데 내용만 달라졌거나(그 사이 신청자가 바뀜) 지금 막 보내는 중 = 다시 안 보냄
    if (e instanceof MailError && e.status === 409 && e.code.includes("idempotent")) return false;
    throw e;
  }
}

export const sendOne = (m: Mail, key: string) => once("/emails", { from: FROM, ...m, to: [m.to] }, key);
export const sendBatch = (ms: Mail[], key: string) => once("/emails/batch", ms.map((m) => ({ from: FROM, ...m, to: [m.to] })), key);

export async function listSubscribers() {
  const out: string[] = [];
  let after = "";
  for (;;) {
    const page = await call("GET", `/contacts?limit=100${after ? `&after=${encodeURIComponent(after)}` : ""}`);
    const list = page.data as { id: string; email: string; unsubscribed: boolean }[];
    for (const c of list) if (!c.unsubscribed) out.push(c.email);
    if (!page.has_more || !list.length) return out.sort();
    after = list[list.length - 1].id;
  }
}

export async function addSubscriber(email: string) {
  try {
    await call("PATCH", `/contacts/${encodeURIComponent(email)}`, { unsubscribed: false });
  } catch (e) {
    if (!(e instanceof MailError) || e.status !== 404) throw e;
    await call("POST", "/contacts", { email, unsubscribed: false });
  }
}

/** 구독을 취소하면 주소를 아예 지움 */
export async function removeSubscriber(email: string) {
  try {
    await call("DELETE", `/contacts/${encodeURIComponent(email)}`);
  } catch (e) {
    if (!(e instanceof MailError) || e.status !== 404) throw e;
  }
}

export function normalizeEmail(v: unknown) {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  return s.length <= 254 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(s) ? s : null;
}

// 메일 링크에 넣는 서명된 표. 용도(confirm/stop)를 섞어 쓸 수 없음.
type Use = "confirm" | "stop";
const sign = (use: Use, body: string) => createHmac("sha256", process.env.CRON_SECRET!).update(`${use}:${body}`).digest("base64url");

export function makeToken(use: Use, email: string, expires = 0) {
  const body = Buffer.from(JSON.stringify([email, expires])).toString("base64url");
  return `${body}.${sign(use, body)}`;
}

export function readToken(use: Use, token: unknown): string | null {
  if (typeof token !== "string" || token.length > 1000) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(use, body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const [email, expires] = JSON.parse(Buffer.from(body, "base64url").toString());
    return expires && Date.now() > expires ? null : normalizeEmail(email);
  } catch {
    return null;
  }
}

export const shortHash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);
