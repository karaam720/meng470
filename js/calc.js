/* calc.js — آلة حاسبة علمية بأسلوب Casio: SHIFT و ALPHA، متغيرات A–F و X و Y و M، STO/RCL، CALC، SOLVE، ENG، S⇔D */
'use strict';
(() => {
  const VARS = ['A', 'B', 'C', 'D', 'E', 'F', 'X', 'Y', 'M'];
  const C = V.calc = { deg: false, ans: 0, v: {}, disp: 'norm', frac: false, last: null };
  VARS.forEach(k => C.v[k] = 0);
  try { const s = JSON.parse(localStorage.getItem('meng470-calc') || 'null'); if (s) { Object.assign(C.v, s.v || {}); C.ans = +s.ans || 0; C.deg = !!s.deg; } } catch (e) { }
  const save = () => { try { localStorage.setItem('meng470-calc', JSON.stringify({ v: C.v, ans: C.ans, deg: C.deg })); } catch (e) { } };

  /* ---------- المحلل (آمن، بدون eval) ---------- */
  const isVar = ch => VARS.includes(ch) || ch === 'x' || ch === 'y';
  const vname = ch => ch === 'x' ? 'X' : ch === 'y' ? 'Y' : ch;
  V.evalExpr = (src, over) => {
    const s = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/−/g, '-').replace(/⁻¹/g, '^(-1)').replace(/²/g, '^2').replace(/³/g, '^3');
    const val = k => (over && k in over) ? over[k] : C.v[k];
    let i = 0;
    const peek = () => s[i], ws = () => { while (s[i] === ' ') i++; };
    const D = C.deg ? Math.PI / 180 : 1;
    const fns = { sin: x => Math.sin(x * D), cos: x => Math.cos(x * D), tan: x => Math.tan(x * D), asin: x => Math.asin(x) / D, acos: x => Math.acos(x) / D, atan: x => Math.atan(x) / D,
      sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, cbrt: Math.cbrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs,
      root: (n, x) => { if (x === undefined) throw Error('root(n, x)'); return x < 0 && Math.round(n) % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n); } };
    const consts = { pi: Math.PI, ans: () => C.ans };
    function expr() { let v = term(); ws(); while (peek() === '+' || peek() === '-') { const o = s[i++]; const r = term(); v = o === '+' ? v + r : v - r; ws(); } return v; }
    function term() { let v = unary(); ws(); while (peek() === '*' || peek() === '/' || (peek() && /[a-z(]/i.test(peek()))) { let o = '*'; if (peek() === '*' || peek() === '/') o = s[i++]; const r = unary(); v = o === '*' ? v * r : v / r; ws(); } return v; }
    function unary() { ws(); if (peek() === '-') { i++; return -unary(); } if (peek() === '+') { i++; return unary(); } return pow(); }
    function pow() { let b = post(); ws(); if (peek() === '^') { i++; const e = unary(); return Math.pow(b, e); } return b; }
    function post() { let v = atom(); ws(); while (peek() === '!') { i++; if (v < 0 || v % 1) throw Error('المضروب لأعداد صحيحة موجبة فقط'); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; ws(); } return v; }
    function args() { ws(); if (peek() !== '(') return [unary()]; i++; const a = [expr()]; ws(); while (peek() === ',') { i++; a.push(expr()); ws(); } if (peek() !== ')') throw Error('ينقص قوس )'); i++; return a; }
    function atom() {
      ws();
      if (peek() === '(') { i++; const v = expr(); ws(); if (peek() !== ')') throw Error('ينقص قوس )'); i++; return v; }
      const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(s.slice(i));
      if (m) { i += m[0].length; return parseFloat(m[0]); }
      const w = /^[a-zA-Z]+/.exec(s.slice(i));
      if (w) {
        const word = w[0], n = word.toLowerCase();
        if (word.length > 1 && fns[n]) { i += word.length; return fns[n](...args()); }
        if (word.length > 1 && n in consts) { i += word.length; const c = consts[n]; return typeof c === 'function' ? c() : c; }
        // حرف واحد: متغير أو ثابت
        const ch = word[0]; i++;
        if (ch === 'e') return Math.E;
        if (ch === 'g') return 9.81;
        if (isVar(ch)) return val(vname(ch));
        throw Error('غير معروف: ' + word);
      }
      if (peek() === '=') throw Error('للمعادلات استخدم SOLVE');
      throw Error('صيغة غير صحيحة');
    }
    const v = expr(); ws(); if (i < s.length) throw Error('صيغة غير صحيحة'); return v;
  };
  const varsIn = s => { const out = new Set(); String(s).replace(/[a-zA-Z]+/g, w => { const n = w.toLowerCase(); if (w.length > 1 && (n === 'pi' || n === 'ans' || /^(a?(sin|cos|tan)h?|sqrt|cbrt|ln|log|exp|abs|root)$/.test(n))) return w; for (const ch of w) if (isVar(ch)) out.add(vname(ch)); return w; }); return [...out].sort((a, b) => VARS.indexOf(a) - VARS.indexOf(b)); };

  /* ---------- SOLVE: نيوتن مع عدة نقاط بداية ---------- */
  const solve = (src, x0) => {
    const parts = src.split('='); if (parts.length > 2) throw Error('علامة = واحدة فقط');
    const f = x => { const o = { X: x }; return parts.length === 2 ? V.evalExpr(parts[0], o) - V.evalExpr(parts[1], o) : V.evalExpr(parts[0], o); };
    const starts = [x0, 1, -1, 10, -10, 0.1, 100, -100, 0.01, 1000];
    for (const s0 of starts) {
      let x = s0;
      for (let k = 0; k < 200; k++) {
        const fx = f(x); if (!Number.isFinite(fx)) break;
        const h = 1e-6 * Math.max(1, Math.abs(x)), d = (f(x + h) - f(x - h)) / (2 * h);
        if (!Number.isFinite(d) || d === 0) break;
        const nx = x - fx / d; if (Math.abs(nx - x) <= 1e-13 * Math.max(1, Math.abs(nx))) { x = nx; break; } x = nx;
      }
      const r = f(x); if (Number.isFinite(r) && Math.abs(r) < 1e-8 * Math.max(1, Math.abs(f(x + 1)))) return { x, r };
    }
    throw Error('ما لقيت حلًا؛ جرّب قيمة بداية ثانية لـ X');
  };

  /* ---------- عرض النتيجة: عادي / ENG / كسر ---------- */
  const sup = n => String(n).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
  const toFrac = x => {
    if (!Number.isFinite(x) || Number.isInteger(x)) return null;
    let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
    for (let n = 0; n < 30; n++) { const a = Math.floor(b); [h1, h0] = [a * h1 + h0, h1]; [k1, k0] = [a * k1 + k0, k1]; if (k1 > 100000) return null; if (Math.abs(x - h1 / k1) < 1e-10 * Math.max(1, Math.abs(x))) return `${h1}⁄${k1}`; b = 1 / (b - a); if (!Number.isFinite(b)) break; }
    return null;
  };
  const show = r => {
    if (typeof r !== 'number' || !Number.isFinite(r)) return String(r === Infinity || r === -Infinity ? 'ما لا نهاية' : 'غير معرّف');
    if (C.frac) { const f = toFrac(r); if (f) return f; }
    if (C.disp === 'eng' && r !== 0) { const e = Math.floor(Math.log10(Math.abs(r)) / 3) * 3 + C.engShift; return `${+(r / 10 ** e).toPrecision(10)}×10${sup(e)}`; }
    const a = Math.abs(r); if (a !== 0 && (a >= 1e10 || a < 1e-9)) { const e = Math.floor(Math.log10(a)); return `${+(r / 10 ** e).toPrecision(10)}×10${sup(e)}`; }
    return String(+r.toPrecision(10));
  };
  C.engShift = 0;

  /* ---------- لوحة المفاتيح ---------- */
  // [main label, main action, [shift label, action], [alpha label, action], class]
  const K = (l, a, s, al, cls) => ({ l, a, s, al, cls });
  const TOP = [
    K('SHIFT', '#shift', null, null, 'shift'), K('ALPHA', '#alpha', null, null, 'alpha'), K('◀', '#left', null, null, 'nav'), K('▶', '#right', null, null, 'nav'),
    K('DRG', '#drg', ['MEM', '#mem'], null, 'fn'), K('CALC', '#calc', ['SOLVE', '#solve'], ['=', '='], 'fn'),
    K('x⁻¹', '^(-1)', ['x!', '!']), K('√', 'sqrt('), K('∛', 'cbrt(', ['ˣ√', 'root(']), K('x²', '^2', ['x³', '^3']), K('xʸ', '^', ['10ˣ', '10^(']), K('ln', 'ln(', ['eˣ', 'e^(']),
    K('(−)', '-', null, ['A', 'A']), K('log', 'log(', ['abs', 'abs('], ['B', 'B']), K('sin', 'sin(', ['sin⁻¹', 'asin('], ['C', 'C']), K('cos', 'cos(', ['cos⁻¹', 'acos('], ['D', 'D']), K('tan', 'tan(', ['tan⁻¹', 'atan('], ['E', 'E']), K('RCL', '#rcl', ['STO', '#sto'], ['F', 'F']),
    K('(', '(', ['hyp', '#hyp']), K(')', ')', [',', ',']), K('X', 'X', null, ['x', 'X'], 'var'), K('Y', 'Y', null, ['y', 'Y'], 'var'), K('ENG', '#eng', ['←ENG', '#engb']), K('M+', '#mplus', ['M−', '#mminus'], ['M', 'M']),
  ];
  const PAD = [
    K('7', '7'), K('8', '8'), K('9', '9'), K('DEL', '#del', ['CLR', '#clr'], null, 'del'), K('AC', '#ac', ['OFF', '#off'], null, 'del'),
    K('4', '4'), K('5', '5'), K('6', '6'), K('×', '*', null, null, 'op'), K('÷', '/', null, null, 'op'),
    K('1', '1'), K('2', '2'), K('3', '3'), K('+', '+', null, null, 'op'), K('−', '-', null, null, 'op'),
    K('0', '0'), K('.', '.', ['S⇔D', '#sd']), K('×10ˣ', '*10^(', ['π', 'pi'], ['e', '#econst']), K('Ans', 'ans', ['g', 'g']), K('=', '#eq', null, null, 'eq'),
  ];
  const keyHTML = (k, i, grp) => `<button type="button" data-g="${grp}" data-i="${i}" class="${k.cls || ''}">${k.s || k.al ? `<span class="kl">${k.s ? `<i class="ks">${k.s[0]}</i>` : '<i></i>'}${k.al ? `<i class="ka">${k.al[0]}</i>` : '<i></i>'}</span>` : ''}<b>${k.l}</b></button>`;

  V.initCalc = () => {
    const el = V.$('#calc');
    el.innerHTML = `<div class="calc-h" id="calcDrag"><b>الآلة الحاسبة العلمية</b><button class="x" id="calcHelpB" type="button" aria-label="شرح المفاتيح" title="شرح المفاتيح">?</button><button class="x" id="calcClose" type="button" aria-label="إغلاق">×</button></div>
      <div class="lcd" dir="ltr">
        <div class="ind"><span id="iS">S</span><span id="iA">A</span><span id="iM">M</span><span id="iSto"></span><span class="sp"></span><span id="iEng"></span><span id="iDeg"></span></div>
        <div class="calc-hist" id="calcHist"></div>
        <input class="calc-in" id="calcIn" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="مثال: sqrt(4000/10)">
        <div class="calc-out" id="calcOut">0</div>
      </div>
      <div class="calc-ask" id="calcAsk" hidden></div>
      <div class="calc-mem" id="calcMem" hidden dir="ltr"></div>
      <div class="calc-keys top" dir="ltr">${TOP.map((k, i) => keyHTML(k, i, 't')).join('')}</div>
      <div class="calc-keys pad" dir="ltr">${PAD.map((k, i) => keyHTML(k, i, 'p')).join('')}</div>
      <div class="calc-help" id="calcHelp" hidden>
        <p><b class="ks">SHIFT</b> ثم مفتاح = الوظيفة المكتوبة بالأصفر فوقه. <b class="ka">ALPHA</b> ثم مفتاح = المتغير المكتوب بالأحمر (A–F و M).</p>
        <p><b>تخزين قيمة:</b> SHIFT ثم RCL (STO) ثم المتغير. مثال: احسب 2·√(k/m) ثم STO ثم X.</p>
        <p><b>CALC:</b> اكتب تعبيرًا فيه X و Y مثل <code>X^2+3Y</code> واضغط CALC، يطلب قيمها ويحسب.</p>
        <p><b>SOLVE:</b> اكتب معادلة فيها X مثل <code>sqrt(4000/X)=20</code> ثم SHIFT ثم CALC. قيمة X الحالية هي نقطة البداية.</p>
        <p><b>ENG:</b> يعرض الأس بمضاعفات 3 (كيلو، ميلي…). <b>S⇔D:</b> يحوّل الناتج بين كسر وعدد عشري. <b>DRG:</b> درجات أو راديان.</p>
        <p>تقدر تكتب من لوحة المفاتيح بعد. والقيم المسطّرة في الصفحة تنضاف هنا لما تضغطها.</p>
      </div>`;
    const inp = V.$('#calcIn'), hist = V.$('#calcHist'), out = V.$('#calcOut'), ask = V.$('#calcAsk'), mem = V.$('#calcMem');
    let mod = '', pend = '', fresh = false;  // mod: shift|alpha, pend: sto|rcl
    const ind = () => {
      V.$('#iS').classList.toggle('on', mod === 'shift'); V.$('#iA').classList.toggle('on', mod === 'alpha'); el.dataset.mod = mod;
      V.$('#iM').classList.toggle('on', C.v.M !== 0); V.$('#iSto').textContent = pend === 'sto' ? 'STO →' : pend === 'rcl' ? 'RCL →' : '';
      V.$('#iDeg').textContent = C.deg ? 'D' : 'R'; V.$('#iEng').textContent = C.disp === 'eng' ? 'ENG' : C.frac ? 'a⁄b' : '';
    };
    const ins = t => { if (fresh) { fresh = false; inp.value = /^[-+*/^!)]|^\*10/.test(t) ? 'ans' : ''; inp.setSelectionRange(inp.value.length, inp.value.length); } const p = inp.selectionStart ?? inp.value.length, q = inp.selectionEnd ?? p; inp.value = inp.value.slice(0, p) + t + inp.value.slice(q); const c = p + t.length; inp.setSelectionRange(c, c); preview(); };
    const err = m => { out.textContent = 'خطأ: ' + m; out.classList.add('bad'); };
    const result = (r, label) => {
      C.ans = r; C.last = r; save();
      const d = document.createElement('div'); d.textContent = `${label} = ${show(r)}`; d.onclick = () => { inp.value = String(+r.toPrecision(12)); preview(); }; hist.appendChild(d); hist.scrollTop = 1e9;
      out.textContent = show(r); out.classList.remove('bad'); out.classList.add('done'); fresh = true;
    };
    const preview = () => {
      out.classList.remove('done');
      if (!inp.value.trim()) { out.textContent = C.last == null ? '0' : show(C.last); out.classList.remove('bad'); return; }
      if (inp.value.includes('=')) { out.textContent = '… اضغط SHIFT ثم CALC للحل'; out.classList.remove('bad'); return; }
      try { out.textContent = show(V.evalExpr(inp.value)); out.classList.remove('bad'); } catch (e) { out.textContent = '…'; out.classList.remove('bad'); }
    };
    V.calcPreview = preview;
    const run = () => {
      ask.hidden = true; if (!inp.value.trim()) return;
      try { const r = V.evalExpr(inp.value); result(r, inp.value); C.engShift = 0; } catch (e) { err(e.message); }
    };
    const current = () => { if (inp.value.trim() && !inp.value.includes('=')) { const r = V.evalExpr(inp.value); return r; } return C.last != null ? C.last : C.ans; };
    const memShow = () => { mem.innerHTML = VARS.map(k => `<button type="button" data-v="${k}"><b>${k}</b> = ${V.esc(show(C.v[k]))}</button>`).join(''); };
    const storeTo = k => { try { const r = current(); C.v[k] = r; save(); result(r, `→ ${k}`); if (!mem.hidden) memShow(); } catch (e) { err(e.message); } };
    const askVars = (vs, then, title) => {
      ask.innerHTML = `<div class="ask-t">${title}</div>${vs.map(k => `<label>${k} = <input type="text" inputmode="decimal" data-k="${k}" value="${+C.v[k].toPrecision(10)}"></label>`).join('')}<div class="ask-b"><button type="button" class="btn sm pri" id="askGo">${title.includes('SOLVE') ? 'حل' : 'احسب'}</button><button type="button" class="btn sm ghost" id="askNo">إلغاء</button></div>`;
      ask.hidden = false; const f = ask.querySelector('input'); if (f) { f.focus(); f.select(); }
      const go = () => { try { ask.querySelectorAll('input').forEach(x => { const v = V.evalExpr(x.value || '0'); C.v[x.dataset.k] = v; }); save(); ask.hidden = true; then(); } catch (e) { err(e.message); } };
      V.$('#askGo').onclick = go; V.$('#askNo').onclick = () => { ask.hidden = true; inp.focus(); };
      ask.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } if (e.key === 'Escape') { ask.hidden = true; inp.focus(); } };
    };
    const doCalc = () => {
      const s = inp.value.trim(); if (!s) return; if (s.includes('=')) return err('للمعادلات استخدم SHIFT ثم CALC (SOLVE)');
      const vs = varsIn(s); if (!vs.length) return run();
      askVars(vs, () => { try { result(V.evalExpr(s), s); } catch (e) { err(e.message); } }, 'CALC: أدخل القيم');
    };
    const doSolve = () => {
      const s = inp.value.trim(); if (!s) return err('اكتب معادلة فيها X أولًا');
      if (!varsIn(s).includes('X')) return err('المعادلة لازم يكون فيها المتغير X');
      const others = varsIn(s).filter(k => k !== 'X');
      askVars(['X', ...others], () => {
        try { const { x, r } = solve(s, C.v.X); C.v.X = x; save(); result(x, `${s} ⇒ X`); out.textContent = `X = ${show(x)}`; const d = document.createElement('div'); d.className = 'lr'; d.textContent = `L−R = ${show(+r.toPrecision(3))}`; hist.appendChild(d); hist.scrollTop = 1e9; }
        catch (e) { err(e.message); }
      }, 'SOLVE: قيمة البداية لـ X' + (others.length ? ' وباقي المتغيرات' : ''));
    };
    const act = a => {
      if (!a.startsWith('#')) {
        if (pend && VARS.includes(a)) { const p = pend; pend = ''; if (p === 'sto') storeTo(a); else ins(String(+C.v[a].toPrecision(12))); ind(); return; }
        pend = ''; return ins(a);
      }
      switch (a) {
        case '#shift': mod = mod === 'shift' ? '' : 'shift'; ind(); return 'keep';
        case '#alpha': mod = mod === 'alpha' ? '' : 'alpha'; ind(); return 'keep';
        case '#left': { const p = Math.max(0, (inp.selectionStart ?? 0) - 1); inp.setSelectionRange(p, p); break; }
        case '#right': { const p = Math.min(inp.value.length, (inp.selectionEnd ?? 0) + 1); inp.setSelectionRange(p, p); break; }
        case '#drg': C.deg = !C.deg; save(); preview(); break;
        case '#mem': mem.hidden = !mem.hidden; if (!mem.hidden) memShow(); break;
        case '#calc': doCalc(); break;
        case '#solve': doSolve(); break;
        case '#sto': pend = 'sto'; break;
        case '#rcl': pend = 'rcl'; break;
        case '#eng': if (C.disp === 'eng') C.engShift += 3; else { C.disp = 'eng'; C.frac = false; C.engShift = 0; } preview(); break;
        case '#engb': if (C.disp === 'eng') C.engShift -= 3; else { C.disp = 'eng'; C.frac = false; C.engShift = 0; } preview(); break;
        case '#sd': C.frac = !C.frac; C.disp = 'norm'; C.engShift = 0; preview(); break;
        case '#mplus': case '#mminus': try { const r = current(); C.v.M += a === '#mplus' ? r : -r; save(); result(C.v.M, a === '#mplus' ? 'M+' : 'M−'); if (!mem.hidden) memShow(); } catch (e) { err(e.message); } break;
        case '#hyp': ins('sinh('); break;
        case '#econst': ins('e'); break;
        case '#del': { fresh = false; const p = inp.selectionStart ?? inp.value.length, q = inp.selectionEnd ?? p; if (p !== q) { inp.value = inp.value.slice(0, p) + inp.value.slice(q); inp.setSelectionRange(p, p); } else if (p > 0) { const m = /(asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|root|sin|cos|tan|log|abs|exp|ln)\($|ans$|pi$/.exec(inp.value.slice(0, p)); const n = m ? m[0].length : 1; inp.value = inp.value.slice(0, p - n) + inp.value.slice(p); inp.setSelectionRange(p - n, p - n); } preview(); break; }
        case '#ac': fresh = false; inp.value = ''; ask.hidden = true; pend = ''; C.disp = 'norm'; C.frac = false; C.engShift = 0; C.last = null; preview(); break;
        case '#clr': VARS.forEach(k => C.v[k] = 0); C.ans = 0; hist.innerHTML = ''; save(); if (!mem.hidden) memShow(); out.textContent = 'تم مسح الذاكرة'; break;
        case '#off': el.hidden = true; break;
        case '#eq': if (pend) { pend = ''; break; } if (inp.value.includes('=')) { doSolve(); break; } run(); break;
      }
    };
    el.querySelectorAll('.calc-keys').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const k = (b.dataset.g === 't' ? TOP : PAD)[+b.dataset.i];
      let a = k.a; if (mod === 'shift' && k.s) a = k.s[1]; else if (mod === 'alpha' && k.al) a = k.al[1];
      const keep = act(a); if (keep !== 'keep') { mod = ''; ind(); }
      if (ask.hidden && a !== '#off') inp.focus({ preventScroll: true });
    }));
    mem.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) ins(b.dataset.v); });
    inp.addEventListener('input', () => { if (fresh) { fresh = false; } preview(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); act('#eq'); } if (e.key === 'Escape') el.hidden = true; });
    V.$('#calcBtn').onclick = () => { el.hidden = !el.hidden; if (!el.hidden) inp.focus(); };
    V.$('#calcClose').onclick = () => el.hidden = true;
    V.$('#calcHelpB').onclick = () => { V.$('#calcHelp').hidden = !V.$('#calcHelp').hidden; };
    const hd = V.$('#calcDrag'); let d = null;
    hd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(); d = { dx: e.clientX - r.left, dy: e.clientY - r.top }; hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', e => { if (!d) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d.dx)) + 'px'; el.style.top = Math.max(50, Math.min(innerHeight - 60, e.clientY - d.dy)) + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; });
    hd.addEventListener('pointerup', () => d = null);
    ind(); preview();
  };
  V._calc = { solve, show, toFrac, varsIn };
})();
