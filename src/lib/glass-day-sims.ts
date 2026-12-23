export const DAY_MIN = 1440;

const series = () => new Float32Array(DAY_MIN);
const inWindow = (m: number, span: readonly [number, number], on: boolean) => on && m >= span[0] && m < span[1];

export const batchEvents = { mixer: [9 * 60, 11 * 60] as const, cullet: [15 * 60, 17 * 60] as const };
export type BatchScenario = { culletShare: number; mixerHold: boolean; culletHold: boolean };
export const defaultBatchScenario: BatchScenario = { culletShare: 25, mixerHold: false, culletHold: false };

export type BatchPlan = {
  scenario: BatchScenario;
  batch: Float32Array;
  mixed: Float32Array;
  silo: Float32Array;
  cullet: Float32Array;
  feeding: Float32Array;
  kpis: { batch: number; heldMin: number; minSilo: number };
};

export function buildBatchPlan(s: BatchScenario): BatchPlan {
  const plan: BatchPlan = {
    scenario: s,
    batch: series(),
    mixed: series(),
    silo: series(),
    cullet: series(),
    feeding: series(),
    kpis: { batch: 0, heldMin: 0, minSilo: 9999 },
  };
  const rate = 700 / DAY_MIN;
  let made = 0;
  let silo = 420;
  let cullet = 180;
  let held = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const hold = inWindow(m, batchEvents.mixer, s.mixerHold) || inWindow(m, batchEvents.cullet, s.culletHold);
    plan.feeding[m] = hold ? 0 : 1;
    if (hold) {
      held += 1;
      silo = Math.min(700, silo + 0.15);
    } else {
      made += rate;
      silo = Math.max(80, silo - rate * (1 - s.culletShare / 100) * 0.4);
      cullet = Math.max(40, cullet - rate * (s.culletShare / 100) * 0.3 + rate * 0.12);
    }
    plan.batch[m] = silo;
    plan.mixed[m] = made;
    plan.silo[m] = silo;
    plan.cullet[m] = cullet;
    plan.kpis.minSilo = Math.min(plan.kpis.minSilo, silo);
  }
  plan.kpis.batch = made;
  plan.kpis.heldMin = held;
  return plan;
}

export function batchAlerts(plan: BatchPlan, m: number) {
  const out: string[] = [];
  if (plan.feeding[m] === 0 && inWindow(m, batchEvents.mixer, plan.scenario.mixerHold)) out.push("The mixer is held. The furnace keeps melting from the day bin.");
  if (plan.feeding[m] === 0 && inWindow(m, batchEvents.cullet, plan.scenario.culletHold)) out.push("Cullet feed is held. The batch recipe is short of recycled glass.");
  if (plan.silo[m] < 120) out.push("The mixed-batch day bin is low.");
  return out;
}

export const furnaceEvents = { boost: [10 * 60, 13 * 60] as const, reverse: [16 * 60, 16 * 60 + 40] as const };
export type FurnaceScenario = { pull: number; boostOut: boolean; reversalHold: boolean };
export const defaultFurnaceScenario: FurnaceScenario = { pull: 700, boostOut: false, reversalHold: false };

export type FurnacePlan = {
  scenario: FurnaceScenario;
  pull: Float32Array;
  made: Float32Array;
  crown: Float32Array;
  boost: Float32Array;
  firing: Float32Array;
  kpis: { glass: number; slowMin: number; minCrown: number };
};

export function buildFurnacePlan(s: FurnaceScenario): FurnacePlan {
  const plan: FurnacePlan = {
    scenario: s,
    pull: series(),
    made: series(),
    crown: series(),
    boost: series(),
    firing: series(),
    kpis: { glass: 0, slowMin: 0, minCrown: 9999 },
  };
  let made = 0;
  let slow = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const boost = inWindow(m, furnaceEvents.boost, s.boostOut) ? 0 : 1;
    const firing = inWindow(m, furnaceEvents.reverse, s.reversalHold) ? 0.85 : 1;
    const factor = (boost ? 1 : 0.92) * firing;
    if (factor < 1) slow += 1;
    const rate = (s.pull / DAY_MIN) * factor;
    made += rate;
    plan.pull[m] = rate * DAY_MIN;
    plan.made[m] = made;
    plan.crown[m] = 1540 - (1 - factor) * 40;
    plan.boost[m] = boost;
    plan.firing[m] = firing;
    plan.kpis.minCrown = Math.min(plan.kpis.minCrown, plan.crown[m]);
  }
  plan.kpis.glass = made;
  plan.kpis.slowMin = slow;
  return plan;
}

export function furnaceAlerts(plan: FurnacePlan, m: number) {
  const out: string[] = [];
  if (plan.boost[m] === 0) out.push("Electric boost is out. The furnace is slowed, not stopped.");
  if (plan.firing[m] < 1) out.push("A regenerator reversal is held. Crown temperature eases and pull is trimmed.");
  return out;
}

export const floatEvents = { ribbon: [11 * 60, 13 * 60] as const, lehr: [17 * 60, 18 * 60] as const };
export type FloatScenario = { thickness: number; ribbonBreak: boolean; lehrHold: boolean };
export const defaultFloatScenario: FloatScenario = { thickness: 4, ribbonBreak: false, lehrHold: false };

export type FloatPlan = {
  scenario: FloatScenario;
  ribbon: Float32Array;
  formed: Float32Array;
  bath: Float32Array;
  lehr: Float32Array;
  speed: Float32Array;
  kpis: { ribbon: number; lostMin: number; speed: number };
};

export function ribbonSpeed(pull: number, thicknessMm: number) {
  return pull / 1440 / (2.5 * 3.21 * (thicknessMm / 1000));
}

