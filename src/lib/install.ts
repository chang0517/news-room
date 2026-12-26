import type { SkillApply } from "./skillSchema";

export type Pick = { slug: string; name: string; airgap: "가능" | "부분" | "불가"; apply: SkillApply };

const TARGET = "-a claude-code";

/** 인터넷 되는 내 PC에 바로 설치 */
export function pcCommands(picks: Pick[]) {
  return picks.flatMap((p) => p.apply.pc ?? (p.apply.add ? [`npx -y skills add ${p.apply.add} -g ${TARGET} -y`] : []));
}

/** 외부망 PC에서 파일 하나로 묶기 */
export function packCommands(picks: Pick[]) {
  const adds = picks.filter((p) => p.apply.add && p.airgap !== "불가");
  if (!adds.length) return [];
  return [
    "mkdir skills-pack",
    "cd skills-pack",
    ...adds.map((p) => `npx -y skills add ${p.apply.add} ${TARGET} --copy -y`),
    "tar -czf skills-pack.tar.gz .claude/skills",
  ];
}

/** 사내 PC에서 풀기 */
export const UNPACK = 'tar -xzf skills-pack.tar.gz -C "$HOME"';

/** Claude에게 붙여 넣을 부탁 */
export function askClaude(picks: Pick[]) {
  const lines = picks.map((p) => `- ${p.name}: ${(p.apply.pc ?? (p.apply.add ? pcCommands([p]) : p.apply.manual!)).join(" && ")}`);
  return [
    "아래 skill들을 내 PC의 Claude Code에 설치해 줘.",
    "설치 전에 각 저장소의 SKILL.md를 읽고 위험해 보이는 내용이 있으면 멈추고 알려 줘.",
    "하나가 실패해도 나머지는 계속하고, 끝나면 뭐가 됐고 안 됐는지 정리해 줘.",
    "",
    ...lines,
  ].join("\n");
}
