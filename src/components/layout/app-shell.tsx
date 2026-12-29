import type { RoadmapSummary } from "@/lib/roadmap";
import type { SearchItem } from "@/lib/search";
import { SidebarContent } from "./sidebar-content";
import { Topbar } from "./topbar";

export function AppShell({
  summaries,
  searchIndex,
  children,
}: {
  summaries: RoadmapSummary[];
  searchIndex: SearchItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[268px_1fr]">
      <aside className="sticky top-0 hidden h-screen overflow-y-auto border-r bg-sidebar text-sidebar-foreground lg:block">
        <SidebarContent summaries={summaries} />
      </aside>
      <div className="min-w-0">
        <Topbar summaries={summaries} searchIndex={searchIndex} />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
