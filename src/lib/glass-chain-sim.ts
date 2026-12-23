export const HORIZON_DAYS = 60;

/** Planning rates for a mid-size float works. Not a named plant. */
export const PULL = 700;
export const RAW_PER_T = 1.18;
export const YIELD = 84;
export const CULLET_SHARE = 25;
export const COATED_SHARE = 40;
export const LAMINATE_SHARE = 20;
export const COATER_CAP = 400;
export const LAMINATE_CAP = 220;

export const caps = {
  raw: 24_000,
  cullet: 10_000,
  jumbo: 8_000,
} as const;

export const windows = {
  rawDelay: [10, 16],
  furnaceSlow: [22, 28],
  yieldDrop: [36, 39],
  coaterStop: [48, 52],
} as const;

export type GlassChainScenario = {
  pull: number;
  culletShare: number;
  coatedShare: number;
  rawDelay: boolean;
  furnaceSlow: boolean;
  yieldDrop: boolean;
  coaterStop: boolean;
};

export const defaultGlassChainScenario: GlassChainScenario = {
  pull: PULL,
  culletShare: CULLET_SHARE,
  coatedShare: COATED_SHARE,
  rawDelay: false,
  furnaceSlow: false,
  yieldDrop: false,
  coaterStop: false,
};

export type GlassChainDay = {
  day: number;
  rawIn: number;
  rawStock: number;
  culletStock: number;
  pulled: number;
  prime: number;
  jumboStock: number;
  coated: number;
  laminated: number;
  shipped: number;
  furnaceFactor: number;
  yield: number;
};

export type GlassChainPlan = {
  scenario: GlassChainScenario;
  days: GlassChainDay[];
  kpis: {
    pulled: number;
    prime: number;
    shipped: number;
    lostPull: number;
    minRawDays: number;
    peakJumbo: number;
    coaterDownDays: number;
  };
};

const inWindow = (d: number, [a, b]: readonly [number, number]) => d >= a && d < b;

export function rawNeed(pull: number, culletShare: number) {
  return pull * (1 - culletShare / 100) * RAW_PER_T;
}

export function culletNeed(pull: number, culletShare: number) {
  return pull * (culletShare / 100);
}

export function buildGlassChainPlan(s: GlassChainScenario): GlassChainPlan {
  let rawStock = 3_200;
  let culletStock = 2_400;
  let jumboStock = 1_200;
  const days: GlassChainDay[] = [];

  for (let d = 0; d < HORIZON_DAYS; d += 1) {
    const rawIn = s.rawDelay && inWindow(d, windows.rawDelay) ? 0 : rawNeed(PULL, CULLET_SHARE);
    rawStock = Math.min(caps.raw, rawStock + rawIn);
    const externalCullet = Math.max(0, culletNeed(PULL, CULLET_SHARE) - PULL * (1 - YIELD / 100));
    culletStock = Math.min(caps.cullet, culletStock + externalCullet);

    const furnaceFactor = s.furnaceSlow && inWindow(d, windows.furnaceSlow) ? 0.7 : 1;
    const want = s.pull * furnaceFactor;
    const rawLimit = rawStock / ((1 - s.culletShare / 100) * RAW_PER_T || 1);
    const culletLimit = s.culletShare > 0 ? culletStock / (s.culletShare / 100) : want;
    const pulled = Math.max(0, Math.min(want, rawLimit, culletLimit));
    rawStock -= rawNeed(pulled, s.culletShare);
    culletStock -= culletNeed(pulled, s.culletShare);

    const yieldPct = s.yieldDrop && inWindow(d, windows.yieldDrop) ? 60 : YIELD;
    const prime = pulled * (yieldPct / 100);
    culletStock = Math.min(caps.cullet, culletStock + pulled - prime);
    jumboStock = Math.min(caps.jumbo, jumboStock + prime);

    const coaterOn = !(s.coaterStop && inWindow(d, windows.coaterStop));
    const coatedWant = prime * (s.coatedShare / 100);
    const laminateWant = prime * (LAMINATE_SHARE / 100);
    const coated = coaterOn ? Math.min(jumboStock, coatedWant, COATER_CAP) : 0;
    jumboStock -= coated;
    const laminated = Math.min(jumboStock, laminateWant, LAMINATE_CAP);
    jumboStock -= laminated;
    const clear = Math.min(jumboStock, Math.max(0, prime - coatedWant - laminateWant));
    jumboStock -= clear;
    const catchUp = coaterOn ? Math.min(Math.max(0, jumboStock - 1_200), Math.max(0, COATER_CAP - coated)) : 0;
    jumboStock -= catchUp;

    days.push({
      day: d,
      rawIn,
      rawStock,
      culletStock,
      pulled,
      prime,
      jumboStock,
      coated: coated + catchUp,
      laminated,
      shipped: clear + coated + catchUp + laminated,
      furnaceFactor,
      yield: yieldPct,
    });
  }

  const pulled = days.reduce((sum, d) => sum + d.pulled, 0);
  return {
    scenario: s,
    days,
    kpis: {
      pulled,
      prime: days.reduce((sum, d) => sum + d.prime, 0),
      shipped: days.reduce((sum, d) => sum + d.shipped, 0),
      lostPull: s.pull * HORIZON_DAYS - pulled,
      minRawDays: Math.min(...days.map((d) => d.rawStock / Math.max(1, rawNeed(s.pull, s.culletShare)))),
      peakJumbo: Math.max(...days.map((d) => d.jumboStock)),
      coaterDownDays: days.filter((d) => d.coated === 0 && d.prime > 0).length,
    },
  };
}

export function glassChainAlerts(plan: GlassChainPlan, d: number) {
  const day = plan.days[d];
  const s = plan.scenario;
  const out: string[] = [];
  const rawDays = day.rawStock / Math.max(1, rawNeed(s.pull, s.culletShare));
  if (s.rawDelay && inWindow(d, windows.rawDelay)) out.push("Raw-material deliveries are held. The batch house is drawing the silos down.");
  if (rawDays < 4) out.push(`Raw-material cover is ${rawDays.toFixed(1)} days. The furnace pull is the constraint.`);
  if (s.furnaceSlow && inWindow(d, windows.furnaceSlow)) out.push("The furnace is slowed, not stopped. Pull to the tin bath drops with it.");
  if (s.yieldDrop && inWindow(d, windows.yieldDrop)) out.push("A thickness transition is running. Cold-end yield is down and return cullet is up.");
  if (day.jumboStock > 2_000) out.push("Jumbo stock is high. Coating or laminating is behind the cold end.");
  if (s.coaterStop && inWindow(d, windows.coaterStop)) out.push("The coater is stopped. Clear and laminated packs can still ship; coated packs wait.");
  if (day.culletStock < 800) out.push("Cullet stock is thin against the batch.");
  return out;
}
