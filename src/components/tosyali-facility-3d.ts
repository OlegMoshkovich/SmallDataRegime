import * as THREE from "three";
import { C, along, type Built, type Kit } from "@/components/plant-3d";
import { innerMap, type InnerProcess, type TosyaliFacilityId } from "@/components/tosyali-inner";
import type { TosyaliChainState } from "@/components/tosyali-chain-3d";

const W = 128;
const D = 54;

function place(mapHeight: number, x: number, y: number): [number, number] {
  return [(x / 1240) * W - W / 2, (y / mapHeight) * D - D / 2];
}

function kindOf(node: InnerProcess) {
  const text = `${node.name} ${node.sub} ${node.process}`.toLowerCase();
  if (node.control) return "control";
  if (/shaft|midrex/.test(text)) return "shaft";
  if (/eaf|furnace|melt|quantum|charge/.test(text) && !/ladle/.test(text)) return "furnace";
  if (/ladle|lf/.test(text)) return "ladle";
  if (/cast|strand|slab/.test(text)) return "cast";
  if (/mill|roll|stand|reheat|pickle|cold/.test(text)) return "mill";
  if (/galv|coat|tin|zinc/.test(text)) return "coat";
  if (/solar|grid|power|eaf load|melt window/.test(text)) return "power";
  if (/pipe|spiral/.test(text)) return "pipe";
  if (/stock|yard|bay|store|buffer|cover|pile|receipt|coil|billet|scrap|pellet|ore/.test(text)) return "yard";
  if (/project|construction|commission|design/.test(text)) return "project";
  return "hall";
}

function dress(kit: Kit, group: THREE.Group, node: InnerProcess) {
  const kind = kindOf(node);
  if (kind === "control") {
    kit.box(group, [16, 2.4, 3.2], C.wall, [0, 1.2, 0]);
    kit.box(group, [16.2, 0.28, 3.4], C.accent, [0, 2.5, 0]);
    return null;
  }
  if (kind === "shaft") {
    kit.box(group, [8, 0.16, 6], C.wall, [0, 0.08, 0]);
    kit.cyl(group, 1.15, 7.2, C.steel, [0, 3.6, 0]);
    kit.box(group, [3.2, 0.28, 1.1], C.accent, [0, 6.2, 0]);
    return null;
  }
  if (kind === "furnace") {
    kit.box(group, [8.4, 3.4, 6.2], C.wall, [0, 1.7, 0], { transparent: true, opacity: 0.28 });
    const shell = kit.cyl(group, 1.45, 2.6, C.dark, [0, 1.5, 0]);
    kit.cyl(group, 0.18, 2.8, C.metal, [0, 3.6, 0]);
    return shell;
  }
  if (kind === "ladle") {
    kit.box(group, [7.2, 2.6, 5.4], C.wall, [0, 1.3, 0], { transparent: true, opacity: 0.26 });
    kit.cyl(group, 1.05, 1.8, C.dark, [-1.3, 1.1, 0]);
    kit.cyl(group, 1.05, 1.8, C.dark, [1.3, 1.1, 0]);
    return null;
  }
  if (kind === "cast") {
    kit.box(group, [8.6, 2.2, 4.6], C.wall, [0, 1.1, 0], { transparent: true, opacity: 0.26 });
    kit.box(group, [6.4, 0.28, 1.1], C.metal, [0, 0.7, 0]);
    kit.box(group, [1.6, 0.32, 1], C.steel, [2.4, 0.9, 1.4]);
    return null;
  }
  if (kind === "mill") {
    kit.box(group, [9, 2.8, 5.2], C.wall, [0, 1.4, 0], { transparent: true, opacity: 0.26 });
    [-2.2, 0, 2.2].forEach((x) => {
      const roll = kit.cyl(group, 0.48, 2.4, C.dark, [x, 1.15, 0]);
      roll.rotation.z = Math.PI / 2;
    });
    kit.box(group, [6.4, 0.1, 0.7], C.accent, [0, 0.85, 0]);
    return null;
  }
  if (kind === "coat") {
    kit.box(group, [8.2, 2.6, 5], C.wall, [0, 1.3, 0], { transparent: true, opacity: 0.26 });
    kit.box(group, [2.6, 1.2, 1.8], C.sea, [-1.6, 0.9, 0]);
    kit.box(group, [2.4, 1.1, 1.6], C.cold, [1.8, 0.85, 0]);
    return null;
  }
  if (kind === "power") {
    kit.box(group, [8, 0.8, 3.2], C.wall, [0, 0.4, 0]);
    for (let i = 0; i < 3; i += 1) kit.box(group, [2.1, 0.1, 1.5], C.sea, [-2.4 + i * 2.4, 1.15, 0]);
    return null;
  }
  if (kind === "pipe") {
    kit.box(group, [8, 2.2, 4.6], C.wall, [0, 1.1, 0]);
    const pipe = kit.cyl(group, 0.55, 5.2, C.steel, [0, 1.15, 0]);
    pipe.rotation.z = Math.PI / 2;
    return null;
  }
  if (kind === "yard") {
    kit.box(group, [8, 0.16, 5.6], C.wall, [0, 0.08, 0]);
    return kit.box(group, [3.4, 2.1, 2.6], 0x6a625c, [0, 1.05, 0]);
  }
  if (kind === "project") {
    kit.box(group, [7.4, 1.8, 5], C.wall, [0, 0.9, 0]);
    kit.box(group, [0.28, 3.4, 0.28], C.dark, [-2.4, 1.7, 1.4]);
    kit.box(group, [2.8, 0.16, 0.16], C.accent, [-1.1, 3.2, 1.4]);
    return null;
  }
  kit.box(group, [7.6, 2.4, 5], C.wall, [0, 1.2, 0]);
  return null;
}

