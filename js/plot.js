/* plot.js — MATLAB-style canvas plotter */
'use strict';
V.COL = ['#0072BD', '#D95319', '#EDB120', '#7E2F8E', '#77AC30', '#4DBEEE', '#A2142F'];
V.niceTicks = (lo, hi, n = 6) => {
  if (!(hi > lo)) { hi = lo + 1; lo = lo - 1; }
  const span = hi - lo, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / mag, step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  const t = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) t.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return { t, step };
};
V.tickLab = (v, step) => {
  const a = Math.abs(step);
  if (a >= 1e4 || (a < 1e-3 && v !== 0)) { const e = Math.floor(Math.log10(Math.abs(v) || 1)); return (v / Math.pow(10, e)).toFixed(1).replace(/\.0$/, '') + 'e' + e; }
  const d = Math.max(0, -Math.floor(Math.log10(a) + 1e-9)); return v.toFixed(Math.min(d, 6));
};
V.Plot = class {
  constructor(host) {
    this.host = host; this.cv = document.createElement('canvas'); host.appendChild(this.cv);
    this.base = document.createElement('canvas'); this.spec = null; this.cur = null;
    this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(host);
  }
  set(spec) { this.spec = spec; this.draw(); }
  cursor(x) { this.cur = x; this.overlay(); }
  draw() {
    const sp = this.spec; if (!sp) return;
    const W = this.host.clientWidth, H = this.host.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [this.cv, this.base]) { c.width = W * dpr; c.height = H * dpr; }
    const g = this.base.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    const small = W < 360;
    const L = small ? 46 : 58, R = 12, Tp = sp.title ? 26 : 12, B = 40;
    const pw = W - L - R, ph = H - Tp - B; this.box = { L, Tp, pw, ph, W, H };
    // ranges
    let xs = sp.x, xmin = sp.xlim ? sp.xlim[0] : xs[0], xmax = sp.xlim ? sp.xlim[1] : xs[xs.length - 1];
    let ymin = Infinity, ymax = -Infinity;
    if (sp.ylim) { [ymin, ymax] = sp.ylim; } else {
      for (const l of sp.lines) { const lx = l.x || xs; for (let i = 0; i < l.y.length; i++) { const v = l.y[i]; if (!Number.isFinite(v) || lx[i] < xmin || lx[i] > xmax) continue; if (v < ymin) ymin = v; if (v > ymax) ymax = v; } }
      if (sp.marks) for (const m of sp.marks) if (Number.isFinite(m.y)) { ymin = Math.min(ymin, m.y); ymax = Math.max(ymax, m.y); }
      if (!Number.isFinite(ymin)) { ymin = -1; ymax = 1; }
      if (ymax - ymin < 1e-14 * Math.max(1, Math.abs(ymax))) { const d = Math.abs(ymax) * 0.1 || 1; ymin -= d; ymax += d; }
      const pad = (ymax - ymin) * 0.06; ymin -= pad; ymax += pad;
      if (sp.y0) { ymin = Math.min(0, ymin); }
    }
    this.rng = { xmin, xmax, ymin, ymax };
    const X = v => L + (v - xmin) / (xmax - xmin) * pw, Y = v => Tp + (1 - (v - ymin) / (ymax - ymin)) * ph;
    this.X = X; this.Y = Y;
    // grid
    const xt = V.niceTicks(xmin, xmax, small ? 4 : 7), yt = V.niceTicks(ymin, ymax, small ? 4 : 6);
    g.strokeStyle = '#e3e3e3'; g.lineWidth = 1; g.setLineDash([]);
    g.beginPath(); for (const v of xt.t) { if (v < xmin || v > xmax) continue; const p = Math.round(X(v)) + .5; g.moveTo(p, Tp); g.lineTo(p, Tp + ph); }
    for (const v of yt.t) { if (v < ymin || v > ymax) continue; const p = Math.round(Y(v)) + .5; g.moveTo(L, p); g.lineTo(L + pw, p); } g.stroke();
    if (ymin < 0 && ymax > 0) { g.strokeStyle = '#c4c4c4'; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(L + pw, Y(0)); g.stroke(); }
    // lines
    g.save(); g.beginPath(); g.rect(L, Tp, pw, ph); g.clip();
    (sp.bands || []).forEach(b => { g.fillStyle = b.color; g.fillRect(X(b.x0), Tp, X(b.x1) - X(b.x0), ph); });
    sp.lines.forEach((l, li) => {
      const lx = l.x || xs; g.strokeStyle = l.color || V.COL[li % V.COL.length]; g.lineWidth = l.width || 1.6; g.setLineDash(l.dash || []);
      g.beginPath(); let pen = false;
      for (let i = 0; i < l.y.length; i++) { const v = l.y[i]; if (!Number.isFinite(v) || Math.abs(v) > 1e12) { pen = false; continue; }
        const px = X(lx[i]), py = Y(v); if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py); }
      g.stroke();
      if (l.dots) { g.fillStyle = g.strokeStyle; for (let i = 0; i < l.y.length; i++) { g.beginPath(); g.arc(X(lx[i]), Y(l.y[i]), 3, 0, 7); g.fill(); } }
    });
    g.setLineDash([]);
    (sp.vlines || []).forEach(v => { g.strokeStyle = v.color || '#888'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(X(v.x), Tp); g.lineTo(X(v.x), Tp + ph); g.stroke(); g.setLineDash([]);
      if (v.label) { g.fillStyle = v.color || '#555'; g.font = '11px Helvetica,Arial'; g.fillText(v.label, X(v.x) + 3, Tp + 12); } });
    (sp.marks || []).forEach(m => { g.fillStyle = m.color || '#A2142F'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(m.x), Y(m.y), 5, 0, 7); g.fill(); g.stroke();
      if (m.label) { g.fillStyle = '#222'; g.font = '11px Helvetica,Arial'; const tw = g.measureText(m.label).width; let lx = X(m.x) + 8; if (lx + tw > L + pw) lx = X(m.x) - tw - 8; g.fillText(m.label, lx, Math.max(Tp + 12, Y(m.y) - 8)); } });
    g.restore();
    // axes box + ticks
    g.strokeStyle = '#262626'; g.lineWidth = 1; g.strokeRect(L + .5, Tp + .5, pw, ph);
    g.fillStyle = '#262626'; g.font = '11px Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'top';
    for (const v of xt.t) { if (v < xmin - 1e-12 || v > xmax + 1e-12) continue; const p = X(v); g.beginPath(); g.moveTo(p, Tp + ph); g.lineTo(p, Tp + ph - 4); g.stroke(); g.fillText(V.tickLab(v, xt.step), p, Tp + ph + 4); }
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const v of yt.t) { if (v < ymin - 1e-12 || v > ymax + 1e-12) continue; const p = Y(v); g.beginPath(); g.moveTo(L, p); g.lineTo(L + 4, p); g.stroke(); g.fillText(V.tickLab(v, yt.step), L - 4, p); }
    // labels
    g.font = '12px Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (sp.xlab) g.fillText(sp.xlab, L + pw / 2, H - 6);
    if (sp.ylab) { g.save(); g.translate(12, Tp + ph / 2); g.rotate(-Math.PI / 2); g.textBaseline = 'top'; g.fillText(sp.ylab, 0, -2); g.restore(); }
    if (sp.title) { g.font = 'bold 12.5px Helvetica,Arial'; g.fillText(sp.title, L + pw / 2, 17); }
    // legend
    const named = sp.lines.filter(l => l.name);
    if (named.length && sp.legend !== false) {
      g.font = '11px Helvetica,Arial'; const lw = Math.max(...named.map(l => g.measureText(l.name).width)) + 34, lh = 15 * named.length + 8;
      let lx = L + pw - lw - 6, ly = Tp + 6; if (sp.legendPos === 'bl') { lx = L + 6; ly = Tp + ph - lh - 6; } if (sp.legendPos === 'tl') lx = L + 6;
      g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(lx, ly, lw, lh); g.strokeStyle = '#999'; g.strokeRect(lx + .5, ly + .5, lw, lh);
      named.forEach((l, i) => { const ci = sp.lines.indexOf(l); g.strokeStyle = l.color || V.COL[ci % V.COL.length]; g.lineWidth = 2; g.setLineDash(l.dash || []);
        g.beginPath(); g.moveTo(lx + 6, ly + 11 + i * 15); g.lineTo(lx + 24, ly + 11 + i * 15); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#222'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(l.name, lx + 28, ly + 11 + i * 15); });
    }
    this.overlay();
  }
  overlay() {
    if (!this.box) return; const g = this.cv.getContext('2d'); const dpr = this.cv.width / this.box.W;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.base, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sp = this.spec; if (this.cur === null || !sp || !sp.cursor) return;
    const { L, Tp, pw, ph } = this.box; const { xmin, xmax } = this.rng; if (this.cur < xmin || this.cur > xmax) return;
    const px = this.X(this.cur);
    g.strokeStyle = 'rgba(162,20,47,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, Tp); g.lineTo(px, Tp + ph); g.stroke();
    const xs = sp.x; let i = Math.round((this.cur - xs[0]) / (xs[xs.length - 1] - xs[0]) * (xs.length - 1)); i = Math.max(0, Math.min(xs.length - 1, i));
    sp.lines.forEach((l, li) => { if (l.x || l.nocur) return; const v = l.y[i]; if (!Number.isFinite(v)) return; g.fillStyle = l.color || V.COL[li % V.COL.length]; g.beginPath(); g.arc(px, this.Y(v), 4, 0, 7); g.fill(); });
  }
  destroy() { this.ro.disconnect(); this.host.innerHTML = ''; }
};

