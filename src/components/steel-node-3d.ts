import { C, setColor, type Built, type Kit } from "@/components/plant-3d";
import type { BfPlan, CastPlan, FinishPlan, HsmPlan, MeltPlan } from "@/lib/steel-day-sims";

const minute = (t: number) => Math.max(0, Math.min(1439, Math.floor(t)));

function focusMap(map: Record<string, [number, number, number]>) {
  return (id: string) => {
    const f = map[id];
    return f ? { at: [f[0], f[1]] as [number, number], radius: f[2] } : null;
  };
}

export function buildBf3D(kit: Kit): Built<{ plan: BfPlan; t: number }> {
  const { unit, box, cyl } = kit;
  const focus = focusMap({
    mes: [36, -22, 7],
    yard: [4, 0, 8],
    ovens: [20, 0, 9],
    stoves: [34, 8, 8],
    furnace: [48, 0, 14],
    casthouse: [64, 0, 8],
    torpedo: [80, 0, 7],
    meltshop: [96, 0, 7],
  });

  const mes = unit("mes", "Ironmaking MES", 36, -22, 6);
  box(mes, [12, 3.6, 4], C.wall, [0, 1.8, 0]);
  box(mes, [12.1, 0.45, 4.1], C.accent, [0, 3.1, 0]);

  const yard = unit("yard", "Burden yard", 4, 0, 7);
  box(yard, [10, 2.4, 8], 0x6b5344, [0, 1.2, 0]);

  const ovens = unit("ovens", "Coke ovens", 20, 0, 8);
  for (let i = 0; i < 5; i += 1) box(ovens, [1.3, 4, 6], C.steel, [-3 + i * 1.5, 2, 0]);

  const stoves = unit("stoves", "Hot-blast stoves", 34, 8, 7);
  const stoveMeshes = [0, 1, 2].map((i) => cyl(stoves, 1, 7, C.metal, [-2.4 + i * 2.4, 3.5, 0]));

  const furnace = unit("furnace", "Blast furnace", 48, 0, 13);
  cyl(furnace, 3, 13, C.steel, [0, 6.5, 0]);
  cyl(furnace, 1.8, 2.4, C.dark, [0, 14, 0]);
  const hearth = box(furnace, [2, 0.8, 2], C.hot, [3.2, 0.6, 0]);

  const casthouse = unit("casthouse", "Casthouse", 64, 0, 7);
  box(casthouse, [10, 4, 8], C.wall, [0, 2, 0]);
  const runner = box(casthouse, [8, 0.3, 0.6], C.hot, [0, 0.8, 0]);

  const torpedo = unit("torpedo", "Torpedo ladles", 80, 0, 6);
  const cars = [0, 1].map((i) => {
    const c = cyl(torpedo, 1.1, 4.2, C.dark, [-2 + i * 4, 1.4, 0]);
    c.rotation.z = Math.PI / 2;
    return c;
  });

  const meltshop = unit("meltshop", "To the meltshop", 96, 0, 6);
  box(meltshop, [8, 4, 7], C.wall, [0, 2, 0]);

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const slow = plan.stove[m] < 1;
      stoveMeshes.forEach((s, i) => setColor(s, slow && i === 0 ? C.amber : C.metal));
      setColor(hearth, plan.tapping[m] ? C.hot : C.amber);
      setColor(runner, plan.tapping[m] ? C.accent : C.red);
      cars.forEach((c) => setColor(c, plan.tapping[m] ? C.hot : C.dark));
    },
  };
}

