/* chapters.js — equation library, helpers, Chapters 1–4 (content from lectures L01–L04) */
'use strict';
const R = String.raw;

/* ---------- Equation library (final equations exactly as in the lecture slides) ---------- */
V.EQ = {
  wn: { name: 'Natural frequency', tex: R`\omega_n=\sqrt{\dfrac{k}{m}}`, use: 'Any mass–spring system; first quantity to compute.', vars: [[R`\omega_n`, 'natural frequency', 'rad/s'], ['k', 'stiffness', 'N/m'], ['m', 'mass', 'kg']], src: 'L05 s5' },
  period: { name: 'Period & frequency', tex: R`\tau=\dfrac{2\pi}{\omega},\quad f=\dfrac{1}{\tau}=\dfrac{\omega}{2\pi}`, use: 'Convert between rad/s, Hz and seconds.', vars: [[R`\tau`, 'period', 's'], ['f', 'linear frequency', 'Hz'], [R`\omega`, 'circular frequency', 'rad/s']], src: 'L02 s34' },
  harm: { name: 'Harmonic motion', tex: R`x(t)=A\sin(\omega t+\phi),\ \ \ddot x=-\omega^2x`, use: 'Describes any harmonic (sinusoidal) motion.', vars: [['A', 'amplitude', 'm'], [R`\phi`, 'phase angle', 'rad']], src: 'L02 s32–33' },
  beat: { name: 'Beats', tex: R`x(t)=2X\cos\dfrac{\delta t}{2}\cos\!\left(\omega+\dfrac{\delta}{2}\right)t`, use: 'Two harmonics with nearly equal frequencies added together.', vars: [['X', 'amplitude of each motion', 'm'], [R`\delta`, 'beat frequency (difference)', 'rad/s']], src: 'L02 s37–38' },
  krod: { name: 'Rod (axial) stiffness', tex: R`k_{eq}=\dfrac{EA}{L}`, use: 'Bar, cable or rope loaded along its axis.', vars: [['E', "Young's modulus", 'Pa'], ['A', 'cross-section area', 'm²'], ['L', 'length', 'm']], src: 'L02 s16' },
  kcant: { name: 'Cantilever tip stiffness', tex: R`k_{eq}=\dfrac{3EI}{l^3}`, use: 'Load at the free end of a cantilever.', vars: [['I', 'area moment of inertia', 'm⁴'], ['l', 'length', 'm']], src: 'L02 s17' },
  kpar: { name: 'Springs in parallel', tex: R`k_{eq}=k_1+k_2+\dots+k_n`, use: 'All springs share the same deflection.', vars: [[R`k_i`, 'spring stiffness', 'N/m']], src: 'L02 s18' },
  kser: { name: 'Springs in series', tex: R`\dfrac1{k_{eq}}=\dfrac1{k_1}+\dfrac1{k_2}+\dots+\dfrac1{k_n}`, use: 'All springs carry the same force.', vars: [[R`k_i`, 'spring stiffness', 'N/m']], src: 'L02 s19' },
  khoist: { name: 'Hoisting drum', tex: R`k_{eq}=\dfrac{E}{4}\left(\dfrac{\pi a t^3 d^2}{\pi d^2 b^3+l a t^3}\right)`, use: 'Cantilever beam (k_b) in series with the wire rope (k_r).', vars: [['a, t', 'beam width, thickness', 'm'], ['b', 'beam length', 'm'], ['d, l', 'rope diameter, length', 'm']], src: 'L02 s22' },
  meqspr: { name: 'Mass of a spring', tex: R`m_{eq}=M+\dfrac{m}{3}`, use: 'Spring of mass m carrying end mass M.', vars: [['M', 'end mass', 'kg'], ['m', 'spring mass', 'kg']], src: 'L02 s26' },
  meqcant: { name: 'Mass of a cantilever', tex: R`m_{eq}=M+\dfrac{33}{140}m`, use: 'Cantilever of mass m carrying end mass M.', vars: [['M', 'end mass', 'kg'], ['m', 'beam mass', 'kg']], src: 'L02 s26' },
  eomfree: { name: 'EOM – free undamped', tex: R`m\ddot x+kx=0`, use: 'No damping and no external force.', vars: [[R`\ddot x`, 'acceleration', 'm/s²']], src: 'L03 s4–5' },
  eompend: { name: 'EOM – simple pendulum', tex: R`l\ddot\theta+g\theta=0,\quad \omega_n=\sqrt{\dfrac{g}{l}}`, use: 'Small angles: sin θ ≈ θ.', vars: [['l', 'length', 'm'], ['g', 'gravity', 'm/s²']], src: 'L03 s6, L05 s11' },
  eomrock: { name: 'EOM – rocker arm', tex: R`\Big(m_1+\tfrac{J_0}{a^2}+\tfrac{m_2b^2}{a^2}\Big)\ddot x+c\dot x+\Big(\tfrac{k_2b^2}{a^2}+\tfrac{k_t}{a^2}+k_1\Big)x=0`, use: 'Rocker arm assembly, coordinate x of m₁.', vars: [[R`J_0`, 'bar inertia about O', 'kg·m²'], ['a, b', 'arm lengths', 'm'], [R`k_t`, 'torsional spring', 'N·m/rad']], src: 'L03 s14' },
  eomex4: { name: 'EOM – pulley system (Ex. 4)', tex: R`\Big(m+\tfrac{J_1}{r_p^2}+\tfrac{J_p}{r_p^2}+\tfrac{m_2l_1^2}{r_p^2}+\tfrac{m_cl_1^2}{r_p^2}+\tfrac{J_cl_1^2}{r_c^2r_p^2}\Big)\ddot x+\Big(k_1+\tfrac{k_2l_1^2}{r_p^2}+m_1g\tfrac{l_1}{2r_p^2}\Big)x=0`, use: 'Pulley–link–cylinder system of L03 Example 4.', vars: [[R`J_1=\tfrac{m_1l_1^2}{3}`, 'link 1 inertia', 'kg·m²'], [R`J_c=\tfrac{m_cr_c^2}{2}`, 'cylinder inertia', 'kg·m²']], src: 'L03 s20, L02 s24' },
  meqeq: { name: 'Equivalent system', tex: R`m_{eq}\ddot x+c\dot x+k_{eq}x=0`, use: 'Any SDOF system reduces to this form.', vars: [[R`m_{eq}`, 'equivalent mass', 'kg'], [R`k_{eq}`, 'equivalent stiffness', 'N/m']], src: 'L03 s15' },
  energy: { name: 'Conservation of energy', tex: R`\dfrac{d}{dt}(T+U)=0`, use: 'Conservative (undamped) systems.', vars: [['T', 'kinetic energy', 'J'], ['U', 'potential energy', 'J']], src: 'L04 s3' },
  lagr: { name: 'Lagrange equation', tex: R`\dfrac{d}{dt}\dfrac{\partial\mathcal L}{\partial\dot q_i}-\dfrac{\partial\mathcal L}{\partial q_i}=Q_i,\quad \mathcal L=T-U`, use: 'Energy-based EOM; Q_i holds damping and external forces.', vars: [[R`q_i`, 'generalized coordinate', '—'], [R`Q_i`, 'generalized force', 'N or N·m']], src: 'L04 s4–5' },
  rayl: { name: 'Rayleigh dissipation', tex: R`R=\tfrac12c\dot x^2,\quad Q=-\dfrac{\partial R}{\partial\dot x}=-c\dot x`, use: 'Adds viscous damping to the Lagrange equation.', vars: [['c', 'damping coefficient', 'N·s/m']], src: 'L04 s5, s9' },
  freeUnd: { name: 'Free undamped response', tex: R`x(t)=x_0\cos\omega_nt+\dfrac{v_0}{\omega_n}\sin\omega_nt`, use: 'Initial displacement x₀ and velocity v₀, no damping.', vars: [[R`x_0`, 'initial displacement', 'm'], [R`v_0`, 'initial velocity', 'm/s']], src: 'L05 s9–10' },
  ampUnd: { name: 'Amplitude & phase (undamped)', tex: R`A=\dfrac{\sqrt{\omega_n^2x_0^2+v_0^2}}{\omega_n},\quad \phi=\tan^{-1}\dfrac{\omega_nx_0}{v_0}`, use: 'Solution form x = A sin(ωₙt + φ). Check the quadrant of φ!', vars: [], src: 'L05 s6, s10' },
  pendResp: { name: 'Pendulum response', tex: R`\theta(t)=\theta_0\cos\sqrt{\tfrac gl}\,t+\omega_0\sqrt{\tfrac lg}\sin\sqrt{\tfrac gl}\,t`, use: 'Small-angle pendulum released with θ₀, ω₀.', vars: [[R`\theta_0`, 'initial angle', 'rad'], [R`\omega_0`, 'initial angular velocity', 'rad/s']], src: 'L05 s11' },
  impact: { name: 'Impact initial conditions', tex: R`v_{before}=\sqrt{2gh},\ \ m v_{before}=(M+m)v_{after},\ \ x_0=\dfrac{mg}{k}`, use: 'Mass dropped onto a system and sticking (no rebound).', vars: [['h', 'drop height', 'm']], src: 'L05 s14–15' },
  cc: { name: 'Critical damping & damping ratio', tex: R`c_c=2\sqrt{km}=2m\omega_n,\qquad \zeta=\dfrac{c}{c_c}`, use: 'Classifies the response: ζ<1 under-, ζ=1 critically, ζ>1 over-damped.', vars: [[R`c_c`, 'critical damping', 'N·s/m'], [R`\zeta`, 'damping ratio', '—']], src: 'L05 s21' },
  roots: { name: 'Characteristic roots', tex: R`\lambda=\left(-\zeta\pm\sqrt{\zeta^2-1}\right)\omega_n`, use: 'Sign of ζ²−1 sets oscillatory vs. non-oscillatory decay.', vars: [], src: 'L05 s22' },
  wd: { name: 'Damped natural frequency', tex: R`\omega_d=\omega_n\sqrt{1-\zeta^2}`, use: 'Oscillation frequency of an underdamped system.', vars: [[R`\omega_d`, 'damped natural frequency', 'rad/s']], src: 'L05 s25' },
  freeUnder: { name: 'Underdamped free response', tex: R`x(t)=e^{-\zeta\omega_nt}\Big(x_0\cos\omega_dt+\dfrac{v_0+\zeta\omega_nx_0}{\omega_d}\sin\omega_dt\Big)`, use: 'ζ < 1. Equivalent: A e^{−ζωₙt} sin(ω_d t + φ).', vars: [], src: 'L05 s24' },
  ampUnder: { name: 'A and φ (underdamped)', tex: R`A=\dfrac{\sqrt{(\omega_dx_0)^2+(v_0+\zeta\omega_nx_0)^2}}{\omega_d},\ \ \tan\phi=\dfrac{x_0\omega_d}{v_0+\zeta\omega_nx_0}`, use: 'For the form x = A e^{−ζωₙt} sin(ω_d t + φ).', vars: [], src: 'L05 s24' },
  freeCrit: { name: 'Critically damped response', tex: R`x(t)=\big(x_0+(v_0+\omega_nx_0)t\big)e^{-\omega_nt}`, use: 'ζ = 1: fastest return without overshoot.', vars: [], src: 'L05 s26' },
  freeOver: { name: 'Overdamped response', tex: R`x(t)=e^{-\zeta\omega_nt}\big(a_1e^{-\omega_n\sqrt{\zeta^2-1}t}+a_2e^{\omega_n\sqrt{\zeta^2-1}t}\big)`, use: 'ζ > 1: slow, non-oscillatory return.', vars: [], src: 'L05 s27' },
  logdec: { name: 'Logarithmic decrement', tex: R`\delta=\dfrac1m\ln\dfrac{x_1}{x_{m+1}},\qquad \zeta=\dfrac{\delta}{\sqrt{(2\pi)^2+\delta^2}}`, use: 'Measure ζ from two peaks m cycles apart.', vars: [[R`\delta`, 'logarithmic decrement', '—'], [R`x_1`, 'first peak', 'm']], src: 'L05 s32' },
  restit: { name: 'Momentum & restitution', tex: R`M(v_{a2}-v_{a1})=m(v_{t1}-v_{t2}),\quad r=-\dfrac{v_{a2}-v_{t2}}{v_{a1}-v_{t1}}`, use: 'Impact with partial rebound (coefficient of restitution r).', vars: [['r', 'coefficient of restitution', '—']], src: 'L05 s38' },
  dst: { name: 'Static deflection', tex: R`\delta_{st}=\dfrac{F_0}{k}`, use: 'Deflection under the force amplitude applied statically.', vars: [[R`\delta_{st}`, 'static deflection', 'm'], [R`F_0`, 'force amplitude', 'N']], src: 'L06 s7' },
  Xund: { name: 'Undamped forced amplitude', tex: R`X=\dfrac{F_0}{k-m\omega^2}=\dfrac{\delta_{st}}{1-(\omega/\omega_n)^2}`, use: 'Steady-state amplitude, no damping. Negative X = out of phase.', vars: [[R`\omega`, 'excitation frequency', 'rad/s']], src: 'L06 s7, s12' },
  totUndCos: { name: 'Total response – undamped, cosine force', tex: R`x(t)=x_0\cos\omega_nt+\dfrac{v_0}{\omega_n}\sin\omega_nt+\dfrac{f_0\,(\cos\omega t-\cos\omega_nt)}{\omega_n^2-\omega^2}`, use: 'Undamped system with F₀ cos ωt.', vars: [[R`f_0`, 'F₀/m', 'N/kg']], src: 'L06 s10' },
  beating: { name: 'Beating', tex: R`x(t)=\dfrac{f_0}{2\varepsilon\omega}\sin\varepsilon t\,\sin\omega t,\quad \varepsilon=\dfrac{\omega_n-\omega}{2},\quad \tau_b=\dfrac{2\pi}{\omega_n-\omega}`, use: 'ω close to ωₙ, zero initial conditions.', vars: [[R`\omega_b`, 'beat frequency = ωₙ−ω', 'rad/s'], [R`\tau_b`, 'period of beating', 's']], src: 'L06 s19–21' },
  Xdamp: { name: 'Damped forced amplitude & phase', tex: R`X=\dfrac{\delta_{st}}{\sqrt{(1-r^2)^2+(2\zeta r)^2}},\quad \theta=\tan^{-1}\dfrac{2\zeta r}{1-r^2}`, use: 'Steady-state response x_p = X cos(ωt − θ) for F₀ cos ωt.', vars: [['r', 'frequency ratio ω/ωₙ', '—'], [R`\theta`, 'phase lag', 'rad']], src: 'L06 s26' },
  MF: { name: 'Magnification factor', tex: R`M=\dfrac{X}{\delta_{st}}=\dfrac{1}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}`, use: 'Dynamic amplification of the static deflection.', vars: [['M', 'magnification factor', '—']], src: 'L06 s27' },
  Mmax: { name: 'Peak magnification', tex: R`r_{peak}=\sqrt{1-2\zeta^2},\quad M_{max}=\dfrac{1}{2\zeta\sqrt{1-\zeta^2}},\quad M_{r=1}=\dfrac1{2\zeta}`, use: 'Valid for 0 < ζ < 1/√2.', vars: [], src: 'L06 s27–28' },
  Q: { name: 'Quality factor & bandwidth', tex: R`Q\approx\dfrac1{2\zeta},\quad \Delta\omega=\omega_2-\omega_1\approx2\zeta\omega_n,\quad R_{1,2}^2=1-2\zeta^2\mp2\zeta\sqrt{1+\zeta^2}`, use: 'Light damping; half-power points where M = Q/√2.', vars: [['Q', 'quality factor', '—']], src: 'L06 s38–40' },
  totDamp: { name: 'Total response – damped, cosine force', tex: R`x(t)=Ae^{-\zeta\omega_nt}\sin(\omega_dt+\phi)+X\cos(\omega t-\theta)`, use: 'Transient + steady state. A, φ from initial conditions.', vars: [], src: 'L06 s30, s33' },
  phiForced: { name: 'A and φ for forced response (cosine)', tex: R`\tan\phi=\dfrac{\omega_d(x_0-X\cos\theta)}{v_0+(x_0-X\cos\theta)\zeta\omega_n-\omega X\sin\theta},\quad A=\dfrac{x_0-X\cos\theta}{\sin\phi}`, use: 'Real part (cosine excitation). Use atan2 for the correct quadrant.', vars: [], src: 'L06 s30' },
  FT: { name: 'Force transmitted to base', tex: R`F_T=F_0\sqrt{\dfrac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}},\quad \phi_T=\tan^{-1}\dfrac{2\zeta r^3}{1-r^2+(2\zeta r)^2}`, use: 'Spring + damper force on the foundation, f_T = kx + c ẋ.', vars: [[R`F_T`, 'transmitted force amplitude', 'N']], src: 'L06 s36–37' },
  kbeam: { name: 'Beam stiffness at load point', tex: R`k=\dfrac{192EI}{l^3}\ \text{(fixed–fixed, center)},\quad k_1=\dfrac{3EI}{a^3},\quad k_2=\dfrac{6EI}{a^2(3l-a)}`, use: 'Clamped plate (L06 s17) or cantilever wing (L06 s45, s49).', vars: [['I', 'area moment = bh³/12', 'm⁴']], src: 'L06 s17, s45, s49' },
  baseX: { name: 'Base excitation – displacement transmissibility', tex: R`\dfrac{X}{Y}=\left[\dfrac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}\right]^{1/2},\quad \tan\phi=\dfrac{2\zeta r^3}{1+(4\zeta^2-1)r^2}`, use: 'Mass on spring–damper with base motion y = Y sin ωt.', vars: [['Y', 'base amplitude', 'm'], ['X', 'mass amplitude', 'm']], src: 'L07 s5' },
  baseFT: { name: 'Base excitation – force transmitted', tex: R`F_T=kr^2Y\left[\dfrac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}\right]^{1/2}=kr^2X`, use: 'Force passed to the base through spring and damper.', vars: [], src: 'L07 s8' },
  baseZ: { name: 'Relative motion', tex: R`Z=Y\dfrac{r^2}{\sqrt{(1-r^2)^2+(2\zeta r)^2}},\quad \tan\theta=\dfrac{2\zeta r}{1-r^2}`, use: 'z = x − y, motion of the mass relative to the base.', vars: [['Z', 'relative amplitude', 'm']], src: 'L07 s11' },
  unb: { name: 'Rotating unbalance', tex: R`m\ddot x+c\dot x+kx=m_0\varepsilon\omega^2\sin\omega t,\quad \dfrac{mX}{m_0\varepsilon}=\dfrac{r^2}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}`, use: 'Machine of total mass m with unbalanced mass m₀ at radius ε.', vars: [[R`m_0`, 'unbalanced mass', 'kg'], [R`\varepsilon`, 'eccentricity', 'm']], src: 'L07 s22–23' },
  unbMax: { name: 'Unbalance – peak', tex: R`r=\dfrac1{\sqrt{1-2\zeta^2}},\quad \Big(\dfrac{mX}{m_0\varepsilon}\Big)_{max}=\dfrac1{2\zeta\sqrt{1-\zeta^2}},\quad \Big(\dfrac{mX}{m_0\varepsilon}\Big)_{r=1}=\dfrac1{2\zeta}`, use: 'For 0 < ζ < 1/√2.', vars: [], src: 'L07 s26, s29' },
  fourier: { name: 'Fourier series', tex: R`F(t)=\dfrac{a_0}{2}+\sum_{n=1}^{\infty}\big(a_n\cos n\omega t+b_n\sin n\omega t\big),\quad \omega=\dfrac{2\pi}{\tau}`, use: 'Approximate any periodic force by harmonics.', vars: [[R`\tau`, 'period of the force', 's']], src: 'L08 s5' },
  fcoef: { name: 'Fourier coefficients', tex: R`a_n=\dfrac2\tau\int_0^\tau F(t)\cos n\omega t\,dt,\quad b_n=\dfrac2\tau\int_0^\tau F(t)\sin n\omega t\,dt`, use: 'Even function → b_n = 0; odd function → a_n = 0.', vars: [], src: 'L08 s6, s16' },
  fresp: { name: 'Steady state for periodic force', tex: R`x_p=\dfrac{a_0}{2k}+\sum_n\dfrac{a_n/k}{\sqrt{(1-n^2r^2)^2+(2\zeta nr)^2}}\cos(n\omega t-\theta_n)+\sum_n\dfrac{b_n/k}{\sqrt{\cdots}}\sin(n\omega t-\theta_n)`, use: 'Superposition of each harmonic’s steady-state response.', vars: [[R`\theta_n`, R`\tan^{-1}\frac{2\zeta nr}{1-n^2r^2}`, 'rad']], src: 'L08 s11–12' },
};

