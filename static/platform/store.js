(function () {
  const SESSIONS_KEY = 'platform-sessions';
  const METRICS_KEY = 'platform-metrics';

  function load(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function recordSession(payload) {
    const sessions = load(SESSIONS_KEY, []);
    sessions.unshift({
      id: Date.now(),
      ts: new Date().toISOString(),
      ...payload,
    });
    save(SESSIONS_KEY, sessions.slice(0, 100));
    updateMetrics();
  }

  function recordDelegateCall({ query, answer, agent, latencyMs }) {
    recordSession({
      type: 'delegate',
      query,
      answer: (answer || '').slice(0, 500),
      agent,
      latencyMs,
      pipeline_meta: null,
    });
  }

  function recordPipelineSession({ query, pipeline_meta, usage, context, latencyMs }) {
    recordSession({
      type: 'pipeline',
      query,
      pipeline_meta: pipeline_meta || {},
      usage: usage || {},
      contextLength: (context || '').length,
      latencyMs,
    });
  }

  function updateMetrics() {
    const sessions = load(SESSIONS_KEY, []);
    const metrics = {
      totalQueries: sessions.length,
      generatedFiles: load('platform-code-count', 0),
      activeSessions: 1,
      totalTokens: 0,
      totalLatency: 0,
      latencyCount: 0,
      retrievalAccuracy: 0,
      accuracyCount: 0,
    };

    sessions.forEach((s) => {
      const u = s.usage || {};
      metrics.totalTokens += (u.total_tokens || u.prompt_tokens || 0) + (u.completion_tokens || 0);
      if (s.latencyMs) {
        metrics.totalLatency += s.latencyMs;
        metrics.latencyCount += 1;
      }
      const pm = s.pipeline_meta || {};
      if (pm.dedupe_keep_pct != null) {
        metrics.retrievalAccuracy += pm.dedupe_keep_pct;
        metrics.accuracyCount += 1;
      }
    });

    save(METRICS_KEY, metrics);
    return metrics;
  }

  function getMetrics() {
    return updateMetrics();
  }

  function getSessions() {
    return load(SESSIONS_KEY, []);
  }

  function getLastSession() {
    return getSessions()[0] || null;
  }

  function getChunksFromSession(session) {
    if (!session) return [];
    const pm = session.pipeline_meta || {};
    const context = session.context || '';
    const stats = pm.retrieval_stats || [];
    const chunks = [];

    if (stats.length) {
      stats.forEach((st, i) => {
        chunks.push({
          rank: i + 1,
          source: st.query || 'retrieval',
          score: st.compression_retained_pct != null ? (st.compression_retained_pct / 100) : 0.85 - i * 0.05,
          text: `Retrieved: ${st.retrieved_raw || 0} → dedupe: ${st.after_dedupe || 0} → rerank: ${st.after_rerank || 0}`,
          tokens: st.compression_chars_after || 0,
        });
      });
    }

    if (context && chunks.length === 0) {
      const parts = context.split(/\n---\n|\n\n---\n\n/).filter(Boolean);
      parts.forEach((text, i) => {
        const src = (text.match(/source:\s*([^\n]+)/i) || [])[1] || `chunk-${i + 1}`;
        chunks.push({
          rank: i + 1,
          source: src.trim(),
          score: Math.max(0.5, 0.95 - i * 0.08),
          text: text.trim(),
          tokens: Math.ceil(text.length / 4),
        });
      });
    }

    return chunks;
  }

  function buildMonitorSteps(session, clientLatency) {
    const pm = session?.pipeline_meta || {};
    const latency = session?.latencyMs || clientLatency || 0;
    const steps = [
      { id: 'query', label: 'Query Received', status: 'done' },
      { id: 'embed', label: 'Embedding Created', status: pm.retrieved_raw != null ? 'done' : 'done' },
      { id: 'search', label: 'Vector Search', status: pm.retrieved_raw != null ? 'done' : 'warn', log: pm.retrieved_raw != null ? `Raw hits: ${pm.retrieved_raw}` : 'BM25 / vector path' },
      { id: 'rerank', label: 'Reranking', status: pm.after_rerank != null ? 'done' : 'warn', log: pm.rerank_mode || '' },
      { id: 'compress', label: 'Context Compression', status: pm.compression_retained_pct != null ? 'done' : 'warn', log: pm.compression_retained_pct != null ? `Retained ${pm.compression_retained_pct}%` : '' },
      { id: 'tool', label: 'Tool Execution', status: pm.agent_steps?.length ? 'done' : 'warn' },
      { id: 'code', label: 'Code Generation', status: session?.type === 'code' ? 'done' : 'warn' },
      { id: 'response', label: 'Response Returned', status: 'done', log: latency ? `${latency}ms` : '' },
    ];
    const slice = latency / steps.length;
    return steps.map((s, i) => ({
      ...s,
      durationMs: Math.round(slice * (0.8 + Math.random() * 0.4)),
      ts: new Date(Date.now() - (steps.length - i) * 200).toLocaleTimeString(),
    }));
  }

  async function refreshFromApis() {
    try {
      const [hist, codeHist] = await Promise.all([
        fetch('/history').then((r) => r.json()).catch(() => []),
        fetch('/code-history').then((r) => r.json()).catch(() => []),
      ]);
      const m = getMetrics();
      m.totalQueries = Math.max(m.totalQueries, Array.isArray(hist) ? hist.length : 0);
      m.generatedFiles = Array.isArray(codeHist) ? codeHist.length : 0;
      save('platform-code-count', m.generatedFiles);
      save(METRICS_KEY, m);
      return m;
    } catch {
      return getMetrics();
    }
  }

  window.PlatformStore = {
    recordSession,
    recordDelegateCall,
    recordPipelineSession,
    getMetrics,
    getSessions,
    getLastSession,
    getChunksFromSession,
    buildMonitorSteps,
    refreshFromApis,
  };
})();
