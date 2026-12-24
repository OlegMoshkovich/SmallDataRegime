// Process model of the works. Time unit: minutes. Mass unit: tonnes.
// No drawing code here, so it can also run in Node for testing.
(function (root) {
const C = {
  HEAT: 150,          // t liquid per heat (supplier)
  THICK: 0.225,       // m slab thickness (supplier)
  STRANDS: 2,         // supplier
  DENS: 7.8,          // t/m3 cold steel
  CAST_YIELD: 0.97,   // assumed
  SCRAP_YIELD: 0.90,  // assumed
  TTT: 32, PON: 28,   // min, supplier's 150 t class figures
  KWH: 290, O2: 30,   // kWh/t, Nm3/t, supplier's 150 t class figures
  TREAT: 24, REHEAT: 20, MOVE: 5, PREP: 25,            // min, assumed
  T_TAP: 1650, T_OUT: 1590, T_MIN: 1555, COOL: 0.6,    // degC, degC/min, assumed
  LADLES: 6, TUNDISH: 40, RESTART: 60,                 // assumed
  SCRAP_CAP: 150000, SLAB_CAP: 60000, DAYS: 324        // assumed
};
const defaults = () => ({ speed: 1.4, width: 1500, scrapIn: 11900, mill: 10500, pace: true, ttt: C.TTT, treat: C.TREAT, move: C.MOVE, ladles: C.LADLES, restart: C.RESTART });

function create() {
  return {
    t: 0, P: defaults(),
    fault: { caster: false, f1: false, f2: false, scrap: false, oxygen: false },
    F: [{ p: 0.25, st: 'melt', heats: 0 }, { p: 0.75, st: 'melt', heats: 0 }],
    L: Array.from({ length: C.LADLES }, (_, i) => ({ id: i, st: 'empty', m: 0, T: 0, tm: 0, bay: -1, rh: 0 })),
    tun: 30, prep: 0, casting: true, rate: 0, castLen: 0,
    scrap: 90000, slabs: 21000, made: 0, liquid: 0, lost: 0, reheats: 0, mwh: 0, o2: 0,
    log: [], hist: [], nextHist: 0, was: {}
  };
}
const strandRate = S => C.STRANDS * S.P.width / 1000 * C.THICK * S.P.speed * C.DENS;       // t slab/min at set speed
const furnaceMax = S => [0, 1].reduce((a, i) => a + (S.fault['f' + (i + 1)] ? 0 : C.HEAT / S.P.ttt * (S.fault.oxygen ? 0.65 : 1)), 0); // t liquid/min
function log(S, msg, hot) { if (S.quiet) return; S.log.unshift({ t: S.t, msg, hot: !!hot }); if (S.log.length > 60) S.log.pop(); }
function once(S, key, on, msgOn, msgOff) {
  if (!!S.was[key] === on) return;
  S.was[key] = on; const m = on ? msgOn : msgOff; if (m) log(S, m, on);
}

function nextLadle(S) {
  const P = S.P, on = S.L.filter(l => l.st === 'treat').map(l => l.tm).sort((a, b) => a - b), free = on.length < 2 ? 0 : on[0]; let e = Infinity;
  S.L.forEach(l => { const v = l.st === 'wait' ? 0 : l.st === 'toCast' ? l.tm : l.st === 'treat' ? l.tm + P.move : l.st === 'queue' ? free + P.treat + P.move : l.st === 'toTreat' ? Math.max(l.tm, free) + P.treat + P.move : Infinity; if (v < e) e = v; });
  if (e === Infinity) S.F.forEach(f => { if (f.st === 'melt') e = Math.min(e, (1 - f.p) * P.ttt + P.treat + 2 * P.move); });
  return e === Infinity ? 90 : e;
}

function step(S, dt) {
  const P = S.P, X = S.fault; S.t += dt;
  // Speed the caster is allowed to run. Paced: it slows to what the furnaces can feed.
  let target = strandRate(S);
  if (P.pace) target = Math.min(target, Math.max(furnaceMax(S) * C.CAST_YIELD, target * 0.4));

  // Pacing control: furnaces chase the unslowed target, a little faster when no ladle waits and a little slower when several do.
  const waiting = S.L.filter(l => l.st === 'wait' || l.st === 'toCast').length, chase = target * (waiting === 0 ? 1.1 : waiting >= 2 ? 0.95 : 1);
  // If the next ladle will be late, slow the strands (to 40% at least) to keep the sequence alive.
  if (P.pace && S.casting) {
    const have = S.tun + S.L.reduce((a, l) => a + (l.st === 'cast' ? l.m : 0), 0), last = have * C.CAST_YIELD / target, eta = nextLadle(S);
    if (last < eta) target *= Math.max(0.4, last / eta);
  }

  // Furnaces
  const up = [0, 1].filter(i => !X['f' + (i + 1)]).length;
  S.power = 0; S.o2rate = 0;
  S.F.forEach((f, i) => {
    if (X['f' + (i + 1)]) { f.st = 'trip'; return; }
    if (f.p >= 1) {
      const l = S.L.find(l => l.st === 'empty' && l.tm <= 0);
      if (l) {
        f.p = 0; f.heats++; S.liquid += C.HEAT; f.st = 'melt';
        Object.assign(l, { st: 'toTreat', m: C.HEAT, T: C.T_TAP, tm: P.move, from: i, rh: 0, bay: -1 });
      } else { f.st = 'hold'; S.holdMin = (S.holdMin || 0) + dt; S.power += 8; S.mwh += 8 * dt / 60; return; }
    }
    if (S.scrap <= 0) { f.st = 'starved'; return; }
    f.st = 'melt';
    let ttt = P.ttt / (X.oxygen ? 0.65 : 1);
    if (P.pace && up) ttt = Math.max(ttt, C.HEAT * up * C.CAST_YIELD / chase);
    const d = Math.min(dt / ttt, 1 - f.p);
    f.p += d;
    const kwh = C.KWH * (X.oxygen ? 1.18 : 1), on = f.p < C.PON / C.TTT;
    const mw = on ? kwh * C.HEAT / 1000 / (ttt * C.PON / C.TTT / 60) : 0;
    S.power += mw; S.mwh += mw * dt / 60;
    const o = X.oxygen ? 0 : C.O2 * C.HEAT * d; S.o2 += o; S.o2rate += o / dt * 60;
    S.scrap = Math.max(0, S.scrap - d * C.HEAT / C.SCRAP_YIELD);
  });

  // Ladles: add or retire (only an empty one) when the fleet size is changed
  while (S.L.length < P.ladles) S.L.push({ id: S.L.length, st: 'empty', m: 0, T: 0, tm: 0, bay: -1, rh: 0 });
  if (S.L.length > P.ladles && S.L[S.L.length - 1].st === 'empty') S.L.pop();
  const bays = [0, 1];
  S.L.forEach(l => {
    if (l.st === 'empty') { l.tm = Math.max(0, l.tm - dt); return; }
    if (l.st !== 'treat') l.T -= C.COOL * dt;
    if (l.st === 'toTreat') { l.tm -= dt; if (l.tm <= 0) l.st = 'queue'; }
    if (l.st === 'treat') {
      l.tm -= dt; l.T += (C.T_OUT - l.T) * Math.min(1, dt / Math.max(l.tm, dt));
      if (l.rh) { S.power += 6; S.mwh += 6 * dt / 60; }
      if (l.tm <= 0) { l.st = 'toCast'; l.tm = P.move; l.bay = -1; l.T = C.T_OUT; l.ready = S.t; }
    }
    if (l.st === 'toCast') { l.tm -= dt; if (l.tm <= 0) l.st = 'wait'; }
    if ((l.st === 'wait' || l.st === 'cast') && l.T < C.T_MIN) {
      if (l.st === 'wait' && l.rh < 3) { l.st = 'queue'; l.rh++; S.reheats++; log(S, `Ladle ${l.id + 1} fell below ${C.T_MIN} °C and went back for reheating`, true); }
      else { S.lost += l.m; log(S, `Ladle ${l.id + 1} too cold to cast: ${Math.round(l.m)} t returned as scrap`, true); S.scrap += l.m; Object.assign(l, { st: 'empty', m: 0, tm: C.PREP, bay: -1 }); }
    }
  });
  bays.forEach(b => {
    if (S.L.some(l => l.st === 'treat' && l.bay === b)) return;
    const q = S.L.filter(l => l.st === 'queue').sort((a, b) => a.T - b.T)[0];
    if (q) { q.st = 'treat'; q.bay = b; q.tm = q.rh ? C.REHEAT : P.treat; }
  });

  // Caster: ladle -> tundish -> strands
  if (X.caster) {
    if (S.casting) { S.casting = false; S.prep = P.restart; S.lost += S.tun; S.scrap += S.tun; S.tun = 0; }
    S.rate = 0;
  } else {
    if (!S.casting) {
      S.prep = Math.max(0, S.prep - dt); S.rate = 0;
      if (S.prep <= 0 && S.L.filter(l => l.st === 'wait').length >= 1) { S.casting = true; log(S, 'New casting sequence started'); }
    }
    if (S.casting) {
      let open = S.L.find(l => l.st === 'cast');
      if (!open) { open = S.L.filter(l => l.st === 'wait').sort((a, b) => a.ready - b.ready)[0]; if (open) open.st = 'cast'; }
      if (open) {
        const q = Math.min(open.m, C.TUNDISH - S.tun, 20 * dt); open.m -= q; S.tun += q;
        if (open.m <= 0.01) Object.assign(open, { st: 'empty', m: 0, tm: C.PREP });
      }
      const slab = Math.min(target * dt, S.tun * C.CAST_YIELD);
      S.tun -= slab / C.CAST_YIELD; S.rate = slab / dt; S.slabs += slab; S.made += slab;
      S.castLen += S.rate / strandRate(S) * P.speed * dt;
      if (S.tun <= 0.01) { S.casting = false; S.prep = P.restart; S.breaks = (S.breaks || 0) + 1; log(S, 'Tundish ran dry: casting sequence broken, ' + P.restart + ' min to restart', true); }
    }
  }
  // Yards
  S.scrap = Math.min(C.SCRAP_CAP, S.scrap + (X.scrap ? 0 : P.scrapIn * dt / 1440));
  S.millNow = Math.min(P.mill * dt / 1440, S.slabs) / dt * 1440;
  S.slabs = Math.min(C.SLAB_CAP, S.slabs - S.millNow * dt / 1440);

  S.F.forEach((f, i) => {
    once(S, 'h' + i, f.st === 'hold', `Furnace ${i + 1} holding: heat is ready, no empty ladle`, f.st === 'melt' ? `Furnace ${i + 1} melting again` : '');
    once(S, 's' + i, f.st === 'starved', `Furnace ${i + 1} out of scrap`, `Furnace ${i + 1} has scrap again`);
  });
  if (S.slabs <= 0) S.millShort = (S.millShort || 0) + dt;
  once(S, 'mill', S.slabs <= 0, 'Slab yard empty: the flat mill is short of slabs', 'Slabs back in the yard');
  if (S.t >= S.nextHist) {
    S.nextHist = S.t + 5; S.hist.push([S.t, S.rate * 60, held(S)]); if (S.hist.length > 145) S.hist.shift();
  }
}
const held = S => S.tun + S.L.reduce((a, l) => a + l.m, 0);
function advance(S, min) { const n = Math.max(1, Math.ceil(min / 0.25)); for (let i = 0; i < n; i++) step(S, min / n); }

// Copy the twin, stop the caster in the copy, and time how long until every running furnace is holding.
function backupTime(S) {
  const Z = JSON.parse(JSON.stringify({ ...S, log: [], hist: [] })); Z.quiet = true; Z.nextHist = Infinity; Z.fault.caster = true;
  const run = () => Z.F.filter((f, i) => !Z.fault['f' + (i + 1)] && f.st !== 'starved');
  let first = null;
  for (let m = 0; m <= 600; m += 0.5) {
    const r = run(); if (!r.length) return { first: null, all: null };
    if (first === null && r.some(f => f.st === 'hold')) first = m;
    if (r.every(f => f.st === 'hold')) return { first, all: m };
    step(Z, 0.5);
  }
  return { first, all: null };
}
function bottleneck(S) {
  if (S.fault.caster) return 'Caster (stopped)';
  const c = strandRate(S), f = furnaceMax(S) * C.CAST_YIELD;
  if (f === 0) return 'Furnaces (both down)';
  return Math.abs(c - f) / f < 0.02 ? 'Balanced' : c < f ? 'Caster' : 'Furnaces';
}
root.Twin = { C, create, step, advance, backupTime, bottleneck, strandRate, furnaceMax, held, defaults, log };
})(typeof window !== 'undefined' ? window : module.exports);
