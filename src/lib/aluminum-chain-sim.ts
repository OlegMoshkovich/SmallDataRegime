export const HORIZON_DAYS = 60;
export const METAL_RATE = 960;
export const ALUMINA_PER_METAL = 1.92;
export const BAUXITE_PER_ALUMINA = 2.4;
export const REFINERY_CAP = 2000;
export const RAIL_CAP = 5500;
export const MILL_CAP = 620;
export const SAIL_DAYS = 14;
export const BALLAST_DAYS = 12;
export const SLAB_TRANSIT_DAYS = 2;
export const DELAY_DAYS = 6;

export const REFINERY_OUTAGE_RATE = 0.4;

export const caps = { mine: 150_000, refinery: 80_000, port: 90_000, silo: 150_000, slab: 15_000 } as const;

export const windows = {
  refineryOutage: [8, 18],
  curtailment: [20, 25],
  millOutage: [34, 41],
  vesselDelayFrom: 20,
} as const;

export type ChainScenario = {
  mineRate: number;
  coverDays: number;
  vessel: number;
  billetShare: number;
  refineryOutage: boolean;
  vesselDelay: boolean;
  curtailment: boolean;
  millOutage: boolean;
};

export const defaultChainScenario: ChainScenario = {
  mineRate: 5000,
  coverDays: 8,
  vessel: 45,
  billetShare: 40,
  refineryOutage: false,
  vesselDelay: false,
  curtailment: false,
  millOutage: false,
};

export type Voyage = { ship: number; load: number; depart: number; arrive: number; unloaded: number; back: number; tonnes: number; delayed: boolean };

export type ChainDay = {
  day: number;
  mineOut: number;
  mineStock: number;
  rail: number;
  refBauxite: number;
  refOut: number;
  refCap: number;
  portStock: number;
  delivered: number;
  silo: number;
  metal: number;
  starved: boolean;
  billet: number;
  slab: number;
  slabStock: number;
  millOut: number;
  millCap: number;
};

export type ChainPlan = {
  scenario: ChainScenario;
  days: ChainDay[];
  voyages: Voyage[];
  kpis: { metal: number; lost: number; starvedDays: number; minCover: number; coils: number; billets: number; peakSlab: number; vessels: number };
};

const inWindow = (d: number, [a, b]: readonly [number, number]) => d >= a && d < b;
export const aluminaDemand = METAL_RATE * ALUMINA_PER_METAL;

