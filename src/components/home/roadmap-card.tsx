import Link from "next/link";
import { RoadmapIconView } from "@/components/layout/roadmap-icon";
import { plural, type RoadmapSummary } from "@/lib/roadmap";
import { cn } from "@/lib/utils";

export function RoadmapCard({ roadmap }: { roadmap: RoadmapSummary }) {
  const soon = roadmap.status === "soon";

  return (
    <Link
      href={`/roadmaps/${roadmap.slug}`}
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border bg-card p-5 text-card-foreground shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40",
        soon && "opacity-70",
      )}
    >
      <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
        <RoadmapIconView name={roadmap.icon} className="size-5" />
      </span>
      <h3 className="text-base font-semibold">{roadmap.title}</h3>
      <p className="flex-1 text-sm text-muted-foreground">
        {roadmap.description}
      </p>
      {soon ? (
        <p className="text-xs text-muted-foreground">Coming soon</p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {plural(roadmap.topicCount, "topic")}
          {roadmap.problemCount > 0 &&
            ` · ${plural(roadmap.problemCount, "problem")}`}
        </p>
      )}
    </Link>
  );
}
