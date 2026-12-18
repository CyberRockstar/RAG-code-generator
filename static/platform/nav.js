(function () {
  const NAV = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/chat', label: 'Chat', icon: '💬' },
    { href: '/code', label: 'Code Gen', icon: '⚡' },
    { href: '/retrieval', label: 'Retrieval', icon: '🔍' },
    { href: '/monitor', label: 'Monitor', icon: '📡' },
    { href: '/workflow', label: 'Workflow', icon: '🔀' },
    { href: '/knowledge', label: 'Knowledge', icon: '📚' },
    { href: '/analytics', label: 'Analytics', icon: '📈' },
    { href: '/compare', label: 'Compare', icon: '⚖️' },
    { href: '/about', label: 'About', icon: 'ℹ️' },
  ];

  function renderNav(active) {
    const path = active || window.location.pathname;
    const links = NAV.map((n) => {
      const cls = path === n.href || path.startsWith(n.href + '/') ? 'active' : '';
      return `<a href="${n.href}" class="${cls}">${n.icon} ${n.label}</a>`;
    }).join('');
    return `
      <header class="platform-nav">
        <a href="/dashboard" class="platform-nav-brand">🧠 RAG Platform <span>Engineering Console</span></a>
        <nav class="platform-nav-links">${links}</nav>
        <div class="platform-nav-actions">
          <button type="button" class="theme-toggle" id="themeToggle" title="Toggle theme">🌙</button>
        </div>
      </header>`;
  }

  function mount(targetId, active) {
    const el = document.getElementById(targetId || 'platform-nav-root');
    if (!el) return;
    el.innerHTML = renderNav(active);
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      window.PlatformTheme?.toggleTheme();
    });
  }

  document.addEventListener('DOMContentLoaded', () => mount());

  window.PlatformNav = { mount, renderNav };
})();
