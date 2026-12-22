export const DAY_MIN = 1440;
export const POTS = 300;
export const POTS_PER_LINE = 150;
export const ANODES_PER_POT = 20;
export const ANODE_CHANGE_MIN = 15;
export const TAP_MIN = 4;
export const AE_MIN = 2;
export const CRUCIBLE_T = 8;
export const CE = 0.94;
export const POT_VOLTS = 4.15;
export const AE_VOLTS = 30;
export const BATH_NORMAL = 960;
export const BATH_RISK = 945;
export const ALUMINA_PER_METAL = 1.92;
export const ANODE_SUPPLY_PER_DAY = 200;

const KG_PER_KA_H = 0.3356;

export const smeltEvents = {
  outage: [9 * 60, 10 * 60 + 45] as const,
  curtail: [17 * 60, 21 * 60] as const,
  feeder: [13 * 60, 17 * 60] as const,
  feederPots: [150, 200] as const,
};

export type SmeltScenario = {
  amperage: number;
  potsOut: number;
  anodeLife: number;
  outage: boolean;
  curtail: boolean;
  feederFault: boolean;
};

export const defaultSmeltScenario: SmeltScenario = { amperage: 420, potsOut: 6, anodeLife: 30, outage: false, curtail: false, feederFault: false };

export type PotEvent = { pot: number; start: number; end: number };
export type Crucible = { at: number; pots: number[] };

