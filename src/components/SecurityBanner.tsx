import type { SecurityItem } from "@/lib/schema";
import { ItemLinks } from "./ItemTable";

const ORDER = { 긴급: 0, 주의: 1, 참고: 2 } as const;

export default function SecurityBanner({ items }: { items: SecurityItem[] }) {
  const sorted = [...items].sort((a, b) => ORDER[a.level] - ORDER[b.level]);
  const urgent = items.filter((s) => s.level === "긴급").length;

  return (
    <section className="sec-banner" aria-labelledby="sec-banner-h" data-urgent={urgent ? "" : undefined}>
      <div className="sec-banner-head">
        <h2 id="sec-banner-h">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V6L12 3Z" />
            <path d="M12 8v4.5M12 15.8v.2" strokeLinecap="round" />
          </svg>
          보안 레이더
        </h2>
        <p className="sec-banner-sum">
          {items.length ? (
            <>
              이번 주 {items.length}건
              {urgent ? <span className="sec-urgent">긴급 {urgent}건 · 이번 주 안에 확인</span> : null}
            </>
          ) : (
            "이번 주 사내에 영향 있는 보안 이슈 없음"
          )}
        </p>
      </div>
      {sorted.length ? (
        <ul className="sec-list">
          {sorted.map((s) => (
            <li key={s.title} className="sec-card" data-level={s.level}>
              <div className="sec-card-top">
                <span className="sec-level">{s.level}</span>
                {s.affects ? <span className="sec-affects">{s.affects}</span> : null}
              </div>
              <strong className="sec-title">{s.title}</strong>
              <p className="sec-what">{s.what}</p>
              <p className="sec-action">
                <span>할 일</span>
                {s.action}
              </p>
              <ItemLinks links={s.links} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
