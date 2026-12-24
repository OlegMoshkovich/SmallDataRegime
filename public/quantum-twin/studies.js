// What-if studies. Each point is a separate run of the process model on a copy; the live twin is not touched.
(function (root) {
const Tw = root.Twin || require('./sim.js').Twin, C = Tw.C;
const STOPS = { days: 20, casterEvery: 3, casterFor: 45, furnaceEvery: 2, furnaceFor: 40 };   // assumed breakdown pattern
// One fixed, seeded list of stops, so every run in a study faces the same bad luck.
const plan = (() => { let s = 4242; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = []; [['caster', STOPS.casterEvery, STOPS.casterFor], ['f1', STOPS.furnaceEvery, STOPS.furnaceFor], ['f2', STOPS.furnaceEvery, STOPS.furnaceFor]].forEach(([k, ev, len]) => { for (let i = 0; i < Math.floor(STOPS.days / ev); i++) { const t = (i + 0.1 + r() * 0.75) * ev * 1440, d = len * (0.5 + r()); out.push([k, t, t + d]); } }); return out; })();

// o: { P: overrides, stops: bool, days, stop: minutes of one caster stop, slabs, mill, casterScale }
function run(base, o = {}) {
  const S = Tw.create(); S.quiet = true; S.nextHist = Infinity; Object.assign(S.P, base, { scrapIn: 22000, mill: 9e4 }, o.P); S.scrap = 1e5;
  const adv = m => { for (let i = 0; i < m * 2; i++) Tw.step(S, 0.5); };
  adv(720); const days = o.days || STOPS.days;
  Object.assign(S, { made: 0, mwh: 0, lost: 0, reheats: 0, breaks: 0, holdMin: 0, millShort: 0 });
  if (o.mill) { S.P.mill = o.mill; S.slabs = o.slabs; }
  const t0 = S.t, ev = o.stops ? plan : o.stop ? [['caster', 0, o.stop]] : [], marks = [...new Set(ev.flatMap(e => [e[1], e[2]]))].filter(t => t < days * 1440).sort((a, b) => a - b).concat(days * 1440);
  for (const m of marks) { const need = t0 + m - S.t; if (need > 0) adv(Math.round(need * 2) / 2); const now = S.t - t0 + 0.3; ['caster', 'f1', 'f2'].forEach(k => S.fault[k] = ev.some(e => e[0] === k && e[1] <= now && e[2] > now)); }
  const d = (S.t - t0) / 1440; return { out: S.made / d, kwh: S.mwh * 1000 / Math.max(1, S.made), mwh: S.mwh / d, lost: S.lost, hold: S.holdMin / 60 / d, short: S.millShort / 60, breaks: S.breaks };
}
const n0 = x => new Intl.NumberFormat('en-GB').format(Math.round(x)), n10 = x => n0(Math.round(x / 10) * 10), range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(3));
const insert = (xs, v) => xs.includes(v) ? xs : xs.concat(v).sort((a, b) => a - b);
// First x (going up) whose value is within tol of the best
const knee = (pts, tol) => { const top = Math.max(...pts.map(p => p.y)); return pts.find(p => p.y >= top * (1 - tol)); };
const near = (pts, x) => pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);

