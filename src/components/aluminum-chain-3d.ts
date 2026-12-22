import * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { HORIZON_DAYS, METAL_RATE, MILL_CAP, REFINERY_CAP, RAIL_CAP, aluminaDemand, caps, type ChainPlan } from "@/lib/aluminum-chain-sim";

export type ChainState = { plan: ChainPlan; t: number };

const BERTH: [number, number] = [64, -3];
const JETTY: [number, number] = [100, -3];
const LADEN_Z = -3;
const BALLAST_Z = 6;

const RAIL_BAUXITE: [number, number][] = [
  [6, 4],
  [14, 4],
  [24, 4],
];
const CONVEYOR: [number, number][] = [
  [36, 0],
  [50, 0],
];
const CRUCIBLE_ROAD: [number, number][] = [
  [127, -2],
  [131, -2],
  [135, -2],
];
const SLAB_RAIL: [number, number][] = [
  [145, -2],
  [150, -2],
  [156, -2],
];
const BILLET_ROAD: [number, number][] = [
  [140, 4],
  [140, 20],
  [157, 20],
];
const COIL_ROAD: [number, number][] = [
  [172, 0],
  [180, 0],
  [180, 12],
];

const focus: Record<string, [number, number, number]> = {
  erp: [88, -26, 8],
  logistics: [58, -20, 7],
  mine: [0, 0, 10],
  refinery: [30, 0, 9],
  port: [56, 0, 9],
  smelter: [116, -4, 14],
  power: [108, 20, 7],
  carbon: [124, 20, 6],
  casthouse: [140, 0, 8],
  mill: [164, 0, 10],
  extrusion: [162, 20, 7],
};

let linkMaterial: THREE.LineDashedMaterial | null = null;

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function level(mesh: THREE.Mesh, height: number, f: number, base = 0) {
  const k = Math.max(0.03, clamp01(f));
  mesh.scale.y = k;
  mesh.position.y = base + (height * k) / 2;
}

function shipAt(plan: ChainPlan, ship: number, t: number): { x: number; z: number; laden: boolean; delayed: boolean; dir: number } {
  const v = plan.voyages.find((x) => x.ship === ship && t >= x.load && t < x.back);
  if (!v) return { x: BERTH[0] - 2, z: BALLAST_Z + 4 + ship * 3, laden: false, delayed: false, dir: 1 };
  if (t < v.depart) return { x: BERTH[0], z: BERTH[1], laden: true, delayed: false, dir: 1 };
  if (t < v.arrive) return { x: lerp(BERTH[0], JETTY[0], (t - v.depart) / (v.arrive - v.depart)), z: LADEN_Z, laden: true, delayed: v.delayed, dir: 1 };
  if (t < v.unloaded) return { x: JETTY[0], z: JETTY[1], laden: true, delayed: false, dir: 1 };
  return { x: lerp(JETTY[0], BERTH[0], (t - v.unloaded) / (v.back - v.unloaded)), z: BALLAST_Z, laden: false, delayed: false, dir: -1 };
}

