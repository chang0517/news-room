"use client";

import Link from "next/link";
import { useState } from "react";
import { setCart, useCart } from "@/lib/cart";
import { SKILL_GROUPS, SKILL_GROUP_META, SKILL_SETS, type SkillGroup } from "@/lib/skillSchema";
import AddButton from "./AddButton";
import Scene from "./Scene";
import type { Scene as SceneData } from "@/lib/schema";

export type ShopSkill = {
  slug: string;
  name: string;
  repo: string;
  group: SkillGroup;
  pick: boolean;
  short: string;
  say?: string;
  useCases: string[];
  airgap: string;
  stars: string | null;
  canAdd: boolean;
  scene?: SceneData;
};

export default function SkillShop({ skills }: { skills: ShopSkill[] }) {
  const [group, setGroup] = useState<SkillGroup | "all" | "pick">("all");
  const cart = useCart();
  const shown = skills.filter((s) => group === "all" || (group === "pick" ? s.pick : s.group === group));

  return (
    <>
      <section aria-labelledby="sets-h" className="sets">
        <h2 id="sets-h">뭘 하고 싶어? 묶음으로 담기</h2>
        <ul>
          {SKILL_SETS.map((set) => {
            const on = set.slugs.every((s) => cart.includes(s));
            return (
              <li key={set.name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCart(on ? cart.filter((s) => !set.slugs.includes(s)) : [...cart, ...set.slugs])}
                >
                  <strong>{set.name}</strong>
                  <span>{set.desc}</span>
                  <em>{on ? "담았어" : `${set.slugs.length}개 담기`}</em>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="all-h">
        <h2 id="all-h" className="shop-h">
          하나씩 보고 담기
        </h2>
        <div className="chips" role="group" aria-label="용도">
          <button type="button" aria-pressed={group === "all"} onClick={() => setGroup("all")}>
            전체
          </button>
          <button type="button" aria-pressed={group === "pick"} onClick={() => setGroup("pick")}>
            처음이면 이것부터
          </button>
          {SKILL_GROUPS.map((g) => (
            <button key={g} type="button" data-group={g} aria-pressed={group === g} onClick={() => setGroup(g)}>
              {SKILL_GROUP_META[g].name}
            </button>
          ))}
        </div>
        <ul className="shop">
          {shown.map((s) => (
            <li key={s.slug} className="card" data-group={s.group} data-in={cart.includes(s.slug) ? "" : undefined}>
              <p className="card-group">{SKILL_GROUP_META[s.group].name}</p>
              <h3>
                <Link href={`/news/skills/${s.slug}`}>{s.name}</Link>
              </h3>
              <p className="card-short">{s.short}</p>
              {s.say ? (
                <>
                  <p className="card-say">이렇게 말하면 돼</p>
                  <p className="bubble">{s.say}</p>
                </>
              ) : null}
              <More>
                {s.scene ? <Scene scene={s.scene} title={s.name} /> : null}
                <p className="card-when">이럴 때 써</p>
                <ul className="dots">
                  {s.useCases.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
                <Link href={`/news/skills/${s.slug}`} className="more">
                  자세히 보기
                </Link>
              </More>
              <div className="card-foot">
                <span className="tag" data-airgap={s.airgap}>
                  폐쇄망 {s.airgap}
                </span>
                {s.stars ? <span className="muted">★ {s.stars}</span> : null}
                {s.canAdd ? (
                  <AddButton slug={s.slug} name={s.name} />
                ) : (
                  <a href={`https://github.com/${s.repo}`} target="_blank" rel="noopener noreferrer" className="add">
                    목록 열기
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** 열었을 때만 안을 그림 */
function More({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>그림으로 보기</summary>
      {open ? children : null}
    </details>
  );
}
