(function () {
  function drawLineChart(canvas, labels, values, color) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const pad = { t: 16, r: 16, b: 28, l: 40 };
    const max = Math.max(...values, 1);
    const min = 0;

    ctx.clearRect(0, 0, w, h);
    const style = getComputedStyle(document.documentElement);
    const grid = style.getPropertyValue('--border').trim() || '#e2e8f0';
    const text = style.getPropertyValue('--text-muted').trim() || '#64748b';
    const accent = color || style.getPropertyValue('--accent').trim() || '#3d5afe';

    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + ((h - pad.t - pad.b) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
    }

    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;
    const pts = values.map((v, i) => ({
      x: pad.l + (plotW * i) / Math.max(values.length - 1, 1),
      y: pad.t + plotH - ((v - min) / (max - min)) * plotH,
    }));

    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.lineTo(pts[pts.length - 1].x, pad.t + plotH);
    ctx.lineTo(pts[0].x, pad.t + plotH);
    ctx.closePath();
    ctx.fillStyle = accent + '22';
    ctx.fill();

    ctx.fillStyle = text;
    ctx.font = '11px Inter, sans-serif';
    labels.forEach((lb, i) => {
      if (i % Math.ceil(labels.length / 6) !== 0 && i !== labels.length - 1) return;
      const x = pad.l + (plotW * i) / Math.max(labels.length - 1, 1);
      ctx.fillText(lb, x - 12, h - 8);
    });
  }

  function drawBarChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    const pad = { t: 16, r: 16, b: 32, l: 16 };
    const max = Math.max(...values, 1);
    const barW = (w - pad.l - pad.r) / values.length - 8;
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    ctx.clearRect(0, 0, w, h);
    values.forEach((v, i) => {
      const bh = ((h - pad.t - pad.b) * v) / max;
      const x = pad.l + i * (barW + 8);
      const y = h - pad.b - bh;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.7 + (i / values.length) * 0.3;
      ctx.fillRect(x, y, barW, bh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted');
      ctx.font = '10px Inter';
      ctx.fillText(labels[i], x, h - 10);
    });
  }

  window.PlatformCharts = { drawLineChart, drawBarChart };
})();
