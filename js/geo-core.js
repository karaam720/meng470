/* geo-core.js — pure geometry generators (arrays only) for smooth vehicle bodies */
'use strict';
(function (root) {
  const G = {};
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
  /* smooth resampling of station list (Catmull-Rom on every numeric field) */
  G.resample = (st, n) => {
    const keys = Object.keys(st[0]), out = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * (st.length - 1), k = Math.min(st.length - 2, Math.floor(u)), t = u - k; const o = {};
      keys.forEach(key => { const g = j => st[Math.max(0, Math.min(st.length - 1, j))][key] ?? st[0][key]; o[key] = cr(g(k - 1), g(k), g(k + 1), g(k + 2), t); }); out.push(o); }
    return out;
  };
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  /* loft along x through superellipse cross-sections. station: {x, yb, yt, w, tw (top width factor), n (squareness), zc (z offset)} */
  G.loft = (stations, o = {}) => {
    const S = o.seg || 48, st = G.resample(stations.map(s => ({ tw: 1, bw: 1, n: 2.6, zc: 0, ...s })), o.samples || 64);
    const pos = [], idx = [];
    st.forEach(s => { const yc = (s.yb + s.yt) / 2, ry = Math.max(1e-4, (s.yt - s.yb) / 2), e = 2 / Math.max(1.2, s.n);
      for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a); const yn = sp(sa, e); const taper = yn > 0 ? 1 - (1 - s.tw) * yn * yn : 1 - (1 - s.bw) * Math.pow(-yn, 3);
        pos.push(s.x, yc + ry * yn, s.zc + Math.max(1e-4, s.w) * sp(ca, e) * taper); } });
    const R = st.length;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c = (i + 1) * S + j, d = (i + 1) * S + (j + 1) % S; idx.push(a, c, b, b, c, d); }
    // caps
    [0, R - 1].forEach((ri, k) => { const s = st[ri]; const ci = pos.length / 3; pos.push(s.x, (s.yb + s.yt) / 2, s.zc); for (let j = 0; j < S; j++) { const a = ri * S + j, b = ri * S + (j + 1) % S; k ? idx.push(ci, a, b) : idx.push(ci, b, a); } });
    return { pos, idx };
  };
  /* tapered, swept wing / tail surface with symmetric NACA 00xx section. Span along +z*side (or +y if vertical) */
  G.wing = (o) => {
    const N = o.chordPts || 24, M = o.spanPts || 12, th = o.thick || 0.12, side = o.side || 1, pos = [], idx = [];
    const xs = Array.from({ length: N }, (_, i) => 0.5 * (1 - Math.cos(Math.PI * i / (N - 1))));
    const yt = x => 5 * th * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const ring = []; for (let i = N - 1; i >= 0; i--) ring.push([xs[i], yt(xs[i])]); for (let i = 1; i < N - 1; i++) ring.push([xs[i], -yt(xs[i])]);
    const P = ring.length;
    for (let m = 0; m < M; m++) { const s = m / (M - 1), c = o.root + (o.tip - o.root) * s, span = s * o.span, le = o.x0 - o.sweep * span, h = o.y0 + o.dihedral * span;
      ring.forEach(([xc, yc]) => { const X = le - xc * c, Y = yc * c; if (o.vertical) pos.push(X, h + span, o.z0 + Y); else pos.push(X, h + Y, (o.z0 || 0) + side * span); }); }
    for (let m = 0; m < M - 1; m++) for (let j = 0; j < P; j++) { const a = m * P + j, b = m * P + (j + 1) % P, c = (m + 1) * P + j, d = (m + 1) * P + (j + 1) % P; side > 0 || o.vertical ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
    [0, M - 1].forEach((mi, k) => { const base = mi * P; const ci = pos.length / 3; let cx = 0, cy = 0, cz = 0; for (let j = 0; j < P; j++) { cx += pos[(base + j) * 3]; cy += pos[(base + j) * 3 + 1]; cz += pos[(base + j) * 3 + 2]; } pos.push(cx / P, cy / P, cz / P);
      for (let j = 0; j < P; j++) { const a = base + j, b = base + (j + 1) % P; ((k === 1) === (side > 0 || !!o.vertical)) ? idx.push(ci, a, b) : idx.push(ci, b, a); } });
    return { pos, idx };
  };
  /* tire: lathe of rounded-rectangle section, axis along z */
  G.tire = (R, r, w, seg = 64) => { // R outer radius, r section height, w width; axis along z
    const P = 28, Rm = R - r / 2, pos = [], idx = [];
    for (let s = 0; s < seg; s++) { const th = s / seg * Math.PI * 2;
      for (let j = 0; j < P; j++) { const a = j / P * Math.PI * 2, ca = Math.cos(a); let rr = Rm + r / 2 * sp(ca, 0.35); const zz = w / 2 * sp(Math.sin(a), 0.35);
        if (ca > 0.8 && Math.abs(Math.sin(a)) < 0.5 && Math.sin(th * 40 + (zz > 0 ? 0.6 : 0)) > 0.5) rr -= 0.012 * R; // tread blocks
        pos.push(rr * Math.cos(th), rr * Math.sin(th), zz); } }
    for (let s = 0; s < seg; s++) for (let j = 0; j < P; j++) { const a = s * P + j, b = s * P + (j + 1) % P, c = ((s + 1) % seg) * P + j, d = ((s + 1) % seg) * P + (j + 1) % P; idx.push(a, b, c, b, d, c); }
    return { pos, idx };
  };
  root.GEO = G;
  if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
