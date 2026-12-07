/* core.js — math engine, formatting, KaTeX helper, calculator, slide viewer */
'use strict';
const V = window.V = {};

/* ---------- DOM helpers ---------- */
V.$ = (s, r = document) => r.querySelector(s);
V.$$ = (s, r = document) => [...r.querySelectorAll(s)];
V.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
V.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- KaTeX ---------- */
V.tex = (s, display = false) => {
  if (window.katex) { try { return katex.renderToString(s, { throwOnError: false, displayMode: display, strict: false }); } catch (e) { } }
  return '<code>' + V.esc(s) + '</code>';
};
V.texd = s => V.tex(s, true);

/* ---------- number formatting ---------- */
V.fmt = (x, sig = 4) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (!Number.isFinite(x)) return x > 0 ? '∞' : '−∞';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) {
    let e = Math.floor(Math.log10(a)); let m = x / Math.pow(10, e);
    let ms = (+m.toPrecision(sig)); if (Math.abs(ms) >= 10) { ms /= 10; e++; }
    return ms + '×10' + V.sup(e);
  }
  let s = (+x.toPrecision(sig)).toString();
  return s.replace('-', '−');
};
V.sup = e => String(e).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c)).join('');
/* LaTeX formatted number */
V.ft = (x, sig = 4) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '\\text{—}';
  if (!Number.isFinite(x)) return '\\infty';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) {
    let e = Math.floor(Math.log10(a)); let m = +(x / Math.pow(10, e)).toPrecision(sig);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return m + '\\times10^{' + e + '}';
  }
  return (+x.toPrecision(sig)).toString();
};
/* clickable value span (inserts into calculator) */
V.val = (x, sig = 5) => `<span class="val" data-v="${x}" title="اضغط لإرسالها إلى الآلة الحاسبة">${V.fmt(x, sig)}</span>`;

/* ---------- complex numbers ---------- */
const C = V.C = {
  c: (re, im = 0) => ({ re, im }),
  add: (a, b) => ({ re: a.re + b.re, im: a.im + b.im }),
  mul: (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }),
  div: (a, b) => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; },
  abs: a => Math.hypot(a.re, a.im),
  arg: a => Math.atan2(a.im, a.re),
};

/* ---------- vibration formulas (from L05–L08) ---------- */
V.sdof = (m, c, k) => {
  const wn = Math.sqrt(k / m), cc = 2 * Math.sqrt(k * m), z = c / cc;
  const wd = z < 1 ? wn * Math.sqrt(1 - z * z) : NaN;
  return { wn, cc, z, wd, fn: wn / 2 / Math.PI, Tn: 2 * Math.PI / wn };
};
V.MF = (r, z) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2);
V.phase = (r, z) => Math.atan2(2 * z * r, 1 - r * r);                 // 0..π
V.Td = (r, z) => Math.sqrt((1 + (2 * z * r) ** 2) / ((1 - r * r) ** 2 + (2 * z * r) ** 2)); // X/Y = FT/F0
V.phiBase = (r, z) => Math.atan2(2 * z * r ** 3, 1 + (4 * z * z - 1) * r * r);
V.FTkY = (r, z) => r * r * V.Td(r, z);
V.ZY = (r, z) => r * r * V.MF(r, z);                                       // Z/Y = mX/(m0 e)

/* free response (x, v) for all damping cases — L05 s9, s24, s26, s27 */
V.freeXV = (wn, z, x0, v0, t) => {
  if (z < 1e-12) { const c = Math.cos(wn * t), s = Math.sin(wn * t); return [x0 * c + v0 / wn * s, -x0 * wn * s + v0 * c]; }
  if (Math.abs(z - 1) < 1e-9) { const B = v0 + wn * x0, e = Math.exp(-wn * t); return [(x0 + B * t) * e, (B - wn * (x0 + B * t)) * e]; }
  if (z < 1) {
    const s = z * wn, wd = wn * Math.sqrt(1 - z * z), B = (v0 + s * x0) / wd, e = Math.exp(-s * t), c = Math.cos(wd * t), sn = Math.sin(wd * t);
    return [e * (x0 * c + B * sn), e * ((-s * x0 + B * wd) * c + (-s * B - x0 * wd) * sn)];
  }
  const q = Math.sqrt(z * z - 1), s1 = (-z + q) * wn, s2 = (-z - q) * wn, a1 = (v0 - s2 * x0) / (s1 - s2), a2 = x0 - a1;
  return [a1 * Math.exp(s1 * t) + a2 * Math.exp(s2 * t), a1 * s1 * Math.exp(s1 * t) + a2 * s2 * Math.exp(s2 * t)];
};

