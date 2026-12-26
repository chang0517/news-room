import { NextResponse } from "next/server";
import { mailReady, readToken } from "@/lib/mail";
import { addSubscriber } from "@/lib/subscribers";

export async function POST(req: Request) {
  const email = mailReady() ? readToken("confirm", new URL(req.url).searchParams.get("t")) : null;
  if (!email) return NextResponse.json({ error: "링크가 오래됐거나 잘못됐어. 다시 신청해 줘." }, { status: 400 });
  try {
    await addSubscriber(email);
  } catch (e) {
    console.error("add subscriber", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "신청을 저장하지 못했어. 잠시 뒤에 다시 눌러 줘." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
