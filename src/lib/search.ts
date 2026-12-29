import type { Difficulty, Roadmap } from "@/types/roadmap";

export interface SearchItem {
  key: string;
  title: string;
  roadmap: string;
  group: string;
  href: string;
  keywords?: string;
  leetcodeId?: number;
  difficulty?: Difficulty;
}

export function buildSearchIndex(
  roadmaps: Roadmap[],
  noteKeys: (slug: string) => string[],
): SearchItem[] {
  const items: SearchItem[] = [];
  for (const roadmap of roadmaps) {
    if (roadmap.status !== "live") continue;
    const base = `/roadmaps/${roadmap.slug}`;
    const written = new Set(noteKeys(roadmap.slug));
    for (const section of roadmap.sections ?? []) {
      if (section.kind === "topics") {
        for (const group of section.groups) {
          for (const topic of group.items) {
            const path = `${group.id}/${topic.id}`;
            items.push({
              key: `${roadmap.slug}/${section.id}/${path}`,
              title: topic.title,
              roadmap: roadmap.title,
              group: group.title,
              href: written.has(path) ? `${base}/${path}` : base,
              keywords: topic.subtopics?.join(" "),
            });
          }
        }
      } else {
        for (const group of section.groups) {
          for (const problem of group.items) {
            items.push({
              key: `${roadmap.slug}/${section.id}/${group.id}/${problem.id}`,
              title: problem.title,
              roadmap: roadmap.title,
              group: group.title,
              href: `https://leetcode.com/problems/${problem.slug}/`,
              leetcodeId: problem.leetcodeId,
              difficulty: problem.difficulty,
            });
          }
        }
      }
    }
  }
  return items;
}

function rank(item: SearchItem, query: string, words: string[]) {
  const title = item.title.toLowerCase();
  const id = item.leetcodeId === undefined ? "" : String(item.leetcodeId);
  if (id === query || title === query) return 0;

  const text = `${title} ${item.group} ${item.keywords ?? ""}`.toLowerCase();
  if (!words.every((w) => text.includes(w) || id === w)) return null;

  if (title.startsWith(query)) return 1;
  if (title.includes(` ${query}`)) return 2;
  if (words.every((w) => title.includes(w))) return 3;
  return 4;
}

export function searchItems(items: SearchItem[], input: string, limit = 8) {
  const query = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return [];
  const words = query.split(" ");
  return items
    .flatMap((item) => {
      const score = rank(item, query, words);
      return score === null ? [] : [{ item, score }];
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((match) => match.item);
}
