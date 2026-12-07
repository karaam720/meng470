/* chapters2.js — Chapters 5–8 (lectures L05–L08). Every "slide" example uses the original data. */
'use strict';
(() => {
const R = String.raw;

/* =====================  CHAPTER 5 — Free SDOF (L05)  ===================== */
V.CH.push({
  n: 5, L: 'L05', title: 'Free Vibration of SDOF Systems', sub: 'Undamped and viscously damped free response',
  intro: 'Released with an initial displacement x₀ and velocity v₀, a system vibrates at its natural frequency. Damping ratio ζ = c/c_c decides the shape: oscillating and decaying (ζ < 1), fastest non-oscillating return (ζ = 1) or slow creep (ζ > 1).',
  eqs: ['wn', 'freeUnd', 'ampUnd', 'pendResp', 'impact', 'cc', 'roots', 'wd', 'freeUnder', 'ampUnder', 'freeCrit', 'freeOver', 'logdec', 'restit'],
  examples: [
    {
      id: 'pendresp', title: 'Simple pendulum response', short: 'Three cases from slide 12', src: { L: 'L05', a: 11, b: 12 },
      problem: 'The simple pendulum lθ̈ + gθ = 0 is released with initial angle θ₀ and angular velocity ω₀. Plot the response for the three cases on slide 12.',
      presets: { key: 'case', map: { c1: { th0: 0.1, w0: 0, l: 0.5 }, c2: { th0: 0.05, w0: 0.5, l: 0.1 }, c3: { th0: 0, w0: 0.1, l: 0.5 } } },
      inputs: [V.S('case', 'Slide 12 case', [['c1', 'Case 1: θ₀=0.1, ω₀=0, l=0.5'], ['c2', 'Case 2: θ₀=0.05, ω₀=0.5, l=0.1'], ['c3', 'Case 3: θ₀=0, ω₀=0.1, l=0.5']], 'c1'),
        V.I('th0', R`\theta_0`, 'Initial angle', 'rad', 0.1, -0.3, 0.3, 0.01), V.I('w0', R`\omega_0`, 'Initial angular velocity', 'rad/s', 0, -1, 1, 0.01), V.I('l', 'l', 'Length', 'm', 0.5, 0.05, 2, 0.01)],
      required: 'The natural frequency, amplitude and time response θ(t).',
      eqs: ['eompend', 'pendResp', 'ampUnd'],
      calc(p) { const wn = Math.sqrt(V.g / p.l); const A = Math.hypot(p.th0, p.w0 / wn); return { wn, A, tau: 2 * Math.PI / wn, phi: Math.atan2(wn * p.th0, p.w0) }; },
      subs(p, r) { return [R`\omega_n=\sqrt{g/l}=\sqrt{9.81/${p.l}}=${V.ft(r.wn)}\ \text{rad/s}`, R`\theta(t)=${p.th0}\cos(${V.ft(r.wn)}t)+\dfrac{${p.w0}}{${V.ft(r.wn)}}\sin(${V.ft(r.wn)}t)`, R`A=\sqrt{\theta_0^2+(\omega_0/\omega_n)^2}=${V.ft(r.A)}\ \text{rad}`]; },
      results(p, r) { return [[R`\omega_n`, r.wn, 'rad/s'], [R`\tau`, r.tau, 's'], ['السعة A', r.A, 'rad'], ['السعة A', V.deg(r.A), 'deg'], [R`\phi`, r.phi, 'rad']]; },
      meaning(p, r) { return `<p>Only the length sets the frequency; θ₀ and ω₀ set the amplitude and phase. Case 2 (l = 0.1 m) swings √5 ≈ 2.24× faster than cases 1 and 3. A pendulum released from rest (case 1) starts at its peak; one kicked from θ = 0 (case 3) starts at zero with maximum speed.</p>`; },
      sim(p, r) { const T = 6, t = V.linspace(0, T, 1201); const f = (th0, w0, l) => { const wn = Math.sqrt(V.g / l); return Array.from(t, s => th0 * Math.cos(wn * s) + w0 / wn * Math.sin(wn * s)); };
        const x = f(p.th0, p.w0, p.l);
        return { scene: { type: 'pend', t, x, wvis: r.wn }, plots: [V.tplot(t, [{ y: x, name: 'الحالي' }], { title: 'θ(t)', ylab: 'θ [rad]' }),
          { title: 'الشريحة 12: الحالات الثلاث', xlab: 'الزمن t [s]', ylab: 'θ [rad]', x: t, cursor: true, lines: [{ y: f(0.1, 0, 0.5), name: 'θ₀=0.1, ω₀=0, l=0.5' }, { y: f(0.05, 0.5, 0.1), name: 'θ₀=0.05, ω₀=0.5, l=0.1' }, { y: f(0, 0.1, 0.5), name: 'θ₀=0, ω₀=0.1, l=0.5' }] }],
          params: [['ωₙ', V.fmt(r.wn) + ' rad/s'], ['A', V.fmt(r.A) + ' rad']] }; }
    },
    {
      id: 'impact', title: 'Impact vibration response', short: 'Mass falls on a cantilever', src: { L: 'L05', a: 13, b: 17 },
      problem: 'Mass m falls from height h onto mass M at the tip of a cantilever (diameter D, length l) and sticks without rebounding. Find the response of the system.',
      presets: { key: 'case', map: { a: { h: 0.3, l: 1, D: 0.015 }, b: { h: 0.6, l: 1, D: 0.015 }, c: { h: 0.3, l: 0.5, D: 0.015 }, d: { h: 0.3, l: 1, D: 0.1 } } },
      inputs: [V.S('case', 'Slide 16 case', [['a', 'h=0.3, l=1, D=0.015'], ['b', 'h=0.6, l=1, D=0.015'], ['c', 'h=0.3, l=0.5, D=0.015'], ['d', 'h=0.3, l=1, D=0.1']], 'a'),
        V.I('h', 'h', 'Drop height', 'm', 0.3, 0.01, 2, 0.01), V.I('l', 'l', 'Beam length', 'm', 1, 0.1, 3, 0.01), V.I('D', 'D', 'Beam diameter', 'm', 0.015, 0.005, 0.15, 0.001),
        V.I('M', 'M', 'Tip mass', 'kg', 10, 1, 50, 0.5), V.I('m', 'm', 'Falling mass', 'kg', 2, 0.1, 20, 0.1), V.I('E', 'E', "Young's modulus", 'GPa', 210, 50, 400, 1)],
      required: 'Stiffness, natural frequency, initial conditions after impact, and x(t).',
      eqs: ['kcant', 'wn', 'impact', 'freeUnd', 'ampUnd'],
      calc(p) { const I = Math.PI * p.D ** 4 / 64, k = 3 * p.E * 1e9 * I / p.l ** 3, M = p.M + p.m, wn = Math.sqrt(k / M), vb = Math.sqrt(2 * V.g * p.h), va = p.m * vb / M, x0 = p.m * V.g / k, v0 = -va;
        return { I, k, wn, vb, va, x0, v0, A: Math.hypot(x0, v0 / wn) }; },
      subs(p, r) { return [R`I=\dfrac{\pi D^4}{64}=${V.ft(r.I)}\ \text{m}^4,\ \ k=\dfrac{3EI}{l^3}=${V.ft(r.k)}\ \text{N/m}`, R`\omega_n=\sqrt{\dfrac{k}{M+m}}=\sqrt{\dfrac{${V.ft(r.k)}}{${p.M + p.m}}}=${V.ft(r.wn)}\ \text{rad/s}`,
        R`v_{before}=\sqrt{2(9.81)(${p.h})}=${V.ft(r.vb)},\ \ v_{after}=\dfrac{${p.m}(${V.ft(r.vb)})}{${p.M + p.m}}=${V.ft(r.va)}\ \text{m/s}`, R`x_0=\dfrac{mg}{k}=${V.ft(r.x0)}\ \text{m},\quad v_0=-v_{after}=${V.ft(r.v0)}\ \text{m/s}`]; },
      results(p, r) { return [['k', r.k, 'N/m'], [R`\omega_n`, r.wn, 'rad/s'], [R`x_0`, r.x0 * 1000, 'mm'], [R`v_0`, r.v0, 'm/s'], ['السعة A', r.A * 1000, 'mm']]; },
      meaning(p, r) { return `<p>The impact gives the beam two initial conditions at once: a velocity (momentum shared by M + m) and an offset, because the new static equilibrium is mg/k = ${V.fmt(r.x0 * 1000)} mm lower. Doubling h raises the impact velocity by √2. A thicker beam (D = 0.1 m) is ~2000× stiffer, so it vibrates much faster with a tiny amplitude.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.M + p.m, c: 0, k: r.k, x0: r.x0, v0: r.v0, T: 4 * 2 * Math.PI / r.wn, N: 1000 }); return { scene: { type: 'beam', kind: 'cant', a: 1, t: o.t, x: o.x, wvis: r.wn, label: 'M+m' }, plots: V.xva(o), params: [['k', V.fmt(r.k) + ' N/m'], ['ωₙ', V.fmt(r.wn)], ['x₀', V.fmt(r.x0 * 1000) + ' mm'], ['v₀', V.fmt(r.v0) + ' m/s']] }; }
    },
    {
      id: 'logdec', title: 'Logarithmic decrement', short: 'Find c from a measured plot', src: { L: 'L05', a: 34, b: 36 },
      problem: 'The plot shows the time response of a damped spring–mass system. The mass is 0.5 kg and the spring stiffness is 10 N/m. Find the damping coefficient. Peaks read from the plot: x₁ = 0.35 at t₁ = 1.5 s, x₂ = 0.18 at t₂ = 2.8 s.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 0.5, 0.1, 5, 0.05), V.I('k', 'k', 'Stiffness', 'N/m', 10, 1, 100, 0.5), V.I('x1', R`x_1`, 'First peak', 'm', 0.35, 0.01, 1, 0.01), V.I('x2', R`x_2`, 'Next peak', 'm', 0.18, 0.005, 1, 0.005), V.I('t1', R`t_1`, 'Time of x₁', 's', 1.5, 0, 10, 0.1), V.I('t2', R`t_2`, 'Time of x₂', 's', 2.8, 0, 10, 0.1)],
      required: 'The damping coefficient c.',
      eqs: ['logdec', 'cc'],
      calc(p) { const d = Math.log(p.x1 / p.x2), z = d / Math.sqrt(4 * Math.PI ** 2 + d * d), cc = 2 * Math.sqrt(p.k * p.m), c = z * cc, sd = V.sdof(p.m, c, p.k); return { d, z, cc, c, ...sd, tdm: p.t2 - p.t1, tdc: 2 * Math.PI / sd.wd }; },
      subs(p, r) { return [R`\delta=\ln\dfrac{x_1}{x_2}=\ln\dfrac{${p.x1}}{${p.x2}}=${V.ft(r.d)}`, R`\zeta=\dfrac{${V.ft(r.d)}}{\sqrt{(2\pi)^2+${V.ft(r.d)}^2}}=${V.ft(r.z)}`, R`c=\zeta\sqrt{4mk}=${V.ft(r.z)}\sqrt{4(${p.m})(${p.k})}=${V.ft(r.c)}\ \text{N·s/m}`]; },
      results(p, r) { return [[R`\delta`, r.d, '—', 0.665], [R`\zeta`, r.z, '—', 0.1053], ['c', r.c, 'N·s/m', 0.4709], ['الدورة المخمّدة من الرسم t₂ − t₁', r.tdm, 's'], ['الدورة المخمّدة من m و k و c', r.tdc, 's']]; },
      meaning(p, r) { return `<p>Two peaks one cycle apart are enough to measure damping: their ratio depends only on ζ. The estimate c = ${V.fmt(r.c)} N·s/m is very close to the value 0.5 actually used to generate the plot (slide 36); the small difference comes from reading the peaks by eye. ζ ≈ δ/2π = ${V.fmt(r.d / 2 / Math.PI, 4)} is also acceptable here because ζ ≪ 1 (slide 33).</p>`; },
      sim(p, r) { const T = Math.max(8, p.t2 * 2.5); const o = V.respond({ m: p.m, c: r.c, k: p.k, x0: 0.5, v0: 0, T, N: 1200 });
        const pk = []; for (let i = 1; i < o.x.length - 1; i++) if (o.x[i] > o.x[i - 1] && o.x[i] >= o.x[i + 1] && o.x[i] > 0) pk.push({ x: o.t[i], y: o.x[i] });
        return { scene: { type: 'smd', t: o.t, x: o.x, c: r.c, wvis: r.wn }, plots: [{ ...V.tplot(o.t, [{ y: Array.from(o.x), name: 'x(t), c = ' + V.fmt(r.c, 4) }, { y: Array.from(o.t, s => 0.5 * Math.exp(-r.z * r.wn * s)), name: 'الغلاف e^{−ζωₙt}', dash: [4, 3], color: V.COL[1], nocur: true }], { title: 'الاستجابة الحرة بالتخميد المحسوب', ylab: 'x [m]' }), marks: pk.slice(0, 2).map((m, i) => ({ ...m, label: i ? `x₂ = ${V.fmt(m.y, 3)}` : `x₁ = ${V.fmt(m.y, 3)}` })) }, V.xva(o)[1]],
          params: [['δ', V.fmt(r.d)], ['ζ', V.fmt(r.z)], ['c', V.fmt(r.c) + ' N·s/m']], explain: 'تبدأ المحاكاة من x₀ = 0.5 m، وتحافظ القمم المتتالية على النسبة نفسها x₁/x₂ = e^δ.' }; }
    },
    {
      id: 'anvil', title: 'Anvil of a forging hammer', short: 'Impact with restitution', src: { L: 'L05', a: 37, b: 40 },
      problem: 'A tup weighing 1000 N falls from 2 m onto an anvil weighing 5000 N. Foundation stiffness 5×10⁶ N/m, damping 10,000 N·s/m, coefficient of restitution 0.4. Find the response of the anvil.',
      inputs: [V.I('Wt', R`W_t`, 'Tup weight', 'N', 1000, 100, 5000, 10), V.I('Wa', R`W_a`, 'Anvil weight', 'N', 5000, 500, 20000, 50), V.I('k', 'k', 'Foundation stiffness', 'N/m', 5e6, 1e5, 2e7, 1e5), V.I('c', 'c', 'Foundation damping', 'N·s/m', 10000, 0, 1e5, 500),
        V.I('h', 'h', 'Drop height', 'm', 2, 0.1, 5, 0.05), V.I('e', 'r', 'Coeff. of restitution', '—', 0.4, 0, 1, 0.05), V.I('g', 'g', 'Gravity (slide uses 9.8)', 'm/s²', 9.8, 9.7, 9.9, 0.01)],
      required: 'The anvil velocity after impact and the anvil response x(t).',
      eqs: ['restit', 'cc', 'wn', 'wd', 'freeUnder'],
      calc(p) { const m = p.Wt / p.g, M = p.Wa / p.g, vtb = Math.sqrt(2 * p.g * p.h), va = m * vtb * (1 + p.e) / (M + m), vt = va - p.e * vtb, sd = V.sdof(M, p.c, p.k);
        return { m, M, vtb, va, vt, ...sd, B: va / sd.wd }; },
      subs(p, r) { return [R`v_{t,before}=\sqrt{2gh}=${V.ft(r.vtb)}\ \text{m/s}`, R`M v_{a,after}=m(v_{t,before}-v_{t,after}),\ \ v_{a,after}-v_{t,after}=r\,v_{t,before}`,
        R`v_{a,after}=\dfrac{m(1+r)v_{t,before}}{M+m}=${V.ft(r.va)}\ \text{m/s},\quad v_{t,after}=${V.ft(r.vt)}\ \text{m/s}`, R`\zeta=\dfrac{c}{\sqrt{4kM}}=${V.ft(r.z)},\ \ \omega_n=${V.ft(r.wn)},\ \ \omega_d=\omega_n\sqrt{1-\zeta^2}=${V.ft(r.wd)}\ \text{rad/s}`,
        R`x(t)=e^{-${V.ft(r.z * r.wn, 3)}t}\,(${V.ft(r.B, 3)})\sin(${V.ft(r.wd)}t)\ \text{m}`]; },
      results(p, r) { return [[R`v_{t,before}`, r.vtb, 'm/s', 6.26], [R`v_{a,after}`, r.va, 'm/s', 1.461], [R`v_{t,after}`, r.vt, 'm/s', -1.043], [R`\zeta`, r.z, '—', 0.099], [R`\omega_n`, r.wn, 'rad/s', 98.995], [R`\omega_d`, r.wd, 'rad/s', 98.025], ['السعة v₀/ω_d', r.B, 'm', 0.015], [R`\zeta\omega_n`, r.z * r.wn, '1/s', 9.8]]; },
      notes(p, r) { return 'Check: slide 40 lists ω_d = 98.025 rad/s, which equals ωₙ(1 − ζ²). With the square root in ω_d = ωₙ√(1 − ζ²) the value is ' + V.fmt(r.wd, 5) + ' rad/s. The final x(t) on the slide is unaffected to the precision shown. The slide also uses g = 9.8 m/s², kept here so the numbers match.'; },
      meaning(p, r) { return `<p>The anvil starts at rest at equilibrium (x₀ = 0) with a sudden velocity of ${V.fmt(r.va, 4)} m/s. The tup bounces back up (negative velocity). Light damping (ζ ≈ 0.1) lets the anvil ring at about ${V.fmt(r.wd / 2 / Math.PI, 3)} Hz while the envelope e^{−ζωₙt} dies out in roughly ${V.fmt(4 / (r.z * r.wn), 2)} s.</p>`; },
      sim(p, r) { const o = V.respond({ m: r.M, c: p.c, k: p.k, x0: 0, v0: r.va, T: 0.6, N: 1500 }); return { scene: { type: 'smd', t: o.t, x: o.x, c: p.c, wvis: r.wn, label: 'السندان' }, plots: V.xva(o), params: [['v₀', V.fmt(r.va) + ' m/s'], ['ζ', V.fmt(r.z, 3)], ['ω_d', V.fmt(r.wd) + ' rad/s']] }; }
    },
    {
      id: 'moto', title: 'Design of a motorcycle shock absorber', short: 'Find k and c from requirements', src: { L: 'L05', a: 41, b: 48 },
      problem: 'An underdamped shock absorber is to be designed for a 200 kg motorcycle. The damped period must be 2 s and x₁ must reduce to one-fourth in one half cycle (x₁.₅ = x₁/4). Find k and c, and the initial velocity that gives a maximum displacement of 250 mm.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 200, 50, 500, 5), V.I('td', R`\tau_d`, 'Damped period', 's', 2, 0.2, 5, 0.05), V.I('n', 'n', 'Reduction in half cycle (x₁/x₁.₅)', '—', 4, 1.2, 20, 0.1), V.I('xm', R`x_{max}`, 'Maximum displacement', 'm', 0.25, 0.01, 0.5, 0.01)],
      required: 'Stiffness k, damping c and initial velocity v₀.',
      eqs: ['logdec', 'wd', 'cc', 'wn', 'ampUnder'],
      calc(p) { const d = 2 * Math.log(p.n), z = d / Math.sqrt(4 * Math.PI ** 2 + d * d), wd = 2 * Math.PI / p.td, wn = wd / Math.sqrt(1 - z * z), c = 2 * z * p.m * wn, k = p.m * wn * wn;
        const ts = Math.atan(Math.sqrt(1 - z * z) / z) / wd, A = p.xm / (Math.exp(-z * wn * ts) * Math.sin(wd * ts)); return { d, z, wd, wn, c, k, ts, A, v0: A * wd }; },
      subs(p, r) { return [R`\delta=\dfrac{1}{0.5}\ln\dfrac{x_1}{x_{1.5}}=2\ln${p.n}=${V.ft(r.d)},\ \ \zeta=\dfrac{\delta}{\sqrt{(2\pi)^2+\delta^2}}=${V.ft(r.z)}`, R`\tau_d=\dfrac{2\pi}{\omega_n\sqrt{1-\zeta^2}}=${p.td}\ \Rightarrow\ \omega_n=${V.ft(r.wn)}\ \text{rad/s}`,
        R`c=2\zeta m\omega_n=${V.ft(r.c, 7)}\ \text{N·s/m},\quad k=m\omega_n^2=${V.ft(r.k, 7)}\ \text{N/m}`, R`\tan\omega_dt=\dfrac{\sqrt{1-\zeta^2}}{\zeta}\Rightarrow t=${V.ft(r.ts)}\ \text{s}`, R`A=\dfrac{${p.xm}}{e^{-\zeta\omega_nt}\sin\omega_dt}=${V.ft(r.A)}\ \text{m},\quad v_0=A\omega_d=${V.ft(r.v0)}\ \text{m/s}`]; },
      results(p, r) { return [[R`\zeta`, r.z, '—', 0.4037], [R`\omega_n`, r.wn, 'rad/s', 3.4338], ['c', r.c, 'N·s/m', 554.4981], ['k', r.k, 'N/m', 2358.2652], ['زمن القيمة العظمى t', r.ts, 's', 0.368], ['A', r.A, 'm', 0.455], [R`v_0`, r.v0, 'm/s', 1.43]]; },
      meaning(p, r) { return `<p>The design specification fixes ζ (from the decay rate) and ω_d (from the period); k and c follow directly. With ζ ≈ ${V.fmt(r.z, 3)} the bump response overshoots once and settles quickly — comfortable but controlled. A bump giving v₀ = ${V.fmt(r.v0, 3)} m/s compresses the suspension by the allowed ${p.xm * 1000} mm at t = ${V.fmt(r.ts, 3)} s.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: r.c, k: r.k, x0: 0, v0: r.v0, T: 3 * p.td, N: 900 }); return { scene: { type: 'smd', t: o.t, x: o.x, c: r.c, wvis: r.wn, label: 'الدراجة' },
        plots: [{ ...V.xva(o)[0], marks: [{ x: r.ts, y: p.xm * V.autoUnit(o.x).s, label: `x_max = ${p.xm * 1000} mm` }] }, V.xva(o)[1], V.xva(o)[2]], params: [['k', V.fmt(r.k) + ' N/m'], ['c', V.fmt(r.c) + ' N·s/m'], ['v₀', V.fmt(r.v0) + ' m/s']] }; }
    },
    {
      id: 'damping', title: 'Effect of damping on the response', short: 'Under · critical · over', src: { L: 'L05', a: 18, b: 27 }, lab: true,
      problem: 'The sign of c² − 4mk decides the behaviour. Change the damping ratio and initial conditions and compare with the undamped, critically damped and overdamped curves. Values are illustrative.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 1, 0.1, 10, 0.1), V.I('k', 'k', 'Stiffness', 'N/m', 100, 5, 1000, 5), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.2, 0, 3, 0.01), V.I('x0', R`x_0`, 'Initial displacement', 'mm', 20, -50, 50, 1), V.I('v0', R`v_0`, 'Initial velocity', 'mm/s', 0, -500, 500, 10)],
      required: 'c, c_c, the characteristic roots and the type of response.',
      eqs: ['cc', 'roots', 'wd', 'freeUnder', 'freeCrit', 'freeOver'],
      calc(p) { const sd = V.sdof(p.m, 0, p.k), c = 2 * p.z * Math.sqrt(p.k * p.m); const q = p.z * p.z - 1; return { ...sd, z: p.z, c, q, wd: p.z < 1 ? sd.wn * Math.sqrt(1 - p.z * p.z) : NaN }; },
      subs(p, r) { const wn = V.ft(r.wn); const roots = r.q < 0 ? R`\lambda=-${V.ft(p.z * r.wn)}\pm${V.ft(r.wd)}\,i` : Math.abs(r.q) < 1e-9 ? R`\lambda=-${wn}\ \text{(double root)}` : R`\lambda_{1,2}=${V.ft((-p.z + Math.sqrt(r.q)) * r.wn)},\ ${V.ft((-p.z - Math.sqrt(r.q)) * r.wn)}`;
        return [R`c_c=2\sqrt{km}=${V.ft(r.cc)},\quad c=\zeta c_c=${V.ft(r.c)}\ \text{N·s/m}`, roots]; },
      results(p, r) { return [['النوع', V.dampClass(p.z), ''], [R`c_c`, r.cc, 'N·s/m'], ['c', r.c, 'N·s/m'], [R`\omega_n`, r.wn, 'rad/s'], [R`\omega_d`, r.wd, 'rad/s']]; },
      meaning(p, r) { return p.z < 1e-9 ? '<p>No damping: the oscillation never decays.</p>' : p.z < 1 ? `<p>Complex roots → decaying oscillation at ω_d = ${V.fmt(r.wd, 4)} rad/s, slightly below ωₙ.</p>` : Math.abs(p.z - 1) < 1e-6 ? '<p>Critical damping: equilibrium is reached as fast as possible without overshoot.</p>' : '<p>Real roots → the mass creeps back without oscillating; more damping makes it slower, not faster.</p>'; },
      sim(p, r) { const T = Math.min(40, Math.max(3 * 2 * Math.PI / r.wn, 6 / r.wn)); const run = z => V.respond({ m: p.m, c: 2 * z * Math.sqrt(p.k * p.m), k: p.k, x0: p.x0 / 1000, v0: p.v0 / 1000, T, N: 900 });
        const o = run(p.z), lines = [[0, 'ζ = 0'], [1, 'ζ = 1'], [2, 'ζ = 2']].map(([z, n], i) => ({ y: Array.from(run(z).x, v => v * 1000), name: n, color: '#9aa4b1', dash: [[], [5, 4], [2, 3]][i], width: 1.2, nocur: true }));
        lines.push({ y: Array.from(o.x, v => v * 1000), name: 'ζ الحالية = ' + p.z, color: V.COL[0], width: 2.4 });
        return { scene: { type: 'smd', t: o.t, x: o.x, c: r.c, wvis: r.wn }, plots: [V.tplot(o.t, lines, { title: 'الاستجابة الحرة لقيم ζ مختلفة', ylab: 'x [mm]' }), V.xva(o)[1]], params: [['ζ', p.z], ['c', V.fmt(r.c)], ['النوع', V.dampClass(p.z)]] }; }
    },
  ]
});

