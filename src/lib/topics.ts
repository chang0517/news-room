import type { CategoryKey } from "./schema";

// 화면에서 쓰는 큰 주제. 데이터의 12개 분류(CategoryKey)를 5개로 묶음.
export const TOPIC_KEYS = ["ai", "dev", "semi", "security", "work"] as const;
export type TopicKey = (typeof TOPIC_KEYS)[number];

export const TOPICS: Record<TopicKey, { name: string; short: string; desc: string; cats: CategoryKey[] }> = {
  ai: { name: "AI·에이전트", short: "AI", desc: "새 AI 모델, 일을 대신 하는 에이전트, AI 브라우저", cats: ["model", "agent", "browser"] },
  dev: { name: "개발·인프라", short: "개발", desc: "AI로 개발하는 법, 새 skill, 사내 서버에 올리는 기술", cats: ["skills", "dev", "infra"] },
  semi: { name: "반도체", short: "반도체", desc: "칩 구조, 새 메모리, 공정·패키징, 설계 자동화", cats: ["semi"] },
  security: { name: "보안", short: "보안", desc: "지금 공격받는 취약점과 해야 할 조치", cats: ["security"] },
  work: { name: "업무·데이터", short: "업무", desc: "사내 지식 검색, 데이터 분석, 일하는 방식의 변화", cats: ["knowledge", "work", "data", "etc"] },
};

export const topicOf = (c: CategoryKey) => TOPIC_KEYS.find((t) => TOPICS[t].cats.includes(c))!;
