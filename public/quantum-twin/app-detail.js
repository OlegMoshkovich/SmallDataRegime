{
const $ = i => document.getElementById(i), C = Twin.C, nf = new Intl.NumberFormat('en-GB'), n0 = x => nf.format(Math.round(x)), n10 = x => nf.format(Math.round(x / 10) * 10);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FAULTS = [['caster', 'Stop the caster'], ['f1', 'Trip furnace 1'], ['f2', 'Trip furnace 2'], ['scrap', 'Stop scrap arrivals'], ['oxygen', 'Cut oxygen']];
let S, sel = null, speed = 1, paused = matchMedia('(prefers-reduced-motion:reduce)').matches, bk = {};
function fresh() { S = Twin.create(); Twin.advance(S, 4320); Object.assign(S, { t: 0, nextHist: 5, made: 0, liquid: 0, mwh: 0, o2: 0, lost: 0, reheats: 0, breaks: 0, log: [], scrap: 90000, slabs: 21000 }); S.hist.forEach((h, i) => h[0] = (i - S.hist.length + 1) * 5); Twin.log(S, 'Steady running: both furnaces and both strands on'); }
fresh();
const FS = { melt: 'melting', hold: 'holding', trip: 'tripped', starved: 'out of scrap' }, LS = { empty: 'empty', toTreat: 'moving to treatment', queue: 'waiting for a tank', treat: 'in treatment', toCast: 'moving to caster', wait: 'waiting for the caster', cast: 'casting' };
const fst = i => { const f = S.F[i]; return FS[f.st] + (f.st === 'melt' ? `, ${Math.round(f.p * 100)}% of heat` : ''); };
const phase = f => f.st !== 'melt' ? 'idle' : f.p < 28 / 32 ? `batch ${Math.floor(f.p * 3) + 1} of 3` : 'power off, tapping';
const perDay = () => S.rate * 1440, days = (stock, net) => net < -50 ? `empties in ${(stock / -net).toFixed(1)} days` : net > 50 ? 'filling' : 'steady';
const scrapUse = () => S.F.reduce((a, f) => a + (f.st === 'melt' ? 1 : 0), 0) && perDay() / C.CAST_YIELD / C.SCRAP_YIELD;
const ST = {
  scrap: { n: 'Scrap yard', k: 'three heaps, automated crane', v: () => n0(S.scrap / 1000) + ' kt', h: () => S.fault.scrap || S.scrap < 5000, b: ['Three heaps under a gantry crane', 'Skips climbing to each furnace shaft'], d: () => [['In', `${n0(S.fault.scrap ? 0 : S.P.scrapIn)} t/day arriving`], ['Out', `≈${n10(scrapUse())} t/day to the furnaces`], ['Buffer', `${n10(S.scrap)} t, ${days(S.scrap, (S.fault.scrap ? 0 : S.P.scrapIn) - scrapUse())}`], ['Systems', 'Scrap-yard management, automated charging']], c: 'This is the only large buffer ahead of the furnaces. Scrap can stop for days before the melt feels it.' },
  eaf: { n: 'Quantum furnaces', k: '2 × 150 t, 2 Mt/y each', v: () => S.F.map((f, i) => f.st === 'melt' ? Math.round(f.p * 100) + '%' : FS[f.st]).join(' · '), h: () => S.F.some(f => f.st !== 'melt'), b: ['Shaft above each vessel preheats the scrap', 'Three electrodes on a flat bath', '150 t tapped per heat'], d: () => [['Furnace 1', fst(0)], ['Furnace 2', fst(1)], ['Phase', S.F.map(phase).join(' · ')], ['In', `Scrap, ${n0(S.power)} MW, ${n0(S.o2rate)} Nm³/h oxygen`], ['Out', `≈${n10(perDay() / C.CAST_YIELD)} t/day liquid`], ['Heats', `${S.F[0].heats + S.F[1].heats} tapped since start`], ['Energy', S.liquid >= 1500 ? `${n0(S.mwh * 1000 / S.liquid)} kWh/t so far` : 'averaged after 10 heats'], ['Buffer', 'None: a finished heat needs an empty ladle'], ['Systems', 'Primetals Level 2, charging, oxygen injection']], c: 'A furnace taps only into an empty ladle. With no ladle free it holds, burning power to stay hot.' },
  treat: { n: 'Ladle treatment', k: 'twin vacuum degassing, 150 t', v: () => S.L.filter(l => l.m > 0).length + ` of ${S.L.length} ladles full`, h: () => S.L.every(l => l.m > 0), b: ['Two vacuum tanks with oxygen blowing', 'Six ladles in circulation (assumed)'], d: () => S.L.map(l => [`Ladle ${l.id + 1}`, l.m > 0 ? `${n0(l.m)} t, ${n0(l.T)} °C, ${LS[l.st]}` : 'empty']).concat([['Lost', `${n0(S.lost)} t returned as scrap, ${S.reheats} reheats`]]), c: `Steel cools as it waits. Below ${C.T_MIN} °C it cannot be cast, so the ladle goes back to be reheated and takes a tank from fresh steel.` },
  caster: { n: 'Slab caster', k: '2 strands · 3.4 Mt/y ordered', v: () => S.fault.caster ? 'stopped' : S.casting ? n10(perDay()) + ' t/day' : 'restart in ' + Math.ceil(S.prep) + ' min', h: () => !S.casting, b: ['Turret, tundish, two curved strands', '10 m machine radius', 'Torch cuts 225 mm slabs, 900 to 1,800 mm wide'], d: () => [['In', S.L.some(l => l.st === 'cast') ? `Ladle ${S.L.find(l => l.st === 'cast').id + 1}, ${n0(S.L.find(l => l.st === 'cast').m)} t left` : 'No ladle open'], ['Out', `${n10(perDay())} t/day now, ${n0(S.made)} t since start`], ['Speed', `${(S.rate / Twin.strandRate(S) * S.P.speed).toFixed(2)} m/min (set ${S.P.speed.toFixed(2)})`], ['Buffer', `Tundish ${n0(S.tun)} of ${C.TUNDISH} t`], ['Systems', 'Mold Expert, LevCon, DynaWidth, Dynacs 3D']], c: 'If the tundish runs dry the sequence breaks, and the caster must be prepared again, 60 minutes unless you change it.' },
  slab: { n: 'Slab yard', k: 'between caster and flat mill', v: () => n0(S.slabs / 1000) + ' kt', h: () => S.slabs < 1500, b: ['Stacked slabs under an overhead crane'], d: () => [['In', `${n10(perDay())} t/day cast`], ['Out', `${n10(S.millNow || 0)} t/day to the mill`], ['Buffer', `${n10(S.slabs)} t, ${days(S.slabs, perDay() - (S.millNow || 0))}`]], c: 'Cold slabs keep. This stock is what lets the mill run on while the caster is down.' },
  mill: { n: 'Flat mill', k: 'downstream customer of the slabs', v: () => n10(S.millNow || 0) + ' t/day', h: () => S.slabs <= 0, b: ['Shown as a demand on the slab yard'], d: () => [['In', `${n10(S.millNow || 0)} t/day of slabs`], ['Wants', `${n0(S.P.mill)} t/day`]], c: 'The equipment is drawn as a typical strip mill. Only its demand for slabs is simulated, and it stops when the slab yard is empty.' },
  util: { n: 'Power, oxygen, off-gas', k: 'utilities', v: () => n0(S.power) + ' MW', h: () => S.fault.oxygen, b: ['Substation', 'Oxygen tanks', 'Filter house and stack'], d: () => [['Power', `${n0(S.power)} MW now, ${n0(S.mwh)} MWh since start`], ['Oxygen', S.fault.oxygen ? 'Cut' : `${n0(S.o2rate)} Nm³/h`]], c: 'Without oxygen the model melts at 65% speed and uses 18% more electricity. Both figures are assumed.' }
};
S.F.forEach(f => f.heats = 0);

const lab = $('lab'); lab.innerHTML = Object.keys(ST).map(k => `<button data-k="${k}" aria-pressed="false">${ST[k].n}<span></span></button>`).join('');
let plant = null, mode = 'plant', study = null, simKey = null;
const made = {}; let view = 'simple';
function useView(v) {
  if (!made[v]) { made[v] = v === 'simple' ? SimplePlant($('view')) : Plant3D($('view')); made[v].onPick = pick; }
  view = v; plant = made[v]; Object.keys(made).forEach(k => made[k].dom.style.display = k === v ? 'block' : 'none');
  $('vw').textContent = v === 'simple' ? 'Detailed view' : 'Simple view'; $('shell').hidden = v === 'simple'; plant.shell($('shell').getAttribute('aria-pressed') === 'true');
}
function noGL(e) { $('msg').textContent = 'The 3D view needs WebGL, which this browser has not provided. The simulation, readings and controls below still work.'; lab.hidden = true; console.error(e); }
try { useView('detailed'); $('msg').remove(); } catch (e) { plant = null; noGL(e); }
$('vw').onclick = () => { if (!plant) return; const from = view; try { useView(from === 'simple' ? 'detailed' : 'simple'); } catch (e) { console.error(e); useView(from); return; } if (sel === 'util' && !plant.parts.util) sel = null; plant.focus(mode === 'sim' ? study && by(study).view || 'works' : sel || 'all', true); columns(); panel(true); quick(); };
function pick(k) { mode = 'plant'; study = null; sync(); if (plant) plant.columns(null); sel = k; if (plant) plant.focus(k || 'all'); lab.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); panel(true); $('side').scrollTop = 0; }
lab.onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); };
$('side').onclick = e => { const b = e.target.closest('button'); if (b && simClick(b)) return; if (b) { pick(b.dataset.k || null); const f = $('side').querySelector('button'); f && f.focus({ preventScroll: true }); } };

