import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_META } from "@/lib/schema";
import { TOPIC_KEYS, TOPICS, topicOf, type TopicKey } from "@/lib/topics";
import { briefingItems, getBriefings, itemHref, toDay } from "@/lib/briefings";
import DayList from "@/components/DayList";
import Story from "@/components/Story";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPIC_KEYS.map((key) => ({ key }));
}

type Props = { params: Promise<{ key: TopicKey }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: TOPICS[(await params).key]?.name };
}

export default async function TopicPage({ params }: Props) {
  const { key } = await params;
  const t = TOPICS[key];
  if (!t) notFound();
  const all = getBriefings().flatMap((b) => briefingItems(b).filter((it) => topicOf(it.category) === key).map((it) => ({ b, it })));
  const first = all[0];
  const firstHref = first && itemHref(first.b.id, first.it.name);
  const days = getBriefings()
    .map(toDay)
    .map((d) => ({ ...d, rows: d.rows.filter((r) => topicOf(r.category) === key && r.href !== firstHref) }))
    .filter((d) => d.rows.length);
  const cats = t.cats.map((c) => ({ c, n: all.filter((x) => x.it.category === c).length })).filter((x) => x.n);

  return (
    <div className="page">
      <header className="band" data-topic={key}>
        <div className="wrap">
          <h1>{t.name}</h1>
          <p>{t.desc}</p>
          {cats.length > 1 ? (
            <nav className="band-cats" aria-label="세부 분류">
              {cats.map(({ c, n }) => (
                <Link key={c} href={`/news/category/${c}`}>
                  {CATEGORY_META[c].name} {n}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </header>
      <div className="wrap">
        {first ? (
          <Story it={first.it} category={first.it.category} href={firstHref} />
        ) : (
          <p className="found">아직 이 주제에 올라온 소식이 없어.</p>
        )}
        <DayList days={days} hideCategory={cats.length < 2} />
      </div>
    </div>
  );
}
