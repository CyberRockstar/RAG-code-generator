(function () {
  function renderChunks(container, chunks, filter) {
    const q = (filter || '').toLowerCase();
    const list = chunks.filter((c) => {
      if (!q) return true;
      return (c.source + c.text).toLowerCase().includes(q);
    });
    if (!list.length) {
      container.innerHTML = '<p style="color:var(--text-muted);font-size:13px">No chunks yet. Run a query in Chat (Context or Agent mode) to populate retrieval data.</p>';
      return;
    }
    container.innerHTML = list.map((c) => `
      <div class="chunk-card" data-rank="${c.rank}">
        <div class="chunk-header" onclick="this.parentElement.classList.toggle('open')">
          <span class="chunk-rank">#${c.rank}</span>
          <span style="flex:1;margin:0 10px;font-weight:500">${escapeHtml(c.source)}</span>
          <span class="chunk-score">${(c.score * 100).toFixed(0)}%</span>
        </div>
        <div class="chunk-body">${escapeHtml(c.text)}\n\n— ~${c.tokens} tokens</div>
      </div>`).join('');
  }

  function mountRetrievalPanel(rootId) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const session = window.PlatformStore?.getLastSession();
    const chunks = window.PlatformStore?.getChunksFromSession(session) || [];
    root.innerHTML = `
      <div class="filter-bar">
        <input type="search" id="chunkSearch" placeholder="Search chunks…" />
        <select id="chunkSort"><option value="rank">By rank</option><option value="score">By score</option></select>
      </div>
      <div id="chunkList"></div>`;
    const list = document.getElementById('chunkList');
    renderChunks(list, chunks, '');
    document.getElementById('chunkSearch')?.addEventListener('input', (e) => {
      renderChunks(list, chunks, e.target.value);
    });
  }

  function mountTimeline(rootId, steps) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const items = steps || window.PlatformStore?.buildMonitorSteps(window.PlatformStore.getLastSession()) || [];
    root.innerHTML = `<div class="timeline">${items.map((s, i) => `
      <div class="timeline-item ${s.status}" style="animation-delay:${i * 0.05}s">
        <div class="timeline-title">✓ ${escapeHtml(s.label)}</div>
        <div class="timeline-meta">${s.ts || ''} · ${s.durationMs || '—'}ms</div>
        ${s.log ? `<div class="timeline-log">${escapeHtml(s.log)}</div>` : ''}
      </div>`).join('')}</div>`;
  }

  window.PlatformRetrieval = { mountRetrievalPanel, mountTimeline, renderChunks };
})();
