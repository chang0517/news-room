import BriefingView from "@/components/BriefingView";
import { getBriefings } from "@/lib/briefings";

export default function Home() {
  const [latest] = getBriefings();
  if (!latest) {
    return (
      <div className="wrap quiet">
        <h1>아직 브리핑이 없어</h1>
        <p>첫 브리핑이 briefings/ 폴더에 올라오면 여기에 보여.</p>
      </div>
    );
  }
  return <BriefingView b={latest} isLatest />;
}
