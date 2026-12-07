/* sensor.js — قِس الاهتزاز بجوالك: تحليل ملف تسارع (CSV) من تطبيق phyphox أو غيره */
'use strict';
(() => {
  const f = (x, d = 3) => V.fmt(x, d);

  /* ---------- قراءة CSV ---------- */
  const parseCSV = (txt) => {
    const lines = txt.replace(/\r/g, '').split('\n').filter(l => l.trim());
    if (lines.length < 20) throw 'الملف قصير جدًا: يلزم 20 سطرًا على الأقل.';
    const first = lines[0];
    const del = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
    const split = l => l.split(del).map(s => s.trim().replace(/^"|"$/g, ''));
    const num = s => { if (del !== ',' ) s = s.replace(',', '.'); const v = parseFloat(s); return Number.isFinite(v) ? v : NaN; };
    let head = split(lines[0]); let start = 1;
    if (head.every(h => Number.isFinite(num(h)))) { head = head.map((_, i) => i === 0 ? 'Time' : 'col ' + i); start = 0; }
    const rows = [];
    for (let i = start; i < lines.length; i++) { const r = split(lines[i]).map(num); if (r.length >= 2 && Number.isFinite(r[0]) && Number.isFinite(r[1])) rows.push(r); }
    if (rows.length < 20) throw 'لم أجد أعمدة أرقام كافية في الملف.';
    const nc = Math.min(head.length, ...rows.slice(0, 50).map(r => r.length));
    const cols = []; for (let c = 0; c < nc; c++) cols.push(Float64Array.from(rows, r => r[c]));
    return { head: head.slice(0, nc), cols };
  };

  /* ---------- إعادة أخذ العينات بشكل منتظم + FFT ---------- */
  const uniform = (t, y) => {
    const n = t.length, T = t[n - 1] - t[0]; const dtm = T / (n - 1);
    const N = Math.min(1 << 16, 1 << Math.ceil(Math.log2(n))), dt = T / (N - 1);
    const tu = new Float64Array(N), yu = new Float64Array(N); let j = 0;
    for (let i = 0; i < N; i++) { const ti = t[0] + i * dt; while (j < n - 2 && t[j + 1] < ti) j++; const a = t[j], b = t[j + 1]; const w = b > a ? (ti - a) / (b - a) : 0; tu[i] = ti - t[0]; yu[i] = y[j] + (y[j + 1] - y[j]) * Math.max(0, Math.min(1, w)); }
    return { t: tu, y: yu, dt, fsRaw: 1 / dtm };
  };
  const fft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  };
  const spectrum = (y, dt) => {
    const N = y.length, re = new Float64Array(N), im = new Float64Array(N); let ws = 0;
    for (let i = 0; i < N; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); re[i] = y[i] * w; ws += w; }
    fft(re, im); const M = N / 2, fr = new Float64Array(M), A = new Float64Array(M);
    for (let k = 0; k < M; k++) { fr[k] = k / (N * dt); A[k] = 2 * Math.hypot(re[k], im[k]) / ws; }
    return { fr, A };
  };
  const peakFreq = (S, fmin) => {
    let k0 = 1; while (k0 < S.fr.length && S.fr[k0] < fmin) k0++;
    let kb = k0; for (let k = k0; k < S.fr.length - 1; k++) if (S.A[k] > S.A[kb]) kb = k;
    const a = S.A[kb - 1] || 0, b = S.A[kb], c = S.A[kb + 1] || 0, den = a - 2 * b + c, p = den ? 0.5 * (a - c) / den : 0;
    return { f: S.fr[kb] + p * (S.fr[1] - S.fr[0]), A: b - 0.25 * (a - c) * p };
  };
  /* تخامد حر: قمم متتالية تتناقص → التناقص اللوغاريتمي */
  const decay = (t, y, fp) => {
    let im = 0; for (let i = 0; i < y.length; i++) if (Math.abs(y[i]) > Math.abs(y[im])) im = i;
    const per = 1 / fp, dt = t[1] - t[0], half = Math.max(1, Math.round(per * 0.35 / dt)), pk = [];
    for (let i = im; i < y.length - half && pk.length < 40; i++) {
      let ok = y[i] > 0; for (let j = Math.max(0, i - half); ok && j <= i + half; j++) if (y[j] > y[i]) ok = false;
      if (ok) { pk.push({ t: t[i], y: y[i] }); i += half; }
    }
    const use = []; for (const p of pk) { if (p.y < 0.1 * pk[0].y) break; use.push(p); }
    if (use.length < 4) return null;
    let dec = 0; for (let i = 1; i < use.length; i++) if (use[i].y < use[i - 1].y) dec++;
    if (dec / (use.length - 1) < 0.75 || use[use.length - 1].y > 0.7 * use[0].y) return null;
    const n = use.length, xs = use.map((_, i) => i), ls = use.map(p => Math.log(p.y)), mx = (n - 1) / 2, my = ls.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ls[i] - my); sxx += (x - mx) ** 2; });
    const delta = -sxy / sxx; if (!(delta > 0)) return null;
    const zeta = delta / Math.sqrt(4 * Math.PI * Math.PI + delta * delta), Td = (use[n - 1].t - use[0].t) / (n - 1);
    return { delta, zeta, wd: 2 * Math.PI / Td, wn: 2 * Math.PI / Td / Math.sqrt(1 - zeta * zeta), pk: use, m: n - 1 };
  };

  /* ---------- بيانات تجريبية مولّدة ---------- */
  const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }; })();
  const DEMO = {
    washer: { name: 'غسالة أثناء العصر (مولّدة)', make() { const t = [], a = []; let tt = 0; for (let i = 0; i < 1600; i++) { tt += 0.01 + rnd() * 0.0016; t.push(tt); a.push(0.9 * Math.sin(2 * Math.PI * 13.3 * tt) + 0.25 * Math.sin(2 * Math.PI * 26.6 * tt + 1) + 0.12 * rnd()); } return { head: ['Time (s)', 'Linear Acceleration z (m/s^2)'], cols: [Float64Array.from(t), Float64Array.from(a)] }; } },
    ruler: { name: 'مسطرة كابولية بعد نقرة (مولّدة)', make() { const t = [], a = []; let tt = 0; for (let i = 0; i < 1000; i++) { tt += 0.005 + rnd() * 0.0006; t.push(tt); const s = tt - 0.6; a.push(s < 0 ? 0.03 * rnd() : 14 * Math.exp(-0.028 * 2 * Math.PI * 9.2 * s) * Math.sin(2 * Math.PI * 9.2 * Math.sqrt(1 - 0.028 ** 2) * s) + 0.08 * rnd()); } return { head: ['Time (s)', 'Linear Acceleration y (m/s^2)'], cols: [Float64Array.from(t), Float64Array.from(a)] }; } },
  };

  let data = null, plots = [];
  V.renderSensor = (app) => {
    plots = [];
    app.innerHTML = `<section class="sTop"><div><h1>قِس الاهتزاز بجوالك</h1>
      <p>جوالك فيه حساس تسارع حقيقي. سجّل به اهتزاز أي شيء حولك، ثم ارفع الملف هنا وشوف التردد السائد والسعة ونسبة التخميد محسوبة بقوانين المادة.</p></div>
      <ol class="sSteps">
        <li><b>نزّل تطبيق phyphox</b><span>مجاني على iPhone وAndroid، من جامعة RWTH آخن.</span></li>
        <li><b>اختر «Acceleration (without g)»</b><span>ثبّت الجوال على الجسم المهتز واضغط ▶ لمدة 5–20 ثانية.</span></li>
        <li><b>صدّر البيانات</b><span>من القائمة ⋮ اختر Export Data ثم CSV (Comma, decimal point).</span></li>
        <li><b>ارفع الملف هنا</b><span>أو جرّب البيانات التجريبية أولًا.</span></li>
      </ol></section>
      <section class="sBench">
        <div class="sIn">
          <label class="drop" id="drop"><input type="file" id="sFile" accept=".csv,.txt,text/csv,text/plain"><b>اسحب ملف CSV هنا أو اضغط للاختيار</b><span>أول عمود = الزمن بالثواني، والأعمدة التالية = التسارع</span></label>
          <div class="sRow"><span>أو جرّب:</span>${Object.entries(DEMO).map(([k, d]) => `<button class="btn sm" data-demo="${k}" type="button">${d.name}</button>`).join('')}</div>
          <div class="sRow" id="sOpts" hidden><label>المحور <select id="sAx"></select></label><label>من <input id="sT0" type="number" step="0.1" min="0" inputmode="decimal"> إلى <input id="sT1" type="number" step="0.1" min="0" inputmode="decimal"> ث</label></div>
          <p class="sErr" id="sErr" role="alert"></p>
        </div>
        <div class="sOut" id="sOut"><div class="sEmpty">ارفع ملفًا أو اختر بيانات تجريبية لتظهر النتائج هنا.</div></div>
      </section>
      <section class="sIdeas"><h2>تجارب تقدر تسويها</h2><div class="sGrid">
        <div><b>الغسالة أثناء العصر</b><p>حط الجوال فوقها. التردد السائد يساوي سرعة الحلة تقريبًا (مثلًا 800 rpm ≈ 13.3 Hz) — مثال حي على اللاتوازن الدوار في الفصل 7.</p></div>
        <div><b>مسطرة على طرف الطاولة</b><p>ثبّت الجوال بشريط لاصق قرب طرفها الحر، ثم انقرها مرة واحدة. تحصل على اهتزاز حر متخامد وتقيس ζ بالتناقص اللوغاريتمي (الفصل 5).</p></div>
        <div><b>السيارة على طريق</b><p>حط الجوال على الأرضية أو الكرسي. لاحظ تردد جسم السيارة على النوابض (عادة 1–2 Hz) — مثل مثال السيارة في الفصل 7.</p></div>
        <div><b>المروحة أو المكيف</b><p>اهتزاز قسري ثابت. قارن التردد بسرعة الدوران المكتوبة على الجهاز (rpm ÷ 60).</p></div>
      </div></section>`;
    const err = V.$('#sErr');
    const load = (d, name) => { try { err.textContent = ''; data = { ...d, name }; setup(); } catch (e) { err.textContent = typeof e === 'string' ? e : 'تعذرت قراءة الملف.'; } };
    V.$('#sFile').onchange = e => { const fl = e.target.files[0]; if (!fl) return; fl.text().then(t => { try { load(parseCSV(t), fl.name); } catch (x) { err.textContent = typeof x === 'string' ? x : 'تعذرت قراءة الملف.'; } }); };
    const drop = V.$('#drop');
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); }; drop.ondragleave = () => drop.classList.remove('on');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); const fl = e.dataTransfer.files[0]; if (fl) fl.text().then(t => { try { load(parseCSV(t), fl.name); } catch (x) { err.textContent = typeof x === 'string' ? x : 'تعذرت قراءة الملف.'; } }); };
    V.$$('[data-demo]').forEach(b => b.onclick = () => load(DEMO[b.dataset.demo].make(), DEMO[b.dataset.demo].name));
    ['#sAx', '#sT0', '#sT1'].forEach(s => V.$(s).onchange = analyse);
  };

  function setup() {
    const t = data.cols[0]; let ok = true; for (let i = 1; i < t.length; i++) if (!(t[i] > t[i - 1])) { ok = false; break; }
    if (!ok) throw 'العمود الأول لازم يكون الزمن ويتزايد باستمرار.';
    const ax = V.$('#sAx'), opts = data.head.slice(1).map((h, i) => `<option value="${i + 1}">${V.esc(h)}</option>`);
    if (data.cols.length > 2) opts.push('<option value="mag">المحصلة √(x²+y²+z²)</option>');
    let best = 1, bv = -1; for (let c = 1; c < data.cols.length; c++) { const y = data.cols[c], m = y.reduce((a, b) => a + b, 0) / y.length; const v = y.reduce((a, b) => a + (b - m) ** 2, 0); if (v > bv) { bv = v; best = c; } }
    ax.innerHTML = opts.join(''); ax.value = String(best);
    V.$('#sT0').value = 0; V.$('#sT1').value = +(t[t.length - 1] - t[0]).toFixed(2); V.$('#sOpts').hidden = false;
    analyse();
  }

  function analyse() {
    if (!data) return; const err = V.$('#sErr'); err.textContent = '';
    const t0 = data.cols[0][0], av = V.$('#sAx').value; let y = av === 'mag' ? data.cols[0].map((_, i) => Math.hypot(...data.cols.slice(1, 4).map(c => c[i]))) : data.cols[+av];
    const a = +V.$('#sT0').value || 0, b = +V.$('#sT1').value || Infinity, idx = [];
    for (let i = 0; i < y.length; i++) { const tt = data.cols[0][i] - t0; if (tt >= a && tt <= b) idx.push(i); }
    if (idx.length < 32) { err.textContent = 'المدى الزمني المختار قصير جدًا.'; return; }
    const t = Float64Array.from(idx, i => data.cols[0][i] - t0), yy = Float64Array.from(idx, i => y[i]);
    const mean = yy.reduce((p, q) => p + q, 0) / yy.length; for (let i = 0; i < yy.length; i++) yy[i] -= mean;
    const U = uniform(t, yy); const S = spectrum(U.y, U.dt), fN = 0.5 / U.dt, pk = peakFreq(S, 0.5);
    let amax = 0, rms = 0; for (const v of U.y) { amax = Math.max(amax, Math.abs(v)); rms += v * v; } rms = Math.sqrt(rms / U.y.length);
    const w = 2 * Math.PI * pk.f, X = pk.A / (w * w), D = decay(U.t.map(v => v + a), U.y, pk.f);
    const card = (k, v, u, s) => `<div class="sk"><span>${k}</span><b class="num">${v}</b><i>${u}</i>${s ? `<small>${s}</small>` : ''}</div>`;
    V.$('#sOut').innerHTML = `<div class="sHead"><b>${V.esc(data.name)}</b><span>${U.y.length} عينة · معدل التسجيل ≈ ${f(U.fsRaw, 3)} Hz · أعلى تردد يمكن قياسه ${f(fN, 3)} Hz</span></div>
      <div class="sKpi">${card('التردد السائد f', f(pk.f, 4), 'Hz', `ω = 2πf = ${f(w, 4)} rad/s`)}${card('الدورة τ', f(1 / pk.f, 3), 's', 'τ = 1/f')}
      ${card('أقصى تسارع', f(amax, 3), 'm/s²', `${f(amax / 9.81, 3)} g`)}${card('سعة الإزاحة التقريبية X', f(X * 1000, 3), 'mm', 'X = A/ω² عند التردد السائد')}
      ${D ? card('نسبة التخميد ζ', f(D.zeta, 3), '—', `δ = ${f(D.delta, 4)} من ${D.m + 1} قمم`) : card('القيمة الفعالة RMS', f(rms, 3), 'm/s²', '')}</div>
      <div class="sPlot" id="sp1"></div><div class="sPlot" id="sp2"></div>
      <div class="sExp">${D ? `<p><b>اهتزاز حر متخامد.</b> القمم تتناقص بانتظام، فحسبنا التناقص اللوغاريتمي δ من ميل ln(القمم) ثم ζ = δ/√((2π)² + δ²) (م5 ش34–36). التردد المتخامد ω<sub>d</sub> = ${f(D.wd, 4)} rad/s والتردد الطبيعي ω<sub>n</sub> = ω<sub>d</sub>/√(1−ζ²) = ${f(D.wn, 4)} rad/s. ${D.zeta < 0.05 ? 'التخميد ضعيف جدًا (ζ أقل من 0.05) مثل أغلب المنشآت المعدنية.' : 'تخميد ملحوظ: الطاقة تتبدد بسرعة.'}</p>`
        : `<p><b>اهتزاز مستمر.</b> أعلى قمة في الطيف عند ${f(pk.f, 4)} Hz، وهذا تردد القوة المؤثرة (اهتزاز قسري، الفصل 6–7). لو هذا التردد قريب من التردد الطبيعي للجسم يصير رنين وتكبر السعة.</p>`}
        <p>للحركة التوافقية ẍ = −ω²x (م2 ش32–33)، فسعة الإزاحة ≈ سعة التسارع ÷ ω². القيمة تقريبية لأن الإشارة الحقيقية فيها أكثر من تردد.</p></div>`;
    plots = [new V.Plot(V.$('#sp1')), new V.Plot(V.$('#sp2'))];
    plots[0].set({ title: 'التسارع مع الزمن', xlab: 'الزمن t [s]', ylab: 'a [m/s²]', x: Array.from(U.t, v => v + a), lines: [{ y: Array.from(U.y) }], marks: D ? D.pk.map(p => ({ x: p.t, y: p.y, color: '#D95319' })) : [] });
    const kmax = Math.min(S.fr.length, Math.ceil(Math.min(fN, Math.max(5 * pk.f, 10)) / (S.fr[1] || 1)));
    plots[1].set({ title: 'طيف الترددات (FFT)', xlab: 'التردد f [Hz]', ylab: 'السعة [m/s²]', x: Array.from(S.fr.slice(0, kmax)), lines: [{ y: Array.from(S.A.slice(0, kmax)), color: V.COL[1] }], marks: [{ x: pk.f, y: pk.A, label: `f = ${f(pk.f, 4)} Hz` }] });
  }
  V._sensor = { parseCSV, uniform, spectrum, peakFreq, decay, DEMO };
})();
