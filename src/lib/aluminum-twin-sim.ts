import { HORIZON, Machines, busyShare, mixRoute, type Op as TwinOp } from "./twin-sim";

export type AlStationId = "tap" | "furnace" | "caster" | "saw" | "scalper" | "preheat" | "hot" | "cold" | "finish" | "dispatch" | "yard" | "billets";

export type AlRoute = "billet" | "hot" | "cold";

export type AlScenario = {
  current: number;
  crews: number;
  furnaces: number;
  castMinutes: number;
  billetShare: number;
  coldShare: number;
  casterStop: boolean;
};

export const defaultAlScenario: AlScenario = {
  current: 420,
  crews: 2,
  furnaces: 3,
  castMinutes: 75,
  billetShare: 40,
  coldShare: 55,
  casterStop: false,
};

export const POTS = 300;
export const CURRENT_EFFICIENCY = 0.945;
export const CRUCIBLE_TONNES = 10;
export const CRUCIBLES_PER_DROP = 6;
export const DROP_TONNES = CRUCIBLE_TONNES * CRUCIBLES_PER_DROP;
export const INGOTS_PER_DROP = 3;
export const INGOT_TONNES = DROP_TONNES / INGOTS_PER_DROP;
export const PREHEAT_SLOTS = 14;
export const DISPATCH_BAYS = 2;
export const AL_CASTER_STOP: [number, number] = [6 * 60, 8 * 60];

const TAP_MINUTES = 20;
const TRUCK_MINUTES = 12;
const POUR_MINUTES = 6;
const TREAT_MINUTES = 60;
const LIFT_MINUTES = 4;
const SAW_MINUTES = 16;
const SCALP_MINUTES = 10;
const PREHEAT_MINUTES = 360;
const HOT_MINUTES = 22;
const COLD_MINUTES = 35;
const FINISH_MINUTES = 28;
const DISPATCH_MINUTES = 14;
const TRANSPORT: Partial<Record<AlStationId, number>> = { saw: 8, scalper: 8, preheat: 10, hot: 10, cold: 15, finish: 10, dispatch: 8, yard: 6, billets: 6 };

/** Faraday: 0.3356 kg of aluminium per kA·h at 100% current efficiency. */
export function metalPerMinute(kA: number) {
  return (POTS * kA * 0.3356 * CURRENT_EFFICIENCY) / 1000 / 60;
}

export const alStations: { id: Exclude<AlStationId, "yard" | "billets">; name: string }[] = [
  { id: "tap", name: "Tapping crews" },
  { id: "furnace", name: "Holding furnaces" },
  { id: "caster", name: "DC caster" },
  { id: "saw", name: "Billet saw" },
  { id: "scalper", name: "Scalper" },
  { id: "preheat", name: "Preheat pit" },
  { id: "hot", name: "Hot rolling mill" },
  { id: "cold", name: "Cold mill" },
  { id: "finish", name: "Finishing & slitting" },
  { id: "dispatch", name: "Shipping & dispatch" },
];

export type AlOp = TwinOp<AlStationId>;

export type Crucible = { id: number; drop: number; ops: AlOp[] };

export type Drop = { id: number; route: AlRoute; ops: AlOp[] };

export type Ingot = { id: number; drop: number; route: AlRoute; ops: AlOp[] };

export type AlPlan = {
  scenario: AlScenario;
  crucibles: Crucible[];
  drops: Drop[];
  ingots: Ingot[];
  kpis: {
    produced: number;
    tapped: number;
    cast: number;
    coils: number;
    shippedCoils: number;
    hot: number;
    cold: number;
    finishedCold: number;
    billetTonnes: number;
    dispatchedTonnes: number;
    backlog: number;
    bottleneck: Exclude<AlStationId, "yard" | "billets">;
    avgWait: number;
  };
};

function routeFor(drop: number, s: AlScenario): AlRoute {
  if (mixRoute(drop, s.billetShare, 37)) return "billet";
  return mixRoute(drop, s.coldShare, 53) ? "cold" : "hot";
}

