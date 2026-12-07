/* laws.js — ورقة القوانين: كل معادلات V.EQ مرتبة حسب الفصل في صفحات A4 (حد أقصى 6 صفحات) */
'use strict';
(() => {
  const MAXP = 6, PDF = 'MENG470-Laws.pdf';
  let dl = null;
  const inClaude = !!(window.claude && window.claude.use);
  (async () => { try { if (inClaude) dl = await window.claude.use('downloads'); } catch (e) { dl = null; } if (dl || !inClaude) document.body.classList.add('dl-on'); })();

  const groups = () => {
    const g = {};
    for (const [id, q] of Object.entries(V.EQ)) {
      const m = /م(\d)/.exec(q.src || '') || /L0(\d)/.exec(q.src || ''); const n = m ? +m[1] : 0;
      (g[n] = g[n] || []).push({ id, ...q });
    }
    return Object.keys(g).map(Number).sort((a, b) => a - b).map(n => ({ n, ch: V.CH[n - 1], eqs: g[n] }));
  };
  const srcH = s => String(s || '').split(/،\s*/).map(p => `<bdi>${V.esc(p).replace(/(\d+[–-]\d+)/g, '<bdi dir="ltr">$1</bdi>')}</bdi>`).join('، ');
  const shrink = el => el.querySelectorAll('.le:not([data-fit])').forEach(le => { const k = le.querySelector('.katex'); le.dataset.fit = 1; if (!k) return; let fs = parseFloat(getComputedStyle(k).fontSize);
    for (let i = 0; i < 6; i++) { const r = le.clientWidth / k.scrollWidth; if (r >= 1) break; fs *= Math.max(0.5, r * 0.98); k.style.fontSize = fs + 'px'; } });
  const block = q => {
    const vars = (q.vars || []).filter(v => v[1]).map(v => `<span><bdi class="vt">${V.tex(v[0])}</bdi> ${/\\/.test(v[1]) ? `<bdi class="vt">${V.tex(v[1])}</bdi>` : V.esc(v[1])}${v[2] && v[2] !== '—' ? ` <bdi class="vu">[${V.esc(v[2])}]</bdi>` : ''}</span>`).join('');
    return `<div class="lw" data-id="${q.id}"><div class="lh"><b>${V.esc(q.name)}</b><span class="ls">${srcH(q.src)}</span></div>
      <div class="le">${V.texd(q.tex)}</div>${q.use ? `<div class="lu">${V.esc(q.use)}</div>` : ''}${vars ? `<div class="lv">${vars}</div>` : ''}</div>`;
  };
  const pageShell = (i) => `<div class="a4"><div class="a4h"><b>MENG 470 · الاهتزازات الميكانيكية</b><span>ورقة القوانين</span></div>
    ${i === 0 ? `<div class="a4t"><h1>ملخص قوانين المادة</h1><p>كل المعادلات النهائية كما وردت في شرائح المحاضرات L01–L08، مرتبة حسب الفصل. بجانب كل قانون رقم المحاضرة والشريحة (م = محاضرة، ش = شريحة).</p></div>` : ''}
    <div class="a4b"></div><div class="a4f"><span>د. عبيدالله الفهمي · جامعة الملك عبدالعزيز</span><span class="pn"></span></div></div>`;

  /* يوزّع الكتل على الصفحات بالقياس الفعلي؛ يصغّر الخط إذا زادت عن 6 */
  const paginate = (doc) => {
    const G = groups(); let scale = 1.12, pages = 0;
    for (let tries = 0; tries < 12; tries++) {
      doc.style.setProperty('--ls', scale); doc.innerHTML = ''; pages = 0;
      let body = null;
      const newPage = () => { doc.insertAdjacentHTML('beforeend', pageShell(pages)); pages++; body = doc.lastElementChild.querySelector('.a4b'); };
      const fits = () => body.scrollHeight <= body.clientHeight + 1;
      newPage();
      for (const g of G) {
        const hd = `<h2 class="lch"><span>الفصل ${g.n}</span>${V.esc(g.ch ? g.ch.title : '')}</h2>`;
        let first = true;
        for (const q of g.eqs) {
          const html = (first ? hd : '') + block(q);
          const mark = body.children.length; body.insertAdjacentHTML('beforeend', html); shrink(body);
          if (!fits()) {
            while (body.children.length > mark) body.lastElementChild.remove();
            newPage(); body.insertAdjacentHTML('beforeend', (first ? '' : `<h2 class="lch cont"><span>الفصل ${g.n}</span>${V.esc(g.ch ? g.ch.title : '')} (تابع)</h2>`) + (first ? hd : '') + block(q)); shrink(body);
          }
          first = false;
        }
      }
      if (pages <= MAXP) break;
      scale *= 0.94;
    }
    doc.querySelectorAll('.pn').forEach((p, i) => p.textContent = `صفحة ${i + 1} من ${pages}`);
    return pages;
  };

  V.renderLaws = (app) => {
    app.innerHTML = `<section class="lawsTop"><div><h1>ورقة القوانين</h1>
      <p>كل قوانين المادة في صفحات A4 جاهزة للمراجعة والطباعة، مرتبة من الفصل 2 إلى الفصل 8 مع رقم الشريحة لكل قانون.</p></div>
      <div class="lawsAct"><button class="btn pri dlBtn" id="lawsDl" type="button">⬇ تنزيل PDF</button><span class="lawsMsg" id="lawsMsg" role="status"></span></div></section>
      <div class="lawsWrap" id="lawsWrap"><div class="lawsDoc" id="lawsDoc"></div></div>`;
    const doc = V.$('#lawsDoc'), wrap = V.$('#lawsWrap');
    const fit = () => { const W = wrap.clientWidth, s = Math.min(1, (W - 8) / 794); doc.style.transform = `scale(${s})`; doc.style.left = `${(W - 794 * s) / 2}px`; wrap.style.height = `${doc.offsetHeight * s}px`; };
    const go = () => { doc.style.transform = ''; const n = paginate(doc); doc.dataset.pages = n; fit(); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (doc.isConnected) go(); });
    go();
    if (document.fonts) { let tm = 0; const re = () => { if (!doc.isConnected) { document.fonts.removeEventListener('loadingdone', re); return; } clearTimeout(tm); tm = setTimeout(go, 150); }; document.fonts.addEventListener('loadingdone', re); }
    const ro = new ResizeObserver(() => { if (!doc.isConnected) { ro.disconnect(); return; } fit(); }); ro.observe(wrap);
    const msg = V.$('#lawsMsg');
    V.$('#lawsDl').onclick = async () => {
      if (!inClaude) { const a = document.createElement('a'); a.href = PDF; a.download = PDF; document.body.appendChild(a); a.click(); a.remove(); return; }
      if (!dl) return; msg.textContent = 'جاري تجهيز الملف…';
      try {
        const r = await fetch(PDF); if (!r.ok) throw { code: 'missing' };
        await dl.save({ filename: PDF, data: await r.blob() }); msg.textContent = 'تم حفظ الملف.';
      } catch (e) {
        const c = e && e.code;
        msg.textContent = c === 'declined' ? 'تم إلغاء التنزيل.' : c === 'rate_limited' ? 'انتظر لحظة ثم أعد المحاولة.' : c === 'host_unavailable' ? 'هذا التطبيق لا يحفظ الملفات؛ افتح الموقع من المتصفح أو الكمبيوتر.' : 'تعذر التنزيل هنا.';
      }
    };
  };
})();
