import type { Roadmap, RoadmapIcon } from "@/types/roadmap";

function countItems(roadmap: Roadmap, kind: "topics" | "problems") {
  let count = 0;
  for (const section of roadmap.sections ?? []) {
    if (section.kind !== kind) continue;
    for (const group of section.groups) count += group.items.length;
  }
  return count;
}

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export interface RoadmapSummary {
  slug: string;
  title: string;
  description: string;
  icon: RoadmapIcon;
  status: Roadmap["status"];
  topicCount: number;
  problemCount: number;
}

export function summarise(roadmap: Roadmap): RoadmapSummary {
  return {
    slug: roadmap.slug,
    title: roadmap.title,
    description: roadmap.description,
    icon: roadmap.icon,
    status: roadmap.status,
    topicCount: countItems(roadmap, "topics"),
    problemCount: countItems(roadmap, "problems"),
  };
}

export interface NoteLink {
  href: string;
  title: string;
  groupId: string;
  groupTitle: string;
}

export function getNoteNeighbours(
  roadmap: Roadmap,
  noteKeys: string[],
  groupId: string,
  topicId: string,
): { previous?: NoteLink; next?: NoteLink } {
  const written = new Set(noteKeys);
  const links: NoteLink[] = [];
  let current = -1;
  for (const section of roadmap.sections ?? []) {
    if (section.kind !== "topics") continue;
    for (const group of section.groups) {
      for (const topic of group.items) {
        if (!written.has(`${group.id}/${topic.id}`)) continue;
        if (group.id === groupId && topic.id === topicId) {
          current = links.length;
        }
        links.push({
          href: `/roadmaps/${roadmap.slug}/${group.id}/${topic.id}`,
          title: topic.title,
          groupId: group.id,
          groupTitle: group.title,
        });
      }
    }
  }
  if (current === -1) return {};
  return { previous: links[current - 1], next: links[current + 1] };
}
