"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import type { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { CASTER_STOP, HEAT_TONNES, SLAB_TONNES, SLABS_PER_HEAT, buildPlan, defaultScenario, stations, utilizationOf, type Op, type Plan, type Route, type Scenario, type StationId } from "@/lib/steel-twin-sim";
import { ACCENT, Gantt, Lever, Stat, Swatch, Toggle, TwinFrame, buttonBase, label, lerp, outlined, phaseOf, createStage, type GanttRow, type Mode, type ProcessStep, type TwinScene } from "@/components/twin-kit";

const routeColor: Record<Route, string> = { hot: "#3d3a38", cold: "#9aa3ad", galv: "#5aa3c7" };
const routeLabel: Record<Route, string> = { hot: "Hot band", cold: "Cold-rolled", galv: "Galvanized" };

const stationCenter: Record<StationId | "scrap", [number, number]> = {
  scrap: [-50, 0],
  eaf: [-38, 0],
  lf: [-26, 0],
  caster: [-14, 0],
  reheat: [3, 0],
  hsm: [21, 0],
  cold: [40, -9],
  galv: [52, -9],
  yard: [49, 10],
};

const steelSteps: ProcessStep[] = [
  {
    id: "scrap",
    title: "Scrap yard",
    at: [-53, 4],
    radius: 7,
    summary: "A mini-mill starts from recycled steel, not ore. Scrap grades (shredded, heavy melting, busheling) and some DRI or pig iron are blended into charging baskets so the melt hits chemistry at the lowest cost. Copper and tin can’t be removed later, so the mix is what sets the residual limits for flat products.",
    inputs: "Purchased scrap by grade, DRI/HBI, pig iron",
    outputs: "Two or three loaded baskets per heat, ~165 t charged for 150 t tapped",
    watch: ["Residual copper and tin against the grade limit (Cu ≈ 0.10–0.15% for deep-drawing sheet)", "Basket weight and density, so the furnace doesn’t need an extra charge", "Charge-mix cost per tonne and yield loss"],
    systems: "Yard and crane management with scales, charge-mix optimizer (L2/L3), ERP purchasing and scrap contracts",
    data: "Basket weights by grade, the charge recipe for each heat, cost per tonne charged",
  },
  {
    id: "eaf",
    title: "Electric arc furnace",
    at: stationCenter.eaf,
    radius: 6,
    summary: "Three graphite electrodes strike arcs into the scrap. Oxygen lances and burners add chemical energy, lime builds a foaming slag that shields the arc. When the bath reaches about 1,630 °C and the target carbon, the furnace tilts and taps ~150 t into a ladle. This is where the heat number that tracks the steel is born.",
    inputs: "Scrap baskets, ~400 kWh/t of electricity, oxygen, carbon, lime, electrodes",
    outputs: "Liquid steel in a ladle, slag, off-gas",
    watch: ["Tap-to-tap time (40–60 min), the pace of the whole plant", "Energy per tonne and power-on time, often scheduled around power prices", "Tap temperature and carbon, so the ladle furnace has little to fix"],
    systems: "L1 PLC and electrode regulation; L2 EAF process model for energy, oxygen and temperature; meltshop MES heat schedule",
    data: "Heat number, power profile, oxygen and energy used, bath samples, tap weight and temperature",
  },
  {
    id: "lf",
    title: "Ladle furnace",
    at: stationCenter.lf,
    radius: 6,
    summary: "Secondary metallurgy. Small arcs reheat the ladle while argon stirs it; ferroalloys and fluxes trim the chemistry to the exact grade and remove sulfur. Some grades also go through a vacuum degasser. The ladle leaves at the right temperature for the caster, timed to arrive just as the previous heat empties.",
    inputs: "Tapped ladle, ferroalloys (Mn, Si, Al, Nb…), lime, argon",
    outputs: "Steel at grade chemistry and casting temperature",
    watch: ["Chemistry against the grade window after each sample", "Temperature for the caster, typically ±5 °C", "Timing so the caster never waits and never has two ladles queued"],
    systems: "L2 alloy-addition model, spectrometer and LIMS, MES grade specs and caster sequence",
    data: "Chemistry samples, alloy additions and their recovery, temperatures, departure time",
  },
  {
    id: "caster",
    title: "Continuous caster",
    at: stationCenter.caster,
    radius: 6,
    summary: "The ladle drains through a tundish into a water-cooled copper mould. A solid shell forms, and the strand is pulled down, bent, sprayed, straightened, and torch-cut into slabs. Heats cast back-to-back in a sequence, so a late ladle stops the strand. Each slab inherits the heat number: this is the genealogy link from melt to coil.",
    inputs: "Ladles at grade, tundish, mould powder, cooling water",
    outputs: "Slabs about 230 mm thick and ~25 t each, six per heat here",
    watch: ["Casting speed (~1–1.5 m/min) and mould level", "Sequence length before the tundish must be changed", "Breakout prediction and surface quality"],
    systems: "L1 mould level and segment control; L2 caster model for cooling and cut optimisation; MES slab genealogy",
    data: "Slab IDs linked to heat and position in the strand, cut lengths, quality flags",
  },
  {
    id: "reheat",
    title: "Reheat furnace",
    at: stationCenter.reheat,
    radius: 7.5,
    summary: "Slabs are walked through a gas-fired furnace and soaked to about 1,200–1,250 °C so they can be rolled. Charging slabs while still hot from the caster saves fuel. The furnace is also a buffer between the meltshop, which runs on heats, and the rolling mill, which runs on rolling programs.",
    inputs: "Slabs (hot or cold charged), natural gas",
    outputs: "Slabs soaked to rolling temperature",
    watch: ["Discharge temperature and how even it is through the slab", "Residence time, around 2–3 hours", "Fuel per tonne and the hot-charge ratio"],
    systems: "L2 furnace model tracking each slab’s temperature, MES rolling schedule",
    data: "Slab temperature history, residence time, gas consumption",
  },
  {
    id: "hsm",
    title: "Hot strip mill",
    at: stationCenter.hsm,
    radius: 9,
    summary: "A roughing stand and a finishing train squeeze the slab from ~230 mm to 1.5–25 mm strip in a few minutes. Laminar water cooling on the runout table sets the mechanical properties, then the strip is wound into a coil. The slab becomes a coil ID here, still linked to its heat.",
    inputs: "Hot slab, rolls, cooling water",
    outputs: "Hot-rolled coil",
    watch: ["Thickness and width against tolerance, controlled in milliseconds", "Finishing and coiling temperature, which set the steel’s properties", "Surface defects from the inspection system"],
    systems: "L1 automatic gauge and flatness control; L2 setup model; surface inspection; MES coil tracking",
    data: "Thickness, width and temperature profiles along the coil, defect map, coil ID",
  },
  {
    id: "cold",
    title: "Pickling and cold mill",
    at: stationCenter.cold,
    radius: 6,
    summary: "For thinner, smoother sheet, the hot band is pickled in acid to remove scale and then cold-rolled in a tandem mill, cutting thickness by 50–90%. Cold rolling hardens the steel, so most coils are then annealed to restore ductility.",
    inputs: "Hot-rolled coil, acid, rolling emulsion",
    outputs: "Cold-rolled coil (full-hard or annealed)",
    watch: ["Gauge and flatness", "Surface cleanliness and roughness", "Reduction per stand and line speed"],
    systems: "L1 and L2 mill control, flatness measurement, MES and quality management",
    data: "Gauge and flatness profiles, surface inspection, coil splits",
  },
  {
    id: "galv",
    title: "Galvanizing line",
    at: stationCenter.galv,
    radius: 7,
    summary: "The cold-rolled strip is annealed in-line, dipped in a bath of molten zinc at ~460 °C, and air knives wipe the coating to a set weight. A skin-pass mill then sets the surface for automotive or construction customers.",
    inputs: "Cold-rolled coil, zinc, furnace gas",
    outputs: "Galvanized (coated) coil",
    watch: ["Coating weight, typically 60–275 g/m²", "Annealing temperature profile", "Surface defects that would reject an automotive coil"],
    systems: "L2 line model, coating gauges, surface inspection, MES and quality certification",
    data: "Coating weight map, anneal profile, defect map, order assignment",
  },
  {
    id: "yard",
    title: "Coil yard and shipping",
    at: stationCenter.yard,
    radius: 8,
    summary: "Finished coils are stored, banded, labelled, and loaded onto trucks, rail, or barges against customer orders. Each shipment carries a mill test certificate that ties the coil back to its heat chemistry and process data.",
    inputs: "Finished coils from every route",
    outputs: "Shipments, invoices, mill test certificates",
    watch: ["Yard dwell time and working capital", "On-time delivery against promised dates", "Order-to-coil allocation"],
    systems: "Yard and crane management, ERP delivery and invoicing, quality certificate generation",
    data: "Coil location, shipment and certificate records, delivered tonnes per order",
  },
];

