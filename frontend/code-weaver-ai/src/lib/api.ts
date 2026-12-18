/**
 * Backend API client
 * By default requests go to the Flask/ASGI backend running on port 7860.
 * Override with VITE_API_BASE_URL when needed.
 */

function resolveBaseUrl(): string {
  const explicit = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  // In dev, use same-origin requests + Vite proxy (vite.config.ts → :7860).
  if (import.meta.env.DEV) return "";
  return "http://localhost:7860";
}

export const BASE_URL = resolveBaseUrl();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText })) as { error?: string };
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

async function apiDelete(path: string): Promise<void> {
  const res = await fetch(`${BASE_URL}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CodeGenRequest {
  description: string;
  language?: string;
}

export interface CodeGenResponse {
  code: string;
  id?: number;
  saved_file?: string;
  filename?: string;
  crud: boolean;
  output: string;
  error?: string;
  agent?: string;
}

export interface DelegateRequest {
  query: string;
  context_data?: string;
  /** "rag" | "data" | "agent" | "auto" */
  agent?: string;
}

export interface DelegateResponse {
  answer: string;
  agent: string;
  error?: string;
}

export interface CodeHistoryEntry {
  id: number;
  description: string;
  code: string;
  created_at?: string;
}

export interface ChatHistoryEntry {
  id: number;
  query: string;
  answer: string;
  created_at?: string;
}

export interface HealthStatus {
  status: "ok" | "error";
  model?: string;
  retriever?: string;
  error?: string;
}

// ---------------------------------------------------------------------------
// Code Generator  →  POST /code
// ---------------------------------------------------------------------------

export async function generateCode(req: CodeGenRequest): Promise<CodeGenResponse> {
  return apiPost<CodeGenResponse>("/code", req);
}

// ---------------------------------------------------------------------------
// Delegate (multi-agent)  →  POST /delegate
// ---------------------------------------------------------------------------

export async function delegateQuery(req: DelegateRequest): Promise<DelegateResponse> {
  return apiPost<DelegateResponse>("/delegate", req);
}

// ---------------------------------------------------------------------------
// Code History  →  GET/DELETE /code-history
// ---------------------------------------------------------------------------

export async function fetchCodeHistory(): Promise<CodeHistoryEntry[]> {
  return apiGet<CodeHistoryEntry[]>("/code-history");
}

export async function deleteCodeEntry(id: number): Promise<void> {
  return apiDelete(`/code-history/${id}`);
}

// ---------------------------------------------------------------------------
// Chat / prompt history  →  GET /history
// ---------------------------------------------------------------------------

export async function fetchChatHistory(): Promise<ChatHistoryEntry[]> {
  return apiGet<ChatHistoryEntry[]>("/history");
}

// ---------------------------------------------------------------------------
// Backend health-check  →  GET /
// ---------------------------------------------------------------------------

export async function checkHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { method: "GET" });
    if (!res.ok) {
      return { status: "error", error: `HTTP ${res.status}` };
    }
    const data = (await res.json().catch(() => ({}))) as {
      status?: string;
      model?: string;
      retriever?: string;
    };
    if (data.status === "ok") {
      return { status: "ok", model: data.model, retriever: data.retriever };
    }
    return { status: "ok" };
  } catch (e: unknown) {
    return {
      status: "error",
      error: e instanceof Error ? e.message : "Backend unreachable — run: npm run ui",
    };
  }
}
