import Link from "next/link";
import { CATEGORY_META, type CategoryKey } from "@/lib/schema";
import { topicOf } from "@/lib/topics";

export type Row = { href: string; category: CategoryKey; name: string; line: string };

/** 목록 한 줄: 분류 | 이름 + 한 줄 설명 */
export default function ItemRow({ r, hideCategory }: { r: Row; hideCategory?: boolean }) {
  return (
    <Link href={r.href} className="row" data-topic={topicOf(r.category)}>
      {hideCategory ? null : <span className="cat">{CATEGORY_META[r.category].name}</span>}
      <span className="row-body">
        <strong>{r.name}</strong>
        <span>{r.line}</span>
      </span>
    </Link>
  );
}
