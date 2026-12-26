import type { Metadata } from "next";
import TokenAction from "@/components/TokenAction";

export const metadata: Metadata = { title: "구독 취소", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <div className="wrap page sub-info">
      <h1>구독을 취소할까?</h1>
      <p>버튼을 누르면 신청 목록에서 메일 주소를 지워.</p>
      <TokenAction api="/api/subscribe/stop" label="구독 취소하기" done="구독을 취소하고 주소를 지웠어. 이제 메일이 안 가." />
    </div>
  );
}
