import * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import type { BatchPlan, ColdPlan, FinishPlan, FloatPlan, FurnacePlan } from "@/lib/glass-day-sims";

const minute = (t: number) => Math.max(0, Math.min(1439, Math.floor(t)));
const SAND = 0xc4b59a;
const CULLET = 0x3d8eb5;
const GLASS = 0x4f9ec4;

function focusMap(map: Record<string, [number, number, number]>) {
  return (id: string) => {
    const f = map[id];
    return f ? { at: [f[0], f[1]] as [number, number], radius: f[2] } : null;
  };
}

/** Wall-clock phase that advances only while the simulation clock is moving. */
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

function ride(mesh: THREE.Mesh, path: [number, number][], phase: number, offset: number, y: number, running: boolean, speed = 0.22) {
  mesh.visible = running;
  if (!running) return;
  const f = (phase * speed + offset) % 1;
  const [x, z] = along(path, f);
  const ahead = f + 0.015;
  const [nx, nz] = ahead <= 1 ? along(path, ahead) : along(path, Math.max(0, f - 0.015));
  const dx = ahead <= 1 ? nx - x : x - nx;
  const dz = ahead <= 1 ? nz - z : z - nz;
  mesh.position.set(x, y, z);
  // Meshes are built with their length along local +X.
  if (dx !== 0 || dz !== 0) mesh.rotation.y = Math.atan2(-dz, dx);
}

function belt(kit: Kit, parent: THREE.Object3D, length: number, at: [number, number, number]) {
  const { box, cyl } = kit;
  box(parent, [length, 0.18, 1.15], C.dark, at);
  const rollers = Math.max(4, Math.round(length / 1.3));
  const spins: THREE.Mesh[] = [];
  for (let i = 0; i < rollers; i += 1) {
    const r = cyl(parent, 0.22, 1.25, C.metal, [at[0] - length / 2 + 0.5 + i * ((length - 1) / Math.max(1, rollers - 1)), at[1] - 0.22, at[2]]);
    r.rotation.x = Math.PI / 2;
    spins.push(r);
  }
  return spins;
}

function run(kit: Kit, path: [number, number][], y = 0.85) {
  const spins: THREE.Mesh[] = [];
  for (let i = 0; i < path.length - 1; i += 1) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const holder = kit.stage.add(new THREE.Group(), (x0 + x1) / 2, 0, (z0 + z1) / 2);
    holder.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
    spins.push(...belt(kit, holder, Math.max(1.2, len), [0, y, 0]));
  }
  return spins;
}

function spin(rollers: THREE.Mesh[], _phase: number, _running: boolean) {
  rollers.forEach((r) => {
    r.rotation.x = Math.PI / 2;
    r.rotation.z = 0;
  });
}