export function buildMelt3D(kit: Kit): Built<{ plan: MeltPlan; t: number }> {
  const { unit, box, cyl } = kit;
  const focus = focusMap({
    mes: [30, -20, 7],
    mixer: [6, 0, 8],
    scrap: [6, 12, 7],
    bof: [28, 0, 10],
    crane: [28, -10, 8],
    lf: [50, 0, 8],
    lab: [50, 12, 6],
    caster: [72, 0, 7],
  });

  const mes = unit("mes", "Meltshop MES", 30, -20, 6);
  box(mes, [12, 3.6, 4], C.wall, [0, 1.8, 0]);

  const mixer = unit("mixer", "Hot-metal mixer", 6, 0, 7);
  const mixerBody = cyl(mixer, 2.2, 5, C.steel, [0, 2.5, 0]);

  const scrap = unit("scrap", "Scrap bay", 6, 12, 6);
  box(scrap, [8, 1.6, 6], C.metal, [0, 0.8, 0]);

  const crane = unit("crane", "Charging crane", 28, -10, 7);
  box(crane, [14, 0.5, 1], C.dark, [0, 6, 0]);

  const bof = unit("bof", "BOF", 28, 0, 9);
  const vessel = cyl(bof, 2.4, 5, C.dark, [0, 3.2, 0]);
  const lance = cyl(bof, 0.25, 4, C.steel, [0, 7, 0]);

  const lf = unit("lf", "Ladle furnace", 50, 0, 7);
  const lfLadle = cyl(lf, 1.4, 2.6, C.steel, [0, 1.5, 0]);
  box(lf, [4, 0.4, 4], C.accent, [0, 3.2, 0]);

  const lab = unit("lab", "Spectrometer", 50, 12, 5);
  box(lab, [5, 2.4, 4], C.wall, [0, 1.2, 0]);

  const caster = unit("caster", "To the caster", 72, 0, 6);
  box(caster, [8, 4, 6], C.wall, [0, 2, 0]);

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      setColor(vessel, plan.bof[m] === 0 ? C.red : plan.bof[m] > 0.5 ? C.hot : C.dark);
      setColor(lance, plan.bof[m] > 0.5 ? C.accent : C.steel);
      setColor(lfLadle, plan.lf[m] ? C.hot : C.steel);
      setColor(mixerBody, plan.hm[m] < 180 ? C.amber : C.steel);
    },
  };
}

export function buildCast3D(kit: Kit): Built<{ plan: CastPlan; t: number }> {
  const { unit, box, cyl } = kit;
  const focus = focusMap({
    mes: [40, -20, 7],
    ladle: [6, 0, 8],
    tundish: [22, 0, 8],
    mould: [36, 0, 8],
    strand: [52, 0, 7],
    torch: [66, 0, 6],
    yard: [84, 0, 8],
    mill: [100, 0, 6],
  });

  const mes = unit("mes", "Caster MES", 40, -20, 6);
  box(mes, [12, 3.6, 4], C.wall, [0, 1.8, 0]);

  const ladle = unit("ladle", "Steel ladle", 6, 0, 7);
  cyl(ladle, 1.6, 3.2, C.steel, [0, 3.4, 0]);

  const tundish = unit("tundish", "Tundish", 22, 0, 6);
  const tundishBody = box(tundish, [5, 1.4, 2.4], C.dark, [0, 2.4, 0]);

  const mould = unit("mould", "Mould", 36, 0, 6);
  const mouldBody = box(mould, [2.2, 2.4, 1.6], C.steel, [0, 2, 0]);

  const strand = unit("strand", "Strand", 52, 0, 5);
  const strandBody = box(strand, [12, 0.45, 1.4], C.hot, [0, 1.1, 0]);

  const torch = unit("torch", "Cut-off", 66, 0, 5);
  box(torch, [1.2, 2.2, 2], C.accent, [0, 1.4, 0]);

  const yard = unit("yard", "Slab yard", 84, 0, 6);
  box(yard, [12, 0.2, 8], C.wall, [0, 0.1, 0]);
  const slabs = Array.from({ length: 12 }, (_, i) => box(yard, [2.6, 0.3, 1.1], C.metal, [-4 + (i % 4) * 2.6, 0.35 + Math.floor(i / 4) * 0.35, -2 + (i % 3)]));

  const mill = unit("mill", "To the hot mill", 100, 0, 5);
  box(mill, [7, 3.4, 6], C.wall, [0, 1.7, 0]);

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const casting = plan.casting[m] === 1;
      setColor(strandBody, casting ? C.hot : C.red);
      setColor(mouldBody, casting ? C.steel : C.amber);
      setColor(tundishBody, plan.tundish[m] ? C.amber : C.dark);
      slabs.forEach((s, i) => {
        s.visible = i < Math.min(slabs.length, Math.round(plan.yard[m] / 8));
      });
    },
  };
}

