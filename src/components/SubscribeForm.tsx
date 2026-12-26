"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

/** stop이면 구독 취소 링크를 메일로 보내 주는 칸 */
export default function SubscribeForm({ stop = false }: { stop?: boolean }) {
  const id = stop ? "stop-email" : "sub-email";
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const website = new FormData(e.currentTarget).get("website");
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, website, stop }) });
      if (res.ok) return setState("done");
      setError((await res.json().catch(() => null))?.error ?? "보내지 못했어. 잠시 뒤에 다시 해 줘.");
    } catch {
      setError("인터넷 연결을 확인하고 다시 해 줘.");
    }
    setState("idle");
  }

  if (state === "done") {
    return (
      <p className="sub-done" role="status">
        <strong>{email}로 {stop ? "구독 취소 메일" : "확인 메일"}을 보냈어.</strong> 메일 속 버튼을 눌러야 {stop ? "취소가" : "신청이"} 끝나. 안 보이면 스팸함도 봐 줘.
      </p>
    );
  }
  return (
    <form className="sub" onSubmit={submit}>
      <label htmlFor={id}>{stop ? "구독 취소할 메일 주소" : "매일 아침 새 소식을 메일로 받기"}</label>
      <div className="sub-row">
        <input id={id} name="email" type="email" required autoComplete="email" placeholder="메일 주소" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        <button type="submit" className="btn" disabled={state === "busy"}>
          {state === "busy" ? "보내는 중" : stop ? "취소 링크 받기" : "신청하기"}
        </button>
      </div>
      {error ? (
        <p className="sub-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="sub-note">
        {stop ? (
          "이 주소로 취소 링크를 보내 줄게. 다른 사람이 마음대로 취소하지 못하게 하려는 거야."
        ) : (
          <>
            회원가입은 없어. 신청하면 메일 주소를 소식 발송에 쓰는 데 동의하는 거야. <Link href="/news/subscribe">주소를 다루는 법·구독 취소</Link>
          </>
        )}
      </p>
    </form>
  );
}