export type SmeltPlan = {
  scenario: SmeltScenario;
  out: Set<number>;
  current: Float32Array;
  power: Float32Array;
  bath: Float32Array;
  metal: Float32Array;
  tapped: Float32Array;
  anodeStock: Float32Array;
  alumina: Float32Array;
  anodeEffects: PotEvent[];
  anodeChanges: PotEvent[];
  taps: PotEvent[];
  crucibles: Crucible[];
  kpis: { metal: number; planned: number; mwhPerT: number; anodeEffects: number; anodeChanges: number; crucibles: number; minBath: number };
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function currentFactor(s: SmeltScenario, m: number) {
  if (s.outage && m >= smeltEvents.outage[0] && m < smeltEvents.outage[1]) return 0;
  if (s.curtail && m >= smeltEvents.curtail[0] && m < smeltEvents.curtail[1]) return 0.85;
  return 1;
}

export function buildSmeltPlan(s: SmeltScenario): SmeltPlan {
  const out = new Set<number>(Array.from({ length: s.potsOut }, (_, i) => Math.round(((i + 0.5) * POTS) / Math.max(1, s.potsOut)) % POTS));
  const live = POTS - out.size;
  const series = () => new Float32Array(DAY_MIN);
  const current = series();
  const power = series();
  const bath = series();
  const metal = series();
  const tapped = series();
  const anodeStock = series();
  const alumina = series();
  const anodeEffects: PotEvent[] = [];
  const anodeChanges: PotEvent[] = [];
  const taps: PotEvent[] = [];
  const crucibles: Crucible[] = [];
  const rand = rng(7);

  const perPotPerMin = (kA: number) => (KG_PER_KA_H * kA * CE) / 60 / 1000;
  const changesPerDay = (live * ANODES_PER_POT) / s.anodeLife / 2;
  const changeEvery = DAY_MIN / changesPerDay;
  const tapEvery = DAY_MIN / live;
  const livePots = Array.from({ length: POTS }, (_, i) => i).filter((i) => !out.has(i));
  const potMetal = new Float32Array(POTS).fill(perPotPerMin(s.amperage) * DAY_MIN * 0.5);

  let made = 0;
  let tappedT = 0;
  let temp = BATH_NORMAL;
  let anodes = 120;
  let silo = 15_000;
  let nextChange = 0;
  let changeIdx = 0;
  let nextTap = 0;
  let tapIdx = 0;
  let crucible = 0;
  let cruciblePots: number[] = [];
  let lastRestore = -1;
  let energy = 0;

  for (let m = 0; m < DAY_MIN; m += 1) {
    const f = currentFactor(s, m);
    if (m > 0 && f > 0 && currentFactor(s, m - 1) === 0) lastRestore = m;
    const kA = s.amperage * f;
    const rate = perPotPerMin(kA);
    for (const p of livePots) potMetal[p] += rate;
    made += rate * live;
    silo -= rate * live * ALUMINA_PER_METAL;
    silo += (s.amperage * KG_PER_KA_H * CE * 24 * live * ALUMINA_PER_METAL) / 1000 / DAY_MIN;

    temp = f === 0 ? temp - 0.15 : Math.min(BATH_NORMAL, temp + 0.08);

    const feeder = s.feederFault && m >= smeltEvents.feeder[0] && m < smeltEvents.feeder[1];
    const afterRestore = lastRestore >= 0 && m - lastRestore < 120;
    let aeVolts = 0;
    if (f > 0) {
      for (const p of livePots) {
        let pr = 0.12 / DAY_MIN;
        if (feeder && p >= smeltEvents.feederPots[0] && p < smeltEvents.feederPots[1]) pr *= 25;
        if (afterRestore) pr *= 6;
        if (rand() < pr) anodeEffects.push({ pot: p, start: m, end: m + AE_MIN });
      }
      aeVolts = anodeEffects.filter((e) => e.start <= m && e.end > m).length * (AE_VOLTS - POT_VOLTS);
    }

    if (m >= nextChange) {
      nextChange += changeEvery;
      if (anodes >= 2) {
        const pot = livePots[(changeIdx * 37) % livePots.length];
        changeIdx += 1;
        anodes -= 2;
        anodeChanges.push({ pot, start: m, end: m + ANODE_CHANGE_MIN });
      }
    }
    anodes += ANODE_SUPPLY_PER_DAY / DAY_MIN;

    if (m >= nextTap && f > 0) {
      nextTap += tapEvery;
      const pot = livePots[tapIdx % livePots.length];
      tapIdx += 1;
      const t = potMetal[pot];
      potMetal[pot] = 0;
      taps.push({ pot, start: m, end: m + TAP_MIN });
      crucible += t;
      cruciblePots.push(pot);
      tappedT += t;
      if (crucible >= CRUCIBLE_T) {
        crucibles.push({ at: m + TAP_MIN, pots: cruciblePots });
        crucible -= CRUCIBLE_T;
        cruciblePots = [];
      }
    }

    const mw = (live * POT_VOLTS * kA + aeVolts * kA) / 1000;
    energy += mw / 60;
    current[m] = kA;
    power[m] = mw;
    bath[m] = temp;
    metal[m] = made;
    tapped[m] = tappedT;
    anodeStock[m] = anodes;
    alumina[m] = silo;
  }

  const planned = perPotPerMin(s.amperage) * live * DAY_MIN;
  return {
    scenario: s,
    out,
    current,
    power,
    bath,
    metal,
    tapped,
    anodeStock,
    alumina,
    anodeEffects,
    anodeChanges,
    taps,
    crucibles,
    kpis: {
      metal: made,
      planned,
      mwhPerT: energy / made,
      anodeEffects: anodeEffects.length,
      anodeChanges: anodeChanges.length,
      crucibles: crucibles.length,
      minBath: Math.min(...bath),
    },
  };
}

export function smeltAlerts(plan: SmeltPlan, m: number): string[] {
  const s = plan.scenario;
  const out: string[] = [];
  const f = currentFactor(s, m);
  if (f === 0) out.push(`Power interruption: line current at zero. Bath at ${plan.bath[m].toFixed(0)} °C and falling; the potline has two to three hours before pots start to freeze.`);
  else if (plan.bath[m] < BATH_NORMAL - 1) out.push(`Current restored, pots reheating (bath ${plan.bath[m].toFixed(0)} °C). Expect a burst of anode effects while alumina feeding catches up.`);
  if (f > 0 && f < 1) out.push("Grid curtailment: line current cut by 15% at the grid operator's request. Metal output drops in proportion.");
  if (s.feederFault && m >= smeltEvents.feeder[0] && m < smeltEvents.feeder[1]) out.push(`Alumina point feeders blocked on pots ${smeltEvents.feederPots[0] + 1}–${smeltEvents.feederPots[1]}: alumina runs low in the bath and anode effects multiply.`);
  const ae = plan.anodeEffects.filter((e) => e.start <= m && e.start > m - 60).length;
  if (ae >= 4) out.push(`${ae} anode effects in the last hour: each one is a voltage spike and a release of PFC greenhouse gases.`);
  return out;
}
