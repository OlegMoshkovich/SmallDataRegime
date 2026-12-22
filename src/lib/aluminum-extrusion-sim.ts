export const DAY_MIN = 1440;
export const BILLET_T = 0.4;
export const TRUCK_IN_EVERY_MIN = 240;
export const PRESSES = 2;
export const CYCLE_MIN = 2;
export const DIE_CHANGE_MIN = 30;
export const BILLETS_PER_RACK = 20;
export const OVENS = 2;
export const RACKS_PER_OVEN = 8;
export const DISPATCH_EVERY_MIN = 180;
export const RACK_BUFFER_CAP = 30;
const WARM_UP = DAY_MIN;

export const extrusionEvents = {
  lateTruck: { truck: 1, delay: 360 },
  dieFailure: [10 * 60, 13 * 60] as const,
  ovenTrip: [16 * 60, 20 * 60] as const,
};

export type ExtrusionScenario = {
  billetPerDay: number;
  orderBillets: number;
  ageHours: number;
  lateTruck: boolean;
  dieFailure: boolean;
  ovenTrip: boolean;
};

export const defaultExtrusionScenario: ExtrusionScenario = { billetPerDay: 384, orderBillets: 30, ageHours: 8, lateTruck: false, dieFailure: false, ovenTrip: false };

export type PressState = "extruding" | "dieChange" | "starved" | "down";
export type OvenState = "ageing" | "idle" | "down";

export type BilletTruck = { due: number; at: number; billets: number; late: boolean };

export type ExtrusionPlan = {
  scenario: ExtrusionScenario;
  store: Int16Array;
  press: PressState[][];
  pressProgress: Float32Array[];
  dieCount: Int16Array[];
  racks: Int16Array;
  partial: Int16Array;
  oven: OvenState[][];
  ovenProgress: Float32Array[];
  packed: Int16Array;
  extruded: Int16Array;
  shipped: Int16Array;
  trucks: BilletTruck[];
  kpis: { extruded: number; tonnes: number; shippedRacks: number; pressUtil: number; starvedH: number; dieChangeH: number; dieChanges: number; rackPeak: number; storeMin: number; storePeak: number };
};

