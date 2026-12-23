import type * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { HM_RATE, caps, type SteelChainPlan } from "@/lib/steel-chain-sim";

export type SteelChainState = { plan: SteelChainPlan; t: number };

const focus: Record<string, [number, number, number]> = {
  erp: [78, -28, 8],
  logistics: [28, -22, 7],
  yard: [8, 0, 11],
  coke: [28, 0, 12],
  bf: [52, -4, 16],
  meltshop: [78, -4, 13],
  caster: [102, -4, 11],
  hsm: [128, -4, 11],
  finish: [152, 8, 10],
  customers: [176, 8, 8],
};

const ORE = 0x6b5344;
const PELLET = 0x8d6844;
const COAL = 0x2f2c2a;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function level(mesh: THREE.Mesh, height: number, f: number) {
  const k = Math.max(0.04, clamp01(f));
  mesh.scale.y = k;
  mesh.position.y = (height * k) / 2;
}

function ride(mesh: THREE.Mesh, path: [number, number][], phase: number, offset: number, y: number, running: boolean) {
  mesh.visible = running;
  if (!running) return;
  const [x, z] = along(path, (phase + offset) % 1);
  mesh.position.set(x, y, z);
}

function producerBoundary(kit: Kit, x: number, z0: number, z1: number) {
  for (let z = z0; z <= z1; z += 1.15) {
    kit.box(kit.stage.scene, [0.28, 0.14, 0.62], 0x5c5856, [x, 0.08, z]);
  }
}

function deck(kit: Kit, path: [number, number][], y = 0.18) {
  for (let i = 0; i < path.length - 1; i += 1) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const mesh = kit.box(kit.stage.scene, [len, 0.12, 1.5], 0xe4e0dc, [(x0 + x1) / 2, y, (z0 + z1) / 2]);
    mesh.rotation.y = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  }
}

const ORE_RAIL: [number, number][] = [
  [16, 2],
  [40, 2],
  [48, -2],
];
const HM_ROAD: [number, number][] = [
  [58, -2],
  [70, -2],
];
const SLAB_ROAD: [number, number][] = [
  [110, -2],
  [122, -2],
];
const COIL_ROAD: [number, number][] = [
  [136, -2],
  [148, 4],
  [168, 6],
];