export function buildChain3D(kit: Kit): Built<ChainState> {
  const { unit, box, cyl, tag, stage } = kit;

  const sea = new THREE.Group();
  stage.add(sea, 0, 0, 0);
  box(sea, [40, 0.12, 30], C.sea, [82, 0.06, 1], { transparent: true, opacity: 0.35 });
  tag(sea, "Sea leg · 14 days", [82, 0.5, -11]);

  [RAIL_BAUXITE, CONVEYOR, CRUCIBLE_ROAD, SLAB_RAIL, BILLET_ROAD, COIL_ROAD].forEach((p) => stage.path(p));
  stage.path([
    [108, 17],
    [108, 1],
  ]);
  stage.path([
    [124, 18],
    [124, 1],
  ]);

  const mine = unit("mine", "Bauxite mine", 0, 0, 7);
  box(mine, [12, 0.6, 10], 0xb7795a, [0, 0.3, 0]);
  box(mine, [8, 0.6, 6], 0x9a5e42, [0, 0.9, 0]);
  box(mine, [4, 0.6, 3], 0x7f4a33, [0, 1.5, 0]);
  const minePile = box(mine, [4, 4, 4], 0xb7795a, [4, 2, 6]);
  const excavator = box(mine, [1.6, 1.2, 1.2], C.amber, [-2, 2.4, -1]);

  const train = new THREE.Group();
  stage.add(train, 0, 0, 0);
  const wagons = Array.from({ length: 5 }, (_, i) => box(train, [1.6, 1, 1.1], i === 0 ? C.dark : 0x9a5e42, [-i * 1.9, 0.6, 0]));

  const refinery = unit("refinery", "Alumina refinery", 30, 0, 9);
  box(refinery, [14, 0.2, 12], C.wall, [0, 0.1, 0]);
  const refPile = box(refinery, [4, 5, 4], 0x9a5e42, [-5, 2.5, 4]);
  [-3, 0, 3].forEach((dx) => cyl(refinery, 1.2, 5, C.steel, [dx, 2.5, -3]));
  const kiln = cyl(refinery, 0.9, 8, C.hot, [2, 1.6, 3], { emissive: 0x401400 });
  kiln.rotation.z = Math.PI / 2;
  box(refinery, [5, 0.1, 3], 0xb14a2a, [-4, 0.06, -9]);

  const port = unit("port", "Export port", 56, 0, 10);
  box(port, [12, 0.5, 14], C.steel, [0, 0.25, 0]);
  cyl(port, 2.4, 8, C.wall, [-3, 4, -2], { transparent: true, opacity: 0.35 });
  const portSilo = cyl(port, 2.2, 8, 0xeeeeee, [-3, 4, -2]);
  box(port, [1, 6, 1], C.dark, [5, 3, -3]);
  const loader = box(port, [6, 0.6, 0.8], C.accent, [7, 6, -3]);

  const ships = [0, 1].map((i) => {
    const g = new THREE.Group();
    stage.add(g, BERTH[0], 0, BERTH[1]);
    box(g, [7, 1.2, 2.2], C.dark, [0, 0.6, 0]);
    box(g, [1.4, 1.6, 1.8], C.wall, [-2.6, 2, 0]);
    const cargo = box(g, [4.2, 0.9, 1.6], 0xeeeeee, [0.6, 1.6, 0]);
    tag(g, `V${i + 1}`, [0, 3.6, 0]);
    return { g, cargo };
  });

  const smelter = unit("smelter", "Smelter", 116, -2, 9);
  const halls = [-5, 1].map((dz) => box(smelter, [22, 3, 4], C.steel, [0, 1.5, dz]));
  const hallRoofs = [-5, 1].map((dz) => box(smelter, [22, 0.3, 4.2], C.accent, [0, 3.15, dz], { emissive: 0x7a2a00 }));
  cyl(smelter, 2.4, 8, C.wall, [-6, 4, -11], { transparent: true, opacity: 0.35 });
  const smeltSilo = cyl(smelter, 2.2, 8, 0xeeeeee, [-6, 4, -11]);

  const power = unit("power", "Power", 108, 20, 9);
  box(power, [5, 3, 4], C.wall, [0, 1.5, 0]);
  cyl(power, 0.6, 7, C.dark, [-1.5, 3.5, 0]);
  box(power, [0.5, 6, 0.5], C.dark, [3, 3, -6]);
  const powerLine = box(power, [0.15, 0.15, 10], C.accent, [3, 5.8, -9], { emissive: 0x7a2a00 });

  const carbon = unit("carbon", "Carbon", 124, 20, 6);
  box(carbon, [7, 3, 4], C.wall, [0, 1.5, 0]);
  const anodes = Array.from({ length: 6 }, (_, i) => box(carbon, [1, 0.8, 1.4], C.dark, [-2.5 + i, 0.4, 3.2]));

  const crucibles = [0, 1, 2].map(() => {
    const g = new THREE.Group();
    stage.add(g, 0, 0, 0);
    box(g, [1.6, 0.6, 1], C.amber, [0, 0.4, 0]);
    box(g, [0.9, 0.9, 0.9], C.accent, [0.1, 1.15, 0], { emissive: 0x7a2a00 });
    return g;
  });

  const casthouse = unit("casthouse", "Casthouse", 140, 0, 8);
  box(casthouse, [10, 4, 8], C.wall, [0, 2, 0]);
  box(casthouse, [10.1, 0.5, 8.1], C.accent, [0, 3.6, 0]);

  const slabTrain = new THREE.Group();
  stage.add(slabTrain, 0, 0, 0);
  const slabCars = Array.from({ length: 4 }, (_, i) => box(slabTrain, [1.8, 0.9, 1], i === 0 ? C.dark : C.metal, [-i * 2.1, 0.55, 0]));

  const billetTruck = new THREE.Group();
  stage.add(billetTruck, 0, 0, 0);
  box(billetTruck, [2.4, 1, 1.2], C.sea, [0, 0.6, 0]);

  const mill = unit("mill", "Rolling mill", 164, 0, 8);
  box(mill, [16, 3.5, 6], C.wall, [0, 1.75, 0]);
  const millLamp = box(mill, [1, 1, 1], C.sea, [7, 4.2, 0]);
  const slabStacks = Array.from({ length: 6 }, (_, i) => box(mill, [1.8, 3, 1], C.metal, [-7 + i * 2.2, 1.5, -5.5]));
  const coils = Array.from({ length: 8 }, (_, i) => {
    const c = cyl(mill, 0.7, 0.9, C.metal, [-6 + i * 1.7, 0.7, 4.4]);
    c.rotation.x = Math.PI / 2;
    return c;
  });

  const coilTruck = new THREE.Group();
  stage.add(coilTruck, 0, 0, 0);
  box(coilTruck, [2.4, 1, 1.2], C.dark, [0, 0.6, 0]);

  const extrusion = unit("extrusion", "Extruders", 162, 20, 6);
  box(extrusion, [10, 3, 5], C.wall, [0, 1.5, 0]);
  box(extrusion, [10.1, 0.4, 5.1], C.sea, [0, 3, 0]);

  const customers = new THREE.Group();
  stage.add(customers, 180, 0, 15);
  box(customers, [4, 2, 3], C.steel, [0, 1, 0]);
  tag(customers, "Can · auto · building", [0, 3.2, 0]);

  const erp = unit("erp", "Group ERP · S&OP", 88, -26, 13);
  box(erp, [4, 10, 4], C.wall, [0, 5, 0]);
  box(erp, [4.1, 0.6, 4.1], C.accent, [0, 10, 0]);

  const logistics = unit("logistics", "Logistics tower", 58, -20, 10);
  box(logistics, [3, 7, 3], C.wall, [0, 3.5, 0]);
  box(logistics, [3.1, 0.6, 3.1], C.accent, [0, 7, 0]);

  linkMaterial ??= new THREE.LineDashedMaterial({ color: C.accent, dashSize: 0.6, gapSize: 0.9, transparent: true, opacity: 0.55 });
  const link = (from: [number, number, number], to: [number, number, number]) => {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...from), new THREE.Vector3(...to)]), linkMaterial!);
    line.computeLineDistances();
    stage.scene.add(line);
  };
  ([
    [0, 4, 0],
    [30, 6, 0],
    [56, 9, -2],
    [116, 4, -2],
    [140, 5, 0],
    [164, 4, 0],
  ] as [number, number, number][]).forEach((p) => link([88, 10.3, -26], p));
  ([
    [0, 4, 0],
    [30, 6, 0],
    [56, 9, -2],
    [116, 4, -2],
  ] as [number, number, number][]).forEach((p) => link([58, 7.3, -20], p));

  return {
    update: ({ plan, t }) => {
      const tt = Number.isFinite(t) ? Math.max(0, Math.min(t, HORIZON_DAYS - 0.001)) : 0;
      const d = plan.days[Math.floor(tt)];
      const frac = tt % 1;

      level(minePile, 4, d.mineStock / caps.mine);
      excavator.position.y = 2.4 + Math.abs(Math.sin(tt * 20)) * 0.4;

      train.visible = d.rail > 0;
      const tf = (tt * 4) % 1;
      const [tx, tz] = along(RAIL_BAUXITE, tf);
      train.position.set(tx, 0, tz);
      wagons.forEach((w, i) => (w.visible = i === 0 || i <= Math.ceil((d.rail / RAIL_CAP) * 4)));

      level(refPile, 5, d.refBauxite / caps.refinery);
      const refDown = d.refCap < REFINERY_CAP;
      setColor(kiln, refDown ? C.red : C.hot);
      kiln.rotation.x += refDown ? 0.004 : 0.02;

      level(portSilo, 8, d.portStock / caps.port);
      const loading = plan.voyages.some((v) => tt >= v.load && tt < v.depart);
      setColor(loader, loading ? C.accent : C.steel);

      ships.forEach(({ g, cargo }, i) => {
        const s = shipAt(plan, i, tt);
        g.position.set(s.x, 0, s.z);
        g.rotation.y = s.dir > 0 ? 0 : Math.PI;
        cargo.visible = s.laden;
        setColor(cargo, s.delayed ? C.amber : 0xeeeeee);
      });

      const cover = d.silo / aluminaDemand;
      level(smeltSilo, 8, d.silo / caps.silo);
      setColor(smeltSilo, d.starved ? C.red : cover < 5 ? C.amber : 0xeeeeee);
      const rate = d.metal / METAL_RATE;
      hallRoofs.forEach((r) => {
        setColor(r, d.starved ? C.red : rate < 0.99 ? C.amber : C.accent);
        (r.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + 0.6 * rate;
      });
      halls.forEach((h) => setColor(h, d.starved ? 0xf0c8c8 : C.steel));
      setColor(powerLine, rate < 0.99 && !d.starved ? C.amber : C.accent);
      anodes.forEach((a, i) => (a.position.y = 0.4 + (Math.floor(frac * 6) === i ? 0.5 : 0)));

      crucibles.forEach((c, i) => {
        c.visible = d.metal > 0;
        const [x, z] = along(CRUCIBLE_ROAD, (tt * 6 + i / 3) % 1);
        c.position.set(x, 0, z);
      });

      slabTrain.visible = d.slab > 0;
      const [sx, sz] = along(SLAB_RAIL, (tt * 2) % 1);
      slabTrain.position.set(sx, 0, sz);
      slabCars.forEach((c, i) => (c.visible = i === 0 || i <= Math.ceil((d.slab / 600) * 3)));

      billetTruck.visible = d.billet > 0;
      const bf = (tt * 3) % 1;
      const [bx, bz] = along(BILLET_ROAD, bf);
      const [nbx, nbz] = along(BILLET_ROAD, Math.min(1, bf + 0.02));
      billetTruck.position.set(bx, 0, bz);
      billetTruck.rotation.y = Math.atan2(-(nbz - bz), nbx - bx);

      const slabF = d.slabStock / caps.slab;
      slabStacks.forEach((s, i) => {
        const fill = clamp01(slabF * slabStacks.length - i);
        s.visible = fill > 0.02;
        level(s, 3, fill);
      });
      const millDown = d.millCap === 0;
      setColor(millLamp, millDown ? C.red : C.sea);
      const nCoils = Math.round((d.millOut / MILL_CAP) * coils.length);
      coils.forEach((c, i) => (c.visible = i < nCoils));

      coilTruck.visible = d.millOut > 0;
      const cf = (tt * 3 + 0.5) % 1;
      const [cx, cz] = along(COIL_ROAD, cf);
      const [ncx, ncz] = along(COIL_ROAD, Math.min(1, cf + 0.02));
      coilTruck.position.set(cx, 0, cz);
      coilTruck.rotation.y = Math.atan2(-(ncz - cz), ncx - cx);

    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