export function buildTosyaliFacility3D(facilityId: TosyaliFacilityId) {
  return (kit: Kit): Built<TosyaliChainState> => {
    const map = innerMap(facilityId);
    const spots = new Map<string, [number, number]>();
    const piles: { mesh: THREE.Mesh; node: InnerProcess }[] = [];

    for (const node of map.nodes) {
      const [x, z] = place(map.height, node.box.x + node.box.w / 2, node.box.y + node.box.h / 2);
      spots.set(node.id, [x, z]);
      const group = kit.unit(node.id, node.name, x, z, node.control ? 4.2 : 6.4);
      const pile = dress(kit, group, node);
      if (pile) piles.push({ mesh: pile, node });
    }

    const riders: { mesh: THREE.Mesh; path: [number, number][]; amount: (day: TosyaliChainState["plan"]["days"][number]) => number }[] = [];
    for (const flow of map.flows) {
      const path = flow.points.map(([x, y]) => place(map.height, x, y));
      kit.stage.path(path);
      if (!flow.amount) continue;
      const mesh = kit.box(kit.stage.scene, [1.15, 0.42, 0.7], flow.color === "#FF5C00" ? C.accent : C.metal, [0, 0.45, 0]);
      riders.push({ mesh, path, amount: flow.amount });
    }

    return {
      focusOf: (id) => {
        const at = spots.get(id);
        return at ? { at, radius: 9 } : null;
      },
      update: ({ plan, t }) => {
        const tt = Number.isFinite(t) ? Math.max(0, t) : 0;
        const day = plan.days[Math.max(0, Math.min(plan.days.length - 1, Math.floor(tt)))];
        const phase = tt * 1.4;
        riders.forEach((rider, n) => {
          const running = rider.amount(day) > 1;
          rider.mesh.visible = running;
          if (!running) return;
          const [x, z] = along(rider.path, (phase * 0.18 + n * 0.17) % 1);
          rider.mesh.position.set(x, 0.45, z);
        });
        piles.forEach(({ mesh, node }) => {
          const rate = node.rate?.(day) ?? "";
          const stock = rate.startsWith("stock") || rate.includes("kt");
          const k = stock ? 0.35 + 0.65 * Math.min(1, (day.scrapStock + day.pelletStock + day.slabStock) / 200_000) : 1;
          mesh.scale.y = k;
          mesh.position.y = (mesh.geometry as THREE.BoxGeometry).parameters.height * k * 0.5;
        });
      },
    };
  };
}