export function buildChainPlan(s: ChainScenario): ChainPlan {
  const share = s.billetShare / 100;
  const vesselT = s.vessel * 1000;
  let mineStock = 60_000;
  let refBauxite = 40_000;
  let portStock = 30_000;
  let silo = Math.min(s.coverDays * aluminaDemand, caps.silo);
  let slabStock = 4_000;
  let delayUsed = false;

  const slabArrivals = new Array<number>(HORIZON_DAYS + SLAB_TRANSIT_DAYS + 1).fill(0);
  for (let d = 0; d < SLAB_TRANSIT_DAYS; d += 1) slabArrivals[d] = METAL_RATE * (1 - share);

  const voyages: Voyage[] = [{ ship: 0, load: -15, depart: -14, arrive: 0, unloaded: 1, back: 13, tonnes: 45_000, delayed: false }];
  const ships = [
    { id: 0, freeAt: 13 },
    { id: 1, freeAt: 0 },
  ];
  const days: ChainDay[] = [];

  for (let d = 0; d < HORIZON_DAYS; d += 1) {
    const mineOut = Math.max(0, Math.min(s.mineRate, caps.mine - mineStock));
    mineStock += mineOut;
    const rail = Math.max(0, Math.min(mineStock, RAIL_CAP, caps.refinery - refBauxite));
    mineStock -= rail;
    refBauxite += rail;

    const refCap = REFINERY_CAP * (s.refineryOutage && inWindow(d, windows.refineryOutage) ? REFINERY_OUTAGE_RATE : 1);
    const refOut = Math.max(0, Math.min(refCap, refBauxite / BAUXITE_PER_ALUMINA, caps.port - portStock));
    refBauxite -= refOut * BAUXITE_PER_ALUMINA;
    portStock += refOut;

    const ship = [...ships].sort((a, b) => a.freeAt - b.freeAt).find((x) => x.freeAt <= d);
    if (ship && portStock >= vesselT) {
      portStock -= vesselT;
      const delayed = s.vesselDelay && !delayUsed && d >= windows.vesselDelayFrom;
      if (delayed) delayUsed = true;
      const sail = SAIL_DAYS + (delayed ? DELAY_DAYS : 0);
      const v: Voyage = { ship: ship.id, load: d, depart: d + 1, arrive: d + 1 + sail, unloaded: d + 2 + sail, back: d + 2 + sail + BALLAST_DAYS, tonnes: vesselT, delayed };
      voyages.push(v);
      ship.freeAt = v.back;
    }

    const delivered = voyages.filter((v) => v.arrive === d).reduce((sum, v) => sum + v.tonnes, 0);
    silo = Math.min(silo + delivered, caps.silo);

    const power = s.curtailment && inWindow(d, windows.curtailment) ? 0.85 : 1;
    const need = METAL_RATE * power * ALUMINA_PER_METAL;
    const starved = silo < need;
    const metal = starved ? silo / ALUMINA_PER_METAL : METAL_RATE * power;
    silo -= metal * ALUMINA_PER_METAL;

    const billet = metal * share;
    const slab = metal - billet;
    slabArrivals[d + SLAB_TRANSIT_DAYS] += slab;
    slabStock += slabArrivals[d];
    const millCap = s.millOutage && inWindow(d, windows.millOutage) ? 0 : MILL_CAP;
    const millOut = Math.min(slabStock, millCap);
    slabStock -= millOut;

    days.push({ day: d, mineOut, mineStock, rail, refBauxite, refOut, refCap, portStock, delivered, silo, metal, starved, billet, slab, slabStock, millOut, millCap });
  }

  const metal = days.reduce((sum, d) => sum + d.metal, 0);
  return {
    scenario: s,
    days,
    voyages,
    kpis: {
      metal,
      lost: METAL_RATE * HORIZON_DAYS - metal,
      starvedDays: days.filter((d) => d.starved).length,
      minCover: Math.min(...days.map((d) => d.silo / aluminaDemand)),
      coils: days.reduce((sum, d) => sum + d.millOut, 0),
      billets: days.reduce((sum, d) => sum + d.billet, 0),
      peakSlab: Math.max(...days.map((d) => d.slabStock)),
      vessels: voyages.filter((v) => v.arrive >= 0 && v.arrive < HORIZON_DAYS).length,
    },
  };
}

export function alertsFor(plan: ChainPlan, d: number): string[] {
  const day = plan.days[d];
  const s = plan.scenario;
  const out: string[] = [];
  const cover = day.silo / aluminaDemand;
  if (s.refineryOutage && inWindow(d, windows.refineryOutage)) out.push(`Refinery calciner down: alumina output at ${Math.round(REFINERY_OUTAGE_RATE * 100)}%, the next vessel waits longer for a full cargo.`);
  if (day.refOut < day.refCap - 1) out.push("Port silo full or bauxite short: the refinery is throttled.");
  const departing = plan.voyages.find((v) => v.load === d);
  if (departing) out.push(`Vessel ${departing.ship + 1} loads ${Math.round(departing.tonnes / 1000)} kt alumina${departing.delayed ? ` and is held ${DELAY_DAYS} days by weather` : ""}.`);
  const arriving = plan.voyages.find((v) => v.arrive === d);
  if (arriving) out.push(`Vessel ${arriving.ship + 1} discharges ${Math.round(arriving.tonnes / 1000)} kt at the smelter jetty.`);
  if (s.curtailment && inWindow(d, windows.curtailment)) out.push("Grid curtailment: potline amperage cut 15%, alumina use drops with it.");
  if (day.starved) out.push("Pots starved of alumina: anode effects and lost metal. This is the outcome every planning layer exists to prevent.");
  else if (cover < 5) out.push(`Smelter alumina cover down to ${cover.toFixed(1)} days: logistics escalates to S&OP.`);
  if (day.millCap === 0) out.push("Rolling mill in roll-change outage: slab piles up in the yard.");
  return out;
}
