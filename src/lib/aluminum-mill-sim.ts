export const DAY_MIN = 1440;
export const SLAB_T = 20;
export const TRAIN_EVERY_MIN = 360;
export const SCALP_MIN = 20;
export const FURNACES = 2;
export const SLOTS_PER_FURNACE = 8;
export const HOT_MIN = 42;
export const ROLL_CHANGE_MIN = 40;
export const COLD_MIN = 45;
export const FINISH_MIN = 40;
export const TRUCK_EVERY_MIN = 240;
export const SCALPED_BUFFER = 4;
const WARM_UP = 3 * DAY_MIN;

export const millEvents = {
  lateTrain: { train: 1, delay: 360 },
  breakdown: [10 * 60, 13 * 60] as const,
  gauge: [18 * 60, 20 * 60] as const,
};

export type MillScenario = {
  slabPerDay: number;
  soakHours: number;
  campaign: number;
  lateTrain: boolean;
  breakdown: boolean;
  gaugeHold: boolean;
};

export const defaultMillScenario: MillScenario = { slabPerDay: 576, soakHours: 10, campaign: 12, lateTrain: false, breakdown: false, gaugeHold: false };

export type HotState = "rolling" | "rollChange" | "starved" | "down";
export type LineState = "running" | "starved" | "hold";

export type Train = { due: number; at: number; slabs: number; late: boolean };

export type MillPlan = {
  scenario: MillScenario;
  yard: Int16Array;
  scalped: Int16Array;
  heating: Int16Array;
  ready: Int16Array;
  hot: HotState[];
  hotProgress: Float32Array;
  coolStore: Int16Array;
  cold: LineState[];
  coldProgress: Float32Array;
  finish: LineState[];
  coilStore: Int16Array;
  rolled: Int16Array;
  campaignPos: Int16Array;
  shipped: Int16Array;
  trains: Train[];
  kpis: { rolled: number; finished: number; shipped: number; hotUtil: number; starvedH: number; rollChangeH: number; yardPeak: number; yardMin: number };
};

