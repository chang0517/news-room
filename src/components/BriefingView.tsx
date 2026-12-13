import Link from "next/link";
import { CATEGORY_KEYS, CATEGORY_META, type Briefing } from "@/lib/schema";
import { findTopItem, getBriefings, itemCount, periodLabel, weekNumber } from "@/lib/briefings";
import ItemTable from "./ItemTable";
import SecurityBanner from "./SecurityBanner";

export default function BriefingView({ b, isLatest }: { b: Briefing; isLatest: boolean }) {
  const all = getBriefings();
  const idx = all.findIndex((x) => x.id === b.id);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx < all.length - 1 ? all[idx + 1] : null;
  const total = itemCount(b);
  const max = Math.max(1, ...CATEGORY_KEYS.map((k) => b.sections[k].length));

  return (
    <article className="wrap briefing">
      <header className="b-head">
        <div className="b-head-main">
          <p className="eyebrow mono">
            {isLatest ? <span className="live">이번 주</span> : null}
            W{String(weekNumber(b.period.end)).padStart(2, "0")} · {periodLabel(b)}
          </p>
          <h1 className="b-title">
            <span className="sr-only">이번 주 한 줄 요약: </span>
            {b.summary}
          </h1>
          <p className="b-meta mono">
            {b.period.start} ~ {b.period.end} · 신호 {total}건
          </p>
        </div>

        <aside className="b-dist" aria-label="분류별 건수">
          <h2 className="mini-h">분류별 건수</h2>
          <ul>
            {CATEGORY_KEYS.map((k) => {
              const n = b.sections[k].length;
              return (
                <li key={k} data-cat={k}>
                  <a href={`#sec-${k}`}>
                    <span className="dist-name">
                      <span aria-hidden="true">{CATEGORY_META[k].emoji}</span> {CATEGORY_META[k].name}
                    </span>
                    <span className="dist-bar" aria-hidden="true">
                      <span style={{ width: `${(n / max) * 100}%` }} />
                    </span>
                    <span className="dist-n mono">{n}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </aside>
      </header>

      {b.security ? <SecurityBanner items={b.security} /> : null}

      {b.quiet ? (
        <section className="quiet">
          <h2>이번 주는 조용함</h2>
          <p>지난 7일 동안 굵직하다고 볼 만한 신호가 없었어. 억지로 채우지 않았어.</p>
        </section>
      ) : (
        <>
          <section className="top3" aria-labelledby="top3-h">
            <h2 id="top3-h" className="sec-h">
              <span className="sec-num mono">02</span> 이번 주 Top 3
            </h2>
            <ol className="top3-list">
              {b.top3.map((t, i) => {
                const anchor = findTopItem(b, t.name);
                return (
                  <li key={t.name} className="top3-card" data-cat={t.category}>
                    <a href={anchor ? `#${anchor}` : `#sec-${t.category}`}>
                      <span className="top3-rank mono">{i + 1}</span>
                      <span className="cat-tag" data-cat={t.category}>
                        {CATEGORY_META[t.category].emoji} {CATEGORY_META[t.category].name}
                      </span>
                      <strong>{t.name}</strong>
                      <span className="top3-line">{t.line}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="secs-h">
            <h2 id="secs-h" className="sec-h">
              <span className="sec-num mono">03</span> 분류별 정리
            </h2>
            {CATEGORY_KEYS.map((k) => (
              <section key={k} id={`sec-${k}`} className="cat-sec" data-cat={k} aria-labelledby={`h-${k}`}>
                <div className="cat-sec-head">
                  <h3 id={`h-${k}`}>
                    <span aria-hidden="true">{CATEGORY_META[k].emoji}</span> {CATEGORY_META[k].name}
                    <span className="count mono">{b.sections[k].length}</span>
                  </h3>
                  <Link href={`/category/${k}`} className="sub-link">
                    이 분류 지난 항목까지 보기
                  </Link>
                </div>
                {b.sections[k].length ? <ItemTable items={b.sections[k]} /> : <p className="none">이번 주 없음</p>}
              </section>
            ))}
          </section>
        </>
      )}

      {b.continuing.length || b.tryThis.length ? (
        <div className="b-foot">
          {b.continuing.length ? (
            <section aria-labelledby="cont-h">
              <h2 id="cont-h" className="sec-h">
                <span className="sec-num mono">04</span> 지난주에 이어서 커지고 있는 것
              </h2>
              <ul className="cont-list">
                {b.continuing.map((c) => (
                  <li key={c.title}>
                    <strong>{c.title}</strong>
                    <p>{c.text}</p>
                    {c.link ? (
                      <a href={c.link} target="_blank" rel="noopener noreferrer" className="sub-link">
                        출처 보기
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {b.tryThis.length ? (
            <section aria-labelledby="try-h" className="try">
              <h2 id="try-h" className="sec-h">
                <span className="sec-num mono">05</span> 이번 주 해볼 만한 것
              </h2>
              <ol className="try-list">
                {b.tryThis.map((t, i) => (
                  <li key={t}>
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      ) : null}

      <nav className="pager" aria-label="다른 주 브리핑">
        {older ? (
          <Link href={`/briefings/${older.id}`} className="pager-link">
            <span className="mono">← {periodLabel(older)}</span>
            <span>이전 주</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={newer.id === all[0].id ? "/" : `/briefings/${newer.id}`} className="pager-link pager-next">
            <span className="mono">{periodLabel(newer)} →</span>
            <span>다음 주</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
