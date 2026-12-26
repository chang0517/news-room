import Link from "next/link";
import type { Briefing } from "@/lib/schema";
import { briefingItems, dayLabel, findTopItem, getBriefings, itemHref, periodLabel, slugify } from "@/lib/briefings";
import Radar from "./Radar";
import SubscribeForm from "./SubscribeForm";
import { mailReady } from "@/lib/mail";
import Story from "./Story";
import { radarData } from "@/lib/radar";
import { topicOf } from "@/lib/topics";

export default function BriefingView({ b, isLatest, children }: { b: Briefing; isLatest: boolean; children?: React.ReactNode }) {
  const all = getBriefings();
  const idx = all.findIndex((x) => x.id === b.id);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx < all.length - 1 ? all[idx + 1] : null;

  // 핵심(top3) 순서대로 먼저, 나머지는 분류 순서대로
  const top = b.top3.map((t) => findTopItem(b, t.name));
  const rank = (name: string) => (top.indexOf(slugify(name)) + 1 || 99);
  const items = briefingItems(b).sort((x, y) => rank(x.name) - rank(y.name));

  return (
    <article className="briefing">
      <header className="hero">
        <div className="wrap hero-in" data-radar={isLatest ? "" : undefined}>
        <div>
        <p className="kicker">
          <span className="day">{dayLabel(b.id)}</span>
          {isLatest ? <span>최신</span> : null}
          <span>소식 {items.length}건</span>
          {b.period.start !== b.period.end ? <span>{periodLabel(b)} 소식을 다룸</span> : null}
        </p>
        <h1>{b.summary}</h1>
        <ul className="hero-list">
          {items.map((it) => (
            <li key={it.name}>
              <Link href={itemHref(b.id, it.name)} data-topic={topicOf(it.category)}>
                {it.name}
              </Link>
            </li>
          ))}
        </ul>
        {isLatest && mailReady() ? <SubscribeForm /> : null}
        </div>
        {isLatest ? <Radar {...radarData()} /> : null}
        </div>
      </header>
      <div className="wrap">

      {items.map((it) => (
        <Story key={it.name} it={it} category={it.category} href={itemHref(b.id, it.name)} />
      ))}

      {b.continuing.length || b.tryThis.length ? (
        <div className="extras">
          {b.tryThis.length ? (
            <section aria-labelledby="try-h">
              <h2 id="try-h">해볼 만한 것</h2>
              <ul>
                {b.tryThis.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {b.continuing.length ? (
            <section aria-labelledby="cont-h">
              <h2 id="cont-h">이어서 커지고 있는 것</h2>
              <ul>
                {b.continuing.map((c) => (
                  <li key={c.title}>
                    <strong>{c.title}</strong>
                    <p>{c.text}</p>
                    {c.link ? (
                      <a href={c.link} target="_blank" rel="noopener noreferrer" className="more">
                        출처
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {children ?? (
        <nav className="pager" aria-label="다른 날 소식">
          {older ? (
            <Link href={`/news/briefings/${older.id}`}>
              <small>이전</small>
              {dayLabel(older.id)}
            </Link>
          ) : (
            <span />
          )}
          {newer ? (
            <Link href={newer.id === all[0].id ? "/news" : `/news/briefings/${newer.id}`}>
              <small>다음</small>
              {dayLabel(newer.id)}
            </Link>
          ) : null}
        </nav>
      )}
      </div>
    </article>
  );
}
