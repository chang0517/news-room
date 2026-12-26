"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { CATEGORY_KEYS, CATEGORY_META } from "@/lib/schema";

export function RadarMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeWidth="1.6" opacity=".35" />
      <circle cx="16" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.6" opacity=".6" />
      <path d="M16 16 L27 9.5" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      <circle cx="22.5" cy="20.5" r="1.8" fill="var(--accent)" />
    </svg>
  );
}

export default function Header() {
  const path = usePathname();
  const links = [
    { href: "/news", label: "오늘", active: path === "/news" },
    { href: "/news/skills", label: "Skills 모음", active: path.startsWith("/news/skills") },
    { href: "/news/briefings", label: "지난 업데이트·검색", active: path.startsWith("/news/briefings") },
  ];
  return (
    <header className="header">
      <div className="wrap header-top">
        <Link href="/news" className="logo" aria-label="외부 신기술 레이더 홈">
          <RadarMark />
          <span className="logo-text">
            외부 신기술 레이더
            <small>Daily Tech Radar</small>
          </span>
        </Link>
        <nav className="header-nav" aria-label="주 메뉴">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="header-link" aria-current={l.active ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
      <nav className="catbar" aria-label="분류별 모아보기">
        <div className="wrap catbar-inner">
          <span className="catbar-label">분류별</span>
          {CATEGORY_KEYS.map((k) => {
            const href = `/news/category/${k}`;
            return (
              <Link key={k} href={href} className="cat-pill" data-cat={k} aria-current={path === href ? "page" : undefined}>
                <span aria-hidden="true">{CATEGORY_META[k].emoji}</span>
                {CATEGORY_META[k].name}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