export function buildSteelChain3D(kit: Kit): Built<SteelChainState> {
  const { unit, box, cyl, tag, stage } = kit;

  producerBoundary(kit, 65, -10, 16);
  producerBoundary(kit, 115, -10, 16);
  producerBoundary(kit, 140, -10, 16);
  producerBoundary(kit, 164, 2, 16);
  tag(stage.scene, "Ironmaking", [28, 0.5, 15.5]);
  tag(stage.scene, "Steelmaking", [90, 0.5, 14.5]);
  tag(stage.scene, "Rolling", [127, 0.5, 14.5]);
  tag(stage.scene, "Finishing", [152, 0.5, 16.2]);

  stage.path(ORE_RAIL);
  stage.path(HM_ROAD);
  stage.path(SLAB_ROAD);
  stage.path(COIL_ROAD);
  deck(kit, ORE_RAIL);
  deck(kit, HM_ROAD);
  deck(kit, SLAB_ROAD);
  deck(kit, COIL_ROAD);

  const erp = unit("erp", "Works ERP", 78, -28, 8);
  box(erp, [16, 4.4, 5.4], C.wall, [0, 2.2, 0]);
  box(erp, [16.2, 0.45, 5.6], C.accent, [0, 3.55, 0]);
  box(erp, [3.6, 1.3, 0.12], C.sea, [-3.8, 2.2, 2.8]);
  box(erp, [3.6, 1.3, 0.12], C.sea, [3.2, 2.2, 2.8]);

  const logistics = unit("logistics", "Raw-material desk", 28, -22, 6.5);
  box(logistics, [12, 3.6, 4.4], C.wall, [0, 1.8, 0]);
  box(logistics, [3.2, 1.1, 1.5], C.metal, [4.4, 0.65, 3.1]);
  box(logistics, [2.2, 0.9, 1.3], ORE, [-3.6, 0.55, 3.1]);

  const yard = unit("yard", "Ore and coal yard", 8, 0, 9);
  box(yard, [16, 0.22, 12], C.wall, [0, 0.1, 0]);
  const orePile = box(yard, [5.2, 3.2, 3.6], ORE, [-4.2, 1.6, -2.4]);
  const pelletPile = box(yard, [4.2, 2.6, 3.2], PELLET, [1.2, 1.3, -2.6]);
  const coalPile = box(yard, [4.4, 2.4, 3.2], COAL, [4.6, 1.2, 2.2]);
  box(yard, [7.4, 0.7, 2.2], C.steel, [-2.4, 0.55, 2.6]);
  box(yard, [0.35, 4.2, 0.35], C.dark, [-6.4, 2.2, 2.4]);
  box(yard, [5.2, 0.28, 0.45], C.accent, [-4.2, 4.1, 2.4]);
  const sinter = box(yard, [6.4, 0.7, 1.6], C.hot, [3.2, 0.7, 4.6]);

  const coke = unit("coke", "Coke ovens", 28, 0, 10);
  box(coke, [14, 0.2, 10], C.wall, [0, 0.08, 0]);
  cyl(coke, 1.3, 6.4, C.steel, [-5.6, 3.2, -2.6]);
  for (let i = 0; i < 7; i += 1) {
    box(coke, [1.15, 4.6, 6.2], C.steel, [-3.6 + i * 1.25, 2.3, 0.2]);
    box(coke, [0.7, 1.1, 0.12], C.dark, [-3.6 + i * 1.25, 1.3, 3.35]);
  }
  const ovenGlow = box(coke, [9.2, 0.35, 6.4], C.accent, [0.2, 4.75, 0.2]);
  box(coke, [8.4, 0.45, 2.2], C.dark, [0.4, 0.4, 4.2]);
  cyl(coke, 0.7, 5.4, C.metal, [5.6, 2.7, -3.2]);

  const bf = unit("bf", "Blast furnace", 52, -4, 16);
  cyl(bf, 3.3, 13.2, C.steel, [0, 6.6, 0]);
  cyl(bf, 3.7, 0.45, C.metal, [0, 6.4, 0]);
  cyl(bf, 2.1, 2.8, C.dark, [0, 14.2, 0]);
  box(bf, [1.1, 8.5, 0.7], C.dark, [-3.8, 5.2, 0]);
  const stoveA = cyl(bf, 1.05, 8.2, C.metal, [-5.4, 4.1, 2.4]);
  const stoveB = cyl(bf, 1.05, 8.2, C.metal, [-5.4, 4.1, 0]);
  const stoveC = cyl(bf, 1.05, 8.2, C.metal, [-5.4, 4.1, -2.4]);
  box(bf, [5.4, 3.2, 4.2], C.wall, [4.6, 1.6, 0]);
  const tap = box(bf, [1.6, 0.45, 2.2], C.hot, [3.6, 0.55, 0]);
  const torpedo = cyl(bf, 0.7, 3.4, C.steel, [7.4, 0.85, 1.6]);
  torpedo.rotation.z = Math.PI / 2;

  const melt = unit("meltshop", "BOF meltshop", 78, -4, 11);
  box(melt, [18, 6.4, 11], C.wall, [0, 3.2, 0], { transparent: true, opacity: 0.28 });
  const mixer = cyl(melt, 1.7, 3.2, C.steel, [-6.2, 1.8, -2.2]);
  const hmLevel = cyl(melt, 1.45, 2.6, C.hot, [-6.2, 1.5, -2.2]);
  box(melt, [3.4, 1.1, 2.4], COAL, [-6.2, 0.7, 2.6]);
  const bofA = cyl(melt, 1.7, 3.6, C.dark, [-1.4, 2.4, 0.4]);
  const bofB = cyl(melt, 1.7, 3.6, C.dark, [2.2, 2.4, 0.4]);
  const ladleFurnace = cyl(melt, 1.15, 2.4, C.steel, [6.2, 1.4, -1.6]);
  box(melt, [12, 0.28, 0.35], C.accent, [0.4, 5.4, 0]);

  const caster = unit("caster", "Slab caster", 102, -4, 9);
  box(caster, [14, 4.6, 8], C.wall, [0, 2.3, 0], { transparent: true, opacity: 0.26 });
  cyl(caster, 0.9, 2.2, C.steel, [-5.2, 1.3, -1.6]);
  box(caster, [2.4, 0.7, 1.5], C.metal, [-2.6, 2.4, 0]);
  box(caster, [1.1, 1.4, 1.3], C.dark, [-0.6, 1.6, 0]);
  const strand = box(caster, [7.2, 0.35, 1.3], C.hot, [3.2, 1.15, 0]);
  box(caster, [0.25, 1.6, 1.6], C.accent, [6.6, 1.4, 0]);
  const slabs = Array.from({ length: 8 }, (_, i) => box(caster, [2.2, 0.32, 1.05], C.metal, [-4.2 + (i % 4) * 2.3, 0.35 + Math.floor(i / 4) * 0.36, 3.2]));

  const hsm = unit("hsm", "Hot strip mill", 128, -4, 9.5);
  box(hsm, [20, 5.2, 8.4], C.wall, [0, 2.6, 0], { transparent: true, opacity: 0.26 });
  const reheat = box(hsm, [4.2, 2.4, 3.2], C.hot, [-7.2, 1.4, 0]);
  const rolls = [-3.2, -1.2, 0.8, 2.6, 4.4].map((x, i) => {
    const roll = cyl(hsm, i < 2 ? 0.85 : 0.62, 3.1, C.dark, [x, 1.45, 0]);
    roll.rotation.z = Math.PI / 2;
    return roll;
  });
  const strip = box(hsm, [14.5, 0.12, 1.15], C.accent, [1.2, 1.05, 0]);
  const coiler = cyl(hsm, 1.05, 1.6, C.metal, [7.4, 1.15, 0]);
  coiler.rotation.x = Math.PI / 2;

  const finish = unit("finish", "Cold mill and galv", 152, 8, 8);
  box(finish, [18, 4.4, 9], C.wall, [0, 2.2, 0], { transparent: true, opacity: 0.26 });
  [-6.2, -4.4, -2.6].forEach((x) => box(finish, [1.4, 0.9, 2.4], C.sea, [x, 0.7, -1.6]));
  [-0.4, 1.2].forEach((x) => {
    const roll = cyl(finish, 0.55, 2.6, C.dark, [x, 1.15, -1.4]);
    roll.rotation.z = Math.PI / 2;
  });
  box(finish, [2.4, 2.2, 2.2], C.cold, [3.4, 1.3, -1.4]);
  const galv = box(finish, [2.6, 1.1, 2.4], C.sea, [6.2, 0.85, -1.2]);
  const coils = Array.from({ length: 4 }, (_, i) => {
    const coil = cyl(finish, 0.7, 1.3, C.metal, [-5.4 + i * 1.7, 0.85, 2.6]);
    coil.rotation.x = Math.PI / 2;
    return coil;
  });

  const customers = unit("customers", "Customers", 176, 8, 6.5);
  box(customers, [12, 0.24, 8], C.wall, [0, 0.1, 0]);
  [0, 1, 2].forEach((i) => {
    const coil = cyl(customers, 0.75, 1.4, i === 2 ? C.sea : C.metal, [-3.4 + i * 1.8, 0.9, -1.6]);
    coil.rotation.x = Math.PI / 2;
  });
  box(customers, [3.6, 1.3, 1.6], C.metal, [3.6, 0.8, 2.2]);
  box(customers, [1.1, 1.1, 1.5], C.dark, [1.6, 0.7, 2.2]);

  const oreLoads = [0, 1, 2].map(() => box(stage.scene, [1.8, 0.7, 1.05], ORE, [0, 0.7, 0]));
  const hmLoads = [0, 1].map(() => {
    const ladle = cyl(stage.scene, 0.55, 2.4, C.steel, [0, 0.7, 0]);
    ladle.rotation.z = Math.PI / 2;
    return ladle;
  });
  const slabLoads = [0, 1, 2].map(() => box(stage.scene, [2.2, 0.32, 1.05], C.metal, [0, 0.55, 0]));
  const coilLoads = [0, 1, 2].map(() => {
    const coil = cyl(stage.scene, 0.55, 1.15, C.metal, [0, 0.7, 0]);
    coil.rotation.x = Math.PI / 2;
    return coil;
  });

  return {
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
    update: ({ plan, t }) => {
      const tt = Number.isFinite(t) ? Math.max(0, t) : 0;
      const i = Math.max(0, Math.min(plan.days.length - 1, Math.floor(tt)));
      const day = plan.days[i];
      const phase = tt * 1.6;
      level(orePile, 3.2, day.oreStock / caps.ore);
      level(pelletPile, 2.6, day.oreStock / caps.ore);
      level(coalPile, 2.4, day.cokeStock / caps.coke);
      level(hmLevel, 2.6, day.hmStock / caps.hotMetal);
      const slowed = day.bfFactor < 1;
      setColor(tap, slowed ? C.amber : C.hot);
      setColor(stoveA, slowed ? C.amber : C.metal);
      setColor(stoveB, slowed ? C.amber : C.metal);
      setColor(stoveC, slowed ? C.amber : C.metal);
      setColor(sinter, day.oreStock < 8_000 ? C.amber : C.hot);
      setColor(ovenGlow, day.cokeStock < 4_000 ? C.red : C.accent);
      setColor(bofA, day.steel < HM_RATE ? C.amber : C.dark);
      setColor(bofB, day.steel < HM_RATE ? C.amber : C.dark);
      setColor(mixer, day.hmStock < 800 ? C.amber : C.steel);
      setColor(ladleFurnace, day.steel < 1 ? C.amber : C.steel);
      setColor(strand, day.slab < 1 ? C.red : C.hot);
      setColor(reheat, day.hsm < 1 ? C.amber : C.hot);
      setColor(strip, day.hsm < 1 ? C.red : C.accent);
      setColor(galv, day.finished < 200 ? C.amber : C.sea);
      slabs.forEach((s, n) => {
        s.visible = n < Math.round((day.slabStock / caps.slab) * slabs.length);
      });
      coils.forEach((c, n) => {
        c.visible = n < Math.max(1, Math.round((day.coilStock / caps.coil) * coils.length));
      });
      rolls.forEach((roll) => {
        roll.rotation.x = phase * 2.4;
      });
      coiler.rotation.z = phase * 1.8;
      oreLoads.forEach((m, n) => ride(m, ORE_RAIL, phase * 0.22, n / 3, 0.7, day.oreIn > 0 || day.hotMetal > 0));
      hmLoads.forEach((m, n) => ride(m, HM_ROAD, phase * 0.28, n / 2, 0.75, day.hotMetal > 0));
      slabLoads.forEach((m, n) => ride(m, SLAB_ROAD, phase * 0.26, n / 3, 0.52, day.slab > 0));
      coilLoads.forEach((m, n) => ride(m, COIL_ROAD, phase * 0.2, n / 3, 0.7, day.hsm > 0));
    },
  };
}
