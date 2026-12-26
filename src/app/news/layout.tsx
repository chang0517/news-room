import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { briefingItems, getBriefings } from "@/lib/briefings";
import { mailReady } from "@/lib/mail";
import { TOPIC_KEYS, topicOf } from "@/lib/topics";

export const metadata: Metadata = {
  title: { default: "외부 신기술 레이더", template: "%s · 외부 신기술 레이더" },
  description: "매일 아침, 외부에서 뜬 AI·에이전트·인프라·반도체 신기술 중 굵직한 것만 골라 쉽게 풀어 쓴 업데이트",
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  const used = new Set(getBriefings().flatMap((b) => briefingItems(b).map((it) => topicOf(it.category))));
  return (
    <>
      <a href="#main" className="skip">
        본문으로 건너뛰기
      </a>
      <Header topics={TOPIC_KEYS.filter((t) => used.has(t))} />
      <main id="main">{children}</main>
      <footer className="footer">
        <p className="wrap">매일 아침 8시쯤 새 소식을 훑고, 출처 2곳 이상이나 공식 발표로 확인된 굵직한 것만 올려. 없는 날은 건너뛰어.{mailReady() ? <> <Link href="/news/subscribe">메일로 받기</Link></> : null}</p>
      </footer>
    </>
  );
}