export function buildAlPlan(s: AlScenario): AlPlan {
  const rate = metalPerMinute(s.current);
  const nDrops = Math.floor((rate * HORIZON) / DROP_TONNES);
  const crews = new Machines(s.crews);
  const caster = new Machines(1);
  const furnaceFree = Array.from({ length: s.furnaces }, () => 0);
  const stop = s.casterStop ? AL_CASTER_STOP : undefined;

  const crucibles: Crucible[] = [];
  for (let k = 0; k < nDrops * CRUCIBLES_PER_DROP; k += 1) {
    const ready = (k * CRUCIBLE_TONNES) / rate;
    const tap = crews.book(ready, TAP_MINUTES);
    crucibles.push({ id: k, drop: Math.floor(k / CRUCIBLES_PER_DROP), ops: [{ station: "tap", arrive: ready, ...tap }] });
  }

  const drops: Drop[] = [];
  const ingots: Ingot[] = [];
  for (let d = 0; d < nDrops; d += 1) {
    const route = routeFor(d, s);
    const group = crucibles.slice(d * CRUCIBLES_PER_DROP, (d + 1) * CRUCIBLES_PER_DROP);
    const firstArrive = group[0].ops[0].end + TRUCK_MINUTES;
    let slot = 0;
    for (let i = 1; i < furnaceFree.length; i += 1) if (furnaceFree[i] < furnaceFree[slot]) slot = i;
    const start = Math.max(firstArrive, furnaceFree[slot]);
    let pourEnd = start;
    for (const c of group) {
      const arrive = c.ops[0].end + TRUCK_MINUTES;
      const pourStart = Math.max(arrive, pourEnd);
      pourEnd = pourStart + POUR_MINUTES;
      c.ops.push({ station: "furnace", arrive, start: pourStart, end: pourEnd, slot });
    }
    const treatEnd = pourEnd + TREAT_MINUTES;
    const cast = caster.book(treatEnd, s.castMinutes, stop);
    furnaceFree[slot] = cast.end;
    drops.push({
      id: d,
      route,
      ops: [
        { station: "furnace", arrive: firstArrive, start, end: cast.end, slot },
        { station: "caster", arrive: treatEnd, ...cast },
      ],
    });
    for (let k = 0; k < INGOTS_PER_DROP; k += 1) {
      ingots.push({ id: d * INGOTS_PER_DROP + k, drop: d, route, ops: [{ station: "caster", arrive: cast.start, start: cast.start, end: cast.end + k * LIFT_MINUTES, slot: k }] });
    }
  }

  const sheet = (i: Ingot) => i.route !== "billet";
  const downstream: [AlStationId, Machines, number, (i: Ingot) => boolean][] = [
    ["saw", new Machines(1), SAW_MINUTES, (i) => i.route === "billet"],
    ["scalper", new Machines(1), SCALP_MINUTES, sheet],
    ["preheat", new Machines(PREHEAT_SLOTS), PREHEAT_MINUTES, sheet],
    ["hot", new Machines(1), HOT_MINUTES, sheet],
    ["cold", new Machines(1), COLD_MINUTES, (i) => i.route === "cold"],
    ["finish", new Machines(1), FINISH_MINUTES, (i) => i.route === "cold"],
    ["dispatch", new Machines(DISPATCH_BAYS), DISPATCH_MINUTES, () => true],
  ];
  for (const [station, machines, minutes, applies] of downstream) {
    const queue = ingots
      .filter(applies)
      .map((ingot) => ({ ingot, arrive: ingot.ops[ingot.ops.length - 1].end + TRANSPORT[station]! }))
      .sort((a, b) => a.arrive - b.arrive);
    for (const { ingot, arrive } of queue) ingot.ops.push({ station, arrive, ...machines.book(arrive, minutes) });
  }
  for (const ingot of ingots) {
    const station: AlStationId = ingot.route === "billet" ? "billets" : "yard";
    const arrive = ingot.ops[ingot.ops.length - 1].end + TRANSPORT[station]!;
    ingot.ops.push({ station, arrive, start: arrive, end: Infinity, slot: 0 });
  }

  const partial = { scenario: s, crucibles, drops, ingots };
  const ranked = alStations.map((st) => st.id).sort((a, b) => alUtilization(partial, b) - alUtilization(partial, a));
  const shipped = ingots.filter((i) => i.ops[i.ops.length - 1].start <= HORIZON);
  const waits = [
    ...crucibles.flatMap((c) => c.ops.map((op) => op.start - op.arrive)),
    ...drops.map((d) => d.ops[1].start - d.ops[1].arrive),
    ...ingots.flatMap((i) => i.ops.slice(1, -1).map((op) => op.start - op.arrive)),
  ];

  return {
    ...partial,
    kpis: {
      produced: rate * HORIZON,
      tapped: crucibles.filter((c) => c.ops[0].end <= HORIZON).length * CRUCIBLE_TONNES,
      cast: drops.filter((d) => d.ops[1].end <= HORIZON).length * DROP_TONNES,
      coils: ingots.filter((i) => (i.ops.find((op) => op.station === "hot")?.end ?? Infinity) <= HORIZON).length,
      shippedCoils: shipped.filter(sheet).length,
      hot: shipped.filter((i) => i.route === "hot").length,
      cold: shipped.filter((i) => i.route === "cold").length,
      finishedCold: ingots.filter((i) => (i.ops.find((op) => op.station === "finish")?.end ?? Infinity) <= HORIZON).length,
      billetTonnes: shipped.filter((i) => i.route === "billet").length * INGOT_TONNES,
      dispatchedTonnes: shipped.length * INGOT_TONNES,
      backlog: crucibles.filter((c) => c.ops[0].start > HORIZON).length * CRUCIBLE_TONNES,
      bottleneck: ranked[0],
      avgWait: waits.reduce((a, b) => a + b, 0) / Math.max(waits.length, 1),
    },
  };
}

export function alUtilization(plan: Pick<AlPlan, "scenario" | "crucibles" | "drops" | "ingots">, id: AlStationId, horizon = HORIZON) {
  if (id === "yard" || id === "billets") return 0;
  if (id === "tap") return busyShare(plan.crucibles.map((c) => c.ops[0]), plan.scenario.crews, horizon);
  if (id === "furnace") return busyShare(plan.drops.map((d) => d.ops[0]), plan.scenario.furnaces, horizon);
  if (id === "caster") return busyShare(plan.drops.map((d) => d.ops[1]), 1, horizon);
  const ops = plan.ingots.flatMap((i) => i.ops.filter((op) => op.station === id));
  const capacity = id === "preheat" ? PREHEAT_SLOTS : id === "dispatch" ? DISPATCH_BAYS : 1;
  return busyShare(ops, capacity, horizon);
}
