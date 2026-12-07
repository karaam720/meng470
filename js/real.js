/* real.js — Real Life Examples: 3D gallery + 7-stage "real object → mathematical model" */
'use strict';
(() => {
const R = String.raw;
/* Component catalogue. ex = lecture example used for stages 6–7 ("ch:id"); otherwise kind + illustrative params P. */
const SYS = [
  { id: 'car', name: 'Car', icon: 'real', comps: [
    { id: 'car-susp', name: 'Suspension (spring + shock absorber)', kind: 'base', ex: '7:car', sys: 'Mass–spring–damper (quarter-car)', exc: 'Base excitation from the road profile', ch: 7, sl: { L: 'L07', a: 14, b: 16 }, concept: 'Damping and base-excitation transmissibility', roles: 'Body = mass m · coil spring = k · shock absorber = c · road = moving base y(t)' },
    { id: 'car-body', name: 'Car body on four corners', kind: 'base', ex: '7:car', sys: 'SDOF (vertical bounce)', exc: 'Road roughness', ch: 7, sl: { L: 'L07', a: 14, b: 16 }, concept: 'Displacement transmissibility, resonance speed', roles: 'Sprung mass = m · four corner springs in parallel = k' },
    { id: 'car-engine', name: 'Engine on rubber mounts', kind: 'unb', P: { m: 180, k: 3.2e5, z: 0.08, m0: 0.5, e: 0.004, rpm: 900 }, sys: 'Mass–spring–damper', exc: 'Rotating unbalance of crankshaft', ch: 7, sl: { L: 'L07', a: 20, b: 26 }, concept: 'Rotating unbalance; force transmitted to the body (L06 s35–37)', roles: 'Engine = m · mounts = k, c · unbalance m₀ at ε' },
    { id: 'car-wheel', name: 'Wheel & tire', kind: 'unb', P: { m: 40, k: 2.0e5, z: 0.05, m0: 0.03, e: 0.2, rpm: 700 }, sys: 'Mass–spring–damper (unsprung mass)', exc: 'Wheel imbalance', ch: 7, sl: { L: 'L07', a: 20, b: 26 }, concept: 'Rotating unbalance; why wheels are balanced', roles: 'Wheel = m · tire = k · imbalance weight = m₀' } ] },
  { id: 'moto', name: 'Motorcycle', icon: 'real', comps: [
    { id: 'moto-shock', name: 'Rear shock absorber', kind: 'free', ex: '5:moto', sys: 'Underdamped mass–spring–damper', exc: 'Initial velocity from a road bump (free vibration)', ch: 5, sl: { L: 'L05', a: 41, b: 48 }, concept: 'Damping ratio, logarithmic decrement, design for τ_d', roles: 'Motorcycle = m · shock spring = k · damper = c' },
    { id: 'moto-rider', name: 'Rider and seat', kind: 'free', P: { m: 80, k: 4.0e4, z: 0.25, x0: 0, v0: 0.4 }, sys: 'Multi-level model reduced to SDOF', exc: 'Transmitted bump', ch: 2, sl: { L: 'L02', a: 13, b: 13 }, concept: 'Level of detail in modeling (ignore or combine rider stiffness)', roles: 'Rider = m · seat cushion = k, c' },
    { id: 'moto-fork', name: 'Front fork', kind: 'base', P: { m: 90, k: 1.8e4, z: 0.3, Y: 0.02, w: 9 }, sys: 'Mass–spring–damper', exc: 'Base excitation from road', ch: 7, sl: { L: 'L07', a: 3, b: 9 }, concept: 'Transmissibility', roles: 'Front share of mass = m · fork springs = k · fork oil = c' },
    { id: 'moto-wheel', name: 'Wheels & tires', kind: 'base', P: { m: 90, k: 1.5e5, z: 0.05, Y: 0.01, w: 30 }, sys: 'Spring (tire) in series with suspension', exc: 'Road profile', ch: 2, sl: { L: 'L02', a: 13, b: 13 }, concept: 'Combine struts and tire stiffness', roles: 'Tire stiffness = k, combined with struts' } ] },
  { id: 'aircraft', name: 'Aircraft', icon: 'real', comps: [
    { id: 'air-wing', name: 'Wing carrying an engine', kind: 'force', ex: '6:wing', sys: 'Cantilever beam + mass (SDOF)', exc: 'Harmonic engine force F₀ cos ωt', ch: 6, sl: { L: 'L06', a: 41, b: 53 }, concept: 'Damped forced response, beam stiffness 3EI/a³', roles: 'Engine = m · wing (cantilever) = k = 3EI/a³ · structural damping ζ' },
    { id: 'air-gear', name: 'Landing gear', kind: 'free', P: { m: 2500, k: 6.0e5, z: 0.35, x0: 0, v0: -1.5 }, sys: 'Mass–spring–damper (oleo strut)', exc: 'Touchdown velocity (initial condition)', ch: 5, sl: { L: 'L05', a: 18, b: 27 }, concept: 'Free damped response after impact', roles: 'Aircraft share = m · strut = k, c' } ] },
  { id: 'train', name: 'Train', icon: 'real', comps: [
    { id: 'train-bogie', name: 'Bogie spring nest', kind: 'parallel', P: { m: 6000, k: 4.5e5, n: 6, z: 0.08, x0: 0.005 }, sys: 'Springs in parallel', exc: 'Initial disturbance / rail joints', ch: 2, sl: { L: 'L02', a: 18, b: 20 }, concept: 'Equivalent stiffness of parallel springs (freight truck)', roles: 'Car-body share = m · n coil springs → k_eq = Σk' },
    { id: 'train-body', name: 'Car body on suspension', kind: 'base', P: { m: 30000, k: 1.2e6, z: 0.2, Y: 0.004, w: 12 }, sys: 'Mass–spring–damper', exc: 'Track irregularity (base excitation)', ch: 7, sl: { L: 'L07', a: 3, b: 9 }, concept: 'Base excitation and passenger comfort', roles: 'Body = m · secondary suspension = k, c · track = y(t)' } ] },
  { id: 'motor', name: 'Industrial electric motor', icon: 7, comps: [
    { id: 'motor-rotor', name: 'Unbalanced rotor', kind: 'unb', ex: '7:motor', sys: 'Mass–spring–damper', exc: 'Rotating unbalance m₀εω² sin ωt', ch: 7, sl: { L: 'L07', a: 27, b: 31 }, concept: 'mX/(m₀ε) vs r, resonance, adding mass', roles: 'Motor = m · elastic foundation = k, c · unbalanced mass m₀ at ε' },
    { id: 'motor-mount', name: 'Isolation mounts', kind: 'force', P: { m: 150, k: 2.4e5, z: 0.1, F0: 400, w: 120 }, sys: 'Mass–spring–damper', exc: 'Harmonic machine force', ch: 6, sl: { L: 'L06', a: 35, b: 37 }, concept: 'Force transmitted to the base, isolation above r = √2', roles: 'Mounts = k, c' } ] },
  { id: 'washer', name: 'Washing machine', icon: 7, comps: [
    { id: 'wash-drum', name: 'Drum with unbalanced laundry', kind: 'unb', P: { m: 35, k: 1.6e4, z: 0.12, m0: 1.5, e: 0.2, rpm: 800 }, sys: 'Mass–spring–damper', exc: 'Rotating unbalance', ch: 7, sl: { L: 'L07', a: 20, b: 26 }, concept: 'Passing through resonance during spin-up', roles: 'Tub = m · hanging springs = k · friction dampers = c · laundry = m₀' },
    { id: 'wash-susp', name: 'Springs & dampers', kind: 'force', P: { m: 35, k: 1.6e4, z: 0.12, F0: 150, w: 84 }, sys: 'Mass–spring–damper', exc: 'Harmonic force from drum', ch: 6, sl: { L: 'L06', a: 27, b: 29 }, concept: 'Magnification factor and phase', roles: 'Springs = k, dampers = c' } ] },
  { id: 'pump', name: 'Reciprocating pump', icon: 6, comps: [
    { id: 'pump-plate', name: 'Pump on a clamped steel plate', kind: 'force', ex: '6:pump', sys: 'Mass on fixed–fixed plate (SDOF)', exc: 'Harmonic force 250 cos 62.85t N', ch: 6, sl: { L: 'L06', a: 16, b: 17 }, concept: 'Undamped forced vibration, k = 192EI/l³, out-of-phase response', roles: 'Pump = m · plate = k = 192EI/l³' },
    { id: 'pump-crank', name: 'Crank & piston', kind: 'periodic', P: { m: 75, k: 2.26e5, z: 0.05, F0: 250, tau: 0.1 }, sys: 'Mass–spring–damper', exc: 'Periodic (non-harmonic) piston force', ch: 8, sl: { L: 'L08', a: 3, b: 12 }, concept: 'Fourier series of the piston force', roles: 'Piston force = F(t) periodic' } ] },
  { id: 'fan', name: 'Industrial fan', icon: 7, comps: [
    { id: 'fan-imp', name: 'Impeller with blade unbalance', kind: 'unb', P: { m: 60, k: 9.0e4, z: 0.03, m0: 0.05, e: 0.7, rpm: 360 }, sys: 'Mass–spring–damper', exc: 'Rotating unbalance', ch: 7, sl: { L: 'L07', a: 20, b: 26 }, concept: 'Unbalance response near resonance', roles: 'Fan head = m · pole = k (cantilever) · blade imbalance = m₀' },
    { id: 'fan-stand', name: 'Support pole (cantilever)', kind: 'cant', P: { E: 200, I: 3.0e-7, l: 2, m: 60, z: 0.03 }, sys: 'Cantilever beam with tip mass', exc: 'Initial disturbance', ch: 2, sl: { L: 'L02', a: 17, b: 17 }, concept: 'k_eq = 3EI/l³', roles: 'Pole = k = 3EI/l³ · head = m' } ] },
  { id: 'comp', name: 'Compressor', icon: 8, comps: [
    { id: 'comp-piston', name: 'Piston forces', kind: 'periodic', P: { m: 400, k: 8.0e5, z: 0.1, F0: 1200, tau: 0.05 }, sys: 'Mass–spring–damper', exc: 'Periodic piston force (Fourier series)', ch: 8, sl: { L: 'L08', a: 8, b: 12 }, concept: 'Superposition of harmonic responses', roles: 'Skid = m · mounts = k, c · F(t) periodic' },
    { id: 'comp-mount', name: 'Rubber mounts', kind: 'force', P: { m: 400, k: 8.0e5, z: 0.1, F0: 1200, w: 125 }, sys: 'Mass–spring–damper', exc: 'Harmonic force', ch: 6, sl: { L: 'L06', a: 35, b: 37 }, concept: 'Force transmissibility', roles: 'Mounts = k, c' } ] },
  { id: 'bridge', name: 'Bridges & structures', icon: 1, comps: [
    { id: 'bridge-deck', name: 'Bridge deck', kind: 'force', P: { m: 2.0e5, k: 8.0e6, z: 0.01, F0: 4000, w: 6.3 }, sys: 'SDOF model of the first mode', exc: 'Periodic loading (wind, traffic)', ch: 1, sl: { L: 'L01', a: 6, b: 7 }, concept: 'Resonance (Tacoma Narrows), magnification factor (L06)', roles: 'Deck modal mass = m · girder/cable stiffness = k · very light damping' } ] },
  { id: 'hammer', name: 'Forging hammer', icon: 5, comps: [
    { id: 'ham-anvil', name: 'Anvil on foundation', kind: 'free', ex: '5:anvil', sys: 'Mass–spring–damper', exc: 'Impact of the tup (initial velocity)', ch: 5, sl: { L: 'L05', a: 37, b: 40 }, concept: 'Momentum + restitution give initial conditions; underdamped response', roles: 'Anvil = M · foundation = k, c · tup = impacting mass m' } ] },
  { id: 'valve', name: 'Hydraulic valve', icon: 8, comps: [
    { id: 'valve-body', name: 'Valve spool', kind: 'periodic', ex: '8:valve', sys: 'Mass–spring–damper', exc: 'Periodic (triangular) fluid pressure', ch: 8, sl: { L: 'L08', a: 13, b: 19 }, concept: 'Fourier series and superposition', roles: 'Spool = m · return spring = k · fluid damping = c · pressure force = F(t)' } ] },
  { id: 'crane', name: 'Hoisting drum (crane)', icon: 2, comps: [
    { id: 'crane-hoist', name: 'Beam + wire rope', kind: 'series', ex: '2:hoist', sys: 'Springs in series', exc: 'Initial disturbance of the load', ch: 2, sl: { L: 'L02', a: 22, b: 22 }, concept: 'k_eq of cantilever and rope in series', roles: 'Load = m · beam = k_b · rope = k_r' } ] },
  { id: 'accel', name: 'Accelerometer', icon: 7, comps: [
    { id: 'acc-sensor', name: 'Seismic mass in housing', kind: 'base', ex: '7:relative', sys: 'Mass–spring–damper (relative motion z = x − y)', exc: 'Base motion of the structure', ch: 7, sl: { L: 'L07', a: 10, b: 13 }, concept: 'Accelerometer (r ≪ 1) vs seismometer (r ≫ 1)', roles: 'Seismic mass = m · piezo/spring = k · damping = c · structure = y(t)' } ] },
];

/* Arabic catalogue */
const SYSAR = { car: 'سيارة', moto: 'دراجة نارية', aircraft: 'طائرة', train: 'قطار', motor: 'محرك كهربائي صناعي', washer: 'غسالة ملابس', pump: 'مضخة ترددية', fan: 'مروحة صناعية', comp: 'ضاغط هواء', bridge: 'الجسور والمنشآت', hammer: 'مطرقة حدادة', valve: 'صمام هيدروليكي', crane: 'أسطوانة رفع (رافعة)', accel: 'مقياس تسارع' };
const MSD = 'كتلة–نابض–مخمّد';
const COMPAR = {
  'car-susp': ['التعليق (نابض + ممتص صدمات)', 'كتلة–نابض–مخمّد (ربع سيارة)', 'إثارة القاعدة من شكل الطريق', 'التخميد وقابلية نقل الإزاحة', 'الهيكل = الكتلة m · النابض الحلزوني = k · ممتص الصدمات = c · الطريق = قاعدة متحركة y(t)'],
  'car-body': ['هيكل السيارة على الأركان الأربعة', 'درجة حرية واحدة (ارتداد رأسي)', 'خشونة الطريق', 'قابلية نقل الإزاحة وسرعة الرنين', 'الكتلة المعلّقة = m · نوابض الأركان الأربعة على التوازي = k'],
  'car-engine': ['المحرك على قواعد مطاطية', MSD, 'عدم اتزان دوّار في عمود المرفق', 'عدم الاتزان الدوّار والقوة المنقولة للهيكل (م6 ش35–37)', 'المحرك = m · القواعد = k و c · عدم الاتزان m₀ على بعد ε'],
  'car-wheel': ['العجلة والإطار', 'كتلة–نابض–مخمّد (كتلة غير معلّقة)', 'عدم اتزان العجلة', 'عدم الاتزان الدوّار؛ لماذا توزن العجلات', 'العجلة = m · الإطار = k · ثقل عدم الاتزان = m₀'],
  'moto-shock': ['ممتص الصدمات الخلفي', 'كتلة–نابض–مخمّد ناقص التخميد', 'سرعة ابتدائية من مطب (اهتزاز حر)', 'نسبة التخميد، التناقص اللوغاريتمي، التصميم لدورة τ_d', 'الدراجة = m · نابض الممتص = k · المخمّد = c'],
  'moto-rider': ['السائق والمقعد', 'نموذج متعدد المستويات مختزل لدرجة حرية واحدة', 'مطب منقول', 'مستوى التفصيل في النمذجة', 'السائق = m · وسادة المقعد = k و c'],
  'moto-fork': ['الشوكة الأمامية', MSD, 'إثارة القاعدة من الطريق', 'قابلية النقل', 'حصة الأمام من الكتلة = m · نوابض الشوكة = k · زيت الشوكة = c'],
  'moto-wheel': ['العجلات والإطارات', 'نابض (الإطار) على التوالي مع التعليق', 'شكل الطريق', 'دمج جساءة الدعامات والإطار', 'جساءة الإطار = k، تُدمج مع الدعامات'],
  'air-wing': ['جناح يحمل محركًا', 'عارضة كابولية + كتلة (درجة حرية واحدة)', 'قوة توافقية من المحرك F₀ cos ωt', 'الاستجابة القسرية المخمّدة، جساءة العارضة 3EI/a³', 'المحرك = m · الجناح (كابولي) = k = 3EI/a³ · تخميد إنشائي ζ'],
  'air-gear': ['عجلات الهبوط', 'كتلة–نابض–مخمّد (دعامة زيتية)', 'سرعة الهبوط (شرط ابتدائي)', 'الاستجابة الحرة المخمّدة بعد الصدم', 'حصة الطائرة = m · الدعامة = k و c'],
  'train-bogie': ['مجموعة نوابض العربة', 'نوابض على التوازي', 'اضطراب ابتدائي / وصلات القضبان', 'الجساءة المكافئة لنوابض متوازية', 'حصة الهيكل = m · n نوابض ← k_eq = Σk'],
  'train-body': ['هيكل العربة على التعليق', MSD, 'عدم انتظام السكة (إثارة قاعدة)', 'إثارة القاعدة وراحة الركاب', 'الهيكل = m · التعليق الثانوي = k و c · السكة = y(t)'],
  'motor-rotor': ['دوّار غير متزن', MSD, 'عدم اتزان دوّار m₀εω² sin ωt', 'mX/(m₀ε) مع r، الرنين، إضافة كتلة', 'المحرك = m · الأساس المرن = k و c · كتلة غير متزنة m₀ على بعد ε'],
  'motor-mount': ['قواعد العزل', MSD, 'قوة توافقية من الآلة', 'القوة المنقولة للقاعدة، العزل فوق r = √2', 'القواعد = k و c'],
  'wash-drum': ['الحوض مع ملابس غير متزنة', MSD, 'عدم اتزان دوّار', 'المرور بالرنين أثناء تسارع الدوران', 'الحوض = m · نوابض التعليق = k · مخمدات الاحتكاك = c · الملابس = m₀'],
  'wash-susp': ['النوابض والمخمدات', MSD, 'قوة توافقية من الحوض', 'معامل التكبير والطور', 'النوابض = k، المخمدات = c'],
  'pump-plate': ['مضخة على لوح فولاذي مثبت الطرفين', 'كتلة على لوح مثبت الطرفين (درجة حرية واحدة)', 'قوة توافقية 250 cos 62.85t N', 'اهتزاز قسري بدون تخميد، k = 192EI/l³، استجابة عكس الطور', 'المضخة = m · اللوح = k = 192EI/l³'],
  'pump-crank': ['المرفق والمكبس', MSD, 'قوة مكبس دورية (غير توافقية)', 'متسلسلة فورييه لقوة المكبس', 'قوة المكبس = F(t) دورية'],
  'fan-imp': ['المروحة مع عدم اتزان الريش', MSD, 'عدم اتزان دوّار', 'استجابة عدم الاتزان قرب الرنين', 'رأس المروحة = m · العمود = k (كابولي) · عدم اتزان الريشة = m₀'],
  'fan-stand': ['عمود الحمل (كابولي)', 'عارضة كابولية بكتلة طرفية', 'اضطراب ابتدائي', 'k_eq = 3EI/l³', 'العمود = k = 3EI/l³ · الرأس = m'],
  'comp-piston': ['قوى المكبس', MSD, 'قوة مكبس دورية (متسلسلة فورييه)', 'تراكب الاستجابات التوافقية', 'القاعدة = m · القواعد = k و c · F(t) دورية'],
  'comp-mount': ['القواعد المطاطية', MSD, 'قوة توافقية', 'قابلية نقل القوة', 'القواعد = k و c'],
  'bridge-deck': ['سطح الجسر', 'نموذج درجة حرية واحدة للنمط الأول', 'أحمال دورية (رياح، مرور)', 'الرنين (جسر تاكوما)، معامل التكبير (م6)', 'الكتلة النمطية للسطح = m · جساءة العوارض والكابلات = k · تخميد خفيف جدًا'],
  'ham-anvil': ['السندان على الأساس', MSD, 'صدم المطرقة (سرعة ابتدائية)', 'كمية الحركة والارتداد تعطيان الشروط الابتدائية؛ استجابة ناقصة التخميد', 'السندان = M · الأساس = k و c · المطرقة = الكتلة الصادمة m'],
  'valve-body': ['بكرة الصمام', MSD, 'ضغط سائل دوري (مثلثي)', 'متسلسلة فورييه والتراكب', 'البكرة = m · نابض الإرجاع = k · تخميد السائل = c · قوة الضغط = F(t)'],
  'crane-hoist': ['العارضة + الحبل الفولاذي', 'نوابض على التوالي', 'اضطراب ابتدائي للحمل', 'k_eq للعارضة الكابولية والحبل على التوالي', 'الحمل = m · العارضة = k_b · الحبل = k_r'],
  'acc-sensor': ['كتلة زلزالية داخل غلاف', 'كتلة–نابض–مخمّد (حركة نسبية z = x − y)', 'حركة قاعدة المنشأة', 'مقياس تسارع (r ≪ 1) مقابل مقياس زلازل (r ≫ 1)', 'الكتلة الزلزالية = m · البيزو/النابض = k · التخميد = c · المنشأة = y(t)'],
};
SYS.forEach(s => { s.name = SYSAR[s.id] || s.name; s.comps.forEach(c => { const a = COMPAR[c.id]; if (a) [c.name, c.sys, c.exc, c.concept, c.roles] = a; }); });
V.SYS = SYS;
const STG = ['الجسم الحقيقي', 'المكونات الميكانيكية', 'النموذج المبسّط', 'مخطط الجسم الحر', 'معادلة الحركة', 'التحليل الرياضي', 'المحاكاة التفاعلية'];
const EOM = { base: R`m\ddot x+c(\dot x-\dot y)+k(x-y)=0\ \Leftrightarrow\ m\ddot x+c\dot x+kx=c\dot y+ky`, free: R`m\ddot x+c\dot x+kx=0,\quad x(0)=x_0,\ \dot x(0)=v_0`, force: R`m\ddot x+c\dot x+kx=F_0\cos\omega t`, unb: R`m\ddot x+c\dot x+kx=m_0\varepsilon\omega^2\sin\omega t`,
  periodic: R`m\ddot x+c\dot x+kx=F(t)=\dfrac{a_0}{2}+\sum_n\big(a_n\cos n\omega t+b_n\sin n\omega t\big)`, parallel: R`m\ddot x+c\dot x+\Big(\textstyle\sum_{i=1}^{n}k_i\Big)x=0`, series: R`m\ddot x+k_{eq}x=0,\quad \dfrac1{k_{eq}}=\dfrac1{k_b}+\dfrac1{k_r}`, cant: R`m\ddot x+c\dot x+\dfrac{3EI}{l^3}x=0` };
const AEQ = { base: ['wn', 'cc', 'baseX', 'baseFT'], free: ['wn', 'cc', 'wd', 'freeUnder'], force: ['wn', 'cc', 'Xdamp', 'FT'], unb: ['wn', 'cc', 'unb'], periodic: ['fourier', 'fresp'], parallel: ['kpar', 'wn'], series: ['kser', 'khoist', 'wn'], cant: ['kcant', 'wn'] };
const FBDF = { base: [['k(x − y)', -1], ['c(ẋ − ẏ)', -1]], free: [['kx', -1], ['cẋ', -1]], force: [['kx', -1], ['cẋ', -1], ['F₀cos ωt', 1]], unb: [['kx', -1], ['cẋ', -1], ['m₀εω² sin ωt', 1]], periodic: [['kx', -1], ['cẋ', -1], ['F(t)', 1]], parallel: [['Σkᵢ x', -1], ['cẋ', -1]], series: [['k_eq x', -1]], cant: [['(3EI/l³) x', -1], ['cẋ', -1]] };

/* generic model for components without a lecture example (illustrative values) */
function genericModel(c) {
  const P = c.P, k = c.kind; let m = P.m, kk = P.k, z = P.z || 0;
  if (k === 'cant') kk = 3 * P.E * 1e9 * P.I / P.l ** 3;
  if (k === 'parallel') kk = P.k; // already total of n springs
  const sd = V.sdof(m, 2 * z * Math.sqrt(kk * m), kk); const c0 = 2 * z * Math.sqrt(kk * m);
  let o, rows = [['ωₙ', sd.wn, 'rad/s'], ['ζ', z, '—']], plots = [], scene = { type: 'smd', c: c0 };
  if (k === 'base') { const r = P.w / sd.wn; o = V.respond({ m, c: c0, k: kk, w: P.w, base: { Y: P.Y }, T: Math.max(6 * 2 * Math.PI / P.w, 4), N: 1500 }); rows.push(['r', r, '—'], ['X/Y', V.Td(r, z), '—'], ['X', V.Td(r, z) * P.Y * 1000, 'mm']); scene = { ...scene, y: o.y, road: c.id.startsWith('car') || c.id.startsWith('moto'), Y: P.Y, wb: P.w }; plots.push(V.freqPlot('td', z, r)); }
  else if (k === 'force') { const r = P.w / sd.wn; o = V.respond({ m, c: c0, k: kk, w: P.w, P: V.C.c(P.F0, 0), T: Math.min(60, Math.max(8 * 2 * Math.PI / P.w, 4 / (z * sd.wn + 1e-3))), N: 3000 }); rows.push(['r', r, '—'], ['M', V.MF(r, z), '—'], ['X', P.F0 / kk * V.MF(r, z) * 1000, 'mm'], ['F_T', P.F0 * V.Td(r, z), 'N']); scene.F = o.F; plots.push(V.freqPlot('mf', z, r)); }
  else if (k === 'unb') { const w = P.rpm * 2 * Math.PI / 60, r = w / sd.wn; o = V.respond({ m, c: c0, k: kk, w, P: V.C.c(0, -P.m0 * P.e * w * w), T: Math.min(40, Math.max(8 * 2 * Math.PI / w, 5 / (z * sd.wn))), N: 3000 }); rows.push(['ω', w, 'rad/s'], ['r', r, '—'], ['mX/(m₀ε)', V.ZY(r, z), '—'], ['X', P.m0 * P.e / m * V.ZY(r, z) * 1000, 'mm']); scene.unb = w; plots.push(V.freqPlot('unb', z, r, { rmax: 4 })); }
  else if (k === 'periodic') { const w = 2 * Math.PI / P.tau, r = w / sd.wn, T = 3 * P.tau, t = V.linspace(0, T, 1201); const H = []; for (let n = 1; n <= 9; n += 2) H.push({ n, a: -4 * P.F0 / (n * n * Math.PI * Math.PI) });
    const F = Array.from(t, s => P.F0 / 2 + H.reduce((S, h) => S + h.a * Math.cos(h.n * w * s), 0)), x = Array.from(t, s => P.F0 / (2 * kk) + H.reduce((S, h) => S + h.a / kk * V.MF(h.n * r, z) * Math.cos(h.n * w * s - Math.atan2(2 * z * h.n * r, 1 - (h.n * r) ** 2)), 0));
    o = { t, x, F }; rows.push(['ω = 2π/τ', w, 'rad/s'], ['r', r, '—']); scene.F = F; plots.push(V.tplot(t, [{ y: F, name: 'F(t) (5 توافقيات فردية)' }], { title: 'القوة الدورية', ylab: 'N' })); }
  else { o = V.respond({ m, c: c0, k: kk, x0: P.x0 || 0.005, v0: P.v0 || 0, T: V.autoT(sd.wn, z), N: 1200 }); rows.push(['k_eq', kk, 'N/m'], ['ω_d', sd.wd, 'rad/s']); }
  const u = V.autoUnit(o.x);
  plots.unshift(V.tplot(o.t, [{ y: Array.from(o.x, v => v * u.s), name: 'x(t)' }].concat(o.y && k === 'base' ? [{ y: Array.from(o.y, v => v * u.s), name: 'y(t)', dash: [5, 4] }] : []), { title: 'الإزاحة مع الزمن', ylab: `x [${u.u}]` }));
  return { rows, sim: { scene: { ...scene, t: o.t, x: o.x, wvis: Math.max(sd.wn, scene.unb || 0, P.w || 0) }, plots, params: [['m', V.fmt(m) + ' kg'], ['k', V.fmt(kk) + ' N/m'], ['ζ', z]] }, sd, m, kk };
}
function lectureModel(c) {
  const [n, id] = c.ex.split(':'); const ex = V.CH[+n - 1].examples.find(e => e.id === id); const p = {}; ex.inputs.forEach(i => p[i.k] = i.v); const r = ex.calc(p);
  return { ex, p, r, rows: ex.results(p, r), sim: ex.sim(p, r) };
}

/* ---------------- 3D viewer ---------------- */
let st = null; // state
V.renderReal = (app) => {
  app.innerHTML = `<div class="rl"><div class="gal" id="gal">${SYS.map(s => `<button data-s="${s.id}">${V.icon(s.icon, 34, 28)}<span>${V.esc(s.name)}</span></button>`).join('')}</div>
    <div><div class="view3d" id="v3"><div class="v3hud"><div><div class="ttl" id="v3t"></div><div class="src" id="v3s"></div></div><span class="sp"></span><button class="btn sm" id="v3r">إعادة العرض</button></div><div class="v3help">اسحب للتدوير · مرّر أو قرّب بإصبعين للتكبير · اضغط على جزء مضيء</div></div>
      <div class="complist" id="clist"></div><div id="v3err"></div></div>
    <aside class="stage panel" id="stage"></aside></div>`;
  st = { sys: null, comp: null, stage: 0 };
  V.$('#gal').onclick = e => { const b = e.target.closest('button'); if (b) selectSys(b.dataset.s); };
  try { init3D(); } catch (e) { console.error(e); V.$('#v3err').innerHTML = `<div class="note">تعذّر تشغيل العرض ثلاثي الأبعاد (${V.esc(e.message)}). مراحل بناء النموذج ما زالت تعمل.</div>`; st.no3d = true; }
  selectSys('car');
};
V.leaveReal = () => { if (st && st.renderer) { st.dead = true; st.renderer.dispose(); } if (st && st.anim) st.anim = null; };

function init3D() {
  const T = window.THREE; if (!T) throw Error('Three.js not loaded');
  const host = V.$('#v3'); const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; host.prepend(renderer.domElement);
  const scene = new T.Scene(); scene.fog = new T.Fog(0x0b1a33, 18, 40);
  const cam = new T.PerspectiveCamera(42, 1, 0.05, 200);
  scene.add(new T.HemisphereLight(0xcfe3ff, 0x1a2a44, 0.75)); const sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(6, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(sun); const rim = new T.DirectionalLight(0x22d3ee, 0.35); rim.position.set(-6, 4, -6); scene.add(rim);
  try { // studio environment for realistic reflections (soft boxes around the model)
    const es = new T.Scene(); const room = new T.Mesh(new T.BoxGeometry(30, 16, 30), new T.MeshBasicMaterial({ color: 0x1a2a44, side: T.BackSide })); es.add(room);
    const lite = (w, h, x, y, z, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    lite(18, 4, 0, 7.5, 0, 0xffffff); lite(6, 10, 14, 2, 0, 0xdfefff); lite(6, 10, -14, 2, 4, 0x9fc8ff); lite(10, 4, 0, 3, 14, 0xffffff); lite(30, 3, 0, -6, 0, 0x2a3a55);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  } catch (e) { console.warn('env map', e); }
  const grid = new T.GridHelper(40, 80, 0x2f8cff, 0x1a3a66); grid.material.transparent = true; grid.material.opacity = 0.25; grid.position.y = -0.92; scene.add(grid);
  Object.assign(st, { T, renderer, scene, cam, host, orbit: { th: 0.7, ph: 1.15, r: 9, tgt: new T.Vector3(0, 1, 0) }, goal: null, ray: new T.Raycaster(), mouse: new T.Vector2(), hover: null });
  const rs = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  st.ro = new ResizeObserver(rs); st.ro.observe(host); rs();
  // controls
  const el = renderer.domElement; const ptrs = new Map(); let drag = null, moved = 0, pinch = 0;
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  el.addEventListener('pointermove', e => {
    const rect = el.getBoundingClientRect(); st.mouse.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1); st.mx = e.clientX - rect.left; st.my = e.clientY - rect.top;
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) st.orbit.r = Math.max(1.2, Math.min(30, st.orbit.r * pinch / d)); pinch = d; st.goal = null; return; }
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    st.orbit.th -= dx * 0.008; st.orbit.ph = Math.max(0.15, Math.min(1.55, st.orbit.ph - dy * 0.008)); st.goal = null; });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (moved < 6 && e.type === 'pointerup') pick(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { e.preventDefault(); st.orbit.r = Math.max(1.2, Math.min(30, st.orbit.r * (1 + Math.sign(e.deltaY) * 0.1))); st.goal = null; }, { passive: false });
  V.$('#v3r').onclick = () => { st.comp = null; frame(st.model); hl(); renderStage(); };
  st.tip = V.h('<div class="v3tip" hidden></div>'); host.appendChild(st.tip);
  const loop = (ts) => { if (st.dead || !host.isConnected) { st.ro.disconnect(); renderer.dispose(); return; } tick(ts); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
function frame(obj, close) {
  const T = st.T; if (!T || !obj) return; const b = new T.Box3().setFromObject(obj); const c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()).length();
  st.goal = { tgt: c, r: Math.max(1.6, s * (close ? 1.4 : 1.05)) };
}
function tick(ts) {
  const { cam, orbit, T } = st; if (st.goal) { orbit.tgt.lerp(st.goal.tgt, 0.08); orbit.r += (st.goal.r - orbit.r) * 0.08; if (Math.abs(st.goal.r - orbit.r) < 0.01) st.goal = null; }
  cam.position.set(orbit.tgt.x + orbit.r * Math.sin(orbit.ph) * Math.sin(orbit.th), orbit.tgt.y + orbit.r * Math.cos(orbit.ph), orbit.tgt.z + orbit.r * Math.sin(orbit.ph) * Math.cos(orbit.th)); cam.lookAt(orbit.tgt);
  // hover
  if (st.model) { st.ray.setFromCamera(st.mouse, cam); const hit = st.ray.intersectObject(st.model, true).find(h => h.object.userData.comp); const id = hit ? hit.object.userData.comp : null;
    if (id !== st.hover) { st.hover = id; hl(); } if (id && st.mx !== undefined) { const c = findComp(id); st.tip.hidden = false; st.tip.textContent = c ? c.name : id; st.tip.style.left = st.mx + 'px'; st.tip.style.top = st.my + 'px'; } else st.tip.hidden = true;
    st.renderer.domElement.style.cursor = id ? 'pointer' : 'grab'; }
  // stage-7 3D animation
  if (st.model && st.anim3d) { const a = st.anim3d; const t = a.anim.tSim, i = a.anim.idx(t), x = a.x[i] * a.sc, y = a.y ? a.y[i] * a.sc : 0;
    a.parts.forEach(p => { if (p.role === 'mass') p.o.position.y = p.y0 + x; else if (p.role === 'base' && a.y) p.o.position.y = p.y0 + y; else if (p.role === 'spring') { p.o.position.y = p.y0 + (x + y) / 2; } else if (p.role === 'rotor') { p.o.position.y = p.y0 + x; if (a.w) p.o.rotation[p.ax] = a.w * t; } }); }
  st.renderer.render(st.scene, cam);
}
const findComp = id => { for (const s of SYS) for (const c of s.comps) if (c.id === id) return c; return null; };
const ROLEC = { mass: 0x2f8cff, spring: 0x22d3ee, damper: 0xfbbf24, exc: 0xf87171, rotor: 0xf87171, base: 0x34d399 };
const MV = new Map();
function variant(m0, mode) {
  const key = m0.uuid + mode; if (MV.has(key)) return MV.get(key);
  const m = m0.clone(); const T = st.T;
  if (mode.startsWith('role:')) { const c = ROLEC[mode.slice(5)]; m.color = new T.Color(c); m.emissive = new T.Color(c); m.emissiveIntensity = 0.35; m.opacity = 1; m.transparent = false; }
  else if (mode === 'hover' || mode === 'active') { m.emissive = new T.Color(0x22d3ee); m.emissiveIntensity = mode === 'active' ? 0.4 : 0.28; }
  else if (mode === 'dim') { m.transparent = true; m.opacity = Math.min(m0.opacity, 0.22); m.depthWrite = false; }
  MV.set(key, m); return m;
}
function hl() {
  if (!st.model) return;
  st.model.traverse(o => { if (!o.isMesh) return; if (!o.userData.m0) o.userData.m0 = o.material; const comp = o.userData.comp, role = o.userData.role, m0 = o.userData.m0;
    const active = st.comp && comp === st.comp.id; let mode = '';
    if (active && st.stage >= 1 && role && ROLEC[role] !== undefined) mode = 'role:' + role;
    else if (comp && comp === st.hover) mode = 'hover'; else if (active) mode = 'active';
    else if (st.comp && st.stage >= 1 && st.stage <= 5) mode = 'dim';
    o.material = mode ? variant(m0, mode) : m0; });
}
function pick() { if (st.hover) { const c = findComp(st.hover); if (c) selectComp(c); } }

function selectSys(id) {
  st.sys = SYS.find(s => s.id === id); st.comp = null; st.stage = 0; st.anim3d = null;
  V.$$('#gal button').forEach(b => b.classList.toggle('on', b.dataset.s === id));
  V.$('#v3t').textContent = st.sys.name; V.$('#v3s').textContent = 'مكونات مهتزة: ' + st.sys.comps.length;
  V.$('#clist').innerHTML = st.sys.comps.map(c => `<button data-c="${c.id}">${V.esc(c.name)}</button>`).join('');
  V.$('#clist').onclick = e => { const b = e.target.closest('button'); if (b) selectComp(findComp(b.dataset.c)); };
  if (!st.no3d && st.scene) { if (st.model) st.scene.remove(st.model); try { st.model = V.M3.B[id](); st.scene.add(st.model); st.parts = []; st.model.traverse(o => { if (o.userData.role && o.parent && !o.parent.userData.role) {} }); frame(st.model); hl(); } catch (e) { console.error(e); V.$('#v3err').innerHTML = `<div class="note">تعذّر بناء النموذج: ${V.esc(e.message)}</div>`; } }
  renderStage();
}
function selectComp(c) {
  st.comp = c; st.stage = 0; st.anim3d = null; V.$$('#clist button').forEach(b => b.classList.toggle('on', b.dataset.c === c.id));
  try { st.model3 = c.ex ? lectureModel(c) : genericModel(c); } catch (e) { console.error(e); st.model3 = null; }
  if (st.model) { const objs = []; st.model.traverse(o => { if (o.userData.comp === c.id && o.isMesh) objs.push(o); }); if (objs.length) { const g = new st.T.Box3(); objs.forEach(o => g.expandByObject(o)); const ctr = g.getCenter(new st.T.Vector3()), sz = g.getSize(new st.T.Vector3()).length(); st.goal = { tgt: ctr, r: Math.max(1.8, sz * 1.5) }; } hl(); }
  renderStage();
}

/* ---------------- stage panel ---------------- */
function renderStage() {
  const el = V.$('#stage'); const s = st.sys, c = st.comp;
  if (!c) { el.innerHTML = `<h3>${V.esc(s.name)}</h3><p class="src">اضغط على جزء مضيء في العرض ثلاثي الأبعاد أو اختر مكونًا أسفل العارض لتبدأ التحول خطوة بخطوة من الجسم الحقيقي إلى نموذج الاهتزاز.</p>
    <div class="info"><dl>${s.comps.map(cc => `<dt>${V.esc(cc.name)}</dt><dd>${V.esc(cc.sys)} · الفصل ${cc.ch}</dd>`).join('')}</dl></div>`; return; }
  const k = st.stage, m3 = st.model3;
  el.innerHTML = `<h3 style="margin-bottom:2px">${V.esc(c.name)}</h3><div class="src">${V.esc(s.name)} · المرحلة ${k + 1} من 7: <b>${STG[k]}</b></div>
    <div class="stagebar">${STG.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>
    <div class="stagefig" id="sfig"></div><div id="sbody2" style="margin-top:10px"></div>
    <div class="stepnav"><button class="btn" id="sp" ${k === 0 ? 'disabled' : ''}>› السابق</button><button class="btn pri" id="sn" ${k === 6 ? 'disabled' : ''}>التالي ‹</button></div>
    <div class="info panel" style="margin-top:12px;padding:12px"><dl><dt>النظام</dt><dd>${V.esc(c.sys)}</dd><dt>الإثارة</dt><dd>${V.esc(c.exc)}</dd><dt>المفاهيم</dt><dd>${V.esc(c.concept)}</dd><dt>الفصل</dt><dd><a href="#ch${c.ch}${c.ex ? '-' + c.ex.split(':')[1] : ''}">الفصل ${c.ch} – ${V.esc(V.CH[c.ch - 1].title)}</a></dd>
      <dt>الشرائح</dt><dd>${V.srcLine(c.sl)}</dd><dt>البيانات</dt><dd>${c.ex ? '<span class="tag ok">بيانات مثال المحاضرة</span>' : '<span class="tag warn">قيم توضيحية (ليست من الشرائح)</span>'}</dd></dl></div>`;
  V.$('#sp').onclick = () => { st.stage--; renderStage(); hl(); }; V.$('#sn').onclick = () => { st.stage++; renderStage(); hl(); };
  const body = V.$('#sbody2'), fig = V.$('#sfig');
  st.anim3d = null; if (st.model) restoreParts();
  const txt = [
    `<p>${c.ex ? 'هذا هو النظام الحقيقي خلف أحد أمثلة المحاضرة.' : 'مكوّن حقيقي يهتز.'} أدر النموذج ثلاثي الأبعاد لترى موقع ${V.esc(c.name)} في ${V.esc(s.name)}.</p>`,
    `<p>${V.esc(c.roles)}.</p><div class="chips"><span class="tag" style="color:#2f8cff">■ كتلة</span><span class="tag" style="color:#22d3ee">■ نابض / جساءة</span><span class="tag" style="color:#fbbf24">■ مخمّد</span><span class="tag" style="color:#f87171">■ إثارة / دوّار</span><span class="tag" style="color:#34d399">■ قاعدة متحركة</span></div>`,
    `<p>كل ما يتحرك معًا يصبح كتلة واحدة مركّزة، وكل مسار مرن يصبح نابضًا، وكل مسار لفقد الطاقة يصبح مخمّدًا. النتيجة: ${V.esc(c.sys)}.</p>`,
    `<p>افصل الكتلة وارسم كل القوى المؤثرة عليها مقاسة من وضع الاتزان الاستاتيكي (الجاذبية تُلغى مع انحراف النابض الاستاتيكي، م3 ش5).</p>`,
    `<div class="eqline">${V.texd(EOM[c.kind])}</div><p class="src">قانون نيوتن الثاني على مخطط الجسم الحر (م3) أو معادلة لاغرانج (م4).</p>`,
    (AEQ[c.kind] || []).map(id => `<div class="eqline"><span class="lab">${V.esc(V.EQ[id].name)}</span>${V.texd(V.EQ[id].tex)}</div>`).join('') + (m3 ? resultsTable(m3.rows) : ''),
    '',
  ][k];
  body.innerHTML = txt;
  if (k < 6) { drawStageFig(fig, c, k); return; }
  // stage 7: live simulation
  if (!m3) { body.innerHTML = '<p class="bad">المحاكاة غير متاحة.</p>'; return; }
  body.innerHTML = `<div class="plotwrap" id="sp1"></div>${m3.sim.plots[1] ? '<div class="plotwrap" id="sp2"></div>' : ''}<div class="params">${m3.sim.params.map(([a, b]) => `<div>${V.esc(a)}<b>${V.esc(String(b))}</b></div>`).join('')}</div>
    ${c.ex ? `<a class="btn" href="#ch${c.ch}-${c.ex.split(':')[1]}">افتح المثال المحلول كاملًا ‹</a>` : ''}`;
  const an = new V.Anim(fig); an.set(m3.sim.scene); const p1 = new V.Plot(V.$('#sp1')); p1.set(m3.sim.plots[0]); let p2 = null; if (m3.sim.plots[1]) { p2 = new V.Plot(V.$('#sp2')); p2.set(m3.sim.plots[1]); }
  an.cb = t => { p1.cursor(t); p2 && p2.cursor(t); };
  if (st.model) startParts(an, m3.sim.scene);
}
function resultsTable(rows) { return `<table class="restab" style="margin-top:8px">${rows.slice(0, 9).map(([l, v, u]) => `<tr><td>${/\\|[_^]/.test(l) ? V.tex(l) : V.esc(l)}</td><td class="v">${typeof v === 'number' ? V.val(v, 5) : V.esc(v)}</td><td>${V.esc(u)}</td></tr>`).join('')}</table>`; }
function startParts(an, sc) {
  const own = st.comp.kind === 'unb'; const parts = [];
  st.model.traverse(o => { const r = o.userData.role; if (!r || r === 'exc') return; if (own && o.userData.comp !== st.comp.id) return; if (r === 'rotor' && o.userData.comp !== st.comp.id) return;
    if (o.parent && o.parent.userData.role) return; // move top-level tagged objects only
    parts.push({ o, role: r, y0: o.position.y, ax: o.userData.ax || 'z' }); });
  const amp = Math.max(V.maxAbs(sc.x), V.maxAbs(sc.y || [0]), 1e-9); st.anim3d = { anim: an, parts, x: sc.x, y: sc.y, sc: 0.12 / amp, w: sc.unb || (st.comp.kind === 'unb' ? 10 : 0) }; st.parts = parts;
}
function restoreParts() { (st.parts || []).forEach(p => { p.o.position.y = p.y0; }); st.parts = []; }

/* 2-D stage figure: real sketch → labelled components → lumped model → FBD */
function drawStageFig(host, c, k) {
  const cv = document.createElement('canvas'); host.appendChild(cv); const g = cv.getContext('2d'); let t0 = performance.now();
  const ro = new ResizeObserver(() => draw()); ro.observe(host);
  function draw() {
    if (!host.isConnected) { ro.disconnect(); return; }
    const d = Math.min(2, devicePixelRatio || 1), W = host.clientWidth, H = host.clientHeight; if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const u = Math.min(1, (performance.now() - t0) / 1400); const e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    if (k <= 1) sketch(g, W, H, c, k === 1);
    else if (k === 2) { g.globalAlpha = 1 - e; sketch(g, W, H, c, true); g.globalAlpha = e; lumped(g, W, H, c); g.globalAlpha = 1; }
    else if (k === 3) fbd(g, W, H, c);
    else { lumped(g, W, H, c); }
    if (k === 2 && u < 1) requestAnimationFrame(draw);
  }
  draw();
}
function sketch(g, W, H, c, lab) {
  const cx = W / 2, kd = c.kind; const col = (r, d) => lab ? { mass: '#2f8cff', spring: '#22d3ee', damper: '#fbbf24', exc: '#f87171', base: '#34d399' }[r] : d;
  const L = (s, x, y, r) => { if (!lab) return; g.fillStyle = col(r); g.font = '600 12px "IBM Plex Sans",sans-serif'; g.textAlign = 'left'; g.fillText(s, x, y); };
  g.lineWidth = 2;
  if (kd === 'base' || kd === 'free' || kd === 'parallel') { // wheel / chassis corner
    g.fillStyle = col('mass', '#3b4a63'); V.draw.rr(g, cx - 110, H * .12, 220, 50, 14); g.fill(); L('الكتلة (الهيكل)', cx - 40, H * .12 - 8, 'mass');
    g.strokeStyle = col('spring', '#c9a43c'); g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(cx - 30, H * .12 + 62 + i * 12, 22, 6, 0, 0, Math.PI); g.stroke(); } L('نابض حلزوني', cx - 130, H * .12 + 100, 'spring');
    g.fillStyle = col('damper', '#b0452a'); g.fillRect(cx + 22, H * .12 + 56, 22, 50); g.fillStyle = '#ccd'; g.fillRect(cx + 29, H * .12 + 50, 8, 10); L('ممتص الصدمات', cx + 52, H * .12 + 90, 'damper');
    g.lineWidth = 2; g.fillStyle = '#15171b'; g.beginPath(); g.arc(cx, H * .7, 38, 0, 7); g.fill(); g.fillStyle = '#aab'; g.beginPath(); g.arc(cx, H * .7, 16, 0, 7); g.fill();
    g.strokeStyle = col('base', '#7f93b5'); g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 4) { const y = H * .7 + 40 + 6 * Math.sin(x / 30); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); if (kd === 'base') L('الطريق = قاعدة متحركة y(t)', 10, H * .97, 'base');
  } else if (kd === 'unb' || kd === 'force' || kd === 'periodic') {
    g.fillStyle = col('mass', '#2c5d4a'); V.draw.rr(g, cx - 100, H * .2, 200, 90, 16); g.fill(); L('كتلة الآلة m', cx - 40, H * .2 - 8, 'mass');
    g.strokeStyle = '#ddd'; g.beginPath(); g.arc(cx, H * .2 + 45, 28, 0, 7); g.stroke(); g.fillStyle = col('exc', '#fbbf24'); g.beginPath(); g.arc(cx + 20, H * .2 + 25, 8, 0, 7); g.fill(); L(kd === 'unb' ? 'عدم اتزان m₀ على بعد ε' : 'مصدر F(t)', cx + 34, H * .2 + 18, 'exc');
    [-70, 70].forEach(dx => { g.fillStyle = col('spring', '#22262d'); g.fillRect(cx + dx - 16, H * .2 + 92, 32, 26); }); L('القواعد: k و c', cx - 40, H * .2 + 150, 'spring');
    g.fillStyle = '#6a7486'; g.fillRect(cx - 140, H * .2 + 120, 280, 16);
  } else { // cantilever / series
    g.fillStyle = '#6a7486'; g.fillRect(cx - 150, H * .2, 18, 110); g.fillStyle = col('spring', '#c9a43c'); g.fillRect(cx - 132, H * .2 + 20, 220, 12); L(kd === 'series' ? 'العارضة k_b + الحبل k_r' : 'العارضة المرنة = نابض', cx - 120, H * .2 + 14, 'spring');
    if (kd === 'series') { g.strokeStyle = col('spring', '#333'); g.beginPath(); g.moveTo(cx + 60, H * .2 + 32); g.lineTo(cx + 60, H * .7); g.stroke(); }
    g.fillStyle = col('mass', '#2f8cff'); g.fillRect(cx + 35, kd === 'series' ? H * .7 : H * .2 + 32, 50, 36); L('الكتلة m', cx + 92, kd === 'series' ? H * .7 + 22 : H * .2 + 56, 'mass');
  }
}
function lumped(g, W, H, c) {
  const cx = W / 2, my = H * .38, gy = H * .82, kd = c.kind;
  if (kd === 'base') { g.fillStyle = '#1d3357'; g.fillRect(cx - 80, gy, 160, 10); V.draw.arrow(g, cx + 100, gy + 20, cx + 100, gy - 20, '#34d399', 'y(t)'); } else V.draw.ground(g, cx - 80, gy, 160);
  if (kd === 'series') { V.draw.spring(g, cx, gy, cx, (gy + my) / 2 + 4, 4, 8, '#22d3ee'); V.draw.spring(g, cx, (gy + my) / 2 - 4, cx, my + 22, 4, 8, '#22d3ee'); V.draw.text(g, 'k_r', cx + 14, gy - 40, '#22d3ee'); V.draw.text(g, 'k_b', cx + 14, my + 30, '#22d3ee'); }
  else if (kd === 'parallel') { [-36, -12, 12, 36].forEach(dx => V.draw.spring(g, cx + dx, gy, cx + dx, my + 22, 6, 5, '#22d3ee')); V.draw.text(g, 'k₁ … kₙ', cx + 50, (gy + my) / 2, '#22d3ee'); }
  else { V.draw.spring(g, cx - 25, gy, cx - 25, my + 22, 7, 9, '#22d3ee'); V.draw.text(g, 'k', cx - 52, (gy + my) / 2, '#22d3ee', 13); if (kd !== 'cant' || true) { V.draw.damper(g, cx + 25, gy, cx + 25, my + 22, '#fbbf24'); V.draw.text(g, 'c', cx + 42, (gy + my) / 2, '#fbbf24', 13); } }
  V.draw.mass(g, cx, my, 110, 44, 'm');
  if (kd === 'force' || kd === 'periodic') V.draw.arrow(g, cx, my - 22, cx, my - 70, '#f87171', 'F(t)');
  if (kd === 'unb') { g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx, my, 14, 0, 7); g.stroke(); g.fillStyle = '#f87171'; g.beginPath(); g.arc(cx + 10, my - 10, 5, 0, 7); g.fill(); V.draw.text(g, 'm₀, ε, ω', cx + 60, my - 30, '#f87171'); }
  V.draw.arrow(g, cx + 80, my + 10, cx + 80, my - 30, '#9db0cf', 'x(t)');
}
function fbd(g, W, H, c) {
  const cx = W / 2, my = H * .48; V.draw.mass(g, cx, my, 110, 50, 'm');
  const fs = FBDF[c.kind] || []; const down = fs.filter(f => f[1] < 0), upF = fs.filter(f => f[1] > 0);
  down.forEach((f, i) => { const x = cx - 30 + i * 60; V.draw.arrow(g, x, my + 25, x, my + 80, '#22d3ee'); V.draw.text(g, f[0], x - 22, my + 86, '#22d3ee', 12); });
  upF.forEach((f, i) => { const x = cx; V.draw.arrow(g, x, my - 25, x, my - 80, '#f87171'); V.draw.text(g, f[0], x + 10, my - 86, '#f87171', 12); });
  V.draw.arrow(g, cx + 90, my + 15, cx + 90, my - 25, '#9db0cf', 'x, ẋ, ẍ (+)'); V.draw.text(g, 'ΣF = mẍ', 12, 12, '#eaf1ff', 13);
}
})();
