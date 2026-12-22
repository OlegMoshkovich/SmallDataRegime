import * as THREE from "three";
import { C, setColor, type Built, type Kit } from "@/components/plant-3d";
import { DAY_MIN, FURNACES, SLOTS_PER_FURNACE, TRUCK_EVERY_MIN, type MillPlan } from "@/lib/aluminum-mill-sim";

export type MillState = { plan: MillPlan; t: number };

const HOT_Z = -14;
const COLD_Z = 10;

const focus: Record<string, [number, number, number]> = {
  mes: [50, -28, 8],
  trains: [2, HOT_Z, 10],
  yard: [20, HOT_Z, 8],
  scalper: [32, HOT_Z, 6],
  furnaces: [46, HOT_Z, 9],
  hot: [66, HOT_Z, 10],
  coolStore: [84, HOT_Z, 8],
  rollShop: [100, HOT_Z, 6],
  cold: [84, COLD_Z, 7],
  finish: [66, COLD_Z, 9],
  store: [48, COLD_Z, 7],
  trucks: [32, COLD_Z, 7],
  customers: [14, COLD_Z, 7],
  quality: [100, COLD_Z, 6],
};

export function buildMill3D(kit: Kit): Built<MillState> {
  const { unit, box, cyl, stage } = kit;

  const coil = (parent: THREE.Object3D, at: [number, number, number], r = 0.9, color: number = C.metal) => {
    const c = cyl(parent, r, 1.4, color, at);
    c.rotation.x = Math.PI / 2;
    return c;
  };

  const mes = unit("mes", "Mill MES", 50, -28, 7);
  box(mes, [12, 4.5, 5], C.wall, [0, 2.25, 0]);
  box(mes, [12.1, 0.6, 5.1], C.accent, [0, 3.6, 0]);

  const trains = unit("trains", "Slab trains", 2, HOT_Z, 5);
  box(trains, [34, 0.2, 0.25], C.dark, [-8, 0.1, -0.9]);
  box(trains, [34, 0.2, 0.25], C.dark, [-8, 0.1, 0.9]);
  const consist = new THREE.Group();
  trains.add(consist);
  const loads = [0, 1, 2].flatMap((w) => {
    box(consist, [5, 1, 2.4], C.dark, [-w * 5.6, 0.8, 0]);
    return [0, 1].map((k) => box(consist, [4.2, 0.45, 1.6], C.metal, [-w * 5.6, 1.55 + k * 0.5, 0]));
  });

  const yard = unit("yard", "Slab yard", 20, HOT_Z, 6);
  box(yard, [9, 0.2, 7], C.wall, [0, 0.1, 0]);
  const slabs = Array.from({ length: 36 }, (_, i) => box(yard, [4, 0.45, 1.4], C.metal, [-2.2 + (Math.floor(i / 6) % 2) * 4.4, 0.45 + (i % 6) * 0.5, -2.2 + Math.floor(i / 12) * 2.2]));

  const scalper = unit("scalper", "Scalper", 32, HOT_Z, 5);
  box(scalper, [6, 1, 3], C.steel, [0, 0.5, 0]);
  box(scalper, [1.2, 3, 3.6], C.dark, [0, 2, 0]);
  const scalpSlab = box(scalper, [4.2, 0.5, 1.6], C.metal, [0, 1.25, 0]);

  const furnaces = unit("furnaces", "Preheat", 46, HOT_Z, 6);
  const slotMeshes: THREE.Mesh[] = [];
  for (let f = 0; f < FURNACES; f += 1) {
    const z = f ? 2.6 : -2.6;
    box(furnaces, [14, 3, 4.4], C.wall, [0, 1.5, z], { transparent: true, opacity: 0.35 });
    for (let i = 0; i < SLOTS_PER_FURNACE; i += 1) slotMeshes.push(box(furnaces, [1.3, 0.6, 3.4], C.hot, [-6 + i * 1.7, 0.6, z]));
  }

  const hot = unit("hot", "Hot mill", 66, HOT_Z, 8);
  const housings: THREE.Mesh[] = [];
  [-4, 3, 5, 7].forEach((x, k) => {
    const h = k === 0 ? 6 : 4.5;
    housings.push(box(hot, [0.8, h, 0.8], C.steel, [x, h / 2, -2.4]), box(hot, [0.8, h, 0.8], C.steel, [x, h / 2, 2.4]));
    const roll = cyl(hot, 0.45, 4, C.dark, [x, 1.6, 0]);
    roll.rotation.x = Math.PI / 2;
  });
  box(hot, [16, 0.6, 2], C.dark, [1, 0.3, 0]);
  const strip = box(hot, [1, 0.3, 1.6], C.accent, [-8, 0.9, 0], { emissive: 0x7a2a00 });
  const spareRoll = cyl(hot, 0.45, 4, C.amber, [-4, 1.6, 5]);
  spareRoll.rotation.x = Math.PI / 2;

  const coolStore = unit("coolStore", "Hot coils", 84, HOT_Z, 5);
  box(coolStore, [10, 0.2, 7], C.wall, [0, 0.1, 0]);
  const hotCoils = Array.from({ length: 40 }, (_, i) => coil(coolStore, [-4 + (i % 8) * 1.15, 0.95, -2.6 + Math.floor(i / 8) * 1.3], 0.5));

  const rollShop = unit("rollShop", "Roll shop", 100, HOT_Z, 6);
  box(rollShop, [7, 3.5, 6], C.wall, [0, 1.75, 0]);
  stage.path([
    [96, HOT_Z],
    [74, HOT_Z + 4],
  ]);

  stage.path([
    [84, HOT_Z + 4],
    [84, COLD_Z - 3],
  ]);
  const cold = unit("cold", "Cold mill", 84, COLD_Z, 7);
  box(cold, [1, 5, 1], C.steel, [0, 2.5, -2.2]);
  box(cold, [1, 5, 1], C.steel, [0, 2.5, 2.2]);
  const unwind = coil(cold, [-4, 1.2, 0], 1);
  const rewind = coil(cold, [4, 1.2, 0], 1);
  box(cold, [7, 0.15, 1.2], C.metal, [0, 1.2, 0]);

  const finish = unit("finish", "Finishing", 66, COLD_Z, 5);
  box(finish, [14, 1.5, 3], C.steel, [0, 0.75, 0]);
  const finishLamp = box(finish, [1, 1, 1], C.hot, [6, 2, 0]);

  const store = unit("store", "Coil store", 48, COLD_Z, 5);
  box(store, [9, 0.2, 6], C.wall, [0, 0.1, 0]);
  const finCoils = Array.from({ length: 12 }, (_, i) => coil(store, [-3 + (i % 4) * 2, 1, -1.6 + Math.floor(i / 4) * 1.6], 0.7, C.sea));

  const trucks = unit("trucks", "Trucks", 32, COLD_Z, 5);
  const truck = new THREE.Group();
  trucks.add(truck);
  box(truck, [2, 2, 2.2], C.dark, [3.4, 1, 0]);
  box(truck, [6, 0.4, 2.2], C.dark, [-0.8, 0.8, 0]);
  const truckLoad = [0, 1, 2].map((k) => coil(truck, [-2.8 + k * 2, 1.7, 0], 0.65, C.sea));

  const customers = unit("customers", "Customers", 14, COLD_Z, 6);
  box(customers, [7, 4, 6], C.steel, [0, 2, 0], { transparent: true, opacity: 0.5 });
  stage.path([
    [28, COLD_Z],
    [18, COLD_Z],
  ]);

  const quality = unit("quality", "Quality", 100, COLD_Z, 6);
  box(quality, [6, 3.5, 5], C.wall, [0, 1.75, 0]);
  const qLamp = box(quality, [1, 1, 1], C.sea, [0, 4, 0]);

  return {
    update: ({ plan, t }) => {
      const m = Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1));

      const tr = plan.trains.find((x) => t >= x.at - 25 && t < x.at + 20);
      consist.visible = !!tr;
      if (tr) {
        const k = Math.min(1, (t - (tr.at - 25)) / 25);
        const leave = t > tr.at ? Math.min(1, (t - tr.at) / 20) : 0;
        consist.position.x = -26 + k * 26 - leave * 30;
        loads.forEach((l) => (l.visible = t < tr.at));
      }

      slabs.forEach((s, i) => (s.visible = i < plan.yard[m]));
      scalpSlab.visible = plan.scalped[m] > 0;
      const ready = plan.ready[m];
      const heating = plan.heating[m];
      slotMeshes.forEach((s, i) => {
        s.visible = i < ready + heating;
        setColor(s, i < ready ? C.accent : C.hot);
      });

      const state = plan.hot[m];
      const p = plan.hotProgress[m];
      strip.visible = state === "rolling";
      if (state === "rolling") {
        const len = 1 + p * 10;
        strip.scale.x = len;
        strip.position.x = -6 + p * 14;
      }
      spareRoll.visible = state === "rollChange";
      housings.forEach((h) => setColor(h, state === "down" ? C.red : C.steel));

      hotCoils.forEach((c, i) => (c.visible = i < plan.coolStore[m]));
      const coldOn = plan.cold[m] === "running";
      if (coldOn) {
        unwind.rotation.y += 0.08;
        rewind.rotation.y += 0.08;
      }
      const pc = plan.coldProgress[m];
      unwind.scale.set(0.4 + 0.6 * (1 - pc), 1, 0.4 + 0.6 * (1 - pc));
      rewind.scale.set(0.4 + 0.6 * pc, 1, 0.4 + 0.6 * pc);
      setColor(qLamp, plan.cold[m] === "hold" ? C.red : C.sea);
      setColor(finishLamp, plan.finish[m] === "running" ? C.accent : C.hot);
      finCoils.forEach((c, i) => (c.visible = i < plan.coilStore[m]));

      const since = (m + 1) % TRUCK_EVERY_MIN;
      truck.position.x = since < 20 ? -(since / 20) * 16 : 0;
      truck.visible = !(since >= 14 && since < 20);
      truckLoad.forEach((c) => (c.visible = since < 20));
    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
