// Finer equipment, yard surroundings and moving extras. Static pieces are merged per material, so they add few draw calls.
function PlantDetail(sc, G, mat, M, hot, heat) {
  const T = THREE, acc = new Map(), E = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), V = (x, y, z) => new T.Vector3(x, y, z);
  const win = M(0x55656e, { roughness: 0.25, metalness: 0.3 }), road = M(0x8d7f78), paint = M(0xfffaf6), water = M(0x8fb3bd, { roughness: 0.2 }), glowWin = M(0xffd9a8, { emissive: 0xffa850, emissiveIntensity: 0.35 });
  const put = (g, geo, m, x = 0, y = 0, z = 0, q) => { E.compose(V(x, y, z), q || Q.identity(), V(1, 1, 1)); const n = geo.index ? geo.toNonIndexed() : geo; n.applyMatrix4(E); const k = g.uuid + m.uuid; if (!acc.has(k)) acc.set(k, { g, m, p: [], n: [] }); const a = acc.get(k); for (const v of n.attributes.position.array) a.p.push(v); for (const v of n.attributes.normal.array) a.n.push(v); };
  const box = (g, w, h, d, m, x, y, z) => put(g, new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (g, a, b, h, m, x, y, z, ax, s = 16) => put(g, new T.CylinderGeometry(a, b, h, s), m, x, y, z, ax === 'x' ? new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2) : ax === 'z' ? new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2) : null);
  const bar = (g, a, b, w, m, s = 6) => { const p = V(...a), v = V(...b).sub(p), L = v.length(); put(g, new T.CylinderGeometry(w, w, L, s), m, p.x + v.x / 2, p.y + v.y / 2, p.z + v.z / 2, new T.Quaternion().setFromUnitVectors(UP, v.normalize())); };
  const hose = (g, a, b, c, w, m) => put(g, new T.TubeGeometry(new T.QuadraticBezierCurve3(V(...a), V(...b), V(...c)), 14, w, 6), m);
  const rail = (g, pts, y) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 2.5)); for (let k = 0; k <= n; k++) bar(g, [a + (c - a) * k / n, y, b + (d - b) * k / n], [a + (c - a) * k / n, y + 1.2, b + (d - b) * k / n], 0.06, mat.orange, 4); [0.6, 1.2].forEach(h => bar(g, [a, y + h, b], [c, y + h, d], 0.06, mat.orange, 4)); } };
  const stair = (g, a, b, w) => { const n = Math.round((b[1] - a[1]) / 0.45); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; box(g, a[2] === b[2] ? 0.6 : w, 0.12, a[2] === b[2] ? w : 0.6, mat.steel, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); } const o = a[2] === b[2] ? [0, w / 2] : [w / 2, 0]; [-1, 1].forEach(s => { const p = [a[0] + s * o[0], a[1], a[2] + s * o[1]], q = [b[0] + s * o[0], b[1], b[2] + s * o[1]]; bar(g, p, q, 0.12, mat.steel); bar(g, [p[0], p[1] + 1.1, p[2]], [q[0], q[1] + 1.1, q[2]], 0.06, mat.orange, 4); }); };
  const track = (g, x0, x1, z) => { [-1.5, 1.5].forEach(d => box(g, Math.abs(x1 - x0), 0.18, 0.18, mat.dark, (x0 + x1) / 2, 0.42, z + d)); for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1.6) box(g, 0.4, 0.1, 4, mat.steel, x, 0.32, z); };
  const man = (g, x, y, z) => { cyl(g, 0.24, 0.2, 0.9, mat.dark, x, y + 0.45, z, 0, 8); cyl(g, 0.3, 0.28, 0.75, mat.orange, x, y + 1.25, z, 0, 8); put(g, new T.SphereGeometry(0.22, 8, 6), mat.light, x, y + 1.82, z); };
  const site = new T.Group(); sc.add(site);

  // Site: roads, fence, masts, office, cooling water
  box(site, 378, 0.12, 12, road, 47, 0.06, 63); box(site, 12, 0.13, 110, road, -127, 0.06, 6);
  for (let x = -112; x < 232; x += 7) box(site, 3, 0.05, 0.3, paint, x, 0.15, 63); for (let z = -44; z < 54; z += 7) box(site, 0.3, 0.05, 3, paint, -127, 0.15, z);
  for (let x = -140; x <= 234; x += 8.5) [-73, 73].forEach(z => bar(site, [x, 0, z], [x, 2.6, z], 0.09, mat.steel, 4)); [1.2, 2.5].forEach(h => [-73, 73].forEach(z => bar(site, [-140, h, z], [234, h, z], 0.05, mat.steel, 4)));
  for (const x of [-105, -60, 90, 137, 184, 226]) { bar(site, [x, 0, 54], [x, 17, 54], 0.2, mat.steel); box(site, 4, 0.4, 1, mat.light, x, 17, 54); }
  box(site, 26, 10, 9, mat.light, 78, 5, 47); [2.4, 5.4, 8.4].forEach(h => { box(site, 24, 1.3, 9.2, win, 78, h, 47); }); box(site, 27, 0.4, 10, mat.orange, 78, 10.2, 47);
  for (let i = 0; i < 6; i++) { box(site, 1.9, 0.8, 4, [mat.light, mat.dark, mat.steel][i % 3], 96 + i * 3, 0.65, 50); box(site, 1.7, 0.7, 2.2, win, 96 + i * 3, 1.35, 50); }
  const u = G.util; [66, 76, 86].forEach(x => { box(u, 8, 7, 8, mat.light, x, 3.6, -58); for (let h = 1; h < 5; h++) box(u, 8.2, 0.25, 8.2, mat.steel, x, h, -58); cyl(u, 3, 3.4, 2, mat.steel, x, 8, -58, 0, 24); });
  cyl(u, 8, 8, 2.4, mat.light, 104, 1.2, -57, 0, 32); cyl(u, 7.5, 7.5, 0.2, water, 104, 2.45, -57, 0, 32); bar(u, [96, 3, -57], [112, 3, -57], 0.25, mat.orange); cyl(u, 4.5, 4.5, 6, mat.light, 119, 3, -58, 0, 28);
  for (let i = 0; i < 8; i++) { bar(u, [-49 + i * 3.1, 0, -53.6], [-49 + i * 3.1, 13, -53.6], 0.16, mat.steel); } [4, 7.5, 11].forEach(h => box(u, 26, 0.25, 0.4, mat.steel, -38, h, -53.8)); cyl(u, 2.4, 2.4, 3, mat.orange, -24, 3, -60, 'x', 24); bar(u, [-26, 5, -61], [-18, 9, -62], 0.9, mat.light, 12); [10, 20, 30].forEach(h => cyl(u, 2.35 - h * 0.012, 2.4 - h * 0.012, 0.3, mat.steel, -18, h, -62, 0, 24));
  [-2, 30].forEach(x => { [-2, 2].forEach(d => bar(u, [x + d, 0, -68], [x, 20, -68], 0.18, mat.steel)); [14, 17].forEach(h => box(u, 0.3, 0.3, 9, mat.steel, x, h, -68)); }); [-71.5, -68, -64.5].forEach(z => hose(u, [-2, 17, z], [14, 13, z], [30, 17, z], 0.07, mat.dark));
  for (let x = -20; x <= 60; x += 8) { bar(u, [x, 0, -44], [x, 6, -44], 0.18, mat.steel); } [-44.7, -44, -43.3].forEach((z, i) => bar(u, [-22, 6.2, z], [62, 6.2, z], 0.3, [mat.light, mat.orange, mat.steel][i], 8));

  // Scrap yard
  const s = G.scrap; [-47, 47].forEach(z => box(s, 44, 1, 1, mat.orange, -93, 21.3, z)); [-114, -72].forEach(x => [-47, 47].forEach(z => { bar(s, [x, 14, z], [x, 21.5, z - Math.sign(z) * 8], 0.35, mat.orange); }));
  [-19, 19].forEach(z => { box(s, 9, 0.5, 9, mat.dark, -66, 0.4, z); rail(s, [[-61, z + 5], [-70.5, z + 5]], 0.4); rail(s, [[-61, z - 5], [-70.5, z - 5]], 0.4); }); box(s, 7, 4, 5, mat.light, -66, 7, 0); box(s, 7.2, 1.6, 5.2, win, -66, 7.6, 0); [-3, 3].forEach(d => bar(s, [-66 + d, 0, 0], [-66 + d, 5, 0], 0.3, mat.steel));
  [[-118, 0, 20], [-118, 0, -26], [-68, 0.4, 9]].forEach(p => man(s, ...p));

  // Furnaces
  const e = G.eaf; [-19, 19].forEach((z, i) => {
    const x = -30, d = i ? 1 : -1;
    for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; bar(e, [x + Math.cos(a) * 4.2, 7.8, z + Math.sin(a) * 4.2], [x + Math.cos(a) * 5, 11, z + Math.sin(a) * 5], 0.2, mat.steel); bar(e, [x + Math.cos(a) * 4.9, 12.5, z + Math.sin(a) * 4.9], [x + Math.cos(a) * 3, 13.95, z + Math.sin(a) * 3], 0.12, mat.steel, 5); }
    [0, 1, 2].forEach(k => { const ex = x + Math.cos(k * 2.09) * 1.2, ez = z + Math.sin(k * 2.09) * 1.2; bar(e, [-22.8, 18.6 + k * 0.7, z + (k - 1) * 1.1], [ex, 18.6 + k * 0.7, ez], 0.32, mat.orange, 8); cyl(e, 0.75, 0.75, 0.9, mat.steel, ex, 18.6 + k * 0.7, ez); hose(e, [-22.6, 18.6 + k * 0.7, z + (k - 1) * 1.1], [-20, 8, z - d * 5], [-26 + k * 1.2, 9.6, d * 4.8], 0.2, mat.dark); });
    [-3.2, 3.2].forEach(q => { put(e, new T.TorusGeometry(5, 0.4, 6, 20, Math.PI), mat.orange, x, 12.4, z + q, new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI)); });
    [0.7, 2.2, 4.1].forEach(a => bar(e, [x + Math.cos(a) * 8, 13.4, z + Math.sin(a) * 8], [x + Math.cos(a) * 4.6, 11.2, z + Math.sin(a) * 4.6], 0.22, mat.light, 8));
    bar(e, [x + 4, 9.4, z], [x + 8, 7.9, z], 0.8, mat.dark, 10); cyl(e, 2, 1.3, 2.8, mat.dark, -33, 1.8, z + d * 6); cyl(e, 2.15, 2.15, 0.35, mat.steel, -33, 3.2, z + d * 6); bar(e, [x - 1, 9.6, z + d * 4.4], [-32.4, 7.2, z + d * 6.6], 0.6, mat.steel, 8);
    rail(e, [[-39, z - 10], [-19, z - 10], [-19, z + 10], [-39, z + 10]], 7.5); stair(e, [-13, 0.3, z + d * 11], [-20, 7.5, z + d * 11], 1.8);
    for (let h = 2; h < 21; h += 6) [-4, 4].forEach(q => { bar(e, [-41, h, z + q], [-35, h + 6, z + q], 0.16, mat.orange); bar(e, [-35, h, z + q], [-41, h + 6, z + q], 0.16, mat.orange); box(e, 6, 0.4, 0.4, mat.orange, -38, h, z + q); });
    [16, 20, 24].forEach(h => { box(e, 6.3, 0.35, 8.3, mat.steel, -38, h, z); }); for (let k = -3; k <= 3; k++) bar(e, [-41.8, 12.4, z + k], [-35.6, 11.9, z + k], 0.18, mat.dark);
    for (let h = 4; h < 28; h += 3) { const t = (h - 1) / 29; bar(e, [-66 + 25 * t, h, z - 2.6], [-66 + 25 * t, h, z + 2.6], 0.14, mat.steel); } [[-58, 10], [-50, 19]].forEach(([a, h]) => [-2.6, 2.6].forEach(q => bar(e, [a, 0, z + q], [a, h, z + q], 0.3, mat.steel)));
    track(e, -23, 8, z); man(e, -21, 7.5, z + d * 7); man(e, -24, 7.5, z - d * 7.5);
  });
  box(e, 9, 9, 11, mat.light, -28, 4.8, 0); [-1, 1].forEach(q => [0, 1, 2].forEach(k => cyl(e, 0.35, 0.5, 1.6, mat.orange, -26 + k * 1.2, 9.9, q * 4.6))); box(e, 0.2, 3, 5, mat.steel, -23.4, 3, 0); box(e, 7, 3.6, 7, mat.light, -28, 11.4, 0); box(e, 7.2, 1.5, 7.2, glowWin, -28, 11.8, 0);

  // Ladle treatment
  const v = G.treat; [-12, 12].forEach((z, i) => { const d = i ? 1 : -1; bar(v, [6, 3.4, z], [9, 3.4, z], 0.8, mat.light, 12); cyl(v, 1.3, 1.3, 6, mat.light, 10, 1.9, z, 'z'); cyl(v, 0.9, 0.9, 5, mat.steel, 12.6, 1.4, z, 'z'); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; bar(v, [2 + Math.cos(a) * 4.45, 0.3, z + Math.sin(a) * 4.45], [2 + Math.cos(a) * 4.45, 5, z + Math.sin(a) * 4.45], 0.15, mat.dark, 5); } hose(v, [-6, 15, d * 1.5], [-2, 17, z * 0.6], [2, 17.4, z], 0.35, mat.steel); rail(v, [[-3.5, z + d * 6], [6, z + d * 6]], 0.3); });
  for (let k = 0; k < 4; k++) { const z = -4.5 + k * 3; box(v, 3, 3, 2.6, mat.orange, -9, 14, z); put(v, new T.ConeGeometry(1.7, 2.4, 4), mat.steel, -9, 11.3, z, new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI)); } box(v, 0.6, 0.6, 13, mat.steel, -9, 9.2, 0); [-6, 6].forEach(z => [-11, -7].forEach(x => bar(v, [x, 0, z], [x, 13, z], 0.25, mat.orange))); box(v, 7.2, 1.6, 7.2, win, -9, 5.4, 0); man(v, 7, 0.3, 4); man(v, -3, 0.3, -4);

  // Caster: roller segments, mould oscillators, pulpit, spare tundish, straighteners
  const c = G.caster, cx = 54, cy = 11.6;
  [-3.2, 3.2].forEach(z => { for (let k = 1; k < 13; k++) { const a = Math.PI + k / 13 * Math.PI / 2;[9.35, 10.65].forEach(R => cyl(c, 0.24, 0.24, 4, mat.steel, cx + Math.cos(a) * R, cy + Math.sin(a) * R, z, 'z', 8)); if (k % 3 === 1) [-2.2, 2.2].forEach(q => bar(c, [cx + Math.cos(a) * 8.9, cy + Math.sin(a) * 8.9, z + q], [cx + Math.cos(a) * 11.1, cy + Math.sin(a) * 11.1, z + q], 0.3, mat.orange)); }
    [-2, 2].forEach(q => put(c, new T.TorusGeometry(11, 0.18, 5, 20, Math.PI / 2), mat.steel, cx, cy, z + q, new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI))); [-1.5, 1.5].forEach(q => { box(c, 3.2, 0.5, 0.5, mat.steel, 44, 11.4, z + q); cyl(c, 0.25, 0.25, 2, mat.light, 46, 10.9, z + q); }); cyl(c, 0.22, 0.22, 1.6, mat.light, 42, 11.2, z); });
  [56.5, 60, 63.5].forEach(x => { [-6, 0, 6].forEach(z => box(c, 0.9, 4, 0.7, mat.orange, x, 2.2, z)); box(c, 1.1, 0.8, 13, mat.orange, x, 4.4, 0); [-3.2, 3.2].forEach(z => { cyl(c, 0.45, 0.45, 4.4, mat.steel, x, 2.5, z, 'z', 12); cyl(c, 0.3, 0.3, 1.2, mat.light, x, 3.5, z); }); });
  rail(c, [[37, -11], [49, -11], [49, 11], [37, 11]], 10); stair(c, [59, 0.3, -12.5], [49, 10, -12.5], 1.8); box(c, 5, 3.4, 4, mat.light, 46, 11.8, -8); box(c, 5.2, 1.5, 4.2, glowWin, 46, 12.3, -8); box(c, 5, 1.5, 2.6, mat.dark, 46, 11, 8.6); box(c, 5.4, 0.35, 3, mat.steel, 46, 11.8, 8.6); [-5.4, 5.4].forEach(z => box(c, 3.4, 0.5, 0.6, mat.orange, 40.5, 10.8, z));
  [27, 38.5].forEach(x => [-2.6, 2.6].forEach(z => { box(c, 6, 0.7, 0.6, mat.orange, x, 12.2, z); })); for (let x = 73; x < 92; x += 3.4) [-6.4, 6.4].forEach(z => box(c, 0.5, 1.4, 0.5, mat.steel, x, 0.8, z)); box(c, 2.4, 3.6, 3, mat.light, 79, 2, 8.6); box(c, 2.5, 1.2, 2, win, 79, 2.8, 8.6); [[42.5, 10, 6], [38, 10, 8], [66, 0.3, 9]].forEach(p => man(c, ...p));

  // Slab yard
  const y = G.slab; [90, 132].forEach(x => [-28, 28].forEach(z => bar(y, [x, 10, z], [x + (x < 100 ? 6 : -6), 15.6, z], 0.3, mat.orange))); for (let k = 0; k < 5; k++) [92.6, 99.4].forEach(x => box(y, 0.6, 0.35, 44, mat.light, x + k * 10.2 * (k < 4), 0.35, 0)); rail(y, [[88, 33], [134, 33]], 0.2); man(y, 116, 0.2, 30); man(y, 101, 0.2, 28);
  track(y, 132, 146, 0);

  // Flat mill: reheating furnace, stands, cooling, coiler, coil store
  const w = G.mill; box(w, 14, 6, 13, mat.light, 153, 3.6, 0); [-4, 0, 4].forEach(z => cyl(w, 0.6, 0.8, 5, mat.steel, 153, 8.6, z)); for (let x = 147.5; x < 160; x += 2.8) [-6.6, 6.6].forEach(z => box(w, 0.4, 6, 0.3, mat.orange, x, 3.6, z)); cyl(w, 0.9, 1.1, 20, mat.light, 150, 12, -9);
  for (let x = 161; x < 208; x += 1.5) cyl(w, 0.32, 0.32, 6, mat.steel, x, 2.9, 0, 'z', 8); [-3.4, 3.4].forEach(z => box(w, 48, 0.5, 0.4, mat.steel, 184.5, 2.4, z));
  [166, 172, 178, 184].forEach(x => { [-4.4, 4.4].forEach(z => { box(w, 2.6, 11, 1.5, mat.light, x, 5.8, z); cyl(w, 0.5, 0.5, 2, mat.orange, x, 12.6, z); }); box(w, 2.6, 1.4, 10.4, mat.light, x, 11.6, 0); [1.5, 5.4].forEach((h, i) => cyl(w, 1.2, 1.2, 7.2, mat.steel, x, h + (i ? 1.8 : 0), 0, 'z', 20)); [2.75, 4.0].forEach(h => cyl(w, 0.55, 0.55, 7.6, mat.dark, x, h + 0.02, 0, 'z', 14)); bar(w, [x, 3.4, -5], [x, 3.4, -11], 0.35, mat.orange, 8); box(w, 3, 3, 3.4, mat.steel, x, 1.9, -12.5); });
  [189, 191.5, 194, 196.5].forEach(x => { cyl(w, 0.35, 0.35, 6, mat.light, x, 6.4, 0, 'z', 10); bar(w, [x, 0.3, 4], [x, 6.4, 4], 0.2, mat.steel); }); [-3.6, 3.6].forEach(z => box(w, 4, 4.5, 1, mat.orange, 205, 2.5, z));
  for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { cyl(w, 2.1, 2.1, 3.6, mat.slab, 172 + k * 5, 2.4, r ? 14 : -18, 'z', 24); cyl(w, 0.75, 0.75, 3.7, mat.dark, 172 + k * 5, 2.4, r ? 14 : -18, 'z', 14); } man(w, 169, 0.3, 9); man(w, 200, 0.3, 8);

  // Hall crane runways
  const hall = new T.Group(), front = new T.Group(); sc.add(hall, front); [[hall, -36], [front, 36]].forEach(([g, z]) => { box(g, 106, 1.1, 0.9, mat.orange, 6, 29.6, z); for (let x = -46; x <= 58; x += 13) box(g, 0.7, 29, 0.7, mat.steel, x, 14.8, z); });

  acc.forEach(a => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(a.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(a.n, 3)); const k = new T.Mesh(geo, a.m); k.castShadow = k.receiveShadow = true; a.g.add(k); });
  const dyn = (g, w, h, d, m, x, y, z) => { const k = new T.Mesh(new T.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k; };

  // Ladle crane: bridge, trolley, ropes and hook beam that follow whichever ladle is being moved
  const br = new T.Group(); sc.add(br);[-1.3, 1.3].forEach(d => dyn(br, 0.9, 1.6, 72, mat.orange, d, 30.9, 0)); const tr = new T.Group(); br.add(tr); dyn(tr, 4.4, 1.6, 4.4, mat.dark, 0, 32.3, 0); const beam = dyn(tr, 1, 0.9, 7, mat.orange, 0, 20, 0), hooks = [-3, 3].map(z => dyn(tr, 0.4, 3, 0.4, mat.dark, 0, 18, z)), ropes = [-2.4, 2.4].map(z => dyn(tr, 0.14, 1, 0.14, mat.dark, 0, 25, z));
  // Scrap trucks
  const path = [[236, 60], [-129, 60], [-129, -40], [-125, -44], [-124, 66], [236, 66]].map(p => V(p[0], 0.15, p[1])), seg = []; let len = 0; for (let i = 1; i < path.length; i++) { const L = path[i].distanceTo(path[i - 1]); seg.push([len, L, path[i - 1], path[i]]); len += L; }
  const trucks = Array.from({ length: 6 }, (_, i) => { const g = new T.Group(); sc.add(g); dyn(g, 2.4, 2.6, 2.3, mat.orange, 4.6, 1.8, 0); dyn(g, 0.1, 1, 2, win, 5.82, 2.3, 0); dyn(g, 8, 2, 2.6, mat.steel, -0.8, 2, 0); const load = new T.Mesh(new T.IcosahedronGeometry(1.4, 1), mat.scrap); load.scale.set(2.5, 0.9, 0.85); load.position.set(-0.8, 3, 0); load.castShadow = true; g.add(load); [-3.8, -2.4, 1.8, 4.6].forEach(x => { const k = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 2.7, 12), mat.dark); k.rotation.x = Math.PI / 2; k.position.set(x, 0.55, 0); g.add(k); }); return { g, load, d: i * len / 6, on: true }; });
  // Vapour and sparks
  const tex = (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), f = q.createRadialGradient(32, 32, 2, 32, 32, 31); f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(k); })();
  const cloud = (src, per, size, col, op) => src.map(o => { const geo = new T.BufferGeometry(), p = new Float32Array(per * 3); geo.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.PointsMaterial({ map: tex, color: col, size, transparent: true, opacity: op, depthWrite: false }), k = new T.Points(geo, m); k.frustumCulled = false; k.raycast = () => { }; sc.add(k); return { k, p, o, l: Array.from({ length: per }, (_, i) => ({ a: i / per, r: Math.random() * 6.28, s: Math.random() })) }; });
  const steam = cloud([[-18, 44, -62, 26, 5, 14], [66, 9, -58, 11, 3, 4], [76, 9, -58, 11, 3, 4], [86, 9, -58, 11, 3, 4], [50, 3, 0, 8, 5, 2], [192, 4, 0, 6, 5, 1]], 22, 8, 0xffffff, 0.3);
  const sparks = cloud([[-30, 14, -19, 3.5, 5, 0], [-30, 14, 19, 3.5, 5, 0], [70, 2.4, -3.2, 1.2, 3, 0], [70, 2.4, 3.2, 1.2, 3, 0]], 26, 1, 0xff8a2a, 0.95);
  const mv = (a, on, dt, sp, fall) => a.forEach((c, i) => { c.k.visible = on(i); if (!c.k.visible) return; const [x, y, z, h, w, drift] = c.o; c.l.forEach((q, j) => { q.a += dt * sp * (0.6 + q.s); if (q.a > 1) { q.a %= 1; q.r = Math.random() * 6.28; } const t = q.a, R = w * t * (0.4 + q.s * 0.6); c.p[j * 3] = x + Math.cos(q.r) * R + drift * t * t; c.p[j * 3 + 1] = y + (fall ? h * 4 * t * (0.7 - t) * (0.5 + q.s) : h * t); c.p[j * 3 + 2] = z + Math.sin(q.r) * R; }); c.k.geometry.attributes.position.needsUpdate = true; });

  // Named parts: [name, what it does, anchor]
  const parts = {
    scrap: [['Gantry crane', 'Grabs scrap and loads the skips', [-93, 23, 0]], ['Sorted heaps', 'Keep grades apart so each heat can be blended', [-96, 9, 30]], ['Loading station', 'Fills the skip at the foot of each furnace ramp', [-66, 2, 19]], ['Scrap trucks', 'Bring the day’s arrivals; they stop when arrivals stop', [-127, 3, 40]]],
    eaf: [['Scrap shaft', 'Off-gas rises through the charge and preheats it', [-38, 24, 19]], ['Skip hoist', 'Lifts each batch to the top of the shaft', [-52, 18, 19]], ['Electrodes', 'Three arms carry graphite rods and strike the arc', [-28, 20, 19]], ['Furnace vessel', 'Water-cooled shell around the liquid bath', [-30, 11, 23]], ['Slag pot', 'Catches slag drained from the vessel', [-33, 3, 26]], ['Transformer house', 'Feeds the arms through flexible cables, control room on top', [-28, 9, 4]]],
    treat: [['Vacuum tank', 'Holds the ladle while gas is drawn out of the steel', [2, 4, 16]], ['Vacuum lid', 'Lowers over the ladle and carries the oxygen lance', [2, 14, 12]], ['Alloy bins', 'Drop measured additions into the ladle', [-9, 15, 3]], ['Vacuum pumps', 'Pull down the pressure in the tank', [11, 3, 13]], ['Ladle crane', 'Carries full and empty ladles along the hall', [14, 30, 20]]],
    caster: [['Ladle turret', 'Swings the next ladle over the tundish', [30, 12, 2]], ['Tundish', 'Shares steel between the strands and bridges ladle changes', [40.5, 13, 4]], ['Moulds', 'Freeze the first shell while oscillating', [44, 11.5, 3.2]], ['Roller segments', 'Support the strand round the 10 m bend under water sprays', [47, 4, 4]], ['Straighteners', 'Pull the strand flat', [60, 5, 5]], ['Torch', 'Cuts the strand into slabs', [70, 5, 5]]],
    slab: [['Slab crane', 'Moves slabs from the run-out table to the stacks', [111, 17.5, 10]], ['Slab stacks', 'Grow and shrink with the simulated stock', [106, 3, 20]], ['Transfer track', 'Takes slabs to the mill', [139, 1, 0]]],
    mill: [['Reheating furnace', 'Brings cold slabs back to rolling heat', [153, 7, 5]], ['Rolling stands', 'Squeeze the slab down in steps', [175, 12, 4]], ['Water cooling', 'Sets the strip’s final structure', [193, 6.5, 2]], ['Coiler', 'Winds the finished strip', [205, 5, 3]]],
    util: [['Filter house', 'Cleans dust from the furnace off-gas', [-38, 14, -56]], ['Stack', 'Releases the cleaned gas', [-18, 36, -62]], ['Substation', 'Steps grid power down for the furnaces', [15, 8, -58]], ['Oxygen tanks', 'Supply the furnace lances', [41, 15, -58]], ['Cooling towers', 'Reject heat from furnace and caster water', [76, 9, -58]], ['Water treatment', 'Settles and stores caster water', [104, 3, -57]]]
  };
  const tgt = V(20, 0, 0);
  function update(S, dt, moving, ladles, want) {
    // busiest ladle = farthest from where it should be
    let b = -1, bd = 1.2; ladles.forEach((g, i) => { if (!want[i]) return; const w = want[i], d = Math.hypot(w[0] - g.pos.x, w[2] - g.pos.z); if (d > bd) { bd = d; b = i; } });
    const k = 1 - Math.exp(-dt * 5); let hook = 23; if (b >= 0) { tgt.copy(ladles[b].position); hook = tgt.y + 8.4; } if (moving) { br.position.x += (Math.max(-24, tgt.x) - br.position.x) * k; tr.position.z += (tgt.z - tr.position.z) * k; beam.position.y += (hook - beam.position.y) * k; }
    parts.treat[4][2][0] = br.position.x; parts.treat[4][2][2] = tr.position.z; parts.scrap[0][2][2] = Math.sin(S.t / 9) * 32; parts.slab[0][2][0] = 111 + Math.sin(S.t / 7) * 17;
    const h = beam.position.y; hooks.forEach(q => q.position.y = h - 1.8); ropes.forEach(q => { q.scale.y = 31.6 - h; q.position.y = (31.6 + h) / 2; });
    if (moving) trucks.forEach(t => { const inb = !S.fault.scrap && S.P.scrapIn > 0; t.d += dt * 9; if (t.d >= len) { t.d -= len; t.on = inb; } if (!t.on && inb && t.d < 20) t.on = true; t.g.visible = t.on; const q = seg.find(q => t.d < q[0] + q[1]) || seg[4]; t.g.position.lerpVectors(q[2], q[3], (t.d - q[0]) / q[1]); const v = q[3].clone().sub(q[2]), r = Math.atan2(-v.z, v.x); t.g.rotation.y += Math.atan2(Math.sin(r - t.g.rotation.y), Math.cos(r - t.g.rotation.y)) * Math.min(1, dt * 4); t.load.visible = t.d < seg[2][0]; });
    if (moving) { const melt = i => S.F[i].st === 'melt' && S.F[i].p < 28 / 32; mv(steam, i => i === 0 ? melt(0) || melt(1) : i < 4 ? S.power > 20 : i === 4 ? S.rate > 0 : S.millNow > 10, dt, 0.16); mv(sparks, i => i < 2 ? melt(i) : S.rate > 0, dt, 1.1, true); }
  }
  return { update, parts, hall: (on, f) => { hall.visible = on; front.visible = on && f; } };
}
