import * as THREE from "three";
import { C, setColor, type Built, type Kit } from "@/components/plant-3d";
import { DAY_MIN, casters, presses, type AsasPlan } from "@/lib/asas-facility-sim";

export type AsasState = { plan: AsasPlan; t: number };

const PRESS_X = presses.map((_, i) => 18 + i * 22);

const focus: Record<string, [number, number, number]> = {
  sap: [16, -52, 7],
  psi: [40, -52, 7],
  lab: [64, -52, 7],
  energy: [92, -52, 7],
  water: [116, -52, 7],
  yard: [8, -32, 8],
  delacquer: [26, -32, 7],
  meltP: [44, -32, 8],
  castB: [62, -32, 8],
  homo: [80, -32, 7],
  ut: [98, -32, 6],
  store: [118, -32, 8],
  dieShop: [148, -32, 8],
  autoPress: [176, -32, 8],
  stretch: [176, -6, 8],
  age: [176, 10, 8],
  anodize1: [18, 22, 8],
  anodize2: [40, 22, 8],
  powder: [62, 22, 8],
  fab: [84, 22, 8],
  assembly: [106, 22, 7],
  shipP: [128, 22, 7],
  meltF: [8, 44, 8],
  mixF: [28, 44, 7],
  coil: [168, 44, 7],
  cold: [8, 62, 9],
  annealP: [30, 62, 7],
  stretchP: [50, 62, 7],
  cutF: [70, 62, 7],
  foil: [92, 62, 8],
  foilCut: [112, 62, 7],
  foilAnneal: [132, 62, 7],
  paint: [154, 62, 8],
  shipF: [176, 62, 7],
  composite: [16, 80, 7],
  pvc: [40, 80, 7],
  shutter: [64, 80, 7],
  joinery: [88, 80, 7],
};

presses.forEach((p, i) => {
  focus[p.id] = [PRESS_X[i], -6, 6];
});
casters.forEach((c, i) => {
  focus[c.id] = [48 + i * 14, 44, 5];
});