/* frequency-domain plot builders (L06 s27-29, s38-40, L07 s6-9, s12, s24) */
V.freqPlot = (kind, z, r, opts = {}) => {
  const rmax = opts.rmax || Math.max(3, Math.min(20, r * 1.3 || 3));
  const xs = V.linspace(0, rmax, 500);
  const zs = [0.05, 0.1, 0.25, 0.5, 1.0];
  const f = { mf: V.MF, ph: (r, z) => V.deg(V.phase(r, z)), td: V.Td, ft: V.FTkY, unb: V.ZY, phb: (r, z) => V.deg(V.phiBase(r, z)) }[kind];
  const meta = {
    mf: ['معامل التكبير M = X/δst', 'M'], ph: ['زاوية الطور θ', 'θ [°]'], td: ['قابلية نقل الإزاحة Td = X/Y', 'X/Y'],
    ft: ['قابلية نقل القوة FT/(kY)', 'FT/kY'], unb: ['عدم الاتزان الدوّار mX/(m₀ε) (= Z/Y لحركة القاعدة)', 'mX/(m₀ε)'], phb: ['طور إثارة القاعدة φ', 'φ [°]'] }[kind];
  const lines = zs.map((zz, i) => ({ y: Array.from(xs, x => f(x, zz)), name: 'ζ = ' + zz, color: '#9aa4b1', width: 1, dash: i % 2 ? [4, 3] : [] }));
  const zc = Math.max(z, 0);
  lines.push({ y: Array.from(xs, x => f(x, zc)), name: 'ζ الحالية = ' + V.fmt(zc, 3), color: V.COL[0], width: 2.4 });
  const yv = f(r, zc);
  const isPh = kind === 'ph' || kind === 'phb';
  const ycap = isPh ? [0, 185] : [0, Math.min(Math.max(6, Number.isFinite(yv) ? yv * 1.15 : 6), 50)];
  return { title: meta[0], xlab: 'نسبة التردد r = ω/ωn', ylab: meta[1], x: xs, lines, ylim: ycap, marks: Number.isFinite(r) && r <= rmax ? [{ x: r, y: Math.min(yv, ycap[1]), label: `r = ${V.fmt(r, 3)}, ${meta[1]} = ${V.fmt(yv, 4)}` }] : [],
    vlines: kind === 'td' || kind === 'ft' ? [{ x: Math.SQRT2, label: '√2', color: '#7E2F8E' }] : [{ x: 1, label: 'r = 1', color: '#999' }] };
};
