import Link from "next/link";
import BriefingView from "@/components/BriefingView";
import { briefingItems, dayLabel, getBriefings, itemHref } from "@/lib/briefings";
import { TOPIC_KEYS, TOPICS, topicOf } from "@/lib/topics";

export default function Home() {
  const [latest, ...rest] = getBriefings();
  if (!latest) {
    return (
      <div className="wrap page-head">
        <h1>아직 소식이 없어</h1>
        <p>첫 소식이 briefings/ 폴더에 올라오면 여기에 보여.</p>
      </div>
    );
  }
  const past = rest.flatMap((b) => briefingItems(b).map((it) => ({ b, it, topic: topicOf(it.category) })));
  return (
    <BriefingView b={latest} isLatest>
      <section className="recent" aria-labelledby="recent-h">
        <div className="recent-head">
          <h2 id="recent-h">주제별 최근 소식</h2>
          <Link href="/news/briefings" className="more">
            전체 보기·검색
          </Link>
        </div>
        <div className="board">
          {TOPIC_KEYS.map((t) => {
            const list = past.filter((x) => x.topic === t);
            if (!list.length) return null;
            return (
              <section key={t} className="board-topic" data-topic={t} aria-labelledby={`b-${t}`}>
                <h3 id={`b-${t}`}>
                  <Link href={`/news/topic/${t}`}>{TOPICS[t].name}</Link>
                </h3>
                <ul>
                  {list.slice(0, 3).map(({ b, it }) => (
                    <li key={b.id + it.name}>
                      <Link href={itemHref(b.id, it.name)}>
                        <small>{dayLabel(b.id)}</small>
                        <strong>{it.name}</strong>
                        <span>{it.detail?.oneLine ?? it.what}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {list.length > 3 ? (
                  <Link href={`/news/topic/${t}`} className="board-more">
                    {TOPICS[t].short} 소식 더 보기
                  </Link>
                ) : null}
              </section>
            );
          })}
        </div>
      </section>
    </BriefingView>
  );
}
