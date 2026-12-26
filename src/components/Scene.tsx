"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Scene as SceneData } from "@/lib/schema";
import SceneIcon from "./SceneIcon";

const STEP_MS = 3200;

/** 눌러 가며 보는 그림: 누가 → 누구에게 → 무슨 일. 화면에 들어오면 한 번 저절로 움직임 */
export default function Scene({ scene, title }: { scene: SceneData; title: string }) {
  const [tab, setTab] = useState(0);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touched = useRef(false);

  const steps = scene.tabs[tab].steps;
  const step = steps[i];
  const n = scene.actors.length;
  const x = (k: number) => ((k + 0.5) / n) * 100;
  const self = step.from === step.to;
  const last = i === steps.length - 1 && tab === scene.tabs.length - 1;

  useEffect(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !touched.current) {
          touched.current = true;
          setPlaying(true);
        } else if (!e.isIntersecting) setPlaying(false);
      },
      { threshold: 0.6 },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  function next() {
    if (i < steps.length - 1) setI(i + 1);
    else if (tab < scene.tabs.length - 1) go(tab + 1, 0);
    else go(0, 0);
  }
  function go(t: number, s: number) {
    setTab(t);
    setI(s);
  }

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => (last ? setPlaying(false) : next()), STEP_MS);
    return () => clearTimeout(id);
  });

  const manual = (f: () => void) => () => {
    touched.current = true;
    setPlaying(false);
    f();
  };

  // 지금까지 일어난 일로 등장인물 상태를 정함
  const tone = (k: number) => {
    let t: string | undefined;
    for (const s of steps.slice(0, i + 1)) if (s.to === k && s.tone) t = s.tone;
    return t;
  };

  return (
    <figure className="scene" ref={root} aria-label={`${title}, 그림으로 보기`}>
      {scene.tabs.length > 1 ? (
        <div className="seg" role="group" aria-label="상황 바꿔 보기">
          {scene.tabs.map((t, k) => (
            <button key={t.name} type="button" aria-pressed={k === tab} onClick={manual(() => go(k, 0))}>
              {t.name}
            </button>
          ))}
        </div>
      ) : (
        <p className="scene-title">{scene.tabs[0].name}</p>
      )}

      <div className="stage" key={`${tab}-${i}`} data-tone={step.tone} style={{ "--a": `${x(step.from)}%`, "--b": `${x(step.to)}%` } as CSSProperties}>
        {self ? null : (
          <span
            className="path"
            data-back={step.to < step.from ? "" : undefined}
            style={{ left: `${Math.min(x(step.from), x(step.to))}%`, width: `${Math.abs(x(step.to) - x(step.from))}%` }}
          />
        )}
        <span className="packet" data-self={self ? "" : undefined}>
          {step.label}
        </span>
        <ul className="actors">
          {scene.actors.map((a, k) => (
            <li key={a.name} data-on={k === step.from || k === step.to ? "" : undefined} data-to={k === step.to ? "" : undefined} data-tone={tone(k)}>
              <span className="face">
                <SceneIcon name={a.icon} />
              </span>
              {a.name}
            </li>
          ))}
        </ul>
      </div>

      <p className="scene-text" aria-live={playing ? "off" : "polite"}>
        {step.text}
      </p>

      <div className="scene-ctl">
        <button type="button" className="scene-play" onClick={manual(() => (playing ? undefined : (last && go(0, 0), setPlaying(true))))} aria-label={playing ? "멈추기" : "저절로 넘기기"}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" : "M8 5l11 7-11 7z"} />
          </svg>
        </button>
        <ol>
          {steps.map((s, k) => (
            <li key={s.label + k}>
              <button type="button" aria-label={`${k + 1}단계: ${s.label}`} aria-current={k === i ? "step" : undefined} data-done={k < i ? "" : undefined} onClick={manual(() => setI(k))}>
                {k + 1}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="scene-next" onClick={manual(next)}>
          {last ? "처음부터" : i === steps.length - 1 ? scene.tabs[tab + 1].name : "다음"}
        </button>
      </div>
    </figure>
  );
}
