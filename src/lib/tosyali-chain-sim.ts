export const HORIZON_DAYS = 60;

/** Published anchors from the steel page, converted to daily planning rates. */
export const GROUP_CRUDE_2025 = 12_110_000;
export const ISKENDERUN_RATED = 4_000_000;
export const DRI_MODULE2_2025 = 2_430_000;
export const SENEGAL_DESIGN = 750_000;

export const ISK_RATE = 10_500;
export const ALG_DRI = 6_600;
export const ALG_MELT = 7_400;
export const OSM_RATE = 15_000;
export const FLAT_CAP = 10_200;
export const TOYO_CAP = 4_200;
export const PIPE_CAP = 1_200;
export const LONG_CAP = 14_600;

/** Twin planning factors, not reported plant yields. */
export const SCRAP_PER_STEEL = 1.08;
export const PELLET_PER_DRI = 1.45;
export const DRI_PER_STEEL = 0.92;

export const caps = {
  scrap: 520_000,
  pellet: 280_000,
  dri: 28_000,
  slab: 32_000,
  coil: 24_000,
  billet: 26_000,
} as const;

export const windows = {
  scrapHold: [10, 16],
  driSlow: [22, 28],
  casterStop: [36, 39],
  toyoOutage: [48, 52],
  solarLow: [19, 25],
} as const;

export type TosyaliScenario = {
  iskRate: number;
  driShare: number;
  finishShare: number;
  scrapCover: number;
  scrapHold: boolean;
  driSlow: boolean;
  casterStop: boolean;
  toyoOutage: boolean;
  solarLow: boolean;
};

export const defaultTosyaliScenario: TosyaliScenario = {
  iskRate: ISK_RATE,
  driShare: 70,
  finishShare: 35,
  scrapCover: 8,
  scrapHold: false,
  driSlow: false,
  casterStop: false,
  toyoOutage: false,
  solarLow: false,
};

export type TosyaliDay = {
  day: number;
  scrapIn: number;
  scrapStock: number;
  pelletIn: number;
  pelletStock: number;
  dri: number;
  driStock: number;
  algSteel: number;
  algCoil: number;
  algGalv: number;
  iskSteel: number;
  slab: number;
  slabStock: number;
  flatCoil: number;
  coilStock: number;
  osmSteel: number;
  billetStock: number;
  longs: number;
  toyo: number;
  pipe: number;
  shipped: number;
  solarFactor: number;
};

export type TosyaliPlan = {
  scenario: TosyaliScenario;
  days: TosyaliDay[];
  kpis: {
    crude: number;
    shipped: number;
    dri: number;
    lostCrude: number;
    minScrapDays: number;
    peakSlab: number;
    casterDownDays: number;
    galv: number;
  };
};

const inWindow = (d: number, [a, b]: readonly [number, number]) => d >= a && d < b;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function scrapNeed(s: TosyaliScenario) {
  const algScrap = ALG_MELT * (1 - s.driShare / 100) * SCRAP_PER_STEEL;
  return (s.iskRate + OSM_RATE) * SCRAP_PER_STEEL + algScrap;
}

