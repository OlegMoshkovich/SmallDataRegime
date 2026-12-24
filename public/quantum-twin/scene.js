// 3D plant. Plant3D(el) returns {update(S,dt), focus(id), shell(on), project(id), onPick}. 1 unit is about 1 m; layout is schematic.
function Plant3D(el) {
  const T = THREE, r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.outputEncoding = T.sRGBEncoding; el.prepend(r.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 2, 1600), ctl = new T.OrbitControls(cam, r.domElement);
  ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = 25; ctl.maxDistance = 800; ctl.enableZoom = true;
  const hemi = new T.HemisphereLight(0xffffff, 0xd8d4d2, 0.75), sun = new T.DirectionalLight(0xffffff, 0.85);
  sun.position.set(-70, 130, 90); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 110, bottom: -110, near: 10, far: 330 }); sc.add(hemi, sun);

  const lin = c => new T.Color(c).convertSRGBToLinear(), M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.75, metalness: 0.1 }, o));
  const mat = { ground: M(0xe4e2e0), pad: M(0xeeecea), steel: M(0x9a9490, { metalness: 0.35, roughness: 0.5 }), dark: M(0x3b3634), light: M(0xf4f0ed), orange: M(0xe85d1f), scrap: M(0x7d6a60, { flatShading: true, roughness: 0.95 }), slab: M(0x6e6763), glass: new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }) };
  const hot = () => new T.MeshStandardMaterial({ color: 0x2a1c16, emissive: 0xff5a14, emissiveIntensity: 1, roughness: 0.6 });
  const G = {}, grp = id => { const g = new T.Group(); g.userData.id = id; sc.add(g); return G[id] = g; };
  const add = (g, geo, m, x, y, z, o = {}) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); if (o.rx) k.rotation.x = o.rx; if (o.ry) k.rotation.y = o.ry; if (o.rz) k.rotation.z = o.rz; k.castShadow = o.cs !== false; k.receiveShadow = true; g.add(k); return k; };
  const box = (g, w, h, d, m, x, y, z, o) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z, o);          // y is the centre
  const cyl = (g, a, b, h, m, x, y, z, o) => add(g, new T.CylinderGeometry(a, b, h, 28), m, x, y, z, o);
  const bar = (g, a, b, w, m) => { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), k = add(g, new T.CylinderGeometry(w, w, v.length(), 10), m, ...a); k.position.addScaledVector(v, 0.5); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return k; };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  const base = new T.Group(); sc.add(base);
  box(base, 382, 1, 150, mat.ground, 47, -0.5, 0, { cs: false });
  [[-88, 62, 96], [4, 112, 92], [111, 50, 70], [176, 70, 56]].forEach(([x, w, d]) => box(base, w, 0.3, d, mat.pad, x, 0.1, 0, { cs: false }));

  // Scrap yard: three heaps, retaining walls, gantry crane
  const y = grp('scrap'), heaps = [-30, 0, 30].map(z => {
    const h = new T.Group(); h.position.set(-96, 0.3, z); y.add(h);
    const geo = new T.IcosahedronGeometry(1, 0), n = 170, im = new T.InstancedMesh(geo, mat.scrap, n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()), R = 11 * q; o.position.set(Math.cos(a) * R * 1.25, (1 - q) * 10 * (0.5 + rnd() * 0.5), Math.sin(a) * R); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); o.scale.set(1 + rnd() * 1.8, 0.7 + rnd(), 1 + rnd() * 1.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.castShadow = im.receiveShadow = true; h.add(im); const c = add(h, new T.ConeGeometry(12, 9, 9), mat.scrap, 0, 4.2, 0); c.scale.x = 1.2; return h;
  });
  [-46, -15, 15, 46].forEach(z => box(y, 38, 5, 1, mat.light, -96, 2.5, z));
  [-114, -72].forEach(x => { box(y, 1.4, 22, 1.4, mat.orange, x, 11, -47); box(y, 1.4, 22, 1.4, mat.orange, x, 11, 47); box(y, 2, 2, 98, mat.orange, x, 22, 0); });
  const crane = new T.Group(); y.add(crane); box(crane, 44, 1.6, 2.4, mat.orange, -93, 23.6, 0); box(crane, 4, 2.4, 4, mat.dark, -94, 22, 0); bar(crane, [-94, 21, 0], [-94, 13, 0], 0.15, mat.dark); add(crane, new T.SphereGeometry(1.8, 10, 8), mat.dark, -94, 12.4, 0);

  // Two shaft furnaces
  const e = grp('eaf'), F = [-19, 19].map(z => {
    const x = -30;
    box(e, 20, 1, 20, mat.steel, x + 1, 7, z);
    [[-7, -8], [-7, 8], [9, -8], [9, 8]].forEach(([a, b]) => box(e, 0.8, 7, 0.8, mat.steel, x + a, 3.5, z + b));
    cyl(e, 5, 4, 3.6, mat.dark, x, 9.4, z); const rim = cyl(e, 5.15, 5.15, 1.1, hot(), x, 11.7, z), roof = cyl(e, 3, 5.1, 1.5, mat.light, x, 13, z);
    const rods = [0, 1, 2].map(k => cyl(e, 0.35, 0.35, 9, mat.dark, x + Math.cos(k * 2.09) * 1.2, 17, z + Math.sin(k * 2.09) * 1.2));
    box(e, 1.4, 14, 1.4, mat.orange, x + 7.2, 13.5, z);
    // Preheating shaft beside the vessel, showing its scrap column
    box(e, 6, 15, 8, mat.glass, x - 8, 19.5, z, { cs: false });
    [[-11, -4], [-11, 4], [-5, -4], [-5, 4]].forEach(([a, b]) => box(e, 0.7, 28, 0.7, mat.orange, x + a, 14, z + b));
    const fill = box(e, 5, 12, 7, M(0x7d6a60, { emissive: 0xff4a10, emissiveIntensity: 0.25, flatShading: true }), x - 8, 18.5, z);
    bar(e, [x - 7, 13, z], [x - 3.5, 11.5, z], 1.6, mat.steel); box(e, 8, 2, 10, mat.light, x - 8, 28, z);
    bar(e, [-66, 1, z - 2.6], [-41, 30, z - 2.6], 0.4, mat.steel); bar(e, [-66, 1, z + 2.6], [-41, 30, z + 2.6], 0.4, mat.steel);
    const skip = box(e, 5, 2.6, 4.6, mat.orange, -60, 8, z, { rz: 0.86 });
    const glow = new T.PointLight(0xff6a20, 0, 45, 2); glow.position.set(x, 13, z + 6); sc.add(glow);
    return { rim, rods, fill, skip, glow };
  });
  // Off-gas duct, filter house and stack
  const u = grp('util'); [-19, 19].forEach(z => bar(u, [-38, 30, z], [-38, 31, -46], 1.3, mat.light));
  bar(u, [-38, 31, -46], [-38, 14, -56], 1.3, mat.light); box(u, 26, 13, 12, mat.light, -38, 7, -60); for (let i = 0; i < 5; i++) add(u, new T.ConeGeometry(2, 3, 4), mat.steel, -48 + i * 5, 14.6, -60); cyl(u, 1.7, 2.3, 44, mat.light, -18, 22, -62); cyl(u, 1.75, 1.8, 3, mat.orange, -18, 42, -62);
  // Substation and oxygen tanks
  for (let i = 0; i < 3; i++) { box(u, 5, 5, 4, mat.steel, 6 + i * 9, 3, -58); [-1.3, 0, 1.3].forEach(q => cyl(u, 0.25, 0.35, 3, mat.dark, 6 + i * 9 + q, 7, -58)); }
  [[34], [41], [48]].forEach(([x]) => { cyl(u, 2.4, 2.4, 13, mat.light, x, 8, -58); add(u, new T.SphereGeometry(2.4, 20, 12), mat.light, x, 14.5, -58); });
  bar(u, [34, 3, -55], [-24, 3, -40], 0.4, mat.orange);

  // Ladle treatment: twin vacuum tanks
  const v = grp('treat'), lids = [-12, 12].map(z => { cyl(v, 4.3, 4.3, 5, mat.steel, 2, 2.6, z); const l = new T.Group(); v.add(l); cyl(l, 3.4, 4.3, 1.8, mat.light, 2, 12, z); cyl(l, 0.9, 0.9, 5, mat.orange, 2, 15, z); box(v, 1.4, 17, 1.4, mat.orange, 2, 8.5, z + 6.5); bar(v, [2, 17, z + 6.5], [2, 17, z], 0.6, mat.orange); return l; });
  bar(v, [2, 4, -8], [2, 4, 8], 0.9, mat.light); box(v, 7, 8, 7, mat.light, -9, 4, 0);

  // Caster: turret, tundish, two curved strands, run-out table, torch
  const c = grp('caster'); cyl(c, 2.4, 3, 11, mat.steel, 33, 5.5, 0); box(c, 14, 1.2, 2, mat.orange, 33, 11.6, 0); box(c, 12, 0.8, 22, mat.steel, 43, 9.6, 0).visible = true;
  [[38, -10], [38, 10], [48, -10], [48, 10]].forEach(([a, b]) => box(c, 0.9, 9.4, 0.9, mat.steel, a, 4.7, b));
  const tun = box(c, 3, 1.6, 9, mat.dark, 40.5, 12, 0), bath = box(c, 2.4, 0.3, 8.2, hot(), 40.5, 12.8, 0, { cs: false });
  const strandMat = hot(), RX = 44, strands = [-3.2, 3.2].map(z => {
    box(c, 2.4, 1.6, 3.4, mat.orange, RX, 10.4, z);
    const pts = 24, s = new T.Shape(), R = 10; s.absarc(R, 0, R + 0.35, Math.PI, Math.PI * 1.5, false); s.absarc(R, 0, R - 0.35, Math.PI * 1.5, Math.PI, true);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: pts }); g.translate(0, 0, -0.5);
    const arc = add(c, g, strandMat, RX, 11.6, z), flat = box(c, 16, 0.7, 1, strandMat, RX + 18, 1.6, z); return { arc, flat, z };
  });
  const rolls = new T.InstancedMesh(new T.CylinderGeometry(0.35, 0.35, 11, 10), mat.steel, 34), o = new T.Object3D(); o.rotation.x = Math.PI / 2;
  for (let i = 0; i < 34; i++) { o.position.set(RX + 10 + i * 1.25, 0.9, 0); o.updateMatrix(); rolls.setMatrixAt(i, o.matrix); } rolls.receiveShadow = true; c.add(rolls);
  box(c, 1.2, 1, 12, mat.orange, 70, 5, 0); [-5.8, 5.8].forEach(z => box(c, 1, 5, 1, mat.orange, 70, 2.5, z)); const torch = [-3.2, 3.2].map(z => cyl(c, 0.2, 0.1, 2, hot(), 70, 3.6, z));
  const cut = [0, 1].map(k => [0, 1].map(() => { const m = hot(); return box(c, 8, 0.7, 1, m, 0, 1.6, k ? 3.2 : -3.2); }));

  // Slab yard and flat mill
  const s = grp('slab'), SN = 180, slabs = new T.InstancedMesh(new T.BoxGeometry(9, 0.62, 4.4), mat.slab, SN); slabs.castShadow = slabs.receiveShadow = true; s.add(slabs); o.rotation.set(0, 0, 0);
  for (let i = 0; i < SN; i++) { const L = Math.floor(i / 20), k = i % 20; o.position.set(96 + (k % 4) * 10.2, 0.6 + L * 0.72, -20 + Math.floor(k / 4) * 10 + (rnd() - 0.5) * 0.5); o.updateMatrix(); slabs.setMatrixAt(i, o.matrix); }
  [-28, 28].forEach(z => { [90, 132].forEach(x => box(s, 1.2, 16, 1.2, mat.orange, x, 8, z)); box(s, 44, 1.4, 1.4, mat.orange, 111, 16, z); }); const yc = new T.Group(); s.add(yc); box(yc, 2, 1.6, 56, mat.orange, 0, 17.4, 0); bar(yc, [0, 16.5, 0], [0, 11, 0], 0.2, mat.dark); box(yc, 6, 0.8, 2, mat.dark, 0, 10.6, 0);
  const w = grp('mill');
  const strip = box(w, 44, 0.22, 4, hot(), 183, 3.4, 0), coil = cyl(w, 2.4, 2.4, 4, hot(), 205, 5, 0, { rx: Math.PI / 2 });

  // See-through halls
  const shell = new T.Group(); sc.add(shell); const line = new T.LineBasicMaterial({ color: 0xb8b3b0 });
  const hall = (x, w, h, d) => { const g = new T.BufferGeometry(), sh = new T.Shape([[-d / 2, 0], [-d / 2, h], [0, h + 5], [d / 2, h], [d / 2, 0]].map(p => new T.Vector2(...p))), ex = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); ex.rotateY(Math.PI / 2); const k = new T.Mesh(ex, mat.glass); k.position.set(x, 0.3, 0); k.raycast = () => { }; shell.add(k); const pts = []; for (let i = 0; i <= w; i += w / Math.round(w / 12)) { const q = [[-d / 2, 0], [-d / 2, h], [0, h + 5], [d / 2, h], [d / 2, 0]]; for (let j = 0; j < 4; j++) pts.push(x + i, 0.3 + q[j][1], q[j][0], x + i, 0.3 + q[j + 1][1], q[j + 1][0]); } [[-d / 2, h], [0, h + 5], [d / 2, h]].forEach(p => pts.push(x, 0.3 + p[1], p[0], x + w, 0.3 + p[1], p[0])); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const ls = new T.LineSegments(g, line); ls.raycast = () => { }; shell.add(ls); };
  hall(-48, 108, 34, 76); hall(143, 66, 17, 48);

  // Ladles
  const det = PlantDetail(sc, G, mat, M, hot);
  const ladles = Array.from({ length: 10 }, () => { const g = new T.Group(); sc.add(g); g.userData.id = 'treat'; cyl(g, 2.7, 2.3, 5.4, mat.dark, 0, 2.7, 0); cyl(g, 2.78, 2.78, 0.5, mat.orange, 0, 4, 0); [-1, 1].forEach(q => { cyl(g, 0.45, 0.45, 1.2, mat.steel, 0, 4, q * 3.2, { rx: Math.PI / 2 }); }); cyl(g, 2.5, 2.5, 0.25, mat.steel, 0, 1.6, 0); g.top = cyl(g, 2.35, 2.35, 0.3, hot(), 0, 5.35, 0, { cs: false }); g.pos = new T.Vector3(-14, 0.3, 30); g.position.copy(g.pos); return g; });
  const hotCol = new T.Color(); const heat = (m, k) => { k = Math.max(0, Math.min(1, k)); hotCol.setHSL(0.02 + 0.06 * k, 1, 0.32 + 0.22 * k); m.emissive.copy(hotCol); m.emissiveIntensity = k * 1.5; };

  const anchor = { scrap: [-96, 27, 0], eaf: [-32, 34, 0], util: [10, 20, -60], treat: [2, 20, 0], caster: [48, 17, 0], slab: [111, 21, 0], mill: [176, 25, 0] };
  const views = { works: [[22, 8, 0], [8, 112, 142]], all: [[48, 0, -10], [40, 180, 190]], scrap: [[-92, 6, 0], [-125, 55, 95]], eaf: [[-32, 14, 0], [15, 48, 92]], util: [[-5, 10, -55], [30, 48, -160]], treat: [[2, 9, 0], [36, 34, 58]], caster: [[52, 6, 0], [74, 27, 56]], slab: [[111, 4, 0], [130, 48, 85]], mill: [[178, 5, 0], [200, 42, 82]] };
  let goal = null, shOn = true, frontOn = true; const slow = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function focus(id, now) { frontOn = !['eaf', 'treat', 'caster'].includes(id); det.hall(shOn, frontOn); const q = (id !== 'all' && views[id]) || (cam.aspect < 1.1 ? [[38, 0, 0], [-160, 158, 130]] : views.all), t = new T.Vector3(...q[0]), p = new T.Vector3(...q[1]); const k = Math.max(1, 1.55 / cam.aspect); p.sub(t).multiplyScalar(id === 'all' ? (cam.aspect < 1.1 ? 1.2 / cam.aspect : Math.max(0.95, 2.0 / cam.aspect)) : Math.sqrt(k)).add(t); if (now || slow) { cam.position.copy(p); ctl.target.copy(t); goal = null; } else goal = { t, p }; }
  ctl.addEventListener('start', () => goal = null);
  function size() { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; r.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  size(); focus('all', true); const ro = new ResizeObserver(size); ro.observe(el);
  function theme() { const dk = getComputedStyle(document.documentElement).colorScheme === 'dark' || (getComputedStyle(document.documentElement).colorScheme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches); mat.ground.color.copy(lin(dk ? 0x4a372d : 0xe4e2e0)); mat.pad.color.copy(lin(dk ? 0x604638 : 0xeeecea)); hemi.intensity = dk ? 0.5 : 0.62; sun.intensity = dk ? 0.6 : 0.72; mat.glass.opacity = dk ? 0.07 : 0.16; line.color.set(dk ? 0x7a5a48 : 0xb8b3b0); }
  theme(); const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);

  const api = { focus, shell: on => { shOn = on; shell.visible = on; det.hall(on, frontOn); }, parts: det.parts, onPick: null, dom: r.domElement };
  const ray = new T.Raycaster(); let dn = null;
  r.domElement.addEventListener('pointerdown', ev => dn = [ev.clientX, ev.clientY]);
  r.domElement.addEventListener('pointerup', ev => { if (!dn || Math.hypot(ev.clientX - dn[0], ev.clientY - dn[1]) > 5) return; const b = r.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObjects([...Object.values(G), ...ladles], true)[0]; if (!h) return; let k = h.object; while (k && !k.userData.id) k = k.parent; if (k && api.onPick) api.onPick(k.userData.id); });
  const P = new T.Vector3(); api.project = id => { P.set(...(Array.isArray(id) ? id : anchor[id])).project(cam); return [(P.x + 1) / 2 * el.clientWidth, (1 - P.y) / 2 * el.clientHeight, P.z < 1]; };

  // Result columns for the ranking study: height is the gain
  const cols = new T.Group(); sc.add(cols); api.columns = list => { while (cols.children.length) { const k = cols.children[0]; k.geometry.dispose(); cols.remove(k); } if (!list) return; const top = Math.max(1, ...list.map(b => b.y)); list.forEach(b => { const big = b.y > top * 0.02, h = big ? 4 + 46 * b.y / top : 1.2, k = add(cols, new T.BoxGeometry(7, h, 7), big ? colMat : mat.steel, b.at[0], h / 2 + 0.3, b.at[2]); k.raycast = () => { }; b.top = [b.at[0], h + 0.6, b.at[2]]; }); };
  const colMat = M(0xe85d1f, { emissive: 0xe85d1f, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 });
  let tt = 0;
  api.update = (S, dt, moving) => {
    tt += moving ? dt : 0; const flick = 0.85 + 0.15 * Math.sin(tt * 23) * Math.sin(tt * 7);
    const sf = S.scrap / Twin.C.SCRAP_CAP; heaps.forEach((h, i) => { const k = Math.max(0.05, Math.min(1.25, sf * 1.7 * [1, 1.12, 0.88][i])); h.scale.set(0.55 + 0.45 * Math.min(1, k), k, 0.55 + 0.45 * Math.min(1, k)); h.visible = S.scrap > 1; });
    crane.position.z = Math.sin(S.t / 9) * 32;
    F.forEach((f, i) => { const q = S.F[i], melt = q.st === 'melt', on = melt && q.p < 28 / 32; heat(f.rim.material, q.st === 'trip' || q.st === 'starved' ? 0.12 : on ? flick : 0.55); f.glow.intensity = on ? 1.8 * flick : 0.3; f.rods.forEach((k, j) => k.position.y = (on ? 16 : 20) + (on ? Math.sin(tt * 9 + j * 2) * 0.15 : 0)); const lev = 1 - (q.p * 3 % 1) * 0.6; f.fill.scale.y = lev; f.fill.position.y = 12.5 + 6 * lev; const a = melt ? Math.abs((q.p * 3 % 1) * 2 - 1) : 0; f.skip.position.set(-64 + 21 * (1 - a), 3.4 + 24.4 * (1 - a), f.skip.position.z); });
    const want = [], wq = {}, zs = [-19, 19]; const next = S.L.filter(l => l.st === 'wait').sort((a, b) => a.ready - b.ready)[0];
    ladles.forEach((g, i) => g.visible = i < S.L.length);
    S.L.forEach((l, i) => {
      const g = ladles[i]; let p; wq[l.st] = (wq[l.st] || 0) + 1; const n = wq[l.st] - 1;
      if (l.st === 'empty') p = [-22 + i * 7, 0.3, 33]; else if (l.st === 'toTreat') p = [-20, 0.3, zs[l.from || 0]]; else if (l.st === 'queue') p = [-9, 0.3, -30 + n * 7]; else if (l.st === 'treat') p = [2, 4.6, [-12, 12][l.bay]]; else if (l.st === 'cast') p = [39, 13.4, 0]; else if (l === next) p = [27, 12.4, 0]; else p = [17 + (i > 5 ? 7 : 0), 0.3, -22 + (i % 6) * 7.4];
      if (l.st === 'cast') p[0] = 38.5; want.push(p);
      const dx = p[0] - g.pos.x, dz = p[2] - g.pos.z, dy = p[1] - g.pos.y, d = Math.hypot(dx, dz), k = 1 - Math.exp(-dt * 2.6); if (moving) { g.pos.x += dx * k; g.pos.z += dz * k; g.pos.y += dy * k; }
      g.position.set(g.pos.x, g.pos.y + Math.min(13, d * 0.7), g.pos.z); const full = l.m > 1; g.top.visible = full; if (full) heat(g.top.material, (l.T - 1500) / 130);
    });
    det.update(S, dt, moving, ladles, want);
    lids.forEach((l, i) => { const on = S.L.some(q => q.st === 'treat' && q.bay === i); l.position.y += ((on ? -1.2 : 3) - l.position.y) * Math.min(1, dt * 3); });
    const run = S.rate > 0, wid = S.P.width / 1000 * 1.9; heat(bath.material, S.tun > 1 ? 0.95 : 0); bath.position.y = 11.6 + 1.25 * S.tun / Twin.C.TUNDISH; heat(strandMat, run ? 0.8 : 0.15); strands.forEach(q => { q.arc.scale.z = q.flat.scale.z = wid; }); torch.forEach(q => heat(q.material, run ? flick : 0));
    const off = S.castLen % 9.4; cut.forEach((a, z) => a.forEach((b, k) => { b.scale.z = wid; b.position.x = 74.6 + off + k * 9.4; b.visible = run || S.castLen > 0; heat(b.material, run ? 0.6 - 0.28 * k : 0.05); }));
    slabs.count = Math.round(Math.min(1, S.slabs / Twin.C.SLAB_CAP) * SN); yc.position.x = 111 + Math.sin(S.t / 7) * 17; const mill = S.millNow > 10; heat(strip.material, mill ? 0.55 : 0.02); heat(coil.material, mill ? 0.35 : 0.02); coil.scale.set(1, 1, 1).multiplyScalar(mill ? 0.6 + 0.4 * (S.t / 6 % 1) : 0.6); coil.scale.y = 1;
    if (goal) { const k = 1 - Math.exp(-dt * 3.5); cam.position.lerp(goal.p, k); ctl.target.lerp(goal.t, k); if (cam.position.distanceTo(goal.p) < 0.3) goal = null; }
    ctl.update(); r.render(sc, cam);
  };
  return api;
}
