// Abstract plant: one shape per station, stock as countable blocks. Same interface as Plant3D in scene.js.
// Colour rule: orange is hot steel, plus the plate under the station that sets the pace.
function SimplePlant(el) {
  const T = THREE, C = Twin.C, r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.outputEncoding = T.sRGBEncoding; el.prepend(r.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 10, 2000), ctl = new T.OrbitControls(cam, r.domElement); Object.assign(ctl, { enableDamping: true, maxPolarAngle: 1.45, minDistance: 80, maxDistance: 1100 });
  const hemi = new T.HemisphereLight(0xffffff, 0xd8d4d2, 0.72), sun = new T.DirectionalLight(0xffffff, 0.62); sun.position.set(-60, 120, 70); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 70, bottom: -70, near: 10, far: 300 }); sc.add(hemi, sun);
  const lin = c => new T.Color(c).convertSRGBToLinear(), M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.8 }, o));
  const mat = { white: M(0xffffff), plate: M(0xf4f3f2), lane: M(0xebebeb), scrap: M(0x8b7a70), slab: M(0x6b625d), ink: M(0x2f2a28), glass: M(0xffffff, { transparent: true, opacity: 0.28, depthWrite: false }) };
  const hot = () => M(0xf2601c, { emissive: 0xff5a14, emissiveIntensity: 0.6 }), heat = (m, k) => { m.color.copy(lin(0x6b625d)).lerp(lin(0xff7a22), Math.max(0, Math.min(1, k))); m.emissiveIntensity = 0.75 * Math.max(0, Math.min(1, k)); };
  const G = {}, grp = id => { const g = new T.Group(); g.userData.id = id; sc.add(g); return G[id] = g; };
  const add = (g, geo, m, x, y, z, o = {}) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); if (o.rx) k.rotation.x = o.rx; k.castShadow = o.cs !== false; k.receiveShadow = true; g.add(k); return k; };
  const slabGeo = (w, h, d, R) => { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + R, -b); s.lineTo(a - R, -b); s.absarc(a - R, -b + R, R, -Math.PI / 2, 0); s.lineTo(a, b - R); s.absarc(a - R, b - R, R, 0, Math.PI / 2); s.lineTo(-a + R, b); s.absarc(-a + R, b - R, R, Math.PI / 2, Math.PI); s.lineTo(-a, -b + R); s.absarc(-a + R, -b + R, R, Math.PI, Math.PI * 1.5); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); return g; };
  const rbox = (g, w, h, d, R, m, x, y, z, o) => add(g, slabGeo(w, h, d, R), m, x, y, z, o), cyl = (g, R, h, m, x, y, z, o) => add(g, new T.CylinderGeometry(R, R, h, 48), m, x, y, z, o);
  const floor = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ opacity: 0.12 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.raycast = () => { }; sc.add(floor);

  // Plates and the lane that joins them
  const X = { scrap: -72, eaf: -40, treat: -6, caster: 28, slab: 62, mill: 91 }, W = { scrap: 24, eaf: 26, treat: 28, caster: 30, slab: 26, mill: 22 }, plate = {};
  rbox(sc, 176, 0.5, 6, 3, mat.lane, 9, 0, 0, { cs: false });
  Object.keys(X).forEach(k => { const g = grp(k); plate[k] = rbox(g, W[k], 1.2, 40, 3, mat.plate.clone(), X[k], 0, 0); });
  const Y = 1.2;

  // Scrap: one cube is 2,500 t. Slab yard: one plate is 1,000 t.
  const o = new T.Object3D(), stock = (g, geo, m, n, at) => { const im = new T.InstancedMesh(geo, m, n); for (let i = 0; i < n; i++) { o.position.set(...at(i)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im; };
  const heap = stock(G.scrap, new T.BoxGeometry(4.6, 4.6, 4.6), mat.scrap, 60, i => [X.scrap - 5.2 + (i % 3) * 5.2, Y + 2.3 + Math.floor(i / 15) * 4.9, -10.4 + Math.floor(i % 15 / 3) * 5.2]);
  const yard = stock(G.slab, new T.BoxGeometry(9, 1.3, 7), mat.slab, 60, i => [X.slab + (i % 2 ? 5.4 : -5.4), Y + 0.65 + Math.floor(i / 8) * 1.6, -12.6 + Math.floor(i % 8 / 2) * 8.4]);

  // Furnaces: glass cylinders that fill as the heat melts
  const F = [-9.5, 9.5].map(z => { cyl(G.eaf, 7, 1.4, mat.white, X.eaf, Y + 0.7, z); const melt = cyl(G.eaf, 5.7, 1, hot(), X.eaf, 0, z), shell = cyl(G.eaf, 6.3, 12, mat.glass, X.eaf, Y + 7.4, z, { cs: false }), lid = cyl(G.eaf, 6.6, 1.2, mat.white, X.eaf, Y + 14, z), rods = [-1.8, 0, 1.8].map(d => cyl(G.eaf, 0.55, 9, mat.ink, X.eaf + d, Y + 17, z)); return { melt, lid, rods, z }; });
  // Treatment: two cups with lids
  const lids = [-9.5, 9.5].map(z => { const k = new T.Mesh(new T.CylinderGeometry(5.4, 5.4, 4, 48, 1, true), mat.white.clone()); k.material.side = T.DoubleSide; k.position.set(X.treat, Y + 2, z); k.castShadow = k.receiveShadow = true; G.treat.add(k); const l = add(G.treat, new T.SphereGeometry(4.6, 40, 16, 0, 6.2832, 0, Math.PI / 2), mat.white, X.treat, 0, z); l.scale.y = 0.6; return l; });
  // Caster: a tall block that turns liquid into two solid strands
  rbox(G.caster, 11, 17, 24, 2, mat.white, X.caster - 6, Y, 0); const tun = rbox(G.caster, 8, 1, 20, 1.5, hot(), X.caster - 6, Y + 16.7, 0, { cs: false });
  const strandM = hot(), arcs = [-6, 6].map(z => { const s = new T.Shape(), R = 9; s.absarc(R, R, R + 0.8, Math.PI, Math.PI * 1.5, false); s.absarc(R, R, R - 0.8, Math.PI * 1.5, Math.PI, true); const g = new T.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -2.5); return add(G.caster, g, strandM, X.caster - 0.4, Y + 1.2, z); });
  // Mill: two rolls, a strip and a coil
  [3, 9.4].forEach(h => cyl(G.mill, 2.7, 16, mat.white, X.mill - 4, Y + h, 0, { rx: Math.PI / 2 })); const strip = rbox(G.mill, 16, 0.5, 9, 0.4, hot(), X.mill - 1, Y + 5.95, 0), coil = cyl(G.mill, 3.6, 9, hot(), X.mill + 6, Y + 5.2, 0, { rx: Math.PI / 2 });

  // Things that move along the lane
  const lane = new T.Group(); sc.add(lane); const row = (n, geo, m) => Array.from({ length: n }, () => add(lane, geo, m, 0, 0, 0)); const bits = row(6, new T.BoxGeometry(2.4, 2.4, 2.4), mat.scrap), cuts = [-6, 6].map(() => [0, 1, 2].map(() => add(lane, new T.BoxGeometry(6, 1.4, 5), hot(), 0, 0, 0))), outs = row(2, new T.BoxGeometry(6, 1.3, 6), mat.slab);
  const ladles = Array.from({ length: 10 }, () => { const g = new T.Group(); g.userData.id = 'treat'; sc.add(g); add(g, new T.CylinderGeometry(3, 2.6, 4.6, 40), mat.ink, 0, 2.3, 0); g.top = add(g, new T.CylinderGeometry(2.55, 2.55, 0.4, 40), hot(), 0, 4.6, 0, { cs: false }); g.pos = null; return g; });
  const colM = hot(), cols = new T.Group(); sc.add(cols); const lever = { speed: [X.caster + 9, 27], restart: [X.caster - 7, 27], ttt: [X.eaf, 27], treat: [X.treat - 8, 27], ladles: [X.treat + 8, 27], move: [X.treat, -27] };

  const anchor = { scrap: [X.scrap, 25, 0], eaf: [X.eaf, 27, 0], treat: [X.treat, 15, 0], caster: [X.caster, 26, 0], slab: [X.slab, 13, 0], mill: [X.mill, 17, 0] };
  const parts = {
    scrap: [['Scrap stock', 'One cube is 2,500 t', [X.scrap, 12, 12]]],
    eaf: [['Furnace 1', 'Fills as the heat melts, then taps 150 t into a ladle', [X.eaf, 13, -5]], ['Furnace 2', 'Runs half a cycle behind, so ladles arrive evenly', [X.eaf, 13, 14]]],
    treat: [['Vacuum treatment', 'Lid down means a ladle is being treated', [X.treat, 7, 11]], ['Empty ladles', 'With none here, a finished furnace cannot tap', [X.treat, 5, 26]]],
    caster: [['Liquid in', 'One ladle pours at a time, the next one waits', [X.caster - 6, 20, 3]], ['Slabs out', 'Two strands, cut to length as they leave', [X.caster + 11, 4, 8]]],
    slab: [['Slab stock', 'One plate is 1,000 t', [X.slab + 5, 6, 12]]],
    mill: [['Rolling', 'Turns slabs into strip, shown here only as demand', [X.mill - 4, 13, 4]]]
  };
  const at = { rank: [10, 34, 0], speed: [X.caster + 11, 4, 6], treat: [X.treat, 7, 11], ladles: [X.treat, 6, 26], stop: [X.caster - 6, 20, 0], restart: [X.caster - 2, 18, 11], pace: [X.eaf, 22, 9], stock: [X.slab, 6, 10] };

  const slow = matchMedia('(prefers-reduced-motion:reduce)').matches; let goal = null;
  function focus(id, now) { const all = !X[id], t = new T.Vector3(all ? 9 : X[id], all ? 8 : 6, all ? 2 : 3), a = cam.aspect, tall = all && a < 1.1, d = all ? (tall ? 415 / Math.max(a, 0.6) : Math.max(330, 575 / a)) : 170 * Math.max(1, 1.2 / a), dir = new T.Vector3(...(tall ? [-0.75, 0.75, 0.62] : [-0.2, 0.66, 0.9])).normalize(), p = t.clone().addScaledVector(dir, d); if (now || slow) { cam.position.copy(p); ctl.target.copy(t); goal = null; } else goal = { t, p }; }
  ctl.addEventListener('start', () => goal = null);
  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } size(); focus('all', true); const ro = new ResizeObserver(size); ro.observe(el);
  let dk; function theme() { const s = getComputedStyle(document.documentElement).colorScheme; dk = s === 'dark' || (s !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches); hemi.intensity = dk ? 0.5 : 0.72; sun.intensity = dk ? 0.5 : 0.62; mat.lane.color.copy(lin(dk ? 0x46352b : 0xebebeb)); mat.white.color.copy(lin(dk ? 0xd9cdc5 : 0xffffff)); mat.ink.color.copy(lin(dk ? 0x0e0b0a : 0x2f2a28)); mat.glass.opacity = dk ? 0.14 : 0.28; Object.values(plate).forEach(p => p.material.color.copy(lin(dk ? 0x604638 : 0xf4f3f2))); } theme();
  const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);

  const api = { focus, parts, at, dom: r.domElement, onPick: null, shell() { }, has: id => !!X[id] }, ray = new T.Raycaster(), P = new T.Vector3(); let dn = null;
  r.domElement.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]);
  r.domElement.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const b = r.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObjects([...Object.values(G), ...ladles], true)[0]; let k = h && h.object; while (k && !k.userData.id) k = k.parent; if (k && api.onPick) api.onPick(k.userData.id); });
  api.project = id => { const a = Array.isArray(id) ? id : anchor[id]; if (!a) return [0, 0, false]; P.set(...a).project(cam); return [(P.x + 1) / 2 * el.clientWidth, (1 - P.y) / 2 * el.clientHeight, P.z < 1]; };
  api.columns = list => { while (cols.children.length) { const k = cols.children[0]; k.geometry.dispose(); cols.remove(k); } if (!list) return; const top = Math.max(1, ...list.map(b => b.y)); list.forEach(b => { const [x, z] = lever[b.id], big = b.y > top * 0.02, h = big ? 2 + 28 * b.y / top : 0.8, k = rbox(cols, 6, h, 6, 1.2, big ? colM : mat.lane, x, 0, z); k.raycast = () => { }; b.top = [x, h + 0.4, z]; }); };

  let tt = 0; const col = new T.Color();
  api.update = (S, dt, moving) => {
    if (moving) tt += dt; const bn = Twin.bottleneck(S), limit = bn.startsWith('Caster') ? ['caster'] : bn.startsWith('Furnaces') ? ['eaf'] : ['caster', 'eaf'];
    Object.keys(plate).forEach(k => plate[k].material.color.lerp(col.copy(lin(limit.includes(k) ? 0xf0703a : dk ? 0x5a4438 : 0xf4f3f2)), Math.min(1, dt * 4)));
    heap.count = Math.min(60, Math.ceil(S.scrap / 2500)); yard.count = Math.min(60, Math.ceil(S.slabs / 1000));
    F.forEach((f, i) => { const q = S.F[i], h = 0.6 + 10.8 * Math.min(1, q.p), on = q.st === 'melt'; f.melt.scale.y = h; f.melt.position.y = Y + 1.4 + h / 2; heat(f.melt.material, q.st === 'trip' || q.st === 'starved' ? 0.1 : q.st === 'hold' ? 0.65 + 0.3 * Math.sin(tt * 5) : 0.95); f.rods.forEach(k => k.position.y += ((on && q.p < 28 / 32 ? Y + 14.5 : Y + 19) - k.position.y) * Math.min(1, dt * 3)); });
    const feeding = S.F.some(f => f.st === 'melt'); bits.forEach((b, i) => { const k = (S.t / 14 + i / 6) % 1; b.visible = feeding; b.position.set(X.scrap + 13 + k * 12, 1.8, (i % 2 ? 1 : -1) * (0.4 + 8 * k * k)); b.scale.setScalar(Math.min(1, 5 * k, 5 * (1 - k)) || 0.01); });
    const nth = {}, next = S.L.filter(l => l.st === 'wait').sort((a, b) => a.ready - b.ready)[0];
    ladles.forEach((g, i) => { const l = S.L[i]; g.visible = !!l; if (!l) return; const n = nth[l.st] = (nth[l.st] || 0) + 1; let p;
      if (l.st === 'empty') p = [X.treat - 14 + (n - 1) * 7, 0, 25]; else if (l.st === 'toTreat') p = [X.eaf + 16.5, 0.5, l.from ? 9.5 : -9.5]; else if (l.st === 'queue') p = [X.treat - 11, Y, -14 + n * 7]; else if (l.st === 'treat') p = [X.treat, Y + 0.6, l.bay ? 9.5 : -9.5]; else if (l.st === 'cast') p = [X.caster - 6, Y + 17.8, 0]; else if (l === next) p = [X.caster - 6, Y + 17.8, 7.5]; else p = [X.treat + 10.5, Y, -14 + n * 6.5];
      if (!g.pos) g.pos = new T.Vector3(...p); const dx = p[0] - g.pos.x, dy = p[1] - g.pos.y, dz = p[2] - g.pos.z, k = moving ? 1 - Math.exp(-dt * 3) : 0; g.pos.x += dx * k; g.pos.y += dy * k; g.pos.z += dz * k; g.position.set(g.pos.x, g.pos.y + Math.min(9, Math.hypot(dx, dz) * 0.5), g.pos.z); g.top.visible = l.m > 1; heat(g.top.material, (l.T - 1500) / 110); });
    lids.forEach((l, i) => { const on = S.L.some(q => q.st === 'treat' && q.bay === i), y = on ? Y + 6 : Y + 12; l.position.y = l.position.y ? l.position.y + (y - l.position.y) * Math.min(1, dt * 3) : y; });
    const run = S.rate > 0, wid = S.P.width / 1500; heat(strandM, run ? 0.95 : 0.1); heat(tun.material, S.tun > 1 ? 1 : 0); arcs.forEach(a => a.scale.z = wid);
    cuts.forEach((a, z) => a.forEach((b, i) => { const k = (S.castLen / 7.2 + i) % 3; b.position.set(X.caster + 11.4 + k * 7.2, Y + 1.4, z ? 6 : -6); b.scale.z = wid; b.scale.x = Math.min(1, Math.max(0.01, (3 - k) * 2)); b.visible = run; heat(b.material, 0.9 - 0.22 * k); }));
    const mill = S.millNow > 10; outs.forEach((b, i) => { const k = (S.t / 16 + i / 2) % 1; b.visible = mill; b.position.set(X.slab + 12 + k * 7, 1.9, 0); b.scale.setScalar(Math.min(1, 5 * k, 5 * (1 - k)) || 0.01); }); heat(strip.material, mill ? 0.7 : 0); heat(coil.material, mill ? 0.4 : 0); coil.scale.x = coil.scale.z = mill ? 0.55 + 0.45 * (S.t / 8 % 1) : 0.55;
    if (goal) { const k = 1 - Math.exp(-dt * 3.5); cam.position.lerp(goal.p, k); ctl.target.lerp(goal.t, k); if (cam.position.distanceTo(goal.p) < 0.4) goal = null; }
    ctl.update(); r.render(sc, cam);
  };
  return api;
}
