import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_META } from "@/lib/schema";
import { briefingItems, dayLabel, getBriefing, getBriefings, itemHref, slugify } from "@/lib/briefings";
import BuildTags from "@/components/Build";
import Facts from "@/components/Facts";
import Scene from "@/components/Scene";
import { topicOf } from "@/lib/topics";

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

  const security = it.category === "security";

  const summary = d ? (
    <ul className="dots">
      {d.summary.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  ) : (
    <p>{it.what}</p>
  );
  const howTo = d?.howTo?.length
    ? {
        id: "how",
        title: security ? "조치 방법" : "적용 방법",
        body: (
          <ol className="steps">
            {d.howTo.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        ),
      }
    : null;
  const forUs = {
    id: "us",
    title: "우리한테는",
    body: (
      <>
        {d?.forUs ? <p>{d.forUs}</p> : null}
        <dl className="points">
          <div>
            <dt>{security ? "할 일" : "활용 아이디어"}</dt>
            <dd>{it.idea}</dd>
          </div>
          {it.build ? (
            <div>
              <dt>직접 만들기</dt>
              <dd>
                <BuildTags build={it.build} />
                <p>{it.build.how}</p>
                {it.build.airgapNote ? <p className="muted">{it.build.airgapNote}</p> : null}
              </dd>
            </div>
          ) : null}
        </dl>
      </>
    ),
  };
  const explain = d?.explain?.length
    ? {
        id: "explain",
        title: "쉽게 풀어보면",
        body: (
          <>
            {d.explain.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {d.glossary?.length ? (
              <dl className="glossary" aria-label="용어 풀이">
                {d.glossary.map((g) => (
                  <div key={g.term}>
                    <dt>{g.term}</dt>
                    <dd>{g.meaning}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </>
        ),
      }
    : null;
  const why =
    d?.why || it.signals?.length
      ? {
          id: "why",
          title: "왜 화제인지",
          body: (
            <>
              {d?.why ? <p>{d.why}</p> : null}
              {it.signals?.length ? <p className="muted">{it.signals.join(" · ")}</p> : null}
            </>
          ),
        }
      : null;
  const caveats = d?.caveats?.length
    ? {
        id: "caveats",
        title: "한계·주의",
        body: (
          <ul className="dots">
            {d.caveats.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ),
      }
    : null;

  // 보안은 조치부터, 나머지는 이해부터
  const sections = (
    security ? [howTo, explain, forUs, why, caveats] : [explain, forUs, howTo, why, caveats]
  ).filter((s) => s !== null);
  const sources = d?.sources ?? it.links.map((url) => ({ title: host(url), url, site: undefined, date: undefined }));

  return (
    <article className="item" data-topic={topicOf(it.category)}>
      <header className="band">
        <div className="wrap band-split">
        <div>
        <p className="kicker">
          <Link href={`/news/category/${it.category}`} className="cat">
            {meta.name}
          </Link>
          {it.org ? <span>{it.org}</span> : null}
          {it.date ? <span>{it.date}</span> : null}
          <Link href={isLatest ? "/news" : `/news/briefings/${b.id}`}>{dayLabel(b.id)} 소식</Link>
        </p>
        <h1>{it.name}</h1>
        {d?.oneLine ? <p className="lead">{d.oneLine}</p> : null}
        </div>
        {it.scene ? <Scene scene={it.scene} title={it.name} /> : null}
        </div>
      </header>
      <div className="wrap">

      {d?.numbers?.length ? <Facts numbers={d.numbers} wide /> : null}

      <div className="item-body">
        <div className="item-main">
          <section id="summary">
            <h2>핵심만</h2>
            {summary}
          </section>
          {sections.map((s) => (
            <details key={s.id} id={s.id} className="fold" open={s.id === "how" || s.id === "us"}>
              <summary>
                <h2>{s.title}</h2>
              </summary>
              {s.body}
            </details>
          ))}
        </div>

        <aside className="item-side">
          <section>
            <h2>출처</h2>
            <ul className="sources">
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                  </a>
                  <small>{[s.site ?? host(s.url), s.date].filter(Boolean).join(" · ")}</small>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {prev || next ? (
        <nav className="pager" aria-label="같은 날 다른 소식">
          {prev ? (
            <Link href={itemHref(b.id, prev.name)}>
              <small>같은 날 이전 소식</small>
              {prev.name}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={itemHref(b.id, next.name)}>
              <small>같은 날 다음 소식</small>
              {next.name}
            </Link>
          ) : null}
        </nav>
      ) : null}
      </div>
    </article>
  );
}
