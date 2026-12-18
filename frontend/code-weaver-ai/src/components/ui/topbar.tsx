import { useEffect, useState, type ReactNode } from "react";
import { Moon, Sun, Bell, Search, ChevronDown, User, Settings, LogOut, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Topbar                                                             */
/* ------------------------------------------------------------------ */

export function Topbar({
  title,
  subtitle,
  onToggleSidebar,
  dark,
  toggleDark,
}: {
  title?: string;
  subtitle?: string;
  onToggleSidebar?: () => void;
  dark: boolean;
  toggleDark: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md transition-shadow md:px-6",
        scrolled && "shadow-sm",
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold tracking-tight md:text-base">{title || "Dashboard"}</h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-muted-foreground md:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <SearchBtn />
        <ModelSelector />
        <button
          onClick={toggleDark}
          className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          <Bell className="h-4 w-4" />
        </button>
        <div className="ml-1.5 flex items-center gap-2 rounded-md border border-border pl-1.5 pr-2 py-1">
          <div className="grid h-6 w-6 place-items-center rounded-full bg-accent text-[11px] font-medium text-foreground">AC</div>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}

/* ── Global search button ─────────────────────────────────────────── */
function SearchBtn() {
  return (
    <button className="hidden items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:flex">
      <Search className="h-3.5 w-3.5" />
      <span>Search</span>
      <kbd className="ml-1 inline-flex h-5 items-center rounded border border-border px-1 text-[10px]">⌘K</kbd>
    </button>
  );
}

/* ── Model selector ───────────────────────────────────────────────── */
function ModelSelector() {
  return (
    <div className="hidden items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground md:flex">
      <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="font-medium">Mistral</span>
      <ChevronDown className="h-3 w-3 text-muted-foreground" />
    </div>
  );
}