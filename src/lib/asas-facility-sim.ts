export const DAY_MIN = 1440;
export const OPERATING_DAYS = 350;

/**
 * Planning capacities used for the day rates.
 * Current corporate figures previously used on this twin: billet 130, profile 130,
 * powder 15, composite 12 million m². The 2024 sustainability report lists
 * billet 100, profile 90, powder 15, composite 7.5 million m².
 * The extrusion facility page still lists profile at 75,000 t.
 */
export const capacity = {
  billetKt: 130,
  profileKt: 130,
  anodizeKt: 40,
  powderKt: 15,
  flatCastKt: 240,
  coldRollKt: 150,
  foilKt: 120,
  paintKt: 100,
  compositeM2: 7_500_000,
  pvcKt: 40,
  shutterM: 30_000_000,
  joinery: 40_000,
} as const;

export const dayTonnes = (kt: number) => (kt * 1000) / OPERATING_DAYS;

/** Cycle time and billet mass are planning assumptions. Diameters match the published press list. */
export const presses = [
  { id: "p1250", label: "1,250 t", mn: 12.5, inch: 6, cycleMin: 1.4, billetKg: 36 },
  { id: "p1350", label: "1,350 t", mn: 13.5, inch: 7, cycleMin: 1.5, billetKg: 42 },
  { id: "p1600", label: "1,600 t", mn: 16, inch: 7, cycleMin: 1.6, billetKg: 52 },
  { id: "p2200", label: "2,200 t", mn: 22, inch: 8, cycleMin: 1.8, billetKg: 68 },
  { id: "p2700", label: "2,700 t", mn: 27, inch: 9, cycleMin: 2.0, billetKg: 84 },
  { id: "p3500", label: "3,500 t", mn: 35, inch: 10, cycleMin: 2.3, billetKg: 116 },
  { id: "p5500", label: "5,500 t", mn: 55, inch: 14, cycleMin: 2.8, billetKg: 190 },
] as const;

export const inches = [6, 7, 8, 9, 10, 14] as const;
export type Inch = (typeof inches)[number];

/** PAE Technologies, 2014 and 2016. ASAŞ publishes a 2,200 mm cast width; PAE names 2,250 mm. */
export const casters = [
  { id: "c1", label: "Caster 1", roll: "960 × 1,800", widthMm: 1800, phase: 1 },
  { id: "c2", label: "Caster 2", roll: "960 × 1,800", widthMm: 1800, phase: 1 },
  { id: "c3", label: "Caster 3", roll: "1,150 × 2,250", widthMm: 2250, phase: 1 },
  { id: "c4", label: "Caster 4", roll: "1,150 × 2,250", widthMm: 2250, phase: 1 },
  { id: "c5", label: "Caster 5", roll: "960 × 1,800", widthMm: 1800, phase: 2 },
  { id: "c6", label: "Caster 6", roll: "1,150 × 2,250", widthMm: 2250, phase: 2 },
  { id: "c7", label: "Caster 7", roll: "1,150 × 2,250", widthMm: 2250, phase: 2 },
  { id: "c8", label: "Caster 8", roll: "1,150 × 2,250", widthMm: 2250, phase: 2 },
] as const;

export const DIE_CHANGE_MIN = 28;
export const YIELD = 0.78;
export const HOMOGENIZE_MIN = 180;
export const AGE_MIN = 360;
export const PLATE_ANNEAL_MIN = 240;
export const FOIL_ANNEAL_MIN = 360;
export const UT_REJECT = 0.005;

export const asasEvents = {
  meltDown: [9 * 60, 12 * 60] as const,
  pressDown: [11 * 60, 14 * 60] as const,
  anodizeDown: [13 * 60, 17 * 60] as const,
  millDown: [15 * 60, 18 * 60] as const,
  foilDown: [10 * 60, 12 * 60] as const,
  casterDown: [8 * 60, 11 * 60] as const,
};

export type AsasScenario = {
  scrapShare: number;
  dieRun: number;
  anodizeShare: number;
  powderShare: number;
  foilShare: number;
  meltDown: boolean;
  pressDown: boolean;
  anodizeDown: boolean;
  millDown: boolean;
  foilDown: boolean;
  casterDown: boolean;
};