export function buildBatch3D(kit: Kit): Built<{ plan: BatchPlan; t: number }> {
  const { unit, box, cyl, stage } = kit;
  const focus = focusMap({
    mes: [48, -20, 8],
    sand: [6, 2, 10],
    cullet: [26, 4, 9],
    mixer: [48, 0, 10],
    bin: [72, 0, 9],
    furnace: [94, 0, 9],
  });

  const rawPath: [number, number][] = [
    [10, 3.2],
    [26, 3.2],
    [44, 0.4],
  ];
  const culletPath: [number, number][] = [
    [28, -1.6],
    [38, -0.6],
    [46, 0.2],
  ];
  const mixPath: [number, number][] = [
    [54, 0],
    [68, 0],
  ];
  const feedPath: [number, number][] = [
    [76, 0],
    [90, 0],
  ];
  stage.path(rawPath);
  stage.path(culletPath);
  stage.path(mixPath);
  stage.path(feedPath);

  const mes = unit("mes", "Batch MES", 48, -20, 7);
  box(mes, [16, 4.2, 5.2], C.wall, [0, 2.1, 0]);
  box(mes, [16.2, 0.45, 5.4], C.accent, [0, 3.6, 0]);
  box(mes, [3.2, 1.4, 0.14], C.sea, [-3.4, 2.2, 2.7]);
  box(mes, [3.2, 1.4, 0.14], C.sea, [2.4, 2.2, 2.7]);

  const sand = unit("sand", "Raw silos", 6, 2, 12);
  box(sand, [16, 0.35, 10], C.wall, [0, 0.16, 0]);
  const silos = [-4.2, 0, 4.2].map((x, i) => {
    cyl(sand, 1.7, 8.4, C.steel, [x, 5.2, -1.6]);
    cyl(sand, 1.55, 1.6, C.metal, [x, 1.3, -1.6]);
    box(sand, [0.45, 3.2, 0.45], C.dark, [x, 2, 1.2]);
    return box(sand, [1.8, 0.9, 1.8], i === 1 ? 0xd9c7a4 : SAND, [x, 9.2, -1.6]);
  });
  cyl(sand, 0.55, 9.2, C.metal, [7.2, 4.8, -1.4]);
  box(sand, [1.4, 1.1, 1.4], C.dark, [7.2, 9.4, -1.4]);
  const sandRollers = belt(kit, sand, 12, [1.2, 1.35, 3.4]);

  const cullet = unit("cullet", "Cullet bay", 26, 4, 8);
  box(cullet, [12, 2.2, 7.4], C.steel, [0, 1.1, 0]);
  const pile = box(cullet, [9.4, 2.1, 5.4], CULLET, [0, 2.1, 0]);
  const chunks = [0, 1, 2, 3, 4, 5].map((i) => box(cullet, [1.1, 0.4, 0.8], GLASS, [-3.2 + (i % 3) * 2.4, 3.3, -1.4 + Math.floor(i / 3) * 2.2]));
  box(cullet, [2.2, 2.6, 2.2], C.dark, [4.6, 1.5, 2.4]);

  const mixer = unit("mixer", "Weigh and mix", 48, 0, 10);
  box(mixer, [14, 6.4, 9], C.wall, [0, 3.2, 0]);
  box(mixer, [14.2, 0.4, 9.2], C.steel, [0, 6.5, 0]);
  [-3.6, 0, 3.6].forEach((x) => {
    cyl(mixer, 0.85, 1.8, C.metal, [x, 5.2, 2.4]);
    box(mixer, [1.5, 0.25, 1.5], SAND, [x, 4.2, 2.4]);
  });
  const drum = cyl(mixer, 1.9, 4.2, C.dark, [0, 2.3, -0.4]);
  drum.rotation.z = Math.PI / 2;
  const drumBand = box(mixer, [0.28, 3.6, 0.28], C.accent, [0, 2.3, 1.7]);
  box(mixer, [3.4, 1.6, 0.16], C.sea, [-3.2, 3.4, 4.6]);

  const bin = unit("bin", "Day bin", 72, 0, 11);
  cyl(bin, 2.6, 6.6, C.metal, [0, 4.6, 0]);
  const hopper = cyl(bin, 2.3, 2, C.steel, [0, 1.3, 0]);
  const fill = box(bin, [2.4, 2.6, 2.4], SAND, [0, 4.6, 0]);
  box(bin, [1.2, 4.2, 1.2], C.dark, [3.4, 2.2, 0]);

  const furnace = unit("furnace", "To the furnace", 94, 0, 8);
  box(furnace, [12, 5.6, 8.4], C.wall, [0, 2.8, 0]);
  box(furnace, [5.2, 1.8, 3.4], SAND, [-2, 1.4, 0]);
  const dog = box(furnace, [2.4, 0.5, 2.8], C.hot, [2.4, 1.1, 0]);
  box(furnace, [12.2, 0.4, 8.6], C.steel, [0, 5.7, 0]);

  const rollers = [...sandRollers, ...run(kit, rawPath, 1.15), ...run(kit, culletPath, 1.1), ...run(kit, mixPath, 1.2), ...run(kit, feedPath, 1.15)];

  const rawLoads = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.1, 0.7, 1.15], SAND, [0, 1.7, 0]));
  const culletLoads = [0, 1, 2, 3].map(() => box(stage.scene, [1.7, 0.55, 1.05], CULLET, [0, 1.6, 0]));
  const mixLoads = [0, 1, 2, 3].map(() => box(stage.scene, [2, 0.65, 1.15], 0xd7c4a2, [0, 1.75, 0]));
  const feedLoads = [0, 1, 2, 3].map(() => box(stage.scene, [1.9, 0.6, 1.1], SAND, [0, 1.65, 0]));
  const truckPath: [number, number][] = [
    [-8, 12.5],
    [28, 12.5],
    [28, 16],
    [-8, 16],
    [-8, 12.5],
  ];
  const truck = box(stage.scene, [4.2, 1.4, 1.8], C.metal, [0, 0.8, 0]);
  box(truck, [1.2, 1.1, 1.7], C.wall, [2.2, 0.35, 0]);
  box(truck, [2.2, 0.7, 1.5], SAND, [-0.6, 1, 0]);
  const clock = flowClock();

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const phase = clock(t);
      const held = plan.feeding[m] === 0;
      setColor(drum, held ? C.red : C.dark);
      setColor(hopper, plan.silo[m] < 120 ? C.amber : C.steel);
      setColor(pile, plan.cullet[m] < 60 ? C.amber : CULLET);
      setColor(dog, held ? C.amber : C.hot);
      drum.rotation.x = held ? drum.rotation.x : phase * 2.2;
      drumBand.rotation.x = drum.rotation.x;
      fill.scale.y = Math.max(0.28, Math.min(1, plan.silo[m] / 420));
      fill.position.y = 3.4 + fill.scale.y * 1.1;
      silos.forEach((cap, i) => {
        cap.position.y = 9.1 + Math.sin(phase * 1.4 + i) * 0.06;
      });
      chunks.forEach((c, i) => {
        c.position.y = 3.25 + Math.sin(phase * 2 + i) * 0.08;
      });
      spin(rollers, phase, !held);
      rawLoads.forEach((load, i) => ride(load, rawPath, phase, i / 5, 1.7, !held, 0.24));
      culletLoads.forEach((load, i) => ride(load, culletPath, phase, i / 4 + 0.08, 1.6, !held && !plan.scenario.culletHold, 0.22));
      mixLoads.forEach((load, i) => ride(load, mixPath, phase, i / 4, 1.75, !held, 0.28));
      feedLoads.forEach((load, i) => ride(load, feedPath, phase, i / 4, 1.65, true, 0.2));
      ride(truck, truckPath, phase, 0, 0.8, !plan.scenario.mixerHold, 0.08);
    },
  };
}

