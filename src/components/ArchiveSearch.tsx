"use client";

import { useMemo, useState } from "react";
import { TOPIC_KEYS, TOPICS, topicOf, type TopicKey } from "@/lib/topics";
import DayList, { type Day } from "./DayList";

/** hay[i][j] = days[i].rows[j]의 검색용 글자 */
export default function ArchiveSearch({ days, hay }: { days: Day[]; hay: string[][] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<TopicKey | "all">("all");

  const counts = useMemo(() => {
    const c: Partial<Record<TopicKey, number>> = {};
    for (const d of days) for (const r of d.rows) {
      const t = topicOf(r.category);
      c[t] = (c[t] ?? 0) + 1;
    }
    return c;
  }, [days]);

  const shown = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return days
      .map((d, i) => ({
        ...d,
        rows: d.rows.filter((r, j) => (cat === "all" || topicOf(r.category) === cat) && terms.every((t) => hay[i][j].includes(t))),
      }))
      .filter((d) => d.rows.length);
  }, [q, cat, days, hay]);

  const total = shown.reduce((n, d) => n + d.rows.length, 0);

  return (
    <>
      <section className="finder" aria-label="소식 찾기">
        <label htmlFor="archive-q" className="sr-only">
          검색어
        </label>
        <input
          id="archive-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="이름이나 단어로 찾기 (예: 폐쇄망, Qwen, 패치)"
          autoComplete="off"
        />
        <div className="chips" role="group" aria-label="분류">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")}>
            전체
          </button>
          {TOPIC_KEYS.filter((k) => counts[k]).map((k) => (
            <button key={k} type="button" data-topic={k} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {TOPICS[k].name} <small>{counts[k]}</small>
            </button>
          ))}
        </div>
      </section>
      <p className="found" aria-live="polite">
        {total ? `${total}건` : "맞는 소식이 없어. 더 짧은 단어로 찾아봐."}
      </p>
      <DayList days={shown} />
    </>
  );
}
