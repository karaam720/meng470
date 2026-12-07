/* anim.js — 2D schematic animator synchronized with computed response */
'use strict';
V.draw = {
  spring(g, x1, y1, x2, y2, n = 7, w = 9, col = '#b8c7e0') {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
    const lead = Math.min(10, L * .15); g.strokeStyle = col; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x1, y1);
    g.lineTo(x1 + ux * lead, y1 + uy * lead); const seg = (L - 2 * lead) / (n * 2);
    for (let i = 0; i < n * 2; i++) { const s = lead + seg * (i + .5), sgn = i % 2 ? -1 : 1; g.lineTo(x1 + ux * s + px * w * sgn, y1 + uy * s + py * w * sgn); }
    g.lineTo(x2 - ux * lead, y2 - uy * lead); g.lineTo(x2, y2); g.stroke();
  },
  damper(g, x1, y1, x2, y2, col = '#b8c7e0') {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, w = 9;
    const cyl0 = L * .25, cyl1 = L * .62, pis = L * .5;
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + ux * cyl0, y1 + uy * cyl0);
    // cylinder (U shape)
    g.moveTo(x1 + ux * cyl1 + px * w, y1 + uy * cyl1 + py * w); g.lineTo(x1 + ux * cyl0 + px * w, y1 + uy * cyl0 + py * w);
    g.lineTo(x1 + ux * cyl0 - px * w, y1 + uy * cyl0 - py * w); g.lineTo(x1 + ux * cyl1 - px * w, y1 + uy * cyl1 - py * w);
    // piston
    g.moveTo(x1 + ux * pis + px * (w - 3), y1 + uy * pis + py * (w - 3)); g.lineTo(x1 + ux * pis - px * (w - 3), y1 + uy * pis - py * (w - 3));
    g.moveTo(x1 + ux * pis, y1 + uy * pis); g.lineTo(x2, y2); g.stroke();
  },
  mass(g, cx, cy, w, h, label = 'm', col1 = '#2f8cff', col2 = '#1a4f9a') {
    const gr = g.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2); gr.addColorStop(0, col1); gr.addColorStop(1, col2);
    g.fillStyle = gr; g.strokeStyle = '#9fd0ff'; g.lineWidth = 1.5; V.draw.rr(g, cx - w / 2, cy - h / 2, w, h, 6); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = 'italic 600 15px "IBM Plex Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, cx, cy);
  },
  rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
  ground(g, x, y, w, up = false, col = '#7f93b5') {
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); g.lineWidth = 1;
    g.beginPath(); for (let i = 0; i <= w; i += 9) { g.moveTo(x + i, y); g.lineTo(x + i - 7, y + (up ? -9 : 9)); } g.stroke();
  },
  arrow(g, x1, y1, x2, y2, col = '#fbbf24', label = '') {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - ux * 8, y2 - uy * 8); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * 11 - uy * 6, y2 - uy * 11 + ux * 6); g.lineTo(x2 - ux * 11 + uy * 6, y2 - uy * 11 - ux * 6); g.fill();
    if (label) { g.font = '12.5px "IBM Plex Sans",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(label, x2 + 8, y2); }
  },
  text(g, s, x, y, col = '#9db0cf', size = 12, align = 'left') { g.fillStyle = col; g.font = `${size}px "IBM Plex Mono",monospace`; g.textAlign = align; g.textBaseline = 'top'; g.fillText(s, x, y); }
};

V.Anim = class {
  constructor(host) {
    this.host = host; this.cv = document.createElement('canvas'); host.appendChild(this.cv);
    this.scene = null; this.tSim = 0; this.playing = true; this.speedMul = 1; this.last = 0; this.cb = null;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize();
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
  }
  resize() { const W = this.host.clientWidth, H = this.host.clientHeight, d = Math.min(2, devicePixelRatio || 1); this.W = W; this.H = H; this.cv.width = W * d; this.cv.height = H * d; this.dpr = d; this.render(); }
  set(scene) {
    this.scene = scene; const t = scene.t; this.T = t[t.length - 1];
    // displacement scale
    const amp = Math.max(V.maxAbs(scene.x || [0]), V.maxAbs(scene.y || [0]), V.maxAbs(scene.x2 || [0]), 1e-12);
    const target = scene.type === 'pend' ? 1 : (scene.pxAmp || this.H * 0.17);
    this.scale = scene.type === 'pend' ? 1 : target / amp;
    // playback speed: keep visible frequency below ~1.1 Hz
    const wv = scene.wvis || 1; const f = wv / 2 / Math.PI; this.auto = Math.min(1, 1.1 / f);
    if (this.tSim > this.T) this.tSim = 0;
    this.render();
  }
  speed() { return this.auto * this.speedMul; }
  idx(t) { const s = this.scene, n = s.t.length - 1; return Math.max(0, Math.min(n, Math.round(t / this.T * n))); }
  loop(ts) {
    if (!this.host.isConnected) { cancelAnimationFrame(this.raf); this.ro.disconnect(); return; }
    const dt = this.last ? Math.min(0.05, (ts - this.last) / 1000) : 0; this.last = ts;
    if (this.playing && this.scene) { this.tSim += dt * this.speed(); if (this.tSim > this.T) this.tSim = 0; this.render(); if (this.cb) this.cb(this.tSim, this.idx(this.tSim)); }
    this.raf = requestAnimationFrame(this.loop);
  }
  seek(t) { this.tSim = t; this.render(); if (this.cb) this.cb(t, this.idx(t)); }
  render() {
    const s = this.scene; if (!s || !this.W) return; const g = this.cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.W, this.H); const i = this.idx(this.tSim); const fn = V.scenes[s.type] || V.scenes.smd;
    fn(g, this.W, this.H, s, i, this.scale, this.tSim);
    const sp = this.speed();
    V.draw.text(g, `t = ${this.tSim.toFixed(this.T < 2 ? 3 : 2)} s`, 10, 8, '#eaf1ff', 12.5);
    if (s.type !== 'pend' && this.scale) V.draw.text(g, `مقياس الحركة ×${V.fmt(this.scale / 1000, 2)} (px/mm)`, 10, 26, '#6f84a8', 11);
    if (sp < 0.99) V.draw.text(g, `حركة بطيئة ×${V.fmt(sp, 2)}`, 10, 42, '#6f84a8', 11);
  }
};