export function buildAsas3D(kit: Kit): Built<AsasState> {
  const { unit, box, cyl, stage } = kit;

  const hall = (id: string, name: string, x: number, z: number, w: number, d: number, h = 4) => {
    const g = unit(id, name, x, z, h + 2);
    box(g, [w, h, d], C.wall, [0, h / 2, 0]);
    box(g, [w + 0.2, 0.3, d + 0.2], C.steel, [0, h, 0]);
    return g;
  };

  hall("sap", "SAP", 16, -52, 8, 4, 2.6);
  hall("psi", "PSImetals", 40, -52, 10, 4, 2.6);
  hall("lab", "", 64, -52, 8, 4, 2.6);
  hall("energy", "", 92, -52, 12, 4, 2.8);
  hall("water", "", 116, -52, 8, 4, 2.6);

  hall("yard", "", 8, -32, 10, 7, 2.2);
  hall("delacquer", "", 26, -32, 10, 6, 3.2);
  const meltP = hall("meltP", "Akyazı melt", 44, -32, 12, 7, 4.6);
  const meltLamp = box(meltP, [1, 1, 1], C.hot, [0, 5.2, 0]);
  hall("castB", "", 62, -32, 12, 7, 5.2);
  hall("homo", "", 80, -32, 10, 6, 4);
  hall("ut", "", 98, -32, 8, 6, 3.2);
  const store = hall("store", "Billet store", 118, -32, 12, 7, 3);
  hall("dieShop", "", 148, -32, 12, 6, 3.6);
  const auto = hall("autoPress", "", 176, -32, 12, 6, 3.4);
  auto.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const mat = obj.material as THREE.MeshStandardMaterial;
      mat.transparent = true;
      mat.opacity = 0.45;
    }
  });

  const pressMeshes = presses.map((p, i) => {
    const x = PRESS_X[i];
    const g = unit(p.id, i === 0 || i === presses.length - 1 ? p.label : "", x, -6, 6.2);
    box(g, [8, 0.4, 3.2], C.dark, [0, 0.2, 0]);
    [-3.2, 3.2].forEach((px) => {
      box(g, [0.5, 3.6, 0.5], C.steel, [px, 1.8, -1.2]);
      box(g, [0.5, 3.6, 0.5], C.steel, [px, 1.8, 1.2]);
    });
    box(g, [7.2, 0.5, 3.2], C.steel, [0, 3.7, 0]);
    const container = cyl(g, 0.7, 2.2, C.dark, [0.6, 1.6, 0]);
    container.rotation.z = Math.PI / 2;
    const ram = cyl(g, 0.35, 2.2, C.metal, [-2.1, 1.6, 0]);
    ram.rotation.z = Math.PI / 2;
    const heater = box(g, [2.2, 1.4, 1.6], C.hot, [0, 0.9, -3.2]);
    return { body: container, ram, heater };
  });

  hall("stretch", "", 176, -6, 12, 6, 3.2);
  hall("age", "Ageing", 176, 10, 12, 6, 4);
  const anodize1 = hall("anodize1", "Anodize", 18, 22, 12, 7, 4.4);
  const anodizeLamp = box(anodize1, [0.9, 0.9, 0.9], C.sea, [0, 5, 0]);
  hall("anodize2", "", 40, 22, 12, 7, 4.4);
  hall("powder", "", 62, 22, 12, 7, 4);
  hall("fab", "", 84, 22, 12, 7, 3.6);
  hall("assembly", "", 106, 22, 10, 6, 3.2);
  hall("shipP", "Profile ship", 128, 22, 10, 6, 2.8);

  hall("meltF", "Karapürçek", 8, 44, 10, 6, 4.2);
  hall("mixF", "", 28, 44, 10, 6, 3.2);
  const casterMeshes = casters.map((c, i) => {
    const g = unit(c.id, i === 0 || i === casters.length - 1 ? c.label : "", 48 + i * 14, 44, 4.6);
    const drum = cyl(g, 1.5, 2.4, C.metal, [0, 1.6, 0]);
    drum.rotation.x = Math.PI / 2;
    box(g, [3.2, 0.4, 2.2], C.steel, [0, 0.2, 0]);
    const lamp = box(g, [0.5, 0.5, 0.5], C.accent, [0, 3.4, 0]);
    return { drum, lamp };
  });
  hall("coil", "Coil store", 168, 44, 12, 6, 3.2);

  const cold = hall("cold", "6-hi CVC", 8, 62, 12, 7, 5);
  const coldLamp = box(cold, [0.9, 0.9, 0.9], C.accent, [0, 5.6, 0]);
  hall("annealP", "", 30, 62, 10, 6, 3.6);
  hall("stretchP", "", 50, 62, 10, 6, 3.2);
  hall("cutF", "", 70, 62, 8, 6, 3);
  const foil = hall("foil", "Foil mill", 92, 62, 12, 7, 4.6);
  const foilLamp = box(foil, [0.8, 0.8, 0.8], C.sea, [0, 5.2, 0]);
  hall("foilCut", "", 112, 62, 8, 6, 3);
  hall("foilAnneal", "", 132, 62, 10, 6, 3.4);
  hall("paint", "Paint", 154, 62, 12, 7, 4);
  hall("shipF", "", 176, 62, 10, 6, 2.8);

  hall("composite", "Composite", 16, 80, 12, 6, 3);
  hall("pvc", "", 40, 80, 10, 6, 3);
  hall("shutter", "", 64, 80, 12, 6, 3);
  hall("joinery", "", 88, 80, 10, 6, 3);

  const billetLogs = [6, 7, 8, 9, 10, 14].map((inch, i) => {
    const c = cyl(store, 0.18 + inch * 0.012, 2.4, C.metal, [-4 + i * 1.5, 0.55, 2.2]);
    c.rotation.z = Math.PI / 2;
    return c;
  });

  stage.path([
    [8, -32],
    [118, -32],
  ]);
  stage.path([
    [18, -6],
    [150, -6],
    [176, -6],
    [176, 10],
    [128, 22],
  ]);
  stage.path([
    [8, 44],
    [168, 44],
  ]);
  stage.path([
    [8, 62],
    [176, 62],
  ]);

  return {
    update: ({ plan, t }) => {
      const m = Number.isFinite(t) ? Math.max(0, Math.min(Math.floor(t), DAY_MIN - 1)) : 0;
      setColor(meltLamp, plan.meltProfile[m] ? C.accent : C.red);
      setColor(
        anodizeLamp,
        plan.scenario.anodizeDown && m >= 13 * 60 && m < 17 * 60 ? C.red : C.sea,
      );
      setColor(coldLamp, plan.scenario.millDown && m >= 15 * 60 && m < 18 * 60 ? C.red : C.accent);
      setColor(foilLamp, plan.scenario.foilDown && m >= 10 * 60 && m < 12 * 60 ? C.red : C.sea);
      pressMeshes.forEach(({ body, ram, heater }, i) => {
        const state = plan.press[i][m];
        setColor(body, state === "down" ? C.red : state === "dieChange" ? C.amber : state === "starved" ? C.steel : C.accent);
        setColor(heater, state === "extruding" ? C.hot : C.steel);
        ram.position.x = state === "extruding" ? -2.1 + plan.pressProgress[i][m] * 1.5 : -2.1;
      });
      casterMeshes.forEach(({ drum, lamp }, i) => {
        const down = i === casters.length - 1 && plan.castersOn[m] < casters.length;
        setColor(drum, down ? C.red : C.metal);
        setColor(lamp, down ? C.red : C.accent);
      });
      billetLogs.forEach((log, i) => {
        const inch = ([6, 7, 8, 9, 10, 14] as const)[i];
        log.visible = plan.store[inch][m] > 1;
      });
      void foil;
    },
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
  };
}
