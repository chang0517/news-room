import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BriefingView from "@/components/BriefingView";
import { getBriefing, getBriefings, periodLabel } from "@/lib/briefings";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBriefings().map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const b = getBriefing((await params).id);
  return { title: b ? `${periodLabel(b)} 브리핑` : "브리핑" };
}

export default async function BriefingPage({ params }: { params: Promise<{ id: string }> }) {
  const b = getBriefing((await params).id);
  if (!b) notFound();
  return <BriefingView b={b} isLatest={getBriefings()[0].id === b.id} />;
}
