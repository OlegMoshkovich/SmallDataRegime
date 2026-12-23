"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import type { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import {
  AL_CASTER_STOP,
  CRUCIBLE_TONNES,
  DROP_TONNES,
  INGOT_TONNES,
  POTS,
  alStations,
  alUtilization,
  buildAlPlan,
  defaultAlScenario,
  metalPerMinute,
  type AlOp,
  type AlPlan,
  type AlRoute,
  type AlScenario,
  type AlStationId,
} from "@/lib/aluminum-twin-sim";
import { ACCENT, Gantt, Lever, Stat, Swatch, Toggle, TwinFrame, buttonBase, clamp01, createStage, label, lerp, outlined, phaseOf, type GanttRow, type Mode, type ProcessStep, type TwinScene } from "@/components/twin-kit";

const routeColor: Record<AlRoute, string> = { billet: "#5aa3c7", hot: "#3d3a38", cold: "#9aa3ad" };
const routeLabel: Record<AlRoute, string> = { billet: "Extrusion billet", hot: "Hot-rolled coil", cold: "Cold-rolled coil" };

const FURNACE_Z = [-9, -3, 3, 9];

const alSteps: ProcessStep[] = [
  {
    id: "materials",
    title: "Alumina and carbon anodes",
    at: [-58, -9],
    radius: 11,
    summary: "A smelter doesn’t mine anything. Alumina (Al₂O₃) arrives from a Bayer refinery by ship or rail and is stored in silos. On its way to the pots it passes through dry scrubbers, where it captures fluoride from the pot gas and carries it back into the bath. The carbon plant mixes petroleum coke and pitch, presses blocks, bakes them for weeks in a ring furnace, and rods them into anodes.",
    inputs: "≈1.9 t alumina, ≈0.4–0.45 t net carbon, and aluminium fluoride per tonne of metal",
    outputs: "Fluorinated alumina fed to the pots, rodded anodes for anode changes",
    watch: ["Alumina quality: fines, moisture, and how well it dissolves", "Anode density and electrical resistivity, which drive carbon use and energy", "Silo levels and baked-anode inventory against the anode change plan"],
    systems: "Carbon plant DCS and baking furnace control, LIMS for anode and alumina tests, MES anode tracking, ERP purchasing",
    data: "Alumina receipts and silo levels, anode batch quality, anode stock",
  },
  {
    id: "potline",
    title: "Potline electrolysis",
    at: [-44, 0],
    radius: 15,
    summary: "This is the heart of the smelter. Hundreds of pots wired in series carry 300–600 kA of direct current. Alumina dissolves in molten cryolite at about 960 °C, and the current splits it: liquid aluminium pools on the carbon cathode while the carbon anodes burn away to CO₂. Here 300 pots at 420 kA make roughly 960 t a day, and every pot runs nonstop for 5–8 years until it is relined.",
    inputs: "DC power (≈13–14 kWh per kg of metal), alumina, anodes, aluminium fluoride",
    outputs: "Liquid aluminium (~3 t per pot per day here), pot gas to the scrubbers",
    watch: ["Cell voltage and pseudo-resistance, every second", "Alumina concentration: too low triggers an anode effect that wastes energy and emits PFCs", "Bath temperature, superheat, and acidity", "Current efficiency (≈94–96%) and metal purity (iron, silicon)"],
    systems: "Pot control system (L2, one controller per pot), potline SCADA and historian, rectifier and energy management, potroom MES",
    data: "Per-pot voltage and resistance, feed and beam moves, bath samples, anode effects, kWh per tonne",
  },
  {
    id: "tap",
    title: "Metal tapping",
    at: [-47, 7],
    radius: 10,
    summary: "Each pot is tapped about once a day. A crew drives a vacuum crucible down the potroom, sucks metal through a tapping tube from a few pots, and weighs it. The tapping list sets which pots and how much, to keep metal height in each pot on target. If tapping falls behind, metal builds up in the pots: in this twin that shows up as empty crucibles parked by the potline.",
    inputs: "The tapping list, empty crucibles, tapping crews and vehicles",
    outputs: "Crucibles of ~10 t liquid metal, a blend of several pots",
    watch: ["Metal height in each pot against target", "Iron and silicon per pot, blended to make the alloy’s purity limits", "Tapping list completion per shift"],
    systems: "Potroom MES tapping list, crucible weighing, LIMS for pot metal samples",
    data: "Tapped weight per pot, crucible ID, estimated composition of each crucible",
  },
  {
    id: "furnace",
    title: "Holding furnaces",
    at: [-12, 0],
    radius: 12,
    summary: "In the casthouse, crucibles are poured into a holding furnace until it has a full charge, about 60 t here. Alloying elements such as Mg, Si, Mn, or Cu are added, then the melt is fluxed, skimmed, stirred, and left to settle. A spectrometer sample confirms the alloy before casting. One furnace fills while another casts, so the number of furnaces sets the rhythm of the casthouse.",
    inputs: "Crucible metal, alloying additions, remelt scrap, flux, argon",
    outputs: "A furnace charge (a “drop”) at alloy spec, ready to cast",
    watch: ["Chemistry against the alloy spec (for example 6063 billet or 3104 can body)", "Metal temperature and hydrogen", "Dross and melt loss"],
    systems: "Furnace L1/L2 control, spectrometer and LIMS, casthouse MES with alloy recipes and the cast plan",
    data: "Cast number, chemistry per sample, additions, temperatures, holding time",
  },
  {
    id: "caster",
    title: "DC casting",
    at: [-1, 0],
    radius: 6,
    summary: "Direct-chill casting: metal runs down a launder through an in-line degasser and a ceramic foam filter into water-cooled moulds. The starting block slowly lowers into a deep pit as the metal solidifies. One drop makes a few large rolling ingots or dozens of extrusion billets. The cast number becomes the genealogy key that follows the metal to the customer.",
    inputs: "Metal from the holding furnace, grain refiner (TiB), cooling water",
    outputs: "Rolling ingots (~20 t each here) or extrusion billet logs",
    watch: ["Start-up and casting speed, where cracks and bleed-outs happen", "Water flow and temperature", "Grain refiner rate and melt cleanliness"],
    systems: "Casting machine PLC and L2 recipe, in-line degassing and filtration, MES ingot IDs, ultrasonic inspection",
    data: "Cast and ingot IDs, cast parameters per ingot, defects found",
  },
  {
    id: "saw",
    title: "Billets: homogenize, saw, bundle",
    at: [14, 12],
    radius: 9,
    summary: "On the extrusion route, billet logs are homogenized (held near 560 °C for hours, then cooled) to even out the alloy structure, then sawn to length and bundled. The bundles go to extrusion presses, often at customers making window frames, car parts, or profiles.",
    inputs: "Billet logs from the DC caster",
    outputs: "Bundles of cut billets with cast number and alloy",
    watch: ["Homogenization temperature and time for the alloy", "Cut length and saw loss", "Ultrasonic defects"],
    systems: "Homogenizing furnace L2, saw PLC, MES bundle tracking, ERP order allocation",
    data: "Bundle IDs linked to the cast, homogenization record, weights",
  },
  {
    id: "scalper",
    title: "Scalping",
    at: [10, 0],
    radius: 4.5,
    summary: "On the rolling route, the as-cast ingot has a rough, segregated surface. A milling machine takes about 10–15 mm off each rolling face so casting defects aren’t rolled into the sheet.",
    inputs: "Rolling ingots",
    outputs: "Scalped ingots and chips that go back to remelt",
    watch: ["Scalp depth, a direct trade-off between yield and surface quality", "Surface finish after milling"],
    systems: "Scalper PLC, MES ingot tracking",
    data: "Scalp depth and weight loss per ingot",
  },
  {
    id: "preheat",
    title: "Preheat and homogenize",
    at: [21, 0],
    radius: 7,
    summary: "Ingots are loaded into pit or pusher furnaces and held for 6–12+ hours at 500–600 °C, depending on the alloy, to homogenize them and bring them to rolling temperature. This is the longest step in the plant and its biggest buffer between casting and rolling.",
    inputs: "Scalped ingots, natural gas",
    outputs: "Ingots at rolling temperature",
    watch: ["Metal temperature profile against the alloy’s recipe", "Residence time and furnace slot planning", "Fuel per tonne"],
    systems: "Furnace L2 with ingot temperature tracking, MES rolling schedule",
    data: "Temperature history per ingot, time in furnace, gas use",
  },
  {
    id: "hot",
    title: "Hot rolling",
    at: [36, 0],
    radius: 11,
    summary: "A reversing breakdown mill passes the ingot back and forth, taking it from about 600 mm to 25–40 mm. A tandem finishing mill then rolls it to 2–8 mm and coils it while still hot. From here the metal is tracked as a coil ID linked to its cast.",
    inputs: "Preheated ingot, rolls, coolant",
    outputs: "Hot-rolled coil, shipped as reroll stock or sent on to cold rolling",
    watch: ["Exit temperature, which controls the metal’s structure", "Gauge, profile, and flatness", "Surface quality"],
    systems: "L1 automatic gauge control, L2 pass schedule model, surface inspection, MES coil tracking",
    data: "Pass schedule, gauge and temperature profiles, coil ID",
  },
  {
    id: "cold",
    title: "Cold rolling",
    at: [52, -9],
    radius: 6.5,
    summary: "Coils are cold-rolled to final gauge, as thin as about 0.25 mm for beverage can body stock. Rolling work-hardens the strip, so coils move on to annealing and finishing to hit the customer’s exact temper and width.",
    inputs: "Hot-rolled coil, rolling oil",
    outputs: "Cold-rolled coil at final gauge",
    watch: ["Gauge and flatness", "Surface and oil residue", "Strip tension and breaks"],
    systems: "Mill L1/L2, flatness and gauge measurement, MES, quality management",
    data: "Gauge and flatness profiles, rolling force, coil ID",
  },
  {
    id: "finish",
    title: "Annealing, levelling, and slitting",
    at: [64, -9],
    radius: 6.5,
    summary: "Batch or continuous annealing furnaces soften the cold-rolled strip to the ordered temper (such as O, H14, or H19). Tension levellers remove shape defects, and slitters trim edges and cut master coils into customer-width mults.",
    inputs: "Cold-rolled master coils, protective furnace atmosphere",
    outputs: "Tempered, levelled, and slit coils to customer width",
    watch: ["Annealing soak temperature and time", "Mechanical properties (tensile, elongation)", "Slit width tolerance and edge burr"],
    systems: "Annealing furnace L2, slitter PLC, LIMS mechanical testing, MES coil-split genealogy",
    data: "Temper test certificates, coil-split parent/child IDs, trim scrap",
  },
  {
    id: "dispatch",
    title: "Packing and truck / rail dispatch",
    at: [68, 4],
    radius: 7,
    summary: "Finished coils and billet bundles are weighed, strapped, wrapped against moisture, and loaded onto railcars or flatbed trucks. Each shipment leaves with a mill test certificate and carbon-intensity record traced back to the cast number.",
    inputs: "Finished hot coils, slit cold coils, and bundled extrusion billets",
    outputs: "Loaded trucks and railcars, delivery notes, quality and carbon certificates",
    watch: ["Loading bay turnaround", "On-time-in-full (OTIF) delivery", "Certificate-to-coil match"],
    systems: "Yard and warehouse management, weighbridge, ERP shipping and invoicing",
    data: "Dispatch weights, carrier IDs, shipment and certificate records",
  },
  {
    id: "yard",
    title: "Outbound yard and customer delivery",
    at: [55, 9],
    radius: 8,
    summary: "Dispatched coils and billet bundles clear the outbound yard for canmakers, automotive stampers, building-sheet coaters, and independent extruders. Carbon intensity per tonne, set mostly by the smelter’s power source, travels with the metal.",
    inputs: "Packed and certified coils and billet bundles",
    outputs: "Delivered tonnes per customer order, invoices, carbon footprint per tonne",
    watch: ["Dwell time and working capital", "On-time delivery", "Order-to-coil allocation"],
    systems: "Yard management, ERP delivery and invoicing, quality and carbon certificates",
    data: "Location, shipment and certificate records, delivered tonnes per order",
  },
];

