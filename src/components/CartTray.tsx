"use client";

import { useRef, useState } from "react";
import { setCart, toggleCart, useCart } from "@/lib/cart";
import { UNPACK, askClaude, packCommands, pcCommands, type Pick } from "@/lib/install";

const TABS = [
  { key: "pc", name: "내 PC에 설치" },
  { key: "ask", name: "Claude에게 맡기기" },
  { key: "pack", name: "폐쇄망에 가져가기" },
] as const;

function Copy({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState("");
  const pre = useRef<HTMLPreElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("복사했어");
    } catch {
      // 복사가 막힌 브라우저: 글자를 선택해 둠
      if (pre.current) getSelection()?.selectAllChildren(pre.current);
      setState("선택해 뒀어. 직접 복사해 줘");
    }
    setTimeout(() => setState(""), 2500);
  }
  return (
    <div className="copy">
      <pre className="cmd" ref={pre} tabIndex={0} aria-label={label}>
        <code>{text}</code>
      </pre>
      <button type="button" className="btn" onClick={copy}>
        <span aria-live="polite">{state || "복사"}</span>
      </button>
    </div>
  );
}

/** 담은 skill 막대 + 설치 명령 창 */
export default function CartTray({ all }: { all: Pick[] }) {
  const cart = useCart();
  const picks = all.filter((p) => cart.includes(p.slug));
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pc");
  if (!picks.length) return null;

  const manual = picks.filter((p) => p.apply.manual);
  const pc = pcCommands(picks);
  const pack = packCommands(picks);
  const blocked = picks.filter((p) => p.airgap === "불가");

  return (
    <>
      <div className="tray" role="region" aria-label="담은 skill">
        <div className="wrap tray-in">
          <strong aria-live="polite">{picks.length}개 담음</strong>
          <span className="tray-names">{picks.map((p) => p.name.split(" (")[0]).join(", ")}</span>
          <button type="button" className="tray-clear" onClick={() => setCart([])}>
            비우기
          </button>
          <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>
            설치 명령 만들기
          </button>
        </div>
      </div>

      <dialog ref={dialog} className="sheet" aria-labelledby="sheet-h" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className="sheet-in">
          <header>
            <h2 id="sheet-h">담은 skill {picks.length}개 설치하기</h2>
            <button type="button" className="tray-clear" onClick={() => dialog.current?.close()}>
              닫기
            </button>
          </header>
          <ul className="sheet-picks">
            {picks.map((p) => (
              <li key={p.slug}>
                {p.name.split(" (")[0]}
                <button type="button" aria-label={`${p.name} 빼기`} onClick={() => toggleCart(p.slug)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
          <div className="seg" role="group" aria-label="설치 방법">
            {TABS.map((t) => (
              <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)}>
                {t.name}
              </button>
            ))}
          </div>

          {tab === "pc" ? (
            <>
              {pc.length ? (
                <>
                  <p>터미널에 붙여 넣으면 차례대로 설치돼. Claude Code와 Node.js가 깔려 있어야 하고, 끝나면 Claude Code를 새로 열어 줘.</p>
                  <Copy text={pc.join("\n")} label="설치 명령" />
                </>
              ) : null}
              <Manual list={manual} />
            </>
          ) : null}

          {tab === "ask" ? (
            <>
              <p>내 PC에서 돌아가는 Claude Code에 붙여 넣으면, 내용을 먼저 살펴보고 설치까지 해 줘.</p>
              <Copy text={askClaude(picks)} label="Claude에게 보낼 글" />
            </>
          ) : null}

          {tab === "pack" ? (
            <>
              {pack.length ? (
                <ol className="steps">
                  <li>
                    인터넷 되는 PC에서 실행하면 <code>skills-pack.tar.gz</code> 파일 하나가 생겨.
                    <Copy text={pack.join("\n")} label="묶는 명령" />
                  </li>
                  <li>회사 절차대로 보안 검사를 받고 파일을 반입해.</li>
                  <li>
                    사내 PC에서 파일이 있는 폴더를 열고 풀면 Claude Code의 skill 폴더에 들어가.
                    <Copy text={UNPACK} label="푸는 명령" />
                  </li>
                </ol>
              ) : (
                <p>담은 것 중에 파일로 묶어 갈 수 있는 게 없어.</p>
              )}
              {blocked.length ? <p className="muted">{blocked.map((p) => p.name).join(", ")}: 인터넷이 있어야 돌아가서 뺐어.</p> : null}
              {manual.length ? <p className="muted">{manual.map((p) => p.name).join(", ")}: 묶음에 안 들어가. 각 상세 페이지의 폐쇄망 설명을 봐 줘.</p> : null}
            </>
          ) : null}
        </div>
      </dialog>
    </>
  );
}

function Manual({ list }: { list: Pick[] }) {
  if (!list.length) return null;
  return (
    <div className="manual">
      <h3>이건 하나씩 해야 해</h3>
      {list.map((p) => (
        <div key={p.slug}>
          <p>
            <b>{p.name}</b> {p.apply.note}
          </p>
          <Copy text={p.apply.manual!.join("\n")} label={`${p.name} 설치 명령`} />
        </div>
      ))}
    </div>
  );
}
