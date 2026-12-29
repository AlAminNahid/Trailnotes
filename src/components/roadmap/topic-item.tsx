import { BookOpen } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Topic } from "@/types/roadmap";

export function TopicItem({
  topic,
  noteHref,
}: {
  topic: Topic;
  noteHref?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex gap-3 border-b px-4 py-3 last:border-b-0 sm:px-5",
        noteHref && "hover:bg-muted/60",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px]">
          {noteHref ? (
            // The ::after overlay makes the whole row open the note.
            <Link href={noteHref} className="after:absolute after:inset-0">
              {topic.title}
            </Link>
          ) : (
            topic.title
          )}
        </span>
        {topic.subtopics && (
          <span className="mt-2 flex flex-wrap gap-1.5">
            {topic.subtopics.map((s) => (
              <span
                key={s}
                className="rounded-full border bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </span>
        )}
      </span>
      {noteHref && (
        <span
          aria-hidden="true"
          className="inline-flex h-fit shrink-0 items-center gap-1.5 px-2 py-1 text-[13px] text-primary dark:text-accent-foreground"
        >
          <BookOpen className="size-3.5" />
          Notes
        </span>
      )}
    </div>
  );
}
