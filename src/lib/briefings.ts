import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORY_KEYS, type Briefing, type CategoryKey, type Item } from "./schema";

const DIR = join(process.cwd(), "briefings");

let cache: Briefing[] | null = null;

/** 최신순 */
export function getBriefings(): Briefing[] {
  if (cache) return cache;
  const files = readdirSync(DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
  cache = files
    .map((f) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as Briefing)
    .sort((a, b) => b.id.localeCompare(a.id));
  return cache;
}

export function getBriefing(id: string) {
  return getBriefings().find((b) => b.id === id);
}

export function itemCount(b: Briefing) {
  return CATEGORY_KEYS.reduce((n, k) => n + b.sections[k].length, 0);
}

const md = (d: string) => `${d.slice(5, 7)}/${d.slice(8, 10)}`;

/** "12/13", 여러 날을 다뤘으면 "12/06~12/13" */
export function periodLabel(b: Briefing) {
  return b.period.start === b.period.end ? md(b.period.end) : `${md(b.period.start)}~${md(b.period.end)}`;
}

/** "12월 13일 (일)" */
export function dayLabel(id: string) {
  const d = new Date(`${id}T00:00:00Z`);
  const wd = ["일", "월", "화", "수", "목", "금", "토"][d.getUTCDay()];
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${wd})`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^0-9a-z가-힣]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** 항목 정리 페이지 주소 */
export function itemHref(briefingId: string, name: string) {
  return `/news/briefings/${briefingId}/${slugify(name)}`;
}

/** 한 브리핑 안의 항목들을 분류 순서대로 */
export function briefingItems(b: Briefing) {
  return CATEGORY_KEYS.flatMap((k) => b.sections[k].map((it) => ({ ...it, category: k })));
}

/** 목록에 쓰는 하루치 */
export function toDay(b: Briefing) {
  return {
    id: b.id,
    label: dayLabel(b.id),
    href: b.id === getBriefings()[0].id ? "/news" : `/news/briefings/${b.id}`,
    rows: briefingItems(b).map((it) => ({
      href: itemHref(b.id, it.name),
      category: it.category,
      name: it.name,
      line: it.detail?.oneLine ?? it.what,
    })),
  };
}

export function findTopItem(b: Briefing, name: string) {
  const items = b.sections;
  for (const k of CATEGORY_KEYS) {
    const hit = items[k].find((it) => it.name.startsWith(name) || name.startsWith(it.name.split(" (")[0]));
    if (hit) return slugify(hit.name);
  }
  return null;
}
