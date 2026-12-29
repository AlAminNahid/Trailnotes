"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import type { RoadmapSummary } from "@/lib/roadmap";
import { cn } from "@/lib/utils";

export function SidebarNav({
  summaries,
  onNavigate,
}: {
  summaries: RoadmapSummary[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div>
      <p className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        Subjects
      </p>
      <nav className="flex flex-col gap-0.5" aria-label="Subjects">
        {summaries.map((s) => {
          const href = `/roadmaps/${s.slug}`;
          const active = pathname === href;
          const soon = s.status === "soon";
          return (
            <Link
              key={s.slug}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active &&
                  "bg-accent font-medium text-accent-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  soon ? "bg-border" : "bg-primary/60",
                )}
              />
              <span className="flex-1">{s.title}</span>
              {soon && (
                <Badge variant="secondary" className="text-[10px]">
                  Soon
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
