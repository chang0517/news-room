import type { Item } from "@/lib/schema";

/** 직접 만들 수 있나: 난이도·폐쇄망 */
export default function BuildTags({ build }: { build: NonNullable<Item["build"]> }) {
  return (
    <span className="tags">
      {build.difficulty ? <span className="tag">난이도 {build.difficulty}</span> : null}
      {build.airgap ? (
        <span className="tag" data-airgap={build.airgap}>
          폐쇄망 {build.airgap}
        </span>
      ) : null}
    </span>
  );
}
