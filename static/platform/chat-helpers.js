(function () {
  function escapeHtml(s) {
    const d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }

  function formatTime(ts) {
    if (!ts) return '—';
    const d = typeof ts === 'number' ? new Date(ts * 1000) : new Date(ts);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString();
  }

  function showError(msg) {
    let banner = document.getElementById('platform-error-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'platform-error-banner';
      banner.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);background:#fef2f2;color:#991b1b;padding:10px 20px;border-radius:8px;z-index:999;border:1px solid #fca5a5;font-size:13px;';
      document.body.appendChild(banner);
    }
    banner.textContent = msg;
    banner.style.display = 'block';
    setTimeout(() => { banner.style.display = 'none'; }, 5000);
  }

  function addMessage(role, content) {
    const win = document.getElementById('chat-window');
    if (!win) return;
    const row = document.createElement('div');
    row.className = 'msg-row ' + role;
    const avatar = role === 'user' ? '👤' : '🤖';
    row.innerHTML = `
      <div class="avatar ${role}">${avatar}</div>
      <div class="bubble">
        <div class="role-tag">${role}</div>
        ${escapeHtml(content)}
      </div>`;
    win.appendChild(row);
    win.scrollTop = win.scrollHeight;
  }

  window.escapeHtml = escapeHtml;
  window.formatTime = formatTime;
  window.showError = showError;
  window.addMessage = addMessage;
})();