/* =====================  CHAPTER 6 — Forced SDOF (L06)  ===================== */
V.CH.push({
  n: 6, L: 'L06', title: 'Forced Vibration of SDOF Systems', sub: 'Harmonic excitation, resonance, beating, transmitted force',
  intro: 'Under a harmonic force F₀cos ωt the response is a transient (dies out with damping) plus a steady state at the excitation frequency. Everything is governed by the frequency ratio r = ω/ωₙ and the damping ratio ζ: below resonance the mass follows the force, above it the mass moves opposite to it.',
  eqs: ['dst', 'Xund', 'totUndCos', 'beating', 'Xdamp', 'MF', 'Mmax', 'Q', 'totDamp', 'phiForced', 'FT', 'kbeam'],
  examples: [
    {
      id: 'pump', title: 'Plate supporting a pump', short: 'Undamped forced amplitude', src: { L: 'L06', a: 16, b: 17 },
      problem: 'A 75 kg reciprocating pump is mounted at the middle of a steel plate (13 mm thick, 500 mm wide, 2.5 m long) clamped at both ends. The pump produces F(t) = 250 cos 62.85t N. Find the amplitude of vibration of the plate.',
      inputs: [V.I('m', 'm', 'Pump mass', 'kg', 75, 10, 300, 1), V.I('h', 'h', 'Plate thickness', 'm', 0.013, 0.005, 0.05, 0.001), V.I('b', 'b', 'Plate width', 'm', 0.5, 0.1, 1.5, 0.01), V.I('l', 'l', 'Plate length', 'm', 2.5, 0.5, 5, 0.05),
        V.I('E', 'E', "Young's modulus", 'GPa', 200, 50, 300, 1), V.I('F0', R`F_0`, 'Force amplitude', 'N', 250, 10, 2000, 10), V.I('w', R`\omega`, 'Forcing frequency', 'rad/s', 62.85, 5, 150, 0.05)],
      required: 'The amplitude X of the plate (pump) vibration.',
      eqs: ['kbeam', 'wn', 'Xund'],
      calc(p) { const I = p.b * p.h ** 3 / 12, k = 192 * p.E * 1e9 * I / p.l ** 3, wn = Math.sqrt(k / p.m), X = p.F0 / (k - p.m * p.w ** 2); return { I, k, wn, X, r: p.w / wn, dst: p.F0 / k }; },
      subs(p, r) { return [R`I=\tfrac1{12}(${p.b})(${p.h})^3=${V.ft(r.I)}\ \text{m}^4`, R`k=\dfrac{192EI}{l^3}=\dfrac{192(${p.E}\times10^9)(${V.ft(r.I)})}{${p.l}^3}=${V.ft(r.k)}\ \text{N/m}`, R`X=\dfrac{F_0}{k-m\omega^2}=\dfrac{${p.F0}}{${V.ft(r.k)}-${p.m}(${p.w})^2}=${V.ft(r.X * 1000)}\ \text{mm}`]; },
      results(p, r) { return [['I', r.I, 'm⁴', 9.2e-8], ['k', r.k / 1000, 'kN/m', 226.1], [R`\omega_n`, r.wn, 'rad/s'], ['r = ω/ωₙ', r.r, '—'], ['X', r.X * 1000, 'mm', -3.57]]; },
      notes(p, r) { return 'The slide rounds I to 9.2×10⁻⁸ m⁴, which gives k = 226.1 kN/m and X = −3.57 mm. Using the unrounded I = ' + V.fmt(r.I, 4) + ' m⁴ gives X = ' + V.fmt(r.X * 1000, 3) + ' mm. The difference is rounding only.'; },
      meaning(p, r) { return `<p>X is ${r.X < 0 ? '<b>negative</b>: the forcing frequency is above the natural frequency (r = ' + V.fmt(r.r, 3) + ' > 1), so the plate moves out of phase with the pump force (slide 14).' : 'positive: r < 1, so the plate moves in phase with the force.'} The plate deflects ${V.fmt(Math.abs(r.X / r.dst), 3)}× more than it would under 250 N applied statically. Try ω ≈ ${V.fmt(r.wn, 4)} rad/s to see resonance.</p>`; },
      sim(p, r) { const T = Math.max(3, 10 * 2 * Math.PI / p.w); const o = V.respond({ m: p.m, c: 0, k: r.k, w: p.w, P: V.C.c(p.F0, 0), T, N: 2000 });
        return { scene: { type: 'beam', kind: 'clamped', a: 0.5, t: o.t, x: o.xs, F: o.F, wvis: p.w, label: 'المضخة' }, plots: [V.tplot(o.t, [{ y: Array.from(o.xs, v => v * 1000), name: 'الحالة المستقرة x_p' }, { y: Array.from(o.x, v => v * 1000), name: 'الكلية (x₀ = v₀ = 0)', dash: [4, 3], color: V.COL[1] }], { title: 'الإزاحة', ylab: 'x [mm]' }), V.tplot(o.t, [{ y: o.F, color: V.COL[2] }], { title: 'قوة المضخة F(t)', ylab: 'F [N]' }), V.freqPlot('mf', 0, r.r)],
          params: [['k', V.fmt(r.k / 1000) + ' kN/m'], ['ωₙ', V.fmt(r.wn)], ['r', V.fmt(r.r, 3)], ['X', V.fmt(r.X * 1000) + ' mm']], explain: 'الرسم يعرض الحركة المستقرة، وتتحرك الكتلة عكس القوة عندما r > 1.' }; }
    },
    {
      id: 'beating', title: 'Beating phenomenon', short: 'MATLAB code on slide 22', src: { L: 'L06', a: 18, b: 22 },
      problem: 'Undamped system m = 10 kg, k = 1000 N/m, F(t) = 100 cos 9.5t N, x₀ = v₀ = 0 (parameters of the MATLAB code on slide 22). Plot the particular solution, the full total solution and the beating approximation.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 10, 1, 50, 0.5), V.I('k', 'k', 'Stiffness', 'N/m', 1000, 100, 5000, 10), V.I('w', R`\omega`, 'Forcing frequency', 'rad/s', 9.5, 1, 20, 0.05), V.I('F0', R`F_0`, 'Force amplitude', 'N', 100, 10, 500, 10), V.I('T', 'T', 'Plot duration', 's', 50, 10, 120, 1)],
      required: 'Beat frequency, period of beating and the response.',
      eqs: ['wn', 'totUndCos', 'beating'],
      calc(p) { const wn = Math.sqrt(p.k / p.m), f0 = p.F0 / p.m, eps = (wn - p.w) / 2; return { wn, f0, eps, wb: wn - p.w, tb: 2 * Math.PI / Math.abs(wn - p.w), amp: Math.abs(f0 / (2 * eps * p.w)) }; },
      subs(p, r) { return [R`\omega_n=\sqrt{${p.k}/${p.m}}=${V.ft(r.wn)},\ \ f_0=F_0/m=${V.ft(r.f0)}`, R`\varepsilon=\dfrac{\omega_n-\omega}{2}=${V.ft(r.eps)}\ \text{rad/s}`, R`\omega_b=\omega_n-\omega=${V.ft(r.wb)}\ \text{rad/s},\ \ \tau_b=\dfrac{2\pi}{\omega_n-\omega}=${V.ft(r.tb)}\ \text{s}`, R`\text{envelope peak}=\dfrac{f_0}{2\varepsilon\omega}=${V.ft(r.amp)}\ \text{m}`]; },
      results(p, r) { return [[R`\omega_n`, r.wn, 'rad/s'], [R`\varepsilon`, r.eps, 'rad/s'], [R`\omega_b`, r.wb, 'rad/s'], [R`\tau_b`, r.tb, 's'], ['أقصى سعة', r.amp, 'm']]; },
      meaning(p, r) { return `<p>Because ω is close to ωₙ, the free and forced parts drift in and out of phase. The amplitude grows to ${V.fmt(r.amp, 3)} m and falls back to zero every ${V.fmt(r.tb, 4)} s. The closer ω gets to ωₙ, the longer and larger each beat — at ω = ωₙ it becomes unbounded resonance.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: 0, k: p.k, w: p.w, P: V.C.c(p.F0, 0), T: p.T, N: 5000 }); const xb = Array.from(o.t, s => r.f0 / (2 * r.eps * p.w) * Math.sin(r.eps * s) * Math.sin(p.w * s));
        return { scene: { type: 'smd', t: o.t, x: o.x, F: o.F, wvis: p.w }, plots: [V.tplot(o.t, [{ y: Array.from(o.xs), name: 'الحل الخاص', color: '#D95319' }, { y: Array.from(o.x), name: 'الحل الكلي – الصيغة الكاملة', color: '#0072BD' }, { y: xb, name: 'الحل الكلي – صيغة الضربات', color: '#77AC30', dash: [5, 4] }], { title: 'الضربات (الشريحة 22)', ylab: 'السعة [m]' }), V.xva(o)[1]],
          params: [['ω_b', V.fmt(r.wb)], ['τ_b', V.fmt(r.tb) + ' s']] }; }
    },
    {
      id: 'total', title: 'Total response of an underdamped system', short: 'm=10, c=20, k=4000, F=100 cos 10t', src: { L: 'L06', a: 31, b: 34 },
      problem: 'A SDOF system has m = 10 kg, c = 20 N·s/m, k = 4000 N/m, x₀ = 0.01 m, v₀ = 0. Find the response if (a) F(t) = 100 cos 10t acts on the system, (b) the system vibrates freely.',
      inputs: [V.S('mode', 'Case', [['forced', '(a) Forced: F = F₀ cos ωt'], ['free', '(b) Free vibration']], 'forced'),
        V.I('m', 'm', 'Mass', 'kg', 10, 1, 50, 0.5), V.I('c', 'c', 'Damping', 'N·s/m', 20, 0, 400, 1), V.I('k', 'k', 'Stiffness', 'N/m', 4000, 200, 20000, 50), V.I('x0', R`x_0`, 'Initial displacement', 'm', 0.01, -0.05, 0.05, 0.001), V.I('v0', R`v_0`, 'Initial velocity', 'm/s', 0, -1, 1, 0.01),
        V.I('F0', R`F_0`, 'Force amplitude', 'N', 100, 0, 500, 5), V.I('w', R`\omega`, 'Forcing frequency', 'rad/s', 10, 1, 60, 0.5)],
      required: 'ωₙ, δ_st, ζ, ω_d, r, X, θ and the constants A, φ of the total response.',
      eqs: ['wn', 'dst', 'cc', 'wd', 'Xdamp', 'totDamp', 'phiForced', 'ampUnder'],
      calc(p) { const sd = V.sdof(p.m, p.c, p.k), dst = p.F0 / p.k, r = p.w / sd.wn, X = dst * V.MF(r, sd.z), th = V.phase(r, sd.z);
        let A, phi; if (p.mode === 'forced') { const u = p.x0 - X * Math.cos(th); phi = Math.atan2(sd.wd * u, p.v0 + u * sd.z * sd.wn - p.w * X * Math.sin(th)); A = u / Math.sin(phi); }
        else { phi = Math.atan2(p.x0 * sd.wd, p.v0 + sd.z * sd.wn * p.x0); A = Math.hypot(sd.wd * p.x0, p.v0 + sd.z * sd.wn * p.x0) / sd.wd; }
        return { ...sd, dst, r, X, th, A, phi }; },
      subs(p, r) { const L = [R`\omega_n=\sqrt{${p.k}/${p.m}}=${V.ft(r.wn)},\ \ \zeta=\dfrac{${p.c}}{2\sqrt{${p.k}\cdot${p.m}}}=${V.ft(r.z)},\ \ \omega_d=${V.ft(r.wd)}`];
        if (p.mode === 'forced') L.push(R`\delta_{st}=${p.F0}/${p.k}=${V.ft(r.dst)},\ \ r=${p.w}/${V.ft(r.wn)}=${V.ft(r.r)}`, R`X=\dfrac{${V.ft(r.dst)}}{\sqrt{(1-${V.ft(r.r)}^2)^2+(2\cdot${V.ft(r.z)}\cdot${V.ft(r.r)})^2}}=${V.ft(r.X)}\ \text{m},\ \ \theta=${V.ft(r.th)}\ \text{rad}`, R`\phi=\operatorname{atan2}\big(\omega_d(x_0-X\cos\theta),\ v_0+(x_0-X\cos\theta)\zeta\omega_n-\omega X\sin\theta\big)=${V.ft(r.phi)}\ \text{rad}`, R`A=\dfrac{x_0-X\cos\theta}{\sin\phi}=${V.ft(r.A)}\ \text{m}`);
        else L.push(R`A=\dfrac{\sqrt{(\omega_dx_0)^2+(v_0+\zeta\omega_nx_0)^2}}{\omega_d}=${V.ft(r.A)}\ \text{m}`, R`\phi=\tan^{-1}\dfrac{x_0\omega_d}{v_0+\zeta\omega_nx_0}=${V.ft(r.phi)}\ \text{rad}`);
        return L; },
      results(p, r) { const b = [[R`\omega_n`, r.wn, 'rad/s', 20], [R`\zeta`, r.z, '—', 0.05], [R`\omega_d`, r.wd, 'rad/s', 19.975]];
        return p.mode === 'forced' ? b.concat([[R`\delta_{st}`, r.dst, 'm', 0.025], ['r', r.r, '—', 0.5], ['X', r.X, 'm', 0.033], [R`\theta`, r.th, 'rad', 0.0666], ['A', r.A, 'm', 0.0233], [R`\phi`, r.phi, 'rad', 0.0975]]) : b.concat([['A', r.A, 'm', 0.01], [R`\phi`, r.phi, 'rad', 0.05]]); },
      notes(p, r) { return p.mode === 'forced' ? 'Check: the slide prints φ = 0.0975 rad, which is the complement π/2 − φ of the angle given by its own formula (≈ 1.473 rad). With x = A e^{−ζωₙt} sin(ω_d t + φ) + X cos(ωt − θ), the pair used here (atan2, as in the slide 53 MATLAB code) satisfies x(0) = x₀ and ẋ(0) = v₀ exactly; |A| = 0.0233 m matches the slide.'
        : 'Check: the slide prints φ = 0.05 rad, but its own formula tan⁻¹(x₀ω_d/(v₀ + ζωₙx₀)) = tan⁻¹(19.975) gives ' + V.fmt(r.phi, 4) + ' rad (= π/2 − 0.05). The value used here makes x(0) = x₀.'; },
      meaning(p, r) { return p.mode === 'forced' ? `<p>The response starts as a mix of the natural vibration (≈ ${V.fmt(r.wd / 2 / Math.PI, 3)} Hz, decaying as e^{−${V.fmt(r.z * r.wn, 3)}t}) and the forced vibration at ω = ${p.w} rad/s. After the transient dies out only X cos(ωt − θ) remains: amplitude ${V.fmt(r.X * 1000, 3)} mm, lagging the force by only ${V.fmt(V.deg(r.th), 3)}° because r < 1.</p>` : `<p>Without the force the system simply decays from x₀ at ω_d = ${V.fmt(r.wd, 4)} rad/s; after about ${V.fmt(4 / (r.z * r.wn), 2)} s the motion is practically gone.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: p.c, k: p.k, x0: p.x0, v0: p.v0, w: p.w, P: V.C.c(p.mode === 'forced' ? p.F0 : 0, 0), T: 6, N: 2000 });
        const xa = Array.from(o.t, s => (r.A * Math.exp(-r.z * r.wn * s) * Math.sin(r.wd * s + r.phi) + (p.mode === 'forced' ? r.X * Math.cos(p.w * s - r.th) : 0)) * 1000);
        const pl = [V.tplot(o.t, [{ y: Array.from(o.x, v => v * 1000), name: 'الكلية x(t)' }].concat(p.mode === 'forced' ? [{ y: Array.from(o.xs, v => v * 1000), name: 'الحالة المستقرة', dash: [5, 4], color: V.COL[1] }] : []).concat([{ y: xa, name: 'A e^{−ζωₙt} sin(ω_d t+φ) + …', dash: [2, 3], color: '#77AC30', nocur: true }]), { title: 'الإزاحة', ylab: 'x [mm]' }), V.xva(o)[1], V.xva(o)[2]];
        if (p.mode === 'forced') pl.push(V.freqPlot('mf', r.z, r.r), V.freqPlot('ph', r.z, r.r));
        return { scene: { type: 'smd', t: o.t, x: o.x, c: p.c, F: p.mode === 'forced' ? o.F : null, wvis: Math.max(r.wn, p.w) }, plots: pl, params: [['ζ', V.fmt(r.z, 3)], ['r', V.fmt(r.r, 3)], ['X', V.fmt(r.X * 1000) + ' mm'], ['A', V.fmt(r.A * 1000) + ' mm'], ['φ', V.fmt(r.phi) + ' rad']] }; }
    },
    {
      id: 'transmit', title: 'Force transmitted to base', short: 'Same system, f_T = kx + cẋ', src: { L: 'L06', a: 35, b: 37 },
      problem: 'For the system of slides 31–34 (m = 10 kg, c = 20 N·s/m, k = 4000 N/m, F = 100 cos 10t), determine the force transmitted to the base by the spring and the damper in steady state.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 10, 1, 50, 0.5), V.I('c', 'c', 'Damping', 'N·s/m', 20, 0, 400, 1), V.I('k', 'k', 'Stiffness', 'N/m', 4000, 200, 20000, 50), V.I('F0', R`F_0`, 'Force amplitude', 'N', 100, 1, 500, 5), V.I('w', R`\omega`, 'Forcing frequency', 'rad/s', 10, 1, 80, 0.5)],
      required: 'Amplitude F_T and phase φ_T of the transmitted force.',
      eqs: ['Xdamp', 'FT'],
      calc(p) { const sd = V.sdof(p.m, p.c, p.k), r = p.w / sd.wn, X = p.F0 / p.k * V.MF(r, sd.z), FT = p.F0 * V.Td(r, sd.z), thT = Math.atan2(p.c * p.w, p.k), th = V.phase(r, sd.z), phT = Math.atan2(2 * sd.z * r ** 3, 1 - r * r + (2 * sd.z * r) ** 2); return { ...sd, r, X, FT, thT, th, phT }; },
      subs(p, r) { return [R`r=${V.ft(r.r)},\ \ \zeta=${V.ft(r.z)},\ \ X=${V.ft(r.X)}\ \text{m}`, R`F_T=X\sqrt{k^2+c^2\omega^2}=F_0\sqrt{\dfrac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}}=${V.ft(r.FT)}\ \text{N}`, R`\phi_T=\theta_T-\theta=\tan^{-1}\dfrac{2\zeta r^3}{1-r^2+(2\zeta r)^2}=${V.ft(r.phT)}\ \text{rad}`, R`f_T(t)=${V.ft(r.FT)}\cos(${p.w}t+${V.ft(r.phT)})\ \text{N}`]; },
      results(p, r) { return [['X', r.X, 'm'], [R`F_T`, r.FT, 'N'], [R`F_T/F_0`, r.FT / p.F0, '—'], [R`\theta_T=\tan^{-1}(c\omega/k)`, r.thT, 'rad'], [R`\phi_T`, r.phT, 'rad']]; },
      meaning(p, r) { return `<p>The base feels ${V.fmt(r.FT, 4)} N, ${r.FT > p.F0 ? '<b>more</b>' : 'less'} than the applied ${p.F0} N. Transmissibility exceeds 1 below r = √2 and drops below 1 above it (isolation). At r = ${V.fmt(r.r, 3)} the system ${r.r < Math.SQRT2 ? 'amplifies' : 'isolates'} the force.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: p.c, k: p.k, x0: 0, v0: 0, w: p.w, P: V.C.c(p.F0, 0), T: 4 * 2 * Math.PI / p.w, N: 1200 });
        const xs = o.xs, vs = Array.from(o.t, s => -p.w * r.X * Math.sin(p.w * s - r.th)), fT = Array.from(xs, (x, i) => p.k * x + p.c * vs[i]);
        return { scene: { type: 'smd', t: o.t, x: o.xs, c: p.c, F: o.F, wvis: p.w }, plots: [V.tplot(o.t, [{ y: o.F, name: 'المؤثرة F(t)' }, { y: fT, name: 'المنقولة f_T(t)' }], { title: 'القوى في الحالة المستقرة', ylab: 'القوة [N]' }), V.freqPlot('td', r.z, r.r)],
          params: [['F_T', V.fmt(r.FT) + ' N'], ['F_T/F₀', V.fmt(r.FT / p.F0)]] }; }
    },
    {
      id: 'wing', title: 'Aircraft wing vibration', short: 'Engine on a cantilever wing', src: { L: 'L06', a: 41, b: 53 },
      problem: 'A wing (I = 5.2×10⁻⁵ m⁴, E = 6.9 GPa, l = 5 m) carries a 3000 kg engine 1 m from the fuselage. The engine produces a cosine force of 5000 N at 3000 rpm; ζ = 0.1. With zero initial conditions find the total response at the engine and at the wing tip.',
      inputs: [V.I('I', 'I', 'Area moment', 'm⁴', 5.2e-5, 1e-6, 5e-4, 1e-6), V.I('E', 'E', "Young's modulus", 'GPa', 6.9, 1, 100, 0.1), V.I('l', 'l', 'Wing length', 'm', 5, 1, 15, 0.1), V.I('a', 'a', 'Engine position', 'm', 1, 0.2, 5, 0.05),
        V.I('m1', R`m_1`, 'Engine mass', 'kg', 3000, 100, 10000, 50), V.I('F0', R`F_0`, 'Force amplitude', 'N', 5000, 100, 20000, 100), V.I('rpm', 'N', 'Engine speed', 'rpm', 3000, 60, 6000, 10), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.1, 0.005, 0.5, 0.005)],
      required: 'x₁(t) at the engine and x₂(t) at the tip.',
      eqs: ['kbeam', 'wn', 'wd', 'dst', 'Xdamp', 'phiForced', 'totDamp'],
      calc(p) { const E = p.E * 1e9, w = p.rpm * 2 * Math.PI / 60; const one = (k, m) => { const wn = Math.sqrt(k / m), wd = wn * Math.sqrt(1 - p.z * p.z), d = p.F0 / k, r = w / wn, X = d * V.MF(r, p.z), th = V.phase(r, p.z), u = -X * Math.cos(th);
          const phi = Math.atan2(wd * u, u * p.z * wn - w * X * Math.sin(th)), A = u / Math.sin(phi); return { k, m, wn, wd, d, r, X, th, phi, A }; };
        const k1 = 3 * E * p.I / p.a ** 3, k2 = 6 * E * p.I / (p.a ** 2 * (3 * p.l - p.a)); return { w, e: one(k1, p.m1), t: one(k2, p.m1 * k2 / k1) }; },
      subs(p, r) { const e = r.e, t = r.t; return [R`k_1=\dfrac{3EI}{a^3}=${V.ft(e.k)}\ \text{N/m},\ \ \omega_{n1}=\sqrt{k_1/m_1}=${V.ft(e.wn)},\ \ \omega=${V.ft(r.w)}\ \text{rad/s}`, R`\delta_1=F_0/k_1=${V.ft(e.d)},\ \ r_1=${V.ft(e.r)},\ \ X_1=${V.ft(e.X)}\ \text{m},\ \ \theta_1=${V.ft(e.th)}\ \text{rad}`, R`\phi_1=${V.ft(e.phi)}\ \text{rad},\ \ A_1=${V.ft(e.A)}\ \text{m}`,
        R`k_2=\dfrac{6EI}{a^2(3l-a)}=${V.ft(t.k)},\ \ m_2=m_1\dfrac{k_2}{k_1}=${V.ft(t.m)}\ \text{kg},\ \ x_2=\dfrac{k_1}{k_2}x_1`, R`X_2=${V.ft(t.X)}\ \text{m},\ \ A_2=${V.ft(t.A)}\ \text{m}`]; },
      results(p, r) { const e = r.e, t = r.t; return [[R`k_1`, e.k, 'N/m', 1.0764e6], [R`\omega_{n1}`, e.wn, 'rad/s', 18.942], [R`\omega_{d1}`, e.wd, 'rad/s', 18.8471], [R`\delta_1`, e.d, 'm', 0.0046], [R`r_1`, e.r, '—', 16.585], [R`X_1`, e.X, 'm', 1.6947e-5], [R`\theta_1`, e.th, 'rad', 3.1295], [R`\phi_1`, e.phi, 'rad', 1.6717], [R`A_1`, e.A, 'm', 1.7033e-5],
        [R`k_2`, t.k, 'N/m', 1.5377e5], [R`m_2`, t.m, 'kg', 428.5714], [R`\delta_2`, t.d, 'm', 0.0325], [R`X_2`, t.X, 'm', 1.1863e-4], [R`A_2`, t.A, 'm', 1.1923e-4]]; },
      meaning(p, r) { return `<p>The engine runs at r = ${V.fmt(r.e.r, 4)}, far above resonance, so the steady amplitude is tiny (${V.fmt(r.e.X * 1000, 3)} mm) and almost 180° out of phase. The transient at the wing’s own frequency (${V.fmt(r.e.wn / 2 / Math.PI, 3)} Hz) is comparable in size and decays in about ${V.fmt(4 / (p.z * r.e.wn), 2)} s. The tip moves k₁/k₂ = ${V.fmt(r.e.k / r.t.k, 3)}× more than the engine point.</p>`; },
      sim(p, r) { const e = r.e, k12 = e.k / r.t.k, T = 2; const o = V.respond({ m: p.m1, c: 2 * p.z * Math.sqrt(e.k * p.m1), k: e.k, w: r.w, P: V.C.c(p.F0, 0), T, N: 8000 });
        return { scene: { type: 'beam', kind: 'cant', a: p.a / p.l, t: o.t, x: o.x, F: o.F, wvis: e.wn * 2, label: 'المحرك' }, plots: [V.tplot(o.t, [{ y: Array.from(o.x, v => v * k12 * 1000), name: 'عند طرف الجناح', color: '#0072BD', width: 1 }, { y: Array.from(o.x, v => v * 1000), name: 'عند المحرك', color: '#D95319', width: 1.6 }], { title: 'الاستجابة (الشريحة 52)', ylab: 'الإزاحة [mm]' }), V.freqPlot('mf', p.z, e.r, { rmax: Math.max(3, e.r * 1.1) })],
          params: [['k₁', V.fmt(e.k)], ['ωₙ', V.fmt(e.wn)], ['ω', V.fmt(r.w)], ['r', V.fmt(e.r, 4)]], explain: 'تموّج المحرك عالي التردد يركب فوق اهتزاز الجناح البطيء المتناقص.' }; }
    },
    {
      id: 'mfexp', title: 'Magnification factor, phase and Q', short: 'Explore r and ζ', src: { L: 'L06', a: 27, b: 40 }, lab: true,
      problem: 'Explore how frequency ratio r and damping ratio ζ change the magnification factor, phase angle, quality factor and bandwidth (properties listed on slides 27–29 and 38–40).',
      inputs: [V.I('z', R`\zeta`, 'Damping ratio', '—', 0.1, 0, 1, 0.005), V.I('r', 'r', 'Frequency ratio', '—', 0.8, 0, 3, 0.01), V.I('wn', R`\omega_n`, 'Natural frequency (for bandwidth)', 'rad/s', 20, 1, 200, 1)],
      required: 'M, θ, peak values, Q and the half-power bandwidth.',
      eqs: ['MF', 'Xdamp', 'Mmax', 'Q'],
      calc(p) { const z = p.z, ok = z > 0 && z < Math.SQRT1_2; const R1 = Math.sqrt(Math.max(0, 1 - 2 * z * z - 2 * z * Math.sqrt(1 + z * z))), R2 = Math.sqrt(1 - 2 * z * z + 2 * z * Math.sqrt(1 + z * z));
        return { M: V.MF(p.r, z), th: V.phase(p.r, z), rp: ok ? Math.sqrt(1 - 2 * z * z) : NaN, Mmax: ok ? 1 / (2 * z * Math.sqrt(1 - z * z)) : NaN, M1: 1 / (2 * z), Q: 1 / (2 * z), R1, R2, bw: (R2 - R1) * p.wn, bwa: 2 * z * p.wn }; },
      subs(p, r) { return [R`M=\dfrac1{\sqrt{(1-${p.r}^2)^2+(2\cdot${p.z}\cdot${p.r})^2}}=${V.ft(r.M)}`, R`\theta=\tan^{-1}\dfrac{2\zeta r}{1-r^2}=${V.ft(r.th)}\ \text{rad}=${V.ft(V.deg(r.th))}^\circ`, R`Q\approx\dfrac1{2\zeta}=${V.ft(r.Q)},\ \ \Delta\omega\approx2\zeta\omega_n=${V.ft(r.bwa)}\ \text{rad/s}`]; },
      results(p, r) { return [['M', r.M, '—'], [R`\theta`, V.deg(r.th), 'deg'], [R`r_{peak}`, r.rp, '—'], [R`M_{max}`, r.Mmax, '—'], [R`M_{r=1}=1/2\zeta`, r.M1, '—'], ['Q', r.Q, '—'], [R`R_1,\ R_2`, `${V.fmt(r.R1, 4)}, ${V.fmt(r.R2, 4)}`, ''], [R`\Delta\omega`, r.bw, 'rad/s']]; },
      meaning(p, r) { const t = V.deg(r.th); return `<ul><li>${p.r < 1 ? 'r < 1: response lags the force by less than 90°.' : p.r === 1 ? 'r = 1: phase is exactly 90°.' : 'r > 1: phase between 90° and 180° — mass moves against the force.'} (θ = ${V.fmt(t, 3)}°)</li><li>${p.z >= Math.SQRT1_2 ? 'ζ ≥ 1/√2: M has no peak and decreases monotonically with r.' : 'The peak occurs slightly below r = 1, at r = √(1−2ζ²) = ' + V.fmt(r.rp, 4) + '.'}</li><li>Lower damping → higher Q and a narrower, sharper resonance band.</li></ul>`; },
      sim(p, r) { const m = 1, k = p.wn ** 2, c = 2 * p.z * p.wn, w = p.r * p.wn; const o = V.respond({ m, c, k, w, P: V.C.c(k * 0.01, 0), T: Math.max(8 * 2 * Math.PI / Math.max(w, 1e-3), 2), N: 1500 });
        const mf = V.freqPlot('mf', p.z, p.r); if (p.z > 0) mf.bands = [{ x0: r.R1, x1: r.R2, color: 'rgba(0,114,189,.08)' }];
        return { scene: { type: 'smd', t: o.t, x: o.xs, c, F: o.F, wvis: w || 1 }, plots: [mf, V.freqPlot('ph', p.z, p.r), V.tplot(o.t, [{ y: o.F.map(v => v / k * 1000), name: 'F/k (استاتيكي)' }, { y: Array.from(o.xs, v => v * 1000), name: 'المستقرة x_p' }], { title: 'الحالة المستقرة مقابل الانحراف الاستاتيكي', ylab: 'mm' })], params: [['M', V.fmt(r.M)], ['θ', V.fmt(V.deg(r.th), 3) + '°'], ['Q', V.fmt(r.Q)]], explain: 'المنطقة المظللة في رسم M هي عرض نطاق نصف القدرة من R₁ إلى R₂.' }; }
    },
  ]
});

/* =====================  CHAPTER 7 — Base Excitation & Rotating Unbalance (L07)  ===================== */
V.CH.push({
  n: 7, L: 'L07', title: 'Base Excitation & Rotating Unbalance', sub: 'Transmissibility, relative motion and unbalanced machines',
  intro: 'Two common sources of harmonic excitation: motion of the base (a car on a rough road, a machine on a vibrating floor) and an unbalanced rotating mass inside a machine. Both reduce to the same EOM with a special forcing term, so r and ζ again control everything.',
  eqs: ['baseX', 'baseFT', 'baseZ', 'unb', 'unbMax', 'wn', 'cc'],
  examples: [
    {
      id: 'car', title: 'Example 1: Vehicle on a rough road', short: 'Displacement transmissibility', src: { L: 'L07', a: 14, b: 16 },
      problem: 'A 1200 kg vehicle has suspension stiffness 400 kN/m and damping ratio ζ = 0.5. It travels at 20 km/h over a road varying sinusoidally with amplitude Y = 0.05 m and wavelength 6 m. Determine the displacement amplitude of the vehicle.',
      inputs: [V.I('m', 'm', 'Vehicle mass', 'kg', 1200, 200, 3000, 10), V.I('k', 'k', 'Suspension stiffness', 'N/m', 400e3, 10e3, 1e6, 5e3), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.5, 0.01, 1.5, 0.01), V.I('v', 'v', 'Speed', 'km/h', 20, 1, 200, 1), V.I('Y', 'Y', 'Road amplitude', 'm', 0.05, 0.005, 0.2, 0.005), V.I('lam', R`\lambda`, 'Road wavelength', 'm', 6, 0.5, 30, 0.1)],
      required: 'Vehicle displacement amplitude X.',
      eqs: ['period', 'wn', 'baseX', 'baseFT'],
      calc(p) { const w = 2 * Math.PI * (p.v * 1000 / 3600) / p.lam, wn = Math.sqrt(p.k / p.m), r = w / wn, Td = V.Td(r, p.z); return { w, wn, r, Td, X: Td * p.Y, FT: p.k * r * r * Td * p.Y, phi: V.phiBase(r, p.z), vres: wn * p.lam / (2 * Math.PI) * 3.6 }; },
      subs(p, r) { return [R`\omega=2\pi f=2\pi\Big(\dfrac{v\times1000}{3600}\Big)\dfrac1{\lambda}=2\pi\Big(\dfrac{${p.v}\times1000}{3600}\Big)\dfrac1{${p.lam}}=${V.ft(r.w)}\ \text{rad/s}`, R`\omega_n=\sqrt{\dfrac{${p.k}}{${p.m}}}=${V.ft(r.wn)}\ \text{rad/s},\quad r=${V.ft(r.r)}`, R`\dfrac XY=\left[\dfrac{1+(2\cdot${p.z}\cdot${V.ft(r.r)})^2}{(1-${V.ft(r.r)}^2)^2+(2\cdot${p.z}\cdot${V.ft(r.r)})^2}\right]^{1/2}=${V.ft(r.Td, 7)}`, R`X=${V.ft(r.Td, 7)}(${p.Y})=${V.ft(r.X, 6)}\ \text{m}`]; },
      results(p, r) { return [[R`\omega`, r.w, 'rad/s', 5.81778], [R`\omega_n`, r.wn, 'rad/s', 18.2574], ['r', r.r, '—', 0.318653], ['X/Y', r.Td, '—', 1.100964], ['X', r.X, 'm', 0.055048], [R`F_T`, r.FT, 'N'], ['السرعة عند الرنين', r.vres, 'km/h']]; },
      meaning(p, r) { return `<p>${r.Td > 1 ? `A ${p.Y * 100}-cm bump in the road is transmitted as a ${V.fmt(r.X * 100, 3)}-cm bump to the chassis and passengers: they feel an amplified motion (slide 16).` : `The suspension isolates the passengers: the ${p.Y * 100}-cm bump becomes only ${V.fmt(r.X * 100, 3)} cm.`} Isolation needs r > √2, i.e. speeds above ${V.fmt(r.vres * Math.SQRT2, 3)} km/h for this road. The worst speed is about ${V.fmt(r.vres, 3)} km/h.</p>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: 2 * p.z * Math.sqrt(p.k * p.m), k: p.k, w: r.w, base: { Y: p.Y }, T: Math.max(5 * 2 * Math.PI / r.w, 3), N: 1500 });
        return { scene: { type: 'smd', road: true, t: o.t, x: o.x, y: o.y, Y: p.Y, wb: r.w, c: 1, wvis: Math.max(r.w, 1), label: 'السيارة' }, plots: [V.tplot(o.t, [{ y: Array.from(o.x, v => v * 100), name: 'السيارة x(t)' }, { y: Array.from(o.y, v => v * 100), name: 'الطريق y(t)', dash: [5, 4] }], { title: 'حركة السيارة والطريق', ylab: 'cm' }), V.freqPlot('td', p.z, r.r), V.freqPlot('phb', p.z, r.r)],
          params: [['ω', V.fmt(r.w)], ['r', V.fmt(r.r, 4)], ['X/Y', V.fmt(r.Td, 5)], ['X', V.fmt(r.X * 100, 4) + ' cm']] }; }
    },
    {
      id: 'machine', title: 'Example 2: Machine on a resilient foundation', short: 'Find c, F_T and Z at resonance', src: { L: 'L07', a: 17, b: 19 },
      problem: 'A 3000 N machine on a resilient foundation has a static deflection of 7.5 cm. It vibrates with amplitude 1 cm when the base oscillates at the undamped natural frequency with amplitude 0.25 cm. Find (a) the damping constant, (b) the dynamic force amplitude on the base, (c) the relative displacement amplitude.',
      inputs: [V.I('W', 'W', 'Machine weight', 'N', 3000, 100, 20000, 50), V.I('dst', R`\delta_{st}`, 'Static deflection', 'm', 0.075, 0.005, 0.2, 0.001), V.I('X', 'X', 'Machine amplitude', 'm', 0.01, 0.001, 0.05, 0.0005), V.I('Y', 'Y', 'Base amplitude', 'm', 0.0025, 0.0005, 0.02, 0.0005)],
      required: 'c, F_T and Z.',
      eqs: ['baseX', 'cc', 'baseFT', 'baseZ'],
      calc(p) { const k = p.W / p.dst, m = p.W / V.g, R2 = (p.X / p.Y) ** 2, z = R2 > 1 ? 1 / (2 * Math.sqrt(R2 - 1)) : NaN, c = z * 2 * Math.sqrt(k * m); return { k, m, z, c, FT: k * p.X, Z: p.Y / (2 * z), wn: Math.sqrt(k / m) }; },
      subs(p, r) { return [R`k=\dfrac{W}{\delta_{st}}=\dfrac{${p.W}}{${p.dst}}=${V.ft(r.k)}\ \text{N/m},\quad r=1`, R`\dfrac XY=\dfrac{${p.X}}{${p.Y}}=${V.ft(p.X / p.Y)}=\left[\dfrac{1+(2\zeta)^2}{(2\zeta)^2}\right]^{1/2}\Rightarrow\zeta=${V.ft(r.z)}`, R`c=\zeta\,2\sqrt{km}=${V.ft(r.z)}\times2\sqrt{${V.ft(r.k)}\times(${p.W}/9.81)}=${V.ft(r.c, 7)}\ \text{N·s/m}`, R`F_T=kr^2X=kX=${V.ft(r.FT)}\ \text{N},\qquad Z=\dfrac{Y}{2\zeta}=${V.ft(r.Z)}\ \text{m}`]; },
      results(p, r) { return [['k', r.k, 'N/m', 40000], [R`\zeta`, r.z, '—', 0.1291], ['c', r.c, 'N·s/m', 903.0512], [R`F_T`, r.FT, 'N', 400], ['Z', r.Z, 'm', 0.00968]]; },
      notes(p, r) { return Number.isNaN(r.z) ? 'X/Y must be greater than 1 at resonance for a real solution.' : ''; },
      meaning(p, r) { return `<p>At resonance the machine moves ${V.fmt(p.X / p.Y, 3)}× more than the base, and that ratio alone fixes ζ. Note Z = ${V.fmt(r.Z * 1000, 3)} mm ≠ X − Y = ${V.fmt((p.X - p.Y) * 1000, 3)} mm, because x(t), y(t) and z(t) are not in phase (slide 19).</p>`; },
      sim(p, r) { const o = V.respond({ m: r.m, c: r.c, k: r.k, w: r.wn, base: { Y: p.Y }, T: Math.max(10, 6 / (r.z * r.wn)), N: 2000 }); const z = Array.from(o.x, (x, i) => (x - o.y[i]) * 1000);
        return { scene: { type: 'smd', t: o.t, x: o.x, y: o.y, c: r.c, wvis: r.wn, label: 'الآلة' }, plots: [V.tplot(o.t, [{ y: Array.from(o.x, v => v * 1000), name: 'الآلة x' }, { y: Array.from(o.y, v => v * 1000), name: 'القاعدة y', dash: [5, 4] }, { y: z, name: 'النسبية z = x − y', color: '#77AC30' }], { title: 'تراكم الاهتزاز عند الرنين (r = 1)', ylab: 'mm' }), V.freqPlot('td', r.z, 1), V.freqPlot('ft', r.z, 1)],
          params: [['ζ', V.fmt(r.z, 4)], ['c', V.fmt(r.c) + ' N·s/m'], ['F_T', V.fmt(r.FT) + ' N']] }; }
    },
    {
      id: 'motor', title: 'Rotating unbalance: electric motor', short: 'Eccentricity and added mass', src: { L: 'L07', a: 27, b: 31 },
      problem: 'An electric motor of mass m on an elastic foundation vibrates with a deflection of 0.15 m at resonance. The unbalanced mass is 8% of the motor mass and ζ = 0.025. Find (a) the eccentricity ε, (b) the peak deflection as r varies, (c) the mass to add so the deflection at resonance becomes 0.1 m.',
      inputs: [V.I('Xr', R`X_{res}`, 'Deflection at resonance', 'm', 0.15, 0.01, 0.5, 0.005), V.I('f', R`m_0/m`, 'Unbalanced mass fraction', '%', 8, 0.5, 30, 0.5), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.025, 0.005, 0.5, 0.005), V.I('Xt', R`X_{target}`, 'Target deflection at resonance', 'm', 0.1, 0.01, 0.5, 0.005),
        V.I('r', 'r', 'Operating frequency ratio (simulation)', '—', 1, 0.1, 4, 0.01), V.I('m', 'm', 'Motor mass (cancels; simulation only)', 'kg', 100, 10, 1000, 10), V.I('wn', R`\omega_n`, 'Natural frequency (simulation only)', 'rad/s', 30, 5, 200, 1)],
      required: 'ε, X_max and the added mass m_a.',
      eqs: ['unb', 'unbMax'],
      calc(p) { const fr = p.f / 100, M1 = 1 / (2 * p.z), e = p.Xr / (M1 * fr), Mm = 1 / (2 * p.z * Math.sqrt(1 - p.z * p.z)), Xmax = Mm * fr * e, ma = (M1 * fr * e / p.Xt - 1); return { fr, M1, e, Mm, Xmax, ma, Xop: fr * e * V.ZY(p.r, p.z) }; },
      subs(p, r) { return [R`\text{(a)}\ \dfrac{mX}{m_0\varepsilon}=\dfrac1{2\zeta}=\dfrac1{2(${p.z})}=${V.ft(r.M1)},\quad \varepsilon=\dfrac{m(${p.Xr})}{${V.ft(r.M1)}(${r.fr}m)}=${V.ft(r.e, 5)}\ \text{m}`, R`\text{(b)}\ \Big(\dfrac{mX}{m_0\varepsilon}\Big)_{max}=\dfrac1{2\zeta\sqrt{1-\zeta^2}}=${V.ft(r.Mm, 6)},\quad X_{max}=${V.ft(r.Mm, 6)}(${r.fr})(${V.ft(r.e, 5)})=${V.ft(r.Xmax, 6)}\ \text{m}`, R`\text{(c)}\ \dfrac{(m+m_a)(${p.Xt})}{(${r.fr}m)(${V.ft(r.e, 5)})}=${V.ft(r.M1)}\Rightarrow m_a=${V.ft(r.ma)}\,m`]; },
      results(p, r) { return [[R`\varepsilon`, r.e, 'm', 0.09375], [R`(mX/m_0\varepsilon)_{max}`, r.Mm, '—', 20.0063], [R`X_{max}`, r.Xmax, 'm', 0.150047], [R`m_a/m`, r.ma, '—', 0.5], ['X عند r المختارة', r.Xop, 'm']]; },
      meaning(p, r) { return `<p>Because the unbalance force grows with ω², the curve mX/(m₀ε) starts at zero and tends to 1 at high speed (slide 25). With light damping the peak is barely above the value at r = 1. Adding mass ${V.fmt(r.ma * 100, 3)} % does not change m₀ε but divides the response by the total mass, cutting the resonant deflection to ${p.Xt} m.</p>`; },
      sim(p, r) { const k = p.m * p.wn ** 2, c = 2 * p.z * Math.sqrt(k * p.m), w = p.r * p.wn, F = r.fr * p.m * r.e * w * w; const o = V.respond({ m: p.m, c, k, w, P: V.C.c(0, -F), T: Math.min(60, Math.max(6 / (p.z * p.wn), 8 * 2 * Math.PI / w)), N: 3000 });
        return { scene: { type: 'smd', t: o.t, x: o.x, c, unb: w, wvis: w, label: 'المحرك' }, plots: [V.freqPlot('unb', p.z, p.r, { rmax: 4 }), V.xva(o)[0], V.freqPlot('ph', p.z, p.r)], params: [['ε', V.fmt(r.e) + ' m'], ['r', p.r], ['X(r)', V.fmt(r.Xop) + ' m']], explain: 'قيم k و m تحدد فقط مقياس الزمن في الرسم، أما نتائج الشرائح فتعتمد على النسب فقط.' }; }
    },
    {
      id: 'relative', title: 'Relative motion & vibration transducers', short: 'Seismometer vs accelerometer', src: { L: 'L07', a: 10, b: 13 }, lab: true,
      problem: 'In a transducer the measured quantity is the relative motion z = x − y. Explore where the instrument reads displacement (seismometer, r ≫ 1) and where it reads acceleration (accelerometer, r ≪ 1).',
      inputs: [V.I('z', R`\zeta`, 'Damping ratio', '—', 0.7, 0.05, 1.5, 0.01), V.I('r', 'r', 'Frequency ratio', '—', 0.3, 0.02, 5, 0.01), V.I('Y', 'Y', 'Base amplitude', 'mm', 1, 0.1, 10, 0.1)],
      required: 'Z/Y, the phase θ and the accelerometer coefficient.',
      eqs: ['baseZ'],
      calc(p) { return { ZY: V.ZY(p.r, p.z), th: V.phase(p.r, p.z), M: V.MF(p.r, p.z) }; },
      subs(p, r) { return [R`\dfrac ZY=\dfrac{r^2}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}=${V.ft(r.ZY)}`, R`\omega_n^2z=\dfrac{-\ddot y}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}\Rightarrow\text{coefficient of }\ddot y=${V.ft(r.M)}`]; },
      results(p, r) { return [['Z/Y', r.ZY, '—'], ['Z', r.ZY * p.Y, 'mm'], [R`\theta`, V.deg(r.th), 'deg'], ['معامل ÿ', r.M, '—']]; },
      meaning(p, r) { return p.r > 2.5 ? `<p><b>Seismometer region</b>: Z/Y ≈ ${V.fmt(r.ZY, 3)} ≈ 1, so the relative motion reproduces the base displacement.</p>` : p.r < 0.6 ? `<p><b>Accelerometer region</b>: the coefficient of ÿ is ${V.fmt(r.M, 3)} ≈ 1 ${p.z > 0.6 && p.z < 0.75 ? '(ζ ≈ 0.6–0.7 keeps it flat longest)' : ''}, so ωₙ²z is proportional to base acceleration.</p>` : '<p>Between the two regions the instrument would distort the signal: avoid operating near r = 1.</p>'; },
      sim(p, r) { const xs = V.linspace(0, 1, 200); const acc = { title: 'مقياس التسارع: معامل ÿ (الشريحة 13)', xlab: 'r', ylab: 'المعامل', x: xs, ylim: [0.5, 1.15], lines: [0.6, 0.7, 1].map(z => ({ y: Array.from(xs, x => V.MF(x, z)), name: 'ζ = ' + z, color: '#9aa4b1', width: 1 })).concat([{ y: Array.from(xs, x => V.MF(x, p.z)), name: 'الحالي', color: V.COL[0], width: 2.4 }]), marks: p.r <= 1 ? [{ x: p.r, y: r.M }] : [] };
        const m = 1, wn = 10, k = 100, w = p.r * wn, o = V.respond({ m, c: 2 * p.z * wn, k, w, base: { Y: p.Y / 1000 }, T: Math.max(4 * 2 * Math.PI / w, 3), N: 1500 });
        return { scene: { type: 'smd', t: o.t, x: o.x, y: o.y, c: 1, wvis: w, label: 'm' }, plots: [V.freqPlot('unb', p.z, p.r, { rmax: 4 }), acc, V.tplot(o.t, [{ y: Array.from(o.y, v => v * 1000), name: 'القاعدة y' }, { y: Array.from(o.x, (x, i) => (x - o.y[i]) * 1000), name: 'النسبية z' }], { title: 'حركة القاعدة والحركة النسبية', ylab: 'mm' })], params: [['Z/Y', V.fmt(r.ZY, 4)], ['θ', V.fmt(V.deg(r.th), 3) + '°']] }; }
    },
    {
      id: 'baseexp', title: 'Base excitation explorer', short: 'T_d, φ and F_T vs r', src: { L: 'L07', a: 3, b: 9 }, lab: true,
      problem: 'Explore the displacement and force transmissibility of a mass on a spring–damper whose base moves as y = Y sin ωt (properties on slide 7).',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 10, 1, 100, 1), V.I('k', 'k', 'Stiffness', 'N/m', 4000, 100, 50000, 100), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.1, 0, 1.5, 0.01), V.I('Y', 'Y', 'Base amplitude', 'mm', 5, 0.5, 50, 0.5), V.I('w', R`\omega`, 'Base frequency', 'rad/s', 25, 1, 100, 0.5)],
      required: 'T_d = X/Y, φ, F_T and the peak frequency ratio r_m.',
      eqs: ['baseX', 'baseFT'],
      calc(p) { const wn = Math.sqrt(p.k / p.m), r = p.w / wn, Td = V.Td(r, p.z), rm = p.z > 0 ? Math.sqrt(Math.sqrt(1 + 8 * p.z * p.z) - 1) / (2 * p.z) : 1; return { wn, r, Td, X: Td * p.Y, phi: V.phiBase(r, p.z), FT: p.k * r * r * Td * p.Y / 1000, rm }; },
      subs(p, r) { return [R`r=${V.ft(r.r)},\ \ T_d=\dfrac XY=${V.ft(r.Td)},\ \ \phi=${V.ft(V.deg(r.phi))}^\circ`, R`F_T=kr^2X=${V.ft(r.FT)}\ \text{N}`, R`r_m=\dfrac1{2\zeta}\big[\sqrt{1+8\zeta^2}-1\big]^{1/2}=${V.ft(r.rm)}`]; },
      results(p, r) { return [[R`\omega_n`, r.wn, 'rad/s'], ['r', r.r, '—'], [R`T_d`, r.Td, '—'], ['X', r.X, 'mm'], [R`\phi`, V.deg(r.phi), 'deg'], [R`F_T`, r.FT, 'N'], [R`r_m`, r.rm, '—']]; },
      meaning(p, r) { return `<ul><li>T_d = 1 at r = 0 and at r = √2 for every ζ.</li><li>${r.r < Math.SQRT2 ? 'Here r < √2: the mass moves more than the base; more damping helps.' : 'Here r > √2: the mass moves less than the base (isolation); less damping isolates better.'}</li></ul>`; },
      sim(p, r) { const o = V.respond({ m: p.m, c: 2 * p.z * Math.sqrt(p.k * p.m), k: p.k, w: p.w, base: { Y: p.Y / 1000 }, T: Math.max(6 * 2 * Math.PI / p.w, 4), N: 1500 });
        return { scene: { type: 'smd', t: o.t, x: o.x, y: o.y, c: 1, wvis: p.w }, plots: [V.freqPlot('td', p.z, r.r), V.freqPlot('phb', p.z, r.r), V.freqPlot('ft', p.z, r.r), V.tplot(o.t, [{ y: Array.from(o.x, v => v * 1000), name: 'x' }, { y: Array.from(o.y, v => v * 1000), name: 'y', dash: [5, 4] }], { title: 'الكتلة والقاعدة', ylab: 'mm' })], params: [['r', V.fmt(r.r, 3)], ['T_d', V.fmt(r.Td)]] }; }
    },
  ]
});

