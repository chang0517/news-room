"use client";

import Link from "next/link";
import { useState } from "react";
import { TOPICS, type TopicKey } from "@/lib/topics";

export type Blip = { href: string; name: string; topic: TopicKey; label: string; x: number; y: number; fresh: boolean };
export type Sector = { topic: TopicKey; x: number; y: number };

/** 가운데일수록 최근 소식, 방향은 주제 */
export default function Radar({ blips, sectors, spokes }: { blips: Blip[]; sectors: Sector[]; spokes: { x: number; y: number }[] }) {
  const [on, setOn] = useState(blips[0]);
  return (
    <figure className="radar">
      <div className="radar-dish">
        <div className="radar-sweep" aria-hidden="true" />
        <svg viewBox="-230 -230 460 460" role="group" aria-label="최근 소식 레이더">
          <g className="radar-grid" aria-hidden="true">
            {[66, 132, 198].map((r) => (
              <circle key={r} r={r} />
            ))}
            {spokes.map((s) => (
              <line key={`${s.x},${s.y}`} x2={s.x} y2={s.y} />
            ))}
          </g>
          {sectors.map((s) => (
            <text key={s.topic} x={s.x} y={s.y} data-topic={s.topic} className="radar-label">
              {TOPICS[s.topic].short}
            </text>
          ))}
          {blips.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="blip"
              data-topic={b.topic}
              data-on={b === on ? "" : undefined}
              data-fresh={b.fresh ? "" : undefined}
              aria-label={`${b.name}, ${b.label}`}
              onMouseEnter={() => setOn(b)}
              onFocus={() => setOn(b)}
            >
              <circle cx={b.x} cy={b.y} r="15" className="blip-hit" />
              <circle cx={b.x} cy={b.y} r={b.fresh ? 9 : 6.5} className="blip-dot" />
            </Link>
          ))}
        </svg>
      </div>
      <figcaption>
        <Link href={on.href} data-topic={on.topic}>
          <strong>{on.name}</strong>
          <span>
            {TOPICS[on.topic].name}, {on.label}
          </span>
        </Link>
        <small>가운데로 갈수록 최근 소식이야</small>
      </figcaption>
    </figure>
  );
}
