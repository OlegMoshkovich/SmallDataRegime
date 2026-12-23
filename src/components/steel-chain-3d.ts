import type * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { HM_RATE, caps, type SteelChainPlan } from "@/lib/steel-chain-sim";

export type SteelChainState = { plan: SteelChainPlan; t: number };

const focus: Record<string, [number, number, number]> = {
  erp: [78, -28, 8],
  logistics: [28, -22, 7],
  yard: [8, 0, 10],
  coke: [28, 0, 12],
  bf: [52, -4, 16],
  meltshop: [78, -4, 12],
  caster: [102, -4, 10],
  hsm: [128, -4, 10],
  finish: [152, 8, 9],
  customers: [176, 8, 7],
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function level(mesh: THREE.Mesh, height: number, f: number) {
  const k = Math.max(0.04, clamp01(f));
  mesh.scale.y = k;
  mesh.position.y = (height * k) / 2;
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
  const { unit, box, cyl, stage } = kit;

  stage.path(ORE_RAIL);
  stage.path(HM_ROAD);
  stage.path(SLAB_ROAD);
  stage.path(COIL_ROAD);

  const erp = unit("erp", "Works ERP", 78, -28, 7);
  box(erp, [14, 4.2, 5], C.wall, [0, 2.1, 0]);
  box(erp, [14.1, 0.5, 5.1], C.accent, [0, 3.4, 0]);

  const logistics = unit("logistics", "Raw-material desk", 28, -22, 6);
  box(logistics, [10, 3.4, 4], C.wall, [0, 1.7, 0]);

  const yard = unit("yard", "Ore and coal yard", 8, 0, 8);
  box(yard, [14, 0.2, 10], C.wall, [0, 0.1, 0]);
  const orePile = box(yard, [6, 3.2, 4], 0x6b5344, [-3, 1.6, -1]);
  const cokePile = box(yard, [4, 2.4, 3.2], C.dark, [3.4, 1.2, 1.4]);

  const coke = unit("coke", "Coke ovens", 28, 0, 9);
  for (let i = 0; i < 6; i += 1) box(coke, [1.4, 4.5, 6], C.steel, [-4 + i * 1.6, 2.25, 0]);
  const ovenGlow = box(coke, [10, 0.4, 6.2], C.accent, [0, 4.7, 0]);

  const bf = unit("bf", "Blast furnace", 52, -4, 14);
  cyl(bf, 3.2, 14, C.steel, [0, 7, 0]);
  cyl(bf, 2.2, 3, C.dark, [0, 15, 0]);
  const stoveA = cyl(bf, 1.1, 8, C.metal, [-5, 4, 2]);
  const stoveB = cyl(bf, 1.1, 8, C.metal, [-5, 4, -2]);
  const tap = box(bf, [1.2, 0.6, 2.4], C.hot, [3.4, 0.6, 0]);

  const melt = unit("meltshop", "BOF meltshop", 78, -4, 10);
  box(melt, [16, 7, 10], C.wall, [0, 3.5, 0]);
  const bof = cyl(melt, 2.2, 4.2, C.dark, [-2, 3.2, 0]);
  const ladle = cyl(melt, 1.1, 2.2, C.steel, [4, 1.3, 0]);

  const caster = unit("caster", "Slab caster", 102, -4, 8);
  box(caster, [12, 5, 6], C.wall, [0, 2.5, 0]);
  const strand = box(caster, [10, 0.5, 1.6], C.hot, [1, 1.2, 0]);
  const slabs = Array.from({ length: 8 }, (_, i) => box(caster, [2.4, 0.35, 1.1], C.metal, [-3 + (i % 4) * 2.2, 0.4 + Math.floor(i / 4) * 0.4, 3.4]));

  const hsm = unit("hsm", "Hot strip mill", 128, -4, 8);
  box(hsm, [18, 5.5, 7], C.wall, [0, 2.75, 0]);
  for (let i = 0; i < 5; i += 1) cyl(hsm, 0.7, 3.2, C.dark, [-6 + i * 3, 1.6, 0]).rotation.z = Math.PI / 2;
  const strip = box(hsm, [16, 0.15, 1.2], C.accent, [0, 1.1, 0]);

  const finish = unit("finish", "Cold mill and galv", 152, 8, 7);
  box(finish, [16, 4.5, 8], C.wall, [0, 2.25, 0]);
  const galv = box(finish, [4, 1.2, 3], C.sea, [4, 1.2, 0]);

  const customers = unit("customers", "Customers", 176, 8, 6);
  box(customers, [8, 3.2, 6], C.wall, [0, 1.6, 0]);

  const movers = [0, 1, 2].map(() => box(stage.scene, [1.4, 0.8, 1.1], C.metal, [0, 0.6, 0]));

  return {
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
    update: ({ plan, t }) => {
      const i = Math.max(0, Math.min(plan.days.length - 1, Math.floor(t)));
      const day = plan.days[i];
      const frac = t - i;
      level(orePile, 3.2, day.oreStock / caps.ore);
      level(cokePile, 2.4, day.cokeStock / caps.coke);
      const slowed = day.bfFactor < 1;
      setColor(tap, slowed ? C.amber : C.hot);
      setColor(stoveA, slowed ? C.amber : C.metal);
      setColor(stoveB, slowed ? C.amber : C.metal);
      setColor(ovenGlow, day.cokeStock < 4_000 ? C.red : C.accent);
      setColor(bof, day.steel < HM_RATE ? C.amber : C.dark);
      setColor(strand, day.slab < 1 ? C.red : C.hot);
      setColor(strip, day.hsm < 1 ? C.red : C.accent);
      setColor(galv, day.finished < 200 ? C.amber : C.sea);
      slabs.forEach((s, n) => {
        s.visible = n < Math.round((day.slabStock / caps.slab) * slabs.length);
      });
      const paths = [ORE_RAIL, HM_ROAD, COIL_ROAD];
      movers.forEach((m, n) => {
        const [x, z] = along(paths[n], (frac + n * 0.3) % 1);
        m.position.set(x, 0.7, z);
        m.visible = n === 0 ? day.oreIn > 0 : n === 1 ? day.hotMetal > 0 : day.hsm > 0;
      });
    },
  };
}