/* =====================  CHAPTER 8 — Periodic Forcing (L08)  ===================== */
const wave = (type, u) => { // u in [0,1) phase, amplitude 1
  u = u - Math.floor(u);
  switch (type) { case 'square': return u < 0.5 ? 1 : -1; case 'tri': return u < 0.5 ? 2 * u : 2 * (1 - u); case 'saw': return 2 * u - 1; case 'rect': return Math.abs(Math.sin(Math.PI * u * 2)); default: return 0; }
};
const coeffs = (f, tau, N, M = 4000) => { // numerical integration (midpoint rule) of L08 s6 formulas
  const a = [], b = []; const w = 2 * Math.PI / tau;
  for (let n = 0; n <= N; n++) { let sa = 0, sb = 0; for (let i = 0; i < M; i++) { const t = (i + 0.5) / M * tau, F = f(t); sa += F * Math.cos(n * w * t); sb += F * Math.sin(n * w * t); } a.push(2 / M * sa); b.push(2 / M * sb); }
  return { a, b };
};
V.CH.push({
  n: 8, L: 'L08', title: 'Periodic Forcing', sub: 'Fourier series and superposition',
  intro: 'A periodic but non-harmonic force can be written as a sum of harmonics (Fourier series). Because the system is linear, the steady-state response is the sum of the responses to each harmonic — each with its own frequency ratio nr.',
  eqs: ['fourier', 'fcoef', 'fresp', 'MF'],
  examples: [
    {
      id: 'valve', title: 'Example: Hydraulic valve', short: 'Triangular pressure, Fourier terms', src: { L: 'L08', a: 13, b: 19 },
      problem: 'A hydraulic control valve is modeled as k = 2500 N/m, c = 10 N·s/m, m = 0.25 kg. The fluid pressure on the 50 mm diameter valve face varies as a triangular wave between 0 and 50,000 Pa with period τ = 2 s. Determine the steady-state response.',
      inputs: [V.I('k', 'k', 'Stiffness', 'N/m', 2500, 100, 20000, 50), V.I('c', 'c', 'Damping', 'N·s/m', 10, 0, 200, 1), V.I('m', 'm', 'Mass', 'kg', 0.25, 0.01, 5, 0.01), V.I('P', R`p_{max}`, 'Peak pressure', 'Pa', 50000, 1000, 200000, 1000), V.I('tau', R`\tau`, 'Period', 's', 2, 0.02, 10, 0.01), V.I('d', 'd', 'Valve diameter', 'mm', 50, 5, 200, 1), V.I('N', 'n', 'Highest harmonic used', '—', 3, 1, 25, 2)],
      required: 'The Fourier coefficients of F(t) and the steady-state response x_p(t).',
      eqs: ['fourier', 'fcoef', 'fresp'],
      calc(p) { const A = Math.PI * (p.d / 1000) ** 2 / 4, wn = Math.sqrt(p.k / p.m), z = p.c / (2 * Math.sqrt(p.k * p.m)), w = 2 * Math.PI / p.tau, r = w / wn, a0 = p.P * A;
        const H = []; for (let n = 1; n <= p.N; n++) { const an = n % 2 ? -4 * p.P * A / (n * n * Math.PI * Math.PI) : 0; if (!an) continue; const amp = an / p.k * V.MF(n * r, z), th = Math.atan2(2 * z * n * r, 1 - n * n * r * r); H.push({ n, an, amp, th }); }
        return { A, wn, z, w, r, a0, H, x0: a0 / (2 * p.k) }; },
      subs(p, r) { const L = [R`A=\dfrac{\pi(${p.d})^2}{4}=${V.ft(r.A * 1e6)}\ \text{mm}^2=${V.ft(r.A)}\ \text{m}^2,\quad \tau=${p.tau}\ \text{s}`, R`F(t)=\begin{cases}${p.P}At/(\tau/2) & 0\le t\le\tau/2\\ ${p.P}A(2-2t/\tau) & \tau/2\le t\le\tau\end{cases}\ \ \text{(even}\Rightarrow b_n=0)`,
        R`a_0=${V.ft(p.P)}A,\ \ a_n=-\dfrac{4(${V.ft(p.P)})A}{n^2\pi^2}\ (n\ \text{odd}),\ \ a_n=0\ (n\ \text{even})`, R`\omega_n=${V.ft(r.wn)},\ \ \omega=2\pi/\tau=${V.ft(r.w)},\ \ r=${V.ft(r.r)},\ \ \zeta=${V.ft(r.z)}`];
        L.push(R`x_p(t)\approx${V.ft(r.x0)}` + r.H.map(h => R`${h.amp < 0 ? '-' : '+'}${V.ft(Math.abs(h.amp))}\cos(${h.n === 1 ? '' : h.n}${V.ft(r.w, 4)}t-${V.ft(h.th)})`).join('') + R`\ \text{m}`); return L; },
      results(p, r) { const s = { 1: [-0.015930, 0.0125664], 3: [-0.0017828, 0.0380483] }; return [['ωₙ', r.wn, 'rad/s', 100], ['r', r.r, '—', 0.031416], [R`\zeta`, r.z, '—', 0.2], [R`a_0/2k`, r.x0, 'm', 0.019635]].concat(r.H.slice(0, 4).flatMap(h => [[`السعة، n = ${h.n}`, h.amp, 'm', s[h.n] ? s[h.n][0] : undefined], [R`\theta_{${h.n}}`, h.th, 'rad', s[h.n] ? s[h.n][1] : undefined]])); },
      notes(p, r) { return 'The slide lists θ₁ = 0.0125664 = 2ζr, i.e. it neglects the (1 − r²) denominator. With tan⁻¹(2ζr/(1 − r²)) the value is ' + V.fmt(r.H[0] ? r.H[0].th : NaN, 6) + ' rad — the difference is negligible because r ≪ 1.'; },
      meaning(p, r) { return `<p>The force period (2 s) is much longer than the valve’s natural period (${V.fmt(2 * Math.PI / r.wn, 3)} s), so r ≪ 1 and every harmonic is far below resonance: the valve simply follows the pressure quasi-statically (x ≈ F/k). The constant term ${V.fmt(r.x0 * 1000, 4)} mm is the mean deflection, and each higher harmonic adds less because a_n ∝ 1/n². Raise n to watch the approximation sharpen.</p>`; },
      sim(p, r) { const T = 2 * p.tau, t = V.linspace(0, T, 1601); const F = Array.from(t, s => p.P * r.A * wave('tri', s / p.tau)); const Fa = Array.from(t, s => r.a0 / 2 + r.H.reduce((S, h) => S + h.an * Math.cos(h.n * r.w * s), 0));
        const x = Array.from(t, s => r.x0 + r.H.reduce((S, h) => S + h.amp * Math.cos(h.n * r.w * s - h.th), 0));
        const ns = r.H.map(h => h.n), amps = r.H.map(h => Math.abs(h.amp) * 1000);
        return { scene: { type: 'smd', hang: true, t, x: x.map(v => v - r.x0), c: p.c, F: Fa, wvis: r.w, label: 'الصمام' }, plots: [V.tplot(t, [{ y: F, name: 'الدقيقة F(t) = A p(t)' }, { y: Fa, name: `فورييه، n ≤ ${p.N}`, dash: [5, 4] }], { title: 'قوة الإثارة', ylab: 'F [N]' }), V.tplot(t, [{ y: x.map(v => v * 1000), name: 'x_p(t)' }], { title: 'الاستجابة المستقرة', ylab: 'x [mm]' }), { title: 'سعات التوافقيات |a_n/k · M_n|', xlab: 'رقم التوافقية n', ylab: 'mm', x: ns, lines: [{ y: amps, dots: true }] }],
          params: [['A', V.fmt(r.A) + ' m²'], ['ω', V.fmt(r.w)], ['r', V.fmt(r.r)], ['ζ', V.fmt(r.z)]] }; }
    },
    {
      id: 'fourier', title: 'Fourier series approximation', short: 'Number of terms', src: { L: 'L08', a: 5, b: 7 }, lab: true,
      problem: 'The number of terms affects the approximation of the function (slide 7). Pick one of the slide-7 waveforms and add harmonics one at a time. Coefficients are computed numerically from the slide-6 integrals.',
      inputs: [V.S('wf', 'Waveform', [['square', 'Square'], ['tri', 'Triangle'], ['saw', 'Sawtooth'], ['rect', 'Rectified sine']], 'square'), V.I('N', 'n', 'Number of harmonics', '—', 3, 1, 40, 1), V.I('tau', R`\tau`, 'Period', 's', 2, 0.5, 10, 0.1)],
      required: 'Coefficients a₀, aₙ, bₙ and the approximation error.',
      eqs: ['fourier', 'fcoef'],
      calc(p) { const f = t => wave(p.wf, t / p.tau); const c = coeffs(f, p.tau, p.N); const w = 2 * Math.PI / p.tau; const ap = t => c.a[0] / 2 + c.a.slice(1).reduce((s, a, i) => s + a * Math.cos((i + 1) * w * t) + c.b[i + 1] * Math.sin((i + 1) * w * t), 0);
        let e = 0; const M = 600; for (let i = 0; i < M; i++) { const t = (i + .5) / M * p.tau; e += (f(t) - ap(t)) ** 2; } return { c, f, ap, w, rms: Math.sqrt(e / M), even: c.b.every(v => Math.abs(v) < 1e-3), odd: c.a.every(v => Math.abs(v) < 1e-3) }; },
      subs(p, r) { const z = v => Math.abs(v) < 1e-4 ? 0 : v; return [R`a_0=${V.ft(z(r.c.a[0]))}`, R`a_{1..5}=${r.c.a.slice(1, 6).map(v => V.ft(z(v), 3)).join(',\ ')}`, R`b_{1..5}=${r.c.b.slice(1, 6).map(v => V.ft(z(v), 3)).join(',\ ')}`]; },
      results(p, r) { return [['التماثل', r.even ? 'زوجية ← bₙ = 0' : r.odd ? 'فردية ← aₙ = 0' : 'لا زوجية ولا فردية', ''], ['خطأ RMS', r.rms, '—'], ['ω = 2π/τ', r.w, 'rad/s']]; },
      meaning(p, r) { return `<p>${p.wf === 'square' || p.wf === 'saw' ? 'Jumps converge slowly (coefficients ∝ 1/n) and keep an overshoot near the discontinuity (Gibbs phenomenon).' : 'Continuous waveforms converge fast (coefficients ∝ 1/n²): a few harmonics are already excellent.'} With ${p.N} harmonics the RMS error is ${V.fmt(r.rms, 3)}.</p>`; },
      sim(p, r) { const T = 2 * p.tau, t = V.linspace(0, T, 1201); const F = Array.from(t, s => r.f(s)), Fa = Array.from(t, r.ap); const n = Array.from({ length: p.N }, (_, i) => i + 1);
        return { scene: { type: 'smd', t, x: Fa.map(v => v * 0.01), F: Fa, wvis: r.w }, plots: [V.tplot(t, [{ y: F, name: 'الدقيقة' }, { y: Fa, name: `${p.N} توافقيات` }], { title: 'تقريب فورييه', ylab: 'F(t)' }), { title: 'المعاملات', xlab: 'n', ylab: 'القيمة', x: n, lines: [{ y: r.c.a.slice(1), name: 'aₙ', dots: true }, { y: r.c.b.slice(1), name: 'bₙ', dots: true }] }], params: [['خطأ RMS', V.fmt(r.rms, 3)]], explain: 'الكتلة المتحركة مدفوعة بالقوة التقريبية (بمقياس رسم).' }; }
    },
  ]
});
})();
