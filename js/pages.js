/* pages.js — homepage and chapter pages (stepper, formula panel, graph panel) */
'use strict';
const ICON = {
  1: '<path d="M4 26 Q12 6 20 26 T36 26 T52 26 T60 26" fill="none" stroke="#22d3ee" stroke-width="2.4"/><circle cx="20" cy="26" r="3" fill="#2f8cff"/>',
  2: '<path d="M6 8h52" stroke="#7f93b5" stroke-width="2"/><path d="M32 8 l0 4 l-7 3 l14 4 l-14 4 l14 4 l-7 3 l0 4" fill="none" stroke="#22d3ee" stroke-width="2"/><rect x="20" y="34" width="24" height="14" rx="3" fill="#2f8cff"/>',
  3: '<rect x="20" y="16" width="24" height="18" rx="3" fill="#2f8cff"/><path d="M32 16V4M32 34v12M44 25h14M20 25H6" stroke="#fbbf24" stroke-width="2.2"/><path d="M28 7l4-4 4 4M28 43l4 4 4-4M54 21l4 4-4 4M10 21l-4 4 4 4" fill="none" stroke="#fbbf24" stroke-width="2.2"/>',
  4: '<path d="M14 6h36" stroke="#7f93b5" stroke-width="2"/><path d="M32 6 L44 38" stroke="#cfdcf2" stroke-width="2"/><circle cx="44" cy="40" r="6" fill="#2f8cff"/><path d="M12 46 q10 -16 20 0" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="3 3"/>',
  5: '<path d="M4 26 Q9 2 14 26 T24 26 Q28 12 32 26 T40 26 Q43 19 46 26 T52 26 Q54 23 56 26 T60 26" fill="none" stroke="#22d3ee" stroke-width="2.4"/><path d="M4 10 Q30 18 60 25" fill="none" stroke="#2f8cff" stroke-dasharray="3 3"/>',
  6: '<path d="M4 46 Q24 44 30 12 Q32 4 34 12 Q40 44 60 46" fill="none" stroke="#22d3ee" stroke-width="2.4"/><path d="M32 4v44" stroke="#fbbf24" stroke-dasharray="3 3"/>',
  7: '<circle cx="32" cy="24" r="16" fill="none" stroke="#22d3ee" stroke-width="2"/><path d="M32 24 L43 14" stroke="#cfdcf2" stroke-width="2"/><circle cx="43" cy="14" r="4.5" fill="#fbbf24"/><path d="M8 48 Q16 40 24 48 T40 48 T56 48" fill="none" stroke="#2f8cff" stroke-width="2"/>',
  8: '<path d="M4 40 L14 10 L24 40 L34 10 L44 40 L54 10 L60 28" fill="none" stroke="#22d3ee" stroke-width="2.2"/><path d="M4 30 Q9 6 14 12 T24 34 T34 12 T44 34 T54 12" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="3 2"/>',
  real: '<path d="M8 34 l6-12 h26 l10 12 h6 v8 h-48z" fill="#1a4f9a" stroke="#22d3ee" stroke-width="2"/><circle cx="18" cy="44" r="5" fill="#0b1730" stroke="#cfdcf2" stroke-width="2"/><circle cx="46" cy="44" r="5" fill="#0b1730" stroke="#cfdcf2" stroke-width="2"/><path d="M18 30v-6M46 30v-6" stroke="#fbbf24" stroke-width="2"/>',
  sensor: '<rect x="20" y="4" width="24" height="44" rx="5" fill="#0b1730" stroke="#cfdcf2" stroke-width="2"/><path d="M23 26 l4 0 l2 -8 l3 16 l3 -12 l2 6 l4 0" fill="none" stroke="#22d3ee" stroke-width="2"/><path d="M10 16 q-5 10 0 20 M54 16 q5 10 0 20" fill="none" stroke="#fbbf24" stroke-width="2"/>',
  laws: '<rect x="14" y="4" width="36" height="44" rx="3" fill="#f4f7fc" stroke="#7f93b5" stroke-width="1.5"/><path d="M20 14h24M20 22h16M20 30h24M20 38h12" stroke="#2f8cff" stroke-width="2.4"/><text x="40" y="43" font-size="11" fill="#D95319" font-family="serif" font-style="italic">ω</text>',
  build: '<rect x="6" y="6" width="18" height="14" rx="3" fill="#2f8cff"/><path d="M15 20 l0 3 l-5 2 l10 3 l-10 3 l10 3 l-5 2 v3" fill="none" stroke="#22d3ee" stroke-width="2"/><path d="M6 44h20" stroke="#7f93b5" stroke-width="2"/><rect x="36" y="10" width="22" height="16" rx="3" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="4 3"/><path d="M47 30v14M40 38l7 7 7-7" stroke="#fbbf24" stroke-width="2" fill="none"/>',
};
V.ICON = ICON;
V.icon = (k, w = 64, h = 52) => `<svg class="ic" viewBox="0 0 64 52" width="${w}" height="${h}" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------------- Home ---------------- */
V.renderHome = (app) => {
  const cards = V.CH.map(c => `<a class="card" href="#ch${c.n}">${V.icon(c.n)}<span class="k">الفصل ${c.n} · ${c.L}</span><h3>${c.title}</h3><p>${c.sub}</p>
    <span class="cnt">${c.examples.length} أمثلة</span></a>`).join('');
  app.innerHTML = `<section class="hero"><div><h1>مرحبًا بك في <span>MENG 470</span></h1>
    <p class="slogan">Learn, Build, Try</p></div>
    <div class="heroFig" id="heroFig"><span class="heroCap">m ẍ + c ẋ + k x = F₀ cos ωt — مباشر</span></div></section>
    <section class="cards">${cards}
    <a class="card big" href="#real">${V.icon('real')}<span class="k">معرض ثلاثي الأبعاد</span><h3>أمثلة من الواقع</h3><p>سيارات وطائرات ومحركات ومضخات وجسور: من الجسم الحقيقي إلى نموذج الاهتزاز.</p><span class="cnt">14 نظامًا</span></a>
    <a class="card big" href="#build">${V.icon('build')}<span class="k">مساحة العمل</span><h3>ابنِ نظامك الخاص</h3><p>اسحب الكتل والنوابض والمخمدات والإثارات، ثم شغّل المحاكاة.</p><span class="cnt">بيئة تصميم تفاعلية</span></a>
    <a class="card big" href="#sensor">${V.icon('sensor')}<span class="k">تجربة عملية</span><h3>قِس الاهتزاز بجوالك</h3><p>سجّل اهتزاز غسالة أو سيارة أو مسطرة بحساس جوالك، وشوف التردد والسعة ونسبة التخميد.</p><span class="cnt">تحليل FFT وتناقص لوغاريتمي</span></a>
    <a class="card big" href="#laws">${V.icon('laws')}<span class="k">للمراجعة</span><h3>ورقة القوانين</h3><p>كل قوانين المادة مرتبة حسب الفصل في صفحات A4 مع رقم الشريحة، وتقدر تنزلها PDF.</p><span class="cnt">${Object.keys(V.EQ).length} قانونًا</span></a></section>
    <div class="footer">مبني على شرائح محاضرات MENG 470 (L01–L08)، قسم الهندسة الميكانيكية، جامعة الملك عبدالعزيز.</div>`;
  heroAnim(V.$('#heroFig'));
};
function heroAnim(host) {
  const cv = document.createElement('canvas'); host.prepend(cv); const g = cv.getContext('2d'); let W, H, d;
  const rs = () => { d = Math.min(2, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = W * d; cv.height = H * d; };
  const ro = new ResizeObserver(rs); ro.observe(host); rs();
  const m = 1, k = 100, c = 1.6, w = 8.6, wn = 10; const hist = []; let t = 0, last = 0;
  const o = V.respond({ m, c, k, w, P: V.C.c(40, 0), x0: 0, T: 40, N: 8000 }); const amp = V.maxAbs(o.x);
  const step = ts => {
    if (!host.isConnected) { ro.disconnect(); return; }
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; t += dt * 0.6; if (t >= 40) { t = 0; hist.length = 0; }
    const i = Math.min(o.x.length - 1, Math.round(t / 40 * 8000)), x = o.x[i] / amp, sc = H * 0.2;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const cx = W * 0.2, my = H * 0.42 - x * sc, gy = H * 0.86;
    // trace grid
    g.strokeStyle = 'rgba(122,170,255,.12)'; g.lineWidth = 1; g.beginPath(); for (let y = 0; y < H; y += 24) { g.moveTo(W * 0.36, y); g.lineTo(W, y); } g.stroke();
    V.draw.ground(g, cx - 70, gy, 140);
    V.draw.spring(g, cx - 22, gy, cx - 22, my + 24, 7, 9); V.draw.damper(g, cx + 22, gy, cx + 22, my + 24);
    V.draw.mass(g, cx, my, 100, 48, 'm');
    const F = o.F[i] / 40; V.draw.arrow(g, cx, my - 26, cx, my - 26 - F * 40, '#fbbf24');
    hist.push(my); if (hist.length > W * 0.62) hist.shift();
    g.strokeStyle = '#22d3ee'; g.lineWidth = 2; g.beginPath(); hist.forEach((y, j) => { const px = W * 0.36 + (hist.length - 1 - j); j ? g.lineTo(px, y) : g.moveTo(px, y); }); g.stroke();
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(34,211,238,.4)'; g.beginPath(); g.moveTo(cx + 54, my); g.lineTo(W * 0.36, my); g.stroke(); g.setLineDash([]);
    V.draw.text(g, `r = ω/ωₙ = ${(w / wn).toFixed(2)}   ζ = 0.08   t = ${t.toFixed(1)} s`, W - 12, H - 22, '#9db0cf', 12, 'right');
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------- Chapter page ---------------- */
const ST = ['المعطيات', 'المطلوب', 'المعادلات', 'التعويض والشرح', 'النتيجة', 'المعنى الفيزيائي'];
let cur = null; // {ch, ex, p, step, r, sim}
V.curCtx = () => (cur && cur.ex && V.$('#exMain')) ? cur : null;
V.gp = { open: innerWidth > 1100, side: 'left', width: 500 };

V.renderChapter = (app, n, exId) => {
  const ch = V.CH.find(c => c.n === n); if (!ch) return V.renderHome(app);
  const ex = ch.examples.find(e => e.id === exId) || ch.examples[0];
  const slides = ch.examples.filter(e => !e.lab), labs = ch.examples.filter(e => e.lab);
  const all = slides.concat(labs); const num = e => all.indexOf(e) + 1;
  const rl = (e) => `<a href="#ch${n}-${e.id}" class="${e === ex ? 'on' : ''}">مثال ${num(e)}</a>`;
  app.innerHTML = `<div class="page-shift"><div class="chhead"><div class="crumb">الفصل ${n} · ${V.LECT[ch.L]}</div><h1>${ch.title}</h1><p class="intro">${ch.intro}</p></div>
  <div class="chwrap"><nav class="rail" aria-label="Examples">${slides.length ? '<h4>أمثلة المحاضرة</h4>' + slides.map(rl).join('') : ''}
    ${labs.length ? '<h4>أمثلة تفاعلية</h4>' + labs.map(rl).join('') : ''}
    ${ch.refs ? '<h4>شرائح تحيل إلى الكتاب</h4>' + ch.refs.map(r => `<a href="javascript:void 0" data-slide="${r.L}:${r.s}">${V.esc(r.t)}<small>الشريحة ${r.s} · بدون بيانات</small></a>`).join('') : ''}</nav>
  <div id="exMain"></div></div></div>`;
  renderExample(ch, ex, num(ex));
};

function renderExample(ch, ex, no) {
  const p = {}; ex.inputs.forEach(i => p[i.k] = i.v);
  cur = { ch, ex, p, step: 0 };
  const main = V.$('#exMain');
  main.innerHTML = `<div class="panel"><div class="exhead"><div style="flex:1"><h2>مثال ${no}: ${V.esc(ex.title)}</h2>
      <div class="meta">${ex.lab ? '<span class="tag cy">مثال تفاعلي · صيغ الشرائح بقيم توضيحية</span>' : '<span class="tag ok">مثال المحاضرة · البيانات الأصلية</span>'} ${V.srcLine(ex.src)} ${V.vidBtn(ex.src.L)}</div></div>
      <button class="btn" id="gpOpen">الرسوم والمحاكاة</button></div>
    <p class="problem">${ex.problem}</p><div id="exNote"></div></div>
  <div class="panel"><h3>المعطيات <span class="sp"></span><button class="btn sm ghost" id="rst">${ex.lab ? 'إعادة القيم' : 'إعادة قيم الشريحة'}</button></h3>
    <div class="inputs" id="inps">${ex.inputs.map(inputHTML).join('')}</div></div>
  <div class="panel"><div class="steps" id="steps">${ST.map((s, i) => `<button data-i="${i}"><b>الخطوة ${i + 1}</b>${s}</button>`).join('')}</div>
    <div class="stepbody" id="sbody"></div>
    <div class="stepnav"><button class="btn" id="prev">› السابق</button><button class="btn pri" id="next">التالي ‹</button><span class="sp"></span><button class="btn ghost sm" id="all">عرض الحل كاملًا</button></div></div>
  <div class="panel fp"><h3>لوحة المعادلات <span class="sp"></span><button class="btn sm ghost" id="fpx">فتح الكل</button></h3><div id="fpl"></div></div>`;
  // inputs
  V.$$('#inps .inp').forEach(el => {
    const k = el.dataset.k, def = ex.inputs.find(i => i.k === k); const num = V.$('input[type=number]', el), rng = V.$('input[type=range]', el), sel = V.$('select', el);
    const set = (v, src) => { p[k] = v; if (num && src !== num) num.value = v; if (rng && src !== rng) rng.value = v; el.classList.toggle('chg', v !== def.v && !ex.lab); recompute(); };
    if (num) num.addEventListener('input', () => { const v = parseFloat(num.value); if (Number.isFinite(v)) set(v, num); });
    if (rng) rng.addEventListener('input', () => set(parseFloat(rng.value), rng));
    if (sel) sel.addEventListener('change', () => {
      p[k] = sel.value;
      if (ex.presets && ex.presets.key === k) { const mp = ex.presets.map[sel.value]; Object.entries(mp).forEach(([kk, vv]) => { p[kk] = vv; const e2 = V.$(`#inps .inp[data-k="${kk}"]`); if (e2) { V.$('input[type=number]', e2).value = vv; V.$('input[type=range]', e2).value = vv; } }); }
      recompute();
    });
  });
  V.$('#rst').onclick = () => renderExample(ch, ex, no);
  V.$('#steps').onclick = e => { const b = e.target.closest('button'); if (b) { cur.step = +b.dataset.i; cur.all = false; showStep(); } };
  V.$('#prev').onclick = () => { cur.all = false; cur.step = Math.max(0, cur.step - 1); showStep(); };
  V.$('#next').onclick = () => { cur.all = false; cur.step = Math.min(5, cur.step + 1); showStep(); };
  V.$('#all').onclick = () => { cur.all = !cur.all; showStep(); };
  V.$('#fpx').onclick = () => { const ds = V.$$('#fpl details'); const open = !ds.every(d => d.open); ds.forEach(d => d.open = open); };
  V.$('#gpOpen').onclick = () => setGP(true);
  buildGP();
  recompute(true);
}

