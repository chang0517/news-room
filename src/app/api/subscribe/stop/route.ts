import { NextResponse } from "next/server";
import { mailReady, readToken } from "@/lib/mail";
import { removeSubscriber } from "@/lib/subscribers";

/** 화면의 버튼과, 메일 앱의 "수신 거부" 버튼(List-Unsubscribe-Post)이 같이 씀 */
export async function POST(req: Request) {
  const email = mailReady() ? readToken("stop", new URL(req.url).searchParams.get("t")) : null;
  if (!email) return NextResponse.json({ error: "링크가 잘못됐어. 최근에 받은 메일의 링크로 다시 해 줘." }, { status: 400 });
  try {
    await removeSubscriber(email);
  } catch (e) {
    console.error("remove subscriber", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "지우지 못했어. 잠시 뒤에 다시 눌러 줘." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
