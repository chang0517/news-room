"use client";

import { useState } from "react";

/** 메일 링크로 들어온 화면의 확인 버튼. 메일 보안 검사기가 링크를 미리 열어도 처리되지 않게, 눌러야만 실행 */
export default function TokenAction({ api, label, done }: { api: string; label: string; done: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function run() {
    setState("busy");
    setError("");
    try {
      const res = await fetch(`${api}?t=${encodeURIComponent(new URLSearchParams(location.search).get("t") ?? "")}`, { method: "POST" });
      if (res.ok) return setState("done");
      setError((await res.json().catch(() => null))?.error ?? "처리하지 못했어. 다시 눌러 줘.");
    } catch {
      setError("인터넷 연결을 확인하고 다시 눌러 줘.");
    }
    setState("idle");
  }

  if (state === "done") return <p role="status"><strong>{done}</strong></p>;
  return (
    <>
      <button type="button" className="btn" onClick={run} disabled={state === "busy"}>
        {label}
      </button>
      {error ? (
        <p className="sub-error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
