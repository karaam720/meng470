/* builder.js — Build Your Own System: CAD-style workspace, analysis, FBD, simulation */
'use strict';
(() => {
const R = String.raw;
const LIB = [
  ['القصور الذاتي', [['mass', 'كتلة'], ['rotor', 'دوّار (على كتلة)']]],
  ['المرونة والتخميد', [['spring', 'نابض'], ['damper', 'مخمّد'], ['beam', 'عارضة / دعامة مرنة']]],
  ['الدعامات', [['fixed', 'دعامة ثابتة'], ['base', 'قاعدة متحركة']]],
  ['الإثارات', [['force', 'قوة توافقية'], ['unb', 'عدم اتزان دوّار']]],
  ['الوصلات', [['link', 'وصلة صلبة'], ['node', 'عقدة توصيل (بدون كتلة)']]],
];
const NAME = Object.fromEntries(LIB.flatMap(c => c[1]));
const LINK = new Set(['spring', 'damper', 'beam', 'link']), BODY = new Set(['mass', 'fixed', 'base', 'node']), ATT = new Set(['force', 'unb', 'rotor']);
const DEF = { mass: { m: 10, x0: 10, v0: 0 }, spring: { k: 4000 }, damper: { c: 40 }, beam: { bt: 'cant', E: 200, I: 2, L: 1 }, base: { Y: 5, w: 15 }, force: { F0: 100, w: 15, ft: 'cos' }, unb: { m0: 0.5, e: 0.1, rpm: 150 }, rotor: { mr: 5, m0: 0.2, e: 0.1, rpm: 150 }, fixed: {}, link: {}, node: {} };
const PROPS = {
  mass: [['m', 'الكتلة', 'kg', 0.1, 500], ['x0', 'الإزاحة الابتدائية x₀', 'mm', -100, 100], ['v0', 'السرعة الابتدائية v₀', 'mm/s', -2000, 2000]],
  spring: [['k', 'الجساءة k', 'N/m', 10, 1e6]], damper: [['c', 'معامل التخميد c', 'N·s/m', 0, 1e4]],
  beam: [['bt', 'نوع التثبيت', '', [['cant', 'كابولي، حمل طرفي (3EI/L³)'], ['ff', 'مثبت الطرفين، حمل بالمنتصف (192EI/L³)']]], ['E', 'معامل يونغ E', 'GPa', 1, 400], ['I', 'عزم المساحة I', '×10⁻⁸ m⁴', 0.01, 1e4], ['L', 'الطول L', 'm', 0.1, 10]],
  base: [['Y', 'سعة القاعدة Y (y = Y sin ωt)', 'mm', 0.1, 100], ['w', 'تردد القاعدة ω', 'rad/s', 0.1, 500]],
  force: [['F0', 'سعة القوة F₀', 'N', 0, 1e5], ['w', 'تردد الإثارة ω', 'rad/s', 0.1, 1000], ['ft', 'نوع الإثارة', '', [['cos', 'F₀ cos ωt'], ['sin', 'F₀ sin ωt']]]],
  unb: [['m0', 'الكتلة غير المتزنة m₀', 'kg', 0.001, 50], ['e', 'اللامركزية ε', 'm', 0.001, 1], ['rpm', 'سرعة الدوران', 'rpm', 1, 20000]],
  rotor: [['mr', 'كتلة الدوّار (تُضاف للكتلة)', 'kg', 0, 500], ['m0', 'الكتلة غير المتزنة m₀', 'kg', 0, 50], ['e', 'اللامركزية ε', 'm', 0, 1], ['rpm', 'سرعة الدوران', 'rpm', 1, 20000]],
  fixed: [], link: [], node: [],
};
const SZ = { mass: [100, 46], fixed: [170, 14], base: [170, 16], node: [14, 14] };
const SYM = {
  mass: '<rect x="6" y="9" width="28" height="18" rx="3" fill="#2f8cff"/>', rotor: '<circle cx="20" cy="18" r="11" fill="none" stroke="#cfdcf2" stroke-width="2"/><circle cx="26" cy="12" r="3.5" fill="#fbbf24"/>',
  spring: '<path d="M4 18h5l3-7 5 14 5-14 5 14 3-7h6" fill="none" stroke="#22d3ee" stroke-width="2"/>', damper: '<path d="M4 18h12M16 10v16M14 10h14M14 26h14M22 18h14" fill="none" stroke="#fbbf24" stroke-width="2"/>',
  beam: '<rect x="2" y="6" width="5" height="24" fill="#7f93b5"/><path d="M7 15 Q22 17 36 22" fill="none" stroke="#f2c14e" stroke-width="4"/>', fixed: '<path d="M4 14h32" stroke="#7f93b5" stroke-width="2.5"/><path d="M8 14l-4 6M14 14l-4 6M20 14l-4 6M26 14l-4 6M32 14l-4 6M38 14l-4 6" stroke="#7f93b5"/>',
  base: '<rect x="4" y="14" width="32" height="7" fill="#34d399"/><path d="M6 30 q4-6 8 0 t8 0 t8 0" fill="none" stroke="#34d399" stroke-width="1.5"/>', force: '<path d="M20 32V8" stroke="#fbbf24" stroke-width="2.5"/><path d="M14 13l6-7 6 7" fill="#fbbf24"/>',
  unb: '<circle cx="20" cy="18" r="10" fill="none" stroke="#f87171" stroke-width="2"/><path d="M20 18l7-7" stroke="#f87171" stroke-width="2"/><circle cx="27" cy="11" r="3.5" fill="#f87171"/>', link: '<path d="M6 18h28" stroke="#9db0cf" stroke-width="5" stroke-linecap="round"/>', node: '<circle cx="20" cy="18" r="6" fill="#0a1a33" stroke="#22d3ee" stroke-width="2.5"/>',
};
let S = null; // state

V.renderBuild = (app) => {
  app.innerHTML = `<div class="bw"><div class="lib" id="lib">${LIB.map(([cat, items]) => `<h4>${cat}</h4>` + items.map(([t, n]) => `<div class="it" data-t="${t}"><svg viewBox="0 0 40 36" width="40" height="36">${SYM[t]}</svg><span>${n}</span></div>`).join('')).join('')}</div>
    <div><div class="wsbar"><select id="pre" aria-label="تحميل نظام جاهز"><option value="">تحميل نظام جاهز…</option><option value="free">درجة حرية واحدة، حر مخمّد</option><option value="forced">مخمّد + قوة توافقية</option><option value="baseex">إثارة قاعدة (ربع سيارة)</option><option value="unb">عدم اتزان دوّار (محرك)</option><option value="series">نابضان على التوالي (مع عقدة)</option><option value="beam">كتلة على عارضة كابولية</option><option value="twodof">سلسلة بدرجتي حرية</option></select>
      <button class="btn sm" id="del">حذف المحدد</button><button class="btn sm ghost" id="clr">مسح الكل</button><span class="sp"></span><button class="btn sm" id="playb" hidden>❚❚ إيقاف</button><button class="btn pri" id="run">▶ تشغيل المحاكاة</button></div>
      <div class="ws" id="ws"><svg id="wsv"></svg><div class="wsempty" id="wsempty">اسحب المكونات من المكتبة إلى مساحة العمل.<br>ضع نابضًا أو مخمّدًا بين جسمين وسيتصل تلقائيًا.</div></div>
      <p class="src" style="margin-top:6px">الحركة على المحور الرأسي. اسحب الأجسام لتحريكها، واسحب الطرف الأحمر إلى جسم لتوصيله، واضغط Delete لحذف المحدد.</p></div>
    <div class="props"><div class="panel" id="propP"><h3>الخصائص</h3><p class="src">اختر مكوّنًا لتعديل قيمه.</p></div><div id="resP"></div></div></div>
    <div class="chwrap" style="grid-template-columns:1fr;padding-top:0"><div id="explP"></div></div>`;
  S = { els: [], sel: null, id: 1, run: false, res: null, t: 0, playing: true, raf: 0 };
  wire(); preset('forced');
};
V.leaveBuild = () => { if (S) { cancelAnimationFrame(S.raf); S = null; } };

/* ---------- model helpers ---------- */
const byId = id => S.els.find(e => e.id === id);
function add(t, x, y, extra = {}) { const e = { id: S.id++, t, x, y, p: { ...DEF[t] }, ...extra }; S.els.push(e); return e; }
function bodyAt(x, y, pad = 16, filter = () => true) { let best = null, bd = 1e9; for (const e of S.els) { if (!BODY.has(e.t) || !filter(e)) continue; const [w, h] = SZ[e.t]; if (Math.abs(x - e.x) <= w / 2 + pad && Math.abs(y - e.y) <= h / 2 + pad) { const d = Math.hypot(x - e.x, y - e.y); if (d < bd) { bd = d; best = e; } } } return best; }
function endPt(l, which) {
  const a = l[which], o = l[which === 'a' ? 'b' : 'a']; if (!a.body) return [a.x, a.y]; const b = byId(a.body); if (!b) return [a.x, a.y];
  const [w, h] = SZ[b.t]; const oy = o.body && byId(o.body) ? byId(o.body).y + (S.off[o.body] || 0) : o.y; const by = b.y + (S.off[b.id] || 0);
  return [b.x + Math.max(-w / 2 + 8, Math.min(w / 2 - 8, a.dx)), b.t === 'node' ? by : (oy < by ? by - h / 2 : by + h / 2)];
}
function autoConnect(l, x, y) {
  const near = (dir) => { let best = null, bd = 1e9; for (const e of S.els) { if (!BODY.has(e.t)) continue; const dy = (e.y - y) * dir; if (dy <= 0) continue; const w = SZ[e.t][0]; if (Math.abs(e.x - x) > w / 2 + 70) continue; if (dy < bd) { bd = dy; best = e; } } return best; };
  const up = near(-1), dn = near(1);
  l.a = up ? { body: up.id, dx: x - up.x } : { x, y: y - 45 }; l.b = dn ? { body: dn.id, dx: x - dn.x } : { x, y: y + 45 };
}

/* ---------- rendering ---------- */
function zig(x1, y1, x2, y2, n = 6, w = 9) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, lead = Math.min(10, L * .15), seg = (L - 2 * lead) / (n * 2);
  let d = `M${x1} ${y1}L${x1 + ux * lead} ${y1 + uy * lead}`; for (let i = 0; i < n * 2; i++) { const s = lead + seg * (i + .5), g = i % 2 ? -1 : 1; d += `L${x1 + ux * s + px * w * g} ${y1 + uy * s + py * w * g}`; } return d + `L${x2 - ux * lead} ${y2 - uy * lead}L${x2} ${y2}`; }
function dash(x1, y1, x2, y2) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, w = 9, a = L * .3, b = L * .62, c = L * .5;
  const P = (s, o) => `${x1 + ux * s + px * o} ${y1 + uy * s + py * o}`; return `M${x1} ${y1}L${P(a, 0)}M${P(b, w)}L${P(a, w)}L${P(a, -w)}L${P(b, -w)}M${P(c, w - 3)}L${P(c, -w + 3)}M${P(c, 0)}L${x2} ${y2}`; }