export function buildTosyaliPlan(s: TosyaliScenario): TosyaliPlan {
  const need = scrapNeed(s);
  let scrapStock = Math.min(caps.scrap, s.scrapCover * need);
  let pelletStock = 48_000;
  let driStock = 4_000;
  let slabStock = 7_000;
  let coilStock = 5_000;
  let billetStock = 4_000;
  const days: TosyaliDay[] = [];

  for (let d = 0; d < HORIZON_DAYS; d += 1) {
    const solarFactor = s.solarLow && inWindow(d, windows.solarLow) ? 0.94 : 1;
    const scrapIn = s.scrapHold && inWindow(d, windows.scrapHold) ? 0 : need;
    scrapStock = Math.min(caps.scrap, scrapStock + scrapIn);

    const driFactor = s.driSlow && inWindow(d, windows.driSlow) ? 0.6 : 1;
    const pelletIn = driFactor < 1 ? ALG_DRI * PELLET_PER_DRI : Math.min(ALG_DRI, ALG_MELT * solarFactor * (s.driShare / 100) * DRI_PER_STEEL) * PELLET_PER_DRI;
    pelletStock = Math.min(caps.pellet, pelletStock + pelletIn);

    const share = s.driShare / 100;
    const driWant = Math.min(ALG_DRI * driFactor, ALG_MELT * solarFactor * share * DRI_PER_STEEL);
    const dri = Math.max(0, Math.min(driWant, pelletStock / PELLET_PER_DRI, caps.dri - driStock));
    pelletStock -= dri * PELLET_PER_DRI;
    driStock += dri;

    const algFromDri = share > 0 ? driStock / (share * DRI_PER_STEEL) : ALG_MELT;
    const algFromScrap = share < 1 ? scrapStock / ((1 - share) * SCRAP_PER_STEEL) : ALG_MELT;
    const algSteel = Math.max(0, Math.min(ALG_MELT * solarFactor, algFromDri, algFromScrap));
    driStock = Math.max(0, driStock - algSteel * share * DRI_PER_STEEL);
    scrapStock = Math.max(0, scrapStock - algSteel * (1 - share) * SCRAP_PER_STEEL);
    const algCoil = algSteel * 0.96;
    const algGalv = algCoil * 0.42;

    const casterOn = !(s.casterStop && inWindow(d, windows.casterStop));
    const iskFromScrap = scrapStock / SCRAP_PER_STEEL;
    const iskSteel = casterOn ? Math.max(0, Math.min(s.iskRate * solarFactor, iskFromScrap)) : 0;
    scrapStock = Math.max(0, scrapStock - iskSteel * SCRAP_PER_STEEL);
    const slab = casterOn ? Math.min(iskSteel * 0.97, caps.slab - slabStock) : 0;
    slabStock += slab;
    const flatCoil = Math.min(slabStock, FLAT_CAP, caps.coil - coilStock);
    slabStock -= flatCoil;
    coilStock += flatCoil;

    const osmFromScrap = scrapStock / SCRAP_PER_STEEL;
    const osmSteel = Math.max(0, Math.min(OSM_RATE * solarFactor, osmFromScrap));
    scrapStock = Math.max(0, scrapStock - osmSteel * SCRAP_PER_STEEL);
    billetStock = Math.min(caps.billet, billetStock + osmSteel * 0.97);
    const longs = Math.min(billetStock, LONG_CAP);
    billetStock -= longs;

    const toyoWant = flatCoil * (s.finishShare / 100);
    const toyoCap = s.toyoOutage && inWindow(d, windows.toyoOutage) ? 0 : TOYO_CAP;
    const toyo = Math.min(coilStock, toyoWant, toyoCap);
    const pipe = Math.min(Math.max(0, coilStock - toyo), flatCoil * (1 - s.finishShare / 100) * 0.18, PIPE_CAP);
    const hotShip = Math.min(Math.max(0, coilStock - toyo - pipe), Math.max(0, flatCoil - toyo - pipe));
    coilStock = Math.max(0, coilStock - toyo - pipe - hotShip);
    const shipped = toyo + pipe + hotShip + longs + algGalv + Math.max(0, algCoil - algGalv);

    days.push({
      day: d,
      scrapIn,
      scrapStock,
      pelletIn,
      pelletStock,
      dri,
      driStock,
      algSteel,
      algCoil,
      algGalv,
      iskSteel,
      slab,
      slabStock,
      flatCoil,
      coilStock,
      osmSteel,
      billetStock,
      longs,
      toyo,
      pipe,
      shipped,
      solarFactor,
    });
  }

  const crude = days.reduce((sum, d) => sum + d.iskSteel + d.algSteel + d.osmSteel, 0);
  const planCrude = (s.iskRate + ALG_MELT + OSM_RATE) * HORIZON_DAYS;
  return {
    scenario: s,
    days,
    kpis: {
      crude,
      shipped: days.reduce((sum, d) => sum + d.shipped, 0),
      dri: days.reduce((sum, d) => sum + d.dri, 0),
      lostCrude: planCrude - crude,
      minScrapDays: Math.min(...days.map((d) => d.scrapStock / Math.max(1, need))),
      peakSlab: Math.max(...days.map((d) => d.slabStock)),
      casterDownDays: days.filter((d) => s.casterStop && inWindow(d.day, windows.casterStop)).length,
      galv: days.reduce((sum, d) => sum + d.algGalv + d.toyo, 0),
    },
  };
}

export function tosyaliAlerts(plan: TosyaliPlan, d: number) {
  const day = plan.days[d];
  const s = plan.scenario;
  const out: string[] = [];
  const scrapDays = day.scrapStock / Math.max(1, scrapNeed(s));
  if (s.scrapHold && inWindow(d, windows.scrapHold)) out.push("Scrap cargoes are held. The Turkish meltshops are drawing the yard down.");
  if (scrapDays < 4) out.push(`Scrap cover is ${scrapDays.toFixed(1)} days. İskenderun and Osmaniye will have to cut the charge.`);
  if (s.driSlow && inWindow(d, windows.driSlow)) out.push("Algeria DRI is slowed. Hot DRI to the EAF drops, and the meltshop leans harder on scrap.");
  if (day.driStock < 1_500) out.push("DRI buffer is thin. The Algeria EAF waits on the next MIDREX discharge.");
  if (s.casterStop && inWindow(d, windows.casterStop)) out.push("İskenderun caster stopped. Liquid steel has nowhere to go, and the slab yard stops filling.");
  if (day.slabStock > 22_000) out.push("İskenderun slab yard is high. The flat mill is behind the caster.");
  if (s.toyoOutage && inWindow(d, windows.toyoOutage)) out.push("Tosyalı Toyo is in an outage. Cold-rolled, galvanized, and tin sheet stop; hot band can still ship.");
  if (s.solarLow && inWindow(d, windows.solarLow)) out.push("Rooftop solar is below plan. The twin trims melt rate slightly while the grid covers the rest of the EAF load.");
  if (day.coilStock < 600 && day.flatCoil > 0) out.push("Flat coil stock is low against Toyo, the Spain pipe mill, and dispatch.");
  return out;
}

export function scrapDaysOf(day: TosyaliDay, s: TosyaliScenario) {
  return day.scrapStock / Math.max(1, scrapNeed(s));
}