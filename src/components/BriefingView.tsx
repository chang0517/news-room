import Link from "next/link";
import { CATEGORY_KEYS, CATEGORY_META, type Briefing } from "@/lib/schema";
import { dayLabel, findTopItem, getBriefings, itemCount, itemHref, periodLabel } from "@/lib/briefings";
import ItemTable from "./ItemTable";

export default function BriefingView({ b, isLatest, children }: { b: Briefing; isLatest: boolean; children?: React.ReactNode }) {
  const all = getBriefings();
  const idx = all.findIndex((x) => x.id === b.id);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx < all.length - 1 ? all[idx + 1] : null;
  const total = itemCount(b);
  const filled = CATEGORY_KEYS.filter((k) => b.sections[k].length);
  const empty = CATEGORY_KEYS.filter((k) => !b.sections[k].length);
  const max = Math.max(1, ...CATEGORY_KEYS.map((k) => b.sections[k].length));

  return (
    <article className="wrap briefing">
      <header className="b-head">
        <div className="b-head-main">
          <p className="eyebrow">
            {isLatest ? <span className="live">최신 업데이트</span> : null}
            <span className="mono">{dayLabel(b.id)}</span>
          </p>
          <h1 className="b-title">
            <span className="sr-only">한 줄 요약: </span>
            {b.summary}
          </h1>
          <p className="b-meta mono">
            다룬 기간 {periodLabel(b)} · 소식 {total}건
          </p>
        </div>

        <aside className="b-dist" aria-label="분류별 건수">
          <h2 className="mini-h">분류별 건수</h2>
          <ul>
            {CATEGORY_KEYS.map((k) => {
              const n = b.sections[k].length;
              return (
                <li key={k} data-cat={k} data-empty={n ? undefined : ""}>
                  <a href={n ? `#sec-${k}` : `/news/category/${k}`}>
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

      {b.quiet ? (
        <section className="quiet">
          <h2>조용했던 때</h2>
          <p>굵직하다고 볼 만한 신호가 없었어. 억지로 채우지 않았어.</p>
        </section>
      ) : (
        <>
          <section className="top3" aria-labelledby="top3-h">
            <h2 id="top3-h" className="sec-h">
              <span className="sec-num mono">01</span> 핵심
            </h2>
            <ol className="top3-list" data-count={b.top3.length}>
              {b.top3.map((t, i) => {
                const anchor = findTopItem(b, t.name);
                return (
                  <li key={t.name} className="top3-card" data-cat={t.category}>
                    <a href={anchor ? `/news/briefings/${b.id}/${anchor}` : `#sec-${t.category}`}>
                      <span className="top3-rank mono">{i + 1}</span>
                      <span className="cat-tag" data-cat={t.category}>
                        {CATEGORY_META[t.category].emoji} {CATEGORY_META[t.category].name}
                      </span>
                      <strong>{t.name}</strong>
                      <span className="top3-line">{t.line}</span>
                      <span className="top3-more">쉽게 풀어 본 정리 →</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="secs-h">
            <h2 id="secs-h" className="sec-h">
              <span className="sec-num mono">02</span> 분류별 정리
            </h2>
            <p className="sec-note">항목 이름을 누르면 처음 보는 사람도 이해할 수 있게 풀어 쓴 정리가 나와.</p>
            {filled.map((k) => (
              <section key={k} id={`sec-${k}`} className="cat-sec" data-cat={k} aria-labelledby={`h-${k}`}>
                <div className="cat-sec-head">
                  <h3 id={`h-${k}`}>
                    <span aria-hidden="true">{CATEGORY_META[k].emoji}</span> {CATEGORY_META[k].name}
                    <span className="count mono">{b.sections[k].length}</span>
                  </h3>
                  <Link href={`/news/category/${k}`} className="sub-link">
                    이 분류 지난 항목까지 보기
                  </Link>
                </div>
                <ItemTable items={b.sections[k]} hrefFor={(it) => itemHref(b.id, it.name)} />
              </section>
            ))}
            {empty.length ? (
              <p className="none">
                이번엔 소식 없음: {empty.map((k) => `${CATEGORY_META[k].emoji} ${CATEGORY_META[k].name}`).join(", ")}
              </p>
            ) : null}
          </section>
        </>
      )}

      {b.continuing.length || b.tryThis.length ? (
        <div className="b-foot">
          {b.continuing.length ? (
            <section aria-labelledby="cont-h">
              <h2 id="cont-h" className="sec-h">
                <span className="sec-num mono">03</span> 이어서 커지고 있는 것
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
                <span className="sec-num mono">04</span> 해볼 만한 것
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

      {children}

      <nav className="pager" aria-label="다른 날 업데이트">
        {older ? (
          <Link href={`/news/briefings/${older.id}`} className="pager-link">
            <span>← {dayLabel(older.id)}</span>
            <span>이전 업데이트</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={newer.id === all[0].id ? "/news" : `/news/briefings/${newer.id}`} className="pager-link pager-next">
            <span>{dayLabel(newer.id)} →</span>
            <span>다음 업데이트</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
