import type { Metadata } from "next";
import SubscribeForm from "@/components/SubscribeForm";
import { mailReady } from "@/lib/mail";

export const metadata: Metadata = { title: "메일로 받기" };

export default function SubscribePage() {
  return (
    <div className="page">
      <header className="band">
        <div className="wrap">
          <h1>새 소식을 메일로 받기</h1>
          <p>매일 아침 새 소식이 올라오면 바로 보내. 올릴 소식이 없는 날은 메일도 없어.</p>
          {mailReady() ? <SubscribeForm /> : <p>메일 기능을 준비하고 있어. 조금만 기다려 줘.</p>}
        </div>
      </header>
      <div className="wrap sub-info">
        <h2>메일 주소는 이렇게 다뤄</h2>
        <ul className="dots">
          <li>회원가입은 없고, 받는 정보는 메일 주소 하나야.</li>
          <li>새 소식을 보내는 데만 써.</li>
          <li>비공개 저장소(Vercel)에 두고, 메일은 Gmail로 보내.</li>
          <li>구독을 취소하면 신청 목록에서 바로 지워. 모든 메일 맨 아래에 취소 링크가 있어.</li>
          <li>동의하지 않으면 신청하지 않아도 되고, 사이트는 그대로 다 볼 수 있어.</li>
        </ul>
        {mailReady() ? (
          <section id="stop" className="sub-stop">
            <h2>구독 취소</h2>
            <SubscribeForm stop />
          </section>
        ) : null}
      </div>
    </div>
  );
}
