import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_KEYS, CATEGORY_META, type CategoryKey } from "@/lib/schema";
import { allItems, itemHref } from "@/lib/briefings";
import ItemTable from "@/components/ItemTable";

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
  const items = allItems().filter((it) => it.category === key);
  const weeks = [...new Set(items.map((it) => it.briefingId))];

  return (
    <div className="wrap page">
      <header className="page-head" data-cat={key}>
        <p className="eyebrow mono">Category</p>
        <h1 className="page-title">
          <span aria-hidden="true">{meta.emoji}</span> {meta.name}
        </h1>
        <p className="page-desc">{meta.desc}</p>
        <p className="b-meta mono">
          업데이트 {weeks.length}번 · {items.length}개
        </p>
      </header>

      {weeks.length ? (
        weeks.map((id) => {
          const list = items.filter((it) => it.briefingId === id);
          return (
            <section key={id} className="cat-sec" data-cat={key} aria-label={list[0].period}>
              <div className="cat-sec-head">
                <h2 className="mono week-h">{list[0].period}</h2>
                <Link href={`/news/briefings/${id}`} className="sub-link">
                  그날 업데이트 전체 보기
                </Link>
              </div>
              <ItemTable items={list} hrefFor={(it) => itemHref(id, it.name)} />
            </section>
          );
        })
      ) : (
        <p className="none">아직 이 분류에 쌓인 항목이 없어.</p>
      )}
    </div>
  );
}
