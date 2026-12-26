// 브리핑 데이터 형식. briefings/YYYY-MM-DD.json 한 파일 = 하루 업데이트 (좋은 소식이 있는 날만).
// 사이트와 scripts/validate.ts가 같이 씀 — import 없이 두기 (node가 바로 실행).

export const CATEGORY_KEYS = ["model", "skills", "agent", "browser", "dev", "knowledge", "work", "data", "infra", "semi", "security", "etc"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_META: Record<CategoryKey, { emoji: string; name: string; desc: string }> = {
  model: { emoji: "🧠", name: "AI 모델", desc: "새 모델 출시·업데이트, 공개 가중치 모델, 가격·성능 변화" },
  skills: { emoji: "🛠️", name: "Skills·활용법", desc: "스킬, 프롬프트·작업 방식, 공식 사용 가이드, 인기 skill 저장소" },
  agent: { emoji: "🤖", name: "에이전트", desc: "에이전트 제품·기능·프레임워크·운영 기반" },
  browser: { emoji: "🌐", name: "AI 브라우저", desc: "AI가 들어간 브라우저, 에이전트가 사람 대신 웹을 쓰게 하는 브라우저 기술, 기업용 브라우저 통제" },
  dev: { emoji: "💻", name: "개발 방식", desc: "AI 코딩 도구(IDE·CLI·코드 리뷰 봇)와, 앞선 팀들이 에이전트로 개발하는 방식·숫자" },
  knowledge: { emoji: "📚", name: "사내 지식·검색", desc: "사내 문서 검색(RAG), 문서 AI, 지식 관리 — 사내 시스템에 바로 응용할 것" },
  work: { emoji: "🧑‍💼", name: "일하는 방식", desc: "회사들이 AI로 조직·업무를 어떻게 바꿨는지, 내부 메모·생산성 숫자·사례" },
  data: { emoji: "📊", name: "데이터·분석", desc: "자연어로 데이터 묻기(text-to-SQL), 분석·BI용 AI, 대량 데이터 처리" },
  infra: { emoji: "🏗️", name: "인프라·배포", desc: "온프레미스·로컬 추론, 서빙, 폐쇄망 도입 관련" },
  semi: { emoji: "🔬", name: "반도체 설계", desc: "반도체 설계 관점의 새 기술: 칩 구조(칩렛·3D 적층), 새 메모리 구조(HBM·DRAM·NAND), 설계에 영향 주는 공정·패키징 변화, 설계·검증용 AI와 EDA 도구, 주요 학회(IEDM·ISSCC·VLSI·DAC) 발표" },
  security: { emoji: "🔒", name: "보안", desc: "Windows·Linux 서버·PC 보안 패치와 실제 공격에 쓰이는 취약점, 사내 인프라(웹서버·메일·인증·가상화·네트워크 장비) 취약점, AI·개발 도구 취약점, 공급망 공격, 데이터 유출, 암호·인증 변화" },
  etc: { emoji: "📌", name: "기타", desc: "정책·투자 흐름 중 사내에 영향 있는 것" },
};

/** 눌러 가며 보는 그림 */
export const SCENE_ICONS = ["user", "people", "hacker", "server", "pc", "screen", "phone", "ai", "doc", "book", "lock", "shield", "chip", "cloud", "printer", "db", "code", "gear", "globe", "key", "mail", "chart", "box"] as const;
export type SceneIconName = (typeof SCENE_ICONS)[number];
export type Scene = {
  /** 등장인물 2~4개, 왼쪽부터 */
  actors: { icon: SceneIconName; name: string }[];
  /** 상황 1~2개. 예: "공격받을 때" / "막았을 때", "전에는" / "이제는" */
  tabs: {
    name: string;
    /** 한 단계 = from번 인물이 to번 인물에게 label을 보냄 (같은 번호면 혼자 하는 일) */
    steps: { from: number; to: number; label: string; text: string; tone?: "good" | "bad" }[];
  }[];
};

/** 이 날짜(id) 이후 브리핑부터 모든 항목에 scene이 필수 */
const SCENE_REQUIRED_FROM = "2026-12-28";

export function validateScene(s: any, p: string): string[] {
  const e: string[] = [];
  const text = (v: unknown, f: string, max: number) => {
    if (typeof v !== "string" || !v.trim() || v.length > max) e.push(`${p}.${f}: 1~${max}자`);
  };
  if (!Array.isArray(s?.actors) || s.actors.length < 2 || s.actors.length > 4) return [`${p}.actors: 2~4개`];
  s.actors.forEach((a: any, i: number) => {
    if (!SCENE_ICONS.includes(a?.icon)) e.push(`${p}.actors[${i}].icon: ${SCENE_ICONS.join("|")}`);
    text(a?.name, `actors[${i}].name`, 13);
  });
  if (new Set(s.actors.map((a: any) => a?.name)).size !== s.actors.length) e.push(`${p}.actors: 이름이 겹침`);
  if (!Array.isArray(s.tabs) || s.tabs.length < 1 || s.tabs.length > 2) return [...e, `${p}.tabs: 1~2개`];
  s.tabs.forEach((t: any, i: number) => {
    text(t?.name, `tabs[${i}].name`, 14);
    if (!Array.isArray(t?.steps) || t.steps.length < 1 || t.steps.length > 5) return void e.push(`${p}.tabs[${i}].steps: 1~5개`);
    t.steps.forEach((st: any, j: number) => {
      const q = `tabs[${i}].steps[${j}]`;
      for (const k of ["from", "to"]) if (!Number.isInteger(st?.[k]) || st[k] < 0 || st[k] >= s.actors.length) e.push(`${p}.${q}.${k}: 등장인물 번호 0~${s.actors.length - 1}`);
      text(st?.label, `${q}.label`, 12);
      text(st?.text, `${q}.text`, 60);
      if (st?.tone !== undefined && st.tone !== "good" && st.tone !== "bad") e.push(`${p}.${q}.tone: good|bad`);
    });
  });
  return e;
}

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
  /** 눌러 가며 보는 그림. 모든 항목에 하나씩 */
  scene?: Scene;
  /** 항목을 눌렀을 때 보여 줄 정리. 참고한 기사를 읽고 씀. DETAIL_REQUIRED_FROM 이후 브리핑은 필수 */
  detail?: ItemDetail;
};