const tapPos = (id: number, p: number) => new THREE.Vector3(-56 + ((id * 5.3) % 22) + p * 2.6, 0.9, 6.2);
const tapQueuePos = (i: number) => new THREE.Vector3(-64 + (i % 3) * 2.2, 0.9, 5 + Math.floor(i / 3) * 2.2);
const pourPos = (slot: number) => new THREE.Vector3(-16, 0.9, FURNACE_Z[slot]);
const pourQueuePos = (i: number) => new THREE.Vector3(-20.5 - (i % 4) * 2.3, 0.9, 11 + Math.floor(i / 4) * 2.3);
const pitPos = (k: number) => new THREE.Vector3(-2.4 + k * 1.4, 0.4, 0);
const casterExit = new THREE.Vector3(3, 0.4, 0);

function ingotPos(station: AlStationId, p: number, slot: number): THREE.Vector3 {
  if (station === "caster") return pitPos(slot);
  if (station === "saw") return new THREE.Vector3(lerp(8, 12, p), 0.4, 11);
  if (station === "scalper") return new THREE.Vector3(lerp(8.5, 11.5, p), 0.4, 0);
  if (station === "preheat") return new THREE.Vector3(17.4 + (slot % 7) * 1.2, 0.5, slot < 7 ? -1.7 : 1.7);
  if (station === "hot") return new THREE.Vector3(lerp(26, 45, p), 0.4, 0);
  if (station === "cold") return new THREE.Vector3(lerp(47.5, 56.5, p), 0.8, -9);
  if (station === "finish") return new THREE.Vector3(lerp(60, 68, p), 0.8, -9);
  return new THREE.Vector3(lerp(66, 71, p), 0.8, slot === 0 ? 1.5 : 5.5);
}

