import { HORIZON, Machines, busyShare, mixRoute, type Op as TwinOp } from "./twin-sim";

export { HORIZON };

export type GlassStationId = "furnace" | "lehr" | "cutter" | "coater" | "laminator" | "yard";

export type GlassRoute = "clear" | "coated" | "laminated";

export type GlassScenario = {
  pullRate: number;
  thickness: number;
  culletShare: number;
  yieldPct: number;
  coatedShare: number;
  laminatedShare: number;
  coaterStop: boolean;
};

export const defaultGlassScenario: GlassScenario = {
  pullRate: 700,
  thickness: 4,
  culletShare: 25,
  yieldPct: 84,
  coatedShare: 45,
  laminatedShare: 45,
  coaterStop: false,
};

export const FURNACE_MAX_PULL = 900;
export const PACK_TONNES = 20;
export const COATER_STOP: [number, number] = [6 * 60, 8 * 60];

const LEHR_MINUTES = 45;
const CUTTER_MINUTES = 22;
const COATER_MINUTES = 65;
const LAMINATOR_MINUTES = 78;
const TRANSPORT: Partial<Record<GlassStationId, number>> = { cutter: 6, coater: 12, laminator: 14, yard: 10 };

export const glassStations: { id: Exclude<GlassStationId, "yard">; name: string }[] = [
  { id: "furnace", name: "Melting furnace" },
  { id: "lehr", name: "Annealing lehr" },
  { id: "cutter", name: "Cold-end cutting" },
  { id: "coater", name: "Magnetron coater" },
  { id: "laminator", name: "Laminating autoclave" },
];

export type GlassOp = TwinOp<GlassStationId>;

export type Pack = { id: number; route: GlassRoute; ops: GlassOp[] };

export type GlassPlan = {
  scenario: GlassScenario;
  packs: Pack[];
  kpis: {
    pulled: number;
    packedTonnes: number;
    culletTonnes: number;
    ribbonSpeed: number;
    energyGjPerT: number;
    shipped: number;
    clear: number;
    coated: number;
    laminated: number;
    bottleneck: Exclude<GlassStationId, "yard">;
    avgWait: number;
  };
};

/** Ribbon speed in m/min for a 3.21 m float ribbon (density 2.5 t/m³). */
export function ribbonSpeedMpm(pullRate: number, thicknessMm: number) {
  return pullRate / 1440 / (2.5 * 3.21 * (thicknessMm / 1000));
}

function routeFor(id: number, s: GlassScenario): GlassRoute {
  if (mixRoute(id, s.coatedShare, 37)) return "coated";
  return mixRoute(id, s.laminatedShare, 53) ? "laminated" : "clear";
}

export function buildGlassPlan(s: GlassScenario): GlassPlan {
  const goodRate = (s.pullRate * (s.yieldPct / 100)) / HORIZON;
  const nPacks = Math.floor((goodRate * HORIZON) / PACK_TONNES);

  const lehr = new Machines(6);
  const cutter = new Machines(1);
  const coater = new Machines(1);
  const laminator = new Machines(1);
  const stop = s.coaterStop ? COATER_STOP : undefined;

  const packs: Pack[] = [];
  for (let i = 0; i < nPacks; i += 1) {
    const route = routeFor(i, s);
    const enterLehr = (i * PACK_TONNES) / goodRate;
    const annealed = lehr.book(enterLehr, LEHR_MINUTES);
    const cutArrive = annealed.end + TRANSPORT.cutter!;
    const cut = cutter.book(cutArrive, CUTTER_MINUTES);
    const ops: GlassOp[] = [
      { station: "lehr", arrive: enterLehr, ...annealed },
      { station: "cutter", arrive: cutArrive, ...cut },
    ];
    packs.push({ id: i, route, ops });
  }

  const downstream: [GlassStationId, Machines, number, (p: Pack) => boolean, [number, number] | undefined][] = [
    ["coater", coater, COATER_MINUTES, (p) => p.route === "coated", stop],
    ["laminator", laminator, LAMINATOR_MINUTES, (p) => p.route === "laminated", undefined],
  ];

  for (const [station, machines, minutes, applies, blocked] of downstream) {
    const queue = packs
      .filter(applies)
      .map((pack) => ({ pack, arrive: pack.ops[pack.ops.length - 1].end + TRANSPORT[station]! }))
      .sort((a, b) => a.arrive - b.arrive);
    for (const { pack, arrive } of queue) {
      pack.ops.push({ station, arrive, ...machines.book(arrive, minutes, blocked) });
    }
  }

  for (const pack of packs) {
    const arrive = pack.ops[pack.ops.length - 1].end + TRANSPORT.yard!;
    pack.ops.push({ station: "yard", arrive, start: arrive, end: Infinity, slot: 0 });
  }

  const partial = { scenario: s, packs };
  const ranked = glassStations.map((st) => st.id).sort((a, b) => glassUtilization(partial, b) - glassUtilization(partial, a));
  const shipped = packs.filter((p) => p.ops[p.ops.length - 1].start <= HORIZON);
  const waits = packs.flatMap((p) => p.ops.slice(1, -1).map((op) => op.start - op.arrive));
  const packedTonnes = packs.filter((p) => p.ops[1].end <= HORIZON).length * PACK_TONNES;

  return {
    ...partial,
    kpis: {
      pulled: s.pullRate,
      packedTonnes,
      culletTonnes: Math.max(0, Math.round(s.pullRate * (1 - s.yieldPct / 100))),
      ribbonSpeed: ribbonSpeedMpm(s.pullRate, s.thickness),
      energyGjPerT: 5.8 * (1 - 0.0025 * s.culletShare),
      shipped: shipped.length,
      clear: shipped.filter((p) => p.route === "clear").length,
      coated: shipped.filter((p) => p.route === "coated").length,
      laminated: shipped.filter((p) => p.route === "laminated").length,
      bottleneck: ranked[0],
      avgWait: waits.reduce((a, b) => a + b, 0) / Math.max(waits.length, 1),
    },
  };
}

export function glassUtilization(plan: Pick<GlassPlan, "scenario" | "packs">, id: GlassStationId, horizon = HORIZON) {
  if (id === "yard") return 0;
  if (id === "furnace") return Math.min(plan.scenario.pullRate / FURNACE_MAX_PULL, 1);
  const ops = plan.packs.flatMap((p) => p.ops.filter((op) => op.station === id));
  return busyShare(ops, id === "lehr" ? 6 : 1, horizon);
}
