import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoadmapView } from "@/components/roadmap/roadmap-view";
import { getRoadmap, roadmaps } from "@/data";
import { noteKeys } from "@/lib/content";

export const instant = false;

export function generateStaticParams() {
  return roadmaps.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const roadmap = getRoadmap(slug);
  return {
    title: roadmap?.title ?? "Not found",
    description: roadmap?.description,
  };
}

export default async function RoadmapPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const roadmap = getRoadmap(slug);
  if (!roadmap) notFound();

  return <RoadmapView roadmap={roadmap} notes={noteKeys(roadmap.slug)} />;
}
