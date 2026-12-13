import BriefingView from "@/components/BriefingView";
import Timeline from "@/components/Timeline";
import { getBriefings } from "@/lib/briefings";

export default function Home() {
  const [latest, ...rest] = getBriefings();
  if (!latest) {
    return (
      <div className="wrap quiet">
        <h1>아직 업데이트가 없어</h1>
        <p>첫 업데이트가 briefings/ 폴더에 올라오면 여기에 보여.</p>
      </div>
    );
  }
  return (
    <BriefingView b={latest} isLatest>
      <Timeline briefings={rest.slice(0, 14)} title="최근 업데이트" />
    </BriefingView>
  );
}
