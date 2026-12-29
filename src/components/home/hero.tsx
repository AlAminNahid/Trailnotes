import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { RoadmapSummary } from "@/lib/roadmap";

export function Hero({ start }: { start: RoadmapSummary }) {
  return (
    <section className="grid items-center gap-6 rounded-2xl border bg-card p-6 text-card-foreground sm:p-9 md:grid-cols-[1fr_auto]">
      <div>
        <h1 className="mb-2.5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Know exactly what to study next.
        </h1>
        <p className="max-w-xl text-base text-muted-foreground">
          Pick a subject and follow it from the first topic to the last. Every
          topic has a note that explains the idea in plain language with
          examples, and Data Structures and Algorithms adds LeetCode problems
          for practice. When you finish a note, the next one is a click away.
        </p>
        <Button asChild size="lg" className="mt-5 h-10 px-4 text-sm">
          <Link href={`/roadmaps/${start.slug}`}>
            Start learning
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>
      <svg
        className="hidden size-36 text-primary md:block"
        viewBox="0 0 72 72"
        aria-hidden="true"
      >
        <path
          d="M16 8H45L58 21V64H16Z M45 8V21H58"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M27 50C27 39 47 43 47 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="27" cy="50" r="4" fill="currentColor" />
        <circle cx="47" cy="32" r="4" fill="currentColor" />
      </svg>
    </section>
  );
}
