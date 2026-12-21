"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import type { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import {
  COATER_STOP,
  HORIZON,
  PACK_TONNES,
  buildGlassPlan,
  defaultGlassScenario,
  glassStations,
  glassUtilization,
  type GlassOp,
  type GlassPlan,
  type GlassRoute,
  type GlassScenario,
  type GlassStationId,
} from "@/lib/glass-twin-sim";
import {
  ACCENT,
  Gantt,
  Lever,
  Stat,
  Swatch,
  Toggle,
  TwinFrame,
  buttonBase,
  createStage,
  label,
  lerp,
  outlined,
  phaseOf,
  type GanttRow,
  type Mode,
  type ProcessStep,
  type TwinScene,
} from "@/components/twin-kit";

const routeColor: Record<GlassRoute, string> = { clear: "#6b7c85", coated: "#5aa3c7", laminated: "#3d3a38" };
const routeLabel: Record<GlassRoute, string> = { clear: "Clear jumbo", coated: "Low-E coated", laminated: "Laminated" };

const glassSteps: ProcessStep[] = [
  {
    id: "batch",
    title: "Batch house and cullet",
    at: [-56, 0],
    radius: 8,
    summary: "Silica sand, soda ash, limestone, dolomite, and crushed recycled glass (cullet) are weighed to tight tolerances and mixed into a uniform batch. Higher cullet lowers the melting energy and CO₂ per tonne, because cullet melts at a lower temperature than raw sand.",
    inputs: "Silica sand (~70%), soda ash, limestone, dolomite, internal and external cullet",
    outputs: "Blended batch fed continuously into the furnace doghouse",
    watch: ["Weighing accuracy and moisture in sand", "Cullet ratio and colour purity (iron contamination tints clear glass)", "Silo levels and mixer homogeneity"],
    systems: "Batch house PLC and recipe controller, LIMS for raw material assays, ERP purchasing",
    data: "Batch recipes, scale weights per charge, cullet ratio, raw material lots",
  },
  {
    id: "furnace",
    title: "Melting furnace",
    at: [-36, 0],
    radius: 10,
    summary: "A refractory tank holding 1,500–2,000 tonnes of molten glass at ~1,550 °C. Gas or oil burners fire across the bath through regenerative brick chambers that reverse every 20–30 minutes to recover heat. Once lit, a float furnace runs nonstop for 15–20 years until the refractories wear out.",
    inputs: "Batch and cullet, natural gas or fuel oil, oxygen/air, electric boost",
    outputs: "Refined, bubble-free molten glass at ~1,100 °C",
    watch: ["Crown and bottom temperatures, glass level to ±0.1 mm", "Pull rate (500–900 t/day) and residence lag (24–48 hours)", "Refractory wear, NOx emissions, and specific energy (GJ/t)"],
    systems: "Furnace DCS (Honeywell / ABB / Siemens), L2 APC thermal model, historian, emissions monitoring",
    data: "Temperature profiles, fuel and electric boost, glass level, reversal cycles, pull rate",
  },
  {
    id: "tinbath",
    title: "Tin bath",
    at: [-16, 0],
    radius: 9,
    summary: "Molten glass pours onto a bath of molten tin under a nitrogen-hydrogen atmosphere so the tin doesn’t oxidize. Gravity and surface tension flatten the glass to a mirror finish on both sides. Top rollers stretch or hold the ribbon to set the thickness from 2 mm to 19 mm as it cools from 1,100 °C to 600 °C.",
    inputs: "Molten glass, nitrogen/hydrogen protective gas, top-roller drive",
    outputs: "Continuous flat glass ribbon, ~3.21 m net width, at target thickness",
    watch: ["Ribbon thickness profile across the width", "Bath temperature zones and atmosphere dew point", "Top-roller speeds and ribbon edge stability"],
    systems: "Tin bath DCS and temperature control, top-roller PLC, online thickness gauge",
    data: "Thickness profile, zone temperatures, ribbon speed, atmosphere readings",
  },
  {
    id: "lehr",
    title: "Annealing lehr",
    at: [5, 0],
    radius: 9,
    summary: "The solid ribbon enters a 100+ metre enclosed tunnel and cools from ~600 °C to ~60 °C along a tightly controlled curve. Cooling too fast locks in internal stress that makes the glass shatter when scored on the cutting table.",
    inputs: "Hot glass ribbon at ~600 °C",
    outputs: "Stress-free annealed ribbon ready for inspection and cutting",
    watch: ["Zone-by-zone cooling curve across the ribbon width", "Residual stress (measured optically at the lehr exit)", "Roller speed synchronized with the tin bath"],
    systems: "Lehr PLC/DCS, online stress scanner, historian",
    data: "Cooling curve by zone, exit stress readings, ribbon tracking",
  },
  {
    id: "cutter",
    title: "Optical inspection and cold-end cutting",
    at: [24, 0],
    radius: 8,
    summary: "High-speed line-scan cameras spot bubbles, stones, and tin drops in milliseconds. The cutting optimizer places customer orders around defects in real time, then CNC bridges score and snap the moving ribbon into jumbo plates (6.0 × 3.21 m). Off-spec sections are dropped into the cullet crusher.",
    inputs: "Annealed ribbon, customer order book",
    outputs: "Jumbo glass packs (~20 t each) and crushed cullet returned to the batch house",
    watch: ["Cold-end yield (typically 80–90%)", "Defect rate and type (fed back to the hot end to trace furnace or tin-bath causes)", "Cut-plan utilization against customer orders"],
    systems: "Optical inspection (ISRA / Grenzebach), cutting optimizer (L3), cutting bridge PLC, cold-end MES",
    data: "Defect maps by ribbon metre, plate and pack IDs, yield per shift, order allocation",
  },
  {
    id: "coater",
    title: "Magnetron coater (Low-E)",
    at: [39, -10],
    radius: 8,
    summary: "Jumbo plates pass through a vacuum chamber where magnetic fields sputter nanometre-thin layers of silver and metal oxides onto the glass. These Low-E and solar-control coatings cut building heat loss while keeping the glass transparent. Targets wear out and need scheduled chamber stops.",
    inputs: "Clear jumbo packs, sputtering targets (Ag, Zn, Sn, Ti), argon/oxygen, vacuum power",
    outputs: "Coated architectural jumbo packs",
    watch: ["Optical transmission, emissivity, and colour uniformity", "Chamber vacuum stability and target life", "Line speed and changeover downtime"],
    systems: "Coater PLC/SCADA, inline spectrophotometer, MES pack tracking",
    data: "Coating recipe, colour/emissivity measurements per plate, target wear, pack IDs",
  },
  {
    id: "laminator",
    title: "Laminating and autoclave",
    at: [39, 10],
    radius: 8,
    summary: "Two or more glass sheets are washed, assembled in a cleanroom with a PVB or ionoplast interlayer, pre-nipped, and bonded in a pressurized autoclave at ~140 °C and 12 bar. If broken, the fragments stick to the interlayer for architectural safety and acoustic glazing.",
    inputs: "Clear or coated jumbo packs, PVB interlayer, autoclave heat and pressure",
    outputs: "Laminated safety glass packs",
    watch: ["Cleanroom humidity (controls PVB adhesion)", "Autoclave pressure and temperature cycle", "Edge delamination and bubble defects"],
    systems: "Laminating line PLC, autoclave L2 recipe controller, MES and quality lab",
    data: "Autoclave cycle logs, adhesion (pummel) tests, laminated pack genealogy",
  },
  {
    id: "yard",
    title: "Stillage yard and shipping",
    at: [55, 0],
    radius: 8,
    summary: "Finished jumbo packs are loaded onto A-frame steel stillages, tracked by overhead crane and barcode, and shipped on specialized inloader trucks to fabricators who cut, temper, and assemble insulating glass units.",
    inputs: "Clear, Low-E coated, and laminated jumbo packs",
    outputs: "Inloader shipments, invoices, quality and performance declarations",
    watch: ["Stillage dwell time and breakage rate", "On-time delivery and truck loading sequence", "Stillage return pool"],
    systems: "Warehouse/crane management, ERP delivery and invoicing, quality certificates",
    data: "Pack-to-stillage location, shipment records, breakage logs",
  },
];

