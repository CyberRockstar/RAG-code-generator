import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home, Sparkles, FolderKanban, Brain, History, Bug, ShieldCheck,
  BarChart3, BookOpen, Settings, ChevronLeft, Bell, Sun, Moon,
  User, Zap, Copy, Download, Maximize2, Play, Search, Cpu,
  Database, Activity, Layers, GaugeCircle, HardDrive, Clock,
  CheckCircle2, XCircle, FileCode2, Command, ArrowUp, Plus,
  type LucideIcon,
} from "lucide-react";
import { canRun, runCode } from "@/lib/run-code";
import { cn } from "@/lib/utils";
import { generateCode, checkHealth, fetchCodeHistory, type CodeHistoryEntry } from "@/lib/api";

/* ---------------- Sidebar ---------------- */

type NavItem = { key: string; label: string; icon: LucideIcon; badge?: string };
  const NAV: NavItem[] = [
    { key: "dashboard", label: "Dashboard", icon: Home },
    { key: "generator", label: "AI Generator", icon: Sparkles, badge: "New" },
    { key: "projects", label: "My Projects", icon: FolderKanban },
    { key: "rag", label: "Knowledge Base", icon: Brain },
    { key: "history", label: "Prompt History", icon: History },
    { key: "debug", label: "Debug Assistant", icon: Bug },
    { key: "security", label: "Security Scanner", icon: ShieldCheck },
    { key: "analytics", label: "Analytics", icon: BarChart3 },
    { key: "crud", label: "CRUD Operations", icon: Database },
    { key: "docs", label: "Documentation", icon: BookOpen },
    { key: "settings", label: "Settings", icon: Settings },
  ];

function Sidebar({
  collapsed, setCollapsed, active, setActive,
}: {
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  active: string; setActive: (k: string) => void;
}) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="relative z-20 flex h-full shrink-0 flex-col border-r border-border bg-panel/60 backdrop-blur-xl"
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg gradient-purple text-white shadow-lg shadow-purple/30">
            <Sparkles className="h-4 w-4" />
          </div>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              className="whitespace-nowrap text-sm font-semibold tracking-tight"
            >
              RAG<span className="text-purple">.dev</span>
            </motion.span>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-thin">
        {NAV.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActive(item.key)}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                isActive
                  ? "bg-purple/15 text-foreground glow-purple"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-lg bg-purple/10"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={cn("relative h-4.5 w-4.5 shrink-0", isActive && "text-purple-glow")} />
              {!collapsed && (
                <>
                  <span className="relative flex-1 truncate text-left">{item.label}</span>
                  {item.badge && (
                    <span className="relative rounded-md bg-purple/20 px-1.5 py-0.5 text-[10px] font-medium text-purple-glow">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <div className={cn("flex items-center gap-3 rounded-lg bg-accent/40 p-2", collapsed && "justify-center")}>
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-purple/20 text-purple-glow">
            <User className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">Alex Chen</div>
              <div className="truncate text-[10px] text-muted-foreground">Pro Plan · 12k tokens</div>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}

/* ---------------- Top Bar ---------------- */

function TopBar({ dark, toggleDark }: { dark: boolean; toggleDark: () => void }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const day = now ? now.toLocaleDateString("en-US", { weekday: "long" }) : "";
  const date = now ? now.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }) : "";
  const time = now ? now.toLocaleTimeString("en-GB", { hour12: false }) : "--:--:--";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-panel/40 px-5 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="text-sm font-semibold tracking-tight">RAG Code Generator</div>
        <span className="hidden text-xs text-muted-foreground md:inline">AI Powered Code Generation Assistant</span>
      </div>

      <div className="hidden items-center gap-4 md:flex">
        <div className="flex items-center gap-2 rounded-full border border-border bg-background/50 px-3 py-1.5 text-xs">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-success/60 pulse-dot" />
            <span className="relative h-2 w-2 rounded-full bg-success" />
          </span>
          <span className="font-semibold text-success">LIVE</span>
          <span className="text-muted-foreground">·</span>
          <span className="font-medium">{day}</span>
          <span className="text-muted-foreground">{date}</span>
          <span className="font-mono tabular-nums text-foreground">{time}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-lg border border-border bg-background/50 px-3 py-1.5 text-xs md:flex">
          <Cpu className="h-3.5 w-3.5 text-purple-glow" />
          <span className="font-medium">Mistral Codestral</span>
          <span className="h-1.5 w-1.5 rounded-full bg-success pulse-dot" />
          <span className="text-success">Online</span>
        </div>
        <IconBtn><Bell className="h-4 w-4" /></IconBtn>
        <IconBtn onClick={toggleDark}>
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </IconBtn>
        <IconBtn><Settings className="h-4 w-4" /></IconBtn>
        <div className="grid h-8 w-8 place-items-center rounded-full gradient-purple text-xs font-semibold text-white">
          AC
        </div>
      </div>
    </header>
  );
}