function inputHTML(i) {
  if (i.type === 'sel') return `<div class="inp" data-k="${i.k}"><label>${V.esc(i.label)}</label><div class="r"><select aria-label="${V.esc(i.label)}">${i.opts.map(o => `<option value="${o[0]}" ${o[0] === i.v ? 'selected' : ''}>${V.esc(o[1])}</option>`).join('')}</select></div></div>`;
  return `<div class="inp" data-k="${i.k}"><label><span>${V.tex(i.tex)} &nbsp;${V.esc(i.label)}</span><span class="u">${V.esc(i.unit)}</span></label>
    <div class="r"><input type="number" value="${i.v}" step="any" aria-label="${V.esc(i.label)}"><input type="range" min="${i.min}" max="${i.max}" step="${i.step}" value="${i.v}" aria-label="${V.esc(i.label)} slider"></div></div>`;
}

let rcT = 0;
function recompute(now) {
  clearTimeout(rcT);
  const run = () => {
    const { ex, p } = cur;
    try { cur.r = ex.calc(p); } catch (e) { console.error(e); cur.r = null; }
    const note = ex.notes && cur.r ? ex.notes(p, cur.r) : '';
    V.$('#exNote').innerHTML = note ? `<div class="note">${note}</div>` : '';
    showStep(); renderFP();
    try { cur.sim = cur.r ? ex.sim(p, cur.r) : null; } catch (e) { console.error(e); cur.sim = null; }
    fillGP();
  };
  now ? run() : (rcT = setTimeout(run, 70));
}

