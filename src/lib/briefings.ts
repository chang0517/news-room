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

/** "12/06~12/13" */
export function periodLabel(b: Briefing) {
  const f = (d: string) => `${d.slice(5, 7)}/${d.slice(8, 10)}`;
  return `${f(b.period.start)}~${f(b.period.end)}`;
}

/** ISO 주차 */
export function weekNumber(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^0-9a-z가-힣]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type IndexedItem = Item & { category: CategoryKey; briefingId: string; period: string; anchor: string };

export function allItems(): IndexedItem[] {
  return getBriefings().flatMap((b) =>
    CATEGORY_KEYS.flatMap((k) =>
      b.sections[k].map((it) => ({ ...it, category: k, briefingId: b.id, period: periodLabel(b), anchor: slugify(it.name) })),
    ),
  );
}

/** 항목 정리 페이지 주소 */
export function itemHref(briefingId: string, name: string) {
  return `/briefings/${briefingId}/${slugify(name)}`;
}

/** 한 브리핑 안의 항목들을 분류 순서대로 */
export function briefingItems(b: Briefing) {
  return CATEGORY_KEYS.flatMap((k) => b.sections[k].map((it) => ({ ...it, category: k })));
}

export function findTopItem(b: Briefing, name: string) {
  const items = b.sections;
  for (const k of CATEGORY_KEYS) {
    const hit = items[k].find((it) => it.name.startsWith(name) || name.startsWith(it.name.split(" (")[0]));
    if (hit) return slugify(hit.name);
  }
  return null;
}