export const defaultAsasScenario: AsasScenario = {
  scrapShare: 35,
  dieRun: 40,
  anodizeShare: 30,
  powderShare: 15,
  foilShare: 45,
  meltDown: false,
  pressDown: false,
  anodizeDown: false,
  millDown: false,
  foilDown: false,
  casterDown: false,
};

export type PressState = "extruding" | "dieChange" | "starved" | "down";

export type AsasPlan = {
  scenario: AsasScenario;
  mix: Record<Inch, number>;
  store: Record<Inch, Float32Array>;
  billetStore: Float32Array;
  homoLoad: Float32Array;
  ageOven: Float32Array;
  ageReady: Float32Array;
  anodizeQueue: Float32Array;
  powderQueue: Float32Array;
  coilStore: Float32Array;
  annealWip: Float32Array;
  plateReady: Float32Array;
  foilAnneal: Float32Array;
  press: PressState[][];
  pressProgress: Float32Array[];
  meltProfile: Float32Array;
  castBillet: Float32Array;
  castFlat: Float32Array;
  castersOn: Float32Array;
  coldMill: Float32Array;
  foil: Float32Array;
  paint: Float32Array;
  anodize: Float32Array;
  anodize1: Float32Array;
  anodize2: Float32Array;
  powder: Float32Array;
  fab: Float32Array;
  returns: Float32Array;
  shippedProfile: Float32Array;
  shippedFlat: Float32Array;
  kpis: {
    billetT: number;
    profileT: number;
    anodizeT: number;
    powderT: number;
    fabT: number;
    flatCastT: number;
    coldRollT: number;
    foilT: number;
    paintT: number;
    returnsT: number;
    pressUtil: number;
    dieChanges: number;
    starvedPressMin: number;
    billetPeak: number;
    coilPeak: number;
  };
};

const inWindow = (m: number, span: readonly [number, number], on: boolean) =>
  on && m >= span[0] && m < span[1];

const emptyInch = (): Record<Inch, Float32Array> => ({
  6: new Float32Array(DAY_MIN),
  7: new Float32Array(DAY_MIN),
  8: new Float32Array(DAY_MIN),
  9: new Float32Array(DAY_MIN),
  10: new Float32Array(DAY_MIN),
  14: new Float32Array(DAY_MIN),
});

export function castMix(dieRun: number): Record<Inch, number> {
  const demand = { 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 14: 0 } as Record<Inch, number>;
  for (const p of presses) {
    const billets = DAY_MIN / (p.cycleMin + DIE_CHANGE_MIN / dieRun);
    demand[p.inch] += (billets * p.billetKg) / 1000;
  }
  const total = inches.reduce((sum, inch) => sum + demand[inch], 0);
  const mix = { ...demand };
  for (const inch of inches) mix[inch] = demand[inch] / total;
  return mix;
}

