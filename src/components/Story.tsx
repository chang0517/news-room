import Link from "next/link";
import { CATEGORY_META, type CategoryKey, type Item } from "@/lib/schema";
import { topicOf } from "@/lib/topics";
import Facts from "./Facts";
import Scene from "./Scene";
import BuildTags from "./Build";

/** 소식 하나: 왼쪽에 뭔지·할 일, 오른쪽에 핵심 숫자 */
export default function Story({ it, category, href }: { it: Item; category: CategoryKey; href: string }) {
  const numbers = it.detail?.numbers?.slice(0, 3) ?? [];
  return (
    <article className="story" data-topic={topicOf(category)}>
      <div className="story-main">
        <p className="kicker">
          <Link href={`/news/category/${category}`} className="cat">
            {CATEGORY_META[category].name}
          </Link>
          {it.org ? <span>{it.org}</span> : null}
          {it.date ? <span>{it.date}</span> : null}
        </p>
        <h2>
          <Link href={href}>{it.name}</Link>
        </h2>
        <p className="story-line">{it.detail?.oneLine ?? it.what}</p>
        <dl className="points">
          <div>
            <dt>{category === "security" ? "할 일" : "활용 아이디어"}</dt>
            <dd>{it.idea}</dd>
          </div>
          {it.build ? (
            <div>
              <dt>직접 만들기</dt>
              <dd>
                <BuildTags build={it.build} />
              </dd>
            </div>
          ) : null}
        </dl>
        <Link href={href} className="more" aria-label={`${it.name} 자세히 보기`}>
          자세히 보기
        </Link>
      </div>
      {it.scene ? <Scene scene={it.scene} title={it.name} /> : null}
      {numbers.length ? <Facts numbers={numbers} wide /> : null}
    </article>
  );
}
