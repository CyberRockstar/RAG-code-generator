import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Sparkles, FolderKanban, Brain, History, Bug, ShieldCheck,
  BarChart3, BookOpen, Settings, ChevronLeft, User, LogOut,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Sidebar                                                            */
/* ------------------------------------------------------------------ */

type NavItem = { key: string; label: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: Home },
  { key: "generate", label: "Generate", icon: Sparkles },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "history", label: "History", icon: History },
  { key: "knowledge", label: "Knowledge", icon: Brain },
  { key: "debug", label: "Debug", icon: Bug },
  { key: "security", label: "Security", icon: ShieldCheck },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "docs", label: "Docs", icon: BookOpen },
  { key: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  collapsed,
  setCollapsed,
  active,
  setActive,
  mobileOpen,
  setMobileOpen,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  active: string;
  setActive: (k: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const navigate = (key: string) => {
    setActive(key);
    if (isMobile) setMobileOpen(false);
  };

  return (
    <AnimatePresence>
      {(!isMobile || mobileOpen) && (
        <motion.aside
          initial={{ x: isMobile ? -280 : 0 }}
          animate={{ x: 0 }}
          exit={{ x: isMobile ? -280 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={cn(
            "relative z-30 flex h-full shrink-0 flex-col border-r border-border bg-background",
            collapsed ? "w-20" : "w-60",
            isMobile && "fixed inset-y-0 left-0"
          )}
        >
          {/* Logo */}
          <div className="flex h-14 items-center justify-between border-b border-border px-3">
            <button
              onClick={() => navigate("dashboard")}
              className="flex items-center gap-2 overflow-hidden"
            >
              <CodeMark />
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="whitespace-nowrap text-sm font-semibold tracking-tight"
                >
                  RAG<span className="text-purple">.dev</span>
                </motion.span>
              )}
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:grid"
            >
              <ChevronLeft
                className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")}
              />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-0.5 overflow-y-auto p-2 scrollbar-thin">
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  className={cn(
                    "group relative flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-purple" />
                  )}
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0",
                      isActive ? "text-purple" : "text-muted-foreground",
                    )}
                  />
                  {!collapsed && (
                    <span className="truncate text-left">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom: user */}
          <div className="border-t border-border p-2">
            <div
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5",
                collapsed && "justify-center",
              )}
            >
              <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-medium text-foreground">
                AC
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium">Alex Chen</div>
                  <div className="truncate text-[11px] text-muted-foreground">Pro plan</div>
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/* ── Code-mark logo ───────────────────────────────────────────────── */
function CodeMark() {
  return (
    <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-foreground text-background">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    </div>
  );
}