function heatProcessPos(station: StationId, slot: number): THREE.Vector3 {
  if (station === "eaf") return new THREE.Vector3(-38, 0.8, 4.2);
  if (station === "lf") return new THREE.Vector3(-26, 0.8, slot ? 3.5 : -3.5);
  return new THREE.Vector3(-14, 6.8, 0);
}

function heatQueuePos(station: StationId, i: number): THREE.Vector3 {
  if (station === "eaf") return new THREE.Vector3(-52 + (i % 3) * 2.6, 0.6, -2.6 + Math.floor(i / 3) * 2.6);
  if (station === "lf") return new THREE.Vector3(-30.5 - i * 2.4, 0.8, 7);
  if (i === 0) return new THREE.Vector3(-14, 6.8, 3.4);
  return new THREE.Vector3(-18 - i * 2.4, 0.8, 6.5);
}

function slabProcessPos(station: StationId, p: number): THREE.Vector3 {
  if (station === "reheat") return new THREE.Vector3(lerp(-2.6, 8.6, p), 0.6, 0);
  if (station === "hsm") return new THREE.Vector3(lerp(13, 29, p), 0.45, 0);
  if (station === "cold") return new THREE.Vector3(lerp(35.5, 44.5, p), 0.8, -9);
  return new THREE.Vector3(lerp(46.5, 57.5, p), 0.8, -9);
}

