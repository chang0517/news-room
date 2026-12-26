// Skills 모음 데이터 형식. skills/catalog.json 한 파일.
// 매일 업데이트와 달리 "지금 쓸 만한 skill 전체"를 모아 두는 곳. 새로 뜨는 skill은 매일 업데이트에도 나오고 여기에도 쌓임.
// 사이트와 scripts/validate.ts가 같이 씀 — 타입 말고는 import 없이 두기 (node가 바로 실행).

import type { Scene } from "./schema";

export const SKILL_GROUPS = ["official", "dev", "understand", "knowledge", "research", "design", "security", "find"] as const;
export type SkillGroup = (typeof SKILL_GROUPS)[number];

export const SKILL_GROUP_META: Record<SkillGroup, { emoji: string; name: string; desc: string }> = {
  official: { emoji: "⭐", name: "공식 기본기", desc: "Anthropic이 직접 만든 skill. 문서 만들기와 skill 만들기의 기준점" },
  dev: { emoji: "💻", name: "개발 방식", desc: "에이전트가 시니어 개발자처럼 계획·테스트·리뷰하게 만드는 skill" },
  understand: { emoji: "🗺️", name: "코드·시스템 이해", desc: "큰 코드베이스나 시스템을 그림·지도로 바꿔서 빨리 이해하게 해 주는 skill" },
  knowledge: { emoji: "📚", name: "문서를 skill로", desc: "사내 문서·매뉴얼·책을 에이전트가 쓰는 skill로 바꿔 주는 도구" },
  research: { emoji: "🔎", name: "리서치·글쓰기", desc: "조사, 논문·보고서 작성, AI 티 나는 글 다듬기" },
  design: { emoji: "🎨", name: "화면 디자인", desc: "에이전트가 만든 화면을 '그럴듯한 AI 화면'에서 '잘 만든 화면'으로" },
  security: { emoji: "🔒", name: "보안", desc: "skill 자체의 안전 점검, 보안 업무용 skill" },
  find: { emoji: "🧭", name: "더 찾아보기", desc: "skill을 모아 둔 목록·저장소. 새 skill을 찾을 때" },
};

export type SkillApply = {
  /** "npx skills add" 뒤에 붙는 값. 예: "owner/repo --skill 이름". 있으면 여러 개를 한 번에 설치 */
  add?: string;
  /** 내 PC에서는 이 명령을 대신 씀 (플러그인이라야 온전히 동작하는 skill) */
  pc?: string[];
  /** 한 번에 설치할 수 없어서 따로 실행할 명령 */
  manual?: string[];
  note?: string;
};

/** 목적별로 한 번에 담는 묶음 */
export const SKILL_SETS: { name: string; desc: string; slugs: string[] }[] = [
  { name: "문서·보고서", desc: "워드·엑셀·PPT를 만들고 글과 도표를 다듬기", slugs: ["anthropic-document-skills", "humanizer", "diagram-design"] },
  { name: "사내 시스템 개발", desc: "설계부터 하고, 실수를 줄이고, 리뷰까지", slugs: ["superpowers", "karpathy-guidelines", "addyosmani-agent-skills"] },
  { name: "우리 팀 지식 가르치기", desc: "팀 절차와 매뉴얼을 AI가 쓰는 skill로", slugs: ["skill-creator", "book-to-skill"] },
  { name: "화면 만들기", desc: "뻔하지 않은 화면을 만들고 점검하기", slugs: ["impeccable", "taste-skill"] },
];

