import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SKILL_GROUPS, type SkillEntry } from "./skillSchema";

let cache: SkillEntry[] | null = null;

/** 분류 순서, 그 안에서는 추천 먼저·스타 많은 순 */
export function getSkills(): SkillEntry[] {
  if (cache) return cache;
  const list = JSON.parse(readFileSync(join(process.cwd(), "skills", "catalog.json"), "utf8")) as SkillEntry[];
  cache = list.sort(
    (a, b) =>
      SKILL_GROUPS.indexOf(a.group) - SKILL_GROUPS.indexOf(b.group) ||
      Number(!!b.pick) - Number(!!a.pick) ||
      (b.stars ?? 0) - (a.stars ?? 0),
  );
  return cache;
}

export const getSkill = (slug: string) => getSkills().find((s) => s.slug === slug);

export function fmtStars(n?: number) {
  if (n === undefined) return null;
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n);
}

/** 담을 수 있는 skill만, 설치 명령 만드는 데 필요한 값만 */
export const getPicks = () => getSkills().flatMap(({ slug, name, airgap, apply }) => (apply ? [{ slug, name, airgap, apply }] : []));
