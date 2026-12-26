"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOPICS, type TopicKey } from "@/lib/topics";
import ThemeToggle from "./ThemeToggle";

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

export default function Header({ topics }: { topics: TopicKey[] }) {
  const path = usePathname();
  const links: { href: string; label: string; topic?: TopicKey; active: boolean }[] = [
    { href: "/news", label: "오늘", active: path === "/news" },
    ...topics.map((t) => ({ href: `/news/topic/${t}`, label: TOPICS[t].short, topic: t, active: path === `/news/topic/${t}` })),
    { href: "/news/briefings", label: "전체", active: path.startsWith("/news/briefings") || path.startsWith("/news/category") },
    { href: "/news/skills", label: "Skills", active: path.startsWith("/news/skills") },
  ];
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/news" className="logo">
          <RadarMark />
          <span>외부 신기술 레이더</span>
        </Link>
        <nav aria-label="주 메뉴">
          {links.map((l) => (
            <Link key={l.href} href={l.href} data-topic={l.topic} aria-current={l.active ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
