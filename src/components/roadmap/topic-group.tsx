import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function TopicGroup({
  index,
  title,
  note,
  count,
  open,
  onToggleOpen,
  children,
}: {
  index: number;
  title: string;
  note?: string;
  count: string;
  open: boolean;
  onToggleOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/60 sm:px-5"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent text-[13px] font-semibold text-accent-foreground">
          {index}
        </span>
        <h2 className="flex-1 text-base font-semibold">{title}</h2>
        <span className="text-xs text-muted-foreground">{count}</span>
        <ChevronDown
          className={cn(
            "size-[18px] shrink-0 text-muted-foreground transition-transform",
            !open && "-rotate-90",
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="border-t">
          {note && (
            <p className="px-5 pt-2.5 text-[13px] text-muted-foreground">
              {note}
            </p>
          )}
          {children}
        </div>
      )}
    </section>
  );
}