export function buildExtrusionPlan(s: ExtrusionScenario): ExtrusionPlan {
  const i16 = () => new Int16Array(DAY_MIN);
  const f32 = () => new Float32Array(DAY_MIN);
  const out = {
    store: i16(),
    press: Array.from({ length: PRESSES }, () => new Array<PressState>(DAY_MIN).fill("starved")),
    pressProgress: Array.from({ length: PRESSES }, f32),
    dieCount: Array.from({ length: PRESSES }, i16),
    racks: i16(),
    partial: i16(),
    oven: Array.from({ length: OVENS }, () => new Array<OvenState>(DAY_MIN).fill("idle")),
    ovenProgress: Array.from({ length: OVENS }, f32),
    packed: i16(),
    extruded: i16(),
    shipped: i16(),
  };
  const trucks: BilletTruck[] = [];
  const pending: BilletTruck[] = [];
  let roadHold = -Infinity;

  const billetsPerTruck = Math.round(s.billetPerDay / BILLET_T / (DAY_MIN / TRUCK_IN_EVERY_MIN));
  const ageMin = s.ageHours * 60;
  let store = 200;
  const presses = Array.from({ length: PRESSES }, (_, p) => ({ state: "starved" as PressState, start: 0, until: -1, sinceDie: p * Math.floor(s.orderBillets / 2) }));
  let partial = 0;
  let racks = 6;
  const ovens = Array.from({ length: OVENS }, (_, o) => ({ busy: o === 0, start: -o * 120, until: o === 0 ? ageMin / 2 : -1 }));
  let packed = 0;
  let extruded = 0;
  let shipped = 0;
  let dieChanges = 0;

  for (let m = 0; m < WARM_UP + DAY_MIN; m += 1) {
    const live = m >= WARM_UP;
    const at = m - WARM_UP;
    if (m === WARM_UP) {
      extruded = 0;
      shipped = 0;
      dieChanges = 0;
    }

    if (m % TRUCK_IN_EVERY_MIN === 0) {
      const idx = Math.floor(at / TRUCK_IN_EVERY_MIN);
      const late = live && s.lateTruck && idx === extrusionEvents.lateTruck.truck;
      const arrive = late ? at + extrusionEvents.lateTruck.delay : Math.max(at, roadHold);
      if (late) roadHold = arrive;
      const tr: BilletTruck = { due: at, at: arrive, billets: billetsPerTruck, late: late || arrive > at };
      pending.push(tr);
      if (live) trucks.push(tr);
    }
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      if (pending[i].at <= at) {
        store += pending[i].billets;
        pending.splice(i, 1);
      }
    }

    presses.forEach((p, k) => {
      const down = live && k === 0 && s.dieFailure && at >= extrusionEvents.dieFailure[0] && at < extrusionEvents.dieFailure[1];
      if (p.state === "extruding" && m >= p.until) {
        extruded += 1;
        partial += 1;
        p.sinceDie += 1;
        p.state = "starved";
        if (p.sinceDie >= s.orderBillets) {
          p.state = "dieChange";
          p.start = m;
          p.until = m + DIE_CHANGE_MIN;
          p.sinceDie = 0;
          dieChanges += 1;
        }
      }
      if (p.state === "dieChange" && m >= p.until) p.state = "starved";
      if (p.state === "down" && !down) {
        p.state = "dieChange";
        p.start = m;
        p.until = m + DIE_CHANGE_MIN;
        p.sinceDie = 0;
      }
      if (down) p.state = "down";
      if (p.state === "starved" && store > 0) {
        store -= 1;
        p.state = "extruding";
        p.start = m;
        p.until = m + CYCLE_MIN;
      }
    });

    while (partial >= BILLETS_PER_RACK) {
      partial -= BILLETS_PER_RACK;
      racks += 1;
    }

    ovens.forEach((o, k) => {
      const down = live && k === 1 && s.ovenTrip && at >= extrusionEvents.ovenTrip[0] && at < extrusionEvents.ovenTrip[1];
      if (o.busy && down) o.until += 1;
      if (o.busy && m >= o.until) {
        o.busy = false;
        packed += RACKS_PER_OVEN;
      }
      if (!o.busy && !down && racks >= RACKS_PER_OVEN) {
        racks -= RACKS_PER_OVEN;
        o.busy = true;
        o.start = m;
        o.until = m + ageMin;
      }
      if (live) {
        out.oven[k][at] = down ? "down" : o.busy ? "ageing" : "idle";
        out.ovenProgress[k][at] = o.busy ? Math.min(1, (m - o.start) / (o.until - o.start)) : 0;
      }
    });

    if (m % DISPATCH_EVERY_MIN === DISPATCH_EVERY_MIN - 1) {
      shipped += packed;
      packed = 0;
    }

    if (live) {
      out.store[at] = store;
      presses.forEach((p, k) => {
        out.press[k][at] = p.state;
        out.pressProgress[k][at] = p.state === "extruding" ? (m - p.start) / CYCLE_MIN : p.state === "dieChange" ? (m - p.start) / DIE_CHANGE_MIN : 0;
        out.dieCount[k][at] = p.sinceDie;
      });
      out.racks[at] = racks;
      out.partial[at] = partial;
      out.packed[at] = packed;
      out.extruded[at] = extruded;
      out.shipped[at] = shipped;
    }
  }

  const count = (state: PressState) => out.press.reduce((sum, arr) => sum + arr.filter((x) => x === state).length, 0);
  return {
    scenario: s,
    ...out,
    trucks,
    kpis: {
      extruded,
      tonnes: extruded * BILLET_T,
      shippedRacks: shipped,
      pressUtil: count("extruding") / (DAY_MIN * PRESSES),
      starvedH: count("starved") / 60,
      dieChangeH: count("dieChange") / 60,
      dieChanges,
      rackPeak: Math.max(...out.racks),
      storeMin: Math.min(...out.store),
      storePeak: Math.max(...out.store),
    },
  };
}

export function extrusionAlerts(plan: ExtrusionPlan, m: number): string[] {
  const out: string[] = [];
  const late = plan.trucks.find((tr) => tr.late && m >= tr.due && m < tr.at);
  if (late) out.push(`Billet truck from the casthouse is ${Math.round((late.at - late.due) / 60)} hours late: the presses live off the billet store until it arrives.`);
  if (plan.store[m] === 0 && plan.press.some((p) => p[m] === "starved")) out.push("Billet store empty: presses are waiting for billet. Every idle hour is about 19 t of profile lost.");
  if (plan.press[0][m] === "down") out.push("Press 1 die failure: the die cracked mid-order. The die shop is correcting a spare; the order moves to press 2 or slips.");
  plan.press.forEach((p, k) => {
    if (p[m] === "dieChange") out.push(`Press ${k + 1} changing die: next order loaded from the die oven.`);
  });
  if (plan.oven[1][m] === "down") out.push("Ageing oven 2 tripped: racks of profile pile up in front of the ovens, and dispatch falls behind.");
  if (plan.racks[m] >= RACK_BUFFER_CAP * 0.7) out.push(`${plan.racks[m]} racks waiting for ageing: the floor in front of the ovens is nearly full.`);
  return out;
}