function slabQueuePos(station: StationId, i: number): THREE.Vector3 {
  if (station === "reheat") return new THREE.Vector3(-4.2 - i * 0.75, 0.45, 0);
  if (station === "hsm") return new THREE.Vector3(10.8 - i * 0.75, 0.45, 0);
  if (station === "cold") return new THREE.Vector3(33.5 - (i % 6) * 1.7, 0.8, -5.6 - Math.floor(i / 6) * 1.7);
  return new THREE.Vector3(45.5 - (i % 3) * 1.7, 0.8, -5.6 - Math.floor(i / 3) * 1.7);
}

function yardPos(i: number): THREE.Vector3 {
  const layer = Math.floor(i / 72);
  const k = i % 72;
  return new THREE.Vector3(39.5 + (k % 12) * 1.7, 0.75 + layer * 1.45, 6.2 + Math.floor(k / 12) * 1.5);
}

type Extra = { casterStop: boolean };

function createSteelScene(host: HTMLDivElement): TwinScene<Plan, Extra> {
  const stage = createStage(host, { target: [4, 0], plantWidth: 118, ground: [160, 60] });
  const { scene, add, path } = stage;

  const shell = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5c5855, roughness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.4 });
  const hot = new THREE.MeshStandardMaterial({ color: 0xff7a2e, emissive: ACCENT, emissiveIntensity: 0.55 });
  const warm = new THREE.MeshStandardMaterial({ color: 0xb46a45, emissive: 0x7a2a00, emissiveIntensity: 0.25 });
  const scrapMat = new THREE.MeshStandardMaterial({ color: 0x8a7f78, roughness: 1 });
  const coilMats: Record<Route, THREE.MeshStandardMaterial> = {
    hot: new THREE.MeshStandardMaterial({ color: routeColor.hot, metalness: 0.4, roughness: 0.6 }),
    cold: new THREE.MeshStandardMaterial({ color: routeColor.cold, metalness: 0.7, roughness: 0.3 }),
    galv: new THREE.MeshStandardMaterial({ color: routeColor.galv, metalness: 0.6, roughness: 0.35 }),
  };
  const idleLight = new THREE.MeshStandardMaterial({ color: 0xd6d3d2 });
  const busyLight = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.9 });
  const stopLight = new THREE.MeshStandardMaterial({ color: 0xd11a1a, emissive: 0xd11a1a, emissiveIntensity: 0.9 });

  for (let i = 0; i < 5; i += 1) add(outlined(new THREE.BoxGeometry(2.2, 0.8 + (i % 2) * 0.5, 2.2), scrapMat), -56 + (i % 3) * 2.4, 0.5, 5 + Math.floor(i / 3) * 2.4);
  add(outlined(new THREE.CylinderGeometry(2.4, 2.6, 2.6, 32), shell), -38, 1.3, 0);
  add(outlined(new THREE.ConeGeometry(2.5, 1.2, 32), dark), -38, 3.2, 0);
  for (const dx of [-0.7, 0, 0.7]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.2, 12), dark), -38 + dx, 5, dx * 0.6);
  for (const z of [-3.5, 3.5]) {
    add(outlined(new THREE.BoxGeometry(2.8, 0.5, 2.8), dark), -26, 3.4, z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.2, 8), dark), -27.2, 1.6, z - 1.2);
  }
  add(outlined(new THREE.BoxGeometry(3, 6, 3), shell), -14, 3, 0);
  add(outlined(new THREE.BoxGeometry(6, 0.5, 1.6), dark), -10.5, 0.25, 0);
  add(outlined(new THREE.BoxGeometry(13, 3, 4.2), glass), 3, 1.5, 0);
  add(outlined(new THREE.BoxGeometry(14, 0.3, 1.8), dark), -4.5, 0.15, 0);
  for (let i = 0; i < 6; i += 1) add(outlined(new THREE.BoxGeometry(1.1, 3.6, 3.6), shell), 15 + i * 2.6, 1.8, 0);
  add(outlined(new THREE.BoxGeometry(22, 0.25, 1.6), dark), 20, 0.12, 0);
  for (let i = 0; i < 4; i += 1) add(outlined(new THREE.BoxGeometry(1, 3, 3), shell), 37 + i * 2.1, 1.5, -9);
  add(outlined(new THREE.BoxGeometry(12, 1.4, 3), shell), 52, 0.7, -9);
  add(outlined(new THREE.BoxGeometry(2, 7, 2), shell), 54, 3.5, -9);
  add(outlined(new THREE.BoxGeometry(22, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xebe8e6 })), 49, 0.05, 10);

  path([[-50, 0], [-38, 0], [-26, 0], [-14, 0], [3, 0], [21, 0], [31, 0], [31, 4], [38, 4]]);
  path([[31, 0], [31, -9], [57, -9], [60, -9], [60, 5]]);

  const stationLabels: Partial<Record<StationId | "scrap", [string, number]>> = {
    scrap: ["Scrap yard", 3],
    eaf: ["EAF · 150 t", 7],
    lf: ["Ladle furnaces ×2", 4.6],
    caster: ["Caster", 8.4],
    reheat: ["Reheat furnace", 4],
    hsm: ["Hot strip mill", 4.6],
    cold: ["Cold mill", 4],
    galv: ["Galvanizing", 8],
    yard: ["Coil yard · shipping", 2],
  };
  for (const [id, [text, y]] of Object.entries(stationLabels) as [StationId | "scrap", [string, number]][]) {
    const [x, z] = stationCenter[id];
    add(label(text), id === "scrap" ? -54 : x, y, z);
  }

  const lights: Partial<Record<StationId, THREE.Mesh>> = {};
  const lightY: Partial<Record<StationId, number>> = { eaf: 6.7, lf: 4, caster: 6.4, reheat: 3.4, hsm: 4, cold: 3.4, galv: 7.4 };
  for (const [id, y] of Object.entries(lightY) as [StationId, number][]) {
    const [x, z] = stationCenter[id];
    lights[id] = add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), idleLight), x + (id === "galv" ? 2 : 0), y, z);
  }

  const bars = new THREE.Group();
  scene.add(bars);
  const barMeshes: Partial<Record<StationId, { mesh: THREE.Mesh; tag: CSS2DObject }>> = {};
  for (const id of ["eaf", "lf", "caster", "reheat", "hsm", "cold", "galv"] as StationId[]) {
    const [x, z] = stationCenter[id];
    const mesh = outlined(new THREE.BoxGeometry(1.6, 1, 1.6), shell);
    mesh.position.set(x, 0, z - 6);
    const tag = label("");
    bars.add(mesh, tag);
    barMeshes[id] = { mesh, tag };
  }

  const stopTag = add(label("Caster maintenance stop", "!border-[#d11a1a] !text-[#d11a1a]"), -14, 10.2, 0);

  const items = new THREE.Group();
  scene.add(items);
  const ladleGeo = new THREE.CylinderGeometry(0.95, 0.8, 1.5, 24);
  const basketGeo = new THREE.BoxGeometry(2, 1.1, 2);
  const slabGeo = new THREE.BoxGeometry(0.6, 0.35, 2.2);
  const coilGeo = new THREE.CylinderGeometry(0.72, 0.72, 1.1, 24);
  coilGeo.rotateX(Math.PI / 2);

  let heatMeshes: { ladle: THREE.Mesh; basket: THREE.Mesh }[] = [];
  let slabMeshes: { slab: THREE.Mesh; coil: THREE.Mesh }[] = [];
  let yardOrder: number[] = [];

  function setPlan(plan: Plan) {
    items.clear();
    heatMeshes = plan.heats.map(() => {
      const ladle = new THREE.Mesh(ladleGeo, hot);
      const basket = new THREE.Mesh(basketGeo, scrapMat);
      ladle.castShadow = basket.castShadow = true;
      items.add(ladle, basket);
      return { ladle, basket };
    });
    slabMeshes = plan.slabs.map(() => {
      const slab = new THREE.Mesh(slabGeo, hot);
      const coil = new THREE.Mesh(coilGeo, coilMats.hot);
      slab.castShadow = coil.castShadow = true;
      items.add(slab, coil);
      return { slab, coil };
    });
    yardOrder = plan.slabs
      .map((sl, i) => [sl.ops[sl.ops.length - 1].start, i])
      .sort((a, b) => a[0] - b[0])
      .map(([, i]) => i);

    for (const [id, bar] of Object.entries(barMeshes) as [StationId, { mesh: THREE.Mesh; tag: CSS2DObject }][]) {
      const u = utilizationOf(plan, id);
      const h = Math.max(u * 9, 0.15);
      bar.mesh.scale.y = h;
      bar.mesh.position.y = h / 2;
      bar.mesh.material = id === plan.kpis.bottleneck ? busyLight : shell;
      bar.tag.position.set(bar.mesh.position.x, h + 1, bar.mesh.position.z);
      bar.tag.element.textContent = `${Math.round(u * 100)}%${id === plan.kpis.bottleneck ? " · bottleneck" : ""}`;
      bar.tag.element.classList.toggle("!text-accent", id === plan.kpis.bottleneck);
    }
  }

  function update(t: number, mode: Mode, plan: Plan, { casterStop }: Extra) {
    const active = new Set<StationId>();
    const queues = new Map<StationId, { arrive: number; place: (v: THREE.Vector3) => void; isHeat: boolean }[]>();
    const enqueue = (station: StationId, arrive: number, isHeat: boolean, place: (v: THREE.Vector3) => void) => {
      const list = queues.get(station) ?? [];
      list.push({ arrive, place, isHeat });
      queues.set(station, list);
    };

    plan.heats.forEach((heat, i) => {
      const { ladle, basket } = heatMeshes[i];
      ladle.visible = basket.visible = false;
      const phase = phaseOf(
        heat.ops,
        t,
        0,
        false,
        (op) => heatProcessPos(op.station, op.slot),
        (op) => heatProcessPos(op.station, op.slot),
      );
      if (phase.kind === "queue") {
        const mesh = phase.station === "eaf" ? basket : ladle;
        enqueue(phase.station, phase.arrive + i * 1e-6, true, (v) => {
          mesh.visible = true;
          mesh.position.copy(v);
        });
      } else if (phase.kind === "process") {
        active.add(phase.station);
        ladle.visible = true;
        ladle.position.copy(heatProcessPos(phase.station, phase.slot));
        ladle.material = phase.station === "caster" ? warm : hot;
      } else if (phase.kind === "move") {
        ladle.visible = true;
        ladle.material = hot;
        ladle.position.lerpVectors(phase.from, phase.to, phase.p);
        ladle.position.y += Math.sin(Math.PI * phase.p) * 4;
      }
    });

    const yardRank = new Map<number, number>();
    let ranked = 0;
    for (const idx of yardOrder) {
      const sl = plan.slabs[idx];
      if (sl.ops[sl.ops.length - 1].start <= t) yardRank.set(idx, ranked++);
    }

    plan.slabs.forEach((sl, i) => {
      const { slab, coil } = slabMeshes[i];
      slab.visible = coil.visible = false;
      const hsmOp = sl.ops.find((op) => op.station === "hsm")!;
      const coldOp = sl.ops.find((op) => op.station === "cold");
      const galvOp = sl.ops.find((op) => op.station === "galv");
      coil.material = galvOp && t >= galvOp.end ? coilMats.galv : coldOp && t >= coldOp.end ? coilMats.cold : coilMats.hot;

      const castCut = sl.ops[0];
      const exitOf = (op: Op) => (op.station === "caster" ? new THREE.Vector3(-8, 0.45, 0) : op.station === "yard" ? yardPos(0) : slabProcessPos(op.station, 1));
      const phase = phaseOf(sl.ops, t, castCut.end, true, (op) => (op.station === "yard" ? yardPos(yardRank.get(i) ?? 0) : slabProcessPos(op.station, 0)), exitOf);
      const asCoil = t >= hsmOp.end;
      const mesh = asCoil ? coil : slab;
      slab.scale.set(1, 1, 1);

      if (phase.kind === "queue") {
        enqueue(phase.station, phase.arrive + i * 1e-6, false, (v) => {
          mesh.visible = true;
          mesh.position.copy(v);
        });
      } else if (phase.kind === "process") {
        mesh.visible = true;
        if (phase.station === "yard") {
          mesh.position.copy(yardPos(yardRank.get(i) ?? 0));
          return;
        }
        active.add(phase.station);
        mesh.position.copy(slabProcessPos(phase.station, phase.p));
        if (phase.station === "hsm") {
          slab.scale.set(1 + phase.p * 6, 1 - phase.p * 0.6, 0.85);
          slab.material = hot;
        } else {
          slab.material = phase.station === "reheat" ? hot : warm;
        }
      } else if (phase.kind === "move") {
        mesh.visible = true;
        mesh.position.lerpVectors(phase.from, phase.to, phase.p);
        if (asCoil) mesh.position.y += Math.sin(Math.PI * phase.p) * 2.5;
        if (!asCoil) slab.material = warm;
      }
    });

    for (const [station, list] of queues) {
      list.sort((a, b) => a.arrive - b.arrive);
      list.forEach((entry, idx) => {
        if (entry.isHeat && station === "eaf" && idx > 8) return;
        entry.place(entry.isHeat ? heatQueuePos(station, idx) : slabQueuePos(station, idx));
      });
    }

    const inStop = casterStop && t >= CASTER_STOP[0] && t < CASTER_STOP[1];
    stopTag.visible = inStop;
    for (const [id, mesh] of Object.entries(lights) as [StationId, THREE.Mesh][]) {
      mesh.material = id === "caster" && inStop ? stopLight : active.has(id) ? busyLight : idleLight;
    }
    bars.visible = mode === "planning";
    for (const bar of Object.values(barMeshes)) bar!.tag.visible = mode === "planning";
  }

  return { setPlan, update, focus: stage.focus, dispose: stage.dispose };
}

