// Process model of ASAŞ's two Sakarya sites. Time unit: hours. Mass unit: tonnes of aluminium.
// No drawing code here, so it can also run in Node for testing.
(function (root) {
const C = {
  H: 8160,                                                    // operating hours a year (340 days), assumed
  BILLET: 100000, PROFILE: 75000, PROFILE_NEW: 90000, ANOD: 40000, POWDER: 15000, COMP: 12000,   // t/year; COMP (coil used by composite and shutters) assumed
  CASTCOIL: 240000, ROLL: 150000, ROLL_NEW: 370000, FOIL: 120000, PAINT: 45000, PAINT_NEW: 150000, FABCAP: 30000, // t/year; FABCAP assumed
  FORCE: [1250, 1350, 1600, 2200, 2700, 3500, 5500], NEWFORCE: 15000,       // press force in tonnes
  COIL: 26, CASTERS: 8, DROP: 60,                                            // t per cast coil (published), t per billet drop (assumed)
  Y0: 0.76, MELT: 0.98, MILLY: 0.92, FOILY: 0.80, PAINTY: 0.95, SURFY: 0.98, FABY: 0.90,  // yields, assumed
  S_ANOD: 0.45, S_POW: 0.17, S_FAB: 0.30, S_FOIL: 0.40, S_PAINT: 0.30,        // product mix, assumed
  MAXRET: 0.60, BILLETCAP: 1500, COILCAP: 1560, COVER: 10, ORDERS: 12, TRUCK: 22 // assumed; COVER in days, ORDERS in hours of released work
};
const defaults = () => ({ die: 12, order: 1.6, yield: 76, bought: 20, casters: 8, coilMin: 85, press150: false, mill2: false });
const F0 = C.FORCE.reduce((a, b) => a + b, 0), MEANF = F0 / 7, BASE = C.PROFILE / C.H;     // t/h of profile from seven presses
const avail = (netRun, lot, die) => { const run = lot / netRun; return run / (run + die / 60); };
// Billet speed of each press is fixed so that the default settings give the published 75,000 t a year.
const RUN = (() => { let a = 0.84; for (let i = 0; i < 40; i++) a = avail(BASE / 7 / a, 1.6, 12); return BASE / a; })();
const gross = i => (i < 7 ? RUN * C.FORCE[i] / F0 : (C.PROFILE_NEW - C.PROFILE) / C.H / 0.93) / C.Y0;       // t billet/h while pressing
const lotOf = (S, i) => S.P.order * (i < 7 ? C.FORCE[i] / MEANF : 4.5);
const presses = S => S.P.press150 ? 8 : 7, mills = S => S.P.mill2 ? 2 : 1;
const millRate = (S, i) => (i ? (C.ROLL_NEW - C.ROLL) : C.ROLL) / C.H * 85 / S.P.coilMin;

function create() {
  return {
    t: 0, P: defaults(), fault: { ingot: false, cast: false, p55: false, mill: false, sap: false },
    ingA: 1700, ingK: 3000, pileA: 60, pileK: 60, billet: 1300, cast: { p: 0.4, st: 'run', on: true },
    press: Array.from({ length: 8 }, (_, i) => ({ st: 'run', left: 0.3 + i * 0.35, lot: 2, n: 0 })),
    anodQ: 40, powQ: 20, fabQ: 40, casters: Array.from({ length: 8 }, (_, i) => ({ p: i / 8, st: 'run' })),
    coils: 1090, mill: [{ p: 0.2, st: 'run' }, { p: 0.6, st: 'run' }], foilQ: 120, paintQ: 60, coilA: 120, truck: 0,
    ordA: C.ORDERS, ordK: C.ORDERS, rP: BASE, rR: C.ROLL / C.H * C.MILLY, rI: 19, rAn: 4.1, rPo: 1.5, rFo: 5.4, rPa: 4.8, rFab: 2.7, rCast: 12, rCoil: 18, rScA: 3, rScK: 3,
    sum: zero(), log: [], hist: [], nextHist: 0, was: {}
  };
}
function zero() { return { profile: 0, flat: 0, prim: 0, bought: 0, ret: 0, out: 0, changes: 0, short: 0, finA: 0, finK: 0 }; }
function log(S, msg, hot) { if (S.quiet) return; S.log.unshift({ t: S.t, msg, hot: !!hot }); if (S.log.length > 60) S.log.pop(); }
function once(S, k, on, a, b) { if (!!S.was[k] === on) return; S.was[k] = on; const m = on ? a : b; if (m) log(S, m, on); }

// Take metal for melting: own returns first, then bought scrap, then primary ingot. Returns false when ingot is short.
function charge(S, site, need) {
  const pile = 'pile' + site, ing = 'ing' + site, ret = Math.min(S[pile], need * C.MAXRET), bought = Math.min(need - ret, need * S.P.bought / 100), prim = need - ret - bought;
  if (S[ing] < prim) return false;
  S[pile] -= ret; S[ing] -= prim; S.sum.ret += ret; S.sum.bought += bought; S.sum.prim += prim; S['use' + site] = (S['use' + site] || 0) + prim; return true;
}
function step(S, dt) {
  const P = S.P, X = S.fault, s = S.sum; S.t += dt; const now = { p: 0, r: 0, i: s.prim, an: 0, po: 0, fo: 0, pa: 0, fb: 0, ca: 0, co: 0, sa: 0, sk: 0 };
  ['A', 'K'].forEach(k => { S['ord' + k] = X.sap ? Math.max(0, S['ord' + k] - dt) : C.ORDERS; });

  // Casthouse, Akyazı: one drop of billets at a time
  const c = S.cast; if (X.cast) c.st = 'down'; else {
    if (!c.on) { if (S.billet + C.DROP > C.BILLETCAP) c.st = 'full'; else if (charge(S, 'A', C.DROP / C.MELT)) { c.on = true; c.p = 0; } else c.st = 'nometal'; }
    if (c.on) { c.st = 'run'; const d = C.BILLET / C.H / C.DROP * dt; c.p += d; now.ca += d * C.DROP; if (c.p >= 1) { S.billet += C.DROP; c.p -= 1; c.on = S.billet + C.DROP <= C.BILLETCAP && charge(S, 'A', C.DROP / C.MELT); if (!c.on) c.p = 0; } }
  }
  // Presses: press a lot, change the die, start the next order
  const y = P.yield / 100;
  for (let i = 0; i < presses(S); i++) {
    const p = S.press[i]; let t = dt, guard = 0; if (i === 6 && X.p55) { p.st = 'down'; continue; } if (p.st === 'down') { p.st = 'change'; p.left = P.die / 60; }
    while (t > 1e-6 && guard++ < 20) {
      if (p.st === 'change') { const u = Math.min(t, p.left); p.left -= u; t -= u; if (p.left <= 1e-6) p.st = 'wait'; }
      else if (p.st === 'wait') { if (S.ordA <= 0) break; p.st = 'run'; p.lot = p.left = lotOf(S, i) * (0.5 + ((Math.sin(p.n * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1); }
      else { const g = gross(i), u = Math.min(t, p.left / (g * y), S.billet / g); if (S.billet <= 1e-3) { p.st = 'starved'; break; } p.st = 'run'; S.billet = Math.max(0, S.billet - g * u); const net = g * y * u; p.left -= net; now.p += net; S.pileA += g * u - net; now.sa += g * u - net; t -= u; if (p.left <= 1e-6) { p.st = 'change'; p.left = P.die / 60; p.n++; s.changes++; } else if (u < 1e-6) break; }
    }
  }
  // Surface treatment and fabrication
  let an = now.p * C.S_ANOD, po = now.p * C.S_POW; if (S.anodQ > 500) an = 0; if (S.powQ > 300) po = 0; let ship = now.p - an - po; S.anodQ += an; S.powQ += po;
  const a = Math.min(S.anodQ, C.ANOD / C.H * dt), w = Math.min(S.powQ, C.POWDER / C.H * dt); S.anodQ -= a; S.powQ -= w; now.an = a; now.po = w; ship += (a + w) * C.SURFY; S.pileA += a * (1 - C.SURFY); s.out += w * (1 - C.SURFY);
  S.fabQ += ship * C.S_FAB; const f = Math.min(S.fabQ, C.FABCAP / C.H * dt); S.fabQ -= f; now.fb = f; S.pileA += f * (1 - C.FABY); now.sa += f * (1 - C.FABY); s.finA += ship * (1 - C.S_FAB) + f * C.FABY;

  // Casters, Karapürçek: eight lines, one coil each
  for (let i = 0; i < 8; i++) { const q = S.casters[i]; if (i >= P.casters) { q.st = 'off'; continue; } if (S.coils >= C.COILCAP) { q.st = 'full'; continue; } if (S.coils > C.COILCAP - i * 110) { q.st = 'idle'; continue; } // planning idles lines as the store fills
    const m = C.CASTCOIL / C.H / 8 * dt; if (!charge(S, 'K', m / C.MELT)) { q.st = 'nometal'; continue; } q.st = 'run'; q.p += m / C.COIL; now.co += m; if (q.p >= 1) { q.p -= 1; S.coils += C.COIL; } }
  // Cold rolling, then foil, paint or plain sheet
  for (let i = 0; i < mills(S); i++) { const q = S.mill[i]; if (X.mill && i === 0) { q.st = 'down'; continue; } if (S.ordK <= 0) { q.st = 'wait'; continue; } const m = Math.min(millRate(S, i) * dt, S.coils); if (m <= 1e-6) { q.st = 'starved'; continue; } q.st = 'run'; q.p = (q.p + m / C.COIL) % 1; S.coils -= m; now.r += m * C.MILLY; S.pileK += m * (1 - C.MILLY); now.sk += m * (1 - C.MILLY); }
  let fo = now.r * C.S_FOIL, pa = now.r * C.S_PAINT; if (S.paintQ > 800) pa = 0; s.finK += now.r - fo - pa; S.foilQ += fo; S.paintQ += pa;
  const fi = Math.min(S.foilQ, C.FOIL / C.H / C.FOILY * dt), pi = Math.min(S.paintQ, (P.mill2 ? C.PAINT_NEW : C.PAINT) / C.H / C.PAINTY * dt); S.foilQ -= fi; S.paintQ -= pi; now.fo = fi * C.FOILY; now.pa = pi * C.PAINTY; S.pileK += fi * (1 - C.FOILY); now.sk += fi * (1 - C.FOILY); s.out += pi * (1 - C.PAINTY);
  // Painted coil goes by truck to the composite and shutter lines at Akyazı
  const toA = S.coilA < 250 ? Math.min(now.pa, C.COMP / C.H * 1.3 * dt) : 0; S.truck += toA; if (S.truck >= C.TRUCK) { S.truck -= C.TRUCK; S.coilA += C.TRUCK; S.trips = (S.trips || 0) + 1; } s.finK += now.fo + now.pa;
  const cu = Math.min(S.coilA, C.COMP / C.H * dt); S.coilA -= cu; if (cu < C.COMP / C.H * dt * 0.5) s.short += dt;

  s.profile += now.p; s.flat += now.r;
  // Deliveries are ordered to keep COVER days of ingot
  const k = 1 - Math.exp(-dt / 8); now.i = s.prim - now.i; ['A', 'K'].forEach((x, i) => { S['u' + x] = S['u' + x] || [6.6, 12.5][i]; S['u' + x] += ((S['use' + x] || 0) / dt - S['u' + x]) * (1 - Math.exp(-dt / 48)); S['use' + x] = 0; if (!X.ingot) S['ing' + x] += Math.max(0, S['u' + x] + (S['u' + x] * 24 * C.COVER - S['ing' + x]) / 72) * dt; });
  [['rP', now.p], ['rR', now.r], ['rAn', now.an], ['rPo', now.po], ['rFo', now.fo], ['rPa', now.pa], ['rFab', now.fb], ['rCast', now.ca], ['rCoil', now.co], ['rScA', now.sa], ['rScK', now.sk]].forEach(([n, v]) => S[n] += (v / dt - S[n]) * k); S.rI += (now.i / dt - S.rI) * (1 - Math.exp(-dt / 24));

  const ps = S.press.slice(0, presses(S));
  once(S, 'st', ps.some(p => p.st === 'starved') || (S.was.st && S.billet < 150), 'Presses out of billets', 'Billets back at the presses'); once(S, 'wo', ps.every(p => p.st === 'wait' || p.st === 'down'), 'Presses have no released orders', 'Orders released to the presses');
  once(S, 'cf', S.casters[0].st === 'full', 'Coil store full: casters holding', 'Casters running again'); once(S, 'ms', S.mill[0].st === 'starved' || (S.was.ms && S.coils < 150), 'Coil store empty: the mill rolls only what is being cast', 'Coils back at the cold mill');
  once(S, 'nm', c.st === 'nometal' || S.casters.some(q => q.st === 'nometal'), 'Out of ingot: melting stops', 'Ingot back in the yard'); once(S, 'mw', S.mill[0].st === 'wait', 'Cold mill has no released orders', 'Orders released to the cold mill');
  if (S.t >= S.nextHist) { S.nextHist = S.t + 0.5; S.hist.push([S.t, S.rP * 24, S.rR * 24]); if (S.hist.length > 145) S.hist.shift(); }
}
function advance(S, h) { const n = Math.max(1, Math.ceil(h / 0.1)); for (let i = 0; i < n; i++) step(S, h / n); }

// Steady-state limit of each step, in tonnes a day of that site's main product
function limits(S) {
  const P = S.P, X = S.fault, y = P.yield / 100; let pr = 0;
  for (let i = 0; i < presses(S); i++) if (!(i === 6 && X.p55)) { const n = gross(i) * y; pr += n * avail(n, lotOf(S, i), P.die); }
  const A = { cast: X.cast ? 0 : C.BILLET / C.H * y, press: pr, surf: Math.min(C.ANOD / C.S_ANOD, C.POWDER / C.S_POW) / C.H, fab: C.FABCAP / C.H / C.S_FAB };
  let mr = 0; for (let i = 0; i < mills(S); i++) if (!(X.mill && i === 0)) mr += millRate(S, i) * C.MILLY;
  const K = { twin: C.CASTCOIL / C.H / 8 * P.casters * C.MILLY, mill: mr, foil: C.FOIL / C.FOILY / C.S_FOIL / C.H, paint: (P.mill2 ? C.PAINT_NEW : C.PAINT) / C.PAINTY / C.S_PAINT / C.H };
  const low = o => Object.keys(o).reduce((a, b) => o[b] < o[a] - 1e-9 ? b : a); Object.keys(A).forEach(k => A[k] *= 24); Object.keys(K).forEach(k => K[k] *= 24);
  return { A, K, a: low(A), k: low(K) };
}
// Run a copy forward with one stop and report when it is first felt
function timeTo(S, fault, felt, max) {
  const Z = JSON.parse(JSON.stringify({ ...S, log: [], hist: [] })); Z.quiet = true; Z.nextHist = Infinity; Z.fault[fault] = true;
  for (let h = 0; h <= max; h += 0.25) { if (felt(Z)) return h; for (let i = 0; i < 2; i++) step(Z, 0.125); } return null;
}
root.Twin = { C, create, defaults, step, advance, limits, timeTo, presses, mills, lotOf, gross, millRate, zero, log };
})(typeof window !== 'undefined' ? window : module.exports);
