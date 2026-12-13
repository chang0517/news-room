import type { Item } from "@/lib/schema";
import { slugify } from "@/lib/briefings";
import Link from "next/link";

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function BuildCell({ build }: { build: Item["build"] }) {
  if (!build) return <span className="muted">해당 없음</span>;
  return (
    <div className="build">
      <div className="build-chips">
        {build.difficulty ? (
          <span className="chip" data-diff={build.difficulty}>
            난이도 {build.difficulty}
          </span>
        ) : null}
        {build.airgap ? (
          <span className="chip chip-airgap" data-airgap={build.airgap}>
            폐쇄망 {build.airgap}
          </span>
        ) : null}
      </div>
      <p>{build.how}</p>
      {build.airgapNote ? <p className="muted small">{build.airgapNote}</p> : null}
    </div>
  );
}

export function ItemLinks({ links }: { links: string[] }) {
  return (
    <ul className="links">
      {links.map((l) => (
        <li key={l}>
          <a href={l} target="_blank" rel="noopener noreferrer" title={l}>
            <span>{host(l)}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function NameCell({ it, extra, href }: { it: Item; extra?: React.ReactNode; href?: string }) {
  return (
    <>
      {href ? (
        <Link href={href} className="item-name item-link">
          {it.name}
        </Link>
      ) : (
        <strong className="item-name">{it.name}</strong>
      )}
      {it.org || it.date ? (
        <span className="item-sub">{[it.org, it.date].filter(Boolean).join(" · ")}</span>
      ) : null}
      {href ? (
        <Link href={href} className="more-link" aria-hidden="true" tabIndex={-1}>
          {it.detail ? "정리 보기" : "자세히"} →
        </Link>
      ) : null}
      {extra}
    </>
  );
}

export default function ItemTable({
  items,
  extra,
  hrefFor,
}: {
  items: Item[];
  extra?: (it: Item) => React.ReactNode;
  hrefFor?: (it: Item) => string;
}) {
  return (
    <div className="table-wrap">
      <table className="items">
        <thead>
          <tr>
            <th scope="col" className="c-name">이름</th>
            <th scope="col" className="c-what">뭔지</th>
            <th scope="col" className="c-idea">활용 아이디어</th>
            <th scope="col" className="c-build">직접 만들 수 있나</th>
            <th scope="col" className="c-link">링크</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.name} id={slugify(it.name)}>
              <th scope="row" className="c-name">
                <NameCell it={it} extra={extra?.(it)} href={hrefFor?.(it)} />
              </th>
              <td className="c-what" data-label="뭔지">
                <p>{it.what}</p>
                {it.signals?.length ? (
                  <div className="signals">
                    {it.signals.map((s) => (
                      <span key={s} className="signal">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
                        </svg>
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}
              </td>
              <td className="c-idea" data-label="활용 아이디어">
                {it.idea}
              </td>
              <td className="c-build" data-label="직접 만들기">
                <BuildCell build={it.build} />
              </td>
              <td className="c-link" data-label="링크">
                <ItemLinks links={it.links} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
