import Link from "next/link";
import { CATEGORY_KEYS, CATEGORY_META, type Briefing } from "@/lib/schema";
import { dayLabel, itemHref } from "@/lib/briefings";

/** 최근 업데이트를 날짜별로 한눈에 */
export default function Timeline({ briefings, title }: { briefings: Briefing[]; title: string }) {
  if (!briefings.length) return null;
  return (
    <section className="timeline" aria-labelledby="tl-h">
      <h2 id="tl-h" className="sec-h">
        {title}
      </h2>
      <ol className="tl-list">
        {briefings.map((b) => (
          <li key={b.id} className="tl-day">
            <div className="tl-date">
              <Link href={`/news/briefings/${b.id}`} className="mono">
                {dayLabel(b.id)}
              </Link>
            </div>
            <div className="tl-body">
              <Link href={`/news/briefings/${b.id}`} className="tl-summary">
                {b.summary}
              </Link>
              <ul className="tl-items">
                {CATEGORY_KEYS.flatMap((k) =>
                  b.sections[k].map((it) => (
                    <li key={it.name}>
                      <Link href={itemHref(b.id, it.name)} className="tl-item" data-cat={k}>
                        <span className="cat-dot" aria-hidden="true" />
                        <span className="tl-cat">{CATEGORY_META[k].name}</span>
                        {it.name}
                      </Link>
                    </li>
                  )),
                )}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
