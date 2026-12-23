import * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { ALG_DRI, ALG_MELT, caps, scrapNeed, type TosyaliPlan } from "@/lib/tosyali-chain-sim";

export type TosyaliChainState = { plan: TosyaliPlan; t: number };

const focus: Record<string, [number, number, number]> = {
  erp: [156, -34, 8],
  logistics: [98, -30, 7],
  scrap: [148, 10, 11],
  pellet: [14, -10, 10],
  dri: [46, -10, 12],
  algeria: [80, -10, 12],
  algalgav: [114, -4, 10],
  iskenderun: [182, 0, 13],
  flatmill: [216, 0, 11],
  osmaniye: [182, 22, 11],
  toyo: [214, 16, 10],
  spain: [292, 8, 9],
  solar: [182, 34, 8],
  libya: [80, 24, 8],
  senegal: [292, 24, 8],
  customers: [326, 6, 8],
};

const SCRAP = 0x6a625c;
const PELLET = 0x8d6844;
const DRI = 0x4d5960;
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

function siteBoundary(kit: Kit, x: number) {
  for (let z = -14; z <= 32; z += 1.15) {
    kit.box(kit.stage.scene, [0.28, 0.14, 0.62], 0x5c5856, [x, 0.08, z]);
  }
}

const PELLET_ROAD: [number, number][] = [
  [22, -10],
  [38, -10],
];
const DRI_ROAD: [number, number][] = [
  [56, -10],
  [70, -10],
];
const ALG_COIL_ROAD: [number, number][] = [
  [90, -6],
  [106, -4],
];
const ALG_EXPORT_ROAD: [number, number][] = [
  [122, -2],
  [122, -24],
  [318, -24],
  [326, 0],
];
const SCRAP_ISK_ROAD: [number, number][] = [
  [156, 8],
  [174, 2],
];
const SCRAP_OSM_ROAD: [number, number][] = [
  [148, 16],
  [166, 20],
  [182, 20],
];
const SLAB_ROAD: [number, number][] = [
  [192, 0],
  [206, 0],
];
const TOYO_ROAD: [number, number][] = [
  [224, 4],
  [224, 12],
  [214, 14],
];
const SPAIN_ROAD: [number, number][] = [
  [226, -2],
  [248, -8],
  [284, 4],
];
const TOYO_SHIP_ROAD: [number, number][] = [
  [224, 16],
  [248, 16],
  [248, 8],
  [318, 8],
];
const SPAIN_SHIP_ROAD: [number, number][] = [
  [302, 8],
  [318, 7],
];
const LONGS_ROAD: [number, number][] = [
  [192, 26],
  [248, 30],
  [318, 28],
  [326, 12],
];
const SOLAR_ROAD: [number, number][] = [
  [182, 30],
  [182, 26],
];

