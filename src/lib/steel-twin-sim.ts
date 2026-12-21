export type StationId = "eaf" | "lf" | "caster" | "reheat" | "hsm" | "cold" | "galv" | "yard";

export type Route = "hot" | "cold" | "galv";

export type Scenario = {
  tapToTap: number;
  castMinutes: number;
  coldShare: number;
  galvShare: number;
  casterStop: boolean;
  heats: number;
};

export const defaultScenario: Scenario = {
  tapToTap: 50,
  castMinutes: 55,
  coldShare: 45,
  galvShare: 50,
  casterStop: false,
  heats: 30,
};

export const HORIZON = 24 * 60;
export const HEAT_TONNES = 150;
export const SLABS_PER_HEAT = 6;
export const SLAB_TONNES = HEAT_TONNES / SLABS_PER_HEAT;
export const CASTER_STOP: [number, number] = [6 * 60, 8 * 60];

export const stations: { id: StationId; name: string; capacity: number; unit: string }[] = [
  { id: "eaf", name: "Electric arc furnace", capacity: 1, unit: "heat" },
  { id: "lf", name: "Ladle furnaces", capacity: 2, unit: "heat" },
  { id: "caster", name: "Continuous caster", capacity: 1, unit: "heat" },
  { id: "reheat", name: "Reheat furnace", capacity: 14, unit: "slab" },
  { id: "hsm", name: "Hot strip mill", capacity: 1, unit: "slab" },
  { id: "cold", name: "Cold mill", capacity: 1, unit: "coil" },
  { id: "galv", name: "Galvanizing line", capacity: 1, unit: "coil" },
  { id: "yard", name: "Coil yard", capacity: Infinity, unit: "coil" },
];

export type Op = { station: StationId; arrive: number; start: number; end: number; slot: number };

export type Heat = { id: number; grade: string; ops: Op[] };

export type Slab = { id: number; heat: number; route: Route; ops: Op[] };

export type Plan = {
  heats: Heat[];
  slabs: Slab[];
  kpis: { castTonnes: number; coils: number; shipped: number; hot: number; cold: number; galv: number; bottleneck: StationId; avgWait: number };
};

const LF_MINUTES = 35;
const REHEAT_MINUTES = 150;
const HSM_MINUTES = 3.5;
const COLD_MINUTES = 7;
const GALV_MINUTES = 9;
export const TRANSPORT: Partial<Record<StationId, number>> = { lf: 8, caster: 10, reheat: 12, hsm: 6, cold: 20, galv: 15, yard: 10 };

function routeFor(heat: number, s: Scenario): Route {
  const x = ((heat * 37) % 100) + 0.5;
  if (x >= s.coldShare) return "hot";
  return ((heat * 53) % 100) + 0.5 < s.galvShare ? "galv" : "cold";
}

const gradeFor: Record<Route, string> = { hot: "S355 hot band", cold: "DC04 cold-rolled", galv: "DX51D+Z galvanized" };

class Machines {
  free: number[];
  constructor(n: number) {
    this.free = Array.from({ length: Math.min(n, 64) }, () => 0);
  }
  book(arrive: number, duration: number, blocked?: [number, number]) {
    let slot = 0;
    for (let i = 1; i < this.free.length; i += 1) if (this.free[i] < this.free[slot]) slot = i;
    let start = Math.max(arrive, this.free[slot]);
    if (blocked && start < blocked[1] && start + duration > blocked[0]) start = blocked[1];
    const end = start + duration;
    this.free[slot] = end;
    return { start, end, slot };
  }
}