export type ItemDetail = {
  /** 한 줄로 말하면 — 이 분야를 모르는 사람도 바로 알아듣는 말로 */
  oneLine: string;
  /** 쉽게 풀어보면 — 2~6문단. 뭔지, 어떻게 돌아가는지, 비유, 전과 뭐가 다른지 */
  explain: string[];
  /** 핵심만 3~6줄 */
  summary: string[];
  /** 왜 화제인지 (선택) */
  why?: string;
  /** 우리한테는 — 폐쇄망·사내 시스템 개발 관점에서 무슨 의미인지 (선택) */
  forUs?: string;
  /** 용어 풀이 (선택) */
  glossary?: { term: string; meaning: string }[];
  /** 주요 숫자 (선택) */
  numbers?: { label: string; value: string }[];
  /** 적용 방법 단계. skills 분류는 필수. security 분류는 조치 방법으로 필수 */
  howTo?: string[];
  /** 한계·주의 (선택) */
  caveats?: string[];
  /** 참고한 기사·문서 */
  sources: { title: string; url: string; site?: string; date?: string }[];
};

export type Briefing = {
  /** 파일 이름과 같음: 업데이트 날짜 YYYY-MM-DD (매일 1개, 좋은 소식이 있는 날만) */
  id: string;
  /** 다룬 기간. 매일 업데이트면 보통 지난 업데이트 다음 날 ~ 오늘 */
  period: { start: string; end: string };
  publishedAt: string;
  /** 매일 업데이트는 소식이 없으면 파일을 만들지 않으니 보통 false */
  quiet: boolean;
  /** 그날 한 줄 요약 */
  summary: string;
  /** 오늘의 핵심 1~3개 */
  top3: { category: CategoryKey; name: string; line: string }[];
  sections: Record<CategoryKey, Item[]>;
  continuing: { title: string; text: string; link?: string }[];
  tryThis: string[];
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** 이 날짜(id) 이후 브리핑부터 모든 항목에 detail이 필수 */
export const DETAIL_REQUIRED_FROM = "2026-12-14";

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
  else if (o.period.start > o.period.end) e.push("period.start가 end보다 늦음");
  if (Number.isNaN(Date.parse(o.publishedAt))) e.push("publishedAt: ISO 날짜여야 함");
  if (typeof o.quiet !== "boolean") e.push("quiet: true/false");
  str(o.summary, "summary");

  if (!Array.isArray(o.top3) || o.top3.length > 3) e.push("top3: 최대 3개 배열");
  else if (!o.quiet && o.top3.length === 0) e.push("top3: 오늘의 핵심 1개 이상");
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
        if (it?.scene !== undefined) e.push(...validateScene(it.scene, `${p}.scene`));
        else if (String(o.id) >= SCENE_REQUIRED_FROM) e.push(`${p}.scene: 눌러 가며 보는 그림이 필요함 (docs/scheduled-task.md의 scene 설명 참고)`);
        const d = it?.detail;
        if (d === undefined) {
          if (String(o.id) >= DETAIL_REQUIRED_FROM) e.push(`${p}.detail: 항목 정리가 필요함 (summary, sources 등)`);
        } else if (!d || typeof d !== "object") e.push(`${p}.detail: 객체여야 함`);
        else {
          const strArr = (v: unknown, path: string, min: number, max: number, optional = false) => {
            if (v === undefined && optional) return;
            if (!Array.isArray(v) || v.length < min || v.length > max || v.some((x) => typeof x !== "string" || !x.trim()))
              e.push(`${path}: 문자열 ${min}~${max}개 배열`);
          };
          str(d.oneLine, `${p}.detail.oneLine`);
          strArr(d.explain, `${p}.detail.explain`, 2, 6);
          if (Array.isArray(d.explain) && d.explain.join("").length < 300)
            e.push(`${p}.detail.explain: 너무 짧음 (모르는 사람도 이해하게 300자 이상으로 풀어서)`);
          strArr(d.summary, `${p}.detail.summary`, 3, 6);
          str(d.why, `${p}.detail.why`, true);
          str(d.forUs, `${p}.detail.forUs`, true);
          if (d.glossary !== undefined && (!Array.isArray(d.glossary) || d.glossary.some((g: any) => !g?.term || !g?.meaning)))
            e.push(`${p}.detail.glossary: { term, meaning } 배열`);
          strArr(d.howTo, `${p}.detail.howTo`, 2, 8, k !== "skills" && k !== "security");
          if (k === "skills" && d.howTo === undefined) e.push(`${p}.detail.howTo: Skills·활용법 항목은 적용 방법이 필수`);
          if (k === "security" && d.howTo === undefined) e.push(`${p}.detail.howTo: 보안 항목은 조치 방법이 필수`);
          strArr(d.caveats, `${p}.detail.caveats`, 1, 5, true);
          if (d.numbers !== undefined && (!Array.isArray(d.numbers) || d.numbers.some((n: any) => !n?.label || !n?.value)))
            e.push(`${p}.detail.numbers: { label, value } 배열`);
          if (!Array.isArray(d.sources) || !d.sources.length || d.sources.some((s: any) => !s?.title || !/^https?:\/\//.test(s?.url ?? "")))
            e.push(`${p}.detail.sources: { title, url } 1개 이상`);
        }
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

  return e;
}
