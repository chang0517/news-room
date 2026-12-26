import type { Blip, Sector } from "@/components/Radar";
import { briefingItems, dayLabel, getBriefings, itemHref } from "./briefings";
import { TOPIC_KEYS, topicOf, type TopicKey } from "./topics";

const DAYS = 21;
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r) };
};

/** 최근 3주 소식을 주제별 방향 + 날짜별 거리로 배치 */
export function radarData() {
  const all = getBriefings();
  const now = Date.parse(all[0].id);
  const items = all.flatMap((b) => {
    const age = (now - Date.parse(b.id)) / 86400000;
    return age > DAYS ? [] : briefingItems(b).map((it) => ({ b, it, age, topic: topicOf(it.category) }));
  });
  const topics = TOPIC_KEYS.filter((t) => items.some((i) => i.topic === t));
  const width = 360 / topics.length;
  const nth: Partial<Record<TopicKey, number>> = {};
  const blips: Blip[] = [];
  for (const { b, it, age, topic } of items) {
    const n = (nth[topic] = (nth[topic] ?? -1) + 1);
    const base = topics.indexOf(topic) * width;
    // 겹치지 않는 자리가 나올 때까지 각도를 조금씩 옮김
    let p = { x: 0, y: 0 };
    for (let k = 0; k < 24; k++) {
      p = at(base + width * (0.1 + 0.8 * (((n + k) * 0.618 + 0.4) % 1)), 40 + (age / DAYS) * 146 + (k % 5) * 3);
      if (blips.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > 25)) break;
    }
    blips.push({ ...p, href: itemHref(b.id, it.name), name: it.name, topic, label: dayLabel(b.id), fresh: age === 0 });
  }
  const sectors: Sector[] = topics.map((t, i) => ({ topic: t, ...at((i + 0.5) * width, 214) }));
  return { blips, sectors, spokes: topics.map((_, i) => at(i * width, 198)) };
}