function ingotQueuePos(station: AlStationId, i: number): THREE.Vector3 {
  if (station === "saw") return new THREE.Vector3(6.5 - (i % 3) * 1.2, 0.4 + Math.floor(i / 3) * 0.9, 11);
  if (station === "scalper") return new THREE.Vector3(7.2 - (i % 4) * 1.3, 0.4 + Math.floor(i / 4) * 0.8, -4.5);
  if (station === "preheat") return new THREE.Vector3(16.5 + (i % 6) * 1.3, 0.4 + Math.floor(i / 6) * 0.8, -6);
  if (station === "hot") return new THREE.Vector3(26.5 + (i % 6) * 1.3, 0.4 + Math.floor(i / 6) * 0.8, -5);
  if (station === "cold") return new THREE.Vector3(47 - (i % 4) * 1.7, 0.8, -5.5 - Math.floor(i / 4) * 1.7);
  if (station === "finish") return new THREE.Vector3(58.5, 0.8, -6.5 + (i % 4) * 1.5);
  return new THREE.Vector3(63.5 - (i % 3) * 1.6, 0.8, 1.5 + Math.floor(i / 3) * 1.6);
}

const coilYardPos = (i: number) => new THREE.Vector3(48 + (i % 10) * 1.7, 0.75 + Math.floor(i / 40) * 1.45, 6 + Math.floor((i % 40) / 10) * 1.5);
const billetYardPos = (i: number) => new THREE.Vector3(16 + (i % 8) * 1.3, 0.45 + Math.floor(i / 24) * 0.9, 10 + Math.floor((i % 24) / 8) * 1.3 + 0.3);

