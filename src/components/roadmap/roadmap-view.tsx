"use client";

import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOpenGroups } from "@/hooks/use-open-groups";
import { plural } from "@/lib/roadmap";
import { cn } from "@/lib/utils";
import type { Difficulty, Roadmap } from "@/types/roadmap";
import { Breadcrumb } from "./breadcrumb";
import { ProblemItem } from "./problem-item";
import { TopicGroup } from "./topic-group";
import { TopicItem } from "./topic-item";

const DIFFICULTIES: ("All" | Difficulty)[] = ["All", "Easy", "Medium", "Hard"];

interface Entry {
  text: string;
  difficulty?: Difficulty;
  node: ReactNode;
}

export function RoadmapView({
  roadmap,
  notes = [],
}: {
  roadmap: Roadmap;
  notes?: string[];
}) {
  const sections = roadmap.sections ?? [];

  const [activeId, setActiveId] = useState(sections[0]?.id);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"All" | Difficulty>("All");

  const [opened, updateOpened] = useOpenGroups(roadmap.slug);

  const section = sections.find((s) => s.id === activeId) ?? sections[0];
  const q = query.trim().toLowerCase();

  if (!section) return null;

  const groups =
    section.kind === "topics"
      ? section.groups.map((group) => ({
          group,
          entries: group.items.map<Entry>((topic) => {
            return {
              text: [group.title, topic.title, ...(topic.subtopics ?? [])]
                .join(" ")
                .toLowerCase(),
              node: (
                <TopicItem
                  key={topic.id}
                  topic={topic}
                  noteHref={
                    notes.includes(`${group.id}/${topic.id}`)
                      ? `/roadmaps/${roadmap.slug}/${group.id}/${topic.id}`
                      : undefined
                  }
                />
              ),
            };
          }),
        }))
      : section.groups.map((group) => ({
          group,
          entries: group.items.map<Entry>((problem) => {
            return {
              difficulty: problem.difficulty,
              text: [
                group.title,
                problem.title,
                problem.number,
                problem.leetcodeId,
              ]
                .join(" ")
                .toLowerCase(),
              node: <ProblemItem key={problem.id} problem={problem} />,
            };
          }),
        }));

  const setAll = (isOpen: boolean) => {
    const next: Record<string, boolean> = {};
    for (const { group } of groups) next[`${section.id}:${group.id}`] = isOpen;
    updateOpened((o) => ({ ...o, ...next }));
  };

  const blocks = groups.map(({ group, entries }, i) => {
    const visible = entries.filter(
      (e) =>
        (!q || e.text.includes(q)) &&
        (difficulty === "All" || e.difficulty === difficulty),
    );
    if (visible.length === 0) return null;

    const key = `${section.id}:${group.id}`;
    return (
      <TopicGroup
        key={key}
        index={i + 1}
        title={group.title}
        note={group.note}
        count={plural(
          entries.length,
          section.kind === "problems" ? "problem" : "topic",
        )}
        open={q ? true : !!opened[key]}
        onToggleOpen={() => updateOpened((o) => ({ ...o, [key]: !o[key] }))}
      >
        {visible.map((e) => e.node)}
      </TopicGroup>
    );
  });

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <div>
        <Breadcrumb title={roadmap.title} />
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">
          {roadmap.title}
        </h1>
        <p className="mt-1.5 max-w-xl text-muted-foreground">
          {roadmap.description}
        </p>
      </div>

      {sections.length > 1 && (
        <div
          role="tablist"
          aria-label={`${roadmap.title} sections`}
          className="-mb-1 flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)]"
        >
          {sections.map((s) => {
            const selected = s.id === section.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(s.id)}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3.5 py-2.5 text-sm text-muted-foreground hover:text-foreground",
                  selected &&
                    "border-primary font-medium text-foreground hover:text-foreground",
                )}
              >
                {s.name}
                <span className="text-xs tabular-nums text-muted-foreground">
                  {s.groups.reduce((n, g) => n + g.items.length, 0)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              section.kind === "problems" ? "Filter problems" : "Filter topics"
            }
            aria-label={
              section.kind === "problems" ? "Filter problems" : "Filter topics"
            }
            className="h-9 pl-9"
          />
        </div>
        {section.kind === "problems" && (
          <div className="flex gap-1.5" role="group" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => (
              <Button
                key={d}
                size="sm"
                variant={difficulty === d ? "default" : "outline"}
                aria-pressed={difficulty === d}
                onClick={() => setDifficulty(d)}
              >
                {d}
              </Button>
            ))}
          </div>
        )}
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setAll(true)}>
            Expand all
          </Button>
          <Button variant="outline" onClick={() => setAll(false)}>
            Collapse all
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3.5">
        {blocks}
        {!blocks.some(Boolean) && (
          <p className="py-12 text-center text-muted-foreground">
            Nothing matches. Try a different search or filter.
          </p>
        )}
      </div>
    </div>
  );
}