export function buildFurnace3D(kit: Kit): Built<{ plan: FurnacePlan; t: number }> {
  const { unit, box, cyl, stage } = kit;
  const focus = focusMap({
    mes: [52, -20, 8],
    doghouse: [6, 0, 9],
    tank: [40, 0, 14],
    regenerators: [40, 14, 10],
    boost: [40, -12, 8],
    canal: [78, 0, 8],
    bath: [100, 0, 8],
  });

  const chargePath: [number, number][] = [
    [4, 0],
    [18, 0],
    [28, 0],
  ];
  const meltPath: [number, number][] = [
    [32, 6.15],
    [54, 6.15],
  ];
  const canalPath: [number, number][] = [
    [58, 0],
    [78, 0],
    [98, 0],
  ];
  stage.path(chargePath);
  stage.path(meltPath);
  stage.path(canalPath);

  const mes = unit("mes", "Furnace DCS", 52, -20, 7);
  box(mes, [16, 4.2, 5.2], C.wall, [0, 2.1, 0]);
  box(mes, [16.2, 0.45, 5.4], C.accent, [0, 3.6, 0]);

  const doghouse = unit("doghouse", "Doghouse", 6, 0, 8);
  box(doghouse, [10, 4.6, 7.2], C.wall, [0, 2.3, 0]);
  const charge = box(doghouse, [5.2, 0.7, 3.2], SAND, [0.6, 1, 0]);
  const charger = box(doghouse, [1.8, 1.1, 2.4], C.metal, [-2.6, 1.8, 0]);
  box(doghouse, [1.2, 3.4, 1.2], C.dark, [-3.6, 2.2, 2.4]);

  const tank = unit("tank", "Melting tank", 40, 0, 13);
  box(tank, [36, 6.4, 12], C.wall, [0, 3.2, 0]);
  const crown = box(tank, [33, 1.6, 10], C.steel, [0, 6.8, 0]);
  const glass = box(tank, [30, 0.55, 7.6], C.hot, [0, 1.5, 0]);
  box(tank, [30, 0.7, 0.18], C.hot, [0, 2.05, 6.08]);
  const ports = [-12, -6, 0, 6, 12].flatMap((x) => [
    box(tank, [1.6, 1, 1], C.dark, [x, 4.4, 5.8]),
    box(tank, [1.6, 1, 1], C.dark, [x, 4.4, -5.8]),
  ]);
  const flames = [-12, -6, 0, 6, 12].map((x) => box(tank, [2.4, 0.28, 3.6], C.accent, [x, 3.4, 0]));
  cyl(tank, 0.85, 8, C.dark, [-15.5, 10.2, -3.2]);
  box(tank, [4.2, 1.2, 2.2], C.metal, [-15.5, 6.6, -3.2]);

  const regen = unit("regenerators", "Regenerators", 40, 14, 10);
  const chambers = [0, 1].map((i) => {
    const body = box(regen, [8.4, 8.4, 6], C.steel, [-5.6 + i * 11.2, 4.2, 0]);
    for (let k = 0; k < 5; k += 1) box(regen, [7.2, 0.16, 4.8], C.metal, [-5.6 + i * 11.2, 1.4 + k * 1.4, 0]);
    return body;
  });
  box(regen, [20, 0.6, 1], C.dark, [0, 8.8, 0]);
  cyl(regen, 0.7, 6.2, C.metal, [0, 3.1, 4.2]);

  const boost = unit("boost", "Electric boost", 40, -12, 7);
  box(boost, [18, 0.4, 4.4], C.wall, [0, 0.2, 0]);
  const electrodes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => cyl(boost, 0.32, 4.6, C.dark, [-6.4 + i * 1.85, 2.4, 0]));
  box(boost, [16, 0.3, 0.3], C.accent, [0, 4.6, 0]);

  const canal = unit("canal", "Working canal", 78, 0, 7);
  box(canal, [16, 3.2, 5], C.wall, [0, 1.6, 0]);
  const flow = box(canal, [14.5, 0.4, 2.2], C.hot, [0, 1.15, 0]);

  const bath = unit("bath", "To the tin bath", 100, 0, 7);
  box(bath, [11, 4, 7], C.wall, [0, 2, 0]);
  box(bath, [7, 0.35, 2.8], C.metal, [0, 1, 0]);

  // Throat from the tank to the canal, and the canal to the bath, sit on piers.
  box(stage.scene, [16, 0.7, 2.6], C.wall, [64, 1.05, 0]);
  box(stage.scene, [14, 0.55, 2.2], C.wall, [91, 0.95, 0]);
  [-4, 0, 4].forEach((x) => box(stage.scene, [0.45, 0.9, 0.45], C.steel, [64 + x, 0.45, 0]));
  [-3, 3].forEach((x) => box(stage.scene, [0.45, 0.8, 0.45], C.steel, [91 + x, 0.4, 0]));

  const rollers = [...run(kit, chargePath, 0.9)];
  const charges = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.2, 0.6, 1.3], SAND, [0, 1.45, 0]));
  const melts = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.6, 0.28, 0.7], C.accent, [0, 2.05, 0]));
  const canalLoads = [0, 1, 2, 3, 4].map(() => box(stage.scene, [2.2, 0.22, 1.15], C.hot, [0, 1.42, 0]));
  const clock = flowClock();

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const phase = clock(t);
      const slow = plan.pull[m] < plan.scenario.pull * 0.98;
      const speed = slow ? 0.1 : 0.2;
      setColor(glass, slow ? C.amber : C.hot);
      setColor(crown, plan.crown[m] < 1520 ? C.amber : C.steel);
      setColor(flow, slow ? C.amber : C.hot);
      setColor(charge, slow ? C.amber : SAND);
      chambers.forEach((c, i) => setColor(c, plan.firing[m] < 1 ? C.amber : i === Math.floor(phase) % 2 ? C.steel : C.metal));
      electrodes.forEach((e) => setColor(e, plan.boost[m] ? C.accent : C.red));
      ports.forEach((p, i) => setColor(p, plan.firing[m] < 1 ? C.amber : i % 2 === Math.floor(phase * 0.5) % 2 ? C.accent : C.dark));
      flames.forEach((f, i) => {
        f.visible = plan.firing[m] >= 1;
        f.scale.x = 0.75 + (Math.sin(phase * 6 + i) + 1) * 0.28;
        f.position.z = Math.sin(phase * 3 + i) * 0.4;
      });
      charger.position.x = -2.6 + Math.sin(phase * 1.6) * 1.1;
      spin(rollers, phase, true);
      charges.forEach((c, i) => ride(c, chargePath, phase, i / 5, 1.45, true, speed));
      melts.forEach((c, i) => ride(c, meltPath, phase, i / 5, 2.05, true, speed * 0.7));
      canalLoads.forEach((c, i) => ride(c, canalPath, phase, i / 5, 1.42, true, speed));
    },
  };
}

