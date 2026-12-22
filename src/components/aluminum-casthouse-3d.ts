import * as THREE from "three";
import { C, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { DAY_MIN, HOMOG_CHAMBERS, RAIL_EVERY_MIN, TRAVEL_MIN, furnaces, lineSpec, type CastPlan, type LineId, type Phase } from "@/lib/aluminum-casthouse-sim";

export type CastState = { plan: CastPlan; t: number };

const phaseColor: Record<Phase, number> = { idle: 0xe4e1de, fill: C.hot, prep: 0x8a8582, hold: C.red, wait: C.amber, cast: C.accent, clean: 0xcfcac6 };
const FURN: [number, number][] = [
  [24, -14],
  [24, -6],
  [24, 6],
  [24, 14],
];
const LINE_Z: Record<LineId, number> = { slab: -10, billet: 10 };
const CASTER_X = 48;

const focus: Record<string, [number, number, number]> = {
  potroom: [2, 0, 10],
  sow: [6, 22, 6],
  lab: [24, -26, 6],
  mes: [50, -26, 8],
  furnace: [24, 0, 14],
  treat: [36, 0, 12],
  slabCaster: [CASTER_X, -10, 8],
  billetCaster: [CASTER_X, 10, 8],
  slabYard: [64, -10, 8],
  rail: [80, -10, 8],
  mill: [98, -10, 6],
  homog: [64, 10, 8],
  saw: [80, 10, 8],
  extrusion: [98, 10, 6],
};

export function buildCasthouse3D(kit: Kit): Built<CastState> {
  const { unit, box, cyl, tag, stage } = kit;

  const potroom = unit("potroom", "Potroom", 0, 0, 7);
  box(potroom, [6, 5, 30], C.steel, [0, 2.5, 0]);

  stage.path([
    [4, 0],
    [14, 0],
    [14, -14],
    [20, -14],
  ]);
  stage.path([
    [14, 0],
    [14, 14],
    [20, 14],
  ]);
  stage.path([
    [10, 0],
    [10, 22],
    [9, 22],
  ]);

  const lab = unit("lab", "Spectro lab", 24, -26, 6);
  box(lab, [6, 3.5, 5], C.wall, [0, 1.75, 0]);
  const labLamp = box(lab, [1, 1, 1], C.sea, [0, 4, 0]);

  const mes = unit("mes", "Casthouse MES", 50, -26, 7);
  box(mes, [10, 4.5, 5], C.wall, [0, 2.25, 0]);
  box(mes, [10.1, 0.6, 5.1], C.accent, [0, 3.6, 0]);

  const sow = unit("sow", "Sow moulds", 6, 22, 4);
  box(sow, [6, 0.2, 5], C.wall, [0, 0.1, 0]);
  const sows = Array.from({ length: 12 }, (_, i) => box(sow, [1.4, 0.5, 1.4], C.metal, [-2 + (i % 3) * 2, 0.45 + Math.floor(i / 6) * 0.55, -1 + (Math.floor(i / 3) % 2) * 2]));

  const furnaceUnits = furnaces.map((f, i) => {
    const g = unit("furnace", i === 0 ? "Furnaces" : "", FURN[i][0], FURN[i][1], 6);
    box(g, [8, 3, 6], C.wall, [0, 1.5, 0], { transparent: true, opacity: 0.35 });
    const liquid = box(g, [7.4, 1, 5.4], C.accent, [0, 0.7, 0], { emissive: 0x7a2a00 });
    const lamp = box(g, [0.9, 0.9, 0.9], phaseColor.idle, [3, 3.5, 0]);
    tag(g, f.id, [-3, 3.8, 0]);
    return { liquid, lamp };
  });

  const treat = (["slab", "billet"] as const).map((line, i) => {
    const g = unit("treat", i === 0 ? "Treatment" : "", 36, LINE_Z[line], 5);
    box(g, [4, 3, 4], C.steel, [0, 1.5, 0]);
    const rotor = cyl(g, 0.25, 2.4, C.dark, [0, 3.6, 0]);
    return rotor;
  });

  const launders = furnaces.map((f, i) => {
    const z = FURN[i][1];
    const lz = LINE_Z[f.line];
    const g = new THREE.Group();
    stage.add(g, 0, 0, 0);
    box(g, [3, 0.3, 0.6], C.accent, [29.5, 2.2, z], { emissive: 0x7a2a00 });
    box(g, [0.6, 0.3, Math.abs(z - lz) + 0.6], C.accent, [31, 2.2, (z + lz) / 2], { emissive: 0x7a2a00 });
    box(g, [3, 0.3, 0.6], C.accent, [32.5, 2.2, lz], { emissive: 0x7a2a00 });
    return g;
  });
  const lineLaunder = (["slab", "billet"] as const).map((line) => {
    const g = new THREE.Group();
    stage.add(g, 0, 0, 0);
    box(g, [6, 0.3, 0.6], C.accent, [41, 2.2, LINE_Z[line]], { emissive: 0x7a2a00 });
    return g;
  });

  const casters = (["slab", "billet"] as const).map((line) => {
    const g = unit(line === "slab" ? "slabCaster" : "billetCaster", line === "slab" ? "Slab caster" : "Billet caster", CASTER_X, LINE_Z[line], 9);
    box(g, [10, 0.4, 8], C.dark, [0, 0.2, 0]);
    const ingots = line === "slab" ? [-3, -1, 1, 3].map((x) => box(g, [1.4, 1, 6], C.metal, [x, 0.9, 0])) : Array.from({ length: 16 }, (_, k) => cyl(g, 0.35, 1, C.metal, [-3 + (k % 4) * 2, 0.9, -3 + Math.floor(k / 4) * 2]));
    return ingots;
  });

  const yard = unit("slabYard", "Slab yard", 64, -10, 6);
  box(yard, [12, 0.2, 8], C.wall, [0, 0.1, 0]);
  const slabs = Array.from({ length: 20 }, (_, i) => box(yard, [5, 0.6, 1.5], C.metal, [-3 + Math.floor(i / 10) * 6, 0.5 + (i % 5) * 0.65, -2 + (Math.floor(i / 5) % 2) * 3]));

  const rail = unit("rail", "Rail", 80, -10, 5);
  box(rail, [16, 0.2, 0.25], C.dark, [0, 0.1, -0.9]);
  box(rail, [16, 0.2, 0.25], C.dark, [0, 0.1, 0.9]);
  const wagon = box(rail, [6, 1.4, 2.6], C.dark, [-3, 1, 0]);

  const mill = unit("mill", "Mill →", 98, -10, 6);
  box(mill, [6, 4, 6], C.steel, [0, 2, 0], { transparent: true, opacity: 0.5 });
  stage.path([
    [88, -10],
    [95, -10],
  ]);

  const homog = unit("homog", "Homogenizing", 64, 10, 6);
  const chambers = Array.from({ length: HOMOG_CHAMBERS }, (_, k) => box(homog, [4, 4, 6], C.wall, [-2.6 + k * 5.2, 2, 0]));

  const saw = unit("saw", "Saw", 80, 10, 5);
  box(saw, [8, 1.5, 3], C.steel, [0, 0.75, -2]);
  const bundles = Array.from({ length: 12 }, (_, i) => box(saw, [2, 0.8, 1.2], C.sea, [-3 + (i % 4) * 2, 0.4 + Math.floor(i / 8) * 0.85, 1.5 + (Math.floor(i / 4) % 2) * 1.4]));

  const ext = unit("extrusion", "Extruders →", 98, 10, 6);
  box(ext, [6, 4, 6], C.steel, [0, 2, 0], { transparent: true, opacity: 0.5 });
  stage.path([
    [86, 10],
    [95, 10],
  ]);

  const carriers = Array.from({ length: 4 }, () => {
    const g = new THREE.Group();
    stage.add(g, 0, 0, 0);
    box(g, [2.2, 0.8, 1.4], C.dark, [0, 0.4, 0]);
    cyl(g, 0.65, 1.1, C.accent, [0.2, 1.35, 0], { emissive: 0x7a2a00 });
    g.visible = false;
    return g;
  });

  const pathTo = (furnace: number): [number, number][] =>
    furnace < 0
      ? [
          [4, 0],
          [10, 0],
          [10, 22],
          [9, 22],
        ]
      : [
          [4, 0],
          [14, 0],
          [14, FURN[furnace][1]],
          [19.5, FURN[furnace][1]],
        ];

  return {
    update: ({ plan, t }) => {
      const m = Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1));
      furnaces.forEach((f, i) => {
        const cap = lineSpec[f.line].furnaceT;
        const p = plan.phase[i][m];
        const h = Math.max(0.02, (plan.level[i][m] / cap) * 2.6);
        furnaceUnits[i].liquid.scale.y = h;
        furnaceUnits[i].liquid.position.y = 0.2 + h / 2;
        setColor(furnaceUnits[i].liquid, p === "hold" ? C.red : C.accent);
        setColor(furnaceUnits[i].lamp, phaseColor[p]);
        launders[i].visible = p === "cast" && plan.caster[f.line][m] === "casting";
      });
      setColor(labLamp, plan.phase.some((p) => p[m] === "hold") ? C.red : C.sea);

      (["slab", "billet"] as const).forEach((line, li) => {
        const state = plan.caster[line][m];
        const i = plan.casting[line][m];
        const progress = i >= 0 ? 1 - plan.level[i][m] / lineSpec[line].furnaceT : 0;
        lineLaunder[li].visible = state === "casting";
        if (state === "casting") treat[li].rotation.y += 0.15;
        casters[li].forEach((ing) => {
          const h = Math.max(0.01, progress * 6);
          ing.visible = state !== "idle";
          ing.scale.y = h;
          ing.position.y = 0.4 + h / 2;
          setColor(ing, state === "stopped" ? 0xe9a3a3 : C.metal);
        });
      });

      const nSlabs = Math.min(20, Math.round(plan.slabYard[m] / 20));
      slabs.forEach((s, k) => (s.visible = k < nSlabs));
      const sinceTrain = m % RAIL_EVERY_MIN;
      wagon.position.x = -3 + (sinceTrain < 30 ? (sinceTrain / 30) * 14 : 0);
      wagon.visible = !(sinceTrain > 20 && sinceTrain < 30);
      chambers.forEach((c, k) => setColor(c, k < plan.homogBusy[m] ? C.hot : C.wall));
      const nBundles = Math.min(12, Math.round(plan.bundled[m] / 32));
      bundles.forEach((b, k) => (b.visible = k < nBundles));
      const nSows = Math.min(12, Math.round(plan.sows[m] / 8));
      sows.forEach((s, k) => (s.visible = k < nSows));

      const moving = plan.arrivals.filter((a) => a.at >= t && a.at < t + TRAVEL_MIN).slice(0, carriers.length);
      carriers.forEach((c, k) => {
        const a = moving[k];
        c.visible = !!a;
        if (!a) return;
        const pts = pathTo(a.furnace);
        const f = 1 - (a.at - t) / TRAVEL_MIN;
        const [x, z] = along(pts, f);
        const [nx, nz] = along(pts, Math.min(1, f + 0.02));
        c.position.set(x, 0, z);
        c.rotation.y = Math.atan2(-(nz - z), nx - x);
      });
    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
