import { C as COLOR, along, setColor, type Built, type Kit } from "@/components/plant-3d";
import { C, type MeltState } from "@/lib/meltshop-twin";

export type QuantumMeltState = { shop: MeltState };

const focus: Record<string, [number, number, number]> = {
  scrap: [-28, 0, 10],
  f1: [-10, -4, 9],
  f2: [-10, 6, 9],
  ladles: [6, 0, 10],
  caster: [22, 0, 10],
  slabs: [36, 0, 9],
  mill: [50, 0, 9],
};

function level(mesh: { scale: { y: number }; position: { y: number } }, height: number, f: number) {
  const k = Math.max(0.04, Math.min(1, f));
  mesh.scale.y = k;
  mesh.position.y = (height * k) / 2;
}

export function buildQuantumMeltshop3D(kit: Kit): Built<QuantumMeltState> {
  const { unit, box, cyl, stage } = kit;

  const scrap = unit("scrap", "Scrap", -28, 0, 7);
  box(scrap, [14, 0.18, 12], COLOR.wall, [0, 0.09, 0]);
  const scrapPile = box(scrap, [6.4, 3.2, 4.4], 0x6a625c, [0, 1.6, 0]);

  const furnaces = [0, 1].map((i) => {
    const g = unit(i ? "f2" : "f1", `Furnace ${i + 1}`, -10, i ? 6 : -4, i ? 6.2 : 10);
    box(g, [8, 0.16, 7], COLOR.wall, [0, 0.08, 0]);
    const shell = cyl(g, 1.7, 3.2, COLOR.dark, [0, 1.7, 0]);
    cyl(g, 0.2, 3.4, COLOR.metal, [0, 4.2, 0]);
    return shell;
  });

  const ladles = unit("ladles", "Ladles", 6, 0, 9.2);
  box(ladles, [12, 0.16, 10], COLOR.wall, [0, 0.08, 0]);
  const ladleMeshes = Array.from({ length: 8 }, (_, i) => {
    const mesh = cyl(ladles, 0.7, 1.5, COLOR.steel, [-4 + (i % 4) * 2.4, 0.85, i < 4 ? -2.2 : 2.2]);
    return mesh;
  });

  const caster = unit("caster", "Caster", 22, 0, 8);
  box(caster, [12, 2.4, 7], COLOR.wall, [0, 1.2, 0], { transparent: true, opacity: 0.28 });
  const tundish = box(caster, [3.2, 1.1, 2.2], COLOR.hot, [-3.2, 1.4, 0]);
  box(caster, [6.5, 0.28, 1.1], COLOR.metal, [1.6, 0.7, -1.2]);
  box(caster, [6.5, 0.28, 1.1], COLOR.metal, [1.6, 0.7, 1.2]);

  const slabs = unit("slabs", "Slabs", 36, 0, 10);
  box(slabs, [12, 0.16, 10], COLOR.wall, [0, 0.08, 0]);
  const slabPile = box(slabs, [5.2, 2.4, 3.6], COLOR.metal, [0, 1.2, 0]);

  const mill = unit("mill", "Mill", 50, 0, 7);
  box(mill, [12, 2.8, 7], COLOR.wall, [0, 1.4, 0], { transparent: true, opacity: 0.26 });
  [-2.4, 0, 2.4].forEach((x) => {
    const roll = cyl(mill, 0.5, 2.6, COLOR.dark, [x, 1.2, 0]);
    roll.rotation.z = Math.PI / 2;
  });

  const scrapRoad: [number, number][] = [
    [-22, 0],
    [-14, 0],
  ];
  const steelRoad: [number, number][] = [
    [-6, 0],
    [16, 0],
  ];
  const slabRoad: [number, number][] = [
    [28, 0],
    [44, 0],
  ];
  stage.path(scrapRoad);
  stage.path(steelRoad);
  stage.path(slabRoad);
  const scrapLoad = box(stage.scene, [1.4, 0.55, 0.9], 0x6a625c, [0, 0.5, 0]);
  const ladleLoad = box(stage.scene, [1.2, 0.7, 0.9], COLOR.accent, [0, 0.55, 0]);
  const slabLoad = box(stage.scene, [1.6, 0.28, 0.9], COLOR.metal, [0, 0.4, 0]);

  return {
    focusOf: (id) => {
      const f = focus[id];
      return f ? { at: [f[0], f[1]], radius: f[2] } : null;
    },
    update: ({ shop }) => {
      level(scrapPile, 3.2, shop.scrap / C.SCRAP_CAP);
      level(slabPile, 2.4, shop.slabs / C.SLAB_CAP);
      furnaces.forEach((shell, i) => {
        const f = shop.F[i];
        setColor(shell, f.st === "trip" || f.st === "starved" ? COLOR.red : f.st === "hold" ? COLOR.amber : COLOR.dark);
      });
      ladleMeshes.forEach((mesh, i) => {
        const ladle = shop.L[i];
        mesh.visible = !!ladle && ladle.st !== "empty";
        if (ladle) setColor(mesh, ladle.st === "cast" || ladle.st === "wait" ? COLOR.accent : COLOR.steel);
      });
      tundish.visible = shop.tun > 0.5;
      const phase = shop.t * 0.08;
      const ride = (mesh: typeof scrapLoad, path: [number, number][], running: boolean, y: number) => {
        mesh.visible = running;
        if (!running) return;
        const [x, z] = along(path, phase % 1);
        mesh.position.set(x, y, z);
      };
      ride(scrapLoad, scrapRoad, shop.scrap > 0 && shop.F.some((f) => f.st === "melt"), 0.5);
      ride(ladleLoad, steelRoad, shop.L.some((l) => l.st === "toCast" || l.st === "cast"), 0.55);
      ride(slabLoad, slabRoad, shop.rate > 0.05, 0.4);
    },
  };
}