export type SkillEntry = {
  /** 주소에 쓰는 이름 (영문 소문자·숫자·-) */
  slug: string;
  name: string;
  /** owner/repo */
  repo: string;
  group: SkillGroup;
  /** GitHub 스타 수와 확인한 날짜 */
  stars?: number;
  starsAt?: string;
  license?: string;
  /** 추천 표시 — 처음 쓰는 사람이 먼저 볼 것 */
  pick?: boolean;
  /** 한 줄로 말하면 */
  oneLine: string;
  /** 카드에 크게 보이는 짧은 설명 (40자 안쪽) */
  short?: string;
  /** 설치 뒤 이렇게 말해 보면 되는 예시 한 문장 */
  say?: string;
  /** 골라 담기 → 설치 명령 만들기에 씀. 없으면 담기 버튼이 안 나옴 (목록형 저장소) */
  apply?: SkillApply;
  /** 눌러 가며 보는 그림 (형식은 schema.ts의 Scene) */
  scene?: Scene;
  /** 쉽게 풀어보면 1~4문단 */
  explain: string[];
  /** 이럴 때 써 */
  useCases: string[];
  /** 설치 명령 */
  install: string[];
  /** 쓰는 법 단계 */
  howTo: string[];
  /** 우리한테는 — 사내·폐쇄망 적용 */
  forUs: string;
  airgap: "가능" | "부분" | "불가";
  airgapNote?: string;
  caveats?: string[];
};

const SLUG = /^[a-z0-9-]+$/;

export function validateCatalog(list: unknown): string[] {
  const e: string[] = [];
  if (!Array.isArray(list)) return ["catalog: 배열이어야 함"];
  const seen = new Set<string>();
  list.forEach((s: any, i: number) => {
    const p = `[${i}] ${s?.name ?? ""}`;
    const str = (v: unknown, f: string) => {
      if (typeof v !== "string" || !v.trim()) e.push(`${p}.${f}: 비어 있지 않은 문자열`);
    };
    const arr = (v: unknown, f: string, min: number) => {
      if (!Array.isArray(v) || v.length < min || v.some((x) => typeof x !== "string" || !x.trim())) e.push(`${p}.${f}: 문자열 ${min}개 이상`);
    };
    if (typeof s?.slug !== "string" || !SLUG.test(s.slug)) e.push(`${p}.slug: 영문 소문자·숫자·-`);
    else if (seen.has(s.slug)) e.push(`${p}.slug: 중복 (${s.slug})`);
    else seen.add(s.slug);
    str(s?.name, "name");
    if (typeof s?.repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(s.repo)) e.push(`${p}.repo: owner/repo`);
    if (!SKILL_GROUPS.includes(s?.group)) e.push(`${p}.group: ${SKILL_GROUPS.join("|")}`);
    if (s?.stars !== undefined && typeof s.stars !== "number") e.push(`${p}.stars: 숫자`);
    str(s?.oneLine, "oneLine");
    arr(s?.explain, "explain", 1);
    arr(s?.useCases, "useCases", 1);
    arr(s?.install, "install", 1);
    arr(s?.howTo, "howTo", 2);
    str(s?.forUs, "forUs");
    if (s?.short !== undefined) str(s.short, "short");
    if (s?.say !== undefined) str(s.say, "say");
    if (s?.apply !== undefined) {
      const a = s.apply;
      if (!a?.add && !a?.manual) e.push(`${p}.apply: add나 manual 중 하나는 있어야 함`);
      // 이 값은 사용자가 터미널에 붙여 넣는 명령이 되니 모양을 엄격하게 봄
      if (a?.add !== undefined && !/^[\w.-]+\/[\w.-]+( --skill( [\w-]+)+)?$/.test(a.add)) e.push(`${p}.apply.add: "owner/repo" 또는 "owner/repo --skill 이름 ..."`);
      if (a?.pc !== undefined) arr(a.pc, "apply.pc", 1);
      if (a?.manual !== undefined) arr(a.manual, "apply.manual", 1);
    }
    if (!["가능", "부분", "불가"].includes(s?.airgap)) e.push(`${p}.airgap: 가능|부분|불가`);
  });
  for (const set of SKILL_SETS) for (const slug of set.slugs) if (!list.some((s: any) => s?.slug === slug && s?.apply)) e.push(`묶음 "${set.name}": ${slug}를 담을 수 없음`);
  return e;
}