function showStep() {
  const { ex, p, r } = cur; const b = V.$('#sbody'); if (!b) return;
  V.$$('#steps button').forEach((x, i) => { x.classList.toggle('on', !cur.all && i === cur.step); x.classList.toggle('done', cur.all || i < cur.step); });
  V.$('#prev').disabled = cur.step === 0; V.$('#next').disabled = cur.step === 5; V.$('#all').textContent = cur.all ? 'خطوة بخطوة' : 'عرض الحل كاملًا';
  if (!r) { b.innerHTML = '<p class="bad">هذه القيم غير صالحة فيزيائيًا (تحقق من القيم الصفرية أو السالبة).</p>'; return; }
  const steps = cur.all ? [0, 1, 2, 3, 4, 5] : [cur.step];
  b.innerHTML = steps.map(i => `<h3>الخطوة ${i + 1}: ${ST[i]}</h3>` + stepHTML(i)).join('');
  b.style.animation = 'none'; b.offsetHeight; b.style.animation = '';
  renderFP();
}
function stepHTML(i) {
  const { ex, p, r } = cur;
  if (i === 0) return `<table class="restab"><tr><th>الرمز</th><th>الكمية</th><th class="vh">القيمة</th><th>الوحدة</th></tr>${ex.inputs.map(inp => {
    if (inp.type === 'sel') return `<tr><td></td><td>${V.esc(inp.label)}</td><td class="v">${V.esc(inp.opts.find(o => o[0] === p[inp.k])[1])}</td><td></td></tr>`;
    const chg = !ex.lab && p[inp.k] !== inp.v; return `<tr><td>${V.tex(inp.tex)}</td><td>${V.esc(inp.label)}${chg ? ' <span class="tag warn">معدّلة</span>' : ''}</td><td class="v">${V.val(p[inp.k], 6)}</td><td>${V.esc(inp.unit)}</td></tr>`; }).join('')}</table>`;
  if (i === 1) return `<p class="meaning">${ex.required}</p>`;
  if (i === 2) return '<p class="meaning">هذه هي المعادلات النهائية التي نحتاجها بالترتيب الذي سنستخدمها به، مع متى تُستخدم كل واحدة:</p>' + ex.eqs.map((id, n) => { const q = V.EQ[id]; return `<div class="eqline"><span class="lab">${n + 1}. ${V.esc(q.name)} — ${V.esc(q.use)}</span>${V.texd(q.tex)}</div>`; }).join('');
  if (i === 3) return ex.subs(p, r).map((s, n) => Array.isArray(s) ? `<div class="subst"><p><span class="sn">${n + 1}</span>${s[0]}</p><div class="eqline">${V.texd(s[1])}</div></div>` : `<div class="eqline">${V.texd(s)}</div>`).join('');
  if (i === 4) { const rows = ex.results(p, r); const hasS = rows.some(x => x[3] !== undefined);
    return `<table class="restab"><tr><th>الكمية</th><th class="vh">المحسوبة</th><th>الوحدة</th>${hasS ? '<th class="vh">قيمة الشريحة</th>' : ''}</tr>${rows.map(([l, v, u, s]) => {
      const vv = typeof v === 'number' ? V.val(v, 6) : V.esc(v); const lab = /\\|[_^]/.test(l) ? V.tex(l) : V.esc(l);
      let sv = ''; if (hasS) { if (s === undefined) sv = '<td class="sv"></td>'; else { const ok = typeof v === 'number' && Math.abs(v - s) <= slideTol(s); sv = `<td class="sv">${V.fmt(s, 6)} <span class="${ok ? 'ok' : 'warn'}">${ok ? '✓' : 'Δ'}</span></td>`; } }
      return `<tr><td>${lab}</td><td class="v">${vv}</td><td>${V.esc(u)}</td>${sv}</tr>`; }).join('')}</table>${hasS ? '<p class="src" style="margin-top:8px">✓ تطابق الشريحة ضمن التقريب · Δ تختلف (غيّرت قيمة، أو راجع الملاحظة أعلاه)</p>' : ''}`; }
  if (i === 5) return `<div class="meaning">${ex.meaning(p, r)}</div><p class="src">افتح لوحة الرسوم لترى الاستجابة تتغير وأنت تحرك المؤشرات.</p>`;
}
/* tolerance = half a unit in the last digit printed on the slide + 0.2 % */
function slideTol(s) { const str = String(s), m = /^-?\d*\.?(\d*)(?:e([-+]?\d+))?$/i.exec(str); const dec = m ? (m[1] || '').length - (+(m[2] || 0)) : 4; return 0.5 * Math.pow(10, -dec) * 1.0001 + 0.002 * Math.abs(s); }
function renderFP() {
  const { ch, ex } = cur; const el = V.$('#fpl'); if (!el) return;
  const ids = [...new Set(ex.eqs.concat(ch.eqs))]; const hl = cur.all || cur.step >= 2 ? new Set(ex.eqs) : new Set();
  const openIds = new Set(V.$$('#fpl details[open]').map(d => d.dataset.id));
  const first = !el.children.length;
  el.innerHTML = ids.map((id, n) => { const q = V.EQ[id]; const used = ex.eqs.includes(id);
    return `<details data-id="${id}" class="${hl.has(id) ? 'hl' : ''}" ${(first ? used : openIds.has(id)) ? 'open' : ''}><summary><span class="n">${used ? ex.eqs.indexOf(id) + 1 : '·'}</span><span class="nm">${V.esc(q.name)}</span>${used ? '<span class="tag cy">مستخدمة هنا</span>' : ''}<span class="tag">${q.src}</span></summary>
      <div class="eqb">${V.texd(q.tex)}<div class="src">${V.esc(q.use)}</div>${q.vars.length ? `<table>${q.vars.map(v => `<tr><td>${V.tex(v[0])}</td><td>${/\\/.test(v[1]) ? V.tex(v[1]) : V.esc(v[1])}</td><td>${V.esc(v[2])}</td></tr>`).join('')}</table>` : ''}</div></details>`; }).join('');
}