export function buildFloat3D(kit: Kit): Built<{ plan: FloatPlan; t: number }> {
  const { unit, box, cyl, stage } = kit;
  const focus = focusMap({
    mes: [56, -18, 8],
    canal: [6, 0, 8],
    bath: [36, 0, 12],
    lehr: [76, 0, 10],
    cold: [104, 0, 8],
  });

  const ribbonPath: [number, number][] = [
    [6, 0],
    [28, 0],
    [52, 0],
    [78, 0],
    [102, 0],
  ];
  stage.path(ribbonPath);

  const mes = unit("mes", "Forming MES", 56, -18, 7);
  box(mes, [16, 4.2, 5.2], C.wall, [0, 2.1, 0]);
  box(mes, [16.2, 0.45, 5.4], C.accent, [0, 3.6, 0]);

  const canal = unit("canal", "Canal", 6, 0, 7);
  box(canal, [12, 3.4, 6], C.wall, [0, 1.7, 0]);
  const spout = box(canal, [7, 0.32, 1.8], C.hot, [1, 1.15, 0]);

  const bath = unit("bath", "Tin bath", 36, 0, 10);
  box(bath, [36, 4.8, 9], C.wall, [0, 2.4, 0], { transparent: true, opacity: 0.28 });
  const tin = box(bath, [33, 0.4, 4.8], C.metal, [0, 1.1, 0]);
  const ribbon = box(bath, [30, 0.12, 3], GLASS, [0, 1.42, 0]);
  const rollers = [-12, -6, 0, 6, 12].map((x) => {
    const r = cyl(bath, 0.32, 3.6, C.dark, [x, 1.9, 0]);
    r.rotation.x = Math.PI / 2;
    return r;
  });
  [-14, -7, 0, 7, 14].forEach((x) => box(bath, [0.4, 3.2, 0.4], C.steel, [x, 2.6, 4.2]));

  const lehr = unit("lehr", "Annealing lehr", 76, 0, 8);
  box(lehr, [32, 4.6, 7.4], C.wall, [0, 2.3, 0]);
  const zones = [-10, -3.4, 3.4, 10].map((x, i) => box(lehr, [5.4, 0.28, 3.4], i < 2 ? C.hot : C.cold, [x, 1.5, 0]));
  const fans = [-12, -6, 0, 6, 12].map((x) => {
    const fan = cyl(lehr, 0.7, 0.28, C.steel, [x, 4.2, 2.2]);
    fan.rotation.x = Math.PI / 2;
    return fan;
  });

  const cold = unit("cold", "To the cold end", 104, 0, 7);
  box(cold, [10, 4.2, 6.4], C.wall, [0, 2.1, 0]);

  const sheets = [0, 1, 2, 3, 4, 5, 6, 7].map(() => box(stage.scene, [3.4, 0.12, 2.4], GLASS, [0, 1.55, 0]));
  const clock = flowClock();

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const phase = clock(t);
      const broken = plan.ribbon[m] === 0;
      const held = plan.lehr[m] < 1;
      const speed = broken ? 0 : held ? 0.08 : 0.18;
      setColor(ribbon, broken ? C.red : GLASS);
      setColor(tin, broken ? C.amber : C.metal);
      setColor(spout, broken ? C.amber : C.hot);
      zones.forEach((z) => setColor(z, held ? C.amber : C.cold));
      ribbon.visible = !broken;
      rollers.forEach((r) => {
        r.rotation.z = broken ? r.rotation.z : phase * 3;
      });
      fans.forEach((f) => {
        f.rotation.z = held ? f.rotation.z : phase * 5;
      });
      sheets.forEach((s, i) => ride(s, ribbonPath, phase, i / 8, 1.55, !broken, speed || 0.01));
    },
  };
}