function IconBtn({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {children}
    </button>
  );
}

/* ---------------- Main Workspace ---------------- */

const TECHS = [
  "Python", "Java", "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular",
  "Flutter", "FastAPI", "Django", "Spring Boot", "Node.js", "Express", "SQL", "MongoDB",
  "Docker", "Kubernetes", "Arduino", "ESP32", "TensorFlow", "PyTorch",
];

const SAMPLE_CODE = `// RAG-augmented FastAPI endpoint with vector search
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer

app = FastAPI(title="RAG Code Assistant")
model = SentenceTransformer("all-MiniLM-L6-v2")
qdrant = QdrantClient(host="localhost", port=6333)

class Query(BaseModel):
    prompt: str
    top_k: int = 5

@app.post("/generate")
async def generate(q: Query):
    embedding = model.encode(q.prompt).tolist()
    hits = qdrant.search(
        collection_name="codebase",
        query_vector=embedding,
        limit=q.top_k,
    )
    context = "\\n\\n".join(h.payload["content"] for h in hits)
    return {"context": context, "sources": [h.payload["source"] for h in hits]}
`;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 18) return "Good Afternoon";
  return "Good Evening";
}

const filenames: Record<string, string> = {
  Python: "generated.py", Java: "Main.java", C: "generated.c", "C++": "generated.cpp",
  TypeScript: "generated.ts", JavaScript: "generated.js", Go: "generated.go",
  Rust: "generated.rs", SQL: "generated.sql",
};

