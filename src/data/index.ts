import type { Roadmap } from "@/types/roadmap";
import { aiEngineering } from "./ai-engineering";
import { backend } from "./backend";
import { comingSoon } from "./coming-soon";
import { databases } from "./databases";
import { dsa } from "./dsa";
import { frontend } from "./frontend";
import { fundamentals } from "./fundamentals";
import { systemDesign } from "./system-design";

export const roadmaps: Roadmap[] = [
  fundamentals,
  dsa,
  systemDesign,
  frontend,
  backend,
  databases,
  aiEngineering,
  ...comingSoon,
];

export function getRoadmap(slug: string): Roadmap | undefined {
  return roadmaps.find((r) => r.slug === slug);
}
