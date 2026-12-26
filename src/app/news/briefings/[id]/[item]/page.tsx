import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_META } from "@/lib/schema";
import { briefingItems, dayLabel, getBriefing, getBriefings, itemHref, slugify } from "@/lib/briefings";
import { BuildCell } from "@/components/ItemTable";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBriefings().flatMap((b) => briefingItems(b).map((it) => ({ id: b.id, item: slugify(it.name) })));
}

function decode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function lookup(id: string, item: string) {
  const b = getBriefing(id);
  if (!b) return null;
  const list = briefingItems(b);
  const idx = list.findIndex((it) => slugify(it.name) === decode(item));
  if (idx < 0) return null;
  return { b, list, idx, it: list[idx] };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string; item: string }> }): Promise<Metadata> {
  const { id, item } = await params;
  const hit = lookup(id, item);
  return { title: hit ? hit.it.name : "항목" };
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default async function ItemPage({ params }: { params: Promise<{ id: string; item: string }> }) {
  const { id, item } = await params;
  const hit = lookup(id, item);
  if (!hit) notFound();
  const { b, list, idx, it } = hit;
  const meta = CATEGORY_META[it.category];
  const d = it.detail;
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  const isLatest = getBriefings()[0].id === b.id;

  return (
    <article className="wrap item-page" data-cat={it.category}>
      <nav className="crumbs" aria-label="위치">
        <Link href={isLatest ? "/news" : `/news/briefings/${b.id}`}>{dayLabel(b.id)} 업데이트</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/news/category/${it.category}`}>
          {meta.emoji} {meta.name}
        </Link>
      </nav>

      <header className="item-head">
        <span className="cat-tag" data-cat={it.category}>
          {meta.emoji} {meta.name}
        </span>
        <h1 className="item-title">{it.name}</h1>
        {it.org || it.date ? <p className="item-sub">{[it.org, it.date].filter(Boolean).join(" · ")}</p> : null}
        <p className="item-lead">{it.what}</p>
        {it.signals?.length ? (
          <div className="signals">
            {it.signals.map((s) => (
              <span key={s} className="signal">
                {s}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <div className="item-layout">
        <div className="item-main">
          {d ? (
            <>
              {d.oneLine ? (
                <section className="one-line" aria-label="한 줄로 말하면">
                  <span className="one-line-label">한 줄로 말하면</span>
                  <p>{d.oneLine}</p>
                </section>
              ) : null}

              {d.explain?.length ? (
                <section aria-labelledby="exp-h" className="item-sec explain">
                  <h2 id="exp-h">쉽게 풀어보면</h2>
                  {d.explain.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </section>
              ) : null}

              {d.glossary?.length ? (
                <section aria-labelledby="glo-h" className="item-sec">
                  <h2 id="glo-h">용어 풀이</h2>
                  <dl className="glossary">
                    {d.glossary.map((g) => (
                      <div key={g.term}>
                        <dt>{g.term}</dt>
                        <dd>{g.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              <section aria-labelledby="sum-h" className="item-sec">
                <h2 id="sum-h">핵심만 추리면</h2>
                <ul className="dots">
                  {d.summary.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </section>

              {d.why ? (
                <section aria-labelledby="why-h" className="item-sec">
                  <h2 id="why-h">왜 화제인지</h2>
                  <p>{d.why}</p>
                </section>
              ) : null}

              {d.forUs ? (
                <section aria-labelledby="us-h" className="item-sec for-us">
                  <h2 id="us-h">우리한테는</h2>
                  <p>{d.forUs}</p>
                </section>
              ) : null}

              {d.howTo?.length ? (
                <section aria-labelledby="how-h" className="item-sec howto">
                  <h2 id="how-h">{it.category === "security" ? "어떻게 조치하나" : "어떻게 적용하나"}</h2>
                  <ol className="steps">
                    {d.howTo.map((s, i) => (
                      <li key={s}>
                        <span className="mono">{i + 1}</span>
                        <p>{s}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {d.caveats?.length ? (
                <section aria-labelledby="cav-h" className="item-sec">
                  <h2 id="cav-h">한계·주의</h2>
                  <ul className="dots">
                    {d.caveats.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          ) : (
            <section className="item-sec">
              <h2>정리</h2>
              <p className="muted">이 항목은 아직 정리가 없어. 원문 링크를 봐 줘.</p>
            </section>
          )}
        </div>

        <aside className="item-side">
          <section className="side-card">
            <h2>활용 아이디어</h2>
            <p>{it.idea}</p>
          </section>
          <section className="side-card">
            <h2>직접 만들 수 있나</h2>
            <BuildCell build={it.build} />
          </section>
          {d?.numbers?.length ? (
            <section className="side-card">
              <h2>주요 숫자</h2>
              <dl className="numbers">
                {d.numbers.map((n) => (
                  <div key={n.label}>
                    <dt>{n.label}</dt>
                    <dd className="mono">{n.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          <section className="side-card">
            <h2>출처</h2>
            <ul className="sources">
              {(d?.sources ?? it.links.map((url) => ({ title: host(url), url, site: undefined, date: undefined }))).map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                  </a>
                  <span className="muted small">{[s.site ?? host(s.url), s.date].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <nav className="pager" aria-label="같은 날 다른 항목">
        {prev ? (
          <Link href={itemHref(b.id, prev.name)} className="pager-link">
            <span>← {prev.name}</span>
            <span>
              {CATEGORY_META[prev.category].emoji} {CATEGORY_META[prev.category].name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={itemHref(b.id, next.name)} className="pager-link pager-next">
            <span>{next.name} →</span>
            <span>
              {CATEGORY_META[next.category].emoji} {CATEGORY_META[next.category].name}
            </span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