type Extra = { casterStop: boolean; furnaces: number };

const barAt: Record<Exclude<AlStationId, "yard" | "billets">, [number, number]> = {
  tap: [-50, 11],
  furnace: [-12, -14],
  caster: [-1, -6],
  saw: [10, 15.5],
  scalper: [10, -8],
  preheat: [21, -9],
  hot: [36, -7],
  cold: [52, -14],
  finish: [64, -14],
  dispatch: [68, 9],
};

function createAluminumScene(host: HTMLDivElement): TwinScene<AlPlan, Extra> {
  const stage = createStage(host, { target: [0, 0], plantWidth: 168, ground: [194, 68] });
  const { scene, add, path } = stage;

  const shell = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5c5855, roughness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.4 });
  const bath = new THREE.MeshStandardMaterial({ color: 0xff7a2e, emissive: ACCENT, emissiveIntensity: 0.5 });
  const molten = new THREE.MeshStandardMaterial({ color: 0xe9e4de, emissive: ACCENT, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.3 });
  const emptyMat = new THREE.MeshStandardMaterial({ color: 0x8a7f78, roughness: 1 });
  const aluminium = new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.75, roughness: 0.3 });
  const warmAl = new THREE.MeshStandardMaterial({ color: 0xd8b9a2, emissive: 0x7a2a00, emissiveIntensity: 0.2, metalness: 0.5, roughness: 0.35 });
  const anodeMat = new THREE.MeshStandardMaterial({ color: 0x2f2d2c, roughness: 1 });
  const routeMats: Record<AlRoute, THREE.MeshStandardMaterial> = {
    billet: new THREE.MeshStandardMaterial({ color: routeColor.billet, metalness: 0.6, roughness: 0.35 }),
    hot: new THREE.MeshStandardMaterial({ color: routeColor.hot, metalness: 0.4, roughness: 0.6 }),
    cold: new THREE.MeshStandardMaterial({ color: routeColor.cold, metalness: 0.7, roughness: 0.3 }),
  };
  const idleLight = new THREE.MeshStandardMaterial({ color: 0xd6d3d2 });
  const busyLight = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.9 });
  const stopLight = new THREE.MeshStandardMaterial({ color: 0xd11a1a, emissive: 0xd11a1a, emissiveIntensity: 0.9 });

  add(outlined(new THREE.CylinderGeometry(2.2, 2.2, 7, 28), shell), -68, 3.5, -6);
  add(outlined(new THREE.ConeGeometry(2.2, 1.4, 28), shell), -68, 7.7, -6);
  add(outlined(new THREE.BoxGeometry(5, 3.2, 3), shell), -62, 1.6, -9);
  for (let i = 0; i < 8; i += 1) add(outlined(new THREE.BoxGeometry(1.5, 0.7 + (i % 3) * 0.35, 1), anodeMat), -50 + (i % 4) * 2, 0.5, -11 + Math.floor(i / 4) * 1.6);

  add(outlined(new THREE.BoxGeometry(34, 3.4, 10.6), glass), -43.7, 1.7, 0);
  for (const z of [-2.6, 2.6]) {
    for (let i = 0; i < 12; i += 1) {
      const x = -58 + i * 2.6;
      add(outlined(new THREE.BoxGeometry(2.2, 1.2, 1.9), dark), x, 0.6, z);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.6), bath), x, 1.24, z);
      add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 0.25), shell), x, 2.3, z);
      for (const dx of [-0.5, 0.5]) add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 1.2), anodeMat), x + dx, 1.45, z);
    }
  }
  add(outlined(new THREE.BoxGeometry(32, 0.35, 0.5), dark), -43.7, 2.9, 0);

  const furnaces = FURNACE_Z.map((z) => add(outlined(new THREE.BoxGeometry(4, 2.4, 4.4), shell), -12, 1.2, z));
  add(outlined(new THREE.BoxGeometry(7, 0.35, 0.8), dark), -6.5, 0.6, 0);
  add(outlined(new THREE.BoxGeometry(5.6, 0.1, 4.8), dark), -1, 0.05, 0);
  add(outlined(new THREE.BoxGeometry(0.4, 3, 0.4), dark), -3.9, 1.5, 2.2);
  add(outlined(new THREE.BoxGeometry(5.6, 0.3, 0.4), dark), -1, 3, 2.2);
  add(outlined(new THREE.BoxGeometry(3, 1.6, 2.2), shell), 10, 0.8, 13.2);
  add(outlined(new THREE.BoxGeometry(12, 0.1, 5), new THREE.MeshStandardMaterial({ color: 0xebe8e6 })), 20.5, 0.05, 11.6);
  add(outlined(new THREE.BoxGeometry(3, 2.2, 1.2), shell), 10, 1.1, 2.4);
  add(outlined(new THREE.BoxGeometry(9.6, 2.6, 7.4), glass), 21, 1.3, 0);
  add(outlined(new THREE.BoxGeometry(20, 0.25, 1.6), dark), 36, 0.12, 0);
  add(outlined(new THREE.BoxGeometry(1.4, 4, 4.2), shell), 29.5, 2, 0);
  for (let i = 0; i < 3; i += 1) add(outlined(new THREE.BoxGeometry(1.1, 3.4, 3.6), shell), 38 + i * 2.3, 1.7, 0);
  for (let i = 0; i < 3; i += 1) add(outlined(new THREE.BoxGeometry(1, 3, 3), shell), 50 + i * 2.2, 1.5, -9);
  add(outlined(new THREE.BoxGeometry(6.8, 2.2, 3.2), glass), 64, 1.1, -9);
  add(outlined(new THREE.BoxGeometry(6.5, 2.4, 7.6), shell), 68.5, 1.2, 3.5);
  add(outlined(new THREE.BoxGeometry(19, 0.1, 7.4), new THREE.MeshStandardMaterial({ color: 0xebe8e6 })), 55.5, 0.05, 8.6);

  path([[-62, 6.2], [-18, 6.2]]);
  path([[-18, -11], [-18, 12]]);
  path([[-10, 0], [-3, 0]]);
  path([[3, 0], [47, 0], [47, -9], [68, -9], [68, 3.5], [58, 3.5], [58, 5.5]]);
  path([[47, 0], [65, 0], [65, 1.5]]);
  path([[3, 0], [3, 11], [26, 11]]);

  const tags: [string, number, number, number][] = [
    ["Alumina silo", -68, 9.6, -6],
    ["Dry scrubber", -62, 4.2, -9],
    ["Carbon anodes", -47, 2.4, -12.5],
    [`Potline · ${POTS} pots`, -44, 5.2, 0],
    ["Holding furnaces", -12, 4.2, -12.5],
    ["DC caster", -1, 4.4, 2.2],
    ["Billet saw", 10, 3, 13.2],
    ["Billet yard", 20.5, 2, 14.8],
    ["Scalper", 10, 3.6, 2.4],
    ["Preheat pit", 21, 4, 0],
    ["Hot mill", 35, 5.4, 0],
    ["Cold mill", 52.2, 4.4, -9],
    ["Finishing · slitting", 64, 3.6, -9],
    ["Dispatch dock", 68.5, 3.8, 3.5],
    ["Coil yard · shipped", 55.5, 2, 12.6],
  ];
  for (const [text, x, y, z] of tags) add(label(text), x, y, z);
  const metalTag = add(label(""), -44, 7, 0);

  const lightGeo = new THREE.SphereGeometry(0.35, 16, 12);
  const furnaceLights = FURNACE_Z.map((z) => add(new THREE.Mesh(lightGeo, idleLight), -12, 2.9, z));
  const lights: Partial<Record<AlStationId, THREE.Mesh>> = {
    caster: add(new THREE.Mesh(lightGeo, idleLight), -1, 3.6, 2.2),
    saw: add(new THREE.Mesh(lightGeo, idleLight), 10, 2.1, 13.2),
    scalper: add(new THREE.Mesh(lightGeo, idleLight), 10, 2.7, 2.4),
    preheat: add(new THREE.Mesh(lightGeo, idleLight), 21, 3.1, 3),
    hot: add(new THREE.Mesh(lightGeo, idleLight), 29.5, 4.5, 0),
    cold: add(new THREE.Mesh(lightGeo, idleLight), 52.2, 3.4, -9),
    finish: add(new THREE.Mesh(lightGeo, idleLight), 64, 2.7, -9),
    dispatch: add(new THREE.Mesh(lightGeo, idleLight), 68.5, 2.9, 3.5),
  };

  const bars = new THREE.Group();
  scene.add(bars);
  const barMeshes = {} as Record<keyof typeof barAt, { mesh: THREE.Mesh; tag: CSS2DObject }>;
  for (const [id, [x, z]] of Object.entries(barAt) as [keyof typeof barAt, [number, number]][]) {
    const mesh = outlined(new THREE.BoxGeometry(1.6, 1, 1.6), shell);
    mesh.position.set(x, 0, z);
    const tag = label("");
    bars.add(mesh, tag);
    barMeshes[id] = { mesh, tag };
  }

  const stopTag = add(label("Caster maintenance stop", "!border-[#d11a1a] !text-[#d11a1a]"), -1, 6, 2.2);

  const items = new THREE.Group();
  scene.add(items);
  const crucibleGeo = new THREE.CylinderGeometry(0.85, 0.7, 1.2, 24);
  const ingotGeo = new THREE.BoxGeometry(1, 0.75, 3);
  const billetGeo = new THREE.CylinderGeometry(0.45, 0.45, 3, 18);
  billetGeo.rotateX(Math.PI / 2);
  const coilGeo = new THREE.CylinderGeometry(0.72, 0.72, 1.1, 24);
  coilGeo.rotateX(Math.PI / 2);

  let crucibleMeshes: THREE.Mesh[] = [];
  let ingotMeshes: { ingot: THREE.Mesh; coil: THREE.Mesh }[] = [];
  let coilOrder: number[] = [];
  let billetOrder: number[] = [];

  function setPlan(plan: AlPlan) {
    items.clear();
    crucibleMeshes = plan.crucibles.map(() => {
      const mesh = new THREE.Mesh(crucibleGeo, molten);
      mesh.castShadow = true;
      items.add(mesh);
      return mesh;
    });
    ingotMeshes = plan.ingots.map((i) => {
      const ingot = new THREE.Mesh(i.route === "billet" ? billetGeo : ingotGeo, aluminium);
      const coil = new THREE.Mesh(coilGeo, routeMats.hot);
      ingot.castShadow = coil.castShadow = true;
      items.add(ingot, coil);
      return { ingot, coil };
    });
    const order = (route: (r: AlRoute) => boolean) =>
      plan.ingots
        .map((ing, i) => [ing.ops[ing.ops.length - 1].start, i, route(ing.route) ? 1 : 0])
        .filter(([, , keep]) => keep)
        .sort((a, b) => a[0] - b[0])
        .map(([, i]) => i);
    coilOrder = order((r) => r !== "billet");
    billetOrder = order((r) => r === "billet");

    metalTag.element.textContent = `${plan.scenario.current} kA · ${Math.round(plan.kpis.produced)} t/day`;
    for (const [id, bar] of Object.entries(barMeshes) as [keyof typeof barAt, { mesh: THREE.Mesh; tag: CSS2DObject }][]) {
      const u = alUtilization(plan, id);
      const h = Math.max(u * 9, 0.15);
      const isNeck = id === plan.kpis.bottleneck;
      bar.mesh.scale.y = h;
      bar.mesh.position.y = h / 2;
      bar.mesh.material = isNeck ? busyLight : shell;
      bar.tag.position.set(bar.mesh.position.x, h + 1, bar.mesh.position.z);
      bar.tag.element.textContent = `${Math.round(u * 100)}%${isNeck ? " · bottleneck" : ""}`;
      bar.tag.element.classList.toggle("!text-accent", isNeck);
    }
  }

  function update(t: number, mode: Mode, plan: AlPlan, { casterStop, furnaces: furnaceCount }: Extra) {
    const active = new Set<AlStationId>();
    const busyFurnaces = new Set<number>();
    const queues = new Map<AlStationId, { arrive: number; place: (v: THREE.Vector3) => void }[]>();
    const enqueue = (station: AlStationId, arrive: number, place: (v: THREE.Vector3) => void) => {
      const list = queues.get(station) ?? [];
      list.push({ arrive, place });
      queues.set(station, list);
    };

    plan.crucibles.forEach((c, i) => {
      const mesh = crucibleMeshes[i];
      mesh.visible = false;
      mesh.rotation.z = 0;
      const pos = (op: AlOp, p: number) => (op.station === "tap" ? tapPos(c.id, p) : pourPos(op.slot));
      const phase = phaseOf(
        c.ops,
        t,
        c.ops[0].arrive,
        false,
        pos,
        (op) => pos(op, 1),
      );
      if (phase.kind === "queue") {
        mesh.material = phase.station === "tap" ? emptyMat : molten;
        enqueue(phase.station, phase.arrive + i * 1e-6, (v) => {
          mesh.visible = true;
          mesh.position.copy(v);
        });
      } else if (phase.kind === "process") {
        mesh.visible = true;
        mesh.material = molten;
        mesh.position.copy(phase.station === "tap" ? tapPos(c.id, phase.p) : pourPos(phase.slot));
        if (phase.station === "furnace") mesh.rotation.z = -Math.sin(Math.PI * phase.p) * 0.9;
      } else if (phase.kind === "move") {
        mesh.visible = true;
        mesh.material = molten;
        mesh.position.lerpVectors(phase.from, phase.to, phase.p);
        mesh.position.y += Math.sin(Math.PI * phase.p) * 2;
      }
    });

    for (const d of plan.drops) {
      if (t >= d.ops[0].start && t < d.ops[0].end) busyFurnaces.add(d.ops[0].slot);
      if (t >= d.ops[1].start && t < d.ops[1].end) active.add("caster");
    }

    const rank = (order: number[]) => {
      const out = new Map<number, number>();
      let n = 0;
      for (const idx of order) {
        const ops = plan.ingots[idx].ops;
        if (ops[ops.length - 1].start <= t) out.set(idx, n++);
      }
      return out;
    };
    const coilRank = rank(coilOrder);
    const billetRank = rank(billetOrder);

    plan.ingots.forEach((ing, i) => {
      const { ingot, coil } = ingotMeshes[i];
      ingot.visible = coil.visible = false;
      ingot.scale.set(1, 1, 1);
      const hotOp = ing.ops.find((op) => op.station === "hot");
      const coldOp = ing.ops.find((op) => op.station === "cold");
      const asCoil = !!hotOp && t >= hotOp.end;
      coil.material = coldOp && t >= coldOp.end ? routeMats.cold : routeMats.hot;
      const yardPos = (op: AlOp) => (op.station === "billets" ? billetYardPos(billetRank.get(i) ?? 0) : coilYardPos(coilRank.get(i) ?? 0));
      const pos = (op: AlOp, p: number) => (op.station === "yard" || op.station === "billets" ? yardPos(op) : ingotPos(op.station, p, op.slot));
      const phase = phaseOf(ing.ops, t, ing.ops[0].start, false, pos, (op) => (op.station === "caster" ? casterExit : pos(op, 1)));
      const mesh = asCoil ? coil : ingot;

      if (phase.kind === "queue") {
        enqueue(phase.station, phase.arrive + i * 1e-6, (v) => {
          mesh.visible = true;
          mesh.position.copy(v);
        });
        ingot.material = ing.route === "billet" ? routeMats.billet : aluminium;
      } else if (phase.kind === "process") {
        mesh.visible = true;
        if (phase.station === "yard" || phase.station === "billets") {
          mesh.position.copy(yardPos(ing.ops[ing.ops.length - 1]));
          ingot.material = routeMats.billet;
          return;
        }
        mesh.position.copy(ingotPos(phase.station, phase.p, phase.slot));
        if (phase.station === "caster") {
          const cast = plan.drops[ing.drop].ops[1];
          ingot.scale.z = Math.max(clamp01((t - cast.start) / Math.max(cast.end - cast.start, 0.001)), 0.05);
          ingot.material = warmAl;
          return;
        }
        active.add(phase.station);
        ingot.material = phase.station === "preheat" || phase.station === "hot" ? warmAl : ing.route === "billet" ? routeMats.billet : aluminium;
        if (phase.station === "hot") ingot.scale.set(1 + phase.p * 5, 1 - phase.p * 0.6, 0.9);
      } else if (phase.kind === "move") {
        mesh.visible = true;
        mesh.position.lerpVectors(phase.from, phase.to, phase.p);
        mesh.position.y += Math.sin(Math.PI * phase.p) * 1.5;
      }
    });

    for (const [station, list] of queues) {
      list.sort((a, b) => a.arrive - b.arrive);
      list.forEach((entry, idx) => {
        if (station === "tap") {
          if (idx < 12) entry.place(tapQueuePos(idx));
        } else if (station === "furnace") entry.place(pourQueuePos(idx));
        else entry.place(ingotQueuePos(station, idx));
      });
    }

    const inStop = casterStop && t >= AL_CASTER_STOP[0] && t < AL_CASTER_STOP[1];
    stopTag.visible = inStop;
    furnaces.forEach((mesh, i) => {
      mesh.visible = furnaceLights[i].visible = i < furnaceCount;
      furnaceLights[i].material = busyFurnaces.has(i) ? busyLight : idleLight;
    });
    for (const [id, mesh] of Object.entries(lights) as [AlStationId, THREE.Mesh][]) {
      mesh.material = id === "caster" && inStop ? stopLight : active.has(id) ? busyLight : idleLight;
    }
    bars.visible = mode === "planning";
    for (const bar of Object.values(barMeshes)) bar.tag.visible = mode === "planning";
  }

  return { setPlan, update, focus: stage.focus, dispose: stage.dispose };
}