const ganttRows: { id: StationId; slot?: number; name: string }[] = [
  { id: "eaf", name: "EAF" },
  { id: "lf", slot: 0, name: "Ladle furnace 1" },
  { id: "lf", slot: 1, name: "Ladle furnace 2" },
  { id: "caster", name: "Caster" },
  { id: "hsm", name: "Hot strip mill" },
  { id: "cold", name: "Cold mill" },
  { id: "galv", name: "Galvanizing" },
];

function steelGantt(plan: Plan, casterStop: boolean): GanttRow[] {
  return ganttRows.map((row) => ({
    name: row.name,
    blocked: row.id === "caster" && casterStop ? CASTER_STOP : undefined,
    bars:
      row.id === "eaf" || row.id === "lf" || row.id === "caster"
        ? plan.heats.flatMap((h) =>
            h.ops
              .filter((op) => op.station === row.id && (row.slot === undefined || op.slot === row.slot))
              .map((op) => ({ key: `h${h.id}`, start: op.start, end: op.end, color: routeColor[plan.slabs[h.id * SLABS_PER_HEAT].route], tag: `H${h.id + 1}` })),
          )
        : plan.slabs.flatMap((sl) => sl.ops.filter((op) => op.station === row.id).map((op) => ({ key: `s${sl.id}`, start: op.start, end: op.end, color: routeColor[sl.route] }))),
  }));
}

