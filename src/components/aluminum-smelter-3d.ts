import * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { BATH_NORMAL, DAY_MIN, POTS_PER_LINE, currentFactor, type SmeltPlan } from "@/lib/aluminum-smelter-sim";

export type SmeltState = { plan: SmeltPlan; t: number };

const HALL_X = 55;
const HALL_Z = [-9, 9];
const PITCH = 1.1;
const PER_ROW = POTS_PER_LINE / 2;

const focus: Record<string, [number, number, number]> = {
  mes: [55, -26, 8],
  silo: [4, -16, 7],
  scrubber: [4, -4, 7],
  carbon: [4, 8, 7],
  rectifiers: [4, 20, 7],
  potlineA: [55, -9, 26],
  potlineB: [55, 9, 26],
  lab: [104, -18, 6],
  tapping: [100, 0, 8],
  casthouse: [108, 0, 7],
  grid: [104, 20, 7],
};

const potLocal = (q: number): [number, number] => [-(PER_ROW * PITCH) / 2 + (q % PER_ROW) * PITCH + PITCH / 2, q < PER_ROW ? -3 : 3];

export function buildSmelter3D(kit: Kit): Built<SmeltState> {
  const { unit, box, cyl, stage } = kit;

  const mes = unit("mes", "Potroom MES", 55, -26, 7);
  box(mes, [12, 4.5, 5], C.wall, [0, 2.25, 0]);
  box(mes, [12.1, 0.6, 5.1], C.accent, [0, 3.6, 0]);

  const silo = unit("silo", "Alumina silo", 4, -16, 13);
  cyl(silo, 3, 10, C.wall, [0, 5, 0], { transparent: true, opacity: 0.45 });
  const siloLevel = cyl(silo, 2.85, 1, C.sea, [0, 0.5, 0]);

  const scrubber = unit("scrubber", "Scrubber", 4, -4, 10);
  box(scrubber, [6, 4, 6], C.steel, [0, 2, 0]);
  cyl(scrubber, 0.6, 6, C.steel, [1.8, 7, 1.8]);

  const carbon = unit("carbon", "Carbon", 4, 8, 6);
  box(carbon, [7, 2.5, 7], C.wall, [0, 1.25, 0]);
  const anodes = Array.from({ length: 10 }, (_, i) => box(carbon, [1.4, 0.9, 0.9], C.dark, [-2.4 + (i % 5) * 1.2, 3 + Math.floor(i / 5) * 1, 0]));

  const rect = unit("rectifiers", "Rectifiers", 4, 20, 6);
  [-2.4, 0, 2.4].forEach((x) => box(rect, [1.8, 3, 4], C.dark, [x, 1.5, 0]));

  const bus = HALL_Z.map((z) => box(stage.scene, [86, 0.4, 0.5], C.accent, [HALL_X, 0.4, z + 6.4], { emissive: 0x7a2a00 }));
  stage.path([
    [7, 20],
    [12, 20],
    [12, 15.4],
  ]);
  stage.path([
    [7, -4],
    [12, -4],
    [12, -9],
  ]);

  const pots: THREE.InstancedMesh[] = [];
  const cranes: { bridge: THREE.Mesh; hoist: THREE.Mesh; x: number }[] = [];
  const tappers: THREE.Group[] = [];
  HALL_Z.forEach((z, line) => {
    const id = line ? "potlineB" : "potlineA";
    const g = unit(id, line ? "Potline B" : "Potline A", HALL_X, z, 7);
    box(g, [86, 0.2, 12], C.wall, [0, 0.1, 0]);
    box(g, [86, 0.15, 12.2], C.steel, [0, 5.2, 0], { transparent: true, opacity: 0.12 });
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), POTS_PER_LINE);
    const mtx = new THREE.Matrix4();
    for (let q = 0; q < POTS_PER_LINE; q += 1) {
      const [x, lz] = potLocal(q);
      mtx.makeTranslation(x, 0.65, lz);
      mesh.setMatrixAt(q, mtx);
      mesh.setColorAt(q, new THREE.Color(C.steel));
    }
    mesh.castShadow = true;
    g.add(mesh);
    pots.push(mesh);
    const bridge = box(g, [0.8, 0.6, 12.4], C.ink, [40, 4.6, 0]);
    const hoist = box(g, [0.7, 2.6, 0.7], C.ink, [40, 3, -3]);
    cranes.push({ bridge, hoist, x: 40 });
    const tapper = new THREE.Group();
    box(tapper, [1.8, 0.7, 1.2], C.dark, [0, 0.35, 0]);
    cyl(tapper, 0.55, 1, C.accent, [0, 1.2, 0], { emissive: 0x7a2a00 });
    tapper.visible = false;
    g.add(tapper);
    tappers.push(tapper);
  });

  const lab = unit("lab", "Lab", 104, -18, 6);
  box(lab, [6, 3.5, 5], C.wall, [0, 1.75, 0]);

  const tapping = unit("tapping", "Tapping", 100, 0, 4);
  box(tapping, [5, 0.2, 6], C.wall, [0, 0.1, 0]);

  const cast = unit("casthouse", "Casthouse →", 110, 0, 7);
  box(cast, [6, 5, 10], C.steel, [0, 2.5, 0], { transparent: true, opacity: 0.5 });
  stage.path([
    [98, -9],
    [98, 9],
  ]);
  stage.path([
    [98, 0],
    [107, 0],
  ]);

  const grid = unit("grid", "Grid", 104, 20, 13);
  box(grid, [0.6, 11, 0.6], C.dark, [-1.5, 5.5, 0]);
  box(grid, [0.6, 11, 0.6], C.dark, [1.5, 5.5, 0]);
  box(grid, [6, 0.4, 0.4], C.dark, [0, 9.5, 0]);
  box(grid, [4.5, 0.4, 0.4], C.dark, [0, 7.5, 0]);

  const trucks = Array.from({ length: 3 }, () => {
    const g = new THREE.Group();
    box(g, [2, 0.7, 1.3], C.dark, [0, 0.35, 0]);
    cyl(g, 0.6, 1, C.accent, [0, 1.2, 0], { emissive: 0x7a2a00 });
    g.visible = false;
    stage.add(g, 0, 0, 0);
    return g;
  });

  const color = new THREE.Color();

  return {
    update: ({ plan, t }) => {
      const m = Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1));
      const f = currentFactor(plan.scenario, m);
      const cold = plan.bath[m] < BATH_NORMAL - 3;
      const ae = new Set(plan.anodeEffects.filter((e) => e.start <= m && e.end > m).map((e) => e.pot));
      const change = plan.anodeChanges.find((e) => e.start <= m && e.end > m);
      const tap = plan.taps.find((e) => e.start <= m && e.end > m);

      pots.forEach((mesh, line) => {
        for (let q = 0; q < POTS_PER_LINE; q += 1) {
          const p = line * POTS_PER_LINE + q;
          const hex = plan.out.has(p) ? 0xffffff : ae.has(p) ? C.red : change?.pot === p ? C.ink : tap?.pot === p ? C.accent : cold ? C.cold : C.steel;
          mesh.setColorAt(q, color.setHex(hex));
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      });

      cranes.forEach((c, line) => {
        const target = change && Math.floor(change.pot / POTS_PER_LINE) === line ? potLocal(change.pot % POTS_PER_LINE) : null;
        const goal = target ? target[0] : 42;
        c.x += (goal - c.x) * 0.08;
        c.bridge.position.x = c.x;
        c.hoist.position.x = c.x;
        c.hoist.position.z = target ? target[1] : 0;
        c.hoist.visible = !!target;
      });

      tappers.forEach((tp, line) => {
        const here = tap && Math.floor(tap.pot / POTS_PER_LINE) === line;
        tp.visible = !!here;
        if (here) {
          const [x] = potLocal(tap.pot % POTS_PER_LINE);
          tp.position.set(x, 0, 0);
        }
      });

      bus.forEach((b) => setColor(b, f === 0 ? C.dark : C.accent));
      const cover = plan.alumina[m] / (plan.kpis.planned * 1.92);
      const h = Math.max(0.2, Math.min(10, (cover / 20) * 10));
      siloLevel.scale.y = h;
      siloLevel.position.y = h / 2;
      const nAnodes = Math.min(10, Math.round(plan.anodeStock[m] / 20));
      anodes.forEach((a, k) => (a.visible = k < nAnodes));

      const moving = plan.crucibles.filter((c) => c.at <= t && c.at > t - 10).slice(0, trucks.length);
      trucks.forEach((tr, k) => {
        const c = moving[k];
        tr.visible = !!c;
        if (!c) return;
        const [x, z] = along(
          [
            [98, (Math.floor(c.pots[0] / POTS_PER_LINE) ? 1 : -1) * 9],
            [98, 0],
            [107, 0],
          ],
          (t - c.at) / 10,
        );
        tr.position.set(x, 0, z);
      });
    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
