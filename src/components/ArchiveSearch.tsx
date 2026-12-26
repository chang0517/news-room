"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORY_KEYS, CATEGORY_META, type CategoryKey } from "@/lib/schema";
import type { IndexedItem } from "@/lib/briefings";

export default function ArchiveSearch({ items }: { items: IndexedItem[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryKey | "all">("all");

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length && cat === "all") return [];
    return items.filter((it) => {
      if (cat !== "all" && it.category !== cat) return false;
      const b = it.build;
      const hay = [
        it.name,
        it.org,
        it.what,
        it.idea,
        b?.how,
        b?.difficulty ? `난이도 ${b.difficulty}` : "",
        b?.airgap ? `폐쇄망 ${b.airgap}` : "",
        b?.airgapNote,
        ...(it.signals ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [q, cat, items]);

  const active = q.trim() || cat !== "all";

  return (
    <section className="search-box" aria-label="항목 검색">
      <div className="search-row">
        <label htmlFor="archive-q" className="sr-only">
          검색어
        </label>
        <div className="search-input">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="archive-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="예: 폐쇄망, 온프레미스, Qwen, 에이전트 권한"
            autoComplete="off"
          />
        </div>
        <div className="filter" role="group" aria-label="분류 필터">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")}>
            전체
          </button>
          {CATEGORY_KEYS.map((k) => (
            <button key={k} type="button" data-cat={k} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {CATEGORY_META[k].emoji} {CATEGORY_META[k].name}
            </button>
          ))}
        </div>
      </div>

      {active ? (
        <div className="results" aria-live="polite">
          <p className="results-n mono">{results.length}개 찾음</p>
          {results.length ? (
            <ul className="result-list">
              {results.map((it) => (
                <li key={`${it.briefingId}-${it.name}`}>
                  <Link href={`/news/briefings/${it.briefingId}/${it.anchor}`} className="result">
                    <span className="cat-tag" data-cat={it.category}>
                      {CATEGORY_META[it.category].emoji} {CATEGORY_META[it.category].name}
                    </span>
                    <strong>{it.name}</strong>
                    <span className="result-what">{it.what}</span>
                    <span className="result-week mono">{it.period}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="none">맞는 항목이 없어. 더 짧은 단어로 찾아봐.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
