// 브리핑 데이터 형식. briefings/YYYY-MM-DD.json 한 파일 = 한 주 브리핑.
// 사이트와 scripts/validate.ts가 같이 씀 — import 없이 두기 (node가 바로 실행).

export const CATEGORY_KEYS = ["model", "skills", "agent", "infra", "etc"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_META: Record<CategoryKey, { emoji: string; name: string; desc: string }> = {
  model: { emoji: "🧠", name: "AI 모델", desc: "새 모델 출시·업데이트, 공개 가중치 모델, 가격·성능 변화" },
  skills: { emoji: "🛠️", name: "Skills·활용법", desc: "스킬, 프롬프트·작업 방식, 공식 사용 가이드, 인기 skill 저장소" },
  agent: { emoji: "🤖", name: "에이전트", desc: "에이전트 제품·기능·프레임워크·운영 기반" },
  infra: { emoji: "🏗️", name: "인프라·배포", desc: "온프레미스·로컬 추론, 서빙, 폐쇄망 도입 관련" },
  etc: { emoji: "📌", name: "기타", desc: "보안·정책·투자 흐름 중 사내에 영향 있는 것" },
};

export type Difficulty = "상" | "중" | "하";
export type Airgap = "가능" | "부분" | "불가";

export type Item = {
  /** 이름 */
  name: string;
  /** 회사·만든 곳 (선택) */
  org?: string;
  /** 발표일 MM/DD 또는 MM/DD~MM/DD (선택) */
  date?: string;
  /** 뭔지 — 숫자 포함 */
  what: string;
  /** 반응 수치: "+3,692 스타", "시드 1,800만 달러" 등 (선택) */
  signals?: string[];
  /** 활용 아이디어 */
  idea: string;
  /** 직접 만들 수 있나. 해당 없음이면 null */
  build: {
    how: string;
    difficulty: Difficulty | null;
    airgap: Airgap | null;
    airgapNote?: string;
  } | null;
  links: string[];
};

export type Briefing = {
  /** 파일 이름과 같음: 기간 마지막 날 YYYY-MM-DD */
  id: string;
  period: { start: string; end: string };
  publishedAt: string;
  /** 조용한 주면 true, sections는 비워 둠 */
  quiet: boolean;
  summary: string;
  top3: { category: CategoryKey; name: string; line: string }[];
  sections: Record<CategoryKey, Item[]>;
  continuing: { title: string; text: string; link?: string }[];
  tryThis: string[];
  /** 보안 배너. 조용한 주에도 채울 수 있음. 없으면 [] (예전 파일은 필드가 없어도 됨) */
  security?: SecurityItem[];
};

export const SECURITY_LEVELS = ["긴급", "주의", "참고"] as const;
export type SecurityLevel = (typeof SECURITY_LEVELS)[number];

export type SecurityItem = {
  /** 긴급: 사내에서 쓰는 것에 바로 영향, 이번 주 조치 / 주의: 점검 필요 / 참고: 알아만 두기 */
  level: SecurityLevel;
  title: string;
  /** 무슨 일인지 — CVE 번호·영향 버전 등 숫자 포함 */
  what: string;
  /** 어디에 영향 (예: "사내 vLLM 서빙", "npm 의존성", "사내 인증") */
  affects?: string;
  /** 사내에서 할 일 */
  action: string;
  links: string[];
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateBriefing(b: unknown, fileId?: string): string[] {
  const e: string[] = [];
  const o = b as Record<string, any>;
  if (!o || typeof o !== "object") return ["JSON 객체가 아님"];
  const str = (v: unknown, path: string, optional = false) => {
    if (v === undefined && optional) return;
    if (typeof v !== "string" || !v.trim()) e.push(`${path}: 비어 있지 않은 문자열이어야 함`);
  };

  if (typeof o.id !== "string" || !DATE.test(o.id)) e.push("id: YYYY-MM-DD 형식이어야 함");
  if (fileId && o.id !== fileId) e.push(`id(${o.id})가 파일 이름(${fileId})과 다름`);
  if (!o.period || !DATE.test(o.period.start ?? "") || !DATE.test(o.period.end ?? "")) e.push("period.start/end: YYYY-MM-DD");
  else if (o.period.end !== o.id) e.push("period.end는 id와 같아야 함");
  if (Number.isNaN(Date.parse(o.publishedAt))) e.push("publishedAt: ISO 날짜여야 함");
  if (typeof o.quiet !== "boolean") e.push("quiet: true/false");
  str(o.summary, "summary");

  if (!Array.isArray(o.top3) || o.top3.length > 3) e.push("top3: 최대 3개 배열");
  else if (!o.quiet && o.top3.length === 0) e.push("top3: 조용한 주가 아니면 1개 이상");
  else
    o.top3.forEach((t: any, i: number) => {
      if (!CATEGORY_KEYS.includes(t?.category)) e.push(`top3[${i}].category: ${CATEGORY_KEYS.join("|")}`);
      str(t?.name, `top3[${i}].name`);
      str(t?.line, `top3[${i}].line`);
    });

  if (!o.sections || typeof o.sections !== "object") e.push("sections: 객체여야 함");
  else {
    const seen = new Set<string>();
    for (const k of CATEGORY_KEYS) {
      const list = o.sections[k];
      if (!Array.isArray(list)) {
        e.push(`sections.${k}: 배열이어야 함 (없으면 [])`);
        continue;
      }
      if (list.length > 5) e.push(`sections.${k}: 분류당 최대 5개 (지금 ${list.length}개)`);
      list.forEach((it: any, i: number) => {
        const p = `sections.${k}[${i}]`;
        str(it?.name, `${p}.name`);
        str(it?.org, `${p}.org`, true);
        str(it?.date, `${p}.date`, true);
        str(it?.what, `${p}.what`);
        str(it?.idea, `${p}.idea`);
        if (it?.signals !== undefined && !Array.isArray(it.signals)) e.push(`${p}.signals: 배열`);
        if (it?.build !== null) {
          if (!it?.build || typeof it.build !== "object") e.push(`${p}.build: 객체 또는 null`);
          else {
            str(it.build.how, `${p}.build.how`);
            if (![null, "상", "중", "하"].includes(it.build.difficulty)) e.push(`${p}.build.difficulty: 상|중|하|null`);
            if (![null, "가능", "부분", "불가"].includes(it.build.airgap)) e.push(`${p}.build.airgap: 가능|부분|불가|null`);
          }
        }
        if (!Array.isArray(it?.links) || it.links.some((l: unknown) => typeof l !== "string" || !/^https?:\/\//.test(l)))
          e.push(`${p}.links: http(s) 주소 배열`);
        const key = String(it?.name ?? "").toLowerCase();
        if (seen.has(key)) e.push(`${p}: "${it.name}"이(가) 다른 분류에도 있음 (항목은 분류 하나에만)`);
        seen.add(key);
      });
    }
    if (o.quiet && CATEGORY_KEYS.some((k) => (o.sections[k] ?? []).length)) e.push("quiet가 true면 sections는 모두 비워야 함");
  }

  if (!Array.isArray(o.continuing)) e.push("continuing: 배열 (없으면 [])");
  else if (o.continuing.length > 3) e.push("continuing: 최대 3개");
  else o.continuing.forEach((c: any, i: number) => (str(c?.title, `continuing[${i}].title`), str(c?.text, `continuing[${i}].text`)));

  if (!Array.isArray(o.tryThis) || o.tryThis.length > 2) e.push("tryThis: 최대 2개 배열");

  if (o.security !== undefined) {
    if (!Array.isArray(o.security)) e.push("security: 배열 (없으면 [])");
    else {
      if (o.security.length > 5) e.push("security: 최대 5개");
      o.security.forEach((s: any, i: number) => {
        const p = `security[${i}]`;
        if (!SECURITY_LEVELS.includes(s?.level)) e.push(`${p}.level: ${SECURITY_LEVELS.join("|")}`);
        str(s?.title, `${p}.title`);
        str(s?.what, `${p}.what`);
        str(s?.affects, `${p}.affects`, true);
        str(s?.action, `${p}.action`);
        if (!Array.isArray(s?.links) || !s.links.length || s.links.some((l: unknown) => typeof l !== "string" || !/^https?:\/\//.test(l)))
          e.push(`${p}.links: http(s) 주소 1개 이상`);
      });
    }
  }

  return e;
}
