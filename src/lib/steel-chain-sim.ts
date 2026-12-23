export const HORIZON_DAYS = 60;

/** Planning rates for a mid-size integrated works. Not a named plant. */
export const HM_RATE = 4500;
export const ORE_PER_HM = 1.55;
export const COKE_PER_HM = 0.38;
export const STEEL_YIELD = 0.92;
export const SLAB_YIELD = 0.97;
export const HSM_CAP = 4900;
export const FINISH_CAP = 2200;

export const caps = {
  ore: 180_000,
  coke: 40_000,
  hotMetal: 8_000,
  slab: 25_000,
  coil: 18_000,
} as const;

export const windows = {
  oreDelay: [10, 16],
  bfSlow: [22, 28],
  casterStop: [36, 39],
  millOutage: [48, 52],
} as const;

export type SteelChainScenario = {
  hmRate: number;
  scrapShare: number;
  coldShare: number;
  oreDelay: boolean;
  bfSlow: boolean;
  casterStop: boolean;
  millOutage: boolean;
};

export const defaultSteelChainScenario: SteelChainScenario = {
  hmRate: HM_RATE,
  scrapShare: 18,
  coldShare: 40,
  oreDelay: false,
  bfSlow: false,
  casterStop: false,
  millOutage: false,
};

export type SteelChainDay = {
  day: number;
  oreIn: number;
  oreStock: number;
  cokeStock: number;
  hotMetal: number;
  hmStock: number;
  steel: number;
  slab: number;
  slabStock: number;
  hsm: number;
  coilStock: number;
  finished: number;
  shipped: number;
  bfFactor: number;
};

export type SteelChainPlan = {
  scenario: SteelChainScenario;
  days: SteelChainDay[];
  kpis: {
    hotMetal: number;
    steel: number;
    coils: number;
    shipped: number;
    lostHotMetal: number;
    minOreDays: number;
    peakSlab: number;
    casterDownDays: number;
  };
};

const inWindow = (d: number, [a, b]: readonly [number, number]) => d >= a && d < b;

export function buildSteelChainPlan(s: SteelChainScenario): SteelChainPlan {
  let oreStock = 70_000;
  let cokeStock = 16_000;
  let hmStock = 2_400;
  let slabStock = 6_000;
  let coilStock = 4_000;
  const days: SteelChainDay[] = [];

  for (let d = 0; d < HORIZON_DAYS; d += 1) {
    const oreIn = s.oreDelay && inWindow(d, windows.oreDelay) ? 0 : 7_000;
    oreStock = Math.min(caps.ore, oreStock + oreIn);
    cokeStock = Math.min(caps.coke, cokeStock + 1_720);

    const bfFactor = s.bfSlow && inWindow(d, windows.bfSlow) ? 0.6 : 1;
    const want = s.hmRate * bfFactor;
    const hotMetal = Math.max(0, Math.min(want, oreStock / ORE_PER_HM, cokeStock / COKE_PER_HM, caps.hotMetal - hmStock));
    oreStock -= hotMetal * ORE_PER_HM;
    cokeStock -= hotMetal * COKE_PER_HM;
    hmStock += hotMetal;

    const steelCap = hmStock / (1 - s.scrapShare / 100);
    const steel = Math.min(steelCap, want / (1 - s.scrapShare / 100)) * STEEL_YIELD;
    const hmUsed = steel / STEEL_YIELD * (1 - s.scrapShare / 100);
    hmStock = Math.max(0, hmStock - hmUsed);

    const casterOn = !(s.casterStop && inWindow(d, windows.casterStop));
    const slab = casterOn ? Math.min(steel * SLAB_YIELD, caps.slab - slabStock) : 0;
    slabStock += slab;

    const hsmCap = s.millOutage && inWindow(d, windows.millOutage) ? 0 : HSM_CAP;
    const hsm = Math.min(slabStock, hsmCap, caps.coil - coilStock);
    slabStock -= hsm;
    coilStock += hsm;

    const finishWant = hsm * (s.coldShare / 100);
    const finished = Math.min(coilStock, Math.max(finishWant, 0), FINISH_CAP + hsm * (1 - s.coldShare / 100));
    const ship = Math.min(coilStock, finished > 0 ? hsm : 0);
    coilStock = Math.max(0, coilStock - ship);

    days.push({
      day: d,
      oreIn,
      oreStock,
      cokeStock,
      hotMetal,
      hmStock,
      steel,
      slab,
      slabStock,
      hsm,
      coilStock,
      finished: Math.min(ship, finishWant),
      shipped: ship,
      bfFactor,
    });
  }

  const hotMetal = days.reduce((sum, d) => sum + d.hotMetal, 0);
  return {
    scenario: s,
    days,
    kpis: {
      hotMetal,
      steel: days.reduce((sum, d) => sum + d.steel, 0),
      coils: days.reduce((sum, d) => sum + d.hsm, 0),
      shipped: days.reduce((sum, d) => sum + d.shipped, 0),
      lostHotMetal: s.hmRate * HORIZON_DAYS - hotMetal,
      minOreDays: Math.min(...days.map((d) => d.oreStock / (s.hmRate * ORE_PER_HM))),
      peakSlab: Math.max(...days.map((d) => d.slabStock)),
      casterDownDays: days.filter((d) => d.slab === 0 && d.steel > 0).length,
    },
  };
}

export function steelChainAlerts(plan: SteelChainPlan, d: number) {
  const day = plan.days[d];
  const s = plan.scenario;
  const out: string[] = [];
  const oreDays = day.oreStock / (s.hmRate * ORE_PER_HM);
  if (s.oreDelay && inWindow(d, windows.oreDelay)) out.push("Ore deliveries are held. The blast furnace is drawing the yard down.");
  if (oreDays < 4) out.push(`Iron-ore cover is ${oreDays.toFixed(1)} days. The furnace burden is the constraint.`);
  if (s.bfSlow && inWindow(d, windows.bfSlow)) out.push("Blast furnace is slowed. Hot metal to the meltshop drops with it. A furnace is not stopped for a short upset.");
  if (day.hmStock < 800) out.push("Hot-metal buffer is thin. The BOF will wait on the next cast.");
  if (s.casterStop && inWindow(d, windows.casterStop)) out.push("Caster stopped. Liquid steel has nowhere to go, and the slab yard stops filling.");
  if (day.slabStock > 18_000) out.push("Slab yard is high. The hot mill is behind the caster.");
  if (s.millOutage && inWindow(d, windows.millOutage)) out.push("Hot strip mill is in a planned outage. Coils stop, slabs accumulate.");
  if (day.coilStock < 500 && day.hsm > 0) out.push("Coil stock is low against finishing and dispatch.");
  return out;
}