export function buildCold3D(kit: Kit): Built<{ plan: ColdPlan; t: number }> {
  const { unit, box, cyl, stage } = kit;
  const focus = focusMap({
    mes: [50, -18, 8],
    scanner: [8, 0, 8],
    cutter: [32, 0, 9],
    stacker: [60, 0, 8],
    cullet: [32, 14, 8],
    finish: [88, 0, 8],
  });

  const ribbonPath: [number, number][] = [
    [4, 0],
    [28, 0],
    [54, 0],
  ];
  const culletPath: [number, number][] = [
    [32, 3],
    [32, 12],
  ];
  const packPath: [number, number][] = [
    [66, 0],
    [84, 0],
  ];
  stage.path(ribbonPath);
  stage.path(culletPath);
  stage.path(packPath);

  const mes = unit("mes", "Cold-end MES", 50, -18, 7);
  box(mes, [16, 4.2, 5.2], C.wall, [0, 2.1, 0]);
  box(mes, [16.2, 0.45, 5.4], C.accent, [0, 3.6, 0]);

  const scanner = unit("scanner", "Defect scanner", 8, 0, 7);
  box(scanner, [10, 0.4, 6.4], C.wall, [0, 0.2, 0]);
  box(scanner, [0.4, 3.6, 0.4], C.steel, [-3.6, 1.9, -2.6]);
  box(scanner, [0.4, 3.6, 0.4], C.steel, [3.6, 1.9, -2.6]);
  box(scanner, [0.4, 3.6, 0.4], C.steel, [-3.6, 1.9, 2.6]);
  box(scanner, [0.4, 3.6, 0.4], C.steel, [3.6, 1.9, 2.6]);
  const beam = box(scanner, [8.4, 0.16, 0.5], C.accent, [0, 3.5, 0]);

  const cutter = unit("cutter", "Cutting bridge", 32, 0, 8);
  box(cutter, [16, 0.35, 8], C.wall, [0, 0.16, 0]);
  box(cutter, [0.35, 3.4, 0.35], C.steel, [-6.4, 1.8, -3.2]);
  box(cutter, [0.35, 3.4, 0.35], C.steel, [6.4, 1.8, -3.2]);
  box(cutter, [0.35, 3.4, 0.35], C.steel, [-6.4, 1.8, 3.2]);
  box(cutter, [0.35, 3.4, 0.35], C.steel, [6.4, 1.8, 3.2]);
  box(cutter, [13.4, 0.28, 0.4], C.dark, [0, 3.4, 0]);
  const blade = box(cutter, [0.28, 1, 5.2], C.dark, [0, 2.1, 0]);

  const stacker = unit("stacker", "Jumbo stacker", 60, 0, 8);
  box(stacker, [10, 0.3, 7.2], C.wall, [0, 0.14, 0]);
  const packs = [0, 1, 2, 3, 4].map((i) => box(stacker, [5.2, 0.22, 3.2], GLASS, [0, 0.5 + i * 0.3, 0]));
  const arm = box(stacker, [0.4, 3.2, 0.4], C.accent, [3.6, 1.9, 0]);
  box(stacker, [2.4, 0.3, 3.4], C.metal, [3.6, 3.3, 0]);

  const cullet = unit("cullet", "Return cullet", 32, 14, 7);
  box(cullet, [10, 1.6, 6], C.steel, [0, 0.8, 0]);
  const pile = box(cullet, [7.4, 1.8, 4.4], CULLET, [0, 1.8, 0]);
  const crusher = cyl(cullet, 1, 2.4, C.dark, [3.6, 1.5, 0]);
  crusher.rotation.z = Math.PI / 2;

  const finish = unit("finish", "To finishing", 88, 0, 7);
  box(finish, [10, 4.2, 6.4], C.wall, [0, 2.1, 0]);

  const rollers = [...run(kit, ribbonPath, 0.7), ...run(kit, culletPath, 0.7), ...run(kit, packPath, 0.75)];
  const ribbon = [0, 1, 2, 3, 4, 5].map(() => box(stage.scene, [3.6, 0.1, 2.5], GLASS, [0, 1.05, 0]));
  const plates = [0, 1, 2, 3].map(() => box(stage.scene, [2.8, 0.12, 2.1], C.cold, [0, 1.15, 0]));
  const culletBits = [0, 1, 2, 3].map(() => box(stage.scene, [1.1, 0.35, 0.8], CULLET, [0, 1.05, 0]));
  const clock = flowClock();

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const phase = clock(t);
      const cutting = plan.cutting[m] === 1;
      setColor(blade, cutting ? C.dark : C.red);
      setColor(beam, plan.yield[m] < plan.scenario.yieldPct ? C.amber : C.accent);
      setColor(pile, plan.cullet[m] > 80 ? C.amber : CULLET);
      blade.position.z = cutting ? Math.sin(phase * 4) * 2 : 0;
      arm.rotation.z = cutting ? Math.sin(phase * 2) * 0.45 : 0;
      crusher.rotation.x = phase * 3;
      packs.forEach((p, i) => {
        p.visible = cutting || i === 0;
      });
      spin(rollers, phase, cutting);
      ribbon.forEach((s, i) => ride(s, ribbonPath, phase, i / 6, 1.05, true, cutting ? 0.2 : 0.06));
      plates.forEach((s, i) => ride(s, [[36, 0], [56, 0]], phase, i / 4, 1.2, cutting, 0.24));
      culletBits.forEach((s, i) => ride(s, culletPath, phase, i / 4, 1.05, true, 0.28));
    },
  };
}

