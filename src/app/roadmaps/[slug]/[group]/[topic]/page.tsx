import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown, { type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { NoteDoneButton } from "@/components/roadmap/note-done-button";
import { NotePager } from "@/components/roadmap/note-pager";
import { getRoadmap } from "@/data";
import { getNote, listNotes, noteKeys } from "@/lib/content";
import { getSections, headingId } from "@/lib/headings";
import { getNoteNeighbours, itemKey } from "@/lib/roadmap";

export const instant = false;

type Params = Promise<{ slug: string; group: string; topic: string }>;

export function generateStaticParams() {
  return listNotes().map((n) => ({
    slug: n.roadmap,
    group: n.group,
    topic: n.topic,
  }));
}

function findTopic(slug: string, groupId: string, topicId: string) {
  const roadmap = getRoadmap(slug);
  for (const section of roadmap?.sections ?? []) {
    if (section.kind !== "topics") continue;
    const group = section.groups.find((g) => g.id === groupId);
    const topic = group?.items.find((t) => t.id === topicId);
    if (roadmap && group && topic) return { roadmap, section, group, topic };
  }
  return null;
}

function formatMonth(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug, group, topic } = await params;
  const note = getNote(slug, group, topic);
  return { title: note?.title ?? "Not found" };
}

type HastNode = NonNullable<ExtraProps["node"]>["children"][number];

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

function SectionHeading({
  node,
  ...props
}: React.ComponentProps<"h2"> & ExtraProps) {
  const text = node ? node.children.map(textOf).join("") : "";
  return <h2 {...props} id={headingId(text)} />;
}

export default async function NotePage({ params }: { params: Params }) {
  const { slug, group, topic } = await params;
  const found = findTopic(slug, group, topic);
  const note = getNote(slug, group, topic);
  if (!found || !note) notFound();

  const id = itemKey(slug, found.section.id, found.group.id, found.topic.id);

  const { previous, next } = getNoteNeighbours(
    found.roadmap,
    noteKeys(slug),
    group,
    topic,
  );

  const sections = getSections(note.body);

  return (
    <div className="@container">
      <div className="mx-auto flex max-w-[75rem] justify-center gap-8">
        <article className="flex min-w-0 max-w-[58rem] flex-1 flex-col">
          <div className="reading flex flex-col gap-6 rounded-2xl border px-5 py-7 sm:px-10 sm:py-10">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>{" "}
                /{" "}
                <Link
                  href={`/roadmaps/${slug}`}
                  className="hover:text-foreground"
                >
                  {found.roadmap.title}
                </Link>{" "}
                / {found.group.title}
              </p>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight">
                {note.title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Last reviewed {formatMonth(note.reviewed)}
              </p>
            </div>

            <div className="prose max-w-none">
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{ h2: SectionHeading }}
              >
                {note.body}
              </Markdown>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t pt-5">
              <NoteDoneButton id={id} />
              <Link
                href={`/roadmaps/${slug}`}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Back to roadmap
              </Link>
            </div>
          </div>
          <NotePager
            groupId={group}
            roadmapHref={`/roadmaps/${slug}`}
            roadmapTitle={found.roadmap.title}
            previous={previous}
            next={next}
          />
        </article>

        {sections.length > 1 && (
          <nav
            aria-label="On this page"
            className="sticky top-24 hidden max-h-[calc(100vh-7rem)] w-56 shrink-0 self-start overflow-y-auto pt-2 @4xl:block"
          >
            <p className="mb-2 text-sm font-medium">On this page</p>
            <ul className="border-l">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="-ml-px block border-l border-transparent py-1.5 pl-3 text-sm text-muted-foreground hover:border-primary hover:text-foreground"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
