import type * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { PULL, caps, type GlassChainPlan } from "@/lib/glass-chain-sim";

export type GlassChainState = { plan: GlassChainPlan; t: number };

const focus: Record<string, [number, number, number]> = {
  erp: [70, -20, 8],
  logistics: [18, -16, 7],
  batch: [8, 0, 11],
  furnace: [36, -1, 14],
  float: [68, -1, 12],
  cold: [100, -1, 10],
  finish: [128, 2, 10],
  customers: [154, 4, 8],
};

const SAND = 0xc4b59a;
const GLASS = 0x4f9ec4;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function level(mesh: THREE.Mesh, height: number, f: number) {
  const k = Math.max(0.04, clamp01(f));
  mesh.scale.y = k;
  mesh.position.y = (height * k) / 2;
}

function flowClock() {
  let lastT = Number.NaN;
  let phase = 0;
  let lastNow = 0;
  return (t: number) => {
    const now = performance.now();
    if (!lastNow) lastNow = now;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    if (Number.isFinite(lastT) && t !== lastT) phase += dt;
    lastT = t;
    return phase;
  };
}

function ride(mesh: THREE.Mesh, path: [number, number][], phase: number, offset: number, y: number, running: boolean, speed = 0.18) {
  mesh.visible = running;
  if (!running) return;
  const [x, z] = along(path, (phase * speed + offset) % 1);
  mesh.position.set(x, y, z);
}

const BATCH_ROAD: [number, number][] = [
  [14, 8],
  [28, 8],
  [40, 7],
];
const MELT_ROAD: [number, number][] = [
  [44, 7],
  [62, 7],
  [78, 7],
];
const RIBBON_ROAD: [number, number][] = [
  [82, 7],
  [100, 7],
  [116, 7],
];
const PACK_ROAD: [number, number][] = [
  [118, 8],
  [136, 9],
  [154, 10],
];

function deck(kit: Kit, path: [number, number][], y = 0.55) {
  for (let i = 0; i < path.length - 1; i += 1) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const mesh = kit.box(kit.stage.scene, [len, 0.16, 1.3], C.dark, [(x0 + x1) / 2, y, (z0 + z1) / 2]);
    mesh.rotation.y = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  }
}