export function buildFinish3D(kit: Kit): Built<{ plan: FinishPlan; t: number }> {
  const { unit, box, cyl, stage } = kit;
  const focus = focusMap({
    mes: [50, -18, 8],
    store: [6, 0, 8],
    coater: [32, 0, 10],
    laminate: [62, 0, 9],
    autoclave: [62, 14, 8],
    yard: [92, 0, 8],
  });

  const coatPath: [number, number][] = [
    [8, 0],
    [28, 0],
    [50, 0],
  ];
  const lamPath: [number, number][] = [
    [56, 0],
    [62, 8],
    [62, 13],
  ];
  const shipPath: [number, number][] = [
    [70, 0],
    [88, 0],
  ];
  stage.path(coatPath);
  stage.path(lamPath);
  stage.path(shipPath);

  const mes = unit("mes", "Finishing MES", 50, -18, 7);
  box(mes, [16, 4.2, 5.2], C.wall, [0, 2.1, 0]);
  box(mes, [16.2, 0.45, 5.4], C.accent, [0, 3.6, 0]);

  const store = unit("store", "Jumbo store", 6, 0, 8);
  box(store, [10, 0.3, 7.2], C.wall, [0, 0.14, 0]);
  [0, 1, 2, 3, 4].forEach((i) => box(store, [5, 0.2, 3.2], GLASS, [0, 0.5 + i * 0.28, 0]));
  box(store, [0.35, 3.6, 6], C.steel, [-4, 1.8, 0]);
  box(store, [8.4, 0.25, 0.25], C.steel, [0, 3.5, -2.6]);

  const coater = unit("coater", "Coater", 32, 0, 8);
  box(coater, [20, 5.6, 8.4], C.wall, [0, 2.8, 0]);
  const chamber = box(coater, [7, 2.4, 4.4], C.sea, [0, 1.8, 0]);
  const coatRolls = [-6, 6].map((x) => {
    const roll = cyl(coater, 0.5, 3.6, C.metal, [x, 1.5, 0]);
    roll.rotation.x = Math.PI / 2;
    return roll;
  });
  box(coater, [20.2, 0.4, 8.6], C.steel, [0, 5.7, 0]);

  const laminate = unit("laminate", "Laminating line", 62, 0, 8);
  box(laminate, [16, 4.6, 8], C.wall, [0, 2.3, 0]);
  box(laminate, [13, 0.16, 2.8], C.cold, [0, 1.35, 0]);
  [-4, 0, 4].forEach((x) => {
    const roll = cyl(laminate, 0.4, 3, C.metal, [x, 1.7, 0]);
    roll.rotation.x = Math.PI / 2;
  });

  const autoclave = unit("autoclave", "Autoclave", 62, 14, 7);
  const vessel = cyl(autoclave, 2.2, 9, C.steel, [0, 2.4, 0]);
  vessel.rotation.z = Math.PI / 2;
  box(autoclave, [0.5, 3.2, 3.2], C.dark, [4.6, 2.4, 0]);
  box(autoclave, [8, 0.4, 3.4], C.wall, [0, 0.2, 0]);

  const yard = unit("yard", "Dispatch yard", 92, 0, 7);
  box(yard, [14, 0.28, 9], C.wall, [0, 0.14, 0]);
  [0, 1, 2, 3].forEach((i) => box(yard, [2.6, 2.2, 0.22], GLASS, [-4.2 + i * 2.8, 1.3, -2.2]));
  box(yard, [3.2, 1.6, 1.6], C.metal, [4.4, 0.9, 2.4]);

  const rollers = [...run(kit, coatPath, 1.05), ...run(kit, shipPath, 0.7)];
  const sheets = [0, 1, 2, 3, 4, 5].map(() => box(stage.scene, [3.2, 0.12, 2.2], GLASS, [0, 1.5, 0]));
  const lam = [0, 1, 2].map(() => box(stage.scene, [2.4, 0.14, 1.8], C.cold, [0, 1.4, 0]));
  const packs = [0, 1, 2, 3].map(() => box(stage.scene, [2.6, 0.55, 1.7], C.metal, [0, 1.05, 0]));
  const clock = flowClock();

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const phase = clock(t);
      const coating = plan.coater[m] === 1;
      const cycling = plan.autoclave[m] === 1;
      setColor(chamber, coating ? C.sea : C.red);
      setColor(vessel, cycling ? C.steel : C.amber);
      vessel.rotation.x = cycling ? phase * 0.5 : vessel.rotation.x;
      coatRolls.forEach((r) => {
        r.rotation.z = coating ? phase * 3 : r.rotation.z;
      });
      spin(rollers, phase, coating);
      sheets.forEach((s, i) => ride(s, coatPath, phase, i / 6, 1.5, coating, 0.2));
      lam.forEach((s, i) => ride(s, lamPath, phase, i / 3, 1.4, cycling, 0.14));
      packs.forEach((s, i) => ride(s, shipPath, phase, i / 4, 1.05, true, 0.16));
    },
  };
}