function packPos(station: GlassStationId, p: number): THREE.Vector3 {
  if (station === "lehr") return new THREE.Vector3(lerp(-3, 13, p), 0.7, 0);
  if (station === "cutter") return new THREE.Vector3(lerp(18, 29, p), 0.7, 0);
  if (station === "coater") return new THREE.Vector3(lerp(33, 45, p), 0.9, -10);
  return new THREE.Vector3(lerp(33, 45, p), 0.9, 10);
}

function packQueuePos(station: GlassStationId, i: number): THREE.Vector3 {
  if (station === "cutter") return new THREE.Vector3(16.2 - i * 1.1, 0.7, 0);
  if (station === "coater") return new THREE.Vector3(31 - (i % 4) * 1.6, 0.9, -6.5 - Math.floor(i / 4) * 1.6);
  return new THREE.Vector3(31 - (i % 4) * 1.6, 0.9, 6.5 + Math.floor(i / 4) * 1.6);
}

function yardPos(i: number): THREE.Vector3 {
  const k = i % 36;
  const layer = Math.floor(i / 36);
  return new THREE.Vector3(49.5 + (k % 6) * 2, 0.8 + layer * 1.6, -5 + Math.floor(k / 6) * 2);
}

type Extra = { coaterStop: boolean };

const barAt: Record<Exclude<GlassStationId, "yard">, [number, number]> = {
  furnace: [-36, -8],
  lehr: [5, -6],
  cutter: [24, -6],
  coater: [39, -16],
  laminator: [39, 16],
};