/*
 * General 1-DOF response:  m x'' + c x' + k x = Re{ P e^{jωt} }  (+ base terms)
 * opts: {m,c,k,x0,v0, w, P:{re,im} (complex force phasor) , base:{Y} (y = Y sin ωt), T, N}
 * Returns arrays t, x, v, a, F (applied force), y (base), xp (steady state)
 */
V.respond = (o) => {
  const { m, c, k } = o; const x0 = o.x0 || 0, v0 = o.v0 || 0, w = o.w || 0;
  const N = o.N || 1200, T = o.T;
  const sd = V.sdof(m, c, k);
  let P = o.P ? { ...o.P } : C.c(0, 0);
  if (o.base) { P = C.add(P, C.c(c * w * o.base.Y, -k * o.base.Y)); } // k y + c y'  with y = Y sin ωt
  const Z = C.c(k - m * w * w, c * w);
  const forced = C.abs(P) > 0;
  const reson = forced && C.abs(Z) < 1e-9 * k; // undamped resonance
  let Xc = C.c(0, 0), B = C.c(0, 0);
  if (forced && !reson) Xc = C.div(P, Z);
  if (reson) B = C.div(P, C.c(0, 2 * m * w));
  const xp = t => {
    if (!forced) return [0, 0];
    if (reson) { const e = C.mul(B, C.c(Math.cos(w * t), Math.sin(w * t))); // Re{B t e^{jwt}}
      const de = C.mul(B, C.c(Math.cos(w * t) - w * t * Math.sin(w * t), Math.sin(w * t) + w * t * Math.cos(w * t)));
      return [t * e.re, de.re]; }
    const e = C.mul(Xc, C.c(Math.cos(w * t), Math.sin(w * t)));
    return [e.re, -w * e.im];
  };
  const [xp0, vp0] = xp(0);
  const t = new Float64Array(N + 1), x = new Float64Array(N + 1), v = new Float64Array(N + 1), a = new Float64Array(N + 1),
    F = new Float64Array(N + 1), y = new Float64Array(N + 1), xs = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const ti = T * i / N; t[i] = ti;
    const [xh, vh] = V.freeXV(sd.wn, sd.z, x0 - xp0, v0 - vp0, ti);
    const [xpi, vpi] = xp(ti);
    x[i] = xh + xpi; v[i] = vh + vpi; xs[i] = xpi;
    const f = o.P ? o.P.re * Math.cos(w * ti) - o.P.im * Math.sin(w * ti) : 0;
    F[i] = f;
    let yi = 0, ydi = 0; if (o.base) { yi = o.base.Y * Math.sin(w * ti); ydi = o.base.Y * w * Math.cos(w * ti); }
    y[i] = yi;
    a[i] = (f - c * (v[i] - ydi) - k * (x[i] - yi)) / m;
  }
  return { t, x, v, a, F, y, xs, sd, X: forced && !reson ? C.abs(Xc) : NaN, Xc, reson };
};