export function buildHsm3D(kit: Kit): Built<{ plan: HsmPlan; t: number }> {
  const { unit, box, cyl } = kit;
  const focus = focusMap({
    mes: [44, -20, 7],
    yard: [4, 0, 8],
    furnace: [22, 0, 9],
    rough: [40, 0, 8],
    finish: [60, 0, 8],
    coiler: [78, 0, 7],
    rollShop: [60, 12, 6],
    store: [94, 0, 7],
  });

  const mes = unit("mes", "Mill MES", 44, -20, 6);
  box(mes, [12, 3.6, 4], C.wall, [0, 1.8, 0]);

  const yard = unit("yard", "Slab yard", 4, 0, 6);
  box(yard, [10, 0.2, 7], C.wall, [0, 0.1, 0]);
  const slabs = Array.from({ length: 10 }, (_, i) => box(yard, [3.2, 0.35, 1.2], C.metal, [-2 + (i % 2) * 3.4, 0.4 + Math.floor(i / 2) * 0.4, 0]));

  const furnace = unit("furnace", "Reheat furnace", 22, 0, 7);
  box(furnace, [12, 4, 6], C.wall, [0, 2, 0]);
  const soak = box(furnace, [10, 0.4, 4], C.hot, [0, 4.2, 0]);

  const rough = unit("rough", "Roughing mill", 40, 0, 6);
  cyl(rough, 0.9, 3.4, C.dark, [0, 1.6, 0]).rotation.z = Math.PI / 2;

  const finish = unit("finish", "Finishing train", 60, 0, 6);
  const stands = [0, 1, 2, 3, 4].map((i) => {
    const s = cyl(finish, 0.55, 2.6, C.dark, [-4 + i * 2, 1.3, 0]);
    s.rotation.z = Math.PI / 2;
    return s;
  });
  const strip = box(finish, [12, 0.12, 1], C.accent, [0, 0.9, 0]);

  const rollShop = unit("rollShop", "Roll shop", 60, 12, 5);
  box(rollShop, [8, 2.6, 5], C.wall, [0, 1.3, 0]);

  const coiler = unit("coiler", "Downcoiler", 78, 0, 6);
  const coil = cyl(coiler, 1.2, 1.6, C.metal, [0, 1.4, 0]);
  coil.rotation.x = Math.PI / 2;

  const store = unit("store", "Coil store", 94, 0, 6);
  box(store, [8, 0.2, 6], C.wall, [0, 0.1, 0]);

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      const rolling = plan.mill[m] === 1;
      setColor(strip, rolling ? C.accent : plan.mill[m] === 0.3 ? C.amber : C.red);
      setColor(soak, plan.furnace[m] > 2 ? C.hot : C.amber);
      stands.forEach((s) => setColor(s, rolling ? C.dark : C.amber));
      setColor(coil, rolling ? C.hot : C.metal);
      slabs.forEach((s, i) => {
        s.visible = i < Math.min(slabs.length, Math.round(plan.yard[m] / 6));
      });
    },
  };
}

export function buildFinish3D(kit: Kit): Built<{ plan: FinishPlan; t: number }> {
  const { unit, box, cyl } = kit;
  const focus = focusMap({
    mes: [36, -18, 7],
    hrc: [4, 0, 7],
    pickle: [20, 0, 7],
    cold: [40, 0, 8],
    anneal: [56, 8, 6],
    galv: [72, 0, 8],
    ship: [90, 0, 6],
  });

  const mes = unit("mes", "Finishing MES", 36, -18, 6);
  box(mes, [12, 3.6, 4], C.wall, [0, 1.8, 0]);

  const hrc = unit("hrc", "Hot-coil store", 4, 0, 6);
  const hrcCoil = cyl(hrc, 1.3, 1.6, C.metal, [0, 1.4, 0]);
  hrcCoil.rotation.x = Math.PI / 2;

  const pickle = unit("pickle", "Pickle line", 20, 0, 6);
  const pickleBath = box(pickle, [10, 1.2, 3], C.sea, [0, 0.7, 0]);

  const cold = unit("cold", "Cold mill", 40, 0, 7);
  const coldStand = cyl(cold, 0.8, 3, C.dark, [0, 1.8, 0]);
  coldStand.rotation.z = Math.PI / 2;

  const anneal = unit("anneal", "Anneal", 56, 8, 5);
  box(anneal, [6, 3, 5], C.wall, [0, 1.5, 0]);

  const galv = unit("galv", "Galvanizing", 72, 0, 7);
  const zinc = box(galv, [6, 1.4, 3], C.sea, [0, 0.9, 0]);

  const ship = unit("ship", "Dispatch", 90, 0, 5);
  box(ship, [7, 3, 5], C.wall, [0, 1.5, 0]);

  return {
    focusOf: focus,
    update: ({ plan, t }) => {
      const m = minute(t);
      setColor(pickleBath, plan.pickle[m] ? C.sea : C.amber);
      setColor(coldStand, plan.cold[m] ? C.dark : C.red);
      setColor(zinc, plan.galv[m] ? C.sea : C.red);
      setColor(hrcCoil, plan.hrc[m] < 4 ? C.amber : C.metal);
    },
  };
}
