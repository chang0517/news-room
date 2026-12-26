import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATEGORY_KEYS, CATEGORY_META, type CategoryKey } from "@/lib/schema";
import { getBriefings, toDay } from "@/lib/briefings";
import { topicOf } from "@/lib/topics";
import DayList from "@/components/DayList";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_KEYS.map((key) => ({ key }));
}

function isKey(k: string): k is CategoryKey {
  return (CATEGORY_KEYS as readonly string[]).includes(k);
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  return { title: isKey(key) ? CATEGORY_META[key].name : "분류" };
}

export default async function CategoryPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isKey(key)) notFound();
  const meta = CATEGORY_META[key];
  const days = getBriefings()
    .map(toDay)
    .map((d) => ({ ...d, rows: d.rows.filter((r) => r.category === key) }))
    .filter((d) => d.rows.length);

  return (
    <div className="page">
      <header className="band" data-topic={topicOf(key)}>
        <div className="wrap">
        <h1>{meta.name}</h1>
        <p>{meta.desc}</p>
        </div>
      </header>
      <div className="wrap">
      {days.length ? <DayList days={days} hideCategory /> : <p className="found">아직 이 분류에 올라온 소식이 없어.</p>}
      </div>
    </div>
  );
}
