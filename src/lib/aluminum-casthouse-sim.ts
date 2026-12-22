export const DAY_MIN = 1440;
export const CRUCIBLE_T = 8;
export const TRAVEL_MIN = 8;
export const RAIL_EVERY_MIN = 360;
export const HOMOG_CHAMBERS = 2;
export const HOMOG_SOAK_MIN = 300;
export const SAW_MIN = 60;

export type LineId = "slab" | "billet";
export type Phase = "idle" | "fill" | "prep" | "hold" | "wait" | "cast" | "clean";
export type CasterState = "idle" | "casting" | "stopped";

export const lineSpec: Record<LineId, { furnaceT: number; castMin: number; cleanMin: number; pieces: number; piece: string }> = {
  slab: { furnaceT: 80, castMin: 90, cleanMin: 15, pieces: 4, piece: "slabs" },
  billet: { furnaceT: 64, castMin: 75, cleanMin: 15, pieces: 80, piece: "billets" },
};

export const furnaces = [
  { id: "A1", line: "slab" },
  { id: "A2", line: "slab" },
  { id: "B1", line: "billet" },
  { id: "B2", line: "billet" },
] as const satisfies readonly { id: string; line: LineId }[];

export const castEvents = { offSpecFrom: 6 * 60, offSpecMin: 45, casterStop: [13 * 60, 15.5 * 60] as const };

export type CastScenario = {
  metalPerDay: number;
  billetShare: number;
  prepMin: number;
  offSpec: boolean;
  casterStop: boolean;
};

export const defaultCastScenario: CastScenario = { metalPerDay: 960, billetShare: 40, prepMin: 90, offSpec: false, casterStop: false };

export type Arrival = { at: number; line: LineId; furnace: number };
export type Drop = { line: LineId; furnace: number; start: number; end: number; tonnes: number };

export type CastPlan = {
  scenario: CastScenario;
  phase: Phase[][];
  level: Float32Array[];
  caster: Record<LineId, CasterState[]>;
  casting: Record<LineId, Int8Array>;
  slabYard: Float32Array;
  slabShipped: Float32Array;
  homogQueue: Float32Array;
  homogBusy: Int8Array;
  sawQueue: Float32Array;
  bundled: Float32Array;
  sows: Float32Array;
  received: Float32Array;
  arrivals: Arrival[];
  drops: Drop[];
  holdAt: number | null;
  kpis: { received: number; slab: number; billet: number; sows: number; slabDrops: number; billetDrops: number; util: Record<LineId, number>; waitHours: number };
};

type Furnace = { line: LineId; phase: Phase; level: number; until: number };

