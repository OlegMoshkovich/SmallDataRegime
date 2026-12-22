import * as THREE from "three";
import { C, setColor, type Built, type Kit } from "@/components/plant-3d";
import { CYCLE_MIN, DAY_MIN, DISPATCH_EVERY_MIN, PRESSES, RACK_BUFFER_CAP, type ExtrusionPlan } from "@/lib/aluminum-extrusion-sim";

export type ExtrusionState = { plan: ExtrusionPlan; t: number };

const LINE_Z = [-8, 8];

const focus: Record<string, [number, number, number]> = {
  mes: [62, -26, 8],
  trucksIn: [0, 0, 8],
  store: [13, 0, 8],
  heater: [25, 0, 9],
  press1: [39, LINE_Z[0], 7],
  press2: [39, LINE_Z[1], 7],
  dieShop: [39, -24, 6],
  cooling: [57, 0, 12],
  saw: [73, 0, 9],
  racks: [86, 0, 8],
  ovens: [100, 0, 10],
  packing: [114, 0, 7],
  dispatch: [127, 0, 7],
  customers: [140, 0, 7],
  quality: [100, -22, 6],
};

export function buildExtrusion3D(kit: Kit): Built<ExtrusionState> {
  const { unit, box, cyl, stage } = kit;

  const log = (parent: THREE.Object3D, at: [number, number, number], len = 3, color: number = C.metal) => {
    const c = cyl(parent, 0.35, len, color, at);
    c.rotation.z = Math.PI / 2;
    return c;
  };

  const mes = unit("mes", "MES", 62, -26, 7);
  box(mes, [12, 4.5, 5], C.wall, [0, 2.25, 0]);
  box(mes, [12.1, 0.6, 5.1], C.accent, [0, 3.6, 0]);

  const trucksIn = unit("trucksIn", "Trucks", 0, 0, 5);
  box(trucksIn, [3, 0.05, 30], C.dark, [0, 0.03, -10], { transparent: true, opacity: 0.25 });
  const inTruck = new THREE.Group();
  trucksIn.add(inTruck);
  box(inTruck, [2.2, 2, 2], C.dark, [0, 1, -3.4]);
  box(inTruck, [2.2, 0.4, 6], C.dark, [0, 0.8, 0.8]);
  const inLoad = [0, 1, 2].map((k) => log(inTruck, [0, 1.35 + k * 0.4, 0.8], 2));
  stage.path([
    [2, 0],
    [9, 0],
  ]);

  const store = unit("store", "Billets", 13, 0, 6);
  box(store, [7, 0.2, 10], C.wall, [0, 0.1, 0]);
  const logs = Array.from({ length: 36 }, (_, i) => log(store, [0, 0.45 + (i % 6) * 0.72, -4 + Math.floor(i / 6) * 1.6], 5));

  const heater = unit("heater", "Heaters", 25, 0, 6);
  const heaters = LINE_Z.map((z) => {
    box(heater, [7, 2, 2.4], C.wall, [0, 1, z], { transparent: true, opacity: 0.4 });
    return log(heater, [0, 1, z], 5.6, C.hot);
  });
  LINE_Z.forEach((z) => {
    stage.path([
      [17, 0],
      [21, z],
    ]);
    stage.path([
      [29, z],
      [34, z],
    ]);
  });

  const pressUnits = LINE_Z.map((z, k) => {
    const g = unit(`press${k + 1}`, `Press ${k + 1}`, 39, z, 7);
    box(g, [10, 0.6, 3.6], C.dark, [0, 0.3, 0]);
    [-4, 4].forEach((x) => {
      box(g, [0.8, 4.4, 0.8], C.steel, [x, 2.2, -1.5]);
      box(g, [0.8, 4.4, 0.8], C.steel, [x, 2.2, 1.5]);
    });
    box(g, [9, 0.8, 3.6], C.steel, [0, 4.6, 0]);
    const container = cyl(g, 1, 3, C.dark, [1, 2, 0]);
    container.rotation.z = Math.PI / 2;
    const ram = cyl(g, 0.5, 3, C.metal, [-2.5, 2, 0]);
    ram.rotation.z = Math.PI / 2;
    const die = box(g, [0.6, 2, 2], C.steel, [3, 2, 0]);
    return { ram, die, container };
  });

  const dieShop = unit("dieShop", "Die shop", 39, -24, 6);
  box(dieShop, [8, 3.5, 5], C.wall, [0, 1.75, 0]);
  const dieOven = box(dieShop, [2.4, 2, 2], C.hot, [2.4, 1.2, 2.8], { emissive: 0x401400 });
  stage.path([
    [39, -21],
    [39, LINE_Z[0] - 2],
  ]);

  const cooling = unit("cooling", "Cooling", 57, 0, 5);
  const strips = LINE_Z.map((z) => {
    box(cooling, [20, 0.8, 3], C.steel, [0, 0.4, z]);
    box(cooling, [20, 0.1, 0.4], C.sea, [0, 0.85, z - 1.2], { transparent: true, opacity: 0.6 });
    const s = box(cooling, [1, 0.25, 0.8], C.accent, [-9.5, 0.95, z], { emissive: 0x7a2a00 });
    return s;
  });

  const saw = unit("saw", "Saw", 73, 0, 6);
  LINE_Z.forEach((z) => {
    box(saw, [6, 1.2, 3], C.steel, [0, 0.6, z]);
    box(saw, [0.8, 2.6, 3.4], C.dark, [2.6, 1.3, z]);
  });
  stage.path([
    [76, LINE_Z[0]],
    [82, 0],
  ]);
  stage.path([
    [76, LINE_Z[1]],
    [82, 0],
  ]);

  const racks = unit("racks", "Racks", 86, 0, 6);
  box(racks, [7, 0.2, 14], C.wall, [0, 0.1, 0]);
  const rackMeshes = Array.from({ length: RACK_BUFFER_CAP }, (_, i) => box(racks, [2, 0.5, 1.6], C.hot, [-2.2 + (i % 3) * 2.2, 0.4 + Math.floor(i / 15) * 0.6, -6 + (Math.floor(i / 3) % 5) * 3]));

  const ovens = unit("ovens", "Ovens", 100, 0, 8);
  const ovenParts = [-5, 5].map((z) => {
    const shell = box(ovens, [8, 4.5, 6], C.wall, [0, 2.25, z], { transparent: true, opacity: 0.4 });
    const load = box(ovens, [6, 2.4, 4], C.hot, [0, 1.4, z], { emissive: 0x401400 });
    const lamp = box(ovens, [0.9, 0.9, 0.9], C.steel, [3.6, 5, z]);
    return { shell, load, lamp };
  });

  const packing = unit("packing", "Packing", 114, 0, 5);
  box(packing, [7, 2, 8], C.wall, [0, 1, 0], { transparent: true, opacity: 0.4 });
  const bundles = Array.from({ length: 16 }, (_, i) => box(packing, [2.2, 0.6, 1.4], C.sea, [-1.3 + (i % 2) * 2.6, 0.4 + Math.floor(i / 8) * 0.7, -3 + (Math.floor(i / 2) % 4) * 2]));

  const dispatch = unit("dispatch", "Dispatch", 127, 0, 5);
  const outTruck = new THREE.Group();
  dispatch.add(outTruck);
  box(outTruck, [2, 2, 2.2], C.dark, [3.4, 1, 0]);
  box(outTruck, [6, 0.4, 2.2], C.dark, [-0.8, 0.8, 0]);
  const outLoad = [0, 1, 2].map((k) => box(outTruck, [1.6, 0.6, 1.8], C.sea, [-2.8 + k * 2, 1.3, 0]));

  const customers = unit("customers", "Customers", 140, 0, 6);
  box(customers, [7, 4, 6], C.steel, [0, 2, 0], { transparent: true, opacity: 0.5 });
  stage.path([
    [131, 0],
    [136, 0],
  ]);

  const quality = unit("quality", "Lab", 100, -22, 6);
  box(quality, [6, 3.5, 5], C.wall, [0, 1.75, 0]);
  const qLamp = box(quality, [1, 1, 1], C.sea, [0, 4, 0]);

  return {
    update: ({ plan, t }) => {
      const m = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1)) : 0;

      const tr = plan.trucks.find((x) => t >= x.at - 20 && t < x.at + 15);
      inTruck.visible = !!tr;
      if (tr) {
        const k = Math.min(1, (t - (tr.at - 20)) / 20);
        const leave = t > tr.at ? Math.min(1, (t - tr.at) / 15) : 0;
        inTruck.position.z = -22 + k * 22 + leave * 20;
        inLoad.forEach((l) => (l.visible = t < tr.at));
      }

      const nLogs = Math.min(logs.length, Math.ceil(plan.store[m] / 12));
      logs.forEach((l, i) => (l.visible = i < nLogs));

      for (let k = 0; k < PRESSES; k += 1) {
        const state = plan.press[k][m];
        const p = state === "extruding" ? Math.min(1, plan.pressProgress[k][m] + (t - m) / CYCLE_MIN) : plan.pressProgress[k][m];
        const { ram, die, container } = pressUnits[k];
        ram.position.x = state === "extruding" ? -2.5 + p * 2.6 : -2.5;
        setColor(die, state === "down" ? C.red : state === "dieChange" ? C.amber : C.steel);
        setColor(container, state === "extruding" ? C.accent : C.dark);
        setColor(heaters[k], state === "extruding" ? C.accent : C.hot);
        const strip = strips[k];
        strip.visible = state === "extruding";
        if (state === "extruding") {
          const len = 1 + p * 18;
          strip.scale.x = len;
          strip.position.x = -10 + len / 2;
        }
      }
      setColor(
        dieOven,
        plan.press.some((p) => p[m] === "dieChange" || p[m] === "down") ? C.accent : C.hot,
      );

      rackMeshes.forEach((r, i) => (r.visible = i < plan.racks[m]));
      ovenParts.forEach(({ load, lamp, shell }, k) => {
        const st = plan.oven[k][m];
        load.visible = st !== "idle" || plan.ovenProgress[k][m] > 0;
        setColor(lamp, st === "down" ? C.red : st === "ageing" ? C.accent : C.steel);
        setColor(shell, st === "down" ? 0xf0c8c8 : C.wall);
        setColor(load, st === "down" ? C.amber : C.hot);
      });
      setColor(qLamp, plan.oven[1][m] === "down" || plan.press[0][m] === "down" ? C.red : C.sea);

      bundles.forEach((b, i) => (b.visible = i < plan.packed[m]));
      const since = (m + 1) % DISPATCH_EVERY_MIN;
      outTruck.position.x = since < 20 ? (since / 20) * 14 : 0;
      outTruck.visible = !(since >= 14 && since < 20);
      outLoad.forEach((c) => (c.visible = since < 20));
    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