function render() {
  if (!S) return; const svg = V.$('#wsv'); const W = svg.clientWidth, H = svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  S.off = S.off || {}; V.$('#wsempty').style.display = S.els.length ? 'none' : '';
  let out = '<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d9bff"/><stop offset="1" stop-color="#1a4f9a"/></linearGradient></defs>';
  const lab = (x, y, s, c = '#9db0cf', a = 'start') => `<text x="${x}" y="${y}" fill="${c}" font-size="12" font-family="IBM Plex Mono,monospace" text-anchor="${a}">${V.esc(s)}</text>`;
  // links first
  S.els.filter(e => LINK.has(e.t)).forEach(l => {
    const [x1, y1] = endPt(l, 'a'), [x2, y2] = endPt(l, 'b'); const sel = S.sel === l.id; const col = l.t === 'spring' ? '#22d3ee' : l.t === 'damper' ? '#fbbf24' : l.t === 'beam' ? '#f2c14e' : '#9db0cf';
    const d = l.t === 'spring' ? zig(x1, y1, x2, y2) : l.t === 'damper' ? dash(x1, y1, x2, y2) : l.t === 'beam' ? zig(x1, y1, x2, y2, 3, 5) : `M${x1} ${y1}L${x2} ${y2}`;
    out += `<g class="el ${sel ? 'sel' : ''}" data-id="${l.id}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="transparent" stroke-width="22"/><path d="${d}" fill="none" stroke="${sel ? '#fff' : col}" stroke-width="${l.t === 'link' ? 6 : l.t === 'beam' ? 4 : 2.2}" stroke-linecap="round"/>`;
    const sp_ = l.t === 'spring' || l.t === 'beam', mx = (x1 + x2) / 2 + (sp_ ? -16 : 16), my = (y1 + y2) / 2 + 4; out += lab(mx, my, l.t === 'spring' ? `k=${V.fmt(l.p.k, 3)}` : l.t === 'damper' ? `c=${V.fmt(l.p.c, 3)}` : l.t === 'beam' ? `k=${V.fmt(beamK(l.p), 3)}` : '', col, sp_ ? 'end' : 'start');
    ['a', 'b'].forEach(w => { const [px, py] = w === 'a' ? [x1, y1] : [x2, y2]; out += `<circle class="port ${l[w].body ? '' : 'free'}" data-id="${l.id}" data-end="${w}" cx="${px}" cy="${py}" r="${l[w].body ? 4.5 : 7}"/>`; }); out += '</g>';
  });
  S.els.filter(e => BODY.has(e.t)).forEach(b => {
    const y = b.y + (S.off[b.id] || 0), [w, h] = SZ[b.t], sel = S.sel === b.id; out += `<g class="el ${sel ? 'sel' : ''}" data-id="${b.id}">`;
    if (b.t === 'mass') { const i = S.els.filter(e => e.t === 'mass').indexOf(b) + 1; out += `<rect x="${b.x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="7" fill="url(#mg)" stroke="#9fd0ff"/>` + lab(b.x, y + 4, `m${i} · ${V.fmt(b.p.m + rotorMass(b), 3)} kg`, '#fff', 'middle'); }
    else if (b.t === 'fixed') { out += `<line x1="${b.x - w / 2}" y1="${y}" x2="${b.x + w / 2}" y2="${y}" stroke="#7f93b5" stroke-width="3"/>`; for (let i = 0; i <= w; i += 10) out += `<line x1="${b.x - w / 2 + i}" y1="${y}" x2="${b.x - w / 2 + i - 7}" y2="${y + 9}" stroke="#7f93b5"/>`; }
    else if (b.t === 'base') { out += `<rect x="${b.x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="#1f6b52" stroke="#34d399"/>` + lab(b.x + w / 2 + 6, y + 4, 'y(t)', '#34d399'); }
    else if (b.t === 'node') out += `<circle cx="${b.x}" cy="${y}" r="7" fill="#0a1a33" stroke="#22d3ee" stroke-width="2.5"/>`;
    out += `<rect class="hl" x="${b.x - w / 2 - 5}" y="${y - h / 2 - 5}" width="${w + 10}" height="${h + 10}" rx="8"/></g>`;
  });
  S.els.filter(e => ATT.has(e.t)).forEach(a => {
    const m = byId(a.on); if (!m) return; const y = m.y + (S.off[m.id] || 0), sel = S.sel === a.id; const sib = S.els.filter(e => e.on === a.on); const k = sib.indexOf(a); const x = m.x - 30 + k * 30;
    out += `<g class="el ${sel ? 'sel' : ''}" data-id="${a.id}">`;
    if (a.t === 'force') { const top = y - 23; out += `<line x1="${x}" y1="${top}" x2="${x}" y2="${top - 42}" stroke="#fbbf24" stroke-width="3"/><path d="M${x - 6} ${top - 36}L${x} ${top - 46}L${x + 6} ${top - 36}z" fill="#fbbf24"/>` + lab(x + 8, top - 34, a.p.ft === 'sin' ? 'F₀ sin ωt' : 'F₀ cos ωt', '#fbbf24'); }
    else { const ang = (S.run ? S.t : 0) * a.p.rpm * Math.PI / 30, cx = x, cy = y - 46, r = a.t === 'rotor' ? 13 : 10; out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${a.t === 'rotor' ? '#1d3357' : 'none'}" stroke="${a.t === 'rotor' ? '#cfdcf2' : '#f87171'}" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(ang)}" y2="${cy - r * Math.sin(ang)}" stroke="#f87171" stroke-width="2"/><circle cx="${cx + r * Math.cos(ang)}" cy="${cy - r * Math.sin(ang)}" r="4" fill="#f87171"/><line x1="${cx}" y1="${cy + r}" x2="${cx}" y2="${y - 23}" stroke="#7f93b5" stroke-dasharray="3 3"/>` + lab(cx + r + 4, cy - 6, a.t === 'rotor' ? 'rotor' : 'm₀ε', '#f87171'); }
    out += `<rect class="hl" x="${x - 18}" y="${y - 92}" width="36" height="70" rx="6"/></g>`;
  });
  if (S.run && S.res && S.res.ok) out += lab(10, 18, `t = ${S.t.toFixed(2)} s · الحركة مكبّرة للوضوح`, '#9db0cf');
  svg.innerHTML = out;
}
const rotorMass = m => S.els.filter(e => e.t === 'rotor' && e.on === m.id).reduce((s, e) => s + (+e.p.mr || 0), 0);

/* ---------- interaction ---------- */
function svgPt(e) { const r = V.$('#wsv').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
function wire() {
  // library drag
  V.$('#lib').addEventListener('pointerdown', e => {
    const it = e.target.closest('.it'); if (!it) return; e.preventDefault(); const t = it.dataset.t;
    const ghost = V.h(`<div style="position:fixed;z-index:80;pointer-events:none;opacity:.85"><svg viewBox="0 0 40 36" width="60" height="54">${SYM[t]}</svg></div>`); document.body.appendChild(ghost);
    const mv = ev => { ghost.style.left = ev.clientX - 30 + 'px'; ghost.style.top = ev.clientY - 27 + 'px'; }; mv(e);
    const upH = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upH); ghost.remove(); const r = V.$('#ws').getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) { if (Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) < 5) dropAt(t, r.width / 2, r.height / 2); return; }
      dropAt(t, ev.clientX - r.left, ev.clientY - r.top); };
    addEventListener('pointermove', mv); addEventListener('pointerup', upH);
  });
  const svg = V.$('#wsv'); let drag = null;
  svg.addEventListener('pointerdown', e => {
    const port = e.target.closest('.port'), g = e.target.closest('.el'); const [x, y] = svgPt(e);
    if (port) { const l = byId(+port.dataset.id); const end = port.dataset.end; const [px, py] = endPt(l, end); l[end] = { x: px, y: py }; drag = { kind: 'end', l, end }; S.sel = l.id; }
    else if (g) { const el = byId(+g.dataset.id); S.sel = el.id; if (BODY.has(el.t)) drag = { kind: 'body', el, dx: x - el.x, dy: y - el.y }; else if (LINK.has(el.t)) drag = { kind: 'link', el, x, y, a: { ...el.a }, b: { ...el.b } }; }
    else S.sel = null;
    svg.setPointerCapture(e.pointerId); render(); props();
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return; const [x, y] = svgPt(e);
    if (drag.kind === 'body') { drag.el.x = Math.round((x - drag.dx) / 10) * 10; drag.el.y = Math.round((y - drag.dy) / 10) * 10; }
    else if (drag.kind === 'end') { drag.l[drag.end] = { x, y }; }
    else if (drag.kind === 'link') { const dx = x - drag.x, dy = y - drag.y; ['a', 'b'].forEach(w => { if (!drag[w].body) drag.el[w] = { x: drag[w].x + dx, y: drag[w].y + dy }; }); }
    render();
  });
  svg.addEventListener('pointerup', e => {
    if (drag && drag.kind === 'end') { const [x, y] = svgPt(e); const other = drag.l[drag.end === 'a' ? 'b' : 'a'].body; const b = bodyAt(x, y, 18, bb => bb.id !== other); if (b) drag.l[drag.end] = { body: b.id, dx: x - b.x }; }
    if (drag) changed(); drag = null; render();
  });
  document.addEventListener('keydown', onKey);
  V.$('#del').onclick = delSel; V.$('#clr').onclick = () => { S.els = []; S.sel = null; S.res = null; S.run = false; changed(); props(); };
  V.$('#pre').onchange = e => { if (e.target.value) preset(e.target.value); e.target.value = ''; };
  V.$('#run').onclick = () => { S.run = true; analyze(); };
  V.$('#playb').onclick = () => { S.playing = !S.playing; V.$('#playb').textContent = S.playing ? '❚❚ إيقاف' : '▶ تشغيل'; };
  new ResizeObserver(() => render()).observe(V.$('#ws'));
  let last = 0; const loop = ts => { if (!S) return; const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; if (S.run && S.res && S.res.ok && S.playing) { S.t += dt * S.res.speed; if (S.t > S.res.T) S.t = 0; animStep(); } S.raf = requestAnimationFrame(loop); };
  S.raf = requestAnimationFrame(loop);
}
function onKey(e) { if (!S) { document.removeEventListener('keydown', onKey); return; } if ((e.key === 'Delete' || e.key === 'Backspace') && S.sel && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); delSel(); } }
function delSel() { if (!S.sel) return; const id = S.sel; S.els.forEach(l => { if (LINK.has(l.t)) ['a', 'b'].forEach(w => { if (l[w].body === id) { const [x, y] = endPt(l, w); l[w] = { x, y }; } }); }); S.els = S.els.filter(e => e.id !== id && e.on !== id); S.sel = null; changed(); props(); }
function dropAt(t, x, y) {
  let e;
  if (BODY.has(t)) e = add(t, Math.round(x / 10) * 10, Math.round(y / 10) * 10);
  else if (LINK.has(t)) { e = add(t, x, y); autoConnect(e, x, y); }
  else { const m = S.els.filter(q => q.t === 'mass').sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!m) { V.toast('أضف كتلة أولًا، ثم ضع ' + NAME[t] + ' عليها.'); return; } e = add(t, 0, 0, { on: m.id }); }
  S.sel = e.id; changed(); props();
}
function changed() { S.off = {}; render(); if (S.run) analyze(); else { V.$('#resP').innerHTML = ''; V.$('#explP').innerHTML = ''; } }

/* ---------- properties panel ---------- */
function props() {
  const P = V.$('#propP'); const e = S.sel && byId(S.sel);
  if (!e) { P.innerHTML = '<h3>الخصائص</h3><p class="src">اختر مكوّنًا لتعديل قيمه.</p>'; return; }
  const list = PROPS[e.t]; let html = `<h3>${NAME[e.t]} <span class="tag">#${e.id}</span></h3>`;
  if (!list.length) html += `<p class="src">${e.t === 'link' ? 'الوصلة الصلبة تجبر طرفيها على الحركة معًا (تُدمج الكتل).' : e.t === 'node' ? 'نقطة توصيل بدون كتلة لربط النوابض على التوالي.' : e.t === 'fixed' ? 'دعامة ثابتة: الإزاحة دائمًا صفر.' : ''}</p>`;
  list.forEach(([k, lab, u, a, b]) => { if (Array.isArray(a)) html += `<div class="inp"><label>${lab}</label><div class="r"><select data-k="${k}">${a.map(o => `<option value="${o[0]}" ${e.p[k] === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>`;
    else html += `<div class="inp"><label><span>${lab}</span><span class="u">${u}</span></label><div class="r"><input type="number" data-k="${k}" value="${e.p[k]}" step="any"><input type="range" data-k="${k}" min="${a}" max="${b}" step="${(b - a) / 400}" value="${e.p[k]}"></div></div>`; });
  if (e.t === 'beam') html += `<p class="src">k = ${V.fmt(beamK(e.p))} N/m</p>`;
  if (ATT.has(e.t)) html += `<p class="src">Attached to mass #${e.on}. ω = ${V.fmt(e.p.rpm * Math.PI / 30)} rad/s</p>`;
  if (LINK.has(e.t)) html += `<p class="src">Ends: ${['a', 'b'].map(w => e[w].body ? NAME[byId(e[w].body).t] + ' #' + e[w].body : '<span class="bad">not connected</span>').join(' ↔ ')}</p>`;
  P.innerHTML = html + '<button class="btn sm" id="pdel">Delete component</button>';
  V.$('#pdel').onclick = delSel;
  P.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
    const k = inp.dataset.k; const v = inp.tagName === 'SELECT' ? inp.value : parseFloat(inp.value); if (inp.tagName !== 'SELECT' && !Number.isFinite(v)) return; e.p[k] = v;
    P.querySelectorAll(`[data-k="${k}"]`).forEach(o => { if (o !== inp) o.value = v; }); clearTimeout(S.pt); S.pt = setTimeout(() => { changed(); if (e.t === 'beam') { const s = P.querySelector('p.src'); if (s) s.textContent = `k = ${V.fmt(beamK(e.p))} N/m`; } }, 60); }));
}
const beamK = p => (p.bt === 'ff' ? 192 : 3) * p.E * 1e9 * p.I * 1e-8 / p.L ** 3;

/* ---------- presets ---------- */
function preset(n) {
  S.els = []; S.sel = null; S.id = 1; S.res = null; S.run = false; S.t = 0;
  const ws = V.$('#ws'), W = ws.clientWidth || 700, H = ws.clientHeight || 520, cx = Math.round(W / 2 / 10) * 10;
  const sd = (m, g, opts = {}) => { const s = add('spring', 0, 0, { a: { body: m.id, dx: opts.c === false ? 0 : -25 }, b: { body: g.id, dx: opts.c === false ? 0 : -25 } }); s.p.k = opts.k || 4000; if (opts.c !== false) { const d = add('damper', 0, 0, { a: { body: m.id, dx: 25 }, b: { body: g.id, dx: 25 } }); d.p.c = opts.cv || 40; } };
  if (n === 'free' || n === 'forced') { const g = add('fixed', cx, H - 90), m = add('mass', cx, H / 2 - 20); sd(m, g); if (n === 'forced') { const f = add('force', 0, 0, { on: m.id }); f.p.w = 18; m.p.x0 = 0; } }
  if (n === 'baseex') { const b = add('base', cx, H - 90), m = add('mass', cx, H / 2 - 20); m.p.m = 1200; m.p.x0 = 0; sd(m, b, { k: 400e3, cv: 21909 }); b.p.Y = 50; b.p.w = 5.81778; }
  if (n === 'unb') { const g = add('fixed', cx, H - 90), m = add('mass', cx, H / 2 - 10); m.p.m = 100; m.p.x0 = 0; sd(m, g, { k: 9e4, cv: 150 }); const r = add('unb', 0, 0, { on: m.id }); r.p.m0 = 8; r.p.e = 0.09375; r.p.rpm = 286.5; }
  if (n === 'series') { const g = add('fixed', cx, H - 70), nd = add('node', cx, H / 2 + 40), m = add('mass', cx, H / 2 - 90); add('spring', 0, 0, { a: { body: nd.id, dx: 0 }, b: { body: g.id, dx: 0 } }).p.k = 3000; add('spring', 0, 0, { a: { body: m.id, dx: 0 }, b: { body: nd.id, dx: 0 } }).p.k = 6000; }
  if (n === 'beam') { const g = add('fixed', cx, H - 80), m = add('mass', cx, H / 2 - 20); const bm = add('beam', 0, 0, { a: { body: m.id, dx: 0 }, b: { body: g.id, dx: 0 } }); bm.p.I = 50; bm.p.L = 1.5; m.p.m = 20; const f = add('force', 0, 0, { on: m.id }); f.p.w = 40; f.p.F0 = 200; m.p.x0 = 0; }
  if (n === 'twodof') { const g = add('fixed', cx, H - 60), m1 = add('mass', cx, H / 2 + 50), m2 = add('mass', cx, H / 2 - 120); sd(m1, g, { k: 4000, cv: 10 }); sd(m2, m1, { k: 2000, cv: 5 }); m2.p.m = 5; m2.p.x0 = 20; m1.p.x0 = 0; }
  S.run = true; changed(); props();
}

/* ---------- analysis ---------- */
function gauss(A, B) { // solve A X = B (B matrix) real
  const n = A.length, m = B[0].length, M = A.map((r, i) => r.concat(B[i]));
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-14) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < n + m; k++) M[r][k] -= f * M[c][k]; } }
  return M.map((r, i) => r.slice(n).map(v => v / M[i][i]));
}
function csolve(Are, Aim, bre, bim) { // complex linear solve via real 2n system
  const n = Are.length, A = [], B = []; for (let i = 0; i < n; i++) { A.push(Are[i].concat(Aim[i].map(v => -v))); B.push([bre[i]]); } for (let i = 0; i < n; i++) { A.push(Aim[i].concat(Are[i])); B.push([bim[i]]); }
  const x = gauss(A, B); if (!x) return null; return { re: x.slice(0, n).map(r => r[0]), im: x.slice(n).map(r => r[0]) };
}
function analyze() {
  const errs = [], warns = [];
  const masses = S.els.filter(e => e.t === 'mass'), links = S.els.filter(e => LINK.has(e.t)), bases = S.els.filter(e => e.t === 'base'), atts = S.els.filter(e => ATT.has(e.t));
  if (!masses.length) errs.push('أضف <b>كتلة</b> واحدة على الأقل: بدون قصور ذاتي لا يوجد ما يهتز.');
  links.forEach(l => { if (!l.a.body || !l.b.body) errs.push(`${NAME[l.t]} #${l.id} له طرف حر (النقطة الحمراء). اسحبه إلى كتلة أو دعامة أو عقدة.`); else if (l.a.body === l.b.body) errs.push(`${NAME[l.t]} #${l.id} يوصل الجسم بنفسه.`); });
  if (bases.length > 1) errs.push('استخدم قاعدة متحركة واحدة فقط لتكون إثارة القاعدة محددة.');
  // union-find for rigid links
  const par = {}; const f = x => par[x] === undefined || par[x] === x ? x : (par[x] = f(par[x])); S.els.forEach(e => { if (BODY.has(e.t)) par[e.id] = e.id; });
  links.filter(l => l.t === 'link' && l.a.body && l.b.body).forEach(l => { const A = byId(l.a.body), B = byId(l.b.body); if (A.t !== 'mass' || B.t !== 'mass') errs.push(`الوصلة الصلبة #${l.id} تربط كتلة بـ ${A.t === 'mass' ? NAME[B.t] : NAME[A.t]} — فلا تستطيع الكتلة الحركة. استبدلها بنابض.`); else par[f(A.id)] = f(B.id); });
  const groups = [...new Set(masses.map(m => f(m.id)))]; const nodes = S.els.filter(e => e.t === 'node');
  masses.forEach(m => { const conn = links.some(l => l.a.body === m.id || l.b.body === m.id); if (!conn) errs.push(`الكتلة #${m.id} غير متصلة بأي شيء (ستطفو بحرية).`); });
  if (errs.length) return showRes({ ok: false, errs });
  const n = groups.length, nn = nodes.length, di = {}; groups.forEach((g, i) => di[g] = i); nodes.forEach((d, i) => di[d.id] = n + i);
  const N = n + nn, z = () => Array.from({ length: N }, () => Array(N).fill(0)); const K = z(), Cm = z(), Kb = Array(N).fill(0), Cb = Array(N).fill(0);
  const idx = id => { const b = byId(id); if (b.t === 'mass') return di[f(id)]; if (b.t === 'node') return di[id]; return b.t; };
  const elems = [];
  links.filter(l => l.t !== 'link').forEach(l => { const v = l.t === 'damper' ? +l.p.c : l.t === 'beam' ? beamK(l.p) : +l.p.k; const M = l.t === 'damper' ? Cm : K, Bv = l.t === 'damper' ? Cb : Kb; const i = idx(l.a.body), j = idx(l.b.body);
    elems.push({ l, i, j, v });
    const st = (p, q) => { if (typeof p !== 'number') return; M[p][p] += v; if (typeof q === 'number') M[p][q] -= v; else if (q === 'base') Bv[p] += v; };
    st(i, j); st(j, i); });
  // massless nodes: no damper allowed
  nodes.forEach(nd => { const k = di[nd.id]; if (Cm[k].some(v => v) || Cb[k]) errs.push(`عقدة التوصيل #${nd.id} متصلة بمخمّد. العقدة عديمة الكتلة مع مخمّد ليست نموذجًا قياسيًا — استخدم النوابض فقط عند العقد، أو استبدل العقدة بكتلة.`); if (!K[k][k]) errs.push(`عقدة التوصيل #${nd.id} غير متصلة بأي نابض.`); });
  if (errs.length) return showRes({ ok: false, errs });
  // static condensation of nodes
  let Kmm = K.slice(0, n).map(r => r.slice(0, n)), Kbm = Kb.slice(0, n);
  if (nn) { const Knn = K.slice(n).map(r => r.slice(n)), Knm = K.slice(n).map(r => r.slice(0, n)), Kmn = K.slice(0, n).map(r => r.slice(n)); const Kbn = Kb.slice(n);
    const X = gauss(Knn, Knm.map((r, i) => r.concat([Kbn[i]]))); if (!X) return showRes({ ok: false, errs: ['A connection node is not restrained (singular stiffness). Connect it with springs on both sides.'] });
    Kmm = Kmm.map((r, i) => r.map((v, j) => v - Kmn[i].reduce((s, a, q) => s + a * X[q][j], 0)));
    // base coupling through nodes: Kb_eff = Kb_m − Kmn·Knn⁻¹·Kb_n
    Kbm = Kb.slice(0, n).map((v, i) => v - Kmn[i].reduce((s, a, q) => s + a * X[q][n], 0)); }
  const Cmm = Cm.slice(0, n).map(r => r.slice(0, n)), Cbm = Cb.slice(0, n);
  const M = groups.map(g => masses.filter(m => f(m.id) === g).reduce((s, m) => s + (+m.p.m) + rotorMass(m), 0));
  // support check: stiffness matrix must be positive definite
  const Ms = M.map(Math.sqrt), A = Kmm.map((r, i) => r.map((v, j) => v / (Ms[i] * Ms[j]))); const eg = V.eigSym(A);
  if (eg.vals[0] < 1e-9 * Math.max(...eg.vals.map(Math.abs), 1)) return showRes({ ok: false, errs: ['At least one mass is not held by any spring path to a fixed support or moving base (rigid-body motion, ωₙ = 0). Connect it to a support through a spring or beam.'] });
  if (n > 4) return showRes({ ok: false, errs: ['This workspace analyses up to 4 degrees of freedom. Merge masses with rigid links or remove some.'] });
  // excitation
  const exc = []; const base = bases[0]; const baseUsed = base && (Kbm.some(v => Math.abs(v) > 0) || Cbm.some(v => Math.abs(v) > 0));
  if (base && !baseUsed) warns.push('القاعدة المتحركة غير متصلة بالنظام، فلا تأثير لها.');
  if (baseUsed) exc.push({ kind: 'base', w: +base.p.w, Y: base.p.Y / 1000 });
  atts.forEach(a => { const i = di[f(a.on)]; if (a.t === 'force') exc.push({ kind: 'force', i, w: +a.p.w, F0: +a.p.F0, ft: a.p.ft }); else exc.push({ kind: 'unb', i, w: a.p.rpm * Math.PI / 30, m0: +a.p.m0, e: +a.p.e }); });
  const ws = [...new Set(exc.map(e => +e.w.toFixed(6)))]; const sameW = ws.length <= 1; if (!sameW) warns.push('الإثارات لها ترددات مختلفة: الاستجابة الزمنية محسوبة بالتكامل العددي، ونتائج نسبة التردد معروضة لكل مصدر على حدة.');
  atts.filter(a => a.t !== 'force').forEach(a => { const mm = M[di[f(a.on)]]; if (a.p.m0 > mm) warns.push(`الكتلة غير المتزنة m₀ في #${a.id} أكبر من كتلة الآلة — راجع القيم.`); });
  // phasor force vectors (F = Re{P e^{jwt}})
  const forceAt = (t) => { const F = Array(n).fill(0); exc.forEach(e => { const s = Math.sin(e.w * t), c = Math.cos(e.w * t); if (e.kind === 'force') F[e.i] += e.F0 * (e.ft === 'sin' ? s : c); else if (e.kind === 'unb') F[e.i] += e.m0 * e.e * e.w * e.w * s; else { for (let i = 0; i < n; i++) F[i] += Kbm[i] * e.Y * s + Cbm[i] * e.Y * e.w * c; } }); return F; };
  const phasor = (e) => { const re = Array(n).fill(0), im = Array(n).fill(0); if (e.kind === 'force') { if (e.ft === 'sin') im[e.i] = -e.F0; else re[e.i] = e.F0; } else if (e.kind === 'unb') im[e.i] = -e.m0 * e.e * e.w * e.w; else for (let i = 0; i < n; i++) { re[i] = Cbm[i] * e.w * e.Y; im[i] = -Kbm[i] * e.Y; } return { re, im }; };
  const wn = eg.vals.map(Math.sqrt); const x0 = groups.map(g => masses.find(m => f(m.id) === g).p.x0 / 1000), v0 = groups.map(g => masses.find(m => f(m.id) === g).p.v0 / 1000);
  const res = { ok: true, warns, n, M, K: Kmm, C: Cmm, Kb: Kbm, Cb: Cbm, wn, modes: eg.vecs.map(v => v.map((x, i) => x / Ms[i])), exc, sameW, elems, masses, groups, nodes, base, f, di };
  // time response
  const wmax = Math.max(...wn, ...exc.map(e => e.w)), wmin = Math.min(...wn);
  if (n === 1) {
    const m = M[0], k = Kmm[0][0], c = Cmm[0][0], sd = V.sdof(m, c, k); res.sd = sd;
    let T = V.autoT(sd.wn, sd.z, exc.length ? Math.min(...exc.map(e => e.w)) : 0); if (exc.length && sd.z > 0) T = Math.min(60, Math.max(T, 5 / (sd.z * sd.wn)));
    if (sameW) { let P = V.C.c(0, 0); const w = exc.length ? exc[0].w : 0; exc.forEach(e => { const p = phasor(e); P = V.C.add(P, V.C.c(p.re[0], p.im[0])); });
      const o = V.respond({ m, c, k, x0: x0[0], v0: v0[0], w, P, T, N: 2400 }); res.t = o.t; res.x = [o.x]; res.v = [o.v]; res.a = [o.a]; res.xs = [o.xs]; res.P = P; res.w = w; res.X = o.X; res.reson = o.reson; }
    else { const o = V.rk4(M, Cmm, Kmm, forceAt, x0, v0, T, 2400); res.t = o.t; res.x = [o.x.map(v => v[0])]; res.v = [o.v.map(v => v[0])]; res.a = [o.a.map(v => v[0])]; }
  } else {
    const zmax = Math.max(0, ...wn.map((w, i) => { const v = res.modes[i]; const c = v.reduce((s, a, p) => s + a * Cmm[p].reduce((q, b, r) => q + b * v[r], 0), 0), mm = v.reduce((s, a, p) => s + a * a * M[p], 0); return c / (2 * w * mm); }));
    const T = Math.min(40, Math.max(8 * 2 * Math.PI / wmin, zmax > 0 ? 4 / (zmax * wmin) : 0, exc.length ? 6 * 2 * Math.PI / Math.min(...exc.map(e => e.w)) : 0));
    const o = V.rk4(M, Cmm, Kmm, forceAt, x0, v0, T, 2400); res.t = o.t; res.x = M.map((_, i) => o.x.map(v => v[i])); res.v = M.map((_, i) => o.v.map(v => v[i])); res.a = M.map((_, i) => o.a.map(v => v[i]));
  }
  res.y = baseUsed ? res.t.map(t => exc.find(e => e.kind === 'base').Y * Math.sin(exc.find(e => e.kind === 'base').w * t)) : null;
  res.T = res.t[res.t.length - 1]; res.speed = Math.min(1, 1.1 / (wmax / 2 / Math.PI));
  const amp = Math.max(...res.x.map(V.maxAbs), res.y ? V.maxAbs(res.y) : 0, 1e-12); res.pxs = 40 / amp;
  showRes(res);
}
function animStep() {
  const r = S.res; const i = Math.min(r.t.length - 1, Math.round(S.t / r.T * (r.t.length - 1)));
  S.off = {}; r.masses.forEach(m => { S.off[m.id] = -r.x[r.di[r.f(m.id)]][i] * r.pxs; }); if (r.base && r.y) S.off[r.base.id] = -r.y[i] * r.pxs;
  render(); (S.plots || []).forEach(p => p.cursor(S.t));
}