export function buildCastPlan(s: CastScenario): CastPlan {
  const share = s.billetShare / 100;
  const interval = DAY_MIN / (s.metalPerDay / CRUCIBLE_T);
  const fs: Furnace[] = [
    { line: "slab", phase: "prep", level: lineSpec.slab.furnaceT, until: 40 },
    { line: "slab", phase: "fill", level: 24, until: 0 },
    { line: "billet", phase: "prep", level: lineSpec.billet.furnaceT, until: 20 },
    { line: "billet", phase: "fill", level: 16, until: 0 },
  ];
  const casterBusy: Record<LineId, number> = { slab: -1, billet: -1 };
  let nextArrival = 0;
  let sentBillet = 0;
  let sentTotal = 0;
  let slabYard = 120;
  let slabShipped = 0;
  let homogQueue = 0;
  const chambers: number[] = [];
  const sawQ: { ready: number; t: number }[] = [];
  let sawQueue = 0;
  let bundled = 0;
  let sows = 0;
  let received = 0;
  let holdUsed = false;
  let holdAt: number | null = null;
  const castStart: Record<LineId, number> = { slab: 0, billet: 0 };

  const phase = fs.map(() => new Array<Phase>(DAY_MIN).fill("idle"));
  const level = fs.map(() => new Float32Array(DAY_MIN));
  const caster: Record<LineId, CasterState[]> = { slab: new Array<CasterState>(DAY_MIN).fill("idle"), billet: new Array<CasterState>(DAY_MIN).fill("idle") };
  const casting: Record<LineId, Int8Array> = { slab: new Int8Array(DAY_MIN).fill(-1), billet: new Int8Array(DAY_MIN).fill(-1) };
  const series = () => new Float32Array(DAY_MIN);
  const out = { slabYard: series(), slabShipped: series(), homogQueue: series(), sawQueue: series(), bundled: series(), sows: series(), received: series(), homogBusy: new Int8Array(DAY_MIN) };
  const arrivals: Arrival[] = [];
  const drops: Drop[] = [];

  for (let m = 0; m < 2 * DAY_MIN; m += 1) {
    const live = m >= DAY_MIN;
    const at = m - DAY_MIN;
    if (m === DAY_MIN) {
      sows = 0;
      received = 0;
      slabShipped = 0;
      bundled = 0;
    }

    while (m >= nextArrival) {
      nextArrival += interval;
      const line: LineId = sentTotal === 0 || sentBillet / sentTotal < share ? "billet" : "slab";
      sentTotal += CRUCIBLE_T;
      if (line === "billet") sentBillet += CRUCIBLE_T;
      received += CRUCIBLE_T;
      let target = fs.findIndex((f) => f.line === line && f.phase === "fill");
      if (target < 0) target = fs.findIndex((f) => f.line === line && f.phase === "idle");
      if (target >= 0) {
        const f = fs[target];
        f.phase = "fill";
        f.level += CRUCIBLE_T;
        if (f.level >= lineSpec[line].furnaceT) {
          f.level = lineSpec[line].furnaceT;
          f.phase = "prep";
          f.until = m + s.prepMin;
        }
      } else {
        sows += CRUCIBLE_T;
      }
      if (live) arrivals.push({ at, line, furnace: target });
    }

    fs.forEach((f, i) => {
      const spec = lineSpec[f.line];
      const stopped = live && f.line === "billet" && s.casterStop && at >= castEvents.casterStop[0] && at < castEvents.casterStop[1];
      if (f.phase === "prep" && m >= f.until) {
        if (live && s.offSpec && !holdUsed && f.line === "slab" && at >= castEvents.offSpecFrom) {
          holdUsed = true;
          holdAt = at;
          f.phase = "hold";
          f.until = m + castEvents.offSpecMin;
        } else {
          f.phase = "wait";
        }
      }
      if (f.phase === "hold" && m >= f.until) f.phase = "wait";
      if (f.phase === "wait" && casterBusy[f.line] < 0 && !stopped) {
        f.phase = "cast";
        f.until = m + spec.castMin;
        casterBusy[f.line] = i;
        castStart[f.line] = m;
      }
      if (f.phase === "cast") {
        if (stopped) {
          f.until += 1;
        } else {
          f.level = Math.max(0, f.level - spec.furnaceT / spec.castMin);
          if (m + 1 >= f.until) {
            f.level = 0;
            f.phase = "clean";
            f.until = m + 1 + spec.cleanMin;
            casterBusy[f.line] = -1;
            if (live) drops.push({ line: f.line, furnace: i, start: castStart[f.line] - DAY_MIN, end: at + 1, tonnes: spec.furnaceT });
            if (f.line === "slab") slabYard += spec.furnaceT;
            else homogQueue += spec.furnaceT;
          }
        }
      } else if (f.phase === "clean" && m >= f.until) {
        f.phase = "idle";
      }
    });

    if (m % RAIL_EVERY_MIN === RAIL_EVERY_MIN - 1) {
      slabShipped += slabYard;
      slabYard = 0;
    }

    for (let c = chambers.length - 1; c >= 0; c -= 1) {
      if (m >= chambers[c]) {
        sawQ.push({ ready: m + SAW_MIN, t: lineSpec.billet.furnaceT });
        sawQueue += lineSpec.billet.furnaceT;
        chambers.splice(c, 1);
      }
    }
    while (chambers.length < HOMOG_CHAMBERS && homogQueue >= lineSpec.billet.furnaceT) {
      homogQueue -= lineSpec.billet.furnaceT;
      chambers.push(m + HOMOG_SOAK_MIN);
    }
    while (sawQ.length && m >= sawQ[0].ready) {
      const b = sawQ.shift()!;
      sawQueue -= b.t;
      bundled += b.t;
    }

    if (live) {
      fs.forEach((f, i) => {
        phase[i][at] = f.phase;
        level[i][at] = f.level;
      });
      (["slab", "billet"] as const).forEach((line) => {
        const stopped = line === "billet" && s.casterStop && at >= castEvents.casterStop[0] && at < castEvents.casterStop[1];
        caster[line][at] = stopped ? "stopped" : casterBusy[line] >= 0 ? "casting" : "idle";
        casting[line][at] = casterBusy[line];
      });
      out.slabYard[at] = slabYard;
      out.slabShipped[at] = slabShipped;
      out.homogQueue[at] = homogQueue;
      out.homogBusy[at] = chambers.length;
      out.sawQueue[at] = sawQueue;
      out.bundled[at] = bundled;
      out.sows[at] = sows;
      out.received[at] = received;
    }
  }

  const castT = (line: LineId) => drops.filter((d) => d.line === line).reduce((sum, d) => sum + d.tonnes, 0);
  const util = (line: LineId) => caster[line].filter((c) => c === "casting").length / DAY_MIN;
  const waitMin = phase.reduce((sum, p) => sum + p.filter((x) => x === "wait").length, 0);

  return {
    scenario: s,
    phase,
    level,
    caster,
    casting,
    ...out,
    arrivals,
    drops,
    holdAt,
    kpis: {
      received: out.received[DAY_MIN - 1],
      slab: castT("slab"),
      billet: castT("billet"),
      sows: out.sows[DAY_MIN - 1],
      slabDrops: drops.filter((d) => d.line === "slab").length,
      billetDrops: drops.filter((d) => d.line === "billet").length,
      util: { slab: util("slab"), billet: util("billet") },
      waitHours: waitMin / 60,
    },
  };
}

export function castAlerts(plan: CastPlan, m: number): string[] {
  const out: string[] = [];
  furnaces.forEach((f, i) => {
    const p = plan.phase[i][m];
    if (p === "hold") out.push(`Spectrometer: magnesium out of spec in ${f.id}. Re-alloying and resampling, the cast waits ${castEvents.offSpecMin} minutes.`);
    if (p === "wait") out.push(`${f.id} is alloyed and released but the ${f.line} caster is busy: metal holds in the furnace, burning gas and losing time.`);
  });
  if (plan.caster.billet[m] === "stopped") out.push("Billet caster stopped for a bleed-out clean-up: the drop is paused and the next furnace cannot start.");
  const recentSow = plan.arrivals.some((a) => a.furnace < 0 && a.at <= m && a.at > m - 30);
  if (recentSow) out.push("No furnace free on that line: the crucible is poured into sows, to be remelted later at a loss.");
  return out;
}
