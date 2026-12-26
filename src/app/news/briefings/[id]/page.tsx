import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BriefingView from "@/components/BriefingView";
import { dayLabel, getBriefing, getBriefings } from "@/lib/briefings";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBriefings().map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const b = getBriefing((await params).id);
  return { title: b ? `${dayLabel(b.id)} 업데이트` : "업데이트" };
}

export default async function BriefingPage({ params }: { params: Promise<{ id: string }> }) {
  const b = getBriefing((await params).id);
  if (!b) notFound();
  return <BriefingView b={b} isLatest={getBriefings()[0].id === b.id} />;
}
