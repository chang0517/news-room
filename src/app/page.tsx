import Link from "next/link";
import { RadarMark } from "@/components/Header";
import ThemeToggle from "@/components/ThemeToggle";
import { dayLabel, getBriefings } from "@/lib/briefings";

export default function Hub() {
  const latest = getBriefings()[0];
  return (
    <main id="main" className="wrap hub">
      <div className="hub-head">
        <h1>mini-project</h1>
        <ThemeToggle />
      </div>
      <ul className="hub-list">
        <li>
          <Link href="/news" className="hub-card">
            <span className="hub-icon">
              <RadarMark size={30} />
            </span>
            <strong>외부 신기술 레이더</strong>
            <span>AI·보안·반도체 새 소식 중 굵직한 것만 쉽게 풀어 써</span>
            {latest && <small>최근 업데이트 {dayLabel(latest.id)}</small>}
          </Link>
        </li>
        <li>
          <a href="/soccer" className="hub-card">
            <span className="hub-icon" aria-hidden="true">
              ⚽
            </span>
            <strong>축구 스쿼드</strong>
            <span>팀 스쿼드 관리 앱</span>
          </a>
        </li>
      </ul>
    </main>
  );
}