function aluminumGantt(plan: AlPlan): GanttRow[] {
  const { scenario: s } = plan;
  const dropColor = (d: number) => routeColor[plan.drops[d].route];
  const ingotRow = (station: AlStationId, name: string): GanttRow => ({
    name,
    bars: plan.ingots.flatMap((ing) => ing.ops.filter((op) => op.station === station).map((op) => ({ key: `i${ing.id}`, start: op.start, end: op.end, color: routeColor[ing.route] }))),
  });
  return [
    { name: "Tapping crews", lanes: s.crews, bars: plan.crucibles.map((c) => ({ key: `c${c.id}`, start: c.ops[0].start, end: c.ops[0].end, color: dropColor(c.drop), lane: c.ops[0].slot })) },
    ...Array.from({ length: s.furnaces }, (_, f) => ({
      name: `Holding furnace ${f + 1}`,
      bars: plan.drops.filter((d) => d.ops[0].slot === f).map((d) => ({ key: `d${d.id}`, start: d.ops[0].start, end: d.ops[0].end, color: dropColor(d.id), tag: `D${d.id + 1}` })),
    })),
    { name: "DC caster", blocked: s.casterStop ? AL_CASTER_STOP : undefined, bars: plan.drops.map((d) => ({ key: `d${d.id}`, start: d.ops[1].start, end: d.ops[1].end, color: dropColor(d.id), tag: `D${d.id + 1}` })) },
    ingotRow("saw", "Billet saw"),
    ingotRow("scalper", "Scalper"),
    ingotRow("preheat", "Preheat pit"),
    ingotRow("hot", "Hot mill"),
    ingotRow("cold", "Cold mill"),
    ingotRow("finish", "Finishing & slitting"),
    ingotRow("dispatch", "Shipping & dispatch"),
  ];
}

