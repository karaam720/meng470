/* models3d-hd.js — high-detail, realistic vehicles (car, aircraft, motorcycle, train) from smooth lofted surfaces,
   PBR materials, emissive lights, decals and contact shadows. Tags: userData.comp + userData.role. */
'use strict';
(() => {
  const T = () => window.THREE, G = window.GEO, PI = Math.PI;
  const cache = {};
  const phys = (key, o) => cache[key] || (cache[key] = new (T().MeshPhysicalMaterial)(o));
  const std = (key, o) => cache[key] || (cache[key] = new (T().MeshStandardMaterial)(o));
  const MAT = {
    paint: c => phys('p' + c, { color: c, metalness: 0.6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04 }),
    pearl: c => phys('pe' + c, { color: c, metalness: 0.15, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 }),
    glass: () => phys('glass', { color: 0x0a121c, metalness: 0.4, roughness: 0.03, clearcoat: 1 }),
    lens: () => phys('lens', { color: 0xdfefff, metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false }),
    chrome: () => std('chrome', { color: 0xe8eef4, metalness: 1, roughness: 0.08 }),
    alu: () => std('alu', { color: 0xc3cad3, metalness: 0.92, roughness: 0.22 }),
    gun: () => std('gun', { color: 0x3b4048, metalness: 0.85, roughness: 0.3 }),
    rubber: () => std('rubber', { color: 0x121315, metalness: 0, roughness: 0.94 }),
    plastic: () => std('plastic', { color: 0x16181c, metalness: 0.05, roughness: 0.55 }),
    gloss: () => phys('gloss', { color: 0x0b0c0e, metalness: 0.3, roughness: 0.15, clearcoat: 1 }),
    carbon: () => std('carbon', { color: 0x1e2126, metalness: 0.5, roughness: 0.35 }),
    disc: () => std('disc', { color: 0x80858c, metalness: 0.9, roughness: 0.38 }),
    led: () => std('led', { color: 0xffffff, emissive: 0xdff1ff, emissiveIntensity: 1.6, roughness: 0.2 }),
    amber: () => std('amber', { color: 0xffb020, emissive: 0xff9a00, emissiveIntensity: 0.9 }),
    tail: () => std('tail', { color: 0x8a0a12, emissive: 0xff1428, emissiveIntensity: 1.2, roughness: 0.25 }),
    navG: () => std('navG', { color: 0x14ff6a, emissive: 0x14ff6a, emissiveIntensity: 1.5 }),
    red: () => std('red', { color: 0xd01c28, metalness: 0.35, roughness: 0.35 }),
    gold: () => std('gold', { color: 0xd6a641, metalness: 1, roughness: 0.25 }),
    spring: () => std('spring', { color: 0xf2c14e, metalness: 0.7, roughness: 0.3 }),
    damper: () => std('damper', { color: 0xd9532b, metalness: 0.5, roughness: 0.35 }),
    asphalt: () => std('asphalt', { color: 0x2a2e35, metalness: 0, roughness: 0.92 }),
    concrete: () => std('concrete', { color: 0x9aa0a8, metalness: 0, roughness: 0.95 }),
    white: () => std('white', { color: 0xf2f4f7, roughness: 0.45 }),
    tan: () => std('tan', { color: 0x6b4a2f, roughness: 0.8 }),
    suit: () => std('suit', { color: 0x1d2633, metalness: 0.1, roughness: 0.7 }),
  };
  const geo = a => { const g = new (T().BufferGeometry)(); g.setAttribute('position', new (T().Float32BufferAttribute)(a.pos, 3)); g.setIndex(a.idx); g.computeVertexNormals(); return g; };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new (T().Mesh)(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  const grp = (...c) => { const g = new (T().Group)(); c.forEach(x => x && g.add(x)); return g; };
  const box = (w, h, d, m, x, y, z) => mesh(new (T().BoxGeometry)(w, h, d), m, x, y, z);
  const cyl = (rt, rb, h, m, x, y, z, seg = 32) => mesh(new (T().CylinderGeometry)(rt, rb, h, seg), m, x, y, z);
  const cylZ = (r, h, m, x, y, z, seg = 32) => { const c = cyl(r, r, h, m, x, y, z, seg); c.rotation.x = PI / 2; return c; };
  const cylX = (r, h, m, x, y, z, seg = 32) => { const c = cyl(r, r, h, m, x, y, z, seg); c.rotation.z = PI / 2; return c; };
  const sph = (r, m, x, y, z) => mesh(new (T().SphereGeometry)(r, 32, 20), m, x, y, z);
  const ell = (rx, ry, rz, m, x, y, z) => { const s = sph(1, m, x, y, z); s.scale.set(rx, ry, rz); return s; };
  const loft = (st, m, o) => mesh(geo(G.loft(st, o || {})), m);
  const tag = (o, comp, role) => { o.traverse(c => { if (comp) c.userData.comp = comp; if (role) c.userData.role = role; }); return o; };
  const helix = (R, H, turns, wire, m) => { class Hx extends T().Curve { getPoint(t, tg = new (T().Vector3)()) { const a = t * turns * PI * 2; return tg.set(R * Math.cos(a), t * H - H / 2, R * Math.sin(a)); } }
    return mesh(new (T().TubeGeometry)(new Hx(), Math.round(turns * 24), wire, 8, false), m); };
  const tube = (pts, r, m, seg = 64) => mesh(new (T().TubeGeometry)(new (T().CatmullRomCurve3)(pts.map(p => new (T().Vector3)(...p))), seg, r, 12, false), m);
  const lathe = (pts, m, seg = 48) => mesh(new (T().LatheGeometry)(pts.map(p => new (T().Vector2)(p[0], p[1])), seg), m);
  /* canvas textures (decals, shadows) */
  const ctex = (w, h, draw) => { if (typeof document === 'undefined' || !T()) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.encoding = T().sRGBEncoding; t.anisotropy = 4; return t; };
  const decal = (w, h, tex, x, y, z, ry = 0) => { const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h), new (T().MeshStandardMaterial)({ map: tex, transparent: true, roughness: 0.35, metalness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  let shadowTexC; const shadowTexF = () => shadowTexC !== undefined ? shadowTexC : (shadowTexC = ctex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(0.55, 'rgba(0,0,0,0.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }));
  const contact = (L, W, y = 0.003) => { const shadowTex = shadowTexF(); const m = new (T().Mesh)(new (T().PlaneGeometry)(L, W), new (T().MeshBasicMaterial)({ map: shadowTex, transparent: true, depthWrite: false, color: 0x000000, opacity: 1 })); if (shadowTex) m.material.color.set(0xffffff); m.rotation.x = -PI / 2; m.position.y = y; m.renderOrder = 1; return m; };
  const road = (L, W, y = 0) => { const g = grp(box(L, 0.04, W, MAT.asphalt(), 0, y - 0.02, 0)); for (let x = -L / 2 + 0.6; x < L / 2; x += 1.6) g.add(box(0.8, 0.004, 0.08, MAT.white(), x, y + 0.002, -W * 0.3)); g.add(box(L, 0.004, 0.06, MAT.white(), 0, y + 0.002, W * 0.44), box(L, 0.004, 0.06, MAT.white(), 0, y + 0.002, -W * 0.44)); g.traverse(o => o.castShadow = false); return g; };

  /* alloy wheel with double spokes, lug nuts, drilled disc, caliper; tire with tread. axis along z, outer face +z */
  const roadWheel = (R, w, o = {}) => {
    const g = grp(mesh(geo(G.tire(R, R * (o.profile || 0.3), w)), MAT.rubber()));
    const rr = R * (1 - (o.profile || 0.3)) + 0.004, rimM = o.rim || MAT.alu();
    g.add(cylZ(rr, w * 0.86, MAT.gun(), 0, 0, 0, 48));
    const lip = mesh(new (T().TorusGeometry)(rr - 0.006, 0.008, 8, 64), rimM); lip.position.z = w * 0.42; g.add(lip);
    const barrel = cylZ(rr * 0.97, 0.02, MAT.plastic(), 0, 0, w * 0.2, 48); g.add(barrel);
    const n = o.spokes || 5;
    for (let i = 0; i < n; i++) { const a = i * PI * 2 / n; [-0.09, 0.09].forEach(d => { const s = box(rr * 0.12, rr * 0.9, 0.035, rimM); const p = grp(s); s.position.set(0, rr * 0.5, w * 0.36); s.rotation.z = d * 0.6; p.rotation.z = a + d; g.add(p); }); }
    g.add(cylZ(rr * 0.25, 0.06, rimM, 0, 0, w * 0.36, 32), cylZ(rr * 0.1, 0.07, MAT.chrome(), 0, 0, w * 0.4, 20));
    for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; g.add(cylZ(rr * 0.035, 0.07, MAT.chrome(), Math.cos(a) * rr * 0.17, Math.sin(a) * rr * 0.17, w * 0.39, 10)); }
    const disc = cylZ(rr * 0.82, 0.024, MAT.disc(), 0, 0, w * 0.1, 48); g.add(disc); g.add(cylZ(rr * 0.42, 0.03, MAT.gun(), 0, 0, w * 0.1, 32));
    const cal = grp(box(rr * 0.3, rr * 0.62, 0.07, o.caliper || MAT.red(), 0, 0, 0)); cal.position.set(rr * 0.58, rr * 0.38, w * 0.14); cal.rotation.z = -0.55; g.add(cal);
    return g;
  };
  const B = V.M3.B;

  /* ===================================== CAR — premium sport sedan ===================================== */
  B.car = () => {
    const root = grp(), body = grp(), paint = MAT.paint(0x0b46c4);
    const S = [{ x: 2.3, yb: 0.36, yt: 0.6, w: 0.6, n: 3, bw: 0.9 }, { x: 2.24, yb: 0.27, yt: 0.71, w: 0.8, n: 3.2, bw: 0.9 }, { x: 2.0, yb: 0.23, yt: 0.79, w: 0.89, n: 3.6, bw: 0.88 }, { x: 1.45, yb: 0.22, yt: 0.85, w: 0.915, n: 4.2, bw: 0.86 }, { x: 0.95, yb: 0.22, yt: 0.9, w: 0.92, n: 4.5, bw: 0.86, tw: 0.95 },
      { x: 0, yb: 0.22, yt: 0.93, w: 0.93, n: 4.6, bw: 0.85, tw: 0.94 }, { x: -1.0, yb: 0.22, yt: 0.95, w: 0.93, n: 4.6, bw: 0.85, tw: 0.94 }, { x: -1.6, yb: 0.24, yt: 0.97, w: 0.91, n: 4.2, bw: 0.86, tw: 0.93 }, { x: -2.05, yb: 0.29, yt: 0.96, w: 0.86, n: 3.6, bw: 0.88 }, { x: -2.28, yb: 0.35, yt: 0.88, w: 0.74, n: 3, bw: 0.9 }];
    body.add(loft(S, paint, { seg: 72, samples: 110 }));
    // greenhouse glass with painted roof, A & C pillars
    const GH = [{ x: 1.02, yb: 0.86, yt: 0.91, w: 0.84, tw: 0.82, n: 3 }, { x: 0.55, yb: 0.86, yt: 1.26, w: 0.84, tw: 0.76, n: 3 }, { x: 0.15, yb: 0.86, yt: 1.39, w: 0.84, tw: 0.74, n: 3 }, { x: -0.6, yb: 0.87, yt: 1.42, w: 0.84, tw: 0.74, n: 3 }, { x: -1.25, yb: 0.88, yt: 1.35, w: 0.83, tw: 0.76, n: 3 }, { x: -1.62, yb: 0.89, yt: 1.15, w: 0.82, tw: 0.8, n: 3 }, { x: -1.86, yb: 0.91, yt: 0.96, w: 0.8, tw: 0.86, n: 3 }];
    body.add(loft(GH, MAT.glass(), { seg: 60, samples: 70 }));
    body.add(loft([{ x: 0.32, yb: 1.3, yt: 1.345, w: 0.55, n: 3 }, { x: 0.05, yb: 1.37, yt: 1.428, w: 0.61, n: 3.4 }, { x: -0.6, yb: 1.4, yt: 1.452, w: 0.62, n: 3.4 }, { x: -1.15, yb: 1.33, yt: 1.388, w: 0.6, n: 3.2 }, { x: -1.36, yb: 1.27, yt: 1.31, w: 0.55, n: 3 }], paint, { seg: 44, samples: 40 }));
    body.add(loft([{ x: 0.0, yb: 1.43, yt: 1.436, w: 0.36, n: 4 }, { x: -0.55, yb: 1.452, yt: 1.458, w: 0.38, n: 4 }], MAT.glass(), { seg: 24, samples: 8 })); // panoramic roof glass
    [1, -1].forEach(s => {
      body.add(tube([[1.0, 0.9, s * 0.81], [0.7, 1.12, s * 0.72], [0.33, 1.32, s * 0.6]], 0.03, paint)); // A-pillar
      body.add(tube([[-1.18, 1.35, s * 0.6], [-1.5, 1.16, s * 0.7], [-1.82, 0.94, s * 0.8]], 0.055, paint)); // C-pillar
      const bp = box(0.09, 0.47, 0.025, MAT.gloss(), -0.28, 1.12, s * 0.76); bp.rotation.x = s * 0.24; body.add(bp);
      body.add(tube([[0.95, 0.885, s * 0.845], [0, 0.89, s * 0.85], [-1.6, 0.9, s * 0.83], [-1.84, 0.92, s * 0.8]], 0.008, MAT.chrome())); // beltline trim
      // panel gaps (doors, fenders)
      [[0.98, 0.36, 0.8], [-0.27, 0.34, 0.8], [-1.42, 0.38, 0.8]].forEach(([x, y0, y1]) => body.add(box(0.008, y1 - y0, 0.01, MAT.plastic(), x, (y0 + y1) / 2, s * 0.927)));
      body.add(box(2.4, 0.006, 0.01, MAT.plastic(), -0.22, 0.33, s * 0.92));
      [0.42, -0.78].forEach(x => { body.add(box(0.15, 0.028, 0.025, MAT.chrome(), x, 0.82, s * 0.936)); });
      // mirrors
      const mir = grp(box(0.05, 0.05, 0.14, MAT.gloss(), 0, -0.02, s * 0.05), ell(0.07, 0.055, 0.11, paint, -0.02, 0.01, s * 0.15), ell(0.012, 0.04, 0.08, MAT.amber(), 0.03, -0.01, s * 0.17)); mir.position.set(0.86, 0.98, s * 0.86); body.add(mir);
      // headlight cluster: lens + reflector + LED DRL + projector
      const hl = grp(ell(0.07, 0.055, 0.2, MAT.gloss(), 0, 0, 0), ell(0.075, 0.06, 0.21, MAT.lens(), 0.004, 0, 0), sph(0.035, MAT.chrome(), 0.06, 0, s * 0.06), sph(0.022, MAT.led(), 0.08, 0, s * 0.06), box(0.02, 0.012, 0.3, MAT.led(), 0.07, 0.04, 0));
      hl.position.set(2.18, 0.7, s * 0.55); hl.rotation.y = s * 0.45; body.add(hl);
      // tail light
      const tl = grp(ell(0.045, 0.05, 0.22, MAT.tail(), 0, 0, 0), box(0.02, 0.014, 0.26, MAT.tail(), -0.02, 0.04, 0)); tl.position.set(-2.17, 0.84, s * 0.52); tl.rotation.y = -s * 0.28; body.add(tl);
      body.add(cylX(0.035, 0.08, MAT.chrome(), -2.26, 0.3, s * 0.45), cylX(0.026, 0.09, MAT.plastic(), -2.26, 0.3, s * 0.45)); // exhaust tips
      body.add(ell(0.05, 0.03, 0.06, MAT.led(), 2.24, 0.36, s * 0.62)); // fog light
      body.add(box(2.5, 0.07, 0.03, MAT.gloss(), -0.2, 0.27, s * 0.905)); // side skirt
      // wiper
      body.add(tube([[0.98, 0.93, s * 0.05], [0.95, 0.94, s * 0.35], [0.92, 0.95, s * 0.6]], 0.008, MAT.plastic()));
    });
    body.add(box(0.015, 0.015, 1.05, MAT.tail(), -2.27, 0.86, 0)); // light bar
    // grille + intakes + badge
    const grille = grp(box(0.05, 0.16, 0.8, MAT.gloss(), 0, 0, 0)); for (let i = -6; i <= 6; i++) grille.add(box(0.06, 0.15, 0.012, MAT.chrome(), 0.004, 0, i * 0.06)); grille.position.set(2.245, 0.55, 0); body.add(grille);
    [0.62, -0.62].forEach(z => body.add(box(0.04, 0.1, 0.36, MAT.gloss(), 2.23, 0.37, z * 0.62)));
    body.add(box(0.04, 0.06, 1.0, MAT.gloss(), 2.27, 0.31, 0), box(0.05, 0.08, 1.2, MAT.carbon(), -2.24, 0.32, 0));
    body.add(cylX(0.045, 0.02, MAT.chrome(), 2.28, 0.6, 0, 24)); // badge
    body.add(box(0.03, 0.11, 0.4, MAT.white(), 2.28, 0.43, 0), box(0.03, 0.11, 0.4, MAT.white(), -2.29, 0.55, 0)); // plates
    const fin = ell(0.12, 0.04, 0.025, MAT.gloss(), -1.1, 1.395, 0); body.add(fin); // shark-fin antenna
    body.add(loft([{ x: -2.0, yb: 0.95, yt: 0.97, w: 0.66, n: 4 }, { x: -2.2, yb: 0.95, yt: 0.985, w: 0.6, n: 4 }], MAT.carbon(), { seg: 24, samples: 8 })); // lip spoiler
    // wheel-arch liners
    [[1.42, 1], [1.42, -1], [-1.42, 1], [-1.42, -1]].forEach(([x, s]) => body.add(cylZ(0.41, 0.34, MAT.plastic(), x, 0.36, s * 0.78, 48)));
    // cabin hint (seats, steering wheel) behind glass
    [[0.1, 0.38], [0.1, -0.38], [-0.85, 0.35], [-0.85, -0.35]].forEach(([x, z]) => body.add(box(0.4, 0.55, 0.42, MAT.tan(), x, 0.95, z)));
    const sw = mesh(new (T().TorusGeometry)(0.15, 0.02, 10, 32), MAT.plastic()); sw.position.set(0.55, 1.05, 0.38); sw.rotation.y = PI / 2; sw.rotation.x = 0.4; body.add(sw);
    tag(body, 'car-body', 'mass'); body.position.y = 0.02; root.add(body);
    [[1.42, 1], [1.42, -1], [-1.42, 1], [-1.42, -1]].forEach(([x, s], i) => {
      const w = roadWheel(0.35, 0.24, { spokes: 5 }); w.position.set(x, 0.35, s * 0.8); if (s < 0) w.rotation.y = PI; tag(w, 'car-wheel', i === 0 ? 'rotor' : 'base'); root.add(w);
      const sp = helix(0.075, 0.3, 6, 0.014, MAT.spring()); sp.position.set(x, 0.56, s * 0.58); tag(sp, 'car-susp', 'spring'); root.add(sp);
      const sh = grp(cyl(0.032, 0.032, 0.3, MAT.damper(), 0, -0.08, 0), cyl(0.012, 0.012, 0.24, MAT.chrome(), 0, 0.1, 0)); sh.position.set(x, 0.56, s * 0.58); tag(sh, 'car-susp', 'damper'); root.add(sh);
    });
    const eng = grp(box(0.62, 0.36, 0.7, MAT.gun(), 0, 0, 0), box(0.52, 0.06, 0.62, MAT.carbon(), 0, 0.21, 0), box(0.14, 0.1, 0.14, MAT.rubber(), -0.22, -0.23, 0.26), box(0.14, 0.1, 0.14, MAT.rubber(), -0.22, -0.23, -0.26));
    eng.position.set(1.55, 0.5, 0); tag(eng, 'car-engine', 'mass'); tag(eng.children[2], null, 'spring'); tag(eng.children[3], null, 'spring'); root.add(eng);
    root.add(road(14, 5.5), contact(5.4, 2.6)); return root;
  };

  /* ===================================== AIRCRAFT — twin-jet airliner ===================================== */
  B.aircraft = () => {
    const root = grp(), white = MAT.pearl(0xf4f6f9), blue = MAT.paint(0x0a3a8f), grey = MAT.pearl(0xc9d1db);
    const F = [{ x: 3.78, yb: -0.03, yt: 0.03, w: 0.03, n: 2 }, { x: 3.62, yb: -0.17, yt: 0.15, w: 0.18, n: 2 }, { x: 3.3, yb: -0.33, yt: 0.33, w: 0.34, n: 2 }, { x: 2.8, yb: -0.44, yt: 0.45, w: 0.445, n: 2 }, { x: 2.0, yb: -0.47, yt: 0.47, w: 0.465, n: 2 },
      { x: 0, yb: -0.47, yt: 0.47, w: 0.47, n: 2 }, { x: -1.6, yb: -0.46, yt: 0.47, w: 0.465, n: 2 }, { x: -2.4, yb: -0.32, yt: 0.46, w: 0.4, n: 2 }, { x: -3.0, yb: -0.06, yt: 0.43, w: 0.24, n: 2 }, { x: -3.45, yb: 0.2, yt: 0.38, w: 0.08, n: 2 }, { x: -3.56, yb: 0.28, yt: 0.31, w: 0.02, n: 2 }];
    root.add(loft(F, white, { seg: 72, samples: 130 }));
    root.add(loft(F.slice(1, -2).map(s => ({ x: s.x, yb: s.yb - 0.004, yt: s.yb + (s.yt - s.yb) * 0.3, w: s.w + 0.004, n: 2 })), grey, { seg: 72, samples: 90 })); // belly
    root.add(loft(F.slice(1, -3).map(s => ({ x: s.x, yb: s.yb + (s.yt - s.yb) * 0.3, yt: s.yb + (s.yt - s.yb) * 0.355, w: s.w + 0.005, n: 2 })), blue, { seg: 72, samples: 90 })); // cheatline
    // wing-to-body fairing
    root.add(loft([{ x: 1.3, yb: -0.5, yt: -0.2, w: 0.3, n: 2.2 }, { x: 0.6, yb: -0.56, yt: -0.15, w: 0.55, n: 2.6 }, { x: -0.6, yb: -0.55, yt: -0.15, w: 0.56, n: 2.6 }, { x: -1.2, yb: -0.48, yt: -0.2, w: 0.38, n: 2.2 }], grey, { seg: 48, samples: 40 }));
    // cockpit windshield panels (dark, angled)
    [1, -1].forEach(s => { [[3.36, 0.2, 0.09, 0.62], [3.3, 0.205, 0.2, 0.35], [3.2, 0.21, 0.29, 0.1]].forEach(([x, y, z, ry]) => { const w = box(0.13, 0.085, 0.012, MAT.glass(), x, y, s * z); w.rotation.y = s * ry; w.rotation.z = -0.55 + Math.abs(ry) * 0.3; root.add(w); });
      for (let x = 2.55; x > -2.15; x -= 0.17) { if (Math.abs(x - 1.0) < 0.05 || Math.abs(x + 1.75) < 0.05) continue; const w = ell(0.032, 0.045, 0.008, MAT.glass(), x, 0.14, s * 0.462); root.add(w); }
      [[2.78, 0.16], [-2.05, 0.15]].forEach(([x, y]) => { root.add(box(0.2, 0.004, 0.01, MAT.plastic(), x, y + 0.22, s * 0.452), box(0.2, 0.004, 0.01, MAT.plastic(), x, y - 0.18, s * 0.459), box(0.004, 0.4, 0.01, MAT.plastic(), x - 0.1, y + 0.02, s * 0.458), box(0.004, 0.4, 0.01, MAT.plastic(), x + 0.1, y + 0.02, s * 0.457)); });
    });
    const nameTex = ctex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#0a3a8f'; g.font = 'bold 86px "IBM Plex Sans", Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('MENG 470 AIRWAYS', 10, h / 2 + 4); });
    if (nameTex) { root.add(decal(2.0, 0.25, nameTex, 0.8, 0.31, 0.43, 0)); const d2 = decal(2.0, 0.25, nameTex, 0.8, 0.31, -0.43, PI); root.add(d2); }
    const WING = { x0: 0.95, y0: -0.25, root: 1.75, tip: 0.5, span: 4.4, sweep: 0.55, dihedral: 0.09, thick: 0.13 };
    [1, -1].forEach(s => {
      const w = mesh(geo(G.wing({ ...WING, side: s, z0: s * 0.35 })), grey); tag(w, 'air-wing', 'spring'); root.add(w);
      // flap track fairings
      [1.0, 1.9, 2.8].forEach(sp => { const lx = WING.x0 - WING.sweep * sp - (WING.root + (WING.tip - WING.root) * sp / WING.span) * 0.75; const f = ell(0.28, 0.05, 0.05, grey, lx, WING.y0 + WING.dihedral * sp - 0.06, s * (0.35 + sp)); tag(f, 'air-wing', 'spring'); root.add(f); });
      // control-surface lines
      const tz = 0.35 + WING.span, tx = WING.x0 - WING.sweep * WING.span, ty = WING.y0 + WING.dihedral * WING.span;
      const wl = mesh(geo(G.wing({ x0: tx + 0.12, y0: ty, root: 0.5, tip: 0.2, span: 0.5, sweep: 0.55, dihedral: 0, thick: 0.1, vertical: true, z0: s * tz })), blue); tag(wl, 'air-wing', 'spring'); root.add(wl);
      root.add(sph(0.025, s > 0 ? MAT.navG() : MAT.tail(), tx - 0.05, ty + 0.02, s * (tz + 0.01)));
      // engine: nacelle + fan blades + spinner + core + pylon
      const ez = s * 1.45, ex = WING.x0 - WING.sweep * 1.1 + 0.6;
      const eng = grp(lathe([[0.215, 0.5], [0.24, 0.6], [0.27, 0.58], [0.295, 0.4], [0.3, 0.1], [0.285, -0.25], [0.245, -0.55], [0.22, -0.62], [0.2, -0.55]], white, 64));
      eng.add(mesh(new (T().TorusGeometry)(0.228, 0.014, 10, 64), MAT.alu())); eng.children[1].rotation.x = PI / 2; eng.children[1].position.y = 0.6;
      const fan = grp(cyl(0.21, 0.21, 0.02, MAT.gun(), 0, 0, 0, 48)); for (let i = 0; i < 22; i++) { const b = box(0.19, 0.012, 0.05, MAT.alu()); b.position.x = 0.11; b.rotation.x = 0.6; const p = grp(b); p.rotation.y = i / 22 * PI * 2; fan.add(p); } fan.position.y = 0.48; eng.add(fan);
      const spin = lathe([[0, 0.62], [0.03, 0.6], [0.065, 0.53], [0.075, 0.48]], MAT.gun(), 32); eng.add(spin);
      eng.add(lathe([[0.2, -0.55], [0.16, -0.75], [0.12, -0.85]], MAT.disc(), 48), lathe([[0.1, -0.7], [0.07, -0.85], [0.0, -0.98]], MAT.gun(), 32));
      eng.rotation.z = -PI / 2; eng.position.set(ex, -0.62, ez);
      const pylon = loft([{ x: ex + 0.3, yb: -0.36, yt: -0.33, w: 0.03, n: 2 }, { x: ex, yb: -0.38, yt: -0.2, w: 0.05, n: 2.4 }, { x: ex - 0.9, yb: -0.4, yt: -0.18, w: 0.05, n: 2.4 }], white, { seg: 24, samples: 16 }); pylon.position.z = ez;
      const engG = grp(eng, pylon); tag(engG, 'air-wing', 'mass'); root.add(engG);
      // main gear (2 wheels) with strut and door
      const gear = grp(cyl(0.035, 0.035, 0.5, MAT.chrome(), 0, 0, 0), roadWheel(0.15, 0.1, { spokes: 8, profile: 0.4, caliper: MAT.gun() }), roadWheel(0.15, 0.1, { spokes: 8, profile: 0.4, caliper: MAT.gun() }), box(0.35, 0.3, 0.01, grey, 0.05, 0.05, s * 0.06));
      gear.children[1].position.set(0, -0.28, 0.07); gear.children[2].position.set(0, -0.28, -0.07); gear.children[2].rotation.y = PI;
      gear.position.set(-0.2, -0.62, s * 0.78); tag(gear, 'air-gear', s > 0 ? 'spring' : 'damper'); root.add(gear);
      root.add(mesh(geo(G.wing({ x0: -2.55, y0: 0.32, root: 0.85, tip: 0.35, span: 1.45, sweep: 0.62, dihedral: 0.1, thick: 0.1, side: s, z0: s * 0.12 })), grey));
    });
    const ng = grp(cyl(0.03, 0.03, 0.42, MAT.chrome(), 0, 0, 0), roadWheel(0.11, 0.08, { spokes: 6, profile: 0.4 }), roadWheel(0.11, 0.08, { spokes: 6, profile: 0.4 })); ng.children[1].position.set(0, -0.24, 0.05); ng.children[2].position.set(0, -0.24, -0.05); ng.children[2].rotation.y = PI; ng.position.set(2.85, -0.62, 0); tag(ng, 'air-gear', 'damper'); root.add(ng);
    const finW = mesh(geo(G.wing({ x0: -2.3, y0: 0.38, root: 1.15, tip: 0.5, span: 1.45, sweep: 0.85, dihedral: 0, thick: 0.1, vertical: true, z0: 0 })), blue); root.add(finW);
    const logo = ctex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); for (let x = 20; x <= 236; x += 4) { const y = h / 2 - 60 * Math.sin((x - 20) / 216 * Math.PI * 3) * Math.exp(-(x - 20) / 260); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(40, h / 2, 14, 0, 7); g.fill(); });
    if (logo) { root.add(decal(0.6, 0.6, logo, -3.0, 1.15, 0.06, 0), decal(0.6, 0.6, logo, -3.0, 1.15, -0.06, PI)); }
    root.add(sph(0.03, MAT.tail(), 0.2, 0.48, 0), sph(0.03, MAT.tail(), 0.2, -0.49, 0)); // beacons
    root.add(cylX(0.035, 0.1, MAT.gun(), -3.58, 0.3, 0)); // APU
    root.add(road(16, 10, -1.0), contact(8, 9, -0.997)); return root;
  };

  /* ===================================== MOTORCYCLE — superbike ===================================== */
  B.moto = () => {
    const root = grp(), red = MAT.paint(0xc8102e), whiteP = MAT.pearl(0xf4f6f9), frameM = MAT.alu();
    const fw = roadWheel(0.33, 0.12, { spokes: 3, rim: MAT.gloss(), profile: 0.36, caliper: MAT.gold() }), rw = roadWheel(0.33, 0.19, { spokes: 3, rim: MAT.gloss(), profile: 0.36, caliper: MAT.gold() });
    fw.position.set(0.98, 0.33, 0); rw.position.set(-0.92, 0.33, 0); tag(fw, 'moto-wheel', 'base'); tag(rw, 'moto-wheel', 'base'); root.add(fw, rw);
    const fd2 = cylZ(0.2, 0.012, MAT.disc(), 0.98, 0.33, -0.07, 40); tag(fd2, 'moto-wheel', 'base'); root.add(fd2);
    const frame = grp();
    [1, -1].forEach(s => { frame.add(tube([[0.62, 1.04, s * 0.1], [0.3, 0.9, s * 0.15], [-0.2, 0.66, s * 0.15], [-0.36, 0.52, s * 0.11]], 0.04, frameM)); // twin spar
      frame.add(tube([[-0.36, 0.5, s * 0.1], [-0.65, 0.42, s * 0.12], [-0.92, 0.33, s * 0.11]], 0.032, frameM)); // swingarm
      frame.add(tube([[-0.3, 0.95, s * 0.09], [-0.7, 1.02, s * 0.07]], 0.015, MAT.plastic())); // subframe
      const mir = grp(tube([[0, 0, 0], [0.02, 0.06, s * 0.1]], 0.008, MAT.plastic()), ell(0.03, 0.025, 0.05, MAT.gloss(), 0.02, 0.07, s * 0.12)); mir.position.set(0.78, 1.1, s * 0.12); frame.add(mir);
      frame.add(box(0.3, 0.004, 0.08, whiteP, 0.5, 0.9, s * 0.152)); });
    // bodywork lofts
    frame.add(loft([{ x: 0.55, yb: 0.93, yt: 1.07, w: 0.11, n: 2.4 }, { x: 0.35, yb: 0.87, yt: 1.15, w: 0.17, n: 2.6, tw: 0.8 }, { x: 0.05, yb: 0.81, yt: 1.13, w: 0.17, n: 2.6, tw: 0.8 }, { x: -0.15, yb: 0.83, yt: 1.06, w: 0.14, n: 2.4 }], red, { seg: 48, samples: 36 }));
    frame.add(loft([{ x: 1.02, yb: 0.89, yt: 0.95, w: 0.03, n: 2 }, { x: 0.92, yb: 0.79, yt: 1.05, w: 0.1, n: 2.2 }, { x: 0.7, yb: 0.63, yt: 1.12, w: 0.145, n: 2.4, tw: 0.8 }, { x: 0.42, yb: 0.52, yt: 0.98, w: 0.155, n: 2.4 }, { x: 0.12, yb: 0.47, yt: 0.78, w: 0.14, n: 2.2 }, { x: -0.05, yb: 0.46, yt: 0.62, w: 0.1, n: 2 }], red, { seg: 48, samples: 40 }));
    frame.add(loft([{ x: 0.7, yb: 0.66, yt: 0.82, w: 0.148, n: 2.4 }, { x: 0.42, yb: 0.55, yt: 0.72, w: 0.158, n: 2.4 }, { x: 0.15, yb: 0.5, yt: 0.62, w: 0.143, n: 2.2 }], whiteP, { seg: 40, samples: 24 })); // livery panel
    frame.add(loft([{ x: 0.9, yb: 1.04, yt: 1.08, w: 0.08, n: 2 }, { x: 0.74, yb: 1.1, yt: 1.25, w: 0.11, tw: 0.6, n: 2 }, { x: 0.62, yb: 1.15, yt: 1.29, w: 0.1, tw: 0.5, n: 2 }], MAT.glass(), { seg: 24, samples: 16 }));
    [1, -1].forEach(s => { const hl = grp(ell(0.05, 0.022, 0.05, MAT.gloss(), 0, 0, 0), ell(0.035, 0.012, 0.04, MAT.led(), 0.02, 0, 0)); hl.position.set(0.97, 0.9, s * 0.05); hl.rotation.y = s * 0.5; frame.add(hl); });
    frame.add(loft([{ x: -0.1, yb: 0.98, yt: 1.05, w: 0.14, n: 3 }, { x: -0.42, yb: 1.0, yt: 1.09, w: 0.12, n: 3 }, { x: -0.62, yb: 1.04, yt: 1.12, w: 0.08, n: 3 }], MAT.rubber(), { seg: 32, samples: 20 }));
    frame.add(loft([{ x: -0.38, yb: 0.86, yt: 1.0, w: 0.13, n: 2.4 }, { x: -0.7, yb: 0.96, yt: 1.08, w: 0.09, n: 2.4 }, { x: -0.98, yb: 1.04, yt: 1.11, w: 0.03, n: 2.2 }], red, { seg: 32, samples: 20 }));
    frame.add(ell(0.02, 0.015, 0.06, MAT.tail(), -0.97, 1.07, 0), box(0.02, 0.12, 0.17, MAT.white(), -0.98, 0.86, 0));
    // engine block, radiator, exhaust, chain
    const eng = grp(box(0.38, 0.3, 0.32, MAT.gun(), 0.02, 0.5, 0), box(0.2, 0.18, 0.34, MAT.carbon(), 0.14, 0.7, 0), cylZ(0.1, 0.34, MAT.alu(), -0.12, 0.42, 0, 32));
    eng.children[1].rotation.z = 0.35; eng.add(box(0.03, 0.3, 0.3, MAT.gun(), 0.38, 0.66, 0)); frame.add(eng);
    const ex = lathe([[0.0, -0.22], [0.055, -0.2], [0.06, 0.18], [0.045, 0.24], [0.035, 0.25]], MAT.carbon(), 32); ex.rotation.z = PI / 2 + 0.3; ex.position.set(-0.55, 0.55, 0.19); frame.add(ex, tube([[0.25, 0.42, 0.08], [0.1, 0.3, 0.12], [-0.2, 0.36, 0.18], [-0.35, 0.47, 0.19]], 0.03, MAT.chrome()));
    frame.add(cylZ(0.08, 0.01, MAT.gun(), 0.0, 0.4, 0.12, 24), cylZ(0.11, 0.01, MAT.gun(), -0.92, 0.33, 0.12, 32), tube([[0.0, 0.48, 0.12], [-0.92, 0.44, 0.12]], 0.008, MAT.disc()), tube([[0.0, 0.32, 0.12], [-0.92, 0.22, 0.12]], 0.008, MAT.disc()));
    frame.add(tube([[0.6, 1.1, 0.3], [0.66, 1.1, 0.12]], 0.016, MAT.plastic()), tube([[0.6, 1.1, -0.3], [0.66, 1.1, -0.12]], 0.016, MAT.plastic()), box(0.08, 0.06, 0.16, MAT.gloss(), 0.66, 1.14, 0));
    tag(frame, 'moto-shock', 'mass'); root.add(frame);
    // rider in leathers
    const rider = grp(), suit = MAT.suit();
    rider.add(loft([{ x: -0.42, yb: 1.08, yt: 1.38, w: 0.17, n: 2.4 }, { x: -0.22, yb: 1.16, yt: 1.46, w: 0.19, n: 2.4 }, { x: 0.02, yb: 1.26, yt: 1.43, w: 0.16, n: 2.4 }], suit, { seg: 32, samples: 20 }));
    rider.add(loft([{ x: -0.42, yb: 1.25, yt: 1.38, w: 0.12, n: 2.4 }, { x: -0.25, yb: 1.36, yt: 1.47, w: 0.13, n: 2.4 }], red, { seg: 24, samples: 10 })); // hump
    const helm = ell(0.15, 0.13, 0.13, whiteP, 0.1, 1.54, 0); const vis = ell(0.11, 0.06, 0.115, MAT.glass(), 0.17, 1.53, 0); const strp = ell(0.152, 0.02, 0.132, red, 0.1, 1.6, 0);
    rider.add(helm, vis, strp);
    [1, -1].forEach(s => { rider.add(tube([[-0.36, 1.1, s * 0.15], [-0.05, 1.02, s * 0.2], [0.05, 0.78, s * 0.18], [-0.1, 0.66, s * 0.17]], 0.055, suit), tube([[-0.12, 0.66, s * 0.17], [0.02, 0.64, s * 0.17]], 0.045, MAT.gloss()));
      rider.add(tube([[-0.08, 1.37, s * 0.15], [0.22, 1.22, s * 0.2], [0.56, 1.12, s * 0.27]], 0.042, suit), sph(0.045, MAT.gloss(), 0.58, 1.11, s * 0.27)); });
    tag(rider, 'moto-rider', 'mass'); root.add(rider);
    const fork = grp(); [1, -1].forEach(s => { fork.add(cyl(0.024, 0.024, 0.5, MAT.gold(), 0, -0.15, s * 0.08), cyl(0.032, 0.032, 0.42, MAT.gun(), 0, 0.22, s * 0.08)); });
    fork.position.set(0.86, 0.7, 0); fork.rotation.z = 0.42; tag(fork, 'moto-fork', 'damper'); root.add(fork);
    const sp = helix(0.055, 0.3, 7, 0.011, MAT.spring()); sp.position.set(-0.3, 0.68, 0); sp.rotation.z = -0.55; tag(sp, 'moto-shock', 'spring');
    const sh = grp(cyl(0.026, 0.026, 0.2, MAT.gold(), 0, -0.06, 0), cyl(0.011, 0.011, 0.26, MAT.chrome(), 0, 0.08, 0)); sh.position.copy(sp.position); sh.rotation.z = -0.55; tag(sh, 'moto-shock', 'damper'); root.add(sp, sh);
    root.add(road(8, 3.4), contact(2.6, 0.9)); return root;
  };

  /* ===================================== TRAIN — high-speed train set ===================================== */
  B.train = () => {
    const root = grp(), white = MAT.pearl(0xf3f5f8), blue = MAT.paint(0x0a3a8f), car = grp();
    const TR = [{ x: 6.2, yb: 0.86, yt: 0.94, w: 0.05, n: 2.2 }, { x: 5.9, yb: 0.72, yt: 1.3, w: 0.42, n: 2.6, bw: 0.9 }, { x: 5.3, yb: 0.66, yt: 1.92, w: 0.72, n: 3, bw: 0.9 }, { x: 4.4, yb: 0.64, yt: 2.34, w: 0.8, n: 3.6, tw: 0.92, bw: 0.9 }, { x: 3.4, yb: 0.64, yt: 2.42, w: 0.82, n: 4, tw: 0.9, bw: 0.9 }, { x: 0, yb: 0.64, yt: 2.42, w: 0.82, n: 4, tw: 0.9, bw: 0.9 }, { x: -3.6, yb: 0.64, yt: 2.42, w: 0.82, n: 4, tw: 0.9, bw: 0.9 }, { x: -3.75, yb: 0.66, yt: 2.38, w: 0.8, n: 4, tw: 0.9, bw: 0.9 }];
    car.add(loft(TR, white, { seg: 72, samples: 100 }));
    const off = (k0, k1, dw, skip = 1) => TR.slice(skip).map(s => ({ ...s, yb: s.yb + (s.yt - s.yb) * k0, yt: s.yb + (s.yt - s.yb) * k1, w: s.w + dw }));
    car.add(loft(off(-0.005, 0.22, 0.006), MAT.gun(), { seg: 72, samples: 80 })); // skirt
    car.add(loft(off(0.24, 0.3, 0.007), blue, { seg: 72, samples: 80 })); // livery stripe
    const WIN = off(0.48, 0.66, 0.005, 2); WIN[0].x = 4.75; car.add(loft(WIN, MAT.glass(), { seg: 72, samples: 70 }));
    car.add(loft(off(0.7, 0.73, 0.006, 2).map((s, i) => i === 0 ? { ...s, x: 4.75 } : s), MAT.paint(0x22d3ee), { seg: 72, samples: 60 })); // accent line
    // cab windscreen and headlight clusters
    car.add(loft([{ x: 5.62, yb: 1.22, yt: 1.28, w: 0.3, n: 2 }, { x: 5.2, yb: 1.42, yt: 1.94, w: 0.6, tw: 0.65, n: 2.4 }, { x: 4.78, yb: 1.72, yt: 2.25, w: 0.66, tw: 0.55, n: 2.4 }], MAT.glass(), { seg: 48, samples: 24 }));
    [1, -1].forEach(s => { const hl = grp(ell(0.16, 0.06, 0.12, MAT.gloss(), 0, 0, 0), ell(0.07, 0.03, 0.05, MAT.led(), 0.06, 0, s * 0.04), ell(0.05, 0.02, 0.03, MAT.tail(), 0.02, -0.04, -s * 0.06)); hl.position.set(5.82, 1.02, s * 0.3); hl.rotation.y = s * 0.55; car.add(hl);
      for (const x of [3.0, -3.0]) car.add(box(0.012, 1.25, 0.01, MAT.plastic(), x - 0.35, 1.3, s * 0.828), box(0.012, 1.25, 0.01, MAT.plastic(), x + 0.35, 1.3, s * 0.828), box(0.7, 0.012, 0.01, MAT.plastic(), x, 1.93, s * 0.825)); });
    car.add(loft([{ x: 6.1, yb: 0.8, yt: 0.82, w: 0.2, n: 2 }, { x: 5.75, yb: 0.76, yt: 0.78, w: 0.4, n: 2 }], MAT.plastic(), { seg: 24, samples: 8 })); // coupler cover line
    // roof equipment + pantograph
    car.add(loft([{ x: 1.2, yb: 2.36, yt: 2.44, w: 0.3, n: 2.4 }, { x: 0.6, yb: 2.38, yt: 2.56, w: 0.42, n: 3 }, { x: -0.6, yb: 2.38, yt: 2.56, w: 0.42, n: 3 }, { x: -1.2, yb: 2.36, yt: 2.44, w: 0.3, n: 2.4 }], white, { seg: 40, samples: 24 }));
    const panto = grp(box(0.5, 0.05, 0.5, MAT.gun(), 0, 0, 0), tube([[-0.2, 0.02, 0], [0.15, 0.4, 0], [-0.1, 0.75, 0]], 0.018, MAT.alu()), box(0.08, 0.03, 1.0, MAT.alu(), -0.1, 0.77, 0)); panto.position.set(-1.9, 2.42, 0); car.add(panto);
    tag(car, 'train-body', 'mass'); root.add(car);
    // second car (context) with gangway bellows
    const car2 = grp(loft([{ x: -3.9, yb: 0.64, yt: 2.42, w: 0.82, n: 4, tw: 0.9, bw: 0.9 }, { x: -12, yb: 0.64, yt: 2.42, w: 0.82, n: 4, tw: 0.9, bw: 0.9 }], white, { seg: 72, samples: 6 }),
      loft([{ x: -3.9, yb: 0.6, yt: 1.13, w: 0.826, n: 4, bw: 0.9 }, { x: -12, yb: 0.6, yt: 1.13, w: 0.826, n: 4, bw: 0.9 }], blue, { seg: 72, samples: 6 }), loft([{ x: -4.0, yb: 1.47, yt: 1.82, w: 0.826, n: 4 }, { x: -11.8, yb: 1.47, yt: 1.82, w: 0.826, n: 4 }], MAT.glass(), { seg: 72, samples: 6 }));
    for (let i = 0; i < 4; i++) car2.add(box(0.04, 1.6, 1.4, MAT.rubber(), -3.78 - i * 0.04, 1.5, 0));
    root.add(car2);
    // bogies: frame, wheelsets, axle boxes, springs (vibration-relevant), yaw dampers
    [-2.4, 3.6, -5.4].forEach((x, bi) => { const bg = grp(box(2.3, 0.18, 1.1, MAT.gun(), 0, 0, 0), box(0.25, 0.25, 1.5, MAT.gun(), 0, -0.05, 0));
      [-0.75, 0.75].forEach(dx => { const ax = cylZ(0.06, 1.5, MAT.disc(), dx, -0.24, 0, 16); bg.add(ax); [0.66, -0.66].forEach(z => { const w = grp(cylZ(0.32, 0.09, MAT.disc(), 0, 0, 0, 40), cylZ(0.34, 0.03, MAT.disc(), 0, 0, -Math.sign(z) * 0.04, 40), cylZ(0.12, 0.13, MAT.gun(), 0, 0, 0, 20)); w.position.set(dx, -0.24, z); if (bi < 2) tag(w, 'train-bogie', 'base'); bg.add(w); bg.add(box(0.2, 0.16, 0.12, MAT.gun(), dx, -0.24, z * 1.18)); }); });
      bg.position.set(x, 0.56, 0); if (bi < 2) tag(bg.children[0], 'train-bogie', 'mass'); root.add(bg);
      if (bi < 2) [-0.48, 0.48].forEach(z => [-0.6, 0, 0.6].forEach(dx => { const s = helix(0.07, 0.28, 5, 0.017, MAT.spring()); s.position.set(x + dx, 0.79, z); tag(s, 'train-bogie', 'spring'); root.add(s); }));
      if (bi < 2) [1, -1].forEach(s => { const d = cylX(0.03, 0.6, MAT.damper(), x, 0.72, s * 0.75); tag(d, 'train-bogie', 'damper'); root.add(d); }); });
    // track, ballast, catenary
    const rail = z => grp(box(26, 0.12, 0.07, MAT.chrome(), 0, 0.06, z), box(26, 0.04, 0.16, MAT.gun(), 0, 0.0, z)); root.add(rail(0.62), rail(-0.62));
    for (let i = -12.5; i <= 7.5; i += 0.55) root.add(box(0.22, 0.09, 2.0, MAT.concrete(), i, -0.03, 0));
    root.add(loft([{ x: 8, yb: -0.35, yt: -0.04, w: 1.7, n: 1.6 }, { x: -13, yb: -0.35, yt: -0.04, w: 1.7, n: 1.6 }], MAT.asphalt(), { seg: 32, samples: 4 }));
    [5.0, -6.0].forEach(x => root.add(cyl(0.07, 0.08, 3.6, MAT.gun(), x, 1.8, -1.6), box(0.06, 0.06, 1.7, MAT.gun(), x, 3.3, -0.8)));
    root.add(box(22, 0.012, 0.012, MAT.disc(), -2.5, 3.2, 0));
    root.add(contact(20, 3.2, -0.03)); return root;
  };
})();
