"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { RoadmapSummary } from "@/lib/roadmap";
import type { SearchItem } from "@/lib/search";
import { SidebarContent } from "./sidebar-content";
import { SiteSearch } from "./site-search";
import { ThemeToggle } from "./theme-toggle";

export function Topbar({
  summaries,
  searchIndex,
}: {
  summaries: RoadmapSummary[];
  searchIndex: SearchItem[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur lg:px-8">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon-lg"
            className="lg:hidden"
            aria-label="Open menu"
          >
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0 sm:max-w-72">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Choose a roadmap
          </SheetDescription>
          <SidebarContent
            summaries={summaries}
            onNavigate={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <SiteSearch items={searchIndex} />

      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