let built;
function panel(force) {
  if (mode === 'sim') return simPanel(force); const key = (sel || 'all') + (sel === 'treat' ? S.L.length : '');
  if (force || built !== key) {
    built = key; simKey = null;
    $('side').innerHTML = sel ? `<button id="back" class="m">← Back to the whole chain</button><h2>${ST[sel].n}</h2><p class="m" style="text-transform:none">${ST[sel].k}</p><h3 class="m">How it is structured</h3><ul>${(plant && plant.parts[sel] ? plant.parts[sel].map(p => `<b>${p[0]}.</b> ${p[1]}`) : ST[sel].b).map(x => `<li>${x}</li>`).join('')}</ul><dl>${ST[sel].d().map(r => `<div><dt class="m">${r[0]}</dt><dd></dd></div>`).join('')}</dl><h3 class="m">How it coordinates</h3><p>${ST[sel].c}</p><div class="bt nav">${[-1, 1].map(d => { const K = Object.keys(ST), k = K[K.indexOf(sel) + d]; return k ? `<button data-k="${k}">${d < 0 ? '← ' : ''}${ST[k].n}${d > 0 ? ' →' : ''}</button>` : ''; }).join('')}</div>`
      : `<h2 id="bh">If the caster stopped now</h2><p id="bk"></p><button class="go" data-sim="open" style="margin-top:14px">Find improvements</button><h3 class="m">The whole chain</h3>${Object.keys(ST).map(k => `<button class="row" data-k="${k}">${ST[k].n}<span class="m" style="text-transform:none"></span></button>`).join('')}`;
  }
  if (sel) { const v = ST[sel].d(); $('side').querySelectorAll('dd').forEach((d, i) => { if (v[i] && d.textContent !== v[i][1]) d.textContent = v[i][1]; }); }
  else { $('bh').textContent = S.fault.caster ? 'The caster has stopped' : 'If the caster stopped now'; $('bk').textContent = S.fault.caster ? (S.F.every(f => f.st !== 'melt') ? 'No furnace is melting. Any liquid steel still in the ladles has nowhere to go.' : 'The furnaces are still melting, and ladles are filling up behind it.') : bk.all != null && bk.all < 2 ? 'The furnaces are already held up: finished heats are waiting for an empty ladle.' : bk.all != null ? `The first furnace would be stuck in about ${n0(bk.first)} minutes and every running furnace in about ${n0(bk.all)}. The estimate runs a copy of the plant forward from this moment.` : 'No furnace is running, so nothing would back up.'; $('side').querySelectorAll('.row').forEach(b => { const s = b.lastElementChild, k = ST[b.dataset.k]; s.textContent = k.v(); s.style.color = k.h() ? 'var(--hot)' : ''; }); }
}
$('flt').innerHTML = FAULTS.map(f => `<button data-f="${f[0]}" aria-pressed="false">${f[1]}</button>`).join('');
$('flt').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.f; S.fault[k] = !S.fault[k]; Twin.log(S, (S.fault[k] ? '' : 'Cleared: ') + b.textContent, S.fault[k]); if (S.fault[k] && paused) setPause(false); sync(); slow(); };
function setPause(p) { paused = p; sync(); }
$('play').onclick = () => setPause(!paused);
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { speed = +b.dataset.s; paused = false; sync(); });
$('reset').onclick = () => { fresh(); S.F.forEach(f => f.heats = 0); sync(); slow(); };
function setLabels(on) { $('view').classList.toggle('nolab', !on); $('lb').setAttribute('aria-pressed', on); try { localStorage.setItem('twin-labels', on ? '1' : '0'); } catch (e) { } }
$('lb').onclick = () => setLabels($('view').classList.contains('nolab')); try { if (localStorage.getItem('twin-labels') === '0') setLabels(false); } catch (e) { }
$('home').onclick = () => pick(null); $('shell').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); plant && plant.shell(on); };
const U = { speed: v => v.toFixed(2) + ' m/min', width: v => n0(v) + ' mm', scrapIn: v => n0(v) + ' t/d', mill: v => n0(v) + ' t/d' };
Object.assign(U, { ttt: v => n0(v) + ' min', treat: v => n0(v) + ' min', ladles: v => n0(v), restart: v => n0(v) + ' min' });
Object.keys(U).forEach(k => $(k).oninput = e => { S.P[k] = +e.target.value; sync(); slow(); }); $('pace').onchange = e => { S.P.pace = e.target.checked; slow(); };
function sync() {
  Object.keys(U).forEach(k => { $(k).value = S.P[k]; $(k).nextElementSibling.textContent = U[k](S.P[k]); }); $('pace').checked = S.P.pace;
  $('simb').setAttribute('aria-pressed', mode === 'sim'); $('play').textContent = paused ? 'Play' : 'Pause'; document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', !paused && +b.dataset.s === speed));
  document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', S.fault[b.dataset.f]));
}
const clock = t => { const s = t < 0 ? '−' : '', a = Math.floor(Math.abs(t)); return `${s}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };
function what() {
  const x = S.fault, held = S.F.filter(f => f.st === 'hold').length;
  if (x.caster) return held ? `${held === 2 ? 'Both furnaces are' : 'One furnace is'} holding. ${n0(Twin.held(S))} t of liquid steel is waiting and cooling.` : 'The caster is down. The furnaces carry on until the empty ladles run out.';
  if (!S.casting) return S.prep > 0 ? `The caster is being prepared: ${Math.ceil(S.prep)} minutes to go.` : 'The caster is ready and waiting for a treated ladle.';
  if (x.f1 && x.f2) return 'Both furnaces are down. The caster finishes what is in the ladles, then stops.';
  if (x.f1 || x.f2) return S.P.pace ? 'One furnace cannot feed the caster at full speed, so the strands slow down.' : 'One furnace cannot feed the caster at the set speed. The tundish will run dry.';
  if (S.F.some(f => f.st === 'starved')) return 'The scrap yard is empty and the furnaces have stopped.';
  if (x.oxygen) return 'Melting is slower and uses more electricity without oxygen.';
  if (x.scrap) return 'No scrap is arriving. The heaps cover several days, so speed up time to see the effect.';
  return Twin.bottleneck(S) === 'Caster' ? 'Running normally. The caster sets the pace, and the furnaces are held a little below their fastest cycle.' : Twin.bottleneck(S) === 'Furnaces' ? 'Running normally. The caster could go faster than the furnaces can melt.' : 'Running normally. Furnaces and caster are evenly matched.';
}
function chart(id, col, unit) {
  const el = $(id), W = el.clientWidth, H = 170, L = 46, B = 24, h = S.hist; if (W < 60 || h.length < 2) return;
  const t1 = h[h.length - 1][0], t0 = t1 - 720, top = Math.max(col === 1 ? 600 : 900, ...h.map(d => d[col])), X = t => L + (t - t0) / 720 * (W - L - 6), Y = v => H - B - v / top * (H - B - 14);
  const pts = h.filter(d => d[0] >= t0).map(d => X(d[0]).toFixed(1) + ',' + Y(d[col]).toFixed(1)).join(' '), hv = el.hv;
  let s = [0, .5, 1].map(k => `<path d="M${L} ${Y(k * top)}H${W - 6}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(k * top) + 4}" text-anchor="end">${n0(k * top)}</text>`).join('') + `<text x="${L}" y="${H - 4}">−12 h</text><text x="${W - 6}" y="${H - 4}" text-anchor="end">now, ${unit}</text><polyline points="${pts}" fill="none" stroke="var(--hot)" stroke-width="2" stroke-linejoin="round"/>`;
  if (hv != null) { const t = t0 + (hv - L) / (W - L - 6) * 720, d = h.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a), x = X(d[0]), r = x > W - 130; s += `<path d="M${x} 14V${H - B}" stroke="var(--dim)"/><circle cx="${x}" cy="${Y(d[col])}" r="4" fill="var(--hot)"/><text x="${x + (r ? -8 : 8)}" y="10" text-anchor="${r ? 'end' : 'start'}" style="fill:var(--ink)">${n0(d[col])} ${unit}, ${clock(d[0])}</text>`; }
  el.innerHTML = s;
}
[['c1', 1, 't/h'], ['c2', 2, 't']].forEach(a => { const el = $(a[0]); el.onpointermove = e => { el.hv = e.clientX - el.getBoundingClientRect().left; chart(...a); }; el.onpointerleave = () => { el.hv = null; chart(...a); }; });
let logKey;
function slow() {
  bk = Twin.backupTime(S); const w = what(); if ($('what').textContent !== w) $('what').textContent = w;
  chart('c1', 1, 't/h'); chart('c2', 2, 't'); const k = S.log.length + ':' + (S.log[0] || {}).t + (S.log[0] || {}).msg;
  if (k !== logKey) { logKey = k; $('ev').innerHTML = S.log.map(l => `<p class="${l.hot ? 'hot' : ''}"><span class="m">${clock(l.t)}</span><span>${esc(l.msg)}</span></p>`).join(''); } quick();
}
const limits = k => { const b = Twin.bottleneck(S); return !S.fault.caster && S.casting && (k === 'caster' && b === 'Caster' || k === 'eaf' && b === 'Furnaces'); };
function quick() {
  $('k1').textContent = n10(perDay()) + ' t/day'; $('k2').textContent = n0(Twin.held(S)) + ' t'; $('k3').textContent = Twin.bottleneck(S); $('clock').textContent = clock(S.t) + ' h'; panel();
  lab.querySelectorAll('button').forEach(b => { const k = ST[b.dataset.k]; b.lastElementChild.textContent = k.v() + (view === 'simple' && limits(b.dataset.k) ? ' · sets the pace' : ''); b.classList.toggle('hot', k.h()); });
}
const P1 = 'https://www.primetals.com/en/news/tosyali-orders-eaf-quantum-electric-arc-furnace-secondary-metallurgy-and-continuous-slab-caster-from-primetals-technologies/', P2 = 'https://www.primetals.com/en/news/primetals-technologies-to-supply-second-eaf-quantum-electric-arc-furnace-and-expand-recently-ordered-slab-caster-capacity-for-tosyali-in-turkey/', P3 = 'https://magazine.primetals.com/2024/01/26/the-eaf-quantum-shaping-the-future-of-electric-steelmaking/';
const ln = (u, t) => `<a href="${u}">${t}</a>`;
$('basis').innerHTML = [
  ['Furnaces', '2 × 2 Mt/y, 150 t heats', ln(P2, 'Second furnace order, 2021') + '; ' + ln(P1, 'first order, 2020')], ['Caster', '2 strands, 10 m radius, 225 mm × 900–1,800 mm, 3.4 Mt/y', ln(P2, 'Order, 2021')], ['Top casting speed', '2.6 m/min', ln(P2, '2021 order') + '. The 2020 order said 1.6'], ['Vacuum degassing', 'Twin tanks, 150 t', ln(P1, 'Order, 2020')],
  ['Fastest furnace cycle', '32 min, 290 kWh/t, 30 Nm³/t', ln(P3, 'Supplier’s general table') + ' for this furnace size, not measured at this plant'], ['Normal running', '1.4 m/min at 1,500 mm, ≈10,600 t/day', 'Chosen to match the ≈10,500 t/day planning rate', 1],
  ['Ladles', '6 in circulation, 25 min turnaround', 'Assumed', 1], ['Treatment and moves', '24 min in the tank, 5 min each move', 'Assumed', 1], ['Temperatures', 'Tap 1,650 °C, cast above 1,555 °C, 0.6 °C/min loss', 'Assumed', 1], ['Caster restart', '60 min, 40 t tundish', 'Assumed', 1], ['Yards', '90 kt scrap and 21 kt slabs at the start', 'Assumed', 1], ['Breakdowns in simulations', 'Caster every 3 days for about 45 min, each furnace every 2 days for about 40 min', 'Assumed', 1], ['Yields', '90% scrap to liquid, 97% liquid to slab', 'Assumed', 1]
].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="${r[3] ? 'a' : ''}">${r[2]}</td></tr>`).join('');