/* ---------- helpers ---------- */
V.I = (k, tex, label, unit, v, min, max, step, extra = {}) => ({ k, tex, label, unit, v, min, max, step, ...extra });
V.S = (k, label, opts, v, extra = {}) => ({ k, label, type: 'sel', opts, v, ...extra });
V.autoUnit = (arr) => { const m = V.maxAbs(arr); return m < 0.05 ? { s: 1000, u: 'mm' } : { s: 1, u: 'm' }; };
V.tplot = (t, arrs, o = {}) => ({ title: o.title, xlab: 'الزمن t [s]', ylab: o.ylab, x: t, cursor: true, lines: arrs, legendPos: o.lp, ylim: o.ylim, vlines: o.vlines, marks: o.marks });
V.xva = (Rr, o = {}) => {
  const u = V.autoUnit(Rr.x); const sc = a => Array.from(a, v => v * u.s);
  const out = [V.tplot(Rr.t, [{ y: sc(Rr.x), name: o.xname }].concat(o.extraX ? o.extraX.map(e => ({ ...e, y: sc(e.y) })) : []), { title: 'الإزاحة مع الزمن', ylab: `x [${u.u}]` })];
  const uv = V.maxAbs(Rr.v) < 0.05 ? { s: 1000, u: 'mm/s' } : { s: 1, u: 'm/s' };
  out.push(V.tplot(Rr.t, [{ y: Array.from(Rr.v, v => v * uv.s), color: V.COL[1] }], { title: 'السرعة مع الزمن', ylab: `v [${uv.u}]` }));
  out.push(V.tplot(Rr.t, [{ y: Array.from(Rr.a), color: V.COL[4] }], { title: 'التسارع مع الزمن', ylab: 'a [m/s²]' }));
  return out;
};
/* nonlinear 1-DOF RK4: acc(t,x,v) */
V.rk1 = (acc, x0, v0, T, N, sub = 8) => {
  const t = new Float64Array(N + 1), x = new Float64Array(N + 1), v = new Float64Array(N + 1), a = new Float64Array(N + 1);
  let X = x0, Vv = v0; const h = T / N / sub;
  for (let i = 0; i <= N; i++) {
    const ti = i * T / N; t[i] = ti; x[i] = X; v[i] = Vv; a[i] = acc(ti, X, Vv);
    for (let s = 0; s < sub; s++) { const tt = ti + s * h;
      const k1x = Vv, k1v = acc(tt, X, Vv), k2x = Vv + h / 2 * k1v, k2v = acc(tt + h / 2, X + h / 2 * k1x, Vv + h / 2 * k1v);
      const k3x = Vv + h / 2 * k2v, k3v = acc(tt + h / 2, X + h / 2 * k2x, Vv + h / 2 * k2v), k4x = Vv + h * k3v, k4v = acc(tt + h, X + h * k3x, Vv + h * k3v);
      X += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); Vv += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); }
  }
  return { t, x, v, a };
};
V.dampClass = z => z < 1e-9 ? 'غير مخمَّد (ζ = 0)' : z < 1 - 1e-9 ? 'تخميد ناقص (ζ < 1)' : z <= 1 + 1e-9 ? 'تخميد حرج (ζ = 1)' : 'تخميد زائد (ζ > 1)';

