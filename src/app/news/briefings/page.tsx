import type { Metadata } from "next";
import { briefingItems, getBriefings, toDay } from "@/lib/briefings";
import ArchiveSearch from "@/components/ArchiveSearch";

export const metadata: Metadata = { title: "지난 소식" };

export default function Archive() {
  const briefings = getBriefings();
  const hay = briefings.map((b) =>
    briefingItems(b).map((it) =>
      [
        it.name,
        it.org,
        it.what,
        it.idea,
        it.detail?.oneLine,
        it.build?.how,
        it.build?.difficulty ? `난이도 ${it.build.difficulty}` : "",
        it.build?.airgap ? `폐쇄망 ${it.build.airgap}` : "",
        it.build?.airgapNote,
        ...(it.signals ?? []),
      ]
        .join(" ")
        .toLowerCase(),
    ),
  );
  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>지난 소식</h1>
      </header>
      <ArchiveSearch days={briefings.map(toDay)} hay={hay} />
    </div>
  );
}
