import { BlobPreconditionFailedError, del, get, list, put } from "@vercel/blob";
import { normalizeEmail, tag } from "./mail";

// 비공개 Vercel Blob에 파일로 저장. 무료 한도(쓰기·목록 월 2,000번)를 아끼려고 신청자는 파일 이름에 주소를 넣어 목록 한 번으로 다 읽음.
const DIR = "subscribers/";
const pathOf = (email: string) => DIR + Buffer.from(email).toString("base64url");
const JSON_OPTS = { access: "private", contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 60 } as const;

export async function addSubscriber(email: string) {
  await put(pathOf(email), "1", { ...JSON_OPTS, contentType: "text/plain", allowOverwrite: true });
}

/** 구독을 취소하면 주소를 아예 지움 */
export const removeSubscriber = (email: string) => del(pathOf(email));

export async function listSubscribers() {
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: DIR, limit: 1000, cursor });
    for (const b of page.blobs) {
      const email = normalizeEmail(Buffer.from(b.pathname.slice(DIR.length), "base64url").toString());
      if (email) out.push(email);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort();
}

const DAILY_LINKS = 100;
/** 확인·취소 링크 메일을 보내도 되는지. 같은 주소엔 slot마다 한 통, 전체로는 하루 100통까지 (Gmail 하루 한도 500통을 지키려고) */
export async function claimLink(use: string, email: string, slot: number): Promise<"ok" | "already" | "full"> {
  const dir = `links/${use}/${new Date().toISOString().slice(0, 10)}/`;
  const name = `${dir}${slot}-${tag(email)}`;
  const { blobs } = await list({ prefix: dir, limit: DAILY_LINKS });
  if (blobs.some((b) => b.pathname === name)) return "already";
  if (blobs.length >= DAILY_LINKS) return "full";
  await put(name, "1", { ...JSON_OPTS, contentType: "text/plain", allowOverwrite: true, ttlDays: 1 });
  return "ok";
}
export const releaseLink = async (use: string, email: string, slot: number) => del(`links/${use}/${new Date().toISOString().slice(0, 10)}/${slot}-${tag(email)}`);

/** 하루치 발송 기록. busyUntil 동안은 다른 호출이 끼어들지 못함 */
export type SendLog = { done: string[]; finished: boolean; busyUntil: number };

export async function readLog(id: string) {
  const r = await get(`sent/${id}`, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return { log: (await new Response(r.stream).json()) as SendLog, etag: r.blob.etag };
}

/** 그 사이 다른 호출이 먼저 썼으면 null */
export async function writeLog(id: string, log: SendLog, etag?: string) {
  try {
    const r = await put(`sent/${id}`, JSON.stringify(log), { ...JSON_OPTS, ttlDays: 3, ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }) });
    return r.etag;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError) return null;
    if (!etag && (await readLog(id))) return null;
    throw e;
  }
}
