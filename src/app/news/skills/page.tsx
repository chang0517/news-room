import type { Metadata } from "next";
import Link from "next/link";
import { SKILL_GROUPS, SKILL_GROUP_META } from "@/lib/skillSchema";
import { fmtStars, getSkills } from "@/lib/skills";

export const metadata: Metadata = { title: "Skills 모음" };

export default function SkillsPage() {
  const skills = getSkills();
  const picks = skills.filter((s) => s.pick);
  return (
    <div className="wrap page skills-page">
      <header className="page-head">
        <p className="eyebrow mono">Skills</p>
        <h1 className="page-title">쓸 만한 Skills 모음</h1>
        <p className="page-desc">
          최근 것만이 아니라 지금 쓸 만한 skill {skills.length}개를 용도별로 모았어. 누르면 뭔지, 설치·쓰는 법, 사내(폐쇄망)에 들이는 법이 나와.
        </p>
      </header>

      <section className="skill-guide" aria-labelledby="guide-h">
        <h2 id="guide-h" className="sr-only">skill 기본</h2>
        <div className="guide-card">
          <h3>skill이 뭐야?</h3>
          <p>
            에이전트(Claude Code, Codex, Cursor 등)에게 &quot;이 일은 이렇게 해&quot;를 가르치는 <b>설명서(SKILL.md) + 스크립트 묶음</b>이야. 평소엔
            이름과 한 줄 설명만 들고 있다가, 관련된 일이 오면 그때 펼쳐 읽어. 같은 형식(Agent Skills)을 여러 도구가 같이 써서 한 번 만들면 여기저기서 써.
          </p>
        </div>
        <div className="guide-card">
          <h3>설치는 이렇게</h3>
          <ul className="dots">
            <li>
              Claude Code 플러그인: <code>/plugin marketplace add 저장소</code> → <code>/plugin install 이름</code>
            </li>
            <li>
              여러 도구 공통: <code>npx skills add 저장소</code>
            </li>
            <li>
              직접: skill 폴더를 <code>~/.claude/skills/</code>(개인) 또는 프로젝트의 <code>.claude/skills/</code>(팀 공유)에 복사
            </li>
          </ul>
        </div>
        <div className="guide-card">
          <h3>폐쇄망에 들일 때</h3>
          <ol className="dots">
            <li>외부망 PC에서 저장소를 받고 <Link href="/news/skills/skillspector">SkillSpector</Link>로 보안 검사</li>
            <li>통과한 것만 반입해서 사내 Git에 skill 저장소를 만들어 모아 둠</li>
            <li>각자 skill 폴더로 복사. 외부 검색·외부 API가 필요한 skill은 안에서 일부 기능이 안 됨 (카드에 표시)</li>
          </ol>
        </div>
      </section>

      <section aria-labelledby="pick-h">
        <h2 id="pick-h" className="sec-h">
          처음이면 이것부터
        </h2>
        <ul className="skill-grid">
          {picks.map((s) => (
            <SkillCard key={s.slug} s={s} />
          ))}
        </ul>
      </section>

      <nav className="skill-jump" aria-label="용도별 바로가기">
        {SKILL_GROUPS.map((g) => (
          <a key={g} href={`#g-${g}`}>
            {SKILL_GROUP_META[g].emoji} {SKILL_GROUP_META[g].name}
          </a>
        ))}
      </nav>

      {SKILL_GROUPS.map((g) => {
        const list = skills.filter((s) => s.group === g);
        if (!list.length) return null;
        return (
          <section key={g} id={`g-${g}`} className="skill-group" aria-labelledby={`gh-${g}`}>
            <h2 id={`gh-${g}`} className="skill-group-h">
              <span aria-hidden="true">{SKILL_GROUP_META[g].emoji}</span> {SKILL_GROUP_META[g].name}
              <span className="count mono">{list.length}</span>
            </h2>
            <p className="sec-note">{SKILL_GROUP_META[g].desc}</p>
            <ul className="skill-grid">
              {list.map((s) => (
                <SkillCard key={s.slug} s={s} />
              ))}
            </ul>
          </section>
        );
      })}
      <p className="muted small">스타 수는 {skills[0]?.starsAt} 기준. 새로 뜨는 skill은 매일 업데이트의 🛠️ Skills·활용법에 먼저 나오고, 쓸 만하면 여기에 쌓여.</p>
    </div>
  );
}

function SkillCard({ s }: { s: ReturnType<typeof getSkills>[number] }) {
  const stars = fmtStars(s.stars);
  return (
    <li className="skill-card">
      <Link href={`/news/skills/${s.slug}`}>
        <span className="skill-top">
          <strong>{s.name}</strong>
          {stars ? <span className="skill-stars mono">★ {stars}</span> : null}
        </span>
        <span className="skill-line">{s.oneLine}</span>
        <span className="skill-meta">
          <span className="mono">{s.repo}</span>
          <span className="badge" data-airgap={s.airgap}>
            폐쇄망 {s.airgap}
          </span>
        </span>
      </Link>
    </li>
  );
}