export function AluminumTwin() {
  const [scenario, setScenario] = useState<AlScenario>(defaultAlScenario);
  const plan = useMemo(() => buildAlPlan(scenario), [scenario]);
  const extra = useMemo(() => ({ casterStop: scenario.casterStop, furnaces: scenario.furnaces }), [scenario.casterStop, scenario.furnaces]);
  const rows = useMemo(() => aluminumGantt(plan), [plan]);
  const set = <K extends keyof AlScenario>(key: K, value: AlScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const bottleneck = alStations.find((st) => st.id === plan.kpis.bottleneck)!;
  const rate = metalPerMinute(scenario.current);

  return (
    <TwinFrame
      create={createAluminumScene}
      plan={plan}
      extra={extra}
      steps={alSteps}
      speedSet="aluminum"
      legend={
        <>
          <Swatch color="#FF5C00">molten bath · unit running</Swatch>
          <Swatch color="#e9e4de">full crucible</Swatch>
          <Swatch color="#8a7f78">empty crucible waiting</Swatch>
          {(Object.keys(routeColor) as AlRoute[]).map((r) => (
            <Swatch key={r} color={routeColor[r]}>
              {routeLabel[r]}
            </Swatch>
          ))}
        </>
      }
    >
      {({ mode, time, seek }) =>
        mode === "live" ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <Stat value={`${Math.round(rate * time).toLocaleString()} t`} label="metal made in pots" />
            <Stat value={`${(plan.crucibles.filter((c) => c.ops[0].end <= time).length * CRUCIBLE_TONNES).toLocaleString()} t`} label="metal tapped" />
            <Stat value={`${(plan.drops.filter((d) => d.ops[1].end <= time).length * DROP_TONNES).toLocaleString()} t`} label="metal cast" />
            <Stat
              value={`${plan.ingots.filter((i) => (i.ops.find((op) => op.station === "hot")?.end ?? Infinity) <= time).length} / ${plan.ingots.filter((i) => (i.ops.find((op) => op.station === "cold")?.end ?? Infinity) <= time).length}`}
              label="hot / cold rolled"
            />
            <Stat value={`${plan.ingots.filter((i) => (i.ops.find((op) => op.station === "finish")?.end ?? Infinity) <= time).length}`} label="coils finished & slit" />
            <Stat value={`${(plan.ingots.filter((i) => i.ops[i.ops.length - 1].start <= time).length * INGOT_TONNES).toLocaleString()} t`} label="dispatched output" />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="grid content-start gap-4 border border-line bg-surface p-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Scenario levers</p>
              <Lever label="Potline current" value={scenario.current} min={380} max={460} step={5} unit=" kA" onChange={(v) => set("current", v)} />
              <Lever label="Tapping crews" value={scenario.crews} min={1} max={3} unit="" onChange={(v) => set("crews", v)} />
              <Lever label="Holding furnaces" value={scenario.furnaces} min={2} max={4} unit="" onChange={(v) => set("furnaces", v)} />
              <Lever label="DC cast time per drop" value={scenario.castMinutes} min={55} max={100} step={5} unit=" min" onChange={(v) => set("castMinutes", v)} />
              <Lever label="Extrusion billet share" value={scenario.billetShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("billetShare", v)} />
              <Lever label="Cold-rolled share of sheet" value={scenario.coldShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("coldShare", v)} />
              <Toggle checked={scenario.casterStop} onChange={(v) => set("casterStop", v)}>
                DC caster maintenance 12:00–14:00
              </Toggle>
              <button type="button" onClick={() => setScenario(defaultAlScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
                Reset scenario
              </button>
            </div>
            <div className="grid content-start gap-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <Stat value={`${Math.round(plan.kpis.produced).toLocaleString()} t`} label={`made in pots · ${plan.kpis.tapped.toLocaleString()} t tapped`} />
                <Stat value={`${plan.kpis.cast.toLocaleString()} t`} label="cast in 24 h" />
                <Stat value={`${plan.kpis.backlog.toLocaleString()} t`} label="metal left in pots" accent={plan.kpis.backlog > 0} />
                <Stat value={`${plan.kpis.hot} / ${plan.kpis.cold}`} label={`hot / cold coils · ${plan.kpis.finishedCold} slit`} />
                <Stat value={`${plan.kpis.dispatchedTonnes.toLocaleString()} t`} label={`dispatched · ${plan.kpis.billetTonnes.toLocaleString()} t billets`} />
                <Stat value={bottleneck.name} label={`bottleneck · ${Math.round(alUtilization(plan, bottleneck.id) * 100)}% loaded`} accent />
              </div>
              <Gantt rows={rows} t={time} onSeek={seek} label="24-hour smelter-to-output plan" />
              <p className="text-sm leading-relaxed text-faint">
                Potline current sets how much metal the pots make (Faraday’s law). Tapping crews have to keep up or metal stays in the pots; holding furnaces and the DC caster set the casthouse rhythm; the product mix decides how much goes to billets versus rolling. Each bar is a crucible, a furnace drop, or an ingot, colored by product route. Click the chart to jump the twin to that moment.
              </p>
            </div>
          </div>
        )
      }
    </TwinFrame>
  );
}
