import type { Metadata } from "next";
import Link from "next/link";
import CartTray from "@/components/CartTray";
import Scene from "@/components/Scene";
import SkillShop from "@/components/SkillShop";
import { fmtStars, getPicks, getSkill, getSkills } from "@/lib/skills";

export const metadata: Metadata = { title: "Skills 골라 담기" };

export default function SkillsPage() {
  const skills = getSkills();
  const intro = getSkill("anthropic-document-skills");
  return (
    <div className="page">
      <header className="band" data-topic="dev">
        <div className="wrap band-split">
          <div>
          <h1>AI에게 일하는 법을 가르치는 Skills {skills.length}개</h1>
          <p>skill은 &quot;이 일은 이렇게 해&quot;라고 적힌 설명서야. 깔아 두면 AI가 관련된 일을 할 때 알아서 꺼내 읽어.</p>
          <p>마음에 드는 걸 담으면 한 번에 설치하는 명령을 만들어 줘.</p>
          </div>
          {intro?.scene ? <Scene scene={intro.scene} title="skill이 하는 일" /> : null}
        </div>
      </header>
      <div className="wrap">
        <SkillShop
          skills={skills.map((s) => ({
            slug: s.slug,
            name: s.name,
            repo: s.repo,
            group: s.group,
            pick: !!s.pick,
            short: s.short ?? s.oneLine,
            say: s.say,
            useCases: s.useCases,
            airgap: s.airgap,
            stars: fmtStars(s.stars),
            canAdd: !!s.apply,
            scene: s.scene,
          }))}
        />
        <p className="found">
          모두 외부에서 만든 거라 설치 전에 내용을 한 번 읽어 보고, 회사에 들일 때는 <Link href="/news/skills/skillspector">SkillSpector</Link>로 검사해 봐. 스타 수는{" "}
          {skills[0]?.starsAt} 기준이야.
        </p>
      </div>
      <CartTray all={getPicks()} />
    </div>
  );
}
