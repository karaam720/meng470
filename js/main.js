/* main.js — routing and startup */
'use strict';
(() => {
  const app = V.$('#app');
  V.$('#chMenu').innerHTML = V.CH.map(c => `<a href="#ch${c.n}"><b>${c.n}</b><span>${V.esc(c.title)}</span></a>`).join('');
  const dd = V.$('.dd'); V.$('#chBtn').onclick = e => { e.stopPropagation(); dd.classList.toggle('open'); };
  document.addEventListener('click', () => dd.classList.remove('open'));
  let last = '';
  const route = () => {
    const h = (location.hash || '#home').slice(1);
    const m = /^ch(\d)(?:-([a-z0-9-]+))?$/.exec(h);
    const key = m ? 'ch' + m[1] : h;
    if (last === 'real' && key !== 'real' && V.leaveReal) V.leaveReal();
    if (last === 'build' && key !== 'build' && V.leaveBuild) V.leaveBuild();
    if (!m || last !== 'ch' + m[1]) V.leaveChapter();
    V.$$('.nav>a').forEach(a => a.classList.toggle('on', a.dataset.r === key));
    if (m) {
      const n = +m[1];
      if (last === key && m[2]) { V.renderChapter(app, n, m[2]); } else { V.renderChapter(app, n, m[2]); scrollTo(0, 0); }
    } else if (h === 'real') { V.renderReal(app); scrollTo(0, 0); }
    else if (h === 'build') { V.renderBuild(app); scrollTo(0, 0); }
    else if (h === 'sensor') { V.renderSensor(app); scrollTo(0, 0); }
    else if (h === 'laws') { V.renderLaws(app); scrollTo(0, 0); }
    else { V.renderHome(app); scrollTo(0, 0); }
    last = key;
    document.title = m ? `الفصل ${m[1]} – MENG 470` : h === 'real' ? 'من الواقع – MENG 470' : h === 'build' ? 'ابنِ نظامك – MENG 470' : h === 'sensor' ? 'قِس بجوالك – MENG 470' : h === 'laws' ? 'ورقة القوانين – MENG 470' : 'مختبر اهتزازات MENG 470';
  };
  V.initCalc(); V.initSlides();
  addEventListener('hashchange', route);
  route();
})();
