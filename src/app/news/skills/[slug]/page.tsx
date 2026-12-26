import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { SKILL_GROUP_META } from "@/lib/skillSchema";
import AddButton from "@/components/AddButton";
import Scene from "@/components/Scene";
import CartTray from "@/components/CartTray";
import { fmtStars, getPicks, getSkill, getSkills } from "@/lib/skills";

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
    <>
    <article className="item">
      <header className="band" data-group={s.group}>
        <div className="wrap band-split">
        <div>
        <p className="kicker">
          <Link href="/news/skills" className="cat">
            {g.name}
          </Link>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {s.repo}
          </a>
          {s.stars ? (
            <span>
              ★ {fmtStars(s.stars)} ({s.starsAt})
            </span>
          ) : null}
          {s.license ? <span>{s.license}</span> : null}
        </p>
        <h1>{s.name}</h1>
        <p className="lead">{s.oneLine}</p>
        {s.say ? <p className="bubble">{s.say}</p> : null}
        {s.apply ? <AddButton slug={s.slug} name={s.name} /> : null}
        </div>
        {s.scene ? <Scene scene={s.scene} title={s.name} /> : null}
        </div>
      </header>
      <div className="wrap">

      <div className="item-body">
        <div className="item-main">
          <section id="use">
            <h2>이럴 때 써</h2>
            <ul className="dots">
              {s.useCases.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>
          <section id="install">
            <h2>설치</h2>
            <pre className="cmd">
              <code>{s.install.join("\n")}</code>
            </pre>
          </section>
          <section id="how">
            <h2>쓰는 법</h2>
            <ol className="steps">
              {s.howTo.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          </section>
          <section id="explain">
            <h2>쉽게 풀어보면</h2>
            {s.explain.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
          <section id="us">
            <h2>우리한테는</h2>
            <p>{s.forUs}</p>
          </section>
          {s.caveats?.length ? (
            <section id="caveats">
              <h2>주의</h2>
              <ul className="dots">
                {s.caveats.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="item-side">
          <section>
            <h2>폐쇄망에서</h2>
            <p>
              <span className="tag" data-airgap={s.airgap}>
                폐쇄망 {s.airgap}
              </span>
            </p>
            {s.airgapNote ? <p>{s.airgapNote}</p> : null}
          </section>
          <section>
            <h2>반입 전에</h2>
            <p>
              외부 skill은 설치 전에 <Link href="/news/skills/skillspector">SkillSpector</Link>로 검사하고 SKILL.md를 한 번 읽어 봐.
            </p>
          </section>
        </aside>
      </div>

      <nav className="pager" aria-label="다른 skill">
        {prev ? (
          <Link href={`/news/skills/${prev.slug}`}>
            <small>이전</small>
            {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/news/skills/${next.slug}`}>
            <small>다음</small>
            {next.name}
          </Link>
        ) : null}
      </nav>
      </div>
    </article>
    <CartTray all={getPicks()} />
    </>
  );
}