export function buildMillPlan(s: MillScenario): MillPlan {
  const series16 = () => new Int16Array(DAY_MIN);
  const series32 = () => new Float32Array(DAY_MIN);
  const outp = {
    yard: series16(),
    scalped: series16(),
    heating: series16(),
    ready: series16(),
    hot: new Array<HotState>(DAY_MIN).fill("starved"),
    hotProgress: series32(),
    coolStore: series16(),
    cold: new Array<LineState>(DAY_MIN).fill("starved"),
    coldProgress: series32(),
    finish: new Array<LineState>(DAY_MIN).fill("starved"),
    coilStore: series16(),
    rolled: series16(),
    campaignPos: series16(),
    shipped: series16(),
  };
  const trains: Train[] = [];

  const soak = s.soakHours * 60;
  const slabsPerTrain = Math.round(s.slabPerDay / SLAB_T / (DAY_MIN / TRAIN_EVERY_MIN));
  let yard = 14;
  let scalped = 2;
  let scalpUntil = -1;
  const slots: number[] = Array.from({ length: 12 }, (_, i) => i * (soak / 12));
  let hotUntil = -1;
  let hotStart = 0;
  let hotState: HotState = "starved";
  let sinceChange = 0;
  let cool = 30;
  let coldUntil = -1;
  let coldStart = 0;
  let coldBusy = false;
  let finishQ = 0;
  let finishUntil = -1;
  let finishBusy = false;
  let store = 6;
  let rolled = 0;
  let shipped = 0;
  let finished = 0;
  const pending: Train[] = [];

  for (let m = 0; m < WARM_UP + DAY_MIN; m += 1) {
    const live = m >= WARM_UP;
    const at = m - WARM_UP;
    if (m === WARM_UP) {
      rolled = 0;
      shipped = 0;
      finished = 0;
    }

    if (m % TRAIN_EVERY_MIN === 0) {
      const idx = Math.floor(at / TRAIN_EVERY_MIN);
      const late = live && s.lateTrain && idx === millEvents.lateTrain.train;
      const tr: Train = { due: at, at: late ? at + millEvents.lateTrain.delay : at, slabs: slabsPerTrain, late };
      pending.push(tr);
      if (live) trains.push(tr);
    }
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      if (pending[i].at <= at) {
        yard += pending[i].slabs;
        pending.splice(i, 1);
      }
    }

    if (scalpUntil >= 0 && m >= scalpUntil) {
      scalped += 1;
      scalpUntil = -1;
    }
    if (scalpUntil < 0 && yard > 0 && scalped < SCALPED_BUFFER) {
      yard -= 1;
      scalpUntil = m + SCALP_MIN;
    }

    while (slots.length < FURNACES * SLOTS_PER_FURNACE && scalped > 0) {
      scalped -= 1;
      slots.push(m + soak);
    }
    slots.sort((a, b) => a - b);

    const down = live && s.breakdown && at >= millEvents.breakdown[0] && at < millEvents.breakdown[1];
    if (hotState === "rolling" && m >= hotUntil) {
      cool += 1;
      rolled += 1;
      sinceChange += 1;
      hotState = "starved";
      if (sinceChange >= s.campaign) {
        hotState = "rollChange";
        hotUntil = m + ROLL_CHANGE_MIN;
        hotStart = m;
        sinceChange = 0;
      }
    }
    if (hotState === "rollChange" && m >= hotUntil) hotState = "starved";
    if (hotState === "down" && !down) hotState = "starved";
    if (down && hotState !== "rolling") hotState = "down";
    if (down && hotState === "rolling") {
      hotUntil += 1;
    }
    if (hotState === "starved" && slots.length && slots[0] <= m) {
      slots.shift();
      hotState = "rolling";
      hotStart = m;
      hotUntil = m + HOT_MIN;
    }

    const gauge = live && s.gaugeHold && at >= millEvents.gauge[0] && at < millEvents.gauge[1];
    if (coldBusy && m >= coldUntil) {
      coldBusy = false;
      finishQ += 1;
    }
    if (coldBusy && gauge) coldUntil += 1;
    if (!coldBusy && !gauge && cool > 0) {
      cool -= 1;
      coldBusy = true;
      coldStart = m;
      coldUntil = m + COLD_MIN;
    }

    if (finishBusy && m >= finishUntil) {
      finishBusy = false;
      store += 1;
      finished += 1;
    }
    if (!finishBusy && finishQ > 0) {
      finishQ -= 1;
      finishBusy = true;
      finishUntil = m + FINISH_MIN;
    }

    if (m % TRUCK_EVERY_MIN === TRUCK_EVERY_MIN - 1) {
      shipped += store;
      store = 0;
    }

    if (live) {
      outp.yard[at] = yard;
      outp.scalped[at] = scalped + (scalpUntil >= 0 ? 1 : 0);
      outp.heating[at] = slots.filter((x) => x > m).length;
      outp.ready[at] = slots.filter((x) => x <= m).length;
      outp.hot[at] = hotState;
      outp.hotProgress[at] = hotState === "rolling" ? (m - hotStart) / (hotUntil - hotStart) : hotState === "rollChange" ? (m - hotStart) / ROLL_CHANGE_MIN : 0;
      outp.coolStore[at] = cool;
      outp.cold[at] = gauge ? "hold" : coldBusy ? "running" : "starved";
      outp.coldProgress[at] = coldBusy ? (m - coldStart) / (coldUntil - coldStart) : 0;
      outp.finish[at] = finishBusy ? "running" : "starved";
      outp.coilStore[at] = store;
      outp.rolled[at] = rolled;
      outp.campaignPos[at] = sinceChange;
      outp.shipped[at] = shipped;
    }
  }

  const count = <T,>(arr: T[], v: T) => arr.filter((x) => x === v).length;
  return {
    scenario: s,
    ...outp,
    trains,
    kpis: {
      rolled,
      finished,
      shipped,
      hotUtil: count(outp.hot, "rolling") / DAY_MIN,
      starvedH: count(outp.hot, "starved") / 60,
      rollChangeH: count(outp.hot, "rollChange") / 60,
      yardPeak: Math.max(...outp.yard),
      yardMin: Math.min(...outp.yard),
    },
  };
}

export const furnaceGap = (plan: MillPlan, m: number) => plan.yard[m] === 0 && plan.scalped[m] === 0 && plan.heating[m] + plan.ready[m] < FURNACES * SLOTS_PER_FURNACE;

export function millAlerts(plan: MillPlan, m: number): string[] {
  const out: string[] = [];
  const late = plan.trains.find((tr) => tr.late && m >= tr.due && m < tr.at);
  if (late) out.push(`Slab train from the casthouse is ${Math.round((late.at - late.due) / 60)} hours late: the mill lives off the slab yard and the furnaces until it arrives.`);
  const h = plan.hot[m];
  if (h === "down") out.push("Hot mill down: work roll spalled. Slabs keep soaking in the preheat furnaces, and the cold mill draws down its hot-coil stock.");
  if (h === "starved" && plan.ready[m] === 0 && plan.heating[m] > 0) out.push("Hot mill waiting: no slab has finished soaking. The preheat furnaces are the bottleneck right now.");
  if (h === "rollChange") out.push("Planned work roll change at the end of a rolling campaign: the next campaign starts wide and works narrower.");
  if (plan.cold[m] === "hold") out.push("Cold mill on quality hold: gauge out of tolerance on the last coil, rolling paused while L2 and the roll shop check the stand.");
  if (furnaceGap(plan, m)) out.push("Slab yard empty and furnace slots open: nothing to charge, so the hot mill will run dry in a few hours.");
  return out;
}