V.CH = [];

/* =====================  CHAPTER 1 — Introduction (L01)  ===================== */
V.CH.push({
  n: 1, L: 'L01', title: 'Introduction', sub: 'What vibration is and how systems are classified',
  intro: 'Vibration is any motion that repeats after an interval of time. Every vibrating system stores potential energy (spring), kinetic energy (mass) and loses energy (damping). This lecture has no numerical examples, so the labs below let you see each classification from slides 10–15 and resonance from slide 7.',
  eqs: ['wn', 'period', 'cc'],
  examples: [
    {
      id: 'classify', title: 'Classify a vibrating system', short: 'Free/forced · damped · linear · random', src: { L: 'L01', a: 11, b: 15 }, lab: true,
      problem: 'Choose each classification from slide 15 and watch how the same mass–spring system responds. The mass and stiffness are illustrative values.',
      inputs: [V.S('exc', 'Excitation', [['free', 'Free'], ['forced', 'Forced – deterministic'], ['random', 'Forced – random']], 'free'),
        V.S('damp', 'Damping', [['und', 'Undamped'], ['damp', 'Damped']], 'und'),
        V.S('lin', 'Linearity', [['lin', 'Linear'], ['nl', 'Nonlinear (stiffening spring)']], 'lin'),
        V.I('m', 'm', 'Mass', 'kg', 1, 0.2, 5, 0.1), V.I('k', 'k', 'Stiffness', 'N/m', 400, 50, 2000, 10)],
      required: 'The classification of the system and the shape of its response.',
      eqs: ['wn', 'cc'],
      calc(p) { const sd = V.sdof(p.m, 0, p.k); return { wn: sd.wn, cls: `${p.exc === 'free' ? 'حر' : p.exc === 'forced' ? 'قسري محدد' : 'قسري عشوائي'}, ${p.damp === 'und' ? 'غير مخمَّد' : 'مخمَّد'}, ${p.lin === 'lin' ? 'خطي' : 'غير خطي'}` }; },
      subs(p, r) { return [R`\omega_n=\sqrt{${p.k}/${p.m}}=${V.ft(r.wn)}\ \text{rad/s}`, p.damp === 'damp' ? R`\zeta=0.05\ \text{(illustrative)}` : R`c=0\ \Rightarrow\ \zeta=0`]; },
      results(p, r) { return [['التصنيف', r.cls, ''], [R`\omega_n`, r.wn, 'rad/s']]; },
      meaning(p, r) {
        const a = [];
        a.push(p.exc === 'free' ? 'Free: after the initial push the system vibrates at its own natural frequency (slide 11).' : p.exc === 'forced' ? 'Forced: after the start-up transient the system vibrates at the excitation frequency, not its natural frequency (slide 11).' : 'Random: the force magnitude cannot be predicted at any instant, so the response is irregular (slide 12).');
        a.push(p.damp === 'und' ? 'Undamped: no energy is lost, so free motion never decays (slide 13).' : 'Damped: energy is dissipated and free motion decays with time (slide 13).');
        a.push(p.lin === 'lin' ? 'Linear: doubling the input doubles the response; frequency does not depend on amplitude.' : 'Nonlinear: the stiffening spring makes the frequency depend on amplitude (slide 14).');
        return '<ul>' + a.map(s => `<li>${s}</li>`).join('') + '</ul>';
      },
      sim(p, r) {
        const wn = r.wn, z = p.damp === 'damp' ? 0.05 : 0, c = 2 * z * p.m * wn, knl = p.lin === 'nl' ? p.k * 4000 : 0;
        const T = 12 * 2 * Math.PI / wn, N = 1500; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
        const nr = 400, rv = Array.from({ length: nr + 1 }, rnd); const F0 = p.k * 0.01;
        const f = t => p.exc === 'free' ? 0 : p.exc === 'forced' ? F0 * Math.cos(0.6 * wn * t) : 3 * F0 * (rv[Math.floor(t / T * nr)] + rv[Math.min(nr, Math.floor(t / T * nr) + 1)]);
        const o = V.rk1((t, x, v) => (f(t) - c * v - p.k * x - knl * x * x * x) / p.m, p.exc === 'free' ? 0.02 : 0, 0, T, N);
        const Fa = Array.from(o.t, f);
        return { scene: { type: 'smd', t: o.t, x: o.x, c, F: p.exc === 'free' ? null : Fa, wvis: wn },
          plots: [V.tplot(o.t, [{ y: Array.from(o.x, v => v * 1000), name: 'x(t)' }], { title: 'الإزاحة مع الزمن', ylab: 'x [mm]' }),
            V.tplot(o.t, [{ y: Fa, color: V.COL[1] }], { title: 'القوة المؤثرة F(t)', ylab: 'F [N]' }), V.xva(o)[1]],
          params: [['ωₙ', V.fmt(wn) + ' rad/s'], ['ζ', z], ['النوع', r.cls]] };
      }
    },
    {
      id: 'resonance', title: 'Resonance', short: 'Excitation frequency = natural frequency', src: { L: 'L01', a: 7, b: 7 }, lab: true,
      problem: 'Resonance occurs when the excitation frequency matches the natural frequency, producing excessive deformation (slide 7). Move the excitation frequency toward ωₙ. Values are illustrative.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 2, 0.5, 10, 0.1), V.I('k', 'k', 'Stiffness', 'N/m', 800, 100, 5000, 10), V.I('w', R`\omega`, 'Excitation frequency', 'rad/s', 18, 1, 60, 0.1), V.I('z', R`\zeta`, 'Damping ratio', '—', 0.02, 0, 0.5, 0.005), V.I('F0', R`F_0`, 'Force amplitude', 'N', 10, 1, 100, 1)],
      required: 'How close the excitation is to resonance, and the resulting amplitude.',
      eqs: ['wn', 'MF'],
      calc(p) { const sd = V.sdof(p.m, 0, p.k), r = p.w / sd.wn; return { wn: sd.wn, r, M: V.MF(r, p.z), X: p.F0 / p.k * V.MF(r, p.z) }; },
      subs(p, r) { return [R`\omega_n=\sqrt{${p.k}/${p.m}}=${V.ft(r.wn)}`, R`r=\omega/\omega_n=${p.w}/${V.ft(r.wn)}=${V.ft(r.r)}`, R`M=1/\sqrt{(1-${V.ft(r.r)}^2)^2+(2\cdot${p.z}\cdot${V.ft(r.r)})^2}=${V.ft(r.M)}`]; },
      results(p, r) { return [[R`\omega_n`, r.wn, 'rad/s'], ['r', r.r, '—'], ['M', r.M, '—'], ['X', r.X * 1000, 'mm']]; },
      meaning(p, r) { return Math.abs(r.r - 1) < 0.08 ? `<p class="bad">Near resonance (r = ${V.fmt(r.r, 3)}): the steady amplitude is ${V.fmt(r.M, 3)}× the static deflection. With little damping this is how structures such as the Tacoma Narrows Bridge failed (slide 6).</p>` : `<p>r = ${V.fmt(r.r, 3)} is ${r.r < 1 ? 'below' : 'above'} resonance, so the amplitude is only ${V.fmt(r.M, 3)}× the static deflection. Move ω toward ωₙ = ${V.fmt(r.wn, 4)} rad/s to see the amplitude build up.</p>`; },
      sim(p, r) { const c = 2 * p.z * Math.sqrt(p.k * p.m), T = Math.min(60, Math.max(25 * 2 * Math.PI / r.wn, 4 / Math.max(p.z * r.wn, 0.05)));
        const o = V.respond({ m: p.m, c, k: p.k, w: p.w, P: V.C.c(p.F0, 0), T, N: 2500 });
        return { scene: { type: 'smd', t: o.t, x: o.x, c, F: o.F, wvis: Math.max(p.w, r.wn) }, plots: [V.xva(o)[0], V.freqPlot('mf', p.z, r.r), V.tplot(o.t, [{ y: o.F, color: V.COL[1] }], { title: 'قوة الإثارة', ylab: 'F [N]' })],
          params: [['ωₙ', V.fmt(r.wn) + ' rad/s'], ['ω', p.w + ' rad/s'], ['r', V.fmt(r.r, 3)], ['M', V.fmt(r.M, 3)]] }; }
    },
  ]
});