function Workspace() {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("Python");
  const [generating, setGenerating] = useState(false);
  const [running, setRunning] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState("Python");
  const [hasGenerated, setHasGenerated] = useState(false);
  const [code, setCode] = useState(SAMPLE_CODE);
  const [genTime, setGenTime] = useState("—");
  const [genTokens, setGenTokens] = useState("—");
  const [agentUsed, setAgentUsed] = useState("—");
  const [genError, setGenError] = useState<string | null>(null);
  const [execOutput, setExecOutput] = useState<string>("");
  const startRef = useRef<number>(0);

  const stats = useMemo(() => {
    const chars = prompt.length;
    const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
    const tokens = Math.ceil(chars / 4);
    return { chars, words, tokens };
  }, [prompt]);

  const runGeneratedCode = async () => {
    setRunning(true);
    setExecOutput("Running on Wandbox…");
    try { setExecOutput(await runCode(codeLanguage, code)); }
    catch (error) { setExecOutput("Execution error: " + (error instanceof Error ? error.message : String(error))); }
    finally { setRunning(false); }
  };

  const insertTemplate = (tech: string) => {
    setPrompt(`Generate a production-ready ${tech} application with best practices, error handling, and comprehensive comments.`);
  };

  const generate = async () => {
    if (!prompt.trim() || generating || running) return;
    setGenerating(true);
    setGenError(null);
    startRef.current = performance.now();
    try {
      const result = await generateCode({ description: prompt, language });
      const elapsed = ((performance.now() - startRef.current) / 1000).toFixed(2);
      // Strip markdown fences if the backend wrapped the code
      const raw = result.code.replace(/^```[\w]*\n?/, "").replace(/\n?```$/, "");
      setCode(raw);
      setCodeLanguage(language);
      setHasGenerated(true);
      setGenTime(`${elapsed}s`);
      setGenTokens(String(Math.ceil(raw.length / 4)));
      setAgentUsed(result.agent || "Direct Coding Agent");
      setExecOutput("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setGenError(msg);
      setExecOutput("");
      setAgentUsed("—");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>

      <div className="mx-auto max-w-5xl space-y-6 p-6">
        {/* Professional Header */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 grid-bg">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple/20 blur-3xl" />
          <div className="relative flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-purple/30 bg-purple/10 px-3 py-1 text-xs font-medium text-purple-glow">
                <Sparkles className="h-3.5 w-3.5" /> Code Intelligence Suite
              </div>
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                AI Code Generator Studio
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Synthesize production-grade codebase with <span className="gradient-text font-semibold">RAG-augmented</span> intelligence & autonomous multi-agent verification.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick Templates</div>
            <div className="text-xs text-muted-foreground">Click to insert starter prompt</div>
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
            {TECHS.map((t) => (
              <button
                key={t}
                onClick={() => insertTemplate(t)}
                className="shrink-0 rounded-full border border-border bg-panel/50 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-purple/50 hover:bg-purple/10 hover:text-foreground"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt input */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-purple-glow" /> Prompt
            </div>
            <select
              disabled={generating || running}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-md border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-purple/40"
            >
              {["Python","TypeScript","JavaScript","Go","Rust","Java","C","C++","SQL"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") generate(); }}
            placeholder="Describe the application or code you want to generate..."
            rows={4}
            className="w-full resize-y rounded-lg bg-transparent p-2 text-sm leading-relaxed placeholder:text-muted-foreground/60 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span><b className="text-foreground">{stats.chars}</b> chars</span>
              <span><b className="text-foreground">{stats.words}</b> words</span>
              <span><b className="text-foreground">{stats.tokens}</b> tokens</span>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5">
              <Command className="h-3 w-3" /> <span>Ctrl</span> + <span>Enter</span>
            </div>
          </div>

          <motion.button
            onClick={generate}
            disabled={generating || running || !prompt.trim()}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-all",
              "gradient-purple shadow-lg shadow-purple/30 hover:shadow-purple/50",
              "disabled:opacity-50",
            )}
          >
            {generating ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                />
                Generating...
              </>
            ) : (
              <><Sparkles className="h-4 w-4" /> Generate Code</>
            )}
          </motion.button>
        </div>

        {/* Code Panel */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border bg-panel/50 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
              </div>
              <div className="ml-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <FileCode2 className="h-3.5 w-3.5" /> {filenames[codeLanguage]}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={runGeneratedCode}
                disabled={generating || running || !hasGenerated || !canRun(codeLanguage)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
              >
                <Play className="h-3 w-3 fill-current" /> {running ? "Running…" : "Run Code"}
              </button>
              {[Search, Copy, Download, Maximize2].map((Icon, i) => (
                <button
                  key={i}
                  className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            {generating && (
              <div className="pointer-events-none absolute inset-0 shimmer opacity-40" />
            )}
            <pre className="max-h-[400px] overflow-auto scrollbar-thin p-4 text-[12.5px] leading-relaxed">
              <code className="font-mono text-foreground/90">
                {code.split("\n").map((line, i) => (
                  <div key={i} className="flex">
                    <span className="mr-4 w-6 select-none text-right text-muted-foreground/50">{i + 1}</span>
                    <span className={cn(
                      line.trim().startsWith("//") || line.trim().startsWith("#") ? "text-muted-foreground italic" :
                      /^(from|import|def|async|class|return|await|@app)/.test(line.trim()) ? "text-purple-glow" :
                      ""
                    )}>{line || " "}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
          {hasGenerated && canRun(codeLanguage) && <p className="px-4 py-2 text-xs text-muted-foreground">Run Code sends the displayed source to Wandbox for execution.</p>}
          {execOutput && (
            <div className="border-t border-border bg-black/40 p-4 font-mono text-xs">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                <Play className="h-3.5 w-3.5 text-emerald-400" /> Execution Console Output
              </div>
              <pre className={cn(
                "max-h-[220px] overflow-auto rounded-lg p-3 whitespace-pre-wrap leading-relaxed border",
                execOutput.toLowerCase().includes("error") || execOutput.toLowerCase().includes("exception")
                  ? "bg-red-950/30 text-red-300 border-red-800/40"
                  : "bg-emerald-950/30 text-emerald-300 border-emerald-800/40"
              )}>
                {execOutput}
              </pre>
            </div>
          )}
          {genError && (
            <div className="border-t border-danger/30 bg-danger/5 px-4 py-2 text-[11px] text-danger">
              ⚠ {genError}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 border-t border-border bg-panel/30 px-4 py-2.5 text-[11px] md:grid-cols-6">
            <Stat label="Tokens" value={genTokens} />
            <Stat label="Gen Time" value={genTime} />
            <Stat label="Size" value={code.length > 0 ? `${(code.length / 1024).toFixed(1)} KB` : "—"} />
            <Stat label="Language" value={codeLanguage} />
            <Stat label="Model" value="Llama 3.1" />
            <Stat label="Agent" value={agentUsed} />
          </div>
        </div>

        {/* Workflow */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Activity className="h-3.5 w-3.5 text-purple-glow" /> Generation Pipeline
          </div>
          <div className="grid gap-2 md:grid-cols-5">
            {["Embedding Query","Vector Search","Ranking Docs","Building Prompt","Generating Code"].map((step, i) => (
              <div key={step} className="flex items-center gap-2 rounded-lg border border-border bg-panel/40 p-2.5">
                <div className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                  i < 4 ? "bg-success/20 text-success" : "bg-purple/20 text-purple-glow"
                )}>
                  {i < 4 ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className="text-xs">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}

/* ---------------- Right Analytics ---------------- */

function AnalyticsSidebar() {
  const [health, setHealth] = useState<"checking" | "ok" | "error">("checking");
  const [history, setHistory] = useState<CodeHistoryEntry[]>([]);
  const [lastCode, setLastCode] = useState<string | null>(null);

  useEffect(() => {
    checkHealth().then((h) => setHealth(h.status));
    fetchCodeHistory()
      .then((d) => {
        setHistory(d);
        if (d.length > 0) setLastCode(d[d.length - 1].description);
      })
      .catch(() => {});
    // re-check health every 30s
    const id = setInterval(() => checkHealth().then((h) => setHealth(h.status)), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <aside className="hidden h-full w-[320px] shrink-0 overflow-y-auto border-l border-border bg-panel/40 backdrop-blur-xl scrollbar-thin lg:block">
      <div className="space-y-3 p-4">
        <AnalyticsCard title="Backend Status" icon={Cpu}>
          <Row label="URL" value="localhost:7860" />
          <Row label="Model" value="Mistral Codestral" />
          <Row label="RAG" value={<Badge tone="success">Enabled</Badge>} />
          <Row label="Agents" value={<Badge tone="success">3 Active</Badge>} />
          <Row label="API" value={
            health === "checking"
              ? <Badge tone="warning">Checking…</Badge>
              : health === "ok"
              ? <Badge tone="success">Online</Badge>
              : <Badge tone="danger">Offline</Badge>
          } />
        </AnalyticsCard>

        <AnalyticsCard title="Code History" icon={BarChart3}>
          <Row label="Total saved" value={history.length} />
          <Row label="Last generated" value={
            lastCode ? <span className="max-w-[120px] truncate text-right block">{lastCode}</span> : "—"
          } />
          <Row label="RAG Pipeline" value={<Badge tone="success">Active</Badge>} />
          <Row label="Multi-Agent" value={<Badge tone="success">Ready</Badge>} />
        </AnalyticsCard>

        <AnalyticsCard title="Multi-Agent System" icon={Brain}>
          <Row label="Orchestrator" value="Manager" />
          <Row label="RAG Agent" value={<Badge tone="success">Ready</Badge>} />
          <Row label="Data Agent" value={<Badge tone="success">Ready</Badge>} />
          <Row label="Max delegations" value="4" />
          <div className="mt-2 space-y-1 border-t border-border pt-2">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Recent queries</div>
            {history.slice(-3).reverse().map((h) => (
              <div key={h.id} className="flex items-center gap-2 text-xs">
                <div className="h-1.5 w-1.5 rounded-full bg-purple-glow shrink-0" />
                <span className="truncate text-muted-foreground">{h.description}</span>
              </div>
            ))}
            {history.length === 0 && <div className="text-xs text-muted-foreground">No generations yet</div>}
          </div>
        </AnalyticsCard>

        <AnalyticsCard title="Performance" icon={GaugeCircle}>
          <MetricBar label="Backend" pct={health === "ok" ? 20 : 100} icon={Cpu} />
          <MetricBar label="History" pct={Math.min(history.length * 5, 100)} icon={Layers} />
          <Sparkline />
        </AnalyticsCard>
      </div>
    </aside>
  );
}

function AnalyticsCard({
  title, icon: Icon, children,
}: { title: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="rounded-xl border border-border bg-card p-3.5 shadow-sm transition-shadow hover:shadow-md hover:shadow-purple/5"
    >
      <div className="mb-2.5 flex items-center gap-2">
        <div className="grid h-6 w-6 place-items-center rounded-md bg-purple/15 text-purple-glow">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
      </div>
      <div className="space-y-1.5">{children}</div>
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Badge({ tone, children }: { tone: "success" | "warning" | "danger"; children: React.ReactNode }) {
  const t = tone === "success" ? "bg-success/15 text-success" : tone === "warning" ? "bg-warning/15 text-warning" : "bg-danger/15 text-danger";
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", t)}>
    <span className={cn("h-1.5 w-1.5 rounded-full pulse-dot", tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-danger")} />
    {children}
  </span>;
}

function TokenBar({ label, pct, count }: { label: string; pct: number; count: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{count}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full gradient-purple"
        />
      </div>
    </div>
  );
}

function MetricBar({ label, pct, icon: Icon }: { label: string; pct: number; icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3 w-3 shrink-0 text-muted-foreground" />
      <span className="w-12 shrink-0 text-[11px] text-muted-foreground">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={cn("h-full", pct > 70 ? "bg-danger" : pct > 40 ? "bg-warning" : "bg-success")}
        />
      </div>
      <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">{pct}%</span>
    </div>
  );
}

function Sparkline() {
  const pts = [8, 14, 10, 18, 12, 22, 16, 26, 20, 30, 24, 32];
  const max = Math.max(...pts);
  const w = 260, h = 40;
  const path = pts.map((p, i) => `${(i / (pts.length - 1)) * w},${h - (p / max) * h}`).join(" ");
  return (
    <div className="mt-2 border-t border-border pt-2">
      <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Inference (12m)</div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-10 w-full">
        <defs>
          <linearGradient id="sparkfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--purple)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--purple)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline points={`0,${h} ${path} ${w},${h}`} fill="url(#sparkfill)" />
        <polyline points={path} fill="none" stroke="var(--purple-glow)" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/* ---------------- Status Bar ---------------- */

function StatusBar() {
  const [time, setTime] = useState<string>("--:--:--");
  const [health, setHealth] = useState<"ok" | "error" | "checking">("checking");
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-GB"));
    update();
    const id = setInterval(update, 1000);
    checkHealth().then((h) => setHealth(h.status));
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-panel/60 px-4 text-[11px] text-muted-foreground backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 rounded-full pulse-dot", health === "ok" ? "bg-success" : health === "error" ? "bg-danger" : "bg-warning")} />
          {health === "ok" ? "Backend Online" : health === "error" ? "Backend Offline" : "Checking…"}
        </span>
        <span className="flex items-center gap-1.5"><Database className="h-3 w-3" />localhost:7860</span>
        <span className="flex items-center gap-1.5"><Brain className="h-3 w-3 text-purple-glow" />RAG Pipeline</span>
      </div>
      <div className="hidden items-center gap-4 md:flex">
        <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" />{time}</span>
        <span>Multi-Agent: <span className="text-success">Active</span></span>
        <span>v1.0.0</span>
      </div>
    </footer>
  );
}

/* ---------------- Root Layout ---------------- */

import { AnimatePresence as AP } from "framer-motion";
import {
  DashboardPage, ProjectsPage, KnowledgePage, HistoryPage,
  DebugPage, SecurityPage, AnalyticsPage, DocsPage, SettingsPage,
} from "./pages";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState(() => typeof window !== "undefined" && window.location.pathname === "/code" ? "generator" : "dashboard");
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const showAnalyticsRail = active === "generator" || active === "dashboard";

  const renderPage = () => {
    switch (active) {
      case "dashboard": return <DashboardPage onNavigate={setActive} />;
      case "generator": return <Workspace />;
      case "projects": return <ProjectsPage />;
      case "rag": return <KnowledgePage />;
      case "history": return <HistoryPage />;
      case "debug": return <DebugPage />;
      case "security": return <SecurityPage />;
      case "analytics": return <AnalyticsPage />;
      case "crud": return <CrudPage />;
      case "docs": return <DocsPage />;
      default: return <Workspace />;
    }
  };

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Ambient background orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-purple-glow/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-primary/15 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 h-[420px] w-[420px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
      </div>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} active={active} setActive={setActive} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <TopBar dark={dark} toggleDark={() => setDark(!dark)} />
        <div className="flex min-h-0 flex-1">
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <AP mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {renderPage()}
              </motion.div>
            </AP>
          </div>
          {showAnalyticsRail && <AnalyticsSidebar />}
        </div>
        <StatusBar />
      </div>
    </div>
  );
}