export function buildAsasPlan(s: AsasScenario): AsasPlan {
  const f32 = () => new Float32Array(DAY_MIN);
  const mix = castMix(s.dieRun);
  const plan: AsasPlan = {
    scenario: s,
    mix,
    store: emptyInch(),
    billetStore: f32(),
    homoLoad: f32(),
    ageOven: f32(),
    ageReady: f32(),
    anodizeQueue: f32(),
    powderQueue: f32(),
    coilStore: f32(),
    annealWip: f32(),
    plateReady: f32(),
    foilAnneal: f32(),
    press: presses.map(() => new Array<PressState>(DAY_MIN).fill("starved")),
    pressProgress: presses.map(() => new Float32Array(DAY_MIN)),
    meltProfile: f32(),
    castBillet: f32(),
    castFlat: f32(),
    castersOn: f32(),
    coldMill: f32(),
    foil: f32(),
    paint: f32(),
    anodize: f32(),
    anodize1: f32(),
    anodize2: f32(),
    powder: f32(),
    fab: f32(),
    returns: f32(),
    shippedProfile: f32(),
    shippedFlat: f32(),
    kpis: {
      billetT: 0,
      profileT: 0,
      anodizeT: 0,
      powderT: 0,
      fabT: 0,
      flatCastT: 0,
      coldRollT: 0,
      foilT: 0,
      paintT: 0,
      returnsT: 0,
      pressUtil: 0,
      dieChanges: 0,
      starvedPressMin: 0,
      billetPeak: 0,
      coilPeak: 0,
    },
  };

  const billetRate = dayTonnes(capacity.billetKt) / DAY_MIN;
  const flatRate = dayTonnes(capacity.flatCastKt) / DAY_MIN;
  const millRate = dayTonnes(capacity.coldRollKt) / DAY_MIN;
  const foilRate = dayTonnes(capacity.foilKt) / DAY_MIN;
  const paintRate = dayTonnes(capacity.paintKt) / DAY_MIN;
  const anodizeRate = dayTonnes(capacity.anodizeKt) / DAY_MIN;
  const powderRate = dayTonnes(capacity.powderKt) / DAY_MIN;
  const lineRate = anodizeRate / 2;

  const stock = { 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 14: 0 } as Record<Inch, number>;
  for (const inch of inches) stock[inch] = 90 * mix[inch];
  let homo = 36;
  let oven = 48;
  let ready = 22;
  let anodizeQ = 16;
  let powderQ = 7;
  let coil = 240;
  let anneal = 40;
  let plate = 70;
  let foilHold = 18;
  let shippedP = 0;
  let shippedF = 0;
  let billetMade = 0;
  let profileMade = 0;
  let anodizeMade = 0;
  let anodize1Made = 0;
  let anodize2Made = 0;
  let powderMade = 0;
  let fabMade = 0;
  let flatMade = 0;
  let rollMade = 0;
  let foilMade = 0;
  let paintMade = 0;
  let returnsMade = 0;
  let extrudingMin = 0;
  let dieChanges = 0;
  let starved = 0;

  const pressRun = presses.map((p, i) => ({
    left: p.cycleMin,
    sinceDie: (i * 3) % s.dieRun,
    changing: 0,
    progress: 0,
  }));

  const homoQ: { ready: number; inch: Inch; t: number }[] = [];
  const ageQ: { ready: number; t: number }[] = [];
  const annealQ: { ready: number; t: number }[] = [];
  const foilQ: { ready: number; t: number }[] = [];
  for (const inch of inches) {
    homoQ.push({ ready: HOMOGENIZE_MIN, inch, t: 0 });
  }

  for (let m = 0; m < DAY_MIN; m += 1) {
    const meltP = inWindow(m, asasEvents.meltDown, s.meltDown) ? 0 : 1;
    plan.meltProfile[m] = meltP;

    const castB = meltP * billetRate;
    billetMade += castB;
    for (const inch of inches) {
      homoQ.push({ ready: m + HOMOGENIZE_MIN, inch, t: castB * mix[inch] });
    }
    plan.castBillet[m] = billetMade;

    let homoHeld = 0;
    for (const item of homoQ) if (item.ready > m) homoHeld += item.t;
    homo = homoHeld;

    while (homoQ.length && homoQ[0].ready <= m) {
      const item = homoQ.shift();
      if (!item) break;
      stock[item.inch] += item.t * (1 - UT_REJECT);
      returnsMade += item.t * UT_REJECT;
    }

    const casterDown = inWindow(m, asasEvents.casterDown, s.casterDown);
    const on = casterDown ? casters.length - 1 : casters.length;
    plan.castersOn[m] = on;
    const castF = (flatRate * on) / casters.length;
    flatMade += castF;
    coil += castF;
    plan.castFlat[m] = flatMade;

    let extrudedNow = 0;
    let billetUsed = 0;
    presses.forEach((p, i) => {
      const run = pressRun[i];
      const down = i === presses.length - 1 && inWindow(m, asasEvents.pressDown, s.pressDown);
      const need = p.billetKg / 1000;
      if (down) {
        plan.press[i][m] = "down";
        run.progress = 0;
      } else if (run.changing > 0) {
        run.changing -= 1;
        plan.press[i][m] = "dieChange";
        run.progress = 1 - run.changing / DIE_CHANGE_MIN;
      } else if (stock[p.inch] < need / p.cycleMin) {
        plan.press[i][m] = "starved";
        starved += 1;
        run.progress = 0;
      } else {
        plan.press[i][m] = "extruding";
        const take = need / p.cycleMin;
        stock[p.inch] -= take;
        billetUsed += take;
        extrudedNow += take * YIELD;
        extrudingMin += 1;
        run.left -= 1;
        run.progress = 1 - Math.max(run.left, 0) / p.cycleMin;
        if (run.left <= 0) {
          run.left = p.cycleMin;
          run.sinceDie += 1;
          if (run.sinceDie >= s.dieRun) {
            run.sinceDie = 0;
            run.changing = DIE_CHANGE_MIN;
            dieChanges += 1;
          }
        }
      }
      plan.pressProgress[i][m] = run.progress;
    });
    returnsMade += billetUsed * (1 - YIELD);
    profileMade += extrudedNow;
    ageQ.push({ ready: m + AGE_MIN, t: extrudedNow });
    oven = ageQ.reduce((sum, item) => sum + (item.ready > m ? item.t : 0), 0);
    while (ageQ.length && ageQ[0].ready <= m) {
      ready += ageQ[0].t;
      ageQ.shift();
    }

    const toAnodize = Math.min(ready * (s.anodizeShare / 100), anodizeRate * 1.15);
    ready -= toAnodize;
    anodizeQ += toAnodize;
    const line1Cap = inWindow(m, asasEvents.anodizeDown, s.anodizeDown) ? 0 : lineRate;
    const a1 = Math.min(anodizeQ, line1Cap);
    anodizeQ -= a1;
    const a2 = Math.min(anodizeQ, lineRate);
    anodizeQ -= a2;
    anodize1Made += a1;
    anodize2Made += a2;
    anodizeMade += a1 + a2;

    const toPowder = Math.min(ready * (s.powderShare / 100), powderRate * 1.15);
    ready -= toPowder;
    powderQ += toPowder;
    const powderNow = Math.min(powderQ, powderRate);
    powderQ -= powderNow;
    powderMade += powderNow;

    const fabNow = Math.min(ready * 0.18, ready);
    ready -= fabNow;
    fabMade += fabNow;

    const millNow = inWindow(m, asasEvents.millDown, s.millDown) ? 0 : Math.min(coil, millRate);
    coil -= millNow;
    rollMade += millNow;
    annealQ.push({ ready: m + PLATE_ANNEAL_MIN, t: millNow });
    anneal = annealQ.reduce((sum, item) => sum + (item.ready > m ? item.t : 0), 0);
    while (annealQ.length && annealQ[0].ready <= m) {
      plate += annealQ[0].t;
      annealQ.shift();
    }

    const foilCap = inWindow(m, asasEvents.foilDown, s.foilDown) ? 0 : foilRate;
    const foilNow = Math.min(plate * (s.foilShare / 100), foilCap, plate);
    plate -= foilNow;
    foilMade += foilNow;
    foilQ.push({ ready: m + FOIL_ANNEAL_MIN, t: foilNow });
    foilHold = foilQ.reduce((sum, item) => sum + (item.ready > m ? item.t : 0), 0);
    while (foilQ.length && foilQ[0].ready <= m) foilQ.shift();

    const paintNow = Math.min(plate * 0.28, paintRate);
    plate -= paintNow;
    paintMade += paintNow;

    const shipP = (a1 + a2 + powderNow + fabNow + Math.min(ready, 0.05)) * 0.94;
    ready = Math.max(0, ready - Math.min(ready, 0.05));
    shippedP += shipP;
    const shipF = (foilNow + paintNow + Math.min(plate, millRate * 0.12)) * 0.92;
    plate = Math.max(0, plate - Math.min(plate, millRate * 0.12));
    shippedF += shipF;

    let stored = 0;
    for (const inch of inches) {
      plan.store[inch][m] = stock[inch];
      stored += stock[inch];
    }
    plan.billetStore[m] = stored;
    plan.homoLoad[m] = homo;
    plan.ageOven[m] = oven;
    plan.ageReady[m] = ready;
    plan.anodizeQueue[m] = anodizeQ;
    plan.powderQueue[m] = powderQ;
    plan.coilStore[m] = coil;
    plan.annealWip[m] = anneal;
    plan.plateReady[m] = plate;
    plan.foilAnneal[m] = foilHold;
    plan.coldMill[m] = rollMade;
    plan.foil[m] = foilMade;
    plan.paint[m] = paintMade;
    plan.anodize[m] = anodizeMade;
    plan.anodize1[m] = anodize1Made;
    plan.anodize2[m] = anodize2Made;
    plan.powder[m] = powderMade;
    plan.fab[m] = fabMade;
    plan.returns[m] = returnsMade;
    plan.shippedProfile[m] = shippedP;
    plan.shippedFlat[m] = shippedF;
    plan.kpis.billetPeak = Math.max(plan.kpis.billetPeak, stored);
    plan.kpis.coilPeak = Math.max(plan.kpis.coilPeak, coil);
  }

  plan.kpis.billetT = billetMade;
  plan.kpis.profileT = profileMade;
  plan.kpis.anodizeT = anodizeMade;
  plan.kpis.powderT = powderMade;
  plan.kpis.fabT = fabMade;
  plan.kpis.flatCastT = flatMade;
  plan.kpis.coldRollT = rollMade;
  plan.kpis.foilT = foilMade;
  plan.kpis.paintT = paintMade;
  plan.kpis.returnsT = returnsMade;
  plan.kpis.pressUtil = extrudingMin / (presses.length * DAY_MIN);
  plan.kpis.dieChanges = dieChanges;
  plan.kpis.starvedPressMin = starved;
  return plan;
}

