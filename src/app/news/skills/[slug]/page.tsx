import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { SKILL_GROUP_META } from "@/lib/skillSchema";
import { fmtStars, getSkill, getSkills } from "@/lib/skills";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSkills().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getSkill((await params).slug);
  return { title: s ? s.name : "Skill" };
}

export default async function SkillPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getSkill((await params).slug);
  if (!s) notFound();
  const g = SKILL_GROUP_META[s.group];
  const list = getSkills();
  const idx = list.findIndex((x) => x.slug === s.slug);
  const prev = list[idx - 1];
  const next = list[idx + 1];
  const url = `https://github.com/${s.repo}`;

  return (
    <article className="wrap item-page skill-page" data-cat="skills">
      <nav className="crumbs" aria-label="위치">
        <Link href="/news/skills">Skills 모음</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/news/skills#g-${s.group}`}>
          {g.emoji} {g.name}
        </Link>
      </nav>

      <header className="item-head">
        <span className="cat-tag" data-cat="skills">
          {g.emoji} {g.name}
        </span>
        <h1 className="item-title">{s.name}</h1>
        <p className="item-sub">
          <a href={url} target="_blank" rel="noopener noreferrer">
            {s.repo}
          </a>
          {s.stars ? ` · ★ ${fmtStars(s.stars)} (${s.starsAt})` : ""}
          {s.license ? ` · ${s.license}` : ""}
        </p>
      </header>

      <div className="item-layout">
        <div className="item-main">
          <section className="one-line" aria-label="한 줄로 말하면">
            <span className="one-line-label">한 줄로 말하면</span>
            <p>{s.oneLine}</p>
          </section>

          <section aria-labelledby="exp-h" className="item-sec explain">
            <h2 id="exp-h">쉽게 풀어보면</h2>
            {s.explain.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>

          <section aria-labelledby="use-h" className="item-sec">
            <h2 id="use-h">이럴 때 써</h2>
            <ul className="dots">
              {s.useCases.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="ins-h" className="item-sec">
            <h2 id="ins-h">설치</h2>
            <pre className="cmd">
              <code>{s.install.join("\n")}</code>
            </pre>
          </section>

          <section aria-labelledby="how-h" className="item-sec howto">
            <h2 id="how-h">쓰는 법</h2>
            <ol className="steps">
              {s.howTo.map((h, i) => (
                <li key={h}>
                  <span className="mono">{i + 1}</span>
                  <p>{h}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="us-h" className="item-sec for-us">
            <h2 id="us-h">우리한테는</h2>
            <p>{s.forUs}</p>
          </section>

          {s.caveats?.length ? (
            <section aria-labelledby="cav-h" className="item-sec">
              <h2 id="cav-h">주의</h2>
              <ul className="dots">
                {s.caveats.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="item-side">
          <section className="side-card">
            <h2>폐쇄망에서</h2>
            <p>
              <span className="badge" data-airgap={s.airgap}>
                폐쇄망 {s.airgap}
              </span>
            </p>
            {s.airgapNote ? <p className="muted small">{s.airgapNote}</p> : null}
          </section>
          <section className="side-card">
            <h2>반입 전에</h2>
            <p className="small">
              외부 skill은 설치 전에 <Link href="/news/skills/skillspector">SkillSpector</Link>로 검사하고 SKILL.md를 한 번 읽어 봐.
            </p>
          </section>
          <section className="side-card">
            <h2>출처</h2>
            <ul className="sources">
              <li>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {s.repo} README
                </a>
                <span className="muted small">GitHub</span>
              </li>
            </ul>
          </section>
        </aside>
      </div>

      <nav className="pager" aria-label="다른 skill">
        {prev ? (
          <Link href={`/news/skills/${prev.slug}`} className="pager-link">
            <span>← {prev.name}</span>
            <span>{SKILL_GROUP_META[prev.group].name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/news/skills/${next.slug}`} className="pager-link pager-next">
            <span>{next.name} →</span>
            <span>{SKILL_GROUP_META[next.group].name}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
