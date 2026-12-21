"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import {
  CASTER_STOP,
  HEAT_TONNES,
  HORIZON,
  SLAB_TONNES,
  SLABS_PER_HEAT,
  buildPlan,
  defaultScenario,
  stations,
  utilizationOf,
  type Op,
  type Plan,
  type Route,
  type Scenario,
  type StationId,
} from "@/lib/steel-twin-sim";

type Mode = "live" | "planning";

const INK = 0x101010;
const ACCENT = 0xff5c00;
const BG = 0xf9f9f9;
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

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

function clock(t: number) {
  const m = Math.floor(t + 6 * 60) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
}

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

type Phase =
  | { kind: "hidden" }
  | { kind: "queue"; station: StationId; arrive: number }
  | { kind: "process"; station: StationId; p: number; slot: number }
  | { kind: "move"; from: THREE.Vector3; to: THREE.Vector3; p: number };

function label(text: string, className = "") {
  const div = document.createElement("div");
  div.className = `pointer-events-none whitespace-nowrap border border-line bg-white/90 px-1.5 py-0.5 font-mono text-[10px] tracking-[-0.015rem] text-foreground uppercase ${className}`;
  div.textContent = text;
  return new CSS2DObject(div);
}

function outlined(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 })));
  return mesh;
}

type SceneApi = {
  setPlan: (plan: Plan) => void;
  update: (t: number, mode: Mode, plan: Plan, casterStop: boolean) => void;
  dispose: () => void;
};