export function buildPlan(s: Scenario): Plan {
  const eaf = new Machines(1);
  const lf = new Machines(2);
  const caster = new Machines(1);
  const reheat = new Machines(14);
  const hsm = new Machines(1);
  const cold = new Machines(1);
  const galv = new Machines(1);
  const stop = s.casterStop ? CASTER_STOP : undefined;

  const heats: Heat[] = [];
  const slabs: Slab[] = [];

  for (let h = 0; h < s.heats; h += 1) {
    const route = routeFor(h, s);
    const melt = eaf.book(0, s.tapToTap);
    const lfArrive = melt.end + TRANSPORT.lf!;
    const ref = lf.book(lfArrive, LF_MINUTES);
    const castArrive = ref.end + TRANSPORT.caster!;
    const cast = caster.book(castArrive, s.castMinutes, stop);
    heats.push({
      id: h,
      grade: gradeFor[route],
      ops: [
        { station: "eaf", arrive: 0, start: melt.start, end: melt.end, slot: melt.slot },
        { station: "lf", arrive: lfArrive, start: ref.start, end: ref.end, slot: ref.slot },
        { station: "caster", arrive: castArrive, start: cast.start, end: cast.end, slot: cast.slot },
      ],
    });

    for (let k = 0; k < SLABS_PER_HEAT; k += 1) {
      const cut = cast.start + ((k + 1) * s.castMinutes) / SLABS_PER_HEAT;
      const ops: Op[] = [{ station: "caster", arrive: cast.start, start: cast.start, end: cut, slot: 0 }];
      slabs.push({ id: h * SLABS_PER_HEAT + k, heat: h, route, ops });
    }
  }

  const downstream: [StationId, Machines, number, (sl: Slab) => boolean][] = [
    ["reheat", reheat, REHEAT_MINUTES, () => true],
    ["hsm", hsm, HSM_MINUTES, () => true],
    ["cold", cold, COLD_MINUTES, (sl) => sl.route !== "hot"],
    ["galv", galv, GALV_MINUTES, (sl) => sl.route === "galv"],
  ];

  for (const [station, machines, minutes, applies] of downstream) {
    const queue = slabs
      .filter(applies)
      .map((sl) => ({ sl, arrive: sl.ops[sl.ops.length - 1].end + TRANSPORT[station]! }))
      .sort((a, b) => a.arrive - b.arrive);
    for (const { sl, arrive } of queue) {
      const booked = machines.book(arrive, minutes);
      sl.ops.push({ station, arrive, ...booked });
    }
  }

  for (const sl of slabs) {
    const last = sl.ops[sl.ops.length - 1].end + TRANSPORT.yard!;
    sl.ops.push({ station: "yard", arrive: last, start: last, end: Infinity, slot: 0 });
  }

  const shippedSlabs = slabs.filter((sl) => sl.ops[sl.ops.length - 1].start <= HORIZON);
  const ranked = (["eaf", "lf", "caster", "reheat", "hsm", "cold", "galv"] as StationId[]).sort((a, b) => utilizationOf({ heats, slabs }, b) - utilizationOf({ heats, slabs }, a));
  const waits = [
    ...heats.flatMap((h) => h.ops.filter((op) => op.station !== "eaf").map((op) => op.start - op.arrive)),
    ...slabs.flatMap((sl) => sl.ops.filter((op) => op.station !== "yard" && op.station !== "caster").map((op) => op.start - op.arrive)),
  ];

  return {
    heats,
    slabs,
    kpis: {
      castTonnes: heats.filter((h) => h.ops[2].end <= HORIZON).length * HEAT_TONNES,
      coils: slabs.filter((sl) => sl.ops.find((op) => op.station === "hsm")!.end <= HORIZON).length,
      shipped: shippedSlabs.length,
      hot: shippedSlabs.filter((sl) => sl.route === "hot").length,
      cold: shippedSlabs.filter((sl) => sl.route === "cold").length,
      galv: shippedSlabs.filter((sl) => sl.route === "galv").length,
      bottleneck: ranked[0],
      avgWait: waits.reduce((a, b) => a + b, 0) / Math.max(waits.length, 1),
    },
  };
}

export function utilizationOf(plan: Pick<Plan, "heats" | "slabs">, id: StationId, horizon = HORIZON) {
  if (id === "yard") return 0;
  const capacity = stations.find((st) => st.id === id)!.capacity;
  const ops = id === "eaf" || id === "lf" || id === "caster" ? plan.heats.flatMap((h) => h.ops) : plan.slabs.flatMap((sl) => sl.ops);
  let busy = 0;
  for (const op of ops) if (op.station === id) busy += Math.max(0, Math.min(op.end, horizon) - Math.min(op.start, horizon));
  return busy / (horizon * capacity);
}