/* =====================  CHAPTER 2 — Modeling (L02)  ===================== */
V.CH.push({
  n: 2, L: 'L02', title: 'Modeling', sub: 'Springs, masses, dampers and harmonic motion',
  intro: 'Any elastic member acts as a spring, any inertia as a mass, and energy loss as a damper. Combine them into equivalent elements to build a discrete (lumped) model. Lecture 2 points to textbook examples for its numbers, so these labs use the slide formulas with values you can change.',
  eqs: ['krod', 'kcant', 'kpar', 'kser', 'khoist', 'meqspr', 'meqcant', 'harm', 'period', 'beat'],
  refs: [{ t: 'Suspension system (parallel springs) – Rao Example 1.5', L: 'L02', s: 20 }, { t: 'Propeller shaft – Rao Example 1.6', L: 'L02', s: 21 }, { t: 'Cam-follower equivalent mass – Rao Example 1.12', L: 'L02', s: 25 }],
  examples: [
    {
      id: 'elastic', title: 'Equivalent stiffness of elastic elements', short: 'Rod EA/L · cantilever 3EI/l³', src: { L: 'L02', a: 16, b: 17 }, lab: true,
      problem: 'Model a rod under axial load or a cantilever loaded at its tip as an equivalent spring, then attach a mass to see the natural frequency. The slides give the formulas only; the values are illustrative.',
      inputs: [V.S('type', 'Element', [['rod', 'Rod – axial (s16)'], ['cant', 'Cantilever – tip load (s17)']], 'cant'),
        V.I('E', 'E', "Young's modulus", 'GPa', 200, 1, 400, 1), V.I('L', 'L', 'Length', 'm', 1, 0.1, 5, 0.01),
        V.I('A', 'A', 'Area (rod)', 'mm²', 100, 1, 5000, 1), V.I('I', 'I', 'Moment of inertia (beam)', 'mm⁴', 5000, 10, 1e6, 10), V.I('m', 'm', 'Attached mass', 'kg', 10, 0.5, 200, 0.5)],
      required: 'The equivalent stiffness k_eq and the natural frequency of the attached mass.',
      eqs: ['krod', 'kcant', 'wn'],
      calc(p) { const E = p.E * 1e9, k = p.type === 'rod' ? E * p.A * 1e-6 / p.L : 3 * E * p.I * 1e-12 / p.L ** 3; return { k, wn: Math.sqrt(k / p.m), dst: p.m * V.g / k }; },
      subs(p, r) { return p.type === 'rod' ? [R`k_{eq}=\dfrac{EA}{L}=\dfrac{${p.E}\times10^9\cdot${p.A}\times10^{-6}}{${p.L}}=${V.ft(r.k)}\ \text{N/m}`, R`\omega_n=\sqrt{${V.ft(r.k)}/${p.m}}=${V.ft(r.wn)}\ \text{rad/s}`]
        : [R`k_{eq}=\dfrac{3EI}{l^3}=\dfrac{3\cdot${p.E}\times10^9\cdot${p.I}\times10^{-12}}{${p.L}^3}=${V.ft(r.k)}\ \text{N/m}`, R`\omega_n=\sqrt{${V.ft(r.k)}/${p.m}}=${V.ft(r.wn)}\ \text{rad/s}`]; },
      results(p, r) { return [[R`k_{eq}`, r.k, 'N/m'], [R`\omega_n`, r.wn, 'rad/s'], [R`f_n`, r.wn / 2 / Math.PI, 'Hz'], [R`\delta_{st}=mg/k`, r.dst * 1000, 'mm']]; },
      meaning(p, r) { return p.type === 'rod' ? '<p>An axially loaded rod is very stiff: stiffness grows with area and falls with length (1/L). A heavier mass or a longer rod lowers ωₙ.</p>' : '<p>A cantilever is far softer than a rod because k ∝ 1/l³: doubling the length divides the stiffness by 8 and the natural frequency by about 2.8.</p>'; },
      sim(p, r) { const o = V.respond({ m: p.m, c: 0, k: r.k, x0: r.dst * 0.3 || 1e-3, T: 5 * 2 * Math.PI / r.wn, N: 900 });
        return { scene: p.type === 'cant' ? { type: 'beam', kind: 'cant', a: 1, t: o.t, x: o.x, wvis: r.wn } : { type: 'smd', t: o.t, x: o.x, wvis: r.wn, hang: true }, plots: V.xva(o).slice(0, 2), params: [['k_eq', V.fmt(r.k) + ' N/m'], ['ωₙ', V.fmt(r.wn) + ' rad/s']] }; }
    },
    {
      id: 'springs', title: 'Springs in parallel and in series', short: 'k₁ + k₂ + k₃  vs  1/Σ(1/kᵢ)', src: { L: 'L02', a: 18, b: 19 }, lab: true,
      problem: 'Three springs support a weight W. Compare the equivalent stiffness, static deflection and natural frequency when they are connected in parallel and in series. Values are illustrative.',
      inputs: [V.I('k1', R`k_1`, 'Spring 1', 'N/m', 2000, 100, 10000, 50), V.I('k2', R`k_2`, 'Spring 2', 'N/m', 3000, 100, 10000, 50), V.I('k3', R`k_3`, 'Spring 3', 'N/m', 5000, 100, 10000, 50), V.I('W', 'W', 'Weight', 'N', 98.1, 1, 1000, 0.1)],
      required: 'k_eq, static deflection δ_st and ωₙ for both connections.',
      eqs: ['kpar', 'kser', 'wn'],
      calc(p) { const kp = p.k1 + p.k2 + p.k3, ks = 1 / (1 / p.k1 + 1 / p.k2 + 1 / p.k3), m = p.W / V.g; return { kp, ks, m, dp: p.W / kp, ds: p.W / ks, wp: Math.sqrt(kp / m), ws: Math.sqrt(ks / m) }; },
      subs(p, r) { return [R`k_{par}=${p.k1}+${p.k2}+${p.k3}=${V.ft(r.kp)}\ \text{N/m}`, R`\dfrac1{k_{ser}}=\dfrac1{${p.k1}}+\dfrac1{${p.k2}}+\dfrac1{${p.k3}}\Rightarrow k_{ser}=${V.ft(r.ks)}\ \text{N/m}`, R`m=W/g=${V.ft(r.m)}\ \text{kg},\quad \delta_{st}=W/k_{eq}`]; },
      results(p, r) { return [[R`k_{par}`, r.kp, 'N/m'], [R`k_{ser}`, r.ks, 'N/m'], [R`\delta_{st,par}`, r.dp * 1000, 'mm'], [R`\delta_{st,ser}`, r.ds * 1000, 'mm'], [R`\omega_{n,par}`, r.wp, 'rad/s'], [R`\omega_{n,ser}`, r.ws, 'rad/s']]; },
      meaning(p, r) { return `<p>Parallel springs share the deflection, so stiffnesses add and the system is stiffer than its stiffest spring. Series springs share the force, so the result is softer than the softest spring. Here the parallel system vibrates ${V.fmt(r.wp / r.ws, 3)}× faster.</p>`; },
      sim(p, r) { const T = 6 * 2 * Math.PI / r.ws; const a = V.respond({ m: r.m, c: 0, k: r.kp, x0: 0.01, T, N: 1200 }), b = V.respond({ m: r.m, c: 0, k: r.ks, x0: 0.01, T, N: 1200 });
        return { scene: { type: 'smd', t: a.t, x: a.x, wvis: r.wp, label: 'm' }, plots: [V.tplot(a.t, [{ y: Array.from(a.x, v => v * 1000), name: 'توازي' }, { y: Array.from(b.x, v => v * 1000), name: 'توالي' }], { title: 'الاستجابة الحرة من x₀ = 10 mm', ylab: 'x [mm]' })],
          params: [['k توازي', V.fmt(r.kp)], ['k توالي', V.fmt(r.ks)]], explain: 'الرسم المتحرك يعرض توصيل التوازي.' }; }
    },
    {
      id: 'hoist', title: 'Hoisting drum on a cantilever', short: 'Beam and rope in series', src: { L: 'L02', a: 22, b: 22 }, lab: true,
      problem: 'A hoisting drum mounted on a cantilever beam lifts a weight W with a wire rope. The beam (k_b) and rope (k_r) act as springs in series. The slide gives the symbolic result (numbers in Rao Example 1.7); the values here are illustrative.',
      inputs: [V.I('E', 'E', "Young's modulus", 'GPa', 207, 50, 250, 1), V.I('a', 'a', 'Beam width', 'm', 0.25, 0.05, 0.5, 0.005), V.I('t', 't', 'Beam thickness', 'm', 0.025, 0.005, 0.1, 0.001), V.I('b', 'b', 'Beam length', 'm', 0.75, 0.2, 3, 0.01),
        V.I('d', 'd', 'Rope diameter', 'm', 0.0125, 0.003, 0.05, 0.0005), V.I('l', 'l', 'Rope length', 'm', 6, 0.5, 30, 0.1), V.I('W', 'W', 'Weight', 'N', 1000, 10, 20000, 10)],
      required: 'k_b, k_r, the series equivalent k_eq and the natural frequency of the weight.',
      eqs: ['kcant', 'krod', 'kser', 'khoist'],
      calc(p) { const E = p.E * 1e9, I = p.a * p.t ** 3 / 12, kb = 3 * E * I / p.b ** 3, kr = E * Math.PI * p.d ** 2 / 4 / p.l, keq = 1 / (1 / kb + 1 / kr), kf = E / 4 * Math.PI * p.a * p.t ** 3 * p.d ** 2 / (Math.PI * p.d ** 2 * p.b ** 3 + p.l * p.a * p.t ** 3), m = p.W / V.g; return { I, kb, kr, keq, kf, m, wn: Math.sqrt(keq / m) }; },
      subs(p, r) { return [R`I=\dfrac{at^3}{12}=${V.ft(r.I)}\ \text{m}^4,\quad k_b=\dfrac{3EI}{b^3}=${V.ft(r.kb)}\ \text{N/m}`, R`k_r=\dfrac{EA}{l}=\dfrac{E\pi d^2}{4l}=${V.ft(r.kr)}\ \text{N/m}`, R`k_{eq}=\dfrac{E}{4}\Big(\dfrac{\pi at^3d^2}{\pi d^2b^3+lat^3}\Big)=${V.ft(r.kf)}\ \text{N/m}`]; },
      results(p, r) { return [[R`k_b`, r.kb, 'N/m'], [R`k_r`, r.kr, 'N/m'], [R`k_{eq}`, r.keq, 'N/m'], [R`\omega_n`, r.wn, 'rad/s']]; },
      meaning(p, r) { const s = r.kb < r.kr ? 'beam' : 'rope'; return `<p>In series the softer element controls the result: the ${s} is softer, so k_eq (${V.fmt(r.keq)} N/m) is close to k_${s[0]}. Stiffening the ${s} is the efficient way to raise the natural frequency.</p>`; },
      sim(p, r) { const o = V.respond({ m: r.m, c: 0, k: r.keq, x0: 0.01, T: 6 * 2 * Math.PI / r.wn, N: 900 }); return { scene: { type: 'smd', hang: true, t: o.t, x: o.x, wvis: r.wn, label: 'W' }, plots: V.xva(o).slice(0, 2), params: [['k_b', V.fmt(r.kb)], ['k_r', V.fmt(r.kr)], ['k_eq', V.fmt(r.keq)]] }; }
    },
    {
      id: 'meq', title: 'Equivalent mass of elastic bodies', short: 'M + m/3 · M + 33m/140', src: { L: 'L02', a: 26, b: 26 }, lab: true,
      problem: 'A spring or cantilever has its own mass. Add the correct fraction of that mass to the end mass and see how much the natural frequency changes. Values are illustrative.',
      inputs: [V.S('type', 'Elastic body', [['spr', 'Spring of mass m'], ['cant', 'Cantilever of mass m']], 'spr'), V.I('M', 'M', 'End mass', 'kg', 5, 0.1, 50, 0.1), V.I('m', 'm', 'Mass of spring/beam', 'kg', 2, 0, 50, 0.1), V.I('k', 'k', 'Stiffness', 'N/m', 2000, 100, 20000, 50)],
      required: 'm_eq and the natural frequency with and without the body’s own mass.',
      eqs: ['meqspr', 'meqcant', 'wn'],
      calc(p) { const f = p.type === 'spr' ? 1 / 3 : 33 / 140, meq = p.M + f * p.m; return { f, meq, w0: Math.sqrt(p.k / p.M), w1: Math.sqrt(p.k / meq) }; },
      subs(p, r) { return [p.type === 'spr' ? R`m_{eq}=${p.M}+\dfrac{${p.m}}{3}=${V.ft(r.meq)}\ \text{kg}` : R`m_{eq}=${p.M}+\dfrac{33}{140}(${p.m})=${V.ft(r.meq)}\ \text{kg}`, R`\omega_n=\sqrt{${p.k}/${V.ft(r.meq)}}=${V.ft(r.w1)}\ \text{rad/s}`]; },
      results(p, r) { return [[R`m_{eq}`, r.meq, 'kg'], [R`\omega_n\ (\text{ignoring } m)`, r.w0, 'rad/s'], [R`\omega_n\ (\text{with } m_{eq})`, r.w1, 'rad/s'], ['الخطأ عند الإهمال', (r.w0 / r.w1 - 1) * 100, '%']]; },
      meaning(p, r) { return `<p>Only part of the ${p.type === 'spr' ? 'spring' : 'beam'} moves as fast as the end mass, so only ${p.type === 'spr' ? 'one third' : '33/140 ≈ 0.236'} of its mass counts. Ignoring it overestimates ωₙ by ${V.fmt((r.w0 / r.w1 - 1) * 100, 3)} %.</p>`; },
      sim(p, r) { const T = 6 * 2 * Math.PI / r.w1, a = V.respond({ m: r.meq, c: 0, k: p.k, x0: 0.01, T, N: 900 }), b = V.respond({ m: p.M, c: 0, k: p.k, x0: 0.01, T, N: 900 });
        return { scene: { type: p.type === 'spr' ? 'smd' : 'beam', kind: 'cant', a: 1, hang: true, t: a.t, x: a.x, wvis: r.w1 }, plots: [V.tplot(a.t, [{ y: Array.from(a.x, v => v * 1000), name: 'مع m_eq' }, { y: Array.from(b.x, v => v * 1000), name: 'بإهمال الكتلة', dash: [5, 4] }], { title: 'الاستجابة الحرة', ylab: 'x [mm]' })], params: [['m_eq', V.fmt(r.meq) + ' kg']] }; }
    },
    {
      id: 'harmonic', title: 'Harmonic motion', short: 'x = A sin(ωt + φ)', src: { L: 'L02', a: 32, b: 35 }, lab: true,
      problem: 'Harmonic motion is periodic motion in which acceleration is proportional to displacement but opposite in direction. Change A, f and φ and compare x, ẋ and ẍ. Values are illustrative.',
      inputs: [V.I('A', 'A', 'Amplitude', 'mm', 20, 1, 100, 1), V.I('f', 'f', 'Frequency', 'Hz', 1, 0.1, 5, 0.05), V.I('phi', R`\phi`, 'Phase angle', 'deg', 0, -180, 180, 5)],
      required: 'ω, period τ, and the amplitudes of velocity and acceleration.',
      eqs: ['harm', 'period'],
      calc(p) { const w = 2 * Math.PI * p.f; return { w, tau: 1 / p.f, vmax: w * p.A, amax: w * w * p.A / 1000 }; },
      subs(p, r) { return [R`\omega=2\pi f=2\pi(${p.f})=${V.ft(r.w)}\ \text{rad/s}`, R`\tau=1/f=${V.ft(r.tau)}\ \text{s}`, R`\dot x_{max}=\omega A=${V.ft(r.vmax)}\ \text{mm/s},\quad \ddot x_{max}=\omega^2A=${V.ft(r.amax)}\ \text{m/s}^2`]; },
      results(p, r) { return [[R`\omega`, r.w, 'rad/s'], [R`\tau`, r.tau, 's'], [R`\dot x_{max}`, r.vmax, 'mm/s'], [R`\ddot x_{max}`, r.amax, 'm/s²']]; },
      meaning(p, r) { return '<p>Velocity leads displacement by 90° and acceleration is exactly opposite to displacement (180°). Doubling the frequency doubles the velocity but quadruples the acceleration, which is why high-frequency vibration produces large forces.</p>'; },
      sim(p, r) { const N = 800, T = 3 * r.tau, t = V.linspace(0, T, N + 1), ph = p.phi * Math.PI / 180;
        const x = Array.from(t, s => p.A / 1000 * Math.sin(r.w * s + ph)), v = Array.from(t, s => p.A * r.w * Math.cos(r.w * s + ph)), a = Array.from(t, s => -p.A / 1000 * r.w * r.w * Math.sin(r.w * s + ph));
        return { scene: { type: 'smd', t, x, wvis: r.w }, plots: [V.tplot(t, [{ y: x.map(v => v * 1000), name: 'x [mm]' }], { title: 'الإزاحة', ylab: 'x [mm]' }), V.tplot(t, [{ y: v, color: V.COL[1] }], { title: 'السرعة (تسبق بـ 90°)', ylab: 'v [mm/s]' }), V.tplot(t, [{ y: a, color: V.COL[4] }], { title: 'التسارع (عكس x)', ylab: 'a [m/s²]' })], params: [['ω', V.fmt(r.w)], ['τ', V.fmt(r.tau) + ' s']] }; }
    },
    {
      id: 'beats', title: 'الضربات', short: 'Two close frequencies added', src: { L: 'L02', a: 36, b: 38 }, lab: true,
      problem: 'Add x₁ = X cos ωt and x₂ = X cos(ω + δ)t. When δ is small the amplitude builds up and dies down between 0 and 2X. Values are illustrative.',
      inputs: [V.I('X', 'X', 'Amplitude of each', 'mm', 10, 1, 50, 1), V.I('w', R`\omega`, 'Frequency ω', 'rad/s', 20, 2, 60, 0.5), V.I('d', R`\delta`, 'Difference δ', 'rad/s', 1, 0.1, 6, 0.1)],
      required: 'Beat frequency and the time between beats.',
      eqs: ['beat'],
      calc(p) { return { wb: p.d, tb: 2 * Math.PI / p.d, wc: p.w + p.d / 2 }; },
      subs(p, r) { return [R`x(t)=2(${p.X})\cos\dfrac{${p.d}t}{2}\cos(${V.ft(r.wc)})t`, R`\text{beat frequency}=\delta=${p.d}\ \text{rad/s},\quad \tau_b=2\pi/\delta=${V.ft(r.tb)}\ \text{s}`]; },
      results(p, r) { return [['تردد الضربة δ', r.wb, 'rad/s'], ['الزمن بين الضربات', r.tb, 's'], ['التردد الحامل ω + δ/2', r.wc, 'rad/s'], ['أقصى سعة 2X', 2 * p.X, 'mm']]; },
      meaning(p, r) { return '<p>The motion oscillates at nearly ω but its amplitude follows the slow envelope 2X cos(δt/2). The smaller δ, the longer each beat. Machines show this when a forcing frequency is close to the natural frequency.</p>'; },
      sim(p, r) { const T = 2.2 * r.tb, N = 2000, t = V.linspace(0, T, N + 1); const x = Array.from(t, s => p.X * (Math.cos(p.w * s) + Math.cos((p.w + p.d) * s))), env = Array.from(t, s => 2 * p.X * Math.cos(p.d * s / 2));
        return { scene: { type: 'smd', t, x: x.map(v => v / 1000), wvis: p.w }, plots: [V.tplot(t, [{ y: x, name: 'x₁ + x₂' }, { y: env, name: '±2X cos(δt/2)', color: V.COL[1], dash: [5, 4], nocur: true }, { y: env.map(v => -v), color: V.COL[1], dash: [5, 4], nocur: true }], { title: 'الضربات', ylab: 'x [mm]' })], params: [['δ', p.d + ' rad/s'], ['τ_b', V.fmt(r.tb) + ' s']] }; }
    },
  ]
});