export function buildTosyaliChain3D(kit: Kit): Built<TosyaliChainState> {
  const { unit, box, cyl, tag, stage } = kit;

  siteBoundary(kit, 132);
  siteBoundary(kit, 262);
  siteBoundary(kit, 312);
  tag(stage.scene, "Algeria", [64, 0.5, 38]);
  tag(stage.scene, "Türkiye", [197, 0.5, 42]);
  tag(stage.scene, "Spain", [292, 0.5, 38]);

  for (const road of [PELLET_ROAD, DRI_ROAD, ALG_COIL_ROAD, ALG_EXPORT_ROAD, SCRAP_ISK_ROAD, SCRAP_OSM_ROAD, SLAB_ROAD, TOYO_ROAD, SPAIN_ROAD, TOYO_SHIP_ROAD, SPAIN_SHIP_ROAD, LONGS_ROAD, SOLAR_ROAD]) {
    stage.path(road);
  }

  const erp = unit("erp", "Group ERP", 156, -34, 8);
  box(erp, [18, 4.6, 5.6], C.wall, [0, 2.3, 0]);
  box(erp, [18.2, 0.45, 5.8], C.accent, [0, 3.7, 0]);
  box(erp, [3.8, 1.3, 0.12], C.sea, [-4.2, 2.3, 2.9]);
  box(erp, [3.8, 1.3, 0.12], C.sea, [3.4, 2.3, 2.9]);

  const logistics = unit("logistics", "Logistics", 98, -30, 6.5);
  box(logistics, [12, 3.4, 4.2], C.wall, [0, 1.7, 0]);
  box(logistics, [4.2, 1.1, 1.6], C.sea, [3.2, 0.7, 2.8]);

  const scrap = unit("scrap", "Scrap yard", 148, 10, 7.5);
  box(scrap, [16, 0.2, 12], C.wall, [0, 0.1, 0]);
  const scrapPile = box(scrap, [6.2, 3.4, 4.2], SCRAP, [-3.2, 1.7, -1.6]);
  box(scrap, [4.4, 2.2, 3.2], 0x8a817a, [3.6, 1.1, 2.2]);
  box(scrap, [1.2, 3.6, 1.2], C.dark, [-6.4, 1.8, 3.4]);

  const pellet = unit("pellet", "Pellet", 14, -10, 8);
  box(pellet, [12, 0.2, 10], C.wall, [0, 0.1, 0]);
  const pelletPile = box(pellet, [5, 2.8, 3.6], PELLET, [-2.4, 1.4, 1.4]);
  cyl(pellet, 1.1, 4.6, C.steel, [3.2, 2.3, -1.6]);
  const kiln = cyl(pellet, 0.8, 6.2, C.hot, [1.2, 1.4, -2.4]);
  kiln.rotation.z = Math.PI / 2;

  const dri = unit("dri", "MIDREX", 46, -10, 13);
  box(dri, [14, 0.2, 10], C.wall, [0, 0.1, 0]);
  const shaftA = cyl(dri, 1.5, 11, C.steel, [-2.6, 5.5, 0]);
  const shaftB = cyl(dri, 1.5, 11, C.steel, [2.4, 5.5, 0]);
  box(dri, [8, 0.4, 1.4], C.accent, [0, 8.4, 0]);
  const driPile = box(dri, [3.4, 2.2, 2.6], DRI, [4.6, 1.1, 3.2]);

  const algeria = unit("algeria", "Algeria EAF", 80, -10, 11);
  box(algeria, [16, 5.2, 10], C.wall, [0, 2.6, 0], { transparent: true, opacity: 0.28 });
  const algEaf = cyl(algeria, 2.1, 3.8, C.dark, [-2.2, 2.2, 0]);
  cyl(algeria, 0.28, 4.2, C.metal, [-2.2, 5.4, 0]);
  box(algeria, [6.4, 2.2, 3.2], C.steel, [4.2, 1.2, 0]);
  const algRoll = cyl(algeria, 0.7, 3.2, C.dark, [4.4, 1.6, 2.6]);
  algRoll.rotation.z = Math.PI / 2;

  const algalgav = unit("algalgav", "Galvanizing", 114, -4, 8);
  box(algalgav, [14, 3.6, 8], C.wall, [0, 1.8, 0], { transparent: true, opacity: 0.26 });
  box(algalgav, [4.2, 1.4, 2.4], C.sea, [-3, 1.1, 0]);
  box(algalgav, [3.2, 1.2, 2.2], C.cold, [3.2, 1.1, 0]);

  const iskenderun = unit("iskenderun", "Quantum", 182, 0, 13);
  box(iskenderun, [16, 5.6, 11], C.wall, [0, 2.8, 0], { transparent: true, opacity: 0.28 });
  const qA = cyl(iskenderun, 2.2, 4, C.dark, [-3, 2.3, -1.2]);
  const qB = cyl(iskenderun, 2.2, 4, C.dark, [2.2, 2.3, -1.2]);
  cyl(iskenderun, 0.26, 4.4, C.metal, [-3, 5.6, -1.2]);
  cyl(iskenderun, 0.26, 4.4, C.metal, [2.2, 5.6, -1.2]);
  const slabs = Array.from({ length: 6 }, (_, i) => box(iskenderun, [2, 0.3, 1], C.metal, [-4 + (i % 3) * 2.2, 0.35 + Math.floor(i / 3) * 0.34, 3.6]));

  const flatmill = unit("flatmill", "Flat mill", 216, 0, 10);
  box(flatmill, [16, 4.4, 9], C.wall, [0, 2.2, 0], { transparent: true, opacity: 0.26 });
  [-3.2, -1.1, 1, 3.1].forEach((x) => {
    const roll = cyl(flatmill, 0.62, 3, C.dark, [x, 1.4, 0]);
    roll.rotation.z = Math.PI / 2;
  });
  box(flatmill, [10, 0.12, 1.1], C.accent, [0.4, 1.05, 0]);

  const osmaniye = unit("osmaniye", "Osmaniye", 182, 22, 9);
  box(osmaniye, [16, 4.2, 8], C.wall, [0, 2.1, 0], { transparent: true, opacity: 0.26 });
  cyl(osmaniye, 1.6, 3.2, C.dark, [-3.4, 1.8, 0]);
  box(osmaniye, [6, 1.4, 2.2], C.steel, [3.2, 1, 0]);
  const bars = Array.from({ length: 5 }, (_, i) => box(osmaniye, [3.4, 0.28, 0.28], C.metal, [1.2, 0.4, 2.4 + i * 0.4]));

  const toyo = unit("toyo", "Toyo · Osmaniye", 214, 16, 9);
  box(toyo, [14, 3.8, 8], C.wall, [0, 1.9, 0], { transparent: true, opacity: 0.26 });
  box(toyo, [3.4, 1.3, 2.2], C.sea, [-3.2, 1.1, -1]);
  box(toyo, [3.2, 1.2, 2.2], C.cold, [2.6, 1.1, -1]);
  const toyoCoils = Array.from({ length: 4 }, (_, i) => {
    const c = cyl(toyo, 0.65, 1.2, C.metal, [-4 + i * 1.6, 0.8, 2.4]);
    c.rotation.x = Math.PI / 2;
    return c;
  });

  const spain = unit("spain", "Spain pipe", 292, 8, 8);
  box(spain, [12, 3.2, 7], C.wall, [0, 1.6, 0]);
  const pipe = cyl(spain, 0.7, 6.4, C.steel, [0, 1.2, 0]);
  pipe.rotation.z = Math.PI / 2;

  const solar = unit("solar", "Solar", 182, 34, 6.5);
  for (let i = 0; i < 4; i += 1) box(solar, [3.2, 0.12, 2.2], C.sea, [-5 + i * 3.4, 1.4, 0]);
  box(solar, [14, 1.2, 3], C.wall, [0, 0.6, 0]);

  const libya = unit("libya", "Libya", 80, 24, 7);
  box(libya, [10, 2.4, 6], C.wall, [0, 1.2, 0]);
  cyl(libya, 1.1, 5, C.steel, [0, 2.5, 0]);

  const senegal = unit("senegal", "Senegal", 292, 24, 7);
  box(senegal, [10, 2.2, 6], C.wall, [0, 1.1, 0]);
  box(senegal, [6, 0.8, 1.4], C.steel, [0, 1.6, 0]);

  const customers = unit("customers", "Customers", 326, 6, 7);
  box(customers, [10, 0.22, 8], C.wall, [0, 0.1, 0]);
  [0, 1, 2].forEach((i) => {
    const coil = cyl(customers, 0.7, 1.3, i === 2 ? C.sea : C.metal, [-2.6 + i * 1.8, 0.85, -1.2]);
    coil.rotation.x = Math.PI / 2;
  });

  const scrapLoads = [0, 1, 2].map(() => box(stage.scene, [1.7, 0.7, 1.05], SCRAP, [0, 0.7, 0]));
  const driLoads = [0, 1].map(() => box(stage.scene, [1.5, 0.6, 1], DRI, [0, 0.65, 0]));
  const slabLoads = [0, 1, 2].map(() => box(stage.scene, [2.1, 0.3, 1], C.metal, [0, 0.5, 0]));
  const coilLoads = [0, 1, 2].map(() => {
    const coil = cyl(stage.scene, 0.55, 1.1, C.metal, [0, 0.7, 0]);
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
      const need = scrapNeed(plan.scenario);
      level(scrapPile, 3.4, day.scrapStock / caps.scrap);
      level(pelletPile, 2.8, day.pelletStock / caps.pellet);
      level(driPile, 2.2, day.driStock / caps.dri);
      setColor(shaftA, day.dri < ALG_DRI * 0.8 ? C.amber : C.steel);
      setColor(shaftB, day.dri < ALG_DRI * 0.8 ? C.amber : C.steel);
      setColor(algEaf, day.algSteel < ALG_MELT * 0.85 ? C.amber : C.dark);
      setColor(qA, day.iskSteel < plan.scenario.iskRate * 0.85 ? C.amber : C.dark);
      setColor(qB, day.slab === 0 && day.iskSteel > 0 ? C.red : day.iskSteel < plan.scenario.iskRate * 0.85 ? C.amber : C.dark);
      setColor(kiln, day.pelletStock < 8_000 ? C.amber : C.hot);
      slabs.forEach((s, n) => {
        s.visible = n < Math.round((day.slabStock / caps.slab) * slabs.length);
      });
      toyoCoils.forEach((c, n) => {
        c.visible = n < Math.max(1, Math.round((day.coilStock / caps.coil) * toyoCoils.length));
      });
      bars.forEach((b) => {
        b.visible = day.longs > 0;
      });
      scrapLoads.forEach((m, n) => ride(m, n === 2 ? SCRAP_OSM_ROAD : SCRAP_ISK_ROAD, phase * 0.2, n / 3, 0.7, day.scrapStock > need * 2));
      driLoads.forEach((m, n) => ride(m, DRI_ROAD, phase * 0.26, n / 2, 0.65, day.dri > 0));
      slabLoads.forEach((m, n) => ride(m, SLAB_ROAD, phase * 0.24, n / 3, 0.5, day.slab > 0));
      coilLoads.forEach((m, n) => ride(m, n === 0 ? TOYO_ROAD : n === 1 ? SPAIN_ROAD : ALG_EXPORT_ROAD, phase * 0.18, n / 3, 0.7, day.flatCoil > 0 || day.algCoil > 0));
    },
  };
}
