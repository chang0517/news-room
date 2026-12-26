import Link from "next/link";
import BriefingView from "@/components/BriefingView";
import DayList from "@/components/DayList";
import { getBriefings, toDay } from "@/lib/briefings";

export default function Home() {
  const [latest, ...rest] = getBriefings();
  if (!latest) {
    return (
      <div className="wrap page-head">
        <h1>아직 소식이 없어</h1>
        <p>첫 소식이 briefings/ 폴더에 올라오면 여기에 보여.</p>
      </div>
    );
  }
  return (
    <BriefingView b={latest} isLatest>
      <section className="recent" aria-labelledby="recent-h">
        <div className="recent-head">
          <h2 id="recent-h">최근 소식</h2>
          <Link href="/news/briefings" className="more">
            전체 보기·검색
          </Link>
        </div>
        <DayList days={rest.slice(0, 7).map(toDay)} />
      </section>
    </BriefingView>
  );
}
