(function () {
  function parseCodeBlocks(raw) {
    const files = {};
    const fence = /```(\w+)?\n([\s\S]*?)```/g;
    let m;
    let i = 0;
    while ((m = fence.exec(raw))) {
      const ext = (m[1] || 'txt').toLowerCase();
      const name = ext === 'python' ? `module_${++i}.py` : ext === 'js' ? `script_${++i}.js` : `file_${++i}.${ext}`;
      files[name] = m[2].trim();
    }
    if (!Object.keys(files).length && raw) {
      files['main.py'] = raw.replace(/```[\s\S]*?```/g, '').trim();
    }
    return files;
  }

  function mountWorkspace(containerId, code, description) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const files = parseCodeBlocks(code || '');
    const names = Object.keys(files);
    const projectName = (description || 'project').slice(0, 24).replace(/\W+/g, '_') || 'project';
    let active = names[0] || 'main.py';

    function render() {
      el.innerHTML = `
        <div class="code-toolbar">
          <button type="button" class="btn-platform" data-act="copy">📋 Copy</button>
          <button type="button" class="btn-platform" data-act="download">⬇ Download File</button>
          <button type="button" class="btn-platform" data-act="project">📦 Download Project</button>
          <button type="button" class="btn-platform" data-act="fullscreen">⛶ Full Screen</button>
        </div>
        <div class="code-workspace" id="codeWorkspaceInner">
          <div class="file-explorer">
            <div style="padding:8px 16px;font-weight:600;font-size:12px;color:var(--text-muted)">${projectName}/</div>
            ${names.map((n) => `<div class="file-tree-item ${n === active ? 'active' : ''}" data-file="${n}">📄 ${n}</div>`).join('')}
          </div>
          <div class="code-editor-pane">
            <div class="code-tabs">${names.map((n) => `<div class="code-tab ${n === active ? 'active' : ''}" data-tab="${n}">${n}</div>`).join('')}</div>
            <pre class="code-editor-area" id="codeEditorArea">${escapeHtml(files[active] || '')}</pre>
          </div>
        </div>`;

      el.querySelectorAll('.file-tree-item, .code-tab').forEach((node) => {
        node.addEventListener('click', () => {
          active = node.dataset.file || node.dataset.tab;
          render();
        });
      });

      el.querySelector('[data-act="copy"]')?.addEventListener('click', () => {
        navigator.clipboard.writeText(files[active] || '');
      });

      el.querySelector('[data-act="download"]')?.addEventListener('click', () => {
        const blob = new Blob([files[active] || ''], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = active;
        a.click();
      });

      el.querySelector('[data-act="project"]')?.addEventListener('click', () => {
        const manifest = names.map((n) => `${projectName}/${n}\n${files[n]}`).join('\n\n---\n\n');
        const blob = new Blob([manifest], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${projectName}.txt`;
        a.click();
      });

      el.querySelector('[data-act="fullscreen"]')?.addEventListener('click', () => {
        const inner = document.getElementById('codeWorkspaceInner');
        if (!document.fullscreenElement) inner?.requestFullscreen?.();
        else document.exitFullscreen?.();
      });
    }

    render();
    window._platformCodeFiles = files;
  }

  window.PlatformCodeTools = { mountWorkspace, parseCodeBlocks };
})();
