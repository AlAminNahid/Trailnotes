import type { Roadmap, RoadmapIcon } from "@/types/roadmap";

export function itemKey(
  roadmap: string,
  section: string,
  group: string,
  item: string,
) {
  return `${roadmap}:${section}:${group}:${item}`;
}

export function getItemIds(roadmap: Roadmap, kind?: "topics" | "problems") {
  const ids: string[] = [];
  for (const section of roadmap.sections ?? []) {
    if (kind && section.kind !== kind) continue;
    for (const group of section.groups) {
      for (const item of group.items) {
        ids.push(itemKey(roadmap.slug, section.id, group.id, item.id));
      }
    }
  }
  return ids;
}

export interface RoadmapSummary {
  slug: string;
  title: string;
  description: string;
  icon: RoadmapIcon;
  status: Roadmap["status"];
  itemIds: string[];
  problemIds: string[];
}

export function summarise(roadmap: Roadmap): RoadmapSummary {
  return {
    slug: roadmap.slug,
    title: roadmap.title,
    description: roadmap.description,
    icon: roadmap.icon,
    status: roadmap.status,
    itemIds: getItemIds(roadmap),
    problemIds: getItemIds(roadmap, "problems"),
  };
}

export function percent(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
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
