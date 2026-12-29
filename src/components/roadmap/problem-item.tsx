import { ArrowUpRight } from "lucide-react";
import type { Problem } from "@/types/roadmap";
import { DifficultyBadge } from "./difficulty-badge";

export function ProblemItem({ problem }: { problem: Problem }) {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0 sm:px-5">
      <span className="hidden w-6 shrink-0 text-xs tabular-nums text-muted-foreground sm:block">
        {problem.number}
      </span>
      <span className="min-w-0 flex-1 text-[15px]">{problem.title}</span>
      <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">
        LC {problem.leetcodeId}
      </span>
      <DifficultyBadge difficulty={problem.difficulty} />
      <a
        href={`https://leetcode.com/problems/${problem.slug}/`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${problem.title} on LeetCode${problem.premium ? " (premium)" : ""}`}
        className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[13px] text-primary hover:bg-accent dark:text-accent-foreground"
      >
        Open{problem.premium ? " (premium)" : ""}
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}
