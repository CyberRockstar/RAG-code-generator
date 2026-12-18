 import { useState, useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Sparkles, Upload, Search, Filter, Star, Trash2, Edit3, FolderKanban,
  FileText, Github, FileCode2, Copy, Download, RefreshCw, Eye,
  Bug, ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Zap,
  BookOpen, Book, GitBranch, Database, Cpu, Bell, Grid3x3, List,
  Play, Clock, Activity, TrendingUp, Plus, ChevronRight, Pin,
  User, KeyRound, Palette, Globe, Save, LogOut, Layers, BarChart3,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  fetchCodeHistory,
  fetchChatHistory,
  deleteCodeEntry,
  delegateQuery,
  checkHealth,
  type CodeHistoryEntry,
  type ChatHistoryEntry,
} from "@/lib/api";

/* ================= Shared primitives ================= */

export function GlassCard({
  children, className, hover = true,
}: { children: ReactNode; className?: string; hover?: boolean }) {
  return (
    <motion.div
      whileHover={hover ? { y: -2 } : undefined}
      className={cn(
        "rounded-2xl border border-border bg-card/70 p-5 backdrop-blur-xl shadow-sm",
        "transition-shadow hover:shadow-lg hover:shadow-purple/5",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function SectionTitle({ icon: Icon, title, action }: { icon?: LucideIcon; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && (
          <div className="grid h-7 w-7 place-items-center rounded-md bg-purple/15 text-purple-glow">
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function PillButton({
  children, variant = "default", onClick, disabled,
}: { children: ReactNode; variant?: "default" | "primary" | "ghost"; onClick?: () => void; disabled?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary" && "gradient-purple text-white shadow-md shadow-purple/30 hover:shadow-purple/50",
        variant === "default" && "border border-border bg-panel/50 hover:border-purple/40 hover:bg-purple/10",
        variant === "ghost" && "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {children}
    </motion.button>
  );
}

export function StatCard({ label, value, sub, icon: Icon, tone = "purple" }: {
  label: string; value: string | number; sub?: string; icon: LucideIcon;
  tone?: "purple" | "success" | "warning" | "danger" | "info";
}) {
  const toneMap = {
    purple: "bg-purple/15 text-purple-glow",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
    info: "bg-info/15 text-info",
  };
  return (
    <GlassCard className="p-4">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
          {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
        </div>
        <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", toneMap[tone])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </GlassCard>
  );
}

export function PageShell({ title, subtitle, children, actions }: {
  title: string; subtitle?: string; children: ReactNode; actions?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-6xl space-y-5 p-6"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </motion.div>
  );
}

function BarChart({ data, color = "purple" }: { data: number[]; color?: "purple" | "info" | "success" }) {
  const max = Math.max(...data, 1);
  const colorClass = color === "purple" ? "gradient-purple" : color === "info" ? "bg-info" : "bg-success";
  return (
    <div className="flex h-32 items-end gap-1.5">
      {data.map((v, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          animate={{ height: `${(v / max) * 100}%` }}
          transition={{ delay: i * 0.03, duration: 0.6, ease: "easeOut" }}
          className={cn("flex-1 rounded-t-md opacity-80 hover:opacity-100", colorClass)}
        />
      ))}
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;
  const R = 30, C = 2 * Math.PI * R;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
        <circle cx="40" cy="40" r={R} fill="none" stroke="var(--muted)" strokeWidth="12" />
        {segments.map((s, i) => {
          const len = (s.value / total) * C;
          const el = (
            <circle key={i} cx="40" cy="40" r={R} fill="none" stroke={s.color} strokeWidth="12"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="flex-1 space-y-1.5">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
            <span className="flex-1 text-muted-foreground">{s.label}</span>
            <span className="font-semibold tabular-nums">{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 18) return "Good Afternoon";
  return "Good Evening";
}

/* ================= 1. Dashboard ================= */

export function DashboardPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const [history, setHistory] = useState<CodeHistoryEntry[]>([]);
  const [health, setHealth] = useState<"checking" | "ok" | "error">("checking");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkHealth().then((h) => setHealth(h.status));
    fetchCodeHistory()
      .then((d) => setHistory(d.slice(0, 4)))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const totalRequests = history.length;

  return (
    <PageShell
      title="System Overview & Analytics"
      subtitle="Comprehensive overview of active sessions, models, and code generation performance."
    >
      {/* Welcome + quick actions */}
      <GlassCard className="relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple/20 blur-3xl" />
        <div className="relative grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className={cn("h-2 w-2 rounded-full pulse-dot", health === "ok" ? "bg-success" : health === "error" ? "bg-danger" : "bg-warning")} />
              {health === "ok" ? "Backend connected" : health === "error" ? "Backend offline" : "Checking connection..."}
              <span className="mx-1">·</span>
              <Cpu className="h-3 w-3 text-purple-glow" /> Mistral LLM
            </div>
            <p className="mt-3 text-lg">
              You have <span className="gradient-text font-semibold">{totalRequests} code generations</span> saved in history.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <PillButton variant="primary" onClick={() => onNavigate("generator")}>
              <Sparkles className="h-3.5 w-3.5" /> Generate Code
            </PillButton>
            <PillButton onClick={() => onNavigate("rag")}>
              <Upload className="h-3.5 w-3.5" /> Knowledge Base
            </PillButton>
          </div>
        </div>
      </GlassCard>

      {/* Stats */}
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Saved Generations" value={loading ? "…" : history.length} sub="from code history" icon={FileCode2} />
        <StatCard label="Backend" value={health === "ok" ? "Online" : health === "error" ? "Offline" : "…"} sub="localhost:7860" icon={Activity} tone={health === "ok" ? "success" : "danger"} />
        <StatCard label="RAG Pipeline" value={health === "ok" ? "Ready" : "…"} sub="BM25 + Vector" icon={Database} tone="info" />
      </div>

      {/* Recent generations from backend */}
      <GlassCard>
        <SectionTitle icon={Sparkles} title="Recent Code Generations" action={
          <button onClick={() => onNavigate("history")} className="text-xs text-purple-glow hover:underline">View all</button>
        } />
        {loading ? (
          <div className="py-6 text-center text-sm text-muted-foreground animate-pulse">Loading history...</div>
        ) : history.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No code generated yet. <button onClick={() => onNavigate("generator")} className="text-purple-glow hover:underline">Generate your first snippet →</button>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-lg border border-border bg-panel/30 p-2.5 text-sm">
                <FileCode2 className="h-4 w-4 shrink-0 text-purple-glow" />
                <span className="flex-1 truncate">{r.description}</span>
                <span className="text-[10px] text-muted-foreground">#{r.id}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </PageShell>
  );
}

/* ================= 3. Projects ================= */

export function ProjectsPage() {
  const [history, setHistory] = useState<CodeHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fetchCodeHistory()
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await deleteCodeEntry(id);
      setHistory((prev) => prev.filter((h) => h.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <PageShell
      title="My Code Projects"
      subtitle="All generated code snippets saved from the AI generator."
      actions={
        <>
          <PillButton onClick={() => setView(view === "grid" ? "list" : "grid")}>
            {view === "grid" ? <List className="h-3.5 w-3.5" /> : <Grid3x3 className="h-3.5 w-3.5" />}
            {view === "grid" ? "List" : "Grid"}
          </PillButton>
          <PillButton variant="primary" onClick={load}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </PillButton>
        </>
      }
    >
      {loading ? (
        <div className="py-16 text-center text-muted-foreground animate-pulse">Loading projects…</div>
      ) : history.length === 0 ? (
        <GlassCard className="py-16 text-center">
          <FileCode2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No code generated yet.</p>
          <p className="mt-1 text-xs text-muted-foreground">Use the AI Generator to create your first snippet.</p>
        </GlassCard>
      ) : view === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {history.map((entry) => (
            <GlassCard key={entry.id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{entry.description}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">ID #{entry.id}</div>
                </div>
                <FileCode2 className="h-4 w-4 shrink-0 text-purple-glow" />
              </div>
              <pre className="max-h-24 overflow-hidden rounded-lg bg-background/60 p-2 font-mono text-[10px] text-muted-foreground">
                {(entry.code || "").slice(0, 200)}
              </pre>
              <div className="flex gap-1 justify-end">
                <button
                  onClick={() => navigator.clipboard.writeText(entry.code)}
                  className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                  title="Copy"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  onClick={() => handleDelete(entry.id)}
                  disabled={deleting === entry.id}
                  className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-danger/20 hover:text-danger disabled:opacity-50"
                  title="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-panel/40 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2 text-left">Description</th>
                <th className="px-4 py-2 text-right">ID</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry.id} className="border-b border-border/50 last:border-0 hover:bg-accent/30">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3.5 w-3.5 text-purple-glow shrink-0" />
                      <span className="truncate">{entry.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground">#{entry.id}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => navigator.clipboard.writeText(entry.code)} className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-accent"><Copy className="h-3 w-3" /></button>
                      <button onClick={() => handleDelete(entry.id)} disabled={deleting === entry.id} className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-danger/20 hover:text-danger disabled:opacity-50"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}
    </PageShell>
  );
}

/* ================= 4. Knowledge Base (RAG) ================= */

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/50 py-1.5 text-xs last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}

export function KnowledgePage() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleQuery = async () => {
    if (!query.trim() || loading) return;
    setLoading(true);
    setError("");
    setAnswer("");
    try {
      const res = await delegateQuery({ query, agent: "rag" });
      setAnswer(res.answer);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Query failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="Knowledge Base"
      subtitle="Search your local documents using RAG retrieval."
    >
      <GlassCard>
        <SectionTitle icon={Database} title="Query Knowledge Base" />
        <div className="space-y-3">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") handleQuery(); }}
            placeholder="Ask anything about your documents..."
            rows={3}
            className="w-full resize-y rounded-lg border border-border bg-background/50 p-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-purple/40"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">Ctrl+Enter to search</span>
            <PillButton variant="primary" onClick={handleQuery} disabled={loading || !query.trim()}>
              {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              {loading ? "Searching..." : "Search"}
            </PillButton>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">⚠ {error}</div>
        )}
        {answer && (
          <div className="mt-3 rounded-lg border border-success/20 bg-success/5 p-4 text-sm whitespace-pre-wrap">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> RAG Answer
            </div>
            {answer}
          </div>
        )}
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <SectionTitle icon={Cpu} title="Embedding Config" />
          <div className="space-y-2 text-sm">
            <ConfigRow label="Retriever" value="BM25 + Vector" />
            <ConfigRow label="Docs folder" value="docs/" />
            <ConfigRow label="Max chunks" value="2 per query" />
            <ConfigRow label="Context limit" value="400 chars" />
          </div>
        </GlassCard>
        <GlassCard>
          <SectionTitle icon={Activity} title="Multi-Agent Pipeline" />
          <div className="space-y-2 text-sm">
            <ConfigRow label="Manager" value="MultiAgentOrchestrator" />
            <ConfigRow label="RAG Agent" value="document search" />
            <ConfigRow label="Data Agent" value="math / code" />
            <ConfigRow label="Max delegations" value="4 per query" />
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}

/* ================= 5. Prompt History ================= */

export function HistoryPage() {
  const [codeHistory, setCodeHistory] = useState<CodeHistoryEntry[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"code" | "chat">("code");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([fetchCodeHistory(), fetchChatHistory()])
      .then(([code, chat]) => { setCodeHistory(code); setChatHistory(chat); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await deleteCodeEntry(id);
      setCodeHistory((prev) => prev.filter((h) => h.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <PageShell
      title="History"
      subtitle="Browse all past code generations and RAG queries."
      actions={
        <PillButton onClick={load}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </PillButton>
      }
    >
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Code generations" value={loading ? "…" : codeHistory.length} sub="all time" icon={FileCode2} />
        <StatCard label="Chat queries" value={loading ? "…" : chatHistory.length} sub="via RAG/delegate" icon={Zap} tone="warning" />
        <StatCard label="Backend" value="Connected" sub="localhost:7860" icon={Activity} tone="success" />
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("code")}
          className={cn("rounded-lg px-4 py-1.5 text-xs font-medium transition-colors",
            tab === "code" ? "bg-purple/15 text-purple-glow" : "text-muted-foreground hover:bg-accent")}
        >
          Code History ({loading ? "…" : codeHistory.length})
        </button>
        <button
          onClick={() => setTab("chat")}
          className={cn("rounded-lg px-4 py-1.5 text-xs font-medium transition-colors",
            tab === "chat" ? "bg-purple/15 text-purple-glow" : "text-muted-foreground hover:bg-accent")}
        >
          Chat History ({loading ? "…" : chatHistory.length})
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-muted-foreground animate-pulse">Loading history…</div>
      ) : tab === "code" ? (
        codeHistory.length === 0 ? (
          <GlassCard className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No code generated yet.</p>
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {codeHistory.map((p) => (
              <motion.div key={p.id} whileHover={{ x: 4 }}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card/70 p-4 backdrop-blur-xl transition-shadow hover:shadow-md">
                <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-purple/15 text-purple-glow">
                  <FileCode2 className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{p.description}</p>
                  <pre className="mt-1.5 max-h-20 overflow-hidden rounded bg-background/60 p-2 font-mono text-[10px] text-muted-foreground">
                    {(p.code || "").slice(0, 300)}
                  </pre>
                  <div className="mt-1.5 text-[11px] text-muted-foreground">ID #{p.id}</div>
                </div>
                <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => handleCopy(p.code, p.id)} className="grid h-7 w-7 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground">
                    {copiedId === p.id ? <CheckCircle2 className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                  </button>
                  <button onClick={() => handleDelete(p.id)} disabled={deleting === p.id} className="grid h-7 w-7 place-items-center rounded text-muted-foreground hover:bg-danger/20 hover:text-danger disabled:opacity-50">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        chatHistory.length === 0 ? (
          <GlassCard className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No chat history yet.</p>
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {chatHistory.map((p) => (
              <motion.div key={p.id} whileHover={{ x: 4 }}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card/70 p-4 backdrop-blur-xl transition-shadow hover:shadow-md">
                <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-info/15 text-info">
                  <Search className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{p.query}</p>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{p.answer}</p>
                </div>
                <button onClick={() => handleCopy(p.answer, p.id + 10000)} className="grid h-7 w-7 shrink-0 place-items-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100">
                  {copiedId === p.id + 10000 ? <CheckCircle2 className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                </button>
              </motion.div>
            ))}
          </div>
        )
      )}
    </PageShell>
  );
}

/* ================= 6. Debug Assistant ================= */

export function DebugPage() {
  const [code, setCode] = useState(`TypeError: Cannot read properties of undefined (reading 'map')
    at UserList (UserList.tsx:24:18)
    at renderWithHooks (react-dom.js:14985:18)`);
  const [language, setLanguage] = useState("Python");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setError("");
    setAnalysis("");
    try {
      const res = await delegateQuery({
        query: `Analyze this ${language} error/code and provide: 1) Root cause 2) Fixed code 3) Explanation:\n\n${code}`,
        agent: "auto",
      });
      setAnalysis(res.answer);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="Debug Assistant"
      subtitle="Paste an error or stack trace to get AI-powered root-cause analysis."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle icon={Bug} title="Input" action={
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-md border border-border bg-background px-2 py-1 text-xs focus:outline-none"
            >
              {["Python", "JavaScript", "TypeScript", "Java", "C++", "React", "Node.js"].map(l => <option key={l}>{l}</option>)}
            </select>
          } />
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={10}
            className="w-full rounded-lg border border-border bg-background/50 p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple/40"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <PillButton variant="primary" onClick={handleAnalyze} disabled={loading || !code.trim()}>
              {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              {loading ? "Analyzing..." : "Analyze Error"}
            </PillButton>
          </div>
          {error && <div className="mt-3 rounded-lg border border-danger/30 bg-danger/5 p-3 text-xs text-danger">⚠ {error}</div>}
        </GlassCard>

        <div className="space-y-4">
          {!analysis && !loading && (
            <GlassCard className="py-12 text-center">
              <Bug className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Paste your error and click Analyze to get AI analysis.</p>
            </GlassCard>
          )}
          {loading && (
            <GlassCard className="py-12 text-center">
              <RefreshCw className="mx-auto mb-3 h-8 w-8 animate-spin text-purple-glow" />
              <p className="text-sm text-muted-foreground">Analyzing with AI...</p>
            </GlassCard>
          )}
          {analysis && (
            <GlassCard>
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="grid h-7 w-7 place-items-center rounded-md bg-success/20 text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-sm font-semibold">AI Analysis</span>
                </div>
                <button
                  onClick={() => { navigator.clipboard.writeText(analysis); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                  className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-accent"
                >
                  {copied ? <CheckCircle2 className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-lg bg-background/60 p-3 text-xs text-muted-foreground overflow-x-auto max-h-96">
                {analysis}
              </pre>
            </GlassCard>
          )}
        </div>
      </div>
    </PageShell>
  );
}

/* ================= 7. Security Scanner ================= */

export function SecurityPage() {
  const [codeInput, setCodeInput] = useState(`import os\napi_key = "sk_live_abc123..."\n\ndef get_user(uid):\n    q = f"SELECT * FROM users WHERE id = {uid}"\n    return db.execute(q)`);
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleScan = async () => {
    if (!codeInput.trim() || loading) return;
    setLoading(true);
    setError("");
    setReport("");
    try {
      const res = await delegateQuery({
        query: `Perform a security audit of the following code. List: severity level (HIGH/MEDIUM/LOW), vulnerability type, affected line, and fix recommendation for each issue:\n\n${codeInput}`,
        agent: "auto",
      });
      setReport(res.answer);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="Security Scanner"
      subtitle="AI-powered security analysis of your code."
      actions={
        <PillButton variant="primary" onClick={handleScan} disabled={loading || !codeInput.trim()}>
          {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          {loading ? "Scanning..." : "Run Scan"}
        </PillButton>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <GlassCard>
          <SectionTitle icon={FileCode2} title="Paste or upload code" />
          <textarea
            rows={10}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Paste your code here..."
            className="w-full rounded-lg border border-border bg-background/50 p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple/40"
          />
          {error && <div className="mt-2 rounded-lg border border-danger/30 bg-danger/5 p-2 text-xs text-danger">⚠ {error}</div>}
        </GlassCard>
        <GlassCard className="text-center">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Security Scan</div>
          {loading ? (
            <div className="my-8 flex flex-col items-center gap-3">
              <RefreshCw className="h-10 w-10 animate-spin text-purple-glow" />
              <p className="text-xs text-muted-foreground">Scanning...</p>
            </div>
          ) : report ? (
            <div className="mt-3 flex flex-col items-center gap-2">
              <ShieldCheck className="h-10 w-10 text-success" />
              <span className="text-xs text-success font-semibold">Scan complete</span>
            </div>
          ) : (
            <div className="my-8 text-xs text-muted-foreground">Paste code and click Run Scan</div>
          )}
        </GlassCard>
      </div>

      {report && (
        <GlassCard>
          <SectionTitle icon={AlertTriangle} title="Security Report" action={
            <button onClick={() => { navigator.clipboard.writeText(report); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-accent">
              {copied ? <CheckCircle2 className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
            </button>
          } />
          <pre className="whitespace-pre-wrap rounded-lg bg-background/60 p-4 text-xs text-muted-foreground overflow-x-auto max-h-96">
            {report}
          </pre>
        </GlassCard>
      )}
    </PageShell>
  );
}

function MiniStat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: "success"|"warning"|"danger"|"info" }) {
  const toneMap = { success: "text-success bg-success/15", warning: "text-warning bg-warning/15", danger: "text-danger bg-danger/15", info: "text-info bg-info/15" };
  return (
    <div className="rounded-lg border border-border bg-card/70 p-2.5">
      <div className={cn("mb-1 inline-grid h-6 w-6 place-items-center rounded-md", toneMap[tone])}><Icon className="h-3 w-3" /></div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}

/* ================= 8. Analytics ================= */

export function AnalyticsPage() {
  const [codeHistory, setCodeHistory] = useState<CodeHistoryEntry[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<"ok" | "error" | "checking">("checking");

  useEffect(() => {
    checkHealth().then((h) => setHealth(h.status));
    Promise.all([fetchCodeHistory(), fetchChatHistory()])
      .then(([code, chat]) => { setCodeHistory(code); setChatHistory(chat); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalGenerations = codeHistory.length;
  const totalChats = chatHistory.length;

  return (
    <PageShell
      title="Analytics"
      subtitle="Live statistics from your backend."
    >
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Code Generations" value={loading ? "…" : totalGenerations} sub="in history" icon={FileCode2} />
        <StatCard label="Chat Queries" value={loading ? "…" : totalChats} sub="RAG queries" icon={Activity} tone="success" />
        <StatCard label="Backend" value={health === "ok" ? "Online" : health === "error" ? "Offline" : "…"} sub="localhost:7860" icon={Cpu} tone={health === "ok" ? "success" : "danger"} />
        <StatCard label="Pipeline" value="Multi-Agent" sub="RAG + Data agents" icon={Database} tone="info" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle icon={TrendingUp} title="Recent Code Generations" />
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground animate-pulse">Loading…</div>
          ) : codeHistory.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No data yet</div>
          ) : (
            <div className="space-y-2">
              {codeHistory.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 rounded-lg border border-border bg-panel/30 p-2.5 text-xs">
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-purple-glow" />
                  <span className="flex-1 truncate">{entry.description}</span>
                  <span className="text-muted-foreground">#{entry.id}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
        <GlassCard>
          <SectionTitle icon={Clock} title="Recent RAG Queries" />
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground animate-pulse">Loading…</div>
          ) : chatHistory.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No chat queries yet</div>
          ) : (
            <div className="space-y-2">
              {chatHistory.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-lg border border-border bg-panel/30 p-2.5 text-xs">
                  <Search className="h-3.5 w-3.5 mt-0.5 shrink-0 text-info" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{entry.query}</div>
                    <div className="truncate text-muted-foreground">{(entry.answer || "").slice(0, 60)}…</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <GlassCard>
        <SectionTitle icon={Database} title="Backend Endpoints" />
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            { path: "POST /code", desc: "Code generation" },
            { path: "POST /delegate", desc: "Multi-agent RAG/Data" },
            { path: "GET /code-history", desc: "Code history" },
            { path: "GET /history", desc: "Chat history" },
            { path: "POST /code (CRUD)", desc: "CRUD query runner" },
            { path: "GET /", desc: "Web UI & health" },
          ].map((ep) => (
            <div key={ep.path} className="rounded-lg border border-border bg-panel/30 p-2.5">
              <div className="font-mono text-purple-glow">{ep.path}</div>
              <div className="mt-0.5 text-muted-foreground">{ep.desc}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </PageShell>
  );
}

function TimingRow({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="text-muted-foreground">{label}</span><span className="font-mono">{value}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:0.8}} className={cn("h-full", pct > 60 ? "gradient-purple" : "bg-info")} />
      </div>
    </div>
  );
}

/* ================= 9. Documentation ================= */

export function DocsPage() {
  const [active, setActive] = useState("readme");
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const sections = [
    { key: "readme", label: "README", icon: FileText },
    { key: "api", label: "API Documentation", icon: Book },
    { key: "arch", label: "Architecture", icon: GitBranch },
    { key: "agents", label: "Multi-Agent System", icon: Activity },
    { key: "deploy", label: "Deployment Guide", icon: Upload },
    { key: "install", label: "Installation", icon: Download },
  ];

  const handleAsk = async () => {
    if (!query.trim() || loading) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await delegateQuery({ query, agent: "rag" });
      setAnswer(res.answer);
    } catch {
      setAnswer("Failed to get answer from backend.");
    } finally {
      setLoading(false);
    }
  };

  const content: Record<string, ReactNode> = {
    readme: (
      <>
        <h3 className="mt-4 font-semibold">Overview</h3>
        <p className="mt-1 text-muted-foreground">RAG Code Generator is an AI-powered code generation platform that combines large language models with retrieval-augmented generation over your own knowledge base.</p>
        <h3 className="mt-4 font-semibold">Quick Start</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-background/60 p-3 font-mono text-xs">{`# Start backend\npython web.py\n\n# Start frontend\ncd frontend/code-weaver-ai\nnpm run dev`}</pre>
      </>
    ),
    api: (
      <>
        <h3 className="mt-2 font-semibold">Endpoints</h3>
        {[
          { method: "POST", path: "/code", desc: "Generate code from description" },
          { method: "POST", path: "/delegate", desc: "Multi-agent query (RAG/Data/Auto)" },
          { method: "GET", path: "/code-history", desc: "List all code generations" },
          { method: "GET", path: "/history", desc: "List chat/RAG query history" },
          { method: "DELETE", path: "/code-history/:id", desc: "Delete a code entry" },
        ].map((e) => (
          <div key={e.path} className="mt-2 flex items-center gap-2 text-xs">
            <span className="rounded bg-purple/20 px-1.5 py-0.5 font-mono text-purple-glow">{e.method}</span>
            <span className="font-mono">{e.path}</span>
            <span className="text-muted-foreground">— {e.desc}</span>
          </div>
        ))}
      </>
    ),
    arch: (
      <>
        <h3 className="mt-2 font-semibold">Architecture</h3>
        <ul className="mt-1 list-inside list-disc space-y-1 text-muted-foreground text-sm">
          <li>Flask + ASGI (uvicorn) backend on port 7860</li>
          <li>Multi-agent orchestrator (RAGAgent + DataAgent)</li>
          <li>BM25 + Vector retrieval from local docs/</li>
          <li>Mistral AI LLMs for powerful generation</li>
          <li>SQLite for code history and chat history</li>
          <li>React + TanStack + Framer Motion frontend</li>
        </ul>
      </>
    ),
    agents: (
      <>
        <h3 className="mt-2 font-semibold">Multi-Agent System</h3>
        <div className="mt-2 space-y-2 text-sm">
          {[
            { name: "MultiAgentOrchestrator", role: "Manager — routes to sub-agents", file: "context_pipeline/multi_agent.py" },
            { name: "RAGAgent", role: "Document search & retrieval", file: "context_pipeline/agent.py" },
            { name: "DataAgent", role: "Math & Python execution", file: "context_pipeline/data_agent.py" },
          ].map((a) => (
            <div key={a.name} className="rounded-lg border border-border bg-panel/30 p-3">
              <div className="font-semibold text-purple-glow">{a.name}</div>
              <div className="text-xs text-muted-foreground">{a.role}</div>
              <div className="mt-1 font-mono text-[10px] text-muted-foreground/70">{a.file}</div>
            </div>
          ))}
        </div>
      </>
    ),
    deploy: (
      <pre className="overflow-x-auto rounded-lg bg-background/60 p-3 font-mono text-xs">{`# Set environment variables\nset MISTRAL_API_KEY=your_key\nset PORT=7860\n\n# Run backend\npython web.py\n\n# Run frontend\ncd frontend/code-weaver-ai && npm run dev`}</pre>
    ),
    install: (
      <pre className="overflow-x-auto rounded-lg bg-background/60 p-3 font-mono text-xs">{`# Python dependencies\npip install -r requirements.txt\n\n# Frontend dependencies\ncd frontend/code-weaver-ai\nnpm install`}</pre>
    ),
  };

  return (
    <PageShell
      title="Documentation"
      subtitle="Project documentation and API reference."
    >
      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <GlassCard className="p-3">
          <div className="space-y-0.5">
            {sections.map(s => {
              const Icon = s.icon;
              return (
                <button key={s.key} onClick={() => setActive(s.key)}
                  className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                    active === s.key ? "bg-purple/15 text-purple-glow" : "text-muted-foreground hover:bg-accent")}>
                  <Icon className="h-3.5 w-3.5" />
                  <span className="flex-1 truncate text-left">{s.label}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <h2 className="mb-1 text-lg font-semibold">{sections.find(s => s.key === active)?.label}</h2>
            <div className="my-3 h-px bg-border" />
            <div className="text-sm">{content[active]}</div>
          </GlassCard>

          {/* Live doc search */}
          <GlassCard>
            <SectionTitle icon={Search} title="Ask the Knowledge Base" />
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAsk(); }}
                placeholder="Ask anything about this project..."
                className="flex-1 rounded-lg border border-border bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
              <PillButton variant="primary" onClick={handleAsk} disabled={loading || !query.trim()}>
                {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              </PillButton>
            </div>
            {answer && (
              <div className="mt-3 rounded-lg border border-success/20 bg-success/5 p-3 text-sm whitespace-pre-wrap text-muted-foreground">{answer}</div>
            )}
          </GlassCard>
        </div>
      </div>
    </PageShell>
  );
}

/* ================= 10. Settings ================= */

export function SettingsPage() {
  const [tab, setTab] = useState("general");
  const [health, setHealth] = useState<"ok" | "error" | "checking">("checking");
  const tabs = [
    { key: "general", label: "General", icon: Palette },
    { key: "api", label: "API Keys", icon: KeyRound },
    { key: "gen", label: "Generation", icon: Sparkles },
    { key: "embed", label: "Embedding", icon: Database },
    { key: "about", label: "About", icon: Globe },
  ];

  useEffect(() => {
    checkHealth().then((h) => setHealth(h.status));
  }, []);

  return (
    <PageShell
      title="Settings"
      subtitle="Configure your workspace and integrations."
    >
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <GlassCard className="p-2">
          {tabs.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={cn("flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs transition-colors",
                  tab === t.key ? "bg-purple/15 text-purple-glow" : "text-muted-foreground hover:bg-accent")}>
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </GlassCard>

        <div className="space-y-4">
          {tab === "general" && (
            <GlassCard>
              <SectionTitle icon={Palette} title="Appearance" />
              <SettingRow label="Theme" desc="Interface color scheme">
                <select className="rounded-md border border-border bg-background px-2 py-1 text-xs"><option>Dark</option><option>Light</option></select>
              </SettingRow>
              <SettingRow label="Animations" desc="Enable page and hover animations">
                <Toggle defaultOn />
              </SettingRow>
            </GlassCard>
          )}
          {tab === "api" && (
            <GlassCard>
              <SectionTitle icon={KeyRound} title="Backend Connection" />
              <SettingRow label="Backend URL" desc="Flask/ASGI server">
                <span className="font-mono text-xs text-purple-glow">http://localhost:7860</span>
              </SettingRow>
              <SettingRow label="Status" desc="Current connection status">
                <span className={cn("text-xs font-semibold", health === "ok" ? "text-success" : health === "error" ? "text-danger" : "text-warning")}>
                  {health === "ok" ? "● Connected" : health === "error" ? "● Offline" : "● Checking…"}
                </span>
              </SettingRow>
              <SettingRow label="MISTRAL_API_KEY" desc="Set in your .env file">
                <span className="text-xs text-muted-foreground">Configured via .env</span>
              </SettingRow>
            </GlassCard>
          )}
          {tab === "gen" && (
            <GlassCard>
              <SectionTitle icon={Sparkles} title="Generation" />
              <SettingRow label="Default model" desc="LLM used for code generation">
                <span className="text-xs font-mono">codestral-latest</span>
              </SettingRow>
              <SettingRow label="Max tokens" desc="Response cap (set in web.py)">
                <span className="text-xs font-mono">512</span>
              </SettingRow>
              <SettingRow label="Streaming" desc="Stream tokens as they're generated"><Toggle /></SettingRow>
            </GlassCard>
          )}
          {tab === "embed" && (
            <GlassCard>
              <SectionTitle icon={Database} title="Embedding & RAG" />
              <ConfigRow label="Retriever" value="BM25 + Vector" />
              <ConfigRow label="Docs directory" value="docs/" />
              <ConfigRow label="Max context chars" value="400" />
              <ConfigRow label="Max chunks" value="2 per query" />
            </GlassCard>
          )}
          {tab === "about" && (
            <GlassCard>
              <SectionTitle icon={Globe} title="About" />
              <ConfigRow label="Frontend" value="React + TanStack + Framer Motion" />
              <ConfigRow label="Backend" value="Flask + ASGI + Mistral" />
              <ConfigRow label="Agents" value="RAGAgent + DataAgent + Orchestrator" />
              <ConfigRow label="Vector Store" value="BM25 / Weaviate" />
              <ConfigRow label="Backend Port" value="7860" />
              <div className="mt-4">
                <button
                  onClick={() => checkHealth().then((h) => setHealth(h.status))}
                  className="rounded-lg border border-border bg-panel/50 px-3 py-1.5 text-xs hover:border-purple/40 hover:bg-purple/10"
                >
                  Check Connection
                </button>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </PageShell>
  );
}

function SettingRow({ label, desc, children }: { label: string; desc?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3 last:border-0">
      <div className="min-w-0">
        <div className="text-sm font-medium">{label}</div>
        {desc && <div className="mt-0.5 text-[11px] text-muted-foreground">{desc}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button onClick={() => setOn(!on)}
      className={cn("relative h-5 w-9 rounded-full transition-colors", on ? "bg-purple" : "bg-muted")}>
      <motion.span
        animate={{ x: on ? 18 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow"
      />
    </button>
  );
}
