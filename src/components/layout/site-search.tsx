"use client";

import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { DifficultyBadge } from "@/components/roadmap/difficulty-badge";
import { Input } from "@/components/ui/input";
import { searchItems, type SearchItem } from "@/lib/search";
import { cn } from "@/lib/utils";

export function SiteSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const listId = useId();

  const results = searchItems(items, query);
  const showPanel = open && query.trim() !== "";
  const showResults = showPanel && results.length > 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (showResults) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [active, showResults]);

  const finish = () => {
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && showPanel) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Enter" && showResults) {
      e.preventDefault();
      activeRef.current?.click();
    } else if (
      (e.key === "ArrowDown" || e.key === "ArrowUp") &&
      results.length > 0
    ) {
      e.preventDefault();
      if (!showPanel) {
        setOpen(true);
        return;
      }
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    }
  };

  return (
    <div
      className="min-w-0 max-w-md flex-1 sm:relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          type="search"
          role="combobox"
          autoComplete="off"
          placeholder="Search"
          aria-label="Search topics and problems"
          aria-expanded={showResults}
          aria-controls={showResults ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            showResults ? `${listId}-${active}` : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-9 pl-9"
        />
        {!query && (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground sm:block"
          >
            ⌘K
          </kbd>
        )}
      </div>

      {showPanel && (
        <div className="absolute inset-x-4 top-full mt-2 max-h-[min(28rem,70vh)] overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg sm:inset-x-0">
          {showResults ? (
            <div id={listId} role="listbox" aria-label="Search results">
              {results.map((item, i) => (
                <Result
                  key={item.key}
                  id={`${listId}-${i}`}
                  item={item}
                  active={i === active}
                  ref={i === active ? activeRef : undefined}
                  onHover={() => setActive(i)}
                  onSelect={finish}
                />
              ))}
            </div>
          ) : (
            <p
              role="status"
              className="px-3 py-6 text-center text-sm text-muted-foreground"
            >
              No topics or problems match &ldquo;{query.trim()}&rdquo;.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Result({
  id,
  item,
  active,
  ref,
  onHover,
  onSelect,
}: {
  id: string;
  item: SearchItem;
  active: boolean;
  ref?: React.Ref<HTMLAnchorElement>;
  onHover: () => void;
  onSelect: () => void;
}) {
  const isProblem = item.leetcodeId !== undefined;
  const Icon = isProblem ? ArrowUpRight : BookOpen;

  return (
    <Link
      ref={ref}
      id={id}
      href={item.href}
      prefetch={false}
      target={isProblem ? "_blank" : undefined}
      rel={isProblem ? "noopener noreferrer" : undefined}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onMouseMove={onHover}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2",
        active && "bg-accent text-accent-foreground",
      )}
    >
      <Icon className="size-4 shrink-0 opacity-70" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{item.title}</span>
        <span
          className={cn(
            "block truncate text-xs",
            active ? "opacity-80" : "text-muted-foreground",
          )}
        >
          {item.roadmap} · {item.group}
          {isProblem && ` · LC ${item.leetcodeId}`}
        </span>
      </span>
      {item.difficulty && <DifficultyBadge difficulty={item.difficulty} />}
    </Link>
  );
}