/* scenes */
V.scenes = {
  smd(g, W, H, s, i, sc, t) {
    const cx = W * (s.road ? .5 : .52), mw = Math.min(120, W * .3), mh = 48;
    const hang = !!s.hang;
    const yb = s.y ? s.y[i] * sc : 0, x = s.x[i] * sc;
    let gy, my;
    if (!hang) {
      gy = H * .84 - yb; my = H * .42 - x;
      if (s.road) { // road profile scrolling
        const lam = 160; g.strokeStyle = '#7f93b5'; g.lineWidth = 2.5; g.beginPath();
        const ph = (s.wb || 1) * t; const amp = (s.Y || 0) * sc;
        for (let px = 0; px <= W; px += 4) { const yy = H * .9 - amp * Math.sin(ph - (px - cx) / lam * 2 * Math.PI); px ? g.lineTo(px, yy) : g.moveTo(px, yy); } g.stroke();
        g.fillStyle = '#1d3357'; g.beginPath(); g.arc(cx, gy + 8, 14, 0, 7); g.fill(); g.strokeStyle = '#9db0cf'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#7f93b5'; g.fillRect(cx - mw / 2, gy - 4, mw, 6);
      } else if (s.y) { g.fillStyle = '#1d3357'; g.fillRect(cx - mw / 2 - 20, gy, mw + 40, 12); V.draw.text(g, 'قاعدة متحركة y(t)', cx + mw / 2 + 24, gy - 2, '#22d3ee', 11); }
      else V.draw.ground(g, cx - mw / 2 - 30, gy, mw + 60);
      const top = gy, bot = my + mh / 2;
      if (s.c) { V.draw.spring(g, cx - mw * .25, top, cx - mw * .25, bot); V.draw.damper(g, cx + mw * .25, top, cx + mw * .25, bot); }
      else V.draw.spring(g, cx, top, cx, bot);
    } else {
      gy = H * .12; my = H * .55 + x; // hanging: x positive downward? keep x up
      my = H * .55 - x;
      V.draw.ground(g, cx - mw / 2 - 30, gy, mw + 60, true);
      if (s.c) { V.draw.spring(g, cx - mw * .25, gy, cx - mw * .25, my - mh / 2); V.draw.damper(g, cx + mw * .25, gy, cx + mw * .25, my - mh / 2); }
      else V.draw.spring(g, cx, gy, cx, my - mh / 2);
    }
    V.draw.mass(g, cx, my, mw, mh, s.label || 'm');
    // reference line (static equilibrium)
    const eq = hang ? H * .55 : H * .42; g.setLineDash([4, 4]); g.strokeStyle = 'rgba(34,211,238,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + mw / 2 + 6, eq); g.lineTo(cx + mw / 2 + 60, eq); g.stroke(); g.setLineDash([]);
    V.draw.text(g, 'x = 0', cx + mw / 2 + 62, eq - 6, '#22d3ee', 10.5);
    // displacement marker
    g.strokeStyle = '#22d3ee'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + mw / 2 + 30, eq); g.lineTo(cx + mw / 2 + 30, my); g.stroke();
    if (s.F) { const Fm = V.maxAbs(s.F) || 1, f = s.F[i] / Fm * 55, ax = cx - mw / 2 - 40; V.draw.arrow(g, ax, my, ax, my - f, '#fbbf24', 'F(t)'); }
    if (s.unb) { const r = 16, a = s.unb * t, ux = cx + Math.cos(a) * r, uy = my - Math.sin(a) * r; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(cx, my, r, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(cx, my); g.lineTo(ux, uy); g.stroke(); g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(ux, uy, 6, 0, 7); g.fill(); V.draw.text(g, 'm₀', ux + 6, uy - 14, '#fbbf24', 11); }
    if (s.drop && t < 0.0001) { }
  },
  pend(g, W, H, s, i) {
    const px = W / 2, py = H * .12, L = H * .66, th = s.x[i];
    const bx = px + L * Math.sin(th), by = py + L * Math.cos(th);
    V.draw.ground(g, px - 50, py, 100, true);
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(34,211,238,.35)'; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + L + 20); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#cfdcf2'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke();
    const gr = g.createRadialGradient(bx - 5, by - 5, 2, bx, by, 18); gr.addColorStop(0, '#7cc0ff'); gr.addColorStop(1, '#1a4f9a'); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 16, 0, 7); g.fill();
    g.strokeStyle = '#fbbf24'; g.lineWidth = 1.5; g.beginPath(); const a0 = Math.PI / 2, a1 = Math.PI / 2 - th; g.arc(px, py, 50, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
    V.draw.text(g, `θ = ${(th * 180 / Math.PI).toFixed(2)}°`, px + 60, py + 40, '#fbbf24', 12);
  },
  beam(g, W, H, s, i, sc) {
    const x0 = W * .08, x1 = W * .92, y0 = H * .45, Lp = x1 - x0;
    const clamped = s.kind === 'clamped', a = s.a ?? (clamped ? .5 : .2);
    const d = s.x[i] * sc; // deflection at mass location (px)
    g.fillStyle = '#1d3357'; g.fillRect(x0 - 16, y0 - 50, 16, 100); if (clamped) g.fillRect(x1, y0 - 50, 16, 100);
    // deflection shape
    const shape = clamped ? (u => { const xi = u; return 16 * xi * xi * (1 - xi) * (1 - xi) * (xi <= 1 ? 1 : 0); }) :
      (u => { const s2 = u, aa = a; const v = s2 <= aa ? s2 * s2 * (3 * aa - s2) : aa * aa * (3 * s2 - aa); return v / (2 * aa * aa * aa); });
    g.strokeStyle = '#9db0cf'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    for (let k = 0; k <= 60; k++) { const u = k / 60, yy = y0 - d * shape(u); k ? g.lineTo(x0 + Lp * u, yy) : g.moveTo(x0 + Lp * u, yy); } g.stroke(); g.lineCap = 'butt';
    const mx = x0 + Lp * a, my = y0 - d * shape(a);
    V.draw.mass(g, mx, my - 20, 64, 34, s.label || 'm');
    if (!clamped) { const ty = y0 - d * shape(1); g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(x1, ty, 5, 0, 7); g.fill(); V.draw.text(g, 'الطرف', x1 - 10, ty + 10, '#22d3ee', 11); }
    if (s.F) { const Fm = V.maxAbs(s.F) || 1; V.draw.arrow(g, mx + 50, my - 20, mx + 50, my - 20 - s.F[i] / Fm * 45, '#fbbf24', 'F(t)'); }
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(34,211,238,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke(); g.setLineDash([]);
  },
  rocker(g, W, H, s, i, sc) {
    const px = W * .62, py = H * .45, a = H * .25, b = H * .33; const x = s.x[i] * sc; const th = x / a; // small rotation
    const top = { x: px - a * Math.sin(th), y: py - a * Math.cos(th) }, bot = { x: px + b * Math.sin(th), y: py + b * Math.cos(th) };
    V.draw.ground(g, 20, H * .06, 6, true);
    g.fillStyle = '#1d3357'; g.fillRect(14, H * .08, 10, H * .84);
    // m1 (top-left), moves left by x
    const m1x = px - 120 - x, m1y = top.y; V.draw.spring(g, 24, m1y, m1x - 30, m1y, 5, 7); V.draw.damper(g, 24, m1y + 16, m1x - 30, m1y + 16);
    V.draw.mass(g, m1x, m1y + 6, 60, 34, 'm₁'); g.strokeStyle = '#7f93b5'; g.lineWidth = 2; g.beginPath(); g.moveTo(m1x + 30, m1y); g.lineTo(top.x, top.y); g.stroke();
    const m2x = px - 120 + x * b / a, m2y = bot.y; V.draw.spring(g, 24, m2y, m2x - 30, m2y, 5, 7);
    V.draw.mass(g, m2x, m2y, 60, 34, 'm₂'); g.strokeStyle = '#7f93b5'; g.beginPath(); g.moveTo(m2x + 30, m2y); g.lineTo(bot.x, bot.y); g.stroke();
    g.strokeStyle = '#cfdcf2'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(bot.x, bot.y); g.stroke(); g.lineCap = 'butt';
    g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); V.draw.text(g, 'O (k_t, J₀)', px + 10, py - 6, '#fbbf24', 11);
    V.draw.text(g, `θ = x/a`, px + 10, py + 10, '#9db0cf', 11);
  },
};