/* =====================  CHAPTER 3 — EOM Part 1 (L03)  ===================== */
V.CH.push({
  n: 3, L: 'L03', title: 'Equation of Motion – Part 1', sub: "Newton's second law and equivalent systems",
  intro: 'The equation of motion (EOM) is the differential equation that describes how the system moves with time. Draw a free-body diagram, apply ΣF = mẍ (or ΣM = Jθ̈), relate the coordinates, and collect terms into m_eq ẍ + c ẋ + k_eq x = 0. The slide examples are symbolic, so enter values to bring each EOM to life.',
  eqs: ['eomfree', 'eompend', 'eomrock', 'eomex4', 'meqeq', 'wn', 'cc'],
  examples: [
    {
      id: 'vertical', title: 'Example 1: Vertical spring–mass system', short: 'mẍ + kx = 0', src: { L: 'L03', a: 4, b: 5 }, lab: true,
      problem: 'A mass hangs from a spring. Measuring x from the static equilibrium position (set by the weight mg), find the EOM. Enter values to see the motion; the slide is symbolic.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 5, 0.1, 50, 0.1), V.I('k', 'k', 'Stiffness', 'N/m', 2000, 50, 20000, 50), V.I('x0', R`x_0`, 'Initial displacement', 'mm', 10, -50, 50, 1)],
      required: 'The equation of motion and the natural frequency.',
      eqs: ['eomfree', 'wn', 'freeUnd'],
      calc(p) { const wn = Math.sqrt(p.k / p.m); return { wn, dst: p.m * V.g / p.k }; },
      subs(p, r) { return [R`\Sigma F=m\ddot x:\ \ -kx=m\ddot x\ \Rightarrow\ ${p.m}\ddot x+${p.k}x=0`, R`\omega_n=\sqrt{${p.k}/${p.m}}=${V.ft(r.wn)}\ \text{rad/s}`, R`\delta_{st}=mg/k=${V.ft(r.dst * 1000)}\ \text{mm (gravity only shifts the equilibrium)}`]; },
      results(p, r) { return [['معادلة الحركة', `${p.m} ẍ + ${p.k} x = 0`, ''], [R`\omega_n`, r.wn, 'rad/s'], [R`\delta_{st}`, r.dst * 1000, 'mm']]; },
      meaning(p, r) { return '<p>Gravity does not appear in the EOM because x is measured from the static equilibrium position: mg is balanced by the initial spring stretch kδ_st. It is a free undamped system, so it oscillates forever at ωₙ.</p>'; },
      sim(p, r) { const o = V.respond({ m: p.m, c: 0, k: p.k, x0: p.x0 / 1000, T: 5 * 2 * Math.PI / r.wn, N: 900 }); return { scene: { type: 'smd', hang: true, t: o.t, x: o.x.map(v => -v), wvis: r.wn }, plots: V.xva(o), params: [['ωₙ', V.fmt(r.wn)], ['δ_st', V.fmt(r.dst * 1000) + ' mm']], explain: 'x موجبة للأسفل في الشريحة، والرسم يعرض الكتلة المعلّقة.' }; }
    },
    {
      id: 'pendulum', title: 'Example 2: Simple pendulum', short: 'lθ̈ + gθ = 0', src: { L: 'L03', a: 6, b: 6 }, lab: true,
      problem: 'A mass m on a massless rod of length l (J = ml²). Taking moments about O and using sin θ ≈ θ gives the EOM. Values are illustrative.',
      inputs: [V.I('l', 'l', 'Length', 'm', 0.5, 0.05, 3, 0.01), V.I('th0', R`\theta_0`, 'Initial angle', 'deg', 10, 1, 30, 1)],
      required: 'The EOM and natural frequency of the pendulum.',
      eqs: ['eompend', 'period'],
      calc(p) { const wn = Math.sqrt(V.g / p.l); return { wn, tau: 2 * Math.PI / wn }; },
      subs(p, r) { return [R`\Sigma M_O=J\ddot\theta:\ -mgl\sin\theta=ml^2\ddot\theta\ \Rightarrow\ ${p.l}\ddot\theta+9.81\theta=0`, R`\omega_n=\sqrt{9.81/${p.l}}=${V.ft(r.wn)}\ \text{rad/s},\ \tau=${V.ft(r.tau)}\ \text{s}`]; },
      results(p, r) { return [[R`\omega_n`, r.wn, 'rad/s'], [R`\tau`, r.tau, 's']]; },
      meaning(p, r) { return '<p>The mass cancels: every pendulum of the same length swings at the same rate. A longer pendulum is slower (ωₙ ∝ 1/√l).</p>'; },
      sim(p, r) { const th0 = p.th0 * Math.PI / 180, T = 4 * r.tau, t = V.linspace(0, T, 901), x = Array.from(t, s => th0 * Math.cos(r.wn * s));
        return { scene: { type: 'pend', t, x, wvis: r.wn }, plots: [V.tplot(t, [{ y: x.map(V.deg) }], { title: 'الزاوية مع الزمن', ylab: 'θ [°]' })], params: [['ωₙ', V.fmt(r.wn)], ['τ', V.fmt(r.tau) + ' s']] }; }
    },
    {
      id: 'rocker', title: 'Example 3: Rocker arm assembly', short: 'm_eq ẍ + c ẋ + k_eq x = 0', src: { L: 'L03', a: 7, b: 15 }, lab: true,
      problem: 'Mass m₁ moves left by x, rotating the bar by θ = x/a; the bottom moves bθ = bx/a and drags m₂. Springs k₁, k₂, torsional spring k_t and damper c resist. The slide is symbolic; values are illustrative.',
      inputs: [V.I('m1', R`m_1`, 'Mass 1', 'kg', 2, 0.1, 20, 0.1), V.I('m2', R`m_2`, 'Mass 2', 'kg', 1, 0.1, 20, 0.1), V.I('J0', R`J_0`, 'Bar inertia', 'kg·m²', 0.02, 0.001, 0.5, 0.001), V.I('a', 'a', 'Upper arm', 'm', 0.2, 0.05, 1, 0.01), V.I('b', 'b', 'Lower arm', 'm', 0.3, 0.05, 1, 0.01),
        V.I('k1', R`k_1`, 'Spring 1', 'N/m', 1500, 10, 10000, 10), V.I('k2', R`k_2`, 'Spring 2', 'N/m', 1000, 10, 10000, 10), V.I('kt', R`k_t`, 'Torsional spring', 'N·m/rad', 40, 0, 500, 1), V.I('c', 'c', 'Damper', 'N·s/m', 15, 0, 200, 1), V.I('x0', R`x_0`, 'Initial displacement', 'mm', 10, 1, 40, 1)],
      required: 'm_eq, k_eq, ωₙ and ζ of the equivalent system.',
      eqs: ['eomrock', 'meqeq', 'wn', 'cc'],
      calc(p) { const meq = p.m1 + p.J0 / p.a ** 2 + p.m2 * p.b ** 2 / p.a ** 2, keq = p.k2 * p.b ** 2 / p.a ** 2 + p.kt / p.a ** 2 + p.k1, sd = V.sdof(meq, p.c, keq); return { meq, keq, ...sd }; },
      subs(p, r) { return [R`m_{eq}=${p.m1}+\dfrac{${p.J0}}{${p.a}^2}+\dfrac{${p.m2}(${p.b})^2}{${p.a}^2}=${V.ft(r.meq)}\ \text{kg}`, R`k_{eq}=\dfrac{${p.k2}(${p.b})^2}{${p.a}^2}+\dfrac{${p.kt}}{${p.a}^2}+${p.k1}=${V.ft(r.keq)}\ \text{N/m}`, R`\omega_n=${V.ft(r.wn)}\ \text{rad/s},\ \ \zeta=\dfrac{${p.c}}{2\sqrt{${V.ft(r.keq)}\cdot${V.ft(r.meq)}}}=${V.ft(r.z)}`]; },
      results(p, r) { return [[R`m_{eq}`, r.meq, 'kg'], [R`k_{eq}`, r.keq, 'N/m'], [R`\omega_n`, r.wn, 'rad/s'], [R`\zeta`, r.z, '—'], ['النوع', V.dampClass(r.z), '']]; },
      meaning(p, r) { return `<p>Every element is "reflected" to the coordinate x through the lever ratio: m₂ and k₂ are multiplied by (b/a)², while J₀ and k_t are divided by a². The result is a free damped system (no external force), ${V.dampClass(r.z).toLowerCase()}. Increase b/a to see m₂ and k₂ dominate.</p>`; },
      sim(p, r) { const o = V.respond({ m: r.meq, c: p.c, k: r.keq, x0: p.x0 / 1000, T: V.autoT(r.wn, r.z), N: 1000 }); return { scene: { type: 'rocker', t: o.t, x: o.x, wvis: r.wn, pxAmp: 40 }, plots: V.xva(o), params: [['m_eq', V.fmt(r.meq) + ' kg'], ['k_eq', V.fmt(r.keq) + ' N/m'], ['ζ', V.fmt(r.z, 3)]] }; }
    },
    {
      id: 'pulley', title: 'Example 4: Pulley, links and rolling cylinder', short: 'Equivalent mass and stiffness', src: { L: 'L03', a: 16, b: 21 }, lab: true,
      problem: 'Mass m (spring k₁) drives a pulley (J_p, radius r_p) with rigid link 1 (m₁, length l₁) attached; link 2 (m₂) drives a cylinder (m_c, r_c) rolling without slip against spring k₂. Coordinates: θ_p = x/r_p, x₂ = xl₁/r_p, θ_c = xl₁/(r_p r_c). The slide is symbolic; values are illustrative.',
      inputs: [V.I('m', 'm', 'Mass m', 'kg', 3, 0.1, 20, 0.1), V.I('Jp', R`J_p`, 'Pulley inertia', 'kg·m²', 0.01, 0.001, 0.5, 0.001), V.I('rp', R`r_p`, 'Pulley radius', 'm', 0.1, 0.02, 0.5, 0.005), V.I('m1', R`m_1`, 'Link 1 mass', 'kg', 1, 0.1, 10, 0.1), V.I('l1', R`l_1`, 'Link 1 length', 'm', 0.3, 0.05, 1, 0.01),
        V.I('m2', R`m_2`, 'Link 2 mass', 'kg', 0.5, 0.1, 10, 0.1), V.I('mc', R`m_c`, 'Cylinder mass', 'kg', 2, 0.1, 20, 0.1), V.I('rc', R`r_c`, 'Cylinder radius', 'm', 0.08, 0.02, 0.5, 0.005), V.I('k1', R`k_1`, 'Spring 1', 'N/m', 2000, 10, 20000, 10), V.I('k2', R`k_2`, 'Spring 2', 'N/m', 1000, 10, 20000, 10)],
      required: 'm_eq, k_eq and the natural frequency.',
      eqs: ['eomex4', 'meqeq', 'wn'],
      calc(p) { const J1 = p.m1 * p.l1 ** 2 / 3, Jc = p.mc * p.rc ** 2 / 2, q = p.l1 ** 2 / p.rp ** 2;
        const parts = [p.m, J1 / p.rp ** 2, p.Jp / p.rp ** 2, p.m2 * q, p.mc * q, Jc * p.l1 ** 2 / (p.rc ** 2 * p.rp ** 2)];
        const meq = parts.reduce((a, b) => a + b), kparts = [p.k1, p.k2 * q, p.m1 * V.g * p.l1 / (2 * p.rp ** 2)], keq = kparts.reduce((a, b) => a + b);
        return { J1, Jc, parts, kparts, meq, keq, wn: Math.sqrt(keq / meq) }; },
      subs(p, r) { const P = r.parts.map(v => V.ft(v)); return [R`J_1=\tfrac{m_1l_1^2}{3}=${V.ft(r.J1)},\ \ J_c=\tfrac{m_cr_c^2}{2}=${V.ft(r.Jc)}\ \text{kg·m}^2`, R`m_{eq}=${P.join('+')}=${V.ft(r.meq)}\ \text{kg}`, R`k_{eq}=${r.kparts.map(v => V.ft(v)).join('+')}=${V.ft(r.keq)}\ \text{N/m}`, R`\omega_n=\sqrt{k_{eq}/m_{eq}}=${V.ft(r.wn)}\ \text{rad/s}`]; },
      results(p, r) { return [[R`m_{eq}`, r.meq, 'kg'], [R`k_{eq}`, r.keq, 'N/m'], [R`\omega_n`, r.wn, 'rad/s'], ['أكبر حد في الكتلة', ['m', 'J₁/r_p²', 'J_p/r_p²', 'm₂l₁²/r_p²', 'm_cl₁²/r_p²', 'J_cl₁²/(r_c²r_p²)'][r.parts.indexOf(Math.max(...r.parts))], '']]; },
      meaning(p, r) { return `<p>The whole mechanism behaves like a single mass m_eq = ${V.fmt(r.meq)} kg on a single spring k_eq = ${V.fmt(r.keq)} N/m. Note the gravity term m₁g l₁/(2r_p²): the hanging link acts like an extra spring (like a pendulum). Large l₁/r_p ratios amplify every element on the link side.</p>`; },
      sim(p, r) { const o = V.respond({ m: r.meq, c: 0, k: r.keq, x0: 0.01, T: 5 * 2 * Math.PI / r.wn, N: 900 }); return { scene: { type: 'smd', t: o.t, x: o.x, wvis: r.wn, label: 'm_eq' }, plots: [V.xva(o)[0], { title: 'مساهمة كل حد في m_eq', xlab: 'الحد', ylab: 'kg', x: [1, 2, 3, 4, 5, 6], lines: [{ y: r.parts, dots: true, name: 'حدود m, J₁, J_p, m₂, m_c, J_c' }] }], params: [['m_eq', V.fmt(r.meq)], ['k_eq', V.fmt(r.keq)]], explain: 'الرسم يعرض النظام المكافئ m_eq ẍ + k_eq x = 0 (الشريحة 21).' }; }
    },
  ]
});