export function SteelTwin() {
  const [scenario, setScenario] = useState<Scenario>(defaultScenario);
  const plan = useMemo(() => buildPlan(scenario), [scenario]);
  const extra = useMemo(() => ({ casterStop: scenario.casterStop }), [scenario.casterStop]);
  const rows = useMemo(() => steelGantt(plan, scenario.casterStop), [plan, scenario.casterStop]);
  const set = <K extends keyof Scenario>(key: K, value: Scenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const bottleneck = stations.find((st) => st.id === plan.kpis.bottleneck)!;

  return (
    <TwinFrame
      create={createSteelScene}
      plan={plan}
      extra={extra}
      steps={steelSteps}
      legend={
        <>
          <Swatch color="#FF5C00">ladle heat · hot slab · unit running</Swatch>
          <Swatch color="#8a7f78" round={false}>
            scrap basket
          </Swatch>
          {(Object.keys(routeColor) as Route[]).map((r) => (
            <Swatch key={r} color={routeColor[r]}>
              {routeLabel[r]} coil
            </Swatch>
          ))}
        </>
      }
    >
      {({ mode, time, seek }) =>
        mode === "live" ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat value={`${plan.heats.filter((h) => h.ops[0].end <= time).length}`} label="heats tapped" />
            <Stat value={`${(plan.heats.filter((h) => h.ops[2].end <= time).length * HEAT_TONNES).toLocaleString()} t`} label="steel cast" />
            <Stat value={`${plan.slabs.filter((sl) => sl.ops.find((op) => op.station === "hsm")!.end <= time).length}`} label="coils rolled" />
            <Stat value={`${plan.slabs.filter((sl) => sl.ops[sl.ops.length - 1].start <= time).length}`} label="coils to yard" />
            <Stat value={`${Math.round(plan.kpis.avgWait)} min`} label="avg queue wait / step" />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="grid content-start gap-4 border border-line bg-surface p-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Scenario levers</p>
              <Lever label="EAF tap-to-tap" value={scenario.tapToTap} min={38} max={70} unit=" min" onChange={(v) => set("tapToTap", v)} />
              <Lever label="Cast time per heat" value={scenario.castMinutes} min={40} max={75} unit=" min" onChange={(v) => set("castMinutes", v)} />
              <Lever label="Heats in plan" value={scenario.heats} min={12} max={36} unit="" onChange={(v) => set("heats", v)} />
              <Lever label="Cold-route share" value={scenario.coldShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("coldShare", v)} />
              <Lever label="Galvanized share of cold" value={scenario.galvShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("galvShare", v)} />
              <Toggle checked={scenario.casterStop} onChange={(v) => set("casterStop", v)}>
                Caster maintenance 12:00–14:00
              </Toggle>
              <button type="button" onClick={() => setScenario(defaultScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
                Reset scenario
              </button>
            </div>
            <div className="grid content-start gap-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat value={`${plan.kpis.castTonnes.toLocaleString()} t`} label="cast in 24 h" />
                <Stat value={`${plan.kpis.shipped}`} label={`coils shipped · ${Math.round(plan.kpis.shipped * SLAB_TONNES).toLocaleString()} t`} />
                <Stat value={`${plan.kpis.hot} / ${plan.kpis.cold} / ${plan.kpis.galv}`} label="hot / cold / galv coils" />
                <Stat value={bottleneck.name} label={`bottleneck · ${Math.round(utilizationOf(plan, bottleneck.id) * 100)}% loaded`} accent />
              </div>
              <Gantt rows={rows} t={time} onSeek={seek} label="24-hour production plan by unit" />
              <p className="text-sm leading-relaxed text-faint">
                Each bar is a heat (EAF, ladle furnaces, caster) or a slab and coil (mills and lines), colored by product route. Move a lever to replan the day: the 3D twin, unit loading columns, and this chart update together. Click the chart to jump the twin to that moment.
              </p>
            </div>
          </div>
        )
      }
    </TwinFrame>
  );
}