export function buildFloatPlan(s: FloatScenario): FloatPlan {
  const plan: FloatPlan = {
    scenario: s,
    ribbon: series(),
    formed: series(),
    bath: series(),
    lehr: series(),
    speed: series(),
    kpis: { ribbon: 0, lostMin: 0, speed: ribbonSpeed(700, s.thickness) },
  };
  let formed = 0;
  let lost = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const broken = inWindow(m, floatEvents.ribbon, s.ribbonBreak);
    const held = inWindow(m, floatEvents.lehr, s.lehrHold);
    const running = broken ? 0 : 1;
    if (!running) lost += 1;
    const rate = running ? 700 / DAY_MIN : 0;
    formed += rate;
    plan.ribbon[m] = running;
    plan.formed[m] = formed;
    plan.bath[m] = broken ? 0.2 : 1;
    plan.lehr[m] = held ? 0.4 : running;
    plan.speed[m] = running ? ribbonSpeed(700, s.thickness) : 0;
  }
  plan.kpis.ribbon = formed;
  plan.kpis.lostMin = lost;
  return plan;
}

export function floatAlerts(plan: FloatPlan, m: number) {
  const out: string[] = [];
  if (plan.ribbon[m] === 0) out.push("The ribbon is broken. Glass still leaves the furnace and goes to cullet until the bath is restrung.");
  if (plan.lehr[m] < 1 && plan.ribbon[m] === 1) out.push("The lehr is held. Ribbon speed is cut so the cooling curve can recover.");
  return out;
}

export const coldEvents = { cutter: [8 * 60, 10 * 60] as const, scanner: [14 * 60, 15 * 60] as const };
export type ColdScenario = { yieldPct: number; cutterStop: boolean; scannerHold: boolean };
export const defaultColdScenario: ColdScenario = { yieldPct: 84, cutterStop: false, scannerHold: false };

export type ColdPlan = {
  scenario: ColdScenario;
  prime: Float32Array;
  cullet: Float32Array;
  cutting: Float32Array;
  yield: Float32Array;
  kpis: { prime: number; cullet: number; stopMin: number };
};

export function buildColdPlan(s: ColdScenario): ColdPlan {
  const plan: ColdPlan = {
    scenario: s,
    prime: series(),
    cullet: series(),
    cutting: series(),
    yield: series(),
    kpis: { prime: 0, cullet: 0, stopMin: 0 },
  };
  let prime = 0;
  let cullet = 0;
  let stop = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const stopped = inWindow(m, coldEvents.cutter, s.cutterStop);
    const scan = inWindow(m, coldEvents.scanner, s.scannerHold);
    const y = stopped ? 0 : scan ? Math.max(50, s.yieldPct - 18) : s.yieldPct;
    if (stopped) stop += 1;
    const glass = 700 / DAY_MIN;
    prime += glass * (y / 100);
    cullet += glass * (1 - y / 100);
    plan.prime[m] = prime;
    plan.cullet[m] = cullet;
    plan.cutting[m] = stopped ? 0 : 1;
    plan.yield[m] = y;
  }
  plan.kpis.prime = prime;
  plan.kpis.cullet = cullet;
  plan.kpis.stopMin = stop;
  return plan;
}

export function coldAlerts(plan: ColdPlan, m: number) {
  const out: string[] = [];
  if (plan.cutting[m] === 0) out.push("The cutting bridge is stopped. Ribbon that cannot be cut returns as cullet.");
  if (plan.yield[m] < plan.scenario.yieldPct) out.push("The defect scanner is holding plates. Yield is down until the scan is released.");
  return out;
}

export const finishEvents = { coater: [9 * 60, 12 * 60] as const, autoclave: [15 * 60, 17 * 60] as const };
export type FinishScenario = { coatedShare: number; coaterStop: boolean; autoclaveHold: boolean };
export const defaultFinishScenario: FinishScenario = { coatedShare: 40, coaterStop: false, autoclaveHold: false };

export type FinishPlan = {
  scenario: FinishScenario;
  coated: Float32Array;
  laminated: Float32Array;
  shipped: Float32Array;
  coater: Float32Array;
  autoclave: Float32Array;
  kpis: { coated: number; laminated: number; shipped: number };
};

export function buildFinishPlan(s: FinishScenario): FinishPlan {
  const plan: FinishPlan = {
    scenario: s,
    coated: series(),
    laminated: series(),
    shipped: series(),
    coater: series(),
    autoclave: series(),
    kpis: { coated: 0, laminated: 0, shipped: 0 },
  };
  let coated = 0;
  let laminated = 0;
  let shipped = 0;
  const prime = (700 * 0.84) / DAY_MIN;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const coater = inWindow(m, finishEvents.coater, s.coaterStop) ? 0 : 1;
    const auto = inWindow(m, finishEvents.autoclave, s.autoclaveHold) ? 0 : 1;
    coated += prime * (s.coatedShare / 100) * coater;
    laminated += prime * 0.2 * auto;
    shipped += prime * (1 - s.coatedShare / 100 - 0.2) + prime * (s.coatedShare / 100) * coater + prime * 0.2 * auto;
    plan.coated[m] = coated;
    plan.laminated[m] = laminated;
    plan.shipped[m] = shipped;
    plan.coater[m] = coater;
    plan.autoclave[m] = auto;
  }
  plan.kpis.coated = coated;
  plan.kpis.laminated = laminated;
  plan.kpis.shipped = shipped;
  return plan;
}

export function finishAlerts(plan: FinishPlan, m: number) {
  const out: string[] = [];
  if (plan.coater[m] === 0) out.push("The coater is stopped. Clear and laminated packs can still leave the yard.");
  if (plan.autoclave[m] === 0) out.push("The autoclave cycle is held. Laminated packs wait in the cleanroom.");
  return out;
}