export function asasAlerts(plan: AsasPlan, m: number) {
  const alerts: string[] = [];
  if (plan.meltProfile[m] === 0) {
    alerts.push("Akyazı profile melt is down. Vertical DC casting stops with the furnace.");
  }
  if (plan.press[6][m] === "down") {
    alerts.push("The 5,500 t press is down. That line is the wide and heavy profile route, up to 600 mm and 70 kg/m.");
  }
  const starved = plan.press.filter((p) => p[m] === "starved").length;
  if (starved) alerts.push(`${starved} of 7 presses have no billet of the matching diameter.`);
  for (const inch of inches) {
    if (plan.store[inch][m] < 3) alerts.push(`${inch} inch billet cover is under 3 t.`);
  }
  if (plan.billetStore[m] < 15) alerts.push("Homogenized billet cover is under 15 t.");
  if (plan.scenario.anodizeDown && m >= asasEvents.anodizeDown[0] && m < asasEvents.anodizeDown[1]) {
    alerts.push("Anodizing line 1 is down. Line 2 is still open. Akyazı anodizing is the largest water user on the sites.");
  }
  if (plan.anodizeQueue[m] > 40) alerts.push("Anodizing queue is above 40 t.");
  if (plan.scenario.casterDown && m >= asasEvents.casterDown[0] && m < asasEvents.casterDown[1]) {
    alerts.push("Caster 8 is down. The other seven Jumbo 3CM lines keep casting.");
  }
  if (plan.scenario.millDown && m >= asasEvents.millDown[0] && m < asasEvents.millDown[1]) {
    alerts.push("Karapürçek 6-high CVC cold mill is held for a roll change. Milltec Level 2 owns the pass count.");
  }
  if (plan.scenario.foilDown && m >= asasEvents.foilDown[0] && m < asasEvents.foilDown[1]) {
    alerts.push("Foil mill is stopped. The published foil route runs 2,170 mm wide, down to 6 µm.");
  }
  if (plan.coilStore[m] > 900) alerts.push("Cast coil stock in front of the cold mill is high.");
  if (plan.ageOven[m] > 90) alerts.push("Ageing ovens are holding more than 90 t.");
  return alerts;
}
