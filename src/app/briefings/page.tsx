import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_META } from "@/lib/schema";
import { allItems, getBriefings, itemCount, periodLabel, weekNumber } from "@/lib/briefings";
import ArchiveSearch from "@/components/ArchiveSearch";

export const metadata: Metadata = { title: "지난 브리핑·검색" };

export default function Archive() {
  const briefings = getBriefings();
  const items = allItems();

  return (
    <div className="wrap page">
      <header className="page-head">
        <p className="eyebrow mono">Archive</p>
        <h1 className="page-title">지난 브리핑·검색</h1>
        <p className="page-desc">
          지금까지 {briefings.length}주, 항목 {items.length}개가 쌓여 있어. 이름·설명·활용 아이디어 전체에서 찾아.
        </p>
      </header>

      <ArchiveSearch items={items} />

      <section aria-labelledby="weeks-h" className="weeks">
        <h2 id="weeks-h" className="sec-h">
          주별 브리핑
        </h2>
        <ol className="week-list">
          {briefings.map((b, i) => (
            <li key={b.id}>
              <Link href={i === 0 ? "/" : `/briefings/${b.id}`} className="week-row">
                <span className="week-id mono">
                  W{String(weekNumber(b.period.end)).padStart(2, "0")}
                  <small>{periodLabel(b)}</small>
                </span>
                <span className="week-body">
                  <strong>{b.quiet ? "이번 주는 조용함" : b.summary}</strong>
                  {!b.quiet ? (
                    <span className="week-top">
                      {b.top3.map((t) => (
                        <span key={t.name}>
                          {CATEGORY_META[t.category].emoji} {t.name}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </span>
                <span className="week-n mono">{itemCount(b)}건</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