/* RK4 for small MDOF systems: M diag (array), C, K matrices, f(t)->array */
V.rk4 = (Mv, Cm, Km, f, x0, v0, T, N) => {
  const n = Mv.length, h = T / N;
  const acc = (t, x, v) => { const F = f(t); const a = new Array(n); for (let i = 0; i < n; i++) { let s = F[i]; for (let j = 0; j < n; j++) s -= Cm[i][j] * v[j] + Km[i][j] * x[j]; a[i] = s / Mv[i]; } return a; };
  const out = { t: [], x: [], v: [], a: [] };
  let x = x0.slice(), v = v0.slice();
  const sub = Math.max(1, Math.ceil(h / (o_minPeriod(Mv, Km) / 40)));
  const hh = h / sub;
  for (let i = 0; i <= N; i++) {
    const t = i * h;
    out.t.push(t); out.x.push(x.slice()); out.v.push(v.slice()); out.a.push(acc(t, x, v));
    for (let s = 0; s < sub; s++) {
      const tt = t + s * hh;
      const k1x = v, k1v = acc(tt, x, v);
      const x2 = x.map((xi, j) => xi + hh / 2 * k1x[j]), v2 = v.map((vi, j) => vi + hh / 2 * k1v[j]);
      const k2x = v2, k2v = acc(tt + hh / 2, x2, v2);
      const x3 = x.map((xi, j) => xi + hh / 2 * k2x[j]), v3 = v.map((vi, j) => vi + hh / 2 * k2v[j]);
      const k3x = v3, k3v = acc(tt + hh / 2, x3, v3);
      const x4 = x.map((xi, j) => xi + hh * k3x[j]), v4 = v.map((vi, j) => vi + hh * k3v[j]);
      const k4x = v4, k4v = acc(tt + hh, x4, v4);
      x = x.map((xi, j) => xi + hh / 6 * (k1x[j] + 2 * k2x[j] + 2 * k3x[j] + k4x[j]));
      v = v.map((vi, j) => vi + hh / 6 * (k1v[j] + 2 * k2v[j] + 2 * k3v[j] + k4v[j]));
    }
  }
  return out;
};
function o_minPeriod(Mv, Km) { let mx = 0; for (let i = 0; i < Mv.length; i++) mx = Math.max(mx, Math.abs(Km[i][i]) / Mv[i]); return mx > 0 ? 2 * Math.PI / Math.sqrt(mx * 2) : 1; }

/* Jacobi eigenvalues of symmetric matrix */
V.eigSym = (A) => {
  const n = A.length; const a = A.map(r => r.slice()); const Vv = a.map((r, i) => r.map((_, j) => i === j ? 1 : 0));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
      for (let r = 0; r < n; r++) { const arp = a[r][p], arq = a[r][q]; a[r][p] = cs * arp - sn * arq; a[r][q] = sn * arp + cs * arq; }
      for (let r = 0; r < n; r++) { const apr = a[p][r], aqr = a[q][r]; a[p][r] = cs * apr - sn * aqr; a[q][r] = sn * apr + cs * aqr; }
      for (let r = 0; r < n; r++) { const vrp = Vv[r][p], vrq = Vv[r][q]; Vv[r][p] = cs * vrp - sn * vrq; Vv[r][q] = sn * vrp + cs * vrq; }
    }
  }
  const vals = a.map((r, i) => r[i]); const idx = vals.map((_, i) => i).sort((i, j) => vals[i] - vals[j]);
  return { vals: idx.map(i => vals[i]), vecs: idx.map(i => Vv.map(r => r[i])) };
};

V.linspace = (a, b, n) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = a + (b - a) * i / (n - 1); return o; };
V.maxAbs = arr => { let m = 0; for (const v of arr) if (Number.isFinite(v)) m = Math.max(m, Math.abs(v)); return m; };
V.deg = r => r * 180 / Math.PI;
V.g = 9.81;
/* choose a sensible simulation duration */
V.autoT = (wn, z, w) => {
  let T = 6 * 2 * Math.PI / wn;
  if (z > 0) T = Math.min(Math.max(T, 4 / (z * wn)), 40 * 2 * Math.PI / wn);
  if (w) T = Math.max(T, 6 * 2 * Math.PI / w);
  return Math.min(T, 60);
};

/* ---------- toast ---------- */
V.toast = (msg) => {
  let t = V.$('#toast'); if (!t) { t = V.h('<div id="toast" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;background:#0f2a55;border:1px solid #22d3ee;padding:8px 14px;border-radius:10px;font-size:14px;transition:opacity .3s"></div>'); document.body.appendChild(t); }
  t.textContent = msg; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => t.style.opacity = 0, 1800);
};