/* ---------------- Graph panel ---------------- */
let gpEl = null, gpTab = null, anim = null, plots = [];
function buildGP() {
  if (gpEl) { gpEl.remove(); gpTab.remove(); }
  plots.forEach(p => p.ro.disconnect()); plots = [];
  gpEl = V.h(`<aside class="gp" aria-label="Graph panel"><div class="gp-grip" title="Drag to resize"></div>
    <div class="gp-h"><b>المحاكاة والرسوم</b><span class="sp"></span><button class="btn sm ghost" id="gpSide" title="انقل اللوحة للجهة الأخرى">⇄ الجهة</button><button class="x" id="gpClose" aria-label="إغلاق">×</button></div>
    <div class="gp-b"><div class="simbox" id="simbox"></div>
      <div class="simctl"><button class="btn sm" id="play">❚❚ إيقاف</button><input type="range" id="scrub" min="0" max="1000" value="0" style="flex:1" aria-label="Time"><select id="spd" aria-label="Speed"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></div>
      <div class="params" id="gparams"></div><div class="explain" id="gexpl"></div><div id="gplots"></div></div></aside>`);
  gpTab = V.h('<button class="gp-tab">الرسوم والمحاكاة</button>');
  document.body.append(gpEl, gpTab);
  gpTab.onclick = () => setGP(true); V.$('#gpClose', gpEl).onclick = () => setGP(false);
  V.$('#gpSide', gpEl).onclick = () => { V.gp.side = V.gp.side === 'right' ? 'left' : 'right'; setGP(true); };
  anim = new V.Anim(V.$('#simbox', gpEl));
  const scrub = V.$('#scrub', gpEl), play = V.$('#play', gpEl);
  anim.cb = (t) => { plots.forEach(pl => pl.cursor(t)); if (!scrub._drag) scrub.value = Math.round(t / anim.T * 1000); };
  scrub.addEventListener('pointerdown', () => scrub._drag = true); scrub.addEventListener('pointerup', () => scrub._drag = false);
  scrub.addEventListener('input', () => { anim.playing = false; play.textContent = '▶ تشغيل'; anim.seek(scrub.value / 1000 * anim.T); });
  play.onclick = () => { anim.playing = !anim.playing; play.textContent = anim.playing ? '❚❚ إيقاف' : '▶ تشغيل'; };
  V.$('#spd', gpEl).onchange = e => anim.speedMul = +e.target.value;
  // resize grip
  const grip = V.$('.gp-grip', gpEl); let dr = null;
  grip.addEventListener('pointerdown', e => { dr = { x: e.clientX, w: gpEl.offsetWidth }; grip.setPointerCapture(e.pointerId); });
  grip.addEventListener('pointermove', e => { if (!dr) return; const dx = (e.clientX - dr.x) * (V.gp.side === 'right' ? -1 : 1); V.gp.width = Math.max(340, Math.min(innerWidth * 0.9, dr.w + dx)); gpEl.style.width = V.gp.width + 'px'; document.body.style.setProperty('--gpw', V.gp.width + 'px'); });
  grip.addEventListener('pointerup', () => dr = null);
  gpEl.style.width = Math.min(V.gp.width, innerWidth * 0.96) + 'px'; document.body.style.setProperty('--gpw', V.gp.width + 'px');
  setGP(V.gp.open);
}
function setGP(open) {
  V.gp.open = open; const L = V.gp.side === 'left';
  gpEl.classList.toggle('left', L); gpEl.classList.toggle('closed', !open);
  gpTab.classList.toggle('left', L); gpTab.style.display = open ? 'none' : '';
  document.body.classList.toggle('gp-open-right', open && !L); document.body.classList.toggle('gp-open-left', open && L);
}
function fillGP() {
  const s = cur.sim; const host = V.$('#gplots', gpEl);
  if (!s) { host.innerHTML = '<p class="bad">لا توجد محاكاة لهذه القيم.</p>'; return; }
  anim.set(s.scene);
  V.$('#gparams', gpEl).innerHTML = (s.params || []).map(([k, v]) => `<div>${V.esc(k)}<b>${V.esc(String(v))}</b></div>`).join('');
  const ex = V.$('#gexpl', gpEl); const txt = s.explain || ''; ex.style.display = txt ? '' : 'none'; ex.textContent = txt;
  // reuse plot hosts when count matches
  if (plots.length !== s.plots.length) { plots.forEach(p => p.destroy()); host.innerHTML = s.plots.map(() => '<div class="plotwrap"></div>').join(''); plots = V.$$('.plotwrap', host).map(h => new V.Plot(h)); }
  s.plots.forEach((sp, i) => plots[i].set(sp));
}
V.leaveChapter = () => { if (gpEl) { gpEl.remove(); gpTab.remove(); gpEl = null; plots = []; } document.body.classList.remove('gp-open-right', 'gp-open-left'); };