/* =====================  CHAPTER 4 — EOM Part 2 (L04)  ===================== */
V.CH.push({
  n: 4, L: 'L04', title: 'Equation of Motion – Part 2', sub: 'Energy and Lagrange methods',
  intro: 'Instead of forces, describe the system with energies. For conservative systems d(T+U)/dt = 0. In general use the Lagrangian ℒ = T − U and add damping through the Rayleigh dissipation function. The labs show energy flowing between T and U.',
  eqs: ['energy', 'lagr', 'rayl', 'eompend', 'eomrock'],
  examples: [
    {
      id: 'energy', title: 'Simple pendulum – conservation of energy', short: 'T + U = constant', src: { L: 'L04', a: 6, b: 6 }, lab: true,
      problem: 'For the pendulum T = ½ml²θ̇², U = −mgl cos θ. Watch kinetic and potential energy exchange while the total stays constant. Values are illustrative.',
      inputs: [V.I('m', 'm', 'Mass', 'kg', 1, 0.1, 10, 0.1), V.I('l', 'l', 'Length', 'm', 1, 0.1, 3, 0.05), V.I('th0', R`\theta_0`, 'Release angle', 'deg', 20, 1, 60, 1)],
      required: 'T, U and T + U during the motion.',
      eqs: ['energy', 'eompend'],
      calc(p) { const th = p.th0 * Math.PI / 180, E = p.m * V.g * p.l * (1 - Math.cos(th)); return { E, vmax: Math.sqrt(2 * E / p.m), wn: Math.sqrt(V.g / p.l) }; },
      subs(p, r) { return [R`T=\tfrac12ml^2\dot\theta^2,\quad U=-mgl\cos\theta`, R`\dfrac{d}{dt}(T+U)=ml^2\dot\theta\ddot\theta+mgl\sin\theta\,\dot\theta=0\Rightarrow l\ddot\theta+g\theta=0`, R`E=mgl(1-\cos\theta_0)=${V.ft(r.E)}\ \text{J (measured from the lowest point)}`]; },
      results(p, r) { return [['الطاقة الكلية', r.E, 'J'], ['أقصى سرعة للكتلة', r.vmax, 'm/s'], [R`\omega_n`, r.wn, 'rad/s']]; },
      meaning(p, r) { return '<p>At the extremes all energy is potential; at the bottom it is all kinetic. Because nothing dissipates energy, T + U is constant and the pendulum never stops. Its derivative being zero gives the EOM directly.</p>'; },
      sim(p, r) { const th0 = p.th0 * Math.PI / 180, T = 4 * 2 * Math.PI / r.wn; const o = V.rk1((t, x) => -V.g / p.l * Math.sin(x), th0, 0, T, 1000);
        const Tk = Array.from(o.v, w => 0.5 * p.m * p.l ** 2 * w * w), U = Array.from(o.x, x => p.m * V.g * p.l * (1 - Math.cos(x)));
        return { scene: { type: 'pend', t: o.t, x: o.x, wvis: r.wn }, plots: [V.tplot(o.t, [{ y: Tk, name: 'T (حركية)' }, { y: U, name: 'U (وضع)' }, { y: Tk.map((v, i) => v + U[i]), name: 'T + U', color: '#000' }], { title: 'تبادل الطاقة', ylab: 'الطاقة [J]' }), V.tplot(o.t, [{ y: Array.from(o.x, V.deg) }], { title: 'الزاوية', ylab: 'θ [°]' })], params: [['E', V.fmt(r.E) + ' J']] }; }
    },
    {
      id: 'lagrange', title: 'Simple pendulum – Lagrange equation', short: 'Linearized vs. full equation', src: { L: 'L04', a: 7, b: 7 }, lab: true,
      problem: 'With ℒ = ½ml²θ̇² + mgl cos θ the Lagrange equation gives ml²θ̈ + mgl sin θ = 0, which becomes lθ̈ + gθ = 0 for small angles. Increase the release angle to see when the linear model breaks down.',
      inputs: [V.I('l', 'l', 'Length', 'm', 1, 0.1, 3, 0.05), V.I('th0', R`\theta_0`, 'Release angle', 'deg', 45, 1, 150, 1)],
      required: 'The EOM from the Lagrangian and the error of the small-angle model.',
      eqs: ['lagr', 'eompend'],
      calc(p) { const wn = Math.sqrt(V.g / p.l); const th0 = p.th0 * Math.PI / 180; const o = V.rk1((t, x) => -V.g / p.l * Math.sin(x), th0, 0, 3 * 2 * Math.PI / wn, 3000);
        let cross = []; for (let i = 1; i < o.x.length; i++) if (o.v[i - 1] < 0 && o.v[i] >= 0 || o.v[i - 1] > 0 && o.v[i] <= 0) cross.push(o.t[i]);
        const Tnl = cross.length >= 2 ? 2 * (cross[1] - cross[0]) : NaN; return { wn, Tlin: 2 * Math.PI / wn, Tnl, o }; },
      subs(p, r) { return [R`\dfrac{\partial\mathcal L}{\partial\dot\theta}=ml^2\dot\theta,\ \ \dfrac{d}{dt}\dfrac{\partial\mathcal L}{\partial\dot\theta}=ml^2\ddot\theta,\ \ \dfrac{\partial\mathcal L}{\partial\theta}=-mgl\sin\theta`, R`ml^2\ddot\theta+mgl\sin\theta=0\ \xrightarrow{\ \sin\theta\approx\theta\ }\ l\ddot\theta+g\theta=0`, R`\tau_{lin}=2\pi\sqrt{l/g}=${V.ft(r.Tlin)}\ \text{s}`]; },
      results(p, r) { return [['الدورة – النموذج الخطي', r.Tlin, 's'], ['الدورة – المعادلة الكاملة sin θ', r.Tnl, 's'], ['الفرق', (r.Tnl / r.Tlin - 1) * 100, '%']]; },
      meaning(p, r) { const e = (r.Tnl / r.Tlin - 1) * 100; return `<p>At θ₀ = ${p.th0}° the true period is ${V.fmt(e, 3)} % longer than the linear estimate. ${e < 1 ? 'Below about 20° the small-angle model is excellent.' : 'At large angles the restoring moment grows slower than θ, so the pendulum is slower than predicted: a nonlinear system (L01 s14).'}</p>`; },
      sim(p, r) { const o = r.o, th0 = p.th0 * Math.PI / 180, lin = Array.from(o.t, s => V.deg(th0 * Math.cos(r.wn * s)));
        return { scene: { type: 'pend', t: o.t, x: o.x, wvis: r.wn }, plots: [V.tplot(o.t, [{ y: Array.from(o.x, V.deg), name: 'كاملة: sin θ' }, { y: lin, name: 'خطية: θ', dash: [5, 4] }], { title: 'الزاوية مع الزمن', ylab: 'θ [°]' })], params: [['τ_lin', V.fmt(r.Tlin)], ['τ_full', V.fmt(r.Tnl)]] }; }
    },
    {
      id: 'dlagrange', title: 'Damped Lagrange equation example', short: 'Rayleigh dissipation', src: { L: 'L04', a: 8, b: 10 }, lab: true,
      problem: 'The rocker arm (same system as L03 Example 3) solved with Lagrange’s equation. Damping enters through R = ½cẋ², giving Q = −cẋ. Watch the total energy drain away through the damper. Values are illustrative.',
      inputs: [V.I('m1', R`m_1`, 'Mass 1', 'kg', 2, 0.1, 20, 0.1), V.I('m2', R`m_2`, 'Mass 2', 'kg', 1, 0.1, 20, 0.1), V.I('J0', R`J_0`, 'Bar inertia', 'kg·m²', 0.02, 0.001, 0.5, 0.001), V.I('a', 'a', 'Upper arm', 'm', 0.2, 0.05, 1, 0.01), V.I('b', 'b', 'Lower arm', 'm', 0.3, 0.05, 1, 0.01),
        V.I('k1', R`k_1`, 'Spring 1', 'N/m', 1500, 10, 10000, 10), V.I('k2', R`k_2`, 'Spring 2', 'N/m', 1000, 10, 10000, 10), V.I('kt', R`k_t`, 'Torsional spring', 'N·m/rad', 40, 0, 500, 1), V.I('c', 'c', 'Damper', 'N·s/m', 10, 0, 200, 1)],
      required: 'The EOM from the Lagrangian with Rayleigh dissipation, and the energy decay.',
      eqs: ['lagr', 'rayl', 'eomrock'],
      calc(p) { const meq = p.m1 + p.J0 / p.a ** 2 + p.m2 * p.b ** 2 / p.a ** 2, keq = p.k1 + p.kt / p.a ** 2 + p.k2 * p.b ** 2 / p.a ** 2; return { meq, keq, ...V.sdof(meq, p.c, keq) }; },
      subs(p, r) { return [R`T=\tfrac12\Big(m_1\dot x^2+J_0\tfrac{\dot x^2}{a^2}+m_2\tfrac{b^2\dot x^2}{a^2}\Big),\ \ U=\tfrac12\Big(k_1x^2+k_t\tfrac{x^2}{a^2}+k_2\tfrac{b^2x^2}{a^2}\Big)`, R`Q=-\partial R/\partial\dot x=-c\dot x`, R`${V.ft(r.meq)}\,\ddot x+${p.c}\,\dot x+${V.ft(r.keq)}\,x=0`]; },
      results(p, r) { return [[R`m_{eq}`, r.meq, 'kg'], [R`k_{eq}`, r.keq, 'N/m'], [R`\zeta`, r.z, '—'], ['الطاقة المتبقية بعد دورة واحدة', Math.exp(-2 * r.z * r.wn * 2 * Math.PI / (r.wd || r.wn)) * 100, '%']]; },
      meaning(p, r) { return '<p>Lagrange gives the same EOM as Newton (L03 slide 14) without drawing reaction forces. Energy is no longer conserved: the damper removes it at the rate cẋ², so T + U decays roughly as e^{−2ζωₙt}.</p>'; },
      sim(p, r) { const o = V.respond({ m: r.meq, c: p.c, k: r.keq, x0: 0.01, T: V.autoT(r.wn, r.z), N: 1000 });
        const Tk = Array.from(o.v, v => 0.5 * r.meq * v * v), U = Array.from(o.x, x => 0.5 * r.keq * x * x);
        return { scene: { type: 'rocker', t: o.t, x: o.x, wvis: r.wn, pxAmp: 40 }, plots: [V.tplot(o.t, [{ y: Tk, name: 'T' }, { y: U, name: 'U' }, { y: Tk.map((v, i) => v + U[i]), name: 'T + U', color: '#000' }], { title: 'تناقص الطاقة', ylab: 'الطاقة [J]' }), V.xva(o)[0]], params: [['ζ', V.fmt(r.z, 3)]] }; }
    },
  ]
});