function createScene(host: HTMLDivElement): SceneApi {
  const width = host.clientWidth;
  const height = host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.setSize(width, height);
  labels.domElement.style.position = "absolute";
  labels.domElement.style.inset = "0";
  labels.domElement.style.pointerEvents = "none";
  host.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 500);
  const target = new THREE.Vector3(4, 0, 0);
  const view = new THREE.Vector3(-10, 58, 72);
  const plantWidth = 118;
  const fit = (aspect: number) => {
    const halfFov = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect);
    const needed = plantWidth / 2 / Math.tan(halfFov);
    camera.position.copy(target).addScaledVector(view.clone().normalize(), Math.max(view.length(), needed));
  };
  fit(width / height);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.minDistance = 20;
  controls.maxDistance = 300;
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4d2, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-30, 60, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 40, bottom: -40, near: 1, far: 200 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), new THREE.MeshStandardMaterial({ color: 0xf1efee }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(160, 80, 0xe2dfdd, 0xe9e6e5);
  grid.position.y = 0.01;
  scene.add(grid);

  const shell = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5c5855, roughness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.4 });
  const hot = new THREE.MeshStandardMaterial({ color: 0xff7a2e, emissive: ACCENT, emissiveIntensity: 0.55 });
  const warm = new THREE.MeshStandardMaterial({ color: 0xb46a45, emissive: 0x7a2a00, emissiveIntensity: 0.25 });
  const scrapMat = new THREE.MeshStandardMaterial({ color: 0x8a7f78, roughness: 1 });
  const coilMats: Record<Route | "black", THREE.MeshStandardMaterial> = {
    black: new THREE.MeshStandardMaterial({ color: routeColor.hot, metalness: 0.4, roughness: 0.6 }),
    hot: new THREE.MeshStandardMaterial({ color: routeColor.hot, metalness: 0.4, roughness: 0.6 }),
    cold: new THREE.MeshStandardMaterial({ color: routeColor.cold, metalness: 0.7, roughness: 0.3 }),
    galv: new THREE.MeshStandardMaterial({ color: routeColor.galv, metalness: 0.6, roughness: 0.35 }),
  };
  const idleLight = new THREE.MeshStandardMaterial({ color: 0xd6d3d2 });
  const busyLight = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.9 });
  const stopLight = new THREE.MeshStandardMaterial({ color: 0xd11a1a, emissive: 0xd11a1a, emissiveIntensity: 0.9 });

  const add = (mesh: THREE.Object3D, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };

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

  const flow = new THREE.LineDashedMaterial({ color: ACCENT, dashSize: 0.8, gapSize: 0.6 });
  const path = (points: [number, number][]) => {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(([x, z]) => new THREE.Vector3(x, 0.04, z))), flow);
    line.computeLineDistances();
    scene.add(line);
  };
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
    const tag = label(text);
    tag.position.set(id === "scrap" ? -54 : x, y, z);
    scene.add(tag);
  }

  const lights: Partial<Record<StationId, THREE.Mesh>> = {};
  const lightY: Partial<Record<StationId, number>> = { eaf: 6.7, lf: 4, caster: 6.4, reheat: 3.4, hsm: 4, cold: 3.4, galv: 7.4 };
  for (const [id, y] of Object.entries(lightY) as [StationId, number][]) {
    const [x, z] = stationCenter[id];
    lights[id] = add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), idleLight), x + (id === "galv" ? 2 : 0), y, z) as THREE.Mesh;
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

  const stopTag = label("Caster maintenance stop", "!border-[#d11a1a] !text-[#d11a1a]");
  stopTag.position.set(-14, 10.2, 0);
  scene.add(stopTag);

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
      const coil = new THREE.Mesh(coilGeo, coilMats.black);
      slab.castShadow = coil.castShadow = true;
      items.add(slab, coil);
      return { slab, coil };
    });
    yardOrder = plan.slabs.map((sl, i) => [sl.ops[sl.ops.length - 1].start, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);

    let bottleneckUtil = 0;
    for (const id of Object.keys(barMeshes) as StationId[]) bottleneckUtil = Math.max(bottleneckUtil, utilizationOf(plan, id));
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

  function phaseOf(ops: Op[], t: number, appear: number, skipFirst: boolean, pos: (op: Op, p: number) => THREE.Vector3, last: (op: Op) => THREE.Vector3): Phase {
    if (t < appear) return { kind: "hidden" };
    let prevEnd = appear;
    let prevOp: Op | null = skipFirst ? ops[0] : null;
    for (let i = skipFirst ? 1 : 0; i < ops.length; i += 1) {
      const op = ops[i];
      if (t < op.arrive && prevOp) {
        const span = Math.max(op.arrive - prevEnd, 0.001);
        return { kind: "move", from: last(prevOp), to: pos(op, 0), p: clamp01((t - prevEnd) / span) };
      }
      if (t < op.start) return { kind: "queue", station: op.station, arrive: op.arrive };
      if (t < op.end) return { kind: "process", station: op.station, p: clamp01((t - op.start) / Math.max(op.end - op.start, 0.001)), slot: op.slot };
      prevEnd = op.end;
      prevOp = op;
    }
    return { kind: "hidden" };
  }

  function update(t: number, mode: Mode, plan: Plan, casterStop: boolean) {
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
      const phase = phaseOf(heat.ops, t, 0, false, (op) => heatProcessPos(op.station, op.slot), (op) => heatProcessPos(op.station, op.slot));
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

  let frame = 0;
  const loop = () => {
    controls.update();
    renderer.render(scene, camera);
    labels.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  loop();

  let lastWidth = width;
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (Math.abs(w - lastWidth) > 40) {
      lastWidth = w;
      fit(w / h);
    }
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    labels.setSize(w, h);
  });
  resize.observe(host);

  return {
    setPlan,
    update,
    dispose: () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Line) obj.geometry.dispose();
      });
      renderer.dispose();
      host.replaceChildren();
    },
  };
}

const speeds = [
  { label: "1×", minutesPerSecond: 2 },
  { label: "5×", minutesPerSecond: 10 },
  { label: "20×", minutesPerSecond: 40 },
] as const;

const buttonBase = "h-[31px] px-3 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase border border-line";

function Lever({ label: text, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-baseline justify-between gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
        {text}
        <span className="text-foreground">
          {value}
          {unit}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#FF5C00]" />
    </label>
  );
}

