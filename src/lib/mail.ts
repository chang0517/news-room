import { createHmac, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";

// 메일 발송(Gmail)과 링크 서명. 신청자 목록은 subscribers.ts.
// 필요한 환경 변수: GMAIL_USER, GMAIL_APP_PASSWORD, CRON_SECRET + 비공개 Vercel Blob 저장소 연결
export const SITE = (process.env.SITE_URL ?? "https://mini-project.co.kr").replace(/\/$/, "");

export const mailReady = () =>
  !!process.env.GMAIL_USER && !!process.env.GMAIL_APP_PASSWORD && !!process.env.CRON_SECRET && !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

/** 연결을 재사용하는 발송기. 다 쓰면 close() */
export function openMailer() {
  const user = process.env.GMAIL_USER!.trim();
  const auth = { user, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s/g, "") };
  const timeouts = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 };
  // SMTP_TEST_PORT는 내 컴퓨터의 가짜 서버로 시험할 때만
  const test = process.env.SMTP_TEST_PORT;
  const server = test ? { host: "127.0.0.1", port: Number(test), secure: false, ignoreTLS: true } : { host: "smtp.gmail.com", port: 465, secure: true };
  const t = nodemailer.createTransport({ pool: true, maxConnections: 3, maxMessages: 100, ...server, ...timeouts, auth });
  return {
    send: (m: Mail) => t.sendMail({ from: { name: "외부 신기술 레이더", address: user }, ...m }),
    close: () => t.close(),
  };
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

/** 되돌릴 수 없는 이름표. 누구에게 보냈는지 적어 둘 때 주소 대신 씀 */
export const tag = (s: string) => createHmac("sha256", process.env.CRON_SECRET!).update(`tag:${s}`).digest("hex").slice(0, 32);