const LEVERS = [
  { id: 'speed', n: 'Cast 10% faster', at: [47, 0, 0], d: P => ({ speed: P.speed * 1.1 }) },
  { id: 'restart', n: 'Restart the caster 10% sooner', at: [68, 0, 15], d: P => ({ restart: P.restart * 0.9 }) },
  { id: 'ttt', n: 'Furnace cycle 10% shorter', at: [-30, 0, 34], d: P => ({ ttt: P.ttt * 0.9 }) },
  { id: 'treat', n: 'Treatment 10% shorter', at: [2, 0, 24], d: P => ({ treat: P.treat * 0.9 }) },
  { id: 'ladles', n: 'One more ladle', at: [24, 0, 33], d: P => ({ ladles: P.ladles + 1 }) },
  { id: 'move', n: 'Crane moves 10% quicker', at: [14, 0, -28], d: P => ({ move: P.move * 0.9 }) }
];
const STUDIES = [
  { id: 'rank', n: 'Where is the gain?', view: null, at: [30, 42, 0], q: 'Improve one thing at a time by 10% (or one ladle). Which adds the most slabs?', kind: 'bars', unit: 't/day', stops: true,
    xs: () => [null, ...LEVERS], run: (P, l) => run(P, { stops: true, P: l ? l.d(P) : {} }).out,
    done: (P, r) => { const b = r[0].y, bars = LEVERS.map((l, i) => ({ n: l.n, id: l.id, at: l.at, y: r[i + 1].y - b })).sort((a, c) => c.y - a.y), t = bars[0]; return { bars, base: b, tag: `${t.n}: +${n10(t.y)} t/day`, find: t.y < 20 ? 'No single change moves output at these settings.' : `${t.n} adds about ${n10(t.y)} t/day to a base of ${n10(b)}. ${bars[1].y < t.y * 0.2 ? 'Nothing else comes close, so work there first and rank again afterwards: the limit moves.' : `Next is “${bars[1].n.toLowerCase()}” at ${n10(bars[1].y)} t/day.`}` }; }, not: 'Cost, difficulty and slab quality are not compared. Casting faster in particular needs a quality and breakout check.' },
  { id: 'speed', n: 'Casting speed', view: 'caster', at: [60, 6, 0], q: 'How fast can the caster go before the furnaces cannot keep up?', x: 'm/min', unit: 't/day', key: 'speed', xs: P => insert(range(0.9, 2.5, 0.1), P.speed), run: (P, x) => run(P, { days: 2, P: { speed: x } }).out,
    done: (P, r) => { const k = knee(r, 0.004), c = near(r, P.speed), g = k.y - c.y; return { best: k.x, tag: `Levels off at ${k.x.toFixed(2)} m/min`, find: g > 50 ? `Output climbs until about ${k.x.toFixed(2)} m/min, then the furnaces are the limit. Going from ${P.speed.toFixed(2)} to there is worth about ${n10(g)} t/day.` : `The furnaces are already the limit at ${P.speed.toFixed(2)} m/min. Casting faster adds nothing.` }; }, not: 'Slab quality, solidification length and breakout risk are not modelled. The caster was ordered at 3.4 Mt/y, roughly 10,500 t/day over 324 days.' },
  { id: 'treat', n: 'Treatment time', view: 'treat', at: [2, 13, 12], q: 'How long can a heat stay in the vacuum tank before it holds up the caster?', x: 'min', unit: 't/day', key: 'treat', xs: P => insert(range(14, 54, 4), P.treat), run: (P, x) => run(P, { days: 3, P: { treat: x } }).out,
    done: (P, r) => { const top = Math.max(...r.map(p => p.y)), ok = r.filter(p => p.y >= top * 0.99), k = ok[ok.length - 1], sl = k.x - P.treat; return { best: null, mark: k.x, tag: `Safe up to about ${n0(k.x)} min`, find: sl >= 0 ? `Output holds up to about ${n0(k.x)} minutes per heat. You use ${n0(P.treat)}, so there are roughly ${n0(sl)} minutes to spend on cleaner steel, and no tonnes to gain by going faster.` : `Treatment is holding the caster back. Getting it down to ${n0(k.x)} minutes would restore full output.` }; }, not: 'Metallurgy is not modelled: the study says how much time there is, not how much a grade needs.' },
  { id: 'ladles', n: 'Number of ladles', view: 'treat', at: [14, 7, 33], q: 'How many ladles should be in circulation, given normal breakdowns?', x: 'ladles', unit: 't/day', key: 'ladles', stops: true, xs: () => range(3, 10, 1), run: (P, x) => run(P, { stops: true, P: { ladles: x } }).out,
    done: (P, r) => { const k = knee(r, 0.005), c = near(r, P.ladles), g = k.y - c.y; return { best: k.x, tag: `${k.x} ladles are enough`, find: k.x < P.ladles ? `${k.x} ladles already give full output. The ${P.ladles - k.x === 1 ? 'extra one is' : `${P.ladles - k.x} extra are`} cover for a caster stop, not for tonnage.` : k.x === P.ladles ? `${k.x} ladles is about right. Fewer would cost output and more add next to nothing.` : `Going from ${P.ladles} to ${k.x} ladles is worth about ${n10(g)} t/day.` }; }, not: 'Ladle relining and crane traffic jams are not modelled.' },
  { id: 'stop', n: 'Cost of a caster stop', view: 'caster', at: [40, 14, 0], q: 'What does one caster stop cost, and does its length matter?', x: 'min stopped', unit: 't not cast', xs: () => range(0, 240, 20), prep: P => run(P, { days: 3 }).out, run: (P, x, m) => x ? Math.max(0, (m - run(P, { days: 3, stop: x }).out) * 3) : 0,
    done: (P, r) => { const a = r[1], e = r[r.length - 1], m = (e.y - a.y) / (e.x - a.x), fix = Math.max(0, a.y - m * a.x), mins = fix / Math.max(m, 0.1); return { tag: `≈${n10(fix)} t before repairs even count`, find: `Every stop costs about ${n10(fix)} t however short it is, because the caster has to be prepared again. After that each hour adds about ${n10(m * 60)} t. Preventing one stop is worth as much as making another ${n10(mins)} minutes shorter.` }; }, not: 'Damage to the caster itself, such as a breakout, would cost far more.' },
  { id: 'restart', n: 'Caster restart', view: 'caster', at: [44, 13, 8], q: 'What is a faster caster restart worth, given normal breakdowns?', x: 'min', unit: 't/day', key: 'restart', stops: true, xs: P => insert(range(15, 120, 15), P.restart), run: (P, x) => run(P, { stops: true, P: { restart: x } }).out,
    done: (P, r) => { const a = near(r, 30), c = near(r, P.restart), g = a.y - c.y, m = (r[0].y - r[r.length - 1].y) / (r[r.length - 1].x - r[0].x) * 10; return { best: g > 20 ? 30 : null, tag: `≈${n0(m)} t/day per 10 min`, find: `Each 10 minutes off the restart is worth roughly ${n0(m)} t/day on average.${g > 20 ? ` Cutting it from ${n0(P.restart)} to 30 minutes would add about ${n10(g)} t/day.` : ''}` }; }, not: 'Rests on the assumed breakdown pattern below. Real stop records would sharpen it most.' },
  { id: 'pace', n: 'Furnace pacing', view: 'eaf', at: [-30, 21, 19], q: 'Does matching the furnaces to the caster save electricity?', kind: 'bars', unit: 'kWh/t slab', xs: () => [{ n: 'Furnaces matched to the caster', v: true }, { n: 'Furnaces at full speed', v: false }], run: (P, x) => { const z = run(P, { days: 5, P: { pace: x.v } }); return { y: z.kwh, lost: z.lost / 5, hold: z.hold, mwh: z.mwh }; },
    done: (P, r) => { const [a, b] = r.map(p => p.y), s = b.mwh - a.mwh; return { bars: [{ n: 'Matched', y: a.y }, { n: 'Full speed', y: b.y }], abs: true, set: { pace: true }, tag: s > 5 ? `Saves ≈${n0(s)} MWh/day` : 'Little difference here', find: s > 5 ? `Matching saves about ${n0(s)} MWh a day. At full speed the furnaces finish early, then wait ${b.hold.toFixed(1)} furnace-hours a day for a ladle and ${n0(b.lost)} t a day goes cold.` : 'At these settings the furnaces are already the limit, so pacing changes little.' }; }, not: 'Electricity price by hour is not included, so moving load to cheap hours is a separate study.' },
  { id: 'stock', n: 'Slab stock', view: 'slab', at: [106, 5, 10], q: 'How many slabs must the yard hold so the mill never waits?', x: 't in stock', unit: 'h short', stops: true, xs: () => [0, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000], prep: P => run(P, { stops: true }).out, run: (P, x, m) => run(P, { stops: true, mill: m * 0.995, slabs: x + 0.01 }).short,
    done: (P, r) => { const k = r.find(p => p.y < 0.05); return { mark: k ? k.x : null, tag: k ? `${n0(k.x)} t covers the stops` : 'More than 4,000 t needed', find: k ? `About ${n0(k.x)} t rides out ${STOPS.days} days of normal breakdowns. Stock beyond that is working capital you could release, or cover for longer stops.` : 'Even 4,000 t does not cover this breakdown pattern.' }; }, not: 'Slab mix is ignored: real yards need more because the mill wants specific widths and grades.' }
];
const NEXT = [
  { n: 'Electricity by the hour', w: 'util', t: 'Shift melting to cheap hours without starving the caster.', d: 'Hourly tariff, grid limits' },
  { n: 'Scrap mix and cost', w: 'scrap', t: 'Find the cheapest blend that still meets the grade.', d: 'Scrap prices, chemistry, yield per grade' },
  { n: 'Order and width sequence', w: 'caster', t: 'Group grades and widths to get longer casting runs.', d: 'Order book, width-change rules' },
  { n: 'Safe casting speed', w: 'caster', t: 'Set speed limits from how the strand solidifies.', d: 'Steel grades, spray zones, support length' },
  { n: 'Crane traffic', w: 'treat', t: 'Find clashes between ladle moves in the hall.', d: 'Crane count, speeds, real layout' },
  { n: 'Hot charging', w: 'mill', t: 'Send hot slabs straight to the mill to save reheating gas.', d: 'Mill schedule, slab temperatures, furnace data' },
  { n: 'CO₂ per tonne', w: 'eaf', t: 'Compare scrap, HBI and power choices on emissions.', d: 'Grid factor, gas and carbon use' }
];
root.Studies = { STUDIES, LEVERS, NEXT, STOPS, plan, run };
})(typeof window !== 'undefined' ? window : module.exports);
