import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { NoteLink } from "@/lib/roadmap";
import { cn } from "@/lib/utils";

const card =
  "flex min-w-0 flex-col gap-1 rounded-xl border bg-card px-4 py-3 text-card-foreground transition-colors hover:border-primary hover:bg-muted/60";
const label = "flex items-center gap-1.5 text-sm text-muted-foreground";

export function NotePager({
  groupId,
  roadmapHref,
  roadmapTitle,
  previous,
  next,
}: {
  groupId: string;
  roadmapHref: string;
  roadmapTitle: string;
  previous?: NoteLink;
  next?: NoteLink;
}) {
  const newTopic = next && next.groupId !== groupId;

  return (
    <nav
      aria-label="Previous and next notes"
      className="mt-4 flex flex-col-reverse gap-3 sm:grid sm:grid-cols-2"
    >
      {previous && (
        <Link href={previous.href} className={card}>
          <span className={label}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
          <span className="font-medium">{previous.title}</span>
          {previous.groupId !== groupId && (
            <span className="text-sm text-muted-foreground">
              {previous.groupTitle}
            </span>
          )}
        </Link>
      )}
      <Link
        href={next?.href ?? roadmapHref}
        className={cn(card, "sm:col-start-2 sm:items-end sm:text-right")}
      >
        <span className={label}>
          {next ? (newTopic ? "Next topic" : "Next") : "Last note"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
        <span className="font-medium">
          {next ? next.title : "Back to roadmap"}
        </span>
        {(newTopic || !next) && (
          <span className="text-sm text-muted-foreground">
            {next ? next.groupTitle : roadmapTitle}
          </span>
        )}
      </Link>
    </nav>
  );
}