/* ---------- results + explanation ---------- */
function showRes(res) {
  S.res = res; const P = V.$('#resP'), E = V.$('#explP'); V.$('#playb').hidden = !res.ok;
  (S.plots || []).forEach(p => p.destroy && p.destroy()); S.plots = [];
  if (!res.ok) { S.off = {}; render(); P.innerHTML = `<div class="panel"><h3>System check</h3><p class="bad">This configuration is not supported yet:</p><ul>${res.errs.map(e => `<li>${e}</li>`).join('')}</ul><p class="src">Fix the items above and the simulation runs automatically.</p></div>`; E.innerHTML = ''; return; }
  const n = res.n, rows = [], eqIds = [], what = [];
  let cls, ch, chId;
  const kinds = new Set(res.exc.map(e => e.kind));
  const hasDamp = res.C.some(r => r.some(v => v)) || res.Cb.some(v => v);
  if (n === 1) {
    const sd = res.sd; const m = res.M[0], k = res.K[0][0], c = res.C[0][0];
    const springs = res.elems.filter(e => e.l.t !== 'damper'), nSpr = springs.length;
    cls = 'نظام كتلة–نابض' + (hasDamp ? '–مخمّد' : '') + ' بدرجة حرية واحدة، ' + (kinds.size ? 'قسري' : 'حر') + '، ' + V.dampClass(sd.z);
    rows.push(['درجات الحرية', '1'], ['الكتلة المكافئة m', V.val(m) + ' kg'], ['الجساءة المكافئة k', V.val(k) + ' N/m'], ['معامل التخميد c', V.val(c) + ' N·s/m'], ['التردد الطبيعي ωₙ', V.val(sd.wn) + ' rad/s'], ['fₙ', V.val(sd.fn) + ' Hz'], ['نسبة التخميد ζ', V.val(sd.z)], ['نوع الاستجابة', V.dampClass(sd.z)]);
    if (sd.z > 0 && sd.z < 1) rows.push(['التردد المخمّد ω_d', V.val(sd.wd) + ' rad/s']);
    eqIds.push('wn', 'cc'); if (nSpr > 1 || res.nodes.length) eqIds.unshift(res.nodes.length ? 'kser' : 'kpar');
    if (springs.some(e => e.l.t === 'beam')) eqIds.unshift('kcant');
    if (!kinds.size) { ch = 5; chId = 'damping'; eqIds.push(sd.z === 0 ? 'freeUnd' : sd.z < 1 ? 'freeUnder' : sd.z === 1 ? 'freeCrit' : 'freeOver'); if (sd.z > 0 && sd.z < 1) eqIds.push('wd'); }
    res.exc.forEach(e => { const r = e.w / sd.wn; rows.push(['ω (' + (e.kind === 'force' ? 'القوة' : e.kind === 'unb' ? 'عدم الاتزان' : 'القاعدة') + ')', V.val(e.w) + ' rad/s'], ['نسبة التردد r', V.val(r)]);
      if (e.kind === 'force') { ch = 6; chId = 'total'; const M = V.MF(r, sd.z); rows.push(['معامل التكبير M', V.val(M)], ['زاوية الطور θ', V.val(V.deg(V.phase(r, sd.z))) + '°'], ['السعة المستقرة X', V.val(e.F0 / k * M * 1000) + ' mm'], ['القوة المنقولة F_T', V.val(e.F0 * V.Td(r, sd.z)) + ' N']); eqIds.push('dst', 'Xdamp', 'MF', 'FT'); }
      if (e.kind === 'unb') { ch = 7; chId = 'motor'; const Z = V.ZY(r, sd.z); rows.push(['mX/(m₀ε)', V.val(Z)], ['زاوية الطور θ', V.val(V.deg(V.phase(r, sd.z))) + '°'], ['السعة المستقرة X', V.val(e.m0 * e.e / m * Z * 1000) + ' mm']); eqIds.push('unb', 'unbMax'); }
      if (e.kind === 'base') { ch = 7; chId = 'baseexp'; const H = V.C.abs(V.C.c(res.Kb[0], res.Cb[0] * e.w)) / V.C.abs(V.C.c(k - m * e.w * e.w, c * e.w)); const std = Math.abs(res.Kb[0] - k) < 1e-9 * k && Math.abs(res.Cb[0] - c) < 1e-9 * (c + 1);
        rows.push(['قابلية النقل X/Y', V.val(H)], ['سعة الكتلة X', V.val(H * e.Y * 1000) + ' mm']); if (std) rows.push(['الطور φ', V.val(V.deg(V.phiBase(r, sd.z))) + '°'], ['القوة على القاعدة F_T', V.val(k * r * r * H * e.Y) + ' N']); else res.nonstd = true; eqIds.push('baseX', 'baseFT'); } });
    if (kinds.size > 1) eqIds.push('totDamp');
    const r0 = res.exc.length ? res.exc[0].w / sd.wn : null;
    what.push(['إذا زادت الكتلة', `ωₙ = √(k/m) تقل (∝ 1/√m). ${r0 !== null ? `r تزيد من ${V.fmt(r0, 3)} باتجاه ${r0 < 1 ? 'الرنين' : 'منطقة العزل'}.` : 'النظام يهتز أبطأ.'}`],
      ['إذا زادت الجساءة', `ωₙ تزيد (∝ √k) والانحراف الاستاتيكي F₀/k يقل. ${r0 !== null ? (r0 > 1 ? 'r تقل باتجاه 1: النظام الأجسأ يقترب هنا من الرنين!' : 'r تبتعد أكثر تحت الرنين.') : ''}`],
      ['إذا زاد التخميد', `ζ تزيد: الحركة الحرة تتلاشى أسرع${r0 !== null ? `، وقمة الرنين تنخفض (M عند r = 1 تساوي 1/(2ζ) = ${V.fmt(1 / (2 * Math.max(sd.z, 1e-9)), 3)} الآن)` : ''}${kinds.has('base') ? '، لكن فوق r = √2 يسوء العزل قليلًا مع زيادة التخميد' : ''}.`],
      ['إذا تغيّر تردد الإثارة', r0 === null ? 'لا توجد إثارة: أضف قوة أو عدم اتزان أو قاعدة متحركة لترى السلوك القسري.' : `حاليًا r = ${V.fmt(r0, 3)} (${Math.abs(r0 - 1) < 0.1 ? '<b>قريب من الرنين</b>' : r0 < 1 ? 'تحت الرنين: الاستجابة في نفس طور الإثارة' : 'فوق الرنين: الاستجابة عكس الطور'}). تقريب ω من ωₙ = ${V.fmt(sd.wn, 4)} rad/s يرفع السعة بشدة.`]);
  } else {
    ch = 2; chId = null; cls = `نظام بـ ${n} درجات حرية، ${hasDamp ? 'مخمّد' : 'بدون تخميد'}، ${kinds.size ? 'قسري' : 'حر'}`;
    rows.push(['درجات الحرية', String(n)]); res.wn.forEach((w, i) => rows.push([`التردد الطبيعي ω${i + 1}`, V.val(w) + ' rad/s']));
    res.modes.forEach((v, i) => { const mx = v.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0); rows.push([`شكل النمط ${i + 1}`, v.map(q => V.fmt(q / mx, 3)).join(' : ')]); });
    res.exc.forEach(e => rows.push(['تردد الإثارة ω', V.val(e.w) + ' rad/s']));
    what.push(['ملاحظة', 'الأنظمة متعددة درجات الحرية خارج نطاق الفصول 3–8 (تظهر فقط الصيغة المصفوفية في م2 ش11). الترددات الطبيعية من القيم الذاتية لـ M⁻¹K، والاستجابة الزمنية محسوبة عدديًا (RK4).'],
      ['إذا زادت كتلة', 'تقل كل الترددات الطبيعية المرتبطة بها.'], ['إذا زادت جساءة', 'ترتفع الترددات الطبيعية، وأكثرها النمط الذي يجهد ذلك النابض.'], ['إذا زاد التخميد', 'تنخفض قمم الرنين لكل الأنماط وتتلاشى الحركة الحرة أسرع.'], ['إذا تغيّر تردد الإثارة', 'كل تردد طبيعي هو رنين: رسم الاستجابة الترددية يُظهر قمة عند كل ωᵢ.']);
  }
  if (res.reson) res.warns.push('رنين بدون تخميد (r = 1): السعة تزداد خطيًا مع الزمن (م6 ش15).');
  // EOM per mass
  const mi = res.groups.map((g, i) => i + 1); const nm = i => n === 1 ? 'x' : `x_{${i + 1}}`;
  const eom = res.groups.map((g, i) => { const terms = []; res.elems.forEach(({ l, i: a, j: b, v }) => { if (a !== i && b !== i) return; const o = a === i ? b : a; const d = l.t === 'damper', sym = d ? 'c' : 'k', vv = V.ft(v, 4);
      const xi = (d ? '\\dot ' : '') + nm(i), xo = typeof o === 'number' ? (o < n ? (d ? '\\dot ' : '') + nm(o) : `x_{n${o - n + 1}}`) : o === 'base' ? (d ? '\\dot y' : 'y') : null;
      terms.push(xo ? `-${vv}(${xi}-${xo})` : `-${vv}\\,${xi}`); });
    res.exc.forEach(e => { if (e.kind === 'force' && e.i === i) terms.push(`+${V.ft(e.F0)}\\${e.ft}(${V.ft(e.w)}t)`); if (e.kind === 'unb' && e.i === i) terms.push(`+${V.ft(e.m0 * e.e * e.w * e.w)}\\sin(${V.ft(e.w)}t)`); });
    return `${V.ft(res.M[i], 4)}\\,\\ddot ${nm(i)} = ${terms.join(' ') || '0'}`; });
  const ck = n === 1 ? `${V.ft(res.M[0], 4)}\\ddot x+${V.ft(res.C[0][0], 4)}\\dot x+${V.ft(res.K[0][0], 4)}x=` + (res.exc.length ? res.exc.map(e => e.kind === 'force' ? `${V.ft(e.F0)}\\${e.ft}\\,${V.ft(e.w)}t` : e.kind === 'unb' ? `${V.ft(e.m0 * e.e * e.w * e.w)}\\sin ${V.ft(e.w)}t` : `${V.ft(res.Cb[0], 4)}\\dot y+${V.ft(res.Kb[0], 4)}y`).join('+') : '0') : R`[M]\{\ddot x\}+[C]\{\dot x\}+[K]\{x\}=\{F(t)\}`;
  const mat = (A) => R`\begin{bmatrix}` + A.map(r => r.map(v => V.ft(v, 4)).join('&')).join(R`\\`) + R`\end{bmatrix}`;
  P.innerHTML = `<div class="panel results"><h3>تحليل النظام</h3>${res.warns.map(w => `<div class="note">${w}</div>`).join('')}<p><b>${V.esc(cls)}</b></p><table class="restab">${rows.map(([a, b]) => `<tr><td>${V.esc(a)}</td><td class="v">${b === undefined ? '' : b}</td></tr>`).join('')}</table>
    ${ch ? `<p class="src" style="margin-top:8px">يُشرح في <a href="#ch${ch}${chId ? '-' + chId : ''}">الفصل ${ch} – ${V.esc(V.CH[ch - 1].title)}</a></p>` : ''}</div>
    <div class="panel"><h3>المحاكاة</h3><div class="plotwrap" id="bp1"></div><div class="plotwrap" id="bp2"></div><div class="plotwrap" id="bp3"></div></div>`;
  E.innerHTML = `<div class="panel"><h3>مخطط الجسم الحر ومعادلات الحركة</h3><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:14px" class="fbdgrid"><div class="stagefig" id="bfbd" style="height:${Math.max(230, n * 150)}px"></div>
    <div>${eom.map(s => `<div class="eqline">${V.texd(s)}</div>`).join('')}<div class="eqline"><span class="lab">الصيغة المجمّعة</span>${V.texd(ck)}</div>${n > 1 ? `<div class="eqline"><span class="lab">[M], [C], [K]</span>${V.texd(mat(res.M.map((v, i) => res.M.map((_, j) => i === j ? v : 0))) + ',\\ ' + mat(res.C) + ',\\ ' + mat(res.K))}</div>` : ''}</div></div></div>
    <div class="panel"><h3>المعادلات المستخدمة</h3>${[...new Set(eqIds)].map(id => `<div class="eqline"><span class="lab">${V.esc(V.EQ[id].name)} · ${V.EQ[id].src}</span>${V.texd(V.EQ[id].tex)}</div>`).join('') || '<p class="src">متعدد درجات الحرية: مسألة القيم الذاتية det([K] − ω²[M]) = 0.</p>'}</div>
    <div class="panel"><h3>ماذا تعني النتائج؟</h3><table class="restab">${what.map(([a, b]) => `<tr><td style="width:28%"><b>${V.esc(a)}</b></td><td>${b}</td></tr>`).join('')}</table>${res.nonstd ? '<p class="src">النابض والمخمّد متصلان بدعامتين مختلفتين، فصيغة قابلية النقل القياسية لا تنطبق؛ X/Y محسوبة من دالة التحويل الفعلية.</p>' : ''}</div>`;
  drawFBD(V.$('#bfbd'), res);
  // plots
  const u = V.autoUnit([Math.max(...res.x.map(V.maxAbs), res.y ? V.maxAbs(res.y) : 0)]); const sc = a => Array.from(a, v => v * u.s);
  const lines = res.x.map((x, i) => ({ y: sc(x), name: n === 1 ? 'x(t)' : `x${i + 1}(t)` })); if (res.y) lines.push({ y: sc(res.y), name: 'القاعدة y(t)', dash: [5, 4], color: '#77AC30' });
  const p1 = new V.Plot(V.$('#bp1')); p1.set(V.tplot(res.t, lines, { title: 'الإزاحة مع الزمن', ylab: `x [${u.u}]` }));
  const p2 = new V.Plot(V.$('#bp2')); p2.set(V.tplot(res.t, res.v.map((v, i) => ({ y: Array.from(v), name: n === 1 ? 'ẋ' : `ẋ${i + 1}` })).concat(res.a.map((a, i) => ({ y: Array.from(a), name: n === 1 ? 'ẍ' : `ẍ${i + 1}`, dash: [4, 3], nocur: true }))).slice(0, n), { title: 'السرعة مع الزمن', ylab: 'v [m/s]' }));
  const p3 = new V.Plot(V.$('#bp3')); p3.set(freqResp(res));
  S.plots = [p1, p2, p3]; if (!S.t || S.t > res.T) S.t = 0; animStep();
}
function freqResp(res) {
  const n = res.n, wmax = Math.max(...res.wn, ...res.exc.map(e => e.w)) * 1.8, ws = V.linspace(wmax / 600, wmax, 600);
  const src = res.exc.length ? res.exc[0] : null;
  const lines = Array.from({ length: n }, () => []);
  ws.forEach(w => { const Are = res.K.map((r, i) => r.map((v, j) => v - (i === j ? res.M[i] * w * w : 0))), Aim = res.C.map(r => r.map(v => v * w));
    let bre = Array(n).fill(0), bim = Array(n).fill(0);
    if (!src) bre = Array(n).fill(0).map((_, i) => i === n - 1 ? 1 : 0); else if (src.kind === 'force') bre[src.i] = src.F0; else if (src.kind === 'unb') bre[src.i] = src.m0 * src.e * w * w; else { bre = res.Kb.map(v => v * src.Y); bim = res.Cb.map(v => v * w * src.Y); }
    const s = csolve(Are, Aim, bre, bim); for (let i = 0; i < n; i++) lines[i].push(s ? Math.hypot(s.re[i], s.im[i]) * 1000 : NaN); });
  const ylab = !src ? '|X| لكل 1 N [mm]' : src.kind === 'base' ? '|X| [mm]' : '|X| [mm]';
  const sp = { title: 'الاستجابة الترددية (من H(jω) للنظام المبني)', xlab: 'تردد الإثارة ω [rad/s]', ylab, x: ws, lines: lines.map((y, i) => ({ y, name: n === 1 ? '|X(ω)|' : `|X${i + 1}(ω)|` })), vlines: res.wn.map((w, i) => ({ x: w, label: n === 1 ? 'ωₙ' : `ω${i + 1}`, color: '#7E2F8E' })), y0: true };
  const vals = lines.flat().filter(Number.isFinite).sort((a, b) => a - b), p95 = vals[Math.floor(vals.length * 0.95)] || 1, top = vals[vals.length - 1] || 1;
  if (top > 4 * p95) sp.ylim = [0, p95 * 2.5];
  if (src) sp.marks = [{ x: src.w, y: lines[src.i !== undefined ? src.i : 0][Math.min(599, Math.round((src.w - ws[0]) / (ws[599] - ws[0]) * 599))], label: 'ω التشغيل' }];
  return sp;
}
function drawFBD(host, res) {
  const cv = document.createElement('canvas'); host.appendChild(cv); const d = Math.min(2, devicePixelRatio || 1), W = host.clientWidth, H = host.clientHeight; cv.width = W * d; cv.height = H * d; const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const n = res.n; const nm = i => n === 1 ? 'x' : `x${'₁₂₃₄'[i]}`;
  res.groups.forEach((gp, i) => { const cy = (n - i - 0.5) * H / n, cx = W / 2; V.draw.mass(g, cx, cy, 90, 40, n === 1 ? 'm' : `m${'₁₂₃₄'[i]}`);
    const down = [], up = [];
    res.elems.forEach(({ l, i: a, j: b }) => { if (a !== i && b !== i) return; const o = a === i ? b : a; const dmp = l.t === 'damper'; const s = dmp ? 'c' : 'k'; const xi = (dmp ? 'ẋ' : 'x'); const lbl = typeof o === 'number' && o < n ? `${s}(${dmp ? 'ẋ' : 'x'}${n > 1 ? '₁₂₃₄'[i] : ''} − ${dmp ? 'ẋ' : 'x'}${'₁₂₃₄'[o]})` : o === 'base' ? `${s}(${xi} − ${dmp ? 'ẏ' : 'y'})` : typeof o === 'number' ? `${s}(${xi} − x_node)` : `${s}${xi}${n > 1 ? '₁₂₃₄'[i] : ''}`; down.push(lbl); });
    res.exc.forEach(e => { if (e.kind === 'force' && e.i === i) up.push(`F₀ ${e.ft} ωt`); if (e.kind === 'unb' && e.i === i) up.push('m₀εω² sin ωt'); });
    down.forEach((s, j) => { const x = cx - 40 * (down.length - 1) / 2 + j * 40; V.draw.arrow(g, x, cy + 20, x, cy + 20 + Math.min(48, H / n * .35), '#22d3ee'); g.save(); g.translate(x + 4, cy + 26); g.rotate(0.0); V.draw.text(g, s, j % 2 ? 6 : -6, Math.min(40, H / n * .3) + (j % 2) * 12, '#22d3ee', 11, j % 2 ? 'left' : 'right'); g.restore(); });
    up.forEach((s, j) => { V.draw.arrow(g, cx + j * 30, cy - 20, cx + j * 30, cy - 20 - Math.min(42, H / n * .3), '#f87171'); V.draw.text(g, s, cx + 10 + j * 30, cy - 20 - Math.min(42, H / n * .3), '#f87171', 11); });
    V.draw.text(g, `+${nm(i)}`, cx + 54, cy - 18, '#9db0cf', 11); });
  V.draw.text(g, 'القوى لإزاحة موجبة؛ ΣF = mẍ', 8, 6, '#9db0cf', 11);
}
})();