function Stat({ value, label: text, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="border border-line bg-surface px-3 py-3">
      <p className={`text-xl tracking-[-0.03em] ${accent ? "text-accent" : "text-foreground"}`}>{value}</p>
      <p className="mt-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">{text}</p>
    </div>
  );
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

function Gantt({ plan, t, casterStop, onSeek }: { plan: Plan; t: number; casterStop: boolean; onSeek: (t: number) => void }) {
  const x0 = 150;
  const x1 = 985;
  const rowH = 30;
  const top = 26;
  const height = top + ganttRows.length * rowH + 10;
  const xOf = (m: number) => x0 + (Math.min(m, HORIZON) / HORIZON) * (x1 - x0);
  const svgRef = useRef<SVGSVGElement>(null);

  function seek(event: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1000;
    if (x >= x0 && x <= x1) onSeek(((x - x0) / (x1 - x0)) * HORIZON);
  }

  return (
    <div className="overflow-x-auto border border-line bg-surface">
      <svg ref={svgRef} viewBox={`0 0 1000 ${height}`} className="block h-auto w-full min-w-[48rem] cursor-crosshair" onClick={seek} role="img" aria-label="24-hour production plan by unit">
        {Array.from({ length: 13 }, (_, i) => i * 120).map((m) => (
          <g key={m}>
            <path d={`M${xOf(m)},${top - 6} V${height - 8}`} stroke="#e7e4e2" />
            <text x={xOf(m)} y={14} textAnchor="middle" className="fill-muted font-mono text-[9px]">
              {clock(m)}
            </text>
          </g>
        ))}
        {casterStop ? (
          <rect x={xOf(CASTER_STOP[0])} y={top + 3 * rowH + 4} width={xOf(CASTER_STOP[1]) - xOf(CASTER_STOP[0])} height={rowH - 8} fill="#fde2e2" stroke="#d11a1a" strokeDasharray="3 2" />
        ) : null}
        {ganttRows.map((row, r) => {
          const y = top + r * rowH;
          const ops =
            row.id === "eaf" || row.id === "lf" || row.id === "caster"
              ? plan.heats.flatMap((h) => h.ops.filter((op) => op.station === row.id && (row.slot === undefined || op.slot === row.slot)).map((op) => ({ op, route: plan.slabs[h.id * SLABS_PER_HEAT].route, key: `h${h.id}`, tag: `H${h.id + 1}` })))
              : plan.slabs.flatMap((sl) => sl.ops.filter((op) => op.station === row.id).map((op) => ({ op, route: sl.route, key: `s${sl.id}`, tag: "" })));
          return (
            <g key={row.name}>
              <rect x={10} y={y} width={980} height={rowH} fill={r % 2 ? "#f4f3f2" : "#ffffff"} />
              <text x={20} y={y + rowH / 2 + 3} className="fill-foreground font-mono text-[9.5px] uppercase">
                {row.name}
              </text>
              {ops
                .filter(({ op }) => op.start < HORIZON)
                .map(({ op, route, key, tag }) => {
                  const w = Math.max(xOf(op.end) - xOf(op.start), 1.2);
                  return (
                    <g key={key}>
                      <rect x={xOf(op.start)} y={y + 6} width={w} height={rowH - 12} fill={routeColor[route]} stroke="#ffffff" strokeWidth={0.5} />
                      {tag && w > 22 ? (
                        <text x={xOf(op.start) + w / 2} y={y + rowH / 2 + 3} textAnchor="middle" className="fill-white font-mono text-[8px]">
                          {tag}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
            </g>
          );
        })}
        <path d={`M${xOf(t)},${top - 6} V${height - 4}`} stroke="#FF5C00" strokeWidth={1.6} />
        <circle cx={xOf(t)} cy={top - 6} r={3} fill="#FF5C00" />
      </svg>
    </div>
  );
}

export function SteelTwin() {
  const [mode, setMode] = useState<Mode>("live");
  const [scenario, setScenario] = useState<Scenario>(defaultScenario);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const plan = useMemo(() => buildPlan(scenario), [scenario]);

  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const live = useRef({ t: 0, playing: true, speed: 1, mode: "live" as Mode, plan, stop: scenario.casterStop });

  useEffect(() => {
    live.current.playing = playing;
    live.current.speed = speed;
    live.current.mode = mode;
    live.current.plan = plan;
    live.current.stop = scenario.casterStop;
  }, [playing, speed, mode, plan, scenario.casterStop]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const api = createScene(host);
    apiRef.current = api;
    api.setPlan(live.current.plan);
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const state = live.current;
      if (state.playing) state.t = (state.t + dt * speeds[state.speed].minutesPerSecond) % HORIZON;
      api.update(state.t, state.mode, state.plan, state.stop);
      if (now - lastUi > 120) {
        lastUi = now;
        setTime(state.t);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      api.dispose();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setPlan(plan);
  }, [plan]);

  function seek(t: number) {
    live.current.t = t;
    setTime(t);
  }

  const set = <K extends keyof Scenario>(key: K, value: Scenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const heatsTapped = plan.heats.filter((h) => h.ops[0].end <= time).length;
  const heatsCast = plan.heats.filter((h) => h.ops[2].end <= time).length;
  const coilsRolled = plan.slabs.filter((sl) => sl.ops.find((op) => op.station === "hsm")!.end <= time).length;
  const shipped = plan.slabs.filter((sl) => sl.ops[sl.ops.length - 1].start <= time).length;
  const bottleneck = stations.find((st) => st.id === plan.kpis.bottleneck)!;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex border border-line" role="group" aria-label="Twin mode">
          {(["live", "planning"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`h-[31px] px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${m === "planning" ? "border-l border-line" : ""} ${mode === m ? "bg-foreground text-background" : "bg-surface text-muted"}`}
            >
              {m === "live" ? "Live operations" : "Planning"}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setPlaying((p) => !p)} className={`${buttonBase} bg-surface text-foreground hover:border-foreground`}>
          {playing ? "❚❚ Pause" : "▶ Play"}
        </button>
        <div className="flex" role="group" aria-label="Speed">
          {speeds.map((s, i) => (
            <button key={s.label} type="button" onClick={() => setSpeed(i)} className={`${buttonBase} ${i ? "-ml-px" : ""} ${speed === i ? "bg-foreground text-background" : "bg-surface text-muted"}`}>
              {s.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[0.85rem] tracking-[-0.015rem] text-foreground">{clock(time)}</span>
        <input type="range" min={0} max={HORIZON} step={1} value={time} onChange={(e) => seek(Number(e.target.value))} aria-label="Shift time" className="min-w-[10rem] flex-1 accent-[#FF5C00]" />
        <span className="font-mono text-[0.7rem] text-muted uppercase">24 h plan from 06:00</span>
      </div>

      <div ref={hostRef} className="relative h-[34rem] w-full overflow-hidden border border-line bg-[#f9f9f9]" />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-accent" /> ladle heat · hot slab · unit running
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 bg-[#8a7f78]" /> scrap basket
        </span>
        {(Object.keys(routeColor) as Route[]).map((r) => (
          <span key={r} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: routeColor[r] }} /> {routeLabel[r]} coil
          </span>
        ))}
        <span className="ml-auto text-muted normal-case">Drag to orbit · scroll to zoom</span>
      </div>

      {mode === "live" ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat value={`${heatsTapped}`} label="heats tapped" />
          <Stat value={`${(heatsCast * HEAT_TONNES).toLocaleString()} t`} label="steel cast" />
          <Stat value={`${coilsRolled}`} label="coils rolled" />
          <Stat value={`${shipped}`} label="coils to yard" />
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
            <label className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-foreground uppercase">
              <input type="checkbox" checked={scenario.casterStop} onChange={(e) => set("casterStop", e.target.checked)} className="accent-[#FF5C00]" />
              Caster maintenance 12:00–14:00
            </label>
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
            <Gantt plan={plan} t={time} casterStop={scenario.casterStop} onSeek={seek} />
            <p className="text-sm leading-relaxed text-faint">
              Each bar is a heat (EAF, ladle furnaces, caster) or a slab and coil (mills and lines), colored by product route. Move a lever to replan the day: the 3D twin, unit loading columns, and this chart update together. Click the chart to jump the twin to that moment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