function createGlassScene(host: HTMLDivElement): TwinScene<GlassPlan, Extra> {
  const stage = createStage(host, { target: [0, 0], plantWidth: 132, ground: [164, 60] });
  const { scene, add, path } = stage;

  const shell = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5c5855, roughness: 0.7 });
  const glassWall = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, roughness: 0.35 });
  const molten = new THREE.MeshStandardMaterial({ color: 0xff7a2e, emissive: ACCENT, emissiveIntensity: 0.65 });
  const tinMat = new THREE.MeshStandardMaterial({ color: 0xd9dee3, metalness: 0.85, roughness: 0.2 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x9fd3e8, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.2 });
  const routeMats: Record<GlassRoute, THREE.MeshStandardMaterial> = {
    clear: new THREE.MeshStandardMaterial({ color: routeColor.clear, transparent: true, opacity: 0.75, roughness: 0.2 }),
    coated: new THREE.MeshStandardMaterial({ color: routeColor.coated, metalness: 0.5, roughness: 0.25 }),
    laminated: new THREE.MeshStandardMaterial({ color: routeColor.laminated, metalness: 0.3, roughness: 0.45 }),
  };
  const idleLight = new THREE.MeshStandardMaterial({ color: 0xd6d3d2 });
  const busyLight = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.9 });
  const stopLight = new THREE.MeshStandardMaterial({ color: 0xd11a1a, emissive: 0xd11a1a, emissiveIntensity: 0.9 });

  // Batch house silos
  for (let i = 0; i < 3; i += 1) {
    add(outlined(new THREE.CylinderGeometry(1.4, 1.4, 6, 20), shell), -58 + i * 3.2, 3, -3.5);
    add(outlined(new THREE.ConeGeometry(1.4, 1.1, 20), shell), -58 + i * 3.2, 6.55, -3.5);
  }
  add(outlined(new THREE.BoxGeometry(6, 2.2, 3.2), shell), -54, 1.1, 2.5);
  add(outlined(new THREE.BoxGeometry(10, 0.4, 1.2), dark), -47, 1.5, 0);

  // Melting furnace + regenerators
  add(outlined(new THREE.BoxGeometry(14, 3.8, 7.6), glassWall), -36, 1.9, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(13, 1.2, 6.8), molten), -36, 0.7, 0);
  for (const z of [-5.2, 5.2]) add(outlined(new THREE.BoxGeometry(10, 2.8, 2), shell), -36, 1.4, z);

  // Tin bath
  add(outlined(new THREE.BoxGeometry(18, 2.2, 5.2), glassWall), -16, 1.1, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.5, 4.4), tinMat), -16, 0.3, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.14, 3.2), ribbonMat), -16, 0.62, 0);

  // Annealing lehr
  add(outlined(new THREE.BoxGeometry(18, 2, 4.6), glassWall), 5, 1, 0);
  add(outlined(new THREE.BoxGeometry(18, 0.3, 3.4), dark), 5, 0.2, 0);

  // Optical inspection + cutting bridge
  add(outlined(new THREE.BoxGeometry(12, 0.3, 3.6), dark), 24, 0.2, 0);
  add(outlined(new THREE.BoxGeometry(1.2, 3.2, 4.4), shell), 20.5, 1.6, 0);
  add(outlined(new THREE.BoxGeometry(1.4, 2.6, 4.4), shell), 25.5, 1.3, 0);

  // Magnetron coater (north)
  add(outlined(new THREE.BoxGeometry(14, 2.4, 4.2), shell), 39, 1.2, -10);

  // Laminating autoclave (south)
  const autoclave = outlined(new THREE.CylinderGeometry(1.6, 1.6, 12, 24), shell);
  autoclave.rotation.z = Math.PI / 2;
  add(autoclave, 39, 1.6, 10);

  // Stillage yard
  add(outlined(new THREE.BoxGeometry(15, 0.1, 14), new THREE.MeshStandardMaterial({ color: 0xebe8e6 })), 55, 0.05, 0);

  path([[-52, 0], [47, 0]]);
  path([[30, 0], [30, -10], [47, -10], [47, 0]]);
  path([[30, 0], [30, 10], [47, 10], [47, 0]]);

  const tags: [string, number, number, number][] = [
    ["Batch house · cullet", -55, 8.2, -3.5],
    ["Melting furnace · 1,550 °C", -36, 5.2, 0],
    ["Tin bath", -16, 3.8, 0],
    ["Annealing lehr", 5, 3.4, 0],
    ["Inspection & cutting", 24, 4.4, 0],
    ["Magnetron coater", 39, 3.8, -10],
    ["Laminating autoclave", 39, 4.2, 10],
    ["Stillage yard · shipping", 55, 2.2, 0],
  ];
  for (const [text, x, y, z] of tags) add(label(text), x, y, z);
  const pullTag = add(label(""), -36, 7.2, 0);

  const lightGeo = new THREE.SphereGeometry(0.35, 16, 12);
  const lights: Partial<Record<GlassStationId, THREE.Mesh>> = {
    furnace: add(new THREE.Mesh(lightGeo, busyLight), -36, 4.3, 0),
    lehr: add(new THREE.Mesh(lightGeo, idleLight), 5, 2.6, 0),
    cutter: add(new THREE.Mesh(lightGeo, idleLight), 24, 3.5, 0),
    coater: add(new THREE.Mesh(lightGeo, idleLight), 39, 3, -10),
    laminator: add(new THREE.Mesh(lightGeo, idleLight), 39, 3.6, 10),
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

  const stopTag = add(label("Coater maintenance stop", "!border-[#d11a1a] !text-[#d11a1a]"), 39, 5.4, -10);

  const items = new THREE.Group();
  scene.add(items);
  const sheetGeo = new THREE.BoxGeometry(1.6, 0.16, 2.8);
  const packGeo = new THREE.BoxGeometry(1.2, 1.4, 1.6);

  let packMeshes: { sheet: THREE.Mesh; pack: THREE.Mesh }[] = [];
  let yardOrder: number[] = [];

  function setPlan(plan: GlassPlan) {
    items.clear();
    packMeshes = plan.packs.map((p) => {
      const sheet = new THREE.Mesh(sheetGeo, ribbonMat);
      const pack = new THREE.Mesh(packGeo, routeMats[p.route]);
      sheet.castShadow = pack.castShadow = true;
      items.add(sheet, pack);
      return { sheet, pack };
    });
    yardOrder = plan.packs
      .map((p, i) => [p.ops[p.ops.length - 1].start, i])
      .sort((a, b) => a[0] - b[0])
      .map(([, i]) => i);

    pullTag.element.textContent = `${plan.scenario.pullRate} t/day · ${plan.scenario.thickness} mm · ${plan.kpis.ribbonSpeed.toFixed(1)} m/min`;
    for (const [id, bar] of Object.entries(barMeshes) as [keyof typeof barAt, { mesh: THREE.Mesh; tag: CSS2DObject }][]) {
      const u = glassUtilization(plan, id);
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

  function update(t: number, mode: Mode, plan: GlassPlan, { coaterStop }: Extra) {
    const active = new Set<GlassStationId>(["furnace"]);
    const queues = new Map<GlassStationId, { arrive: number; place: (v: THREE.Vector3) => void }[]>();
    const enqueue = (station: GlassStationId, arrive: number, place: (v: THREE.Vector3) => void) => {
      const list = queues.get(station) ?? [];
      list.push({ arrive, place });
      queues.set(station, list);
    };

    const yardRank = new Map<number, number>();
    let ranked = 0;
    for (const idx of yardOrder) {
      const p = plan.packs[idx];
      if (p.ops[p.ops.length - 1].start <= t) yardRank.set(idx, ranked++);
    }

    plan.packs.forEach((p, i) => {
      const { sheet, pack } = packMeshes[i];
      sheet.visible = pack.visible = false;
      const cutOp = p.ops[1];
      const asPack = t >= cutOp.end;
      const mesh = asPack ? pack : sheet;
      const pos = (op: GlassOp, prog: number) => (op.station === "yard" ? yardPos(yardRank.get(i) ?? 0) : packPos(op.station, prog));
      const phase = phaseOf(p.ops, t, p.ops[0].start, false, pos, (op) => pos(op, 1));

      if (phase.kind === "queue") {
        enqueue(phase.station, phase.arrive + i * 1e-6, (v) => {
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
        mesh.position.copy(packPos(phase.station, phase.p));
      } else if (phase.kind === "move") {
        mesh.visible = true;
        mesh.position.lerpVectors(phase.from, phase.to, phase.p);
        if (asPack) mesh.position.y += Math.sin(Math.PI * phase.p) * 1.8;
      }
    });

    for (const [station, list] of queues) {
      list.sort((a, b) => a.arrive - b.arrive);
      list.forEach((entry, idx) => entry.place(packQueuePos(station, idx)));
    }

    const inStop = coaterStop && t >= COATER_STOP[0] && t < COATER_STOP[1];
    stopTag.visible = inStop;
    for (const [id, mesh] of Object.entries(lights) as [GlassStationId, THREE.Mesh][]) {
      mesh.material = id === "coater" && inStop ? stopLight : active.has(id) ? busyLight : idleLight;
    }
    bars.visible = mode === "planning";
    for (const bar of Object.values(barMeshes)) bar.tag.visible = mode === "planning";
  }

  return { setPlan, update, focus: stage.focus, dispose: stage.dispose };
}

function glassGantt(plan: GlassPlan): GanttRow[] {
  const row = (station: GlassStationId, name: string, blocked?: [number, number]): GanttRow => ({
    name,
    blocked,
    bars: plan.packs.flatMap((p) =>
      p.ops
        .filter((op) => op.station === station)
        .map((op) => ({ key: `p${p.id}`, start: op.start, end: op.end, color: routeColor[p.route], tag: `P${p.id + 1}` })),
    ),
  });
  return [
    { name: "Melting furnace", bars: [{ key: "furnace", start: 0, end: HORIZON, color: "#FF5C00", tag: `${plan.scenario.pullRate} t/day` }] },
    row("lehr", "Annealing lehr"),
    row("cutter", "Cold-end cutting"),
    row("coater", "Magnetron coater", plan.scenario.coaterStop ? COATER_STOP : undefined),
    row("laminator", "Laminating autoclave"),
  ];
}

export function GlassTwin() {
  const [scenario, setScenario] = useState<GlassScenario>(defaultGlassScenario);
  const plan = useMemo(() => buildGlassPlan(scenario), [scenario]);
  const extra = useMemo(() => ({ coaterStop: scenario.coaterStop }), [scenario.coaterStop]);
  const rows = useMemo(() => glassGantt(plan), [plan]);
  const set = <K extends keyof GlassScenario>(key: K, value: GlassScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const bottleneck = glassStations.find((st) => st.id === plan.kpis.bottleneck)!;

  return (
    <TwinFrame
      create={createGlassScene}
      plan={plan}
      extra={extra}
      steps={glassSteps}
      legend={
        <>
          <Swatch color="#FF5C00">molten furnace · unit running</Swatch>
          <Swatch color="#9fd3e8" round={false}>
            float ribbon
          </Swatch>
          {(Object.keys(routeColor) as GlassRoute[]).map((r) => (
            <Swatch key={r} color={routeColor[r]}>
              {routeLabel[r]} pack
            </Swatch>
          ))}
        </>
      }
    >
      {({ mode, time, seek }) =>
        mode === "live" ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat value={`${Math.round((scenario.pullRate * time) / HORIZON).toLocaleString()} t`} label="glass pulled" />
            <Stat value={`${(plan.packs.filter((p) => p.ops[1].end <= time).length * PACK_TONNES).toLocaleString()} t`} label="good glass cut" />
            <Stat value={`${plan.packs.filter((p) => p.ops[p.ops.length - 1].start <= time).length}`} label="packs to yard" />
            <Stat value={`${Math.round((plan.kpis.culletTonnes * time) / HORIZON).toLocaleString()} t`} label="cullet returned" />
            <Stat value={`${plan.kpis.ribbonSpeed.toFixed(1)} m/min`} label={`ribbon speed · ${scenario.thickness} mm`} />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="grid content-start gap-4 border border-line bg-surface p-4">
              <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Scenario levers</p>
              <Lever label="Furnace pull rate" value={scenario.pullRate} min={500} max={900} step={25} unit=" t/d" onChange={(v) => set("pullRate", v)} />
              <Lever label="Ribbon thickness" value={scenario.thickness} min={3} max={10} unit=" mm" onChange={(v) => set("thickness", v)} />
              <Lever label="Cullet in batch" value={scenario.culletShare} min={15} max={45} step={5} unit="%" onChange={(v) => set("culletShare", v)} />
              <Lever label="Cold-end yield" value={scenario.yieldPct} min={75} max={92} unit="%" onChange={(v) => set("yieldPct", v)} />
              <Lever label="Low-E coated share" value={scenario.coatedShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("coatedShare", v)} />
              <Lever label="Laminated share of rest" value={scenario.laminatedShare} min={0} max={100} step={5} unit="%" onChange={(v) => set("laminatedShare", v)} />
              <Toggle checked={scenario.coaterStop} onChange={(v) => set("coaterStop", v)}>
                Coater maintenance 12:00–14:00
              </Toggle>
              <button type="button" onClick={() => setScenario(defaultGlassScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
                Reset scenario
              </button>
            </div>
            <div className="grid content-start gap-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <Stat value={`${plan.kpis.packedTonnes.toLocaleString()} t`} label={`good glass · ${plan.kpis.culletTonnes} t cullet`} />
                <Stat value={`${plan.kpis.energyGjPerT.toFixed(2)} GJ/t`} label={`melt energy · ${scenario.culletShare}% cullet`} />
                <Stat value={`${plan.kpis.ribbonSpeed.toFixed(1)} m/min`} label={`ribbon speed · ${scenario.thickness} mm`} />
                <Stat value={`${plan.kpis.shipped}`} label={`packs shipped · ${(plan.kpis.shipped * PACK_TONNES).toLocaleString()} t`} />
                <Stat value={`${plan.kpis.clear} / ${plan.kpis.coated} / ${plan.kpis.laminated}`} label="clear / coated / lam packs" />
                <Stat value={bottleneck.name} label={`bottleneck · ${Math.round(glassUtilization(plan, bottleneck.id) * 100)}% loaded`} accent />
              </div>
              <Gantt rows={rows} t={time} onSeek={seek} label="24-hour float-glass production plan" />
              <p className="text-sm leading-relaxed text-faint">
                The hot end runs continuously at the pull rate you set; thickness sets the ribbon speed. Cold-end yield splits the ribbon into good jumbo packs and cullet returned to the batch house. Move any lever to replan the day, or click the chart to jump the twin to that moment.
              </p>
            </div>
          </div>
        )
      }
    </TwinFrame>
  );
}
