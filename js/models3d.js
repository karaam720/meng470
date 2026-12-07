/* models3d.js — procedural Three.js models for the Real Life gallery.
   Every vibration-relevant part is tagged: userData.comp = component id, userData.role = mass|spring|damper|exc|rotor|base */
'use strict';
V.M3 = (() => {
  const T = () => window.THREE;
  const mats = {};
  const mat = (color, metal = 0.2, rough = 0.5, extra = {}) => { const key = color + metal + rough + JSON.stringify(extra); if (!mats[key]) mats[key] = new (T().MeshStandardMaterial)({ color, metalness: metal, roughness: rough, ...extra }); return mats[key]; };
  const M = {
    paint: c => mat(c, 0.45, 0.35), steel: () => mat(0xb8c2cf, 0.85, 0.3), dark: () => mat(0x2a2f38, 0.5, 0.6), rubber: () => mat(0x15171b, 0.0, 0.9),
    chrome: () => mat(0xe6edf5, 1.0, 0.15), glass: () => mat(0x8fd3ff, 0.1, 0.05, { transparent: true, opacity: 0.35 }), copper: () => mat(0xc77b3e, 0.9, 0.35),
    spring: () => mat(0xf2c14e, 0.7, 0.3), damper: () => mat(0xd9532b, 0.5, 0.35), concrete: () => mat(0x8d939c, 0.0, 0.95), ghost: c => mat(c, 0.2, 0.4, { transparent: true, opacity: 0.28, depthWrite: false }),
  };
  const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new (T().Mesh)(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new (T().BoxGeometry)(w, h, d), m, x, y, z);
  const cyl = (rt, rb, h, m, x, y, z, seg = 24) => mesh(new (T().CylinderGeometry)(rt, rb, h, seg), m, x, y, z);
  const sph = (r, m, x, y, z) => mesh(new (T().SphereGeometry)(r, 24, 16), m, x, y, z);
  const grp = (...ch) => { const g = new (T().Group)(); ch.forEach(c => c && g.add(c)); return g; };
  const tag = (o, comp, role) => { o.traverse(c => { if (comp) c.userData.comp = comp; if (role) c.userData.role = role; }); return o; };
  const helix = (R, H, turns, wire, m) => {
    class Hx extends T().Curve { getPoint(t, tg = new (T().Vector3)()) { const a = t * turns * Math.PI * 2; return tg.set(R * Math.cos(a), t * H - H / 2, R * Math.sin(a)); } }
    return mesh(new (T().TubeGeometry)(new Hx(), Math.round(turns * 24), wire, 8, false), m);
  };
  const tube = (pts, r, m, seg = 64) => mesh(new (T().TubeGeometry)(new (T().CatmullRomCurve3)(pts.map(p => new (T().Vector3)(...p))), seg, r, 10, false), m);
  const wheel = (r, w, tire = true) => { const g = grp(); const rim = cyl(r * 0.68, r * 0.68, w * 0.9, M.chrome()); rim.rotation.x = Math.PI / 2; g.add(rim);
    if (tire) { const t = mesh(new (T().TorusGeometry)(r * 0.8, r * 0.22, 14, 36), M.rubber()); g.add(t); }
    for (let i = 0; i < 5; i++) { const s = box(r * 0.12, r * 1.2, w * 0.3, M.steel()); s.rotation.z = i * Math.PI * 2 / 5; g.add(s); } return g; };
  const shock = (L, r, mDamp, mRod) => grp(cyl(r, r, L * 0.55, mDamp, 0, -L * 0.2, 0), cyl(r * 0.35, r * 0.35, L * 0.6, mRod, 0, L * 0.2, 0));
  const extrude = (pts, depth, m, bevel = 0.04) => { const s = new (T().Shape)(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
    const g = new (T().ExtrudeGeometry)(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -depth / 2); return mesh(g, m); };
  const lathe = (pts, m, seg = 40) => mesh(new (T().LatheGeometry)(pts.map(p => new (T().Vector2)(p[0], p[1])), seg), m);
  const ground = (w = 14, d = 10, y = 0) => { const g = box(w, 0.06, d, M.ghost(0x2f8cff), 0, y - 0.03, 0); g.castShadow = false; return g; };

  const B = {};
  B.car = () => {
    const root = grp(); const body = grp();
    const prof = [[-2.1, 0.45], [2.15, 0.45], [2.25, 0.75], [2.05, 0.95], [1.05, 1.05], [0.45, 1.55], [-1.05, 1.6], [-1.75, 1.15], [-2.15, 1.05], [-2.2, 0.6]];
    body.add(extrude(prof, 1.6, M.paint(0x1f6fe0)));
    const win = extrude([[0.4, 1.08], [0.98, 1.08], [0.42, 1.5], [-0.98, 1.54], [-1.6, 1.12]], 1.5, M.glass(), 0.01); win.position.y = 0.02; body.add(win);
    body.add(box(0.05, 0.18, 0.35, M.chrome(), 2.24, 0.82, 0.55), box(0.05, 0.18, 0.35, M.chrome(), 2.24, 0.82, -0.55));
    tag(body, 'car-body', 'mass'); body.position.y = 0.32; root.add(body);
    const wheels = []; [[1.35, 0.85], [1.35, -0.85], [-1.35, 0.85], [-1.35, -0.85]].forEach(([x, z], i) => {
      const w = wheel(0.38, 0.26); w.position.set(x, 0.38, z); tag(w, 'car-wheel', i === 0 ? 'rotor' : 'base'); wheels.push(w); root.add(w);
      const sp = helix(0.1, 0.5, 6, 0.018, M.spring()); sp.position.set(x, 0.72, z * 0.78); tag(sp, 'car-susp', 'spring'); root.add(sp);
      const sh = shock(0.55, 0.035, M.damper(), M.chrome()); sh.position.set(x, 0.72, z * 0.78); tag(sh, 'car-susp', 'damper'); root.add(sh);
    });
    const eng = grp(box(0.7, 0.45, 0.8, M.dark(), 0, 0, 0), cyl(0.12, 0.12, 0.85, M.steel(), 0, 0.3, 0), box(0.2, 0.12, 0.2, M.damper(), -0.3, -0.27, 0.3), box(0.2, 0.12, 0.2, M.damper(), -0.3, -0.27, -0.3));
    eng.children[1].rotation.x = Math.PI / 2; eng.position.set(1.45, 0.95, 0); tag(eng, 'car-engine', 'mass'); tag(eng.children[2], null, 'spring'); tag(eng.children[3], null, 'spring'); root.add(eng);
    root.add(ground(10, 5)); return root;
  };
  B.moto = () => {
    const root = grp(); const fw = wheel(0.36, 0.12), rw = wheel(0.38, 0.16); fw.position.set(1.0, 0.38, 0); rw.position.set(-0.95, 0.38, 0); tag(fw, 'moto-wheel', 'base'); tag(rw, 'moto-wheel', 'base'); root.add(fw, rw);
    const frame = grp(tube([[0.75, 1.15, 0], [0.2, 0.95, 0], [-0.3, 0.6, 0], [-0.95, 0.4, 0]], 0.04, M.paint(0xd9532b)), tube([[0.75, 1.15, 0], [-0.1, 1.05, 0], [-0.55, 0.95, 0]], 0.04, M.paint(0xd9532b)));
    const tank = sph(0.32, M.paint(0x1f6fe0), 0.25, 1.15, 0); tank.scale.set(1.3, 0.6, 0.75); frame.add(tank);
    const seat = box(0.7, 0.1, 0.32, M.rubber(), -0.4, 1.12, 0); frame.add(seat); frame.add(box(0.5, 0.35, 0.3, M.steel(), 0.0, 0.62, 0));
    const rider = grp(box(0.32, 0.6, 0.38, M.paint(0x34495e), -0.35, 1.5, 0), sph(0.14, M.paint(0x22d3ee), -0.2, 1.95, 0)); tag(rider, 'moto-rider', 'mass');
    tag(frame, 'moto-shock', 'mass'); root.add(frame, rider);
    const fork = grp(cyl(0.03, 0.03, 0.9, M.chrome(), 0, 0, 0.08), cyl(0.03, 0.03, 0.9, M.chrome(), 0, 0, -0.08)); fork.position.set(0.9, 0.8, 0); fork.rotation.z = 0.35; tag(fork, 'moto-fork', 'damper'); root.add(fork);
    const sp = helix(0.07, 0.42, 7, 0.014, M.spring()); sp.position.set(-0.55, 0.72, 0); sp.rotation.z = -0.9; tag(sp, 'moto-shock', 'spring');
    const sh = shock(0.42, 0.028, M.damper(), M.chrome()); sh.position.copy(sp.position); sh.rotation.z = -0.9; tag(sh, 'moto-shock', 'damper'); root.add(sp, sh);
    root.add(tube([[-0.95, 0.38, 0], [-0.55, 0.62, 0]], 0.03, M.steel())); root.add(ground(6, 3)); return root;
  };
  B.aircraft = () => {
    const root = grp(); const fus = lathe([[0, -3.2], [0.18, -3.0], [0.38, -2.4], [0.42, -1], [0.42, 1.8], [0.3, 2.8], [0.08, 3.4], [0, 3.45]], M.paint(0xe9eef5)); fus.rotation.z = -Math.PI / 2; root.add(fus);
    const wingShape = [[0, 0], [1.4, 0], [1.0, 4.6], [0.5, 4.6]];
    [1, -1].forEach(s => { const w = extrude(wingShape.map(p => [p[0] - 0.6, p[1] * s]), 0.08, M.paint(0xcfd8e3), 0.02); w.rotation.x = Math.PI / 2; w.position.set(0.1, 0.05, 0); tag(w, 'air-wing', 'spring'); root.add(w);
      const eng = grp(cyl(0.22, 0.26, 1.0, M.steel(), 0, 0, 0), cyl(0.2, 0.2, 0.05, M.dark(), 0, 0.5, 0)); eng.rotation.z = -Math.PI / 2; eng.position.set(0.25, -0.25, 1.2 * s); tag(eng, 'air-wing', 'mass'); root.add(eng);
      const g = grp(cyl(0.03, 0.03, 0.5, M.chrome(), 0, 0, 0), wheel(0.12, 0.08)); g.children[1].position.y = -0.3; g.children[1].rotation.x = Math.PI / 2; g.position.set(0.3, -0.55, 0.6 * s); tag(g, 'air-gear', s > 0 ? 'spring' : 'damper'); root.add(g); });
    const fin = extrude([[0, 0], [0.9, 0], [0.4, 1.1], [0.05, 1.1]], 0.06, M.paint(0x1f6fe0), 0.02); fin.position.set(-3.2, 0.3, 0); root.add(fin);
    const tp = extrude([[0, -1.3], [0.6, -1.3], [0.6, 1.3], [0, 1.3]], 0.05, M.paint(0xcfd8e3), 0.02); tp.rotation.x = Math.PI / 2; tp.position.set(-3.05, 0.35, 0); root.add(tp);
    root.add(ground(10, 10, -0.9)); return root;
  };
  B.train = () => {
    const root = grp(); const car = grp(box(5.2, 1.6, 1.5, M.paint(0x1f6fe0), 0, 0, 0), box(5.25, 0.25, 1.55, M.paint(0xe9eef5), 0, 0.2, 0)); for (let i = -2; i <= 2; i++) car.add(box(0.6, 0.45, 1.52, M.glass(), i * 1.0, 0.35, 0));
    car.position.y = 1.55; tag(car, 'train-body', 'mass'); root.add(car);
    [-1.8, 1.8].forEach(x => { const bg = grp(box(1.6, 0.18, 1.2, M.dark(), 0, 0, 0)); [-0.5, 0.5].forEach(dx => [0.62, -0.62].forEach(z => { const w = cyl(0.3, 0.3, 0.1, M.steel(), dx, -0.22, z); w.rotation.x = Math.PI / 2; tag(w, 'train-bogie', 'base'); bg.add(w); }));
      bg.position.set(x, 0.52, 0); tag(bg.children[0], 'train-bogie', 'mass'); root.add(bg);
      [-0.45, 0.45].forEach(z => [-0.35, 0, 0.35].forEach(dx => { const s = helix(0.07, 0.38, 5, 0.016, M.spring()); s.position.set(x + dx, 0.85, z); tag(s, 'train-bogie', 'spring'); root.add(s); })); });
    const rail = (z) => box(9, 0.08, 0.08, M.steel(), 0, 0.04, z); root.add(rail(0.62), rail(-0.62)); for (let i = -4; i <= 4; i++) root.add(box(0.2, 0.06, 1.8, M.dark(), i, 0, 0)); root.add(ground(10, 4)); return root;
  };
  B.motor = () => {
    const root = grp(); const body = grp(); const hous = cyl(0.55, 0.55, 1.4, M.paint(0x2c7a5b), 0, 0, 0, 32); hous.rotation.z = Math.PI / 2; body.add(hous);
    for (let i = 0; i < 16; i++) { const f = box(1.3, 0.05, 0.08, M.paint(0x2c7a5b)); const a = i / 16 * Math.PI * 2; f.position.set(0, Math.cos(a) * 0.58, Math.sin(a) * 0.58); f.rotation.x = -a; body.add(f); }
    body.add(box(0.36, 0.3, 0.36, M.paint(0x2c7a5b), 0, 0.68, 0), box(1.2, 0.12, 1.0, M.dark(), 0, -0.62, 0)); body.position.y = 0.95; tag(body, 'motor-rotor', 'mass'); root.add(body);
    const shaft = cyl(0.07, 0.07, 0.6, M.chrome(), 0, 0, 0); shaft.rotation.z = Math.PI / 2; const disc = cyl(0.3, 0.3, 0.08, M.steel(), 0, 0, 0); disc.rotation.z = Math.PI / 2; const ub = sph(0.07, M.paint(0xfbbf24), 0, 0.22, 0);
    const rot = grp(shaft, disc, ub); rot.position.set(0.95, 0.95, 0); tag(rot, 'motor-rotor', 'rotor'); rot.userData.ax = 'x'; root.add(rot);
    [[-0.45, 0.4], [0.45, 0.4], [-0.45, -0.4], [0.45, -0.4]].forEach(([x, z]) => { const s = helix(0.08, 0.28, 4, 0.02, M.spring()); s.position.set(x, 0.2, z); tag(s, 'motor-mount', 'spring'); const d = cyl(0.05, 0.05, 0.28, M.damper(), x, 0.2, z * 0.6); tag(d, 'motor-mount', 'damper'); root.add(s, d); });
    root.add(box(1.8, 0.06, 1.4, M.concrete(), 0, 0.03, 0)); root.add(ground(6, 5)); return root;
  };
  B.washer = () => {
    const root = grp(); const cab = box(1.2, 1.6, 1.2, M.ghost(0xe9eef5), 0, 0.85, 0); root.add(cab); root.add(box(1.22, 0.12, 1.22, M.paint(0xe9eef5), 0, 1.7, 0));
    const tub = grp(); const drum = cyl(0.46, 0.46, 0.7, M.steel(), 0, 0, 0, 32); drum.rotation.x = Math.PI / 2; tub.add(drum); const door = mesh(new (T().TorusGeometry)(0.36, 0.05, 12, 40), M.chrome()); door.position.z = 0.62; tub.add(door);
    tub.position.y = 0.9; tag(tub, 'wash-drum', 'mass'); root.add(tub);
    const load = sph(0.12, M.paint(0xfbbf24), 0, 0.3, 0); const lr = grp(load); lr.position.set(0, 0.9, 0); tag(lr, 'wash-drum', 'rotor'); root.add(lr);
    [-0.35, 0.35].forEach(x => { const s = helix(0.05, 0.4, 6, 0.012, M.spring()); s.position.set(x, 1.48, 0); tag(s, 'wash-susp', 'spring'); const d = cyl(0.04, 0.04, 0.4, M.damper(), x, 0.3, 0); tag(d, 'wash-susp', 'damper'); root.add(s, d); });
    root.add(ground(5, 4)); return root;
  };
  B.pump = () => {
    const root = grp(); const plate = box(4.2, 0.08, 1.2, M.steel(), 0, 0.9, 0); tag(plate, 'pump-plate', 'spring'); root.add(plate);
    root.add(box(0.3, 1.0, 1.4, M.concrete(), -2.2, 0.5, 0), box(0.3, 1.0, 1.4, M.concrete(), 2.2, 0.5, 0));
    const pump = grp(box(0.9, 0.5, 0.7, M.paint(0x1f6fe0), 0, 0.29, 0), cyl(0.18, 0.18, 0.7, M.steel(), 0, 0.85, 0), cyl(0.2, 0.2, 0.1, M.dark(), 0, 1.25, 0));
    const fly = cyl(0.36, 0.36, 0.08, M.steel(), 0.55, 0.45, 0); fly.rotation.z = Math.PI / 2; pump.add(fly); const pin = sph(0.05, M.paint(0xfbbf24), 0.6, 0.7, 0); pump.add(pin);
    pump.position.y = 0.94; tag(pump, 'pump-plate', 'mass'); tag(pin, 'pump-crank', 'exc'); tag(fly, 'pump-crank', 'exc'); root.add(pump);
    root.add(tube([[0, 2.25, 0], [0, 2.55, 0], [1.4, 2.55, 0]], 0.06, M.copper())); root.add(ground(6, 3)); return root;
  };
  B.fan = () => {
    const root = grp(); const head = grp(); const hub = sph(0.15, M.steel(), 0, 0, 0); head.add(hub);
    const blades = grp(); for (let i = 0; i < 5; i++) { const b = box(0.12, 0.7, 0.02, M.paint(0x22d3ee)); b.position.y = 0.42; b.rotation.y = 0.35; const p = grp(b); p.rotation.z = i * Math.PI * 2 / 5; blades.add(p); }
    const ub = sph(0.04, M.paint(0xfbbf24), 0, 0.75, 0.02); blades.add(ub); blades.rotation.y = Math.PI / 2; tag(blades, 'fan-imp', 'rotor'); head.add(blades);
    const mot = cyl(0.18, 0.2, 0.5, M.dark(), -0.32, 0, 0); mot.rotation.z = Math.PI / 2; head.add(mot);
    const guard = mesh(new (T().TorusGeometry)(0.85, 0.02, 8, 60), M.chrome()); guard.rotation.y = Math.PI / 2; guard.position.x = 0.05; head.add(guard);
    head.position.set(0, 2.2, 0); tag(head, 'fan-imp', 'mass'); root.add(head);
    const pole = cyl(0.06, 0.08, 2.0, M.steel(), -0.3, 1.1, 0); tag(pole, 'fan-stand', 'spring'); root.add(pole, box(1, 0.1, 1, M.dark(), -0.3, 0.05, 0)); root.add(ground(5, 4)); return root;
  };
  B.comp = () => {
    const root = grp(); const skid = grp(); const tank = cyl(0.45, 0.45, 2.2, M.paint(0xd9532b), 0, 0, 0, 32); tank.rotation.z = Math.PI / 2; skid.add(tank, sph(0.45, M.paint(0xd9532b), 1.1, 0, 0), sph(0.45, M.paint(0xd9532b), -1.1, 0, 0));
    const head = grp(box(0.6, 0.5, 0.5, M.dark(), 0, 0, 0)); for (let i = 0; i < 6; i++) head.add(box(0.62, 0.03, 0.52, M.steel(), 0, 0.28 + i * 0.05, 0)); head.position.set(-0.4, 0.78, 0); tag(head, 'comp-piston', 'exc'); skid.add(head);
    const mot = cyl(0.25, 0.25, 0.6, M.paint(0x2c7a5b), 0.5, 0.75, 0); mot.rotation.z = Math.PI / 2; skid.add(mot); skid.position.y = 0.75; tag(skid, 'comp-piston', 'mass'); root.add(skid);
    [[-0.8, 0.35], [0.8, 0.35], [-0.8, -0.35], [0.8, -0.35]].forEach(([x, z]) => { const m = cyl(0.1, 0.12, 0.2, M.rubber(), x, 0.15, z); tag(m, 'comp-mount', 'spring'); root.add(m); });
    root.add(ground(6, 4)); return root;
  };
  B.bridge = () => {
    const root = grp(); const deck = box(12, 0.3, 1.6, M.concrete(), 0, 2, 0); tag(deck, 'bridge-deck', 'mass'); root.add(deck);
    [-4, 4].forEach(x => { root.add(box(0.4, 5, 0.4, M.concrete(), x, 2.5, 0.9), box(0.4, 5, 0.4, M.concrete(), x, 2.5, -0.9), box(0.4, 0.4, 2.2, M.concrete(), x, 4.8, 0)); });
    const cab = grp(); [0.9, -0.9].forEach(z => { const pts = []; for (let i = 0; i <= 30; i++) { const x = -6 + i * 0.4; const y = 4.9 - 2.6 * (1 - ((Math.abs(x) - 4) / 4) ** 2 * (Math.abs(x) < 4 ? 1 : 0)) * (Math.abs(x) < 4 ? 1 : 0.3); pts.push([x, Math.abs(x) < 4 ? 2.3 + 0.16 * x * x : 4.9 - (Math.abs(x) - 4) * 1.2, z]); } cab.add(tube(pts, 0.04, M.steel(), 120));
      for (let x = -3.5; x <= 3.5; x += 0.5) cab.add(cyl(0.012, 0.012, 0.16 * x * x + 0.15, M.steel(), x, 2.15 + (0.16 * x * x + 0.15) / 2, z)); });
    tag(cab, 'bridge-deck', 'spring'); root.add(cab); root.add(box(14, 0.1, 6, mat(0x0d3b66, 0.3, 0.2, { transparent: true, opacity: 0.7 }), 0, 0, 0)); return root;
  };
  B.hammer = () => {
    const root = grp(); const fnd = box(2.4, 0.6, 1.8, M.concrete(), 0, 0.5, 0); tag(fnd, 'ham-anvil', 'base'); root.add(fnd);
    for (let i = -1; i <= 1; i++) [-0.6, 0.6].forEach(z => { const s = helix(0.1, 0.22, 3, 0.025, M.spring()); s.position.set(i * 0.8, 0.1, z); tag(s, 'ham-anvil', 'spring'); root.add(s); });
    const anvil = box(1.2, 0.5, 0.9, M.dark(), 0, 1.05, 0); tag(anvil, 'ham-anvil', 'mass'); root.add(anvil);
    root.add(box(0.25, 3.2, 0.25, M.paint(0x1f6fe0), -0.85, 1.9, 0), box(0.25, 3.2, 0.25, M.paint(0x1f6fe0), 0.85, 1.9, 0), box(2.0, 0.35, 0.5, M.paint(0x1f6fe0), 0, 3.5, 0));
    const tup = box(0.6, 0.55, 0.6, M.steel(), 0, 2.4, 0); tag(tup, 'ham-anvil', 'exc'); root.add(tup); root.add(ground(6, 5)); return root;
  };
  B.valve = () => {
    const root = grp(); root.add(box(1.6, 0.1, 1.0, M.dark(), 0, 3.0, 0));
    const s = helix(0.14, 0.7, 7, 0.025, M.spring()); s.position.set(-0.2, 2.55, 0); tag(s, 'valve-body', 'spring'); const d = cyl(0.06, 0.06, 0.7, M.damper(), 0.25, 2.55, 0); tag(d, 'valve-body', 'damper'); root.add(s, d);
    const m = box(0.8, 0.35, 0.6, M.steel(), 0, 2.0, 0); tag(m, 'valve-body', 'mass'); root.add(m);
    const pipe = tube([[0, 1.7, 0], [0, 0.6, 0], [0.05, 0.42, 0], [0.3, 0.35, 0], [2.0, 0.35, 0]], 0.14, M.ghost(0x9db0cf), 80); root.add(pipe);
    const fl = cyl(0.12, 0.12, 0.6, mat(0x22d3ee, 0, 0.2, { transparent: true, opacity: 0.6 }), 0, 1.4, 0); tag(fl, 'valve-body', 'exc'); root.add(fl); root.add(ground(5, 3)); return root;
  };
  B.crane = () => {
    const root = grp(); root.add(box(0.4, 3.5, 0.4, M.concrete(), -2, 1.75, 0)); const beam = box(2.6, 0.12, 0.5, M.paint(0xf2c14e), -0.7, 3.4, 0); tag(beam, 'crane-hoist', 'spring'); root.add(beam);
    const drum = cyl(0.22, 0.22, 0.45, M.steel(), 0.5, 3.15, 0); drum.rotation.x = Math.PI / 2; root.add(drum);
    const rope = cyl(0.012, 0.012, 2.2, M.dark(), 0.7, 2.0, 0); tag(rope, 'crane-hoist', 'spring'); root.add(rope);
    const W = box(0.6, 0.45, 0.6, M.paint(0x1f6fe0), 0.7, 0.75, 0); tag(W, 'crane-hoist', 'mass'); root.add(W); root.add(ground(6, 4)); return root;
  };
  B.accel = () => {
    const root = grp(); const base = cyl(0.55, 0.6, 0.15, M.steel(), 0, 0.08, 0, 6); tag(base, 'acc-sensor', 'base'); root.add(base);
    root.add(cyl(0.5, 0.5, 1.2, M.ghost(0xb8c2cf), 0, 0.75, 0, 6)); const xt = box(0.5, 0.3, 0.5, M.copper(), 0, 0.9, 0); tag(xt, 'acc-sensor', 'mass'); root.add(xt);
    const s = helix(0.12, 0.3, 4, 0.02, M.spring()); s.position.set(0, 1.2, 0); tag(s, 'acc-sensor', 'spring'); root.add(s); root.add(box(0.5, 0.25, 0.5, mat(0x7e8b99, 0.2, 0.6), 0, 0.6, 0)); root.add(ground(4, 4)); return root;
  };
  return { B, mat, M };
})();