/* ---------- Slide viewer ---------- */
V.SLIDES = { L01: 16, L02: 39, L03: 22, L04: 11, L05: 49, L06: 54, L07: 32, L08: 20 };
V.LECT = { L01: 'المحاضرة 01 – مقدمة', L02: 'المحاضرة 02 – النمذجة', L03: 'المحاضرة 03 – معادلة الحركة 1', L04: 'المحاضرة 04 – معادلة الحركة 2', L05: 'المحاضرة 05 – الاهتزاز الحر', L06: 'المحاضرة 06 – الاهتزاز القسري', L07: 'المحاضرة 07 – إثارة القاعدة وعدم الاتزان', L08: 'المحاضرة 08 – الإثارة الدورية' };
/* recorded lectures (SharePoint). Per-lecture links go in L01..L08; until then the shared folder is used */
V.VID = { folder: 'https://kauksa-my.sharepoint.com/shared?id=%2Fpersonal%2F00018338%5Fkau%5Fedu%5Fsa%2FDocuments%2FShared%2FShared%5Fwith%5FStudents%2FMENG470%2FRecorded%20Lectures&listurl=%2Fpersonal%2F00018338%5Fkau%5Fedu%5Fsa%2FDocuments&viewid=d8328522%2Dec75%2D4a91%2D8029%2Dc94946d1589d&ga=1',
  L01: '', L02: '', L03: '', L04: '', L05: '', L06: '', L07: '', L08: '' };
V.vidBtn = (L) => `<a class="btn sm vid" href="${V.esc(V.VID[L] || V.VID.folder)}" target="_blank" rel="noopener" title="${V.VID[L] ? 'تسجيل شرح الدكتور لهذه المحاضرة' : 'مجلد المحاضرات المسجّلة'}">▶ شرح الدكتور</a>`;
let slideCur = { L: 'L01', n: 1 };
V.openSlide = (L, n) => {
  slideCur = { L, n: Math.max(1, Math.min(V.SLIDES[L], n)) };
  const m = V.$('#slideModal'); m.hidden = false;
  V.$('#slideImg').src = `slides/${L}-${slideCur.n}.jpg`;
  V.$('#slideTitle').textContent = `${V.LECT[L]} – الشريحة ${slideCur.n}`;
};
V.srcLine = (s) => { // s = {L, a, b}
  const rng = s.b && s.b !== s.a ? `الشرائح ${s.a}–${s.b}` : `الشريحة ${s.a}`;
  return `<span class="src">المصدر: <b>${V.LECT[s.L].split(' – ')[0]} – ${rng}</b>
  <button class="btn sm ghost" data-slide="${s.L}:${s.a}">عرض الشريحة الأصلية</button></span>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-slide]'); if (b) { const [L, n] = b.dataset.slide.split(':'); V.openSlide(L, +n); }
  const v = e.target.closest('.val'); if (v) { V.calcInsert(v.dataset.v); }
});
V.initSlides = () => {
  const m = V.$('#slideModal');
  V.$('#slideClose').onclick = () => m.hidden = true;
  m.addEventListener('click', e => { if (e.target === m) m.hidden = true; });
  V.$('#slidePrev').onclick = () => V.openSlide(slideCur.L, slideCur.n - 1);
  V.$('#slideNext').onclick = () => V.openSlide(slideCur.L, slideCur.n + 1);
  document.addEventListener('keydown', e => { if (m.hidden) return; if (e.key === 'Escape') m.hidden = true; if (e.key === 'ArrowLeft') V.openSlide(slideCur.L, slideCur.n - 1); if (e.key === 'ArrowRight') V.openSlide(slideCur.L, slideCur.n + 1); });
};

/* ---------- Calculator (safe expression parser) ---------- */
V.calcInsert = (v) => {
  V.openCalc(); const inp = V.$('#calcIn'); const s = String(+(+v).toPrecision(10));
  const p = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, p) + s + inp.value.slice(inp.selectionEnd ?? p);
  inp.focus(); V.calcPreview(); V.toast('أُرسلت القيمة إلى الآلة الحاسبة: ' + s);
};
V.openCalc = () => { V.$('#calc').hidden = false; };

/* canvas text direction: Arabic-first strings render RTL, everything else LTR */
(() => { const P = CanvasRenderingContext2D.prototype, f = P.fillText, m = P.measureText, AR = /^[^A-Za-z؀-ۿ]*[؀-ۿ]/;
  P.fillText = function (t, x, y, w) { this.direction = AR.test(String(t)) ? 'rtl' : 'ltr'; return w === undefined ? f.call(this, t, x, y) : f.call(this, t, x, y, w); };
  P.measureText = function (t) { this.direction = AR.test(String(t)) ? 'rtl' : 'ltr'; return m.call(this, t); }; })();