export function buildGlassChain3D(kit: Kit): Built<GlassChainState> {
  const { unit, box, cyl, stage } = kit;

  stage.path(BATCH_ROAD);
  stage.path(MELT_ROAD);
  stage.path(RIBBON_ROAD);
  stage.path(PACK_ROAD);
  deck(kit, BATCH_ROAD);
  deck(kit, MELT_ROAD);
  deck(kit, RIBBON_ROAD, 0.5);
  deck(kit, PACK_ROAD, 0.45);

  const erp = unit("erp", "Works ERP", 70, -20, 7);
  box(erp, [16, 4.4, 5.4], C.wall, [0, 2.2, 0]);
  box(erp, [16.2, 0.5, 5.6], C.accent, [0, 3.7, 0]);
  box(erp, [3.4, 1.4, 0.14], C.sea, [-3.6, 2.2, 2.8]);
  box(erp, [3.4, 1.4, 0.14], C.sea, [2.8, 2.2, 2.8]);

  const logistics = unit("logistics", "Raw-material desk", 18, -16, 6);
  box(logistics, [12, 3.6, 4.4], C.wall, [0, 1.8, 0]);
  box(logistics, [3.6, 1.2, 1.6], C.metal, [4.2, 0.7, 3.2]);

  const batch = unit("batch", "Batch house", 8, 0, 12);
  box(batch, [18, 0.28, 12], C.wall, [0, 0.12, 0]);
  [-4.4, -1.4, 1.6].forEach((x) => {
    cyl(batch, 1.45, 7.2, C.steel, [x, 3.8, -2.6]);
    cyl(batch, 1.05, 1.1, C.metal, [x, 0.8, -2.6]);
  });
  const sand = box(batch, [5.2, 2.6, 3.6], SAND, [4.6, 1.3, 2.6]);
  const culletPile = box(batch, [4.6, 2.2, 3.2], 0x3d8eb5, [4.8, 1.1, -0.4]);
  box(batch, [7.2, 4.2, 5], C.wall, [-1.2, 2.3, 2.8]);
  const mixer = cyl(batch, 1.5, 3, C.dark, [-1.2, 2.1, 2.8]);
  mixer.rotation.z = Math.PI / 2;
  cyl(batch, 0.4, 7.4, C.metal, [7.2, 3.8, -2.4]);

  const furnace = unit("furnace", "Melting furnace", 36, -1, 13);
  box(furnace, [28, 6.4, 10], C.wall, [0, 3.2, 0]);
  const crown = box(furnace, [25, 1.4, 8], C.steel, [0, 6.6, 0]);
  const melt = box(furnace, [22, 0.5, 6.4], C.hot, [0, 1.5, 0]);
  [-9, -3, 3, 9].forEach((x) => {
    box(furnace, [1.4, 0.7, 0.7], C.dark, [x, 4.2, 4.8]);
    box(furnace, [1.4, 0.7, 0.7], C.dark, [x, 4.2, -4.8]);
    box(furnace, [1.8, 0.18, 2.6], C.accent, [x, 3.2, 0]);
  });
  const stack = cyl(furnace, 0.8, 7.2, C.dark, [-11.4, 9.2, -2.6]);
  box(furnace, [6, 6.4, 4.2], C.steel, [-4, 3.2, 7.4]);
  box(furnace, [6, 6.4, 4.2], C.steel, [4.2, 3.2, 7.4]);
  box(furnace, [6, 6.4, 4.2], C.steel, [0, 3.2, -7.4]);

  const float = unit("float", "Float line", 68, -1, 10);
  box(float, [32, 4.6, 8], C.wall, [0, 2.3, 0], { transparent: true, opacity: 0.35 });
  const bath = box(float, [16, 0.4, 3.4], C.metal, [-6.4, 1.2, 0]);
  const ribbon = box(float, [15, 0.12, 2.4], GLASS, [-6.4, 1.5, 0]);
  const lehr = box(float, [12, 2.4, 4.2], C.cold, [8.2, 1.6, 0]);
  [-11, -7, -3].forEach((x) => {
    const r = cyl(float, 0.24, 2.8, C.dark, [x, 1.9, 0]);
    r.rotation.x = Math.PI / 2;
  });

  const cold = unit("cold", "Cold end", 100, -1, 9);
  box(cold, [22, 4.4, 8.4], C.wall, [0, 2.2, 0]);
  const cutter = box(cold, [0.35, 2.2, 4.4], C.accent, [0, 1.8, 0]);
  box(cold, [6, 0.16, 3.2], GLASS, [5.6, 1.3, 0]);
  box(cold, [0.3, 3.2, 0.3], C.steel, [-7, 1.7, -3.2]);
  box(cold, [0.3, 3.2, 0.3], C.steel, [7, 1.7, -3.2]);
  box(cold, [14, 0.22, 0.3], C.dark, [0, 3.2, 0]);

  const finish = unit("finish", "Coating and laminate", 128, 2, 9);
  box(finish, [22, 5.2, 9.4], C.wall, [0, 2.6, 0]);
  const coater = box(finish, [6, 1.8, 3.6], C.sea, [-4.6, 1.5, 0]);
  const autoclave = cyl(finish, 1.6, 6.2, C.steel, [4.8, 1.8, 0]);
  autoclave.rotation.z = Math.PI / 2;
  box(finish, [8, 0.16, 2.4], C.cold, [0, 1.3, 2.6]);

  const customers = unit("customers", "Yard and customers", 154, 4, 7);
  box(customers, [14, 0.28, 9], C.wall, [0, 0.12, 0]);
  [0, 1, 2, 3].forEach((i) => box(customers, [2.4, 2.2, 0.2], GLASS, [-4.2 + i * 2.6, 1.3, -2]));
  box(customers, [3.4, 1.5, 1.6], C.metal, [4.6, 0.85, 2.4]);

  box(stage.scene, [150, 0.08, 4.2], 0xe4e0dc, [84, 0.04, 8.2]);
  box(stage.scene, [4.6, 1.5, 1.8], C.metal, [10, 0.85, 12.4]);

  const batchLoads = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.6, 0.85, 1.4], SAND, [0, 1.15, 0]));
  const meltLoads = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.8, 0.45, 1.4], C.accent, [0, 1.05, 0]));
  const ribbonLoads = [0, 1, 2, 3, 4, 5].map(() => box(stage.scene, [3.2, 0.16, 1.6], GLASS, [0, 0.95, 0]));
  const packLoads = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.6, 0.85, 1.5], C.metal, [0, 1.05, 0]));
  const clock = flowClock();

  return {
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
    update: ({ plan, t }) => {
      const i = Math.max(0, Math.min(plan.days.length - 1, Math.floor(t)));
      const day = plan.days[i];
      const phase = clock(t);
      level(sand, 2.6, day.rawStock / caps.raw);
      level(culletPile, 2.2, day.culletStock / caps.cullet);
      const slowed = day.furnaceFactor < 1 || day.pulled < PULL * 0.95;
      setColor(melt, slowed ? C.amber : C.hot);
      setColor(crown, slowed ? C.amber : C.steel);
      setColor(stack, day.rawIn < 1 ? C.amber : C.dark);
      setColor(bath, day.pulled < 1 ? C.red : C.metal);
      setColor(ribbon, day.pulled < 1 ? C.red : GLASS);
      setColor(lehr, day.yield < 80 ? C.amber : C.cold);
      setColor(cutter, day.prime < day.pulled * 0.7 ? C.red : C.accent);
      setColor(coater, day.coated < 1 && day.prime > 1 ? C.red : C.sea);
      setColor(autoclave, day.laminated < 1 ? C.amber : C.steel);
      mixer.rotation.x = phase * 2;
      cutter.position.z = Math.sin(phase * 3) * 1.6;
      autoclave.rotation.x = phase * 0.4;
      batchLoads.forEach((m, n) => ride(m, BATCH_ROAD, phase, n / 5, 1.15, day.rawIn > 0 || day.pulled > 0, 0.2));
      meltLoads.forEach((m, n) => ride(m, MELT_ROAD, phase, n / 5, 1.05, day.pulled > 0, 0.18));
      ribbonLoads.forEach((m, n) => ride(m, RIBBON_ROAD, phase, n / 6, 0.95, day.pulled > 0, 0.18));
      packLoads.forEach((m, n) => ride(m, PACK_ROAD, phase, n / 5, 1.05, day.shipped > 0, 0.14));
    },
  };
}
