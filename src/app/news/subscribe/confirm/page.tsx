import type { Metadata } from "next";
import TokenAction from "@/components/TokenAction";

export const metadata: Metadata = { title: "메일 신청 확인", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <div className="wrap page sub-info">
      <h1>거의 다 됐어</h1>
      <p>아래 버튼을 누르면 다음 새 소식부터 메일로 보내.</p>
      <TokenAction api="/api/subscribe/confirm" label="메일 받기 시작" done="신청이 끝났어. 다음 새 소식부터 보낼게." />
    </div>
  );
}