// Named parts of the open station, with leader lines
const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), tags = document.createElement('div'); svg.id = 'lead'; tags.id = 'tags'; $('view').insertBefore(svg, lab); $('view').insertBefore(tags, lab); let tagFor;
function partTags(W, H) {
  const list = mode === 'sim' ? simTags() : sel ? plant.parts[sel] || [] : [], tk = list.map(p => p[0] + p[3]).join('|'); if (tagFor !== tk) { tagFor = tk; tags.innerHTML = list.map(p => p[3] ? `<button data-study="${p[3]}">${p[0]}</button>` : `<span class="${mode === 'sim' ? 'r' : ''}">${p[0]}</span>`).join(''); }
  const put = []; let d = '', dots = '';
  list.map((p, i) => { const q = plant.project(p[2]), b = tags.children[i]; return { b, ax: q[0], ay: q[1], ok: q[2] && q[0] > 0 && q[0] < W && q[1] > 60 && q[1] < H, w: b.offsetWidth, h: b.offsetHeight }; }).sort((a, b) => b.ay - a.ay).forEach(q => {
    q.b.style.visibility = q.ok ? '' : 'hidden'; if (!q.ok) return; const x = Math.max(6, Math.min(W - q.w - 6, q.ax - q.w / 2)); let y = q.ay - q.h - 26;
    for (let i = 0; i < 8; i++) { const c = put.find(o => x < o.x + o.w + 6 && x + q.w + 6 > o.x && y < o.y + o.h + 5 && y + q.h + 5 > o.y); if (!c) break; y = c.y - q.h - 6; }
    y = Math.max($('cam').offsetHeight + 18, y); if (put.some(o => x < o.x + o.w + 3 && x + q.w + 3 > o.x && y < o.y + o.h + 3 && y + q.h + 3 > o.y)) { q.b.style.visibility = 'hidden'; return; } put.push({ x, y, w: q.w, h: q.h }); q.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; d += `M${q.ax.toFixed(1)} ${q.ay.toFixed(1)}L${Math.max(x + 6, Math.min(x + q.w - 6, q.ax)).toFixed(1)} ${(y + q.h).toFixed(1)}`; dots += `<circle cx="${q.ax.toFixed(1)}" cy="${q.ay.toFixed(1)}" r="3.5"/>`;
  });
  svg.innerHTML = `<path d="${d}"/>${dots}`;
}
function labels() {
  if (!plant) return; const W = $('view').clientWidth, H = $('view').clientHeight, put = []; partTags(W, H); lab.hidden = !!sel || mode === 'sim'; if (lab.hidden) return;
  [...lab.children].map(b => { const p = plant.project(b.dataset.k); return { b, x: p[0], y: p[1], ok: p[2] && p[0] > -20 && p[0] < W + 20 && p[1] > -20 && p[1] < H + 20, w: b.offsetWidth, h: b.offsetHeight }; }).sort((a, b) => a.y - b.y).forEach(q => {
    q.b.style.visibility = q.ok ? '' : 'hidden'; if (!q.ok) return; let x = Math.max(6, Math.min(W - q.w - 6, q.x - q.w / 2)), y = Math.max($('cam').offsetHeight + 18, q.y - q.h);
    for (let i = 0; i < 8; i++) { const c = put.find(o => x < o.x + o.w + 4 && x + q.w + 4 > o.x && y < o.y + o.h + 4 && y + q.h + 4 > o.y); if (!c) break; y = c.y + c.h + 5; }
    put.push({ x, y, w: q.w, h: q.h }); q.b.style.transform = `translate(${x.toFixed(1)}px,${Math.min(y, H - q.h - 6).toFixed(1)}px)`;
  });
}
// Simulations: list, one study, results in the 3D view
const Z = Studies, res = {}, by = id => Z.STUDIES.find(s => s.id === id), pk = () => { const { scrapIn, mill, ...p } = S.P; return JSON.stringify(p); };
let wk, jobs = 0; const wait = {};
try { wk = new Worker('worker.js'); wk.onmessage = e => { const w = wait[e.data.job]; if (!w) return; if (e.data.pts) { delete wait[e.data.job]; w.ok(e.data.pts); } else w.tick(e.data.i, e.data.n); }; wk.onerror = () => { wk = null; Object.values(wait).forEach(w => w.fail()); }; } catch (e) { wk = null; }
async function local(st, P, tick) { const xs = st.xs(P), pts = [], gap = () => new Promise(r => setTimeout(r, 0)); await gap(); const pre = st.prep ? st.prep(P) : 0; for (let i = 0; i < xs.length; i++) { pts.push({ x: typeof xs[i] === 'number' ? xs[i] : i, y: st.run(P, xs[i], pre) }); tick(i + 1, xs.length); await gap(); } return pts; }
async function runStudy(id) {
  const st = by(id), P = { ...S.P }, key = pk(); if (res[id] && res[id].busy) return; const r = res[id] = { key, busy: true, i: 0, n: 1 }, tick = (i, n) => { r.i = i; r.n = n; const p = $('prog'); if (p && study === id) p.textContent = `Running ${i} of ${n}`; };
  panel(true);
  try { r.pts = wk ? await new Promise((ok, no) => { const job = ++jobs; wait[job] = { ok, tick, fail: no }; wk.postMessage({ id, P, job }); }).catch(() => local(st, P, tick)) : await local(st, P, tick); r.P = P; r.d = st.done(P, r.pts); } catch (e) { console.error(e); r.err = true; }
  r.busy = false; if (mode === 'sim') { panel(true); columns(); }
}
async function runAll() { for (const s of Z.STUDIES) if (!res[s.id] || !res[s.id].d || res[s.id].key !== pk()) await runStudy(s.id); }
function columns() { if (plant) plant.columns(study === 'rank' && res.rank && res.rank.d ? res.rank.d.bars : null); }
function openSim(id) { mode = 'sim'; study = id && by(id) ? id : null; sel = null; sync(); if (plant) plant.focus(study && by(study).view || 'works'); columns(); panel(true); $('side').scrollTop = 0; if (study && !(res[study] && (res[study].busy || res[study].d && res[study].key === pk()))) runStudy(study); }
const pin = s => plant.at ? plant.at[s.id] : s.at;
function simTags() {
  if (!study) return Z.STUDIES.map(s => [s.n, '', pin(s), s.id]); const r = res[study], d = r && r.d;
  if (study === 'rank') return d ? d.bars.filter((b, i) => !i || b.y > 5).map(b => [b.y > 5 ? `${b.n}: +${n10(b.y)} t/day` : 'No single change adds output', '', b.top || b.at]) : [['Running…', '', pin(by(study))]];
  return [[d ? d.tag : 'Running…', '', pin(by(study))]];
}
function simClick(b) {
  const d = b.dataset; if (d.sim === 'open') openSim(null); else if (d.sim === 'plant') pick(null); else if (d.sim === 'all') runAll(); else if (d.sim === 'again') runStudy(study); else if (d.study) openSim(d.study);
  else if (d.sim === 'apply') { const r = res[study], st = by(study); if (study === 'rank') { const l = Z.LEVERS.find(l => l.id === r.d.bars[0].id); Object.entries(l.d(S.P)).forEach(([k, v]) => S.P[k] = Math.min(+$(k).max, Math.max(+$(k).min, +v.toFixed(2)))); } else Object.assign(S.P, r.d.set || { [st.key]: r.d.best }); Twin.log(S, 'Applied from simulation: ' + st.n.toLowerCase()); sync(); slow(); panel(true); }
  else return false; const f = $('side').querySelector('button'); if (f && !d.sim) f.focus({ preventScroll: true }); return true;
}
tags.onclick = e => { const b = e.target.closest('button'); if (b) openSim(b.dataset.study); };
$('simb').onclick = () => mode === 'sim' ? pick(null) : openSim(null);
const same = (st, r) => st.id === 'rank' ? false : r.d.set ? Object.keys(r.d.set).every(k => S.P[k] === r.d.set[k]) : S.P[st.key] === r.d.best;
function simPanel(force) {
  const r = study && res[study], stale = r && r.d && r.key !== pk(), key = [study, stale, r && r.busy, r && !!r.d, Z.STUDIES.map(s => res[s.id] && res[s.id].d ? res[s.id].d.tag + (res[s.id].key === pk()) : '').join()].join('|'); if (!force && key === simKey) return; simKey = key; built = null; let h;
  if (!study) h = `<button id="back" class="m" data-sim="plant">← Back to the whole chain</button><h2>Simulations</h2><p>Each one runs the model many times on a copy with one thing changed. Start with the first: it shows where a gain is possible at all.</p><div class="bt" style="margin:14px 0"><button class="go" data-study="rank">Where is the gain?</button><button data-sim="all">Run all ${Z.STUDIES.length}</button></div>
<h3 class="m">Ready to run</h3>${Z.STUDIES.map(s => { const q = res[s.id]; return `<button class="row" data-study="${s.id}">${s.n}<small>${q && q.busy ? 'Running…' : q && q.d ? q.d.tag + (q.key === pk() ? '' : ' (old settings)') : ''}</small></button>`; }).join('')}
<h3 class="m">Needs plant data first</h3><div class="nx">${Z.NEXT.map(x => `<p><b>${x.n}.</b> ${x.t}<br><span class="m" style="text-transform:none">Needs: ${x.d}</span></p>`).join('')}</div>`;
  else {
    const st = by(study), d = r && r.d, i = Z.STUDIES.indexOf(st), nx = Z.STUDIES[(i + 1) % Z.STUDIES.length], can = d && !stale && (study === 'rank' ? d.bars[0].y >= 20 : (d.set || d.best != null) && !same(st, r));
    h = `<button id="back" class="m" data-sim="open">← All simulations</button><h2>${st.n}</h2><p>${st.q}</p>` + (d ? `${stale ? '<p class="m o" style="text-transform:none;margin-top:12px">Settings have changed since this run.</p><button class="go" data-sim="again" style="margin-top:8px">Run again</button>' : ''}<p class="find">${d.find}</p>${d.bars ? bars(d, st) : '<div class="sc"><svg id="sc" role="img"></svg></div>'}<div class="bt" style="margin-top:16px">${can ? `<button class="go" data-sim="apply">${study === 'rank' ? 'Apply the top change' : d.set ? 'Match them in the twin' : `Set the twin to ${st.key === 'ladles' ? d.best + ' ladles' : U[st.key](d.best)}`}</button>` : ''}<button data-study="${nx.id}">Next: ${nx.n}</button></div>` : `<p id="prog" class="m" style="text-transform:none;margin-top:18px">${r && r.err ? 'This run failed. Go back and open it again.' : 'Running…'}</p>`)
      + `<h3 class="m">What it leaves out</h3><p>${st.not}</p>${st.stops ? `<h3 class="m">Breakdowns assumed</h3><p>${Z.STOPS.days} days, with the caster stopping every ${Z.STOPS.casterEvery} days for about ${Z.STOPS.casterFor} minutes and each furnace every ${Z.STOPS.furnaceEvery} days for about ${Z.STOPS.furnaceFor}. Every run faces the same stops.</p>` : ''}`;
  }
  $('side').innerHTML = h; if ($('sc')) curve(by(study), r);
}
const bars = (d, st) => { const m = Math.max(1, ...d.bars.map(b => b.y)); return `<div class="bars">${d.bars.map(b => `<div><p><span>${b.n}</span><span class="m" style="text-transform:none;white-space:nowrap">${d.abs ? n0(b.y) : b.y > 5 ? '+' + n10(b.y) : 'no gain'}</span></p><i style="width:${Math.max(0, b.y / m * 100)}%"></i></div>`).join('')}<p class="m" style="text-transform:none">${st.unit}</p></div>`; };
function curve(st, r) {
  const el = $('sc'), W = el.clientWidth, H = 190, L = 52, B = 40, p = r.pts, x0 = p[0].x, x1 = p[p.length - 1].x, top = (t => { const s = 10 ** Math.floor(Math.log10(t)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(k => k * s).find(v => v >= t); })(Math.max(1, ...p.map(a => a.y))), X = x => L + (x - x0) / (x1 - x0) * (W - L - 8), Y = y => H - B - y / top * (H - B - 22), f = x => st.x === 'm/min' ? x.toFixed(1) : n0(x), now = st.key && r.P[st.key], mk = r.d.best != null ? r.d.best : r.d.mark;
  el.setAttribute('aria-label', `${st.unit} against ${st.x}. ${r.d.tag}`);
  const dot = (x, c, t, dy) => { const q = p.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), cx = X(q.x); return `<circle cx="${cx}" cy="${Y(q.y)}" r="5" fill="${c}" stroke="var(--bg)" stroke-width="1.5"/><text x="${Math.max(L + 18, Math.min(W - 24, cx))}" y="${Y(q.y) + dy}" text-anchor="middle" style="fill:${c}">${t}</text>`; };
  el.innerHTML = [0, .5, 1].map(k => `<path d="M${L} ${Y(k * top)}H${W - 8}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(k * top) + 4}" text-anchor="end">${n0(k * top)}</text>`).join('') + `<text x="0" y="10">${st.unit}</text><text x="${L}" y="${H - 20}">${f(x0)}</text><text x="${W - 8}" y="${H - 20}" text-anchor="end">${f(x1)} ${st.x}</text><polyline points="${p.map(a => X(a.x).toFixed(1) + ',' + Y(a.y).toFixed(1)).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="2.5" stroke-linejoin="round"/>` + (now != null && now !== mk ? dot(now, 'var(--ink)', 'now', 22) : '') + (mk != null ? dot(mk, 'var(--hot)', mk === now ? 'now, best' : r.d.best != null ? 'best' : 'limit', -11) : '');
}
let last = 0, a1 = 0, a2 = 0, frames = 0;
function frame(dt) { if (!paused) Twin.advance(S, Math.max(0.001, dt * speed)); if (plant) { plant.update(S, dt, !paused); labels(); } }
function loop(now) { const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (!window.STOP) { frame(dt); if (now - a1 > 200) { a1 = now; quick(); } if (now - a2 > 1500) { a2 = now; slow(); } } requestAnimationFrame(loop); }
window.twinTest = { useView, openSim, runAll, res, frame, slow, sync, pick, get S() { return S; }, set S(v) { S = v; } };
function start(d) { if (d && d.S) { S = d.S; S.P = Object.assign(Twin.defaults(), S.P); if (d.view === 'detailed' && plant) { try { useView('detailed'); } catch (e) { console.error(e); useView('simple'); } } speed = d.speed || 1; paused = !!d.paused; } sync(); slow(); if (d && d.mode === 'sim') openSim(d.study); else if (d && d.sel) pick(d.sel); requestAnimationFrame(loop); }
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S, speed, paused, sel, mode, study, view }));
hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
}
