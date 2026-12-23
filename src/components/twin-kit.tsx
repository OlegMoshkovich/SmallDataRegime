"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { HORIZON, type Op } from "@/lib/twin-sim";

export type Mode = "live" | "planning";

export const INK = 0x101010;
export const ACCENT = 0xff5c00;
const BG = 0xf9f9f9;

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

export function clock(t: number) {
  const m = Math.floor(t + 6 * 60) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
}

export function label(text: string, className = "") {
  const div = document.createElement("div");
  div.className = `pointer-events-none whitespace-nowrap border border-line bg-white/90 px-1.5 py-0.5 font-mono text-[10px] tracking-[-0.015rem] text-foreground uppercase ${className}`;
  div.textContent = text;
  return new CSS2DObject(div);
}

export function outlined(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 })));
  return mesh;
}

export type Phase<S extends string> = { kind: "hidden" } | { kind: "queue"; station: S; arrive: number } | { kind: "process"; station: S; p: number; slot: number } | { kind: "move"; from: THREE.Vector3; to: THREE.Vector3; p: number };

export function phaseOf<S extends string>(ops: Op<S>[], t: number, appear: number, skipFirst: boolean, pos: (op: Op<S>, p: number) => THREE.Vector3, last: (op: Op<S>) => THREE.Vector3): Phase<S> {
  if (t < appear) return { kind: "hidden" };
  let prevEnd = appear;
  let prevOp: Op<S> | null = skipFirst ? ops[0] : null;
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

export type Focus = { at: [number, number]; radius: number } | null;

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  add: <T extends THREE.Object3D>(obj: T, x: number, y: number, z: number) => T;
  path: (points: [number, number][]) => void;
  focus: (focus: Focus) => void;
  dispose: () => void;
};

export function createStage(host: HTMLDivElement, { target: [tx, tz], plantWidth, ground: [gw, gd], reach }: { target: [number, number]; plantWidth: number; ground: [number, number]; reach?: number }): Stage {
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

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 2400);
  const target = new THREE.Vector3(tx, 0, tz);
  const view = new THREE.Vector3(-10, 58, 72);
  const viewDir = view.clone().normalize();
  const home = new THREE.Vector3();
  const fit = (aspect: number) => {
    const halfFov = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect);
    const needed = plantWidth / 2 / Math.tan(halfFov);
    const dist = reach ? Math.max(reach, needed) : Math.max(view.length(), needed);
    home.copy(target).addScaledVector(viewDir, dist);
  };
  fit(width / height);
  camera.position.copy(home);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.minDistance = 12;
  controls.maxDistance = 1200;
  controls.update();

  let goal: { target: THREE.Vector3; position: THREE.Vector3 } | null = null;
  let topView = false;
  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.className = "absolute bottom-3 right-3 z-10 h-[31px] border border-line bg-surface px-3 font-mono text-[0.75rem] tracking-[-0.015rem] text-foreground uppercase hover:border-foreground";
  const syncViewButton = () => {
    viewButton.textContent = topView ? "3D view" : "Top view";
    viewButton.setAttribute("aria-pressed", topView ? "true" : "false");
    viewButton.setAttribute("aria-label", topView ? "Return to angled view" : "Look from the top");
  };
  const topHeight = (spanX: number, spanZ: number) => {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(spanZ / 2 / tan, spanX / 2 / (tan * camera.aspect), controls.minDistance) * 1.28;
  };
  const aimTop = (on: boolean) => {
    if (!on && Math.hypot(camera.position.x - controls.target.x, camera.position.z - controls.target.z) < 0.2) camera.position.z += 1;
    camera.up.set(0, on ? 0 : 1, on ? -1 : 0);
    camera.lookAt(controls.target);
    controls.update();
  };
  const cameraGoal = (at: THREE.Vector3, radius: number) => {
    if (topView) {
      const height = topHeight(radius * 3.2, radius * 3.2);
      return { target: at.clone(), position: new THREE.Vector3(at.x, height, at.z) };
    }
    return { target: at.clone(), position: at.clone().addScaledVector(viewDir, Math.max(radius * 6, 34)) };
  };
  const homeGoal = () => {
    if (topView) {
      const height = topHeight(gw, gd);
      return { target: target.clone(), position: new THREE.Vector3(target.x, height, target.z) };
    }
    return { target: target.clone(), position: home.clone() };
  };
  syncViewButton();
  viewButton.addEventListener("click", (e) => {
    e.stopPropagation();
    topView = !topView;
    aimTop(topView);
    controls.enableRotate = !topView;
    syncViewButton();
    if (ring.visible) {
      const at = new THREE.Vector3(ring.position.x, 0, ring.position.z);
      goal = cameraGoal(at, ring.scale.x);
    } else {
      goal = homeGoal();
    }
  });
  host.appendChild(viewButton);
  controls.addEventListener("start", () => {
    goal = null;
    if (topView) {
      topView = false;
      controls.enableRotate = true;
      aimTop(false);
      syncViewButton();
    }
  });

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4d2, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(tx - 30, 60, 40);
  sun.target.position.set(tx, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -gw / 2, right: gw / 2, top: gd / 1.4, bottom: -gd / 1.4, near: 1, far: 220 });
  scene.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), new THREE.MeshStandardMaterial({ color: 0xf1efee }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = tx;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(gw, gw / 2, 0xe2dfdd, 0xe9e6e5);
  grid.position.set(tx, 0.01, 0);
  grid.scale.z = gd / gw;
  scene.add(grid);

  const ringMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  scene.add(ring);

  const flow = new THREE.LineDashedMaterial({ color: ACCENT, dashSize: 0.8, gapSize: 0.6 });

  const add = <T extends THREE.Object3D>(obj: T, x: number, y: number, z: number) => {
    obj.position.set(x, y, z);
    scene.add(obj);
    return obj;
  };

  const path = (points: [number, number][]) => {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(([x, z]) => new THREE.Vector3(x, 0.04, z))), flow);
    line.computeLineDistances();
    scene.add(line);
  };

  const focus = (f: Focus) => {
    if (f) {
      const at = new THREE.Vector3(f.at[0], 0, f.at[1]);
      ring.visible = true;
      ring.position.set(f.at[0], 0.07, f.at[1]);
      ring.scale.setScalar(f.radius);
      goal = cameraGoal(at, f.radius);
    } else {
      ring.visible = false;
      goal = homeGoal();
    }
  };

  let frame = 0;
  const loop = (now: number) => {
    if (goal) {
      controls.target.lerp(goal.target, 0.07);
      camera.position.lerp(goal.position, 0.07);
      if (camera.position.distanceTo(goal.position) < 0.05) {
        camera.position.copy(goal.position);
        controls.target.copy(goal.target);
        goal = null;
      }
    }
    ringMat.opacity = 0.55 + 0.35 * Math.sin(now / 220);
    controls.update();
    if (topView) {
      camera.up.set(0, 0, -1);
      camera.lookAt(controls.target);
    }
    renderer.render(scene, camera);
    labels.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  let lastWidth = width;
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (Math.abs(w - lastWidth) > 40) {
      lastWidth = w;
      fit(w / h);
      if (ring.visible && topView) goal = cameraGoal(new THREE.Vector3(ring.position.x, 0, ring.position.z), ring.scale.x);
      else if (!ring.visible) goal = homeGoal();
    }
    renderer.setSize(w, h);
    labels.setSize(w, h);
  });
  resize.observe(host);

  return {
    scene,
    camera,
    add,
    path,
    focus,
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

export type TwinScene<P, X> = {
  setPlan: (plan: P) => void;
  update: (t: number, mode: Mode, plan: P, extra: X) => void;
  focus: (focus: Focus) => void;
  dispose: () => void;
};

export type ProcessStep = {
  id: string;
  title: string;
  at: [number, number];
  radius: number;
  summary: string;
  inputs: string;
  outputs: string;
  watch: string[];
  systems: string;
  data: string;
};

export const buttonBase = "h-[31px] px-3 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase border border-line";

const speeds = [
  { label: "1×", minutesPerSecond: 2 },
  { label: "5×", minutesPerSecond: 10 },
  { label: "20×", minutesPerSecond: 40 },
] as const;

const aluminumSpeeds = [{ label: "0.5×", minutesPerSecond: 1 }, ...speeds] as const;

export function Lever({ label: text, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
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

export function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-foreground uppercase">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[#FF5C00]" />
      {children}
    </label>
  );
}

export function Stat({ value, label: text, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="border border-line bg-surface px-3 py-3">
      <p className={`text-xl tracking-[-0.03em] ${accent ? "text-accent" : "text-foreground"}`}>{value}</p>
      <p className="mt-1 font-mono text-[0.65rem] tracking-[-0.015rem] text-muted uppercase">{text}</p>
    </div>
  );
}

export function Swatch({ color, round = true, children }: { color: string; round?: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2.5 ${round ? "rounded-full" : ""}`} style={{ background: color }} /> {children}
    </span>
  );
}

export type GanttRow = {
  name: string;
  lanes?: number;
  blocked?: [number, number];
  bars: { key: string; start: number; end: number; color: string; tag?: string; lane?: number }[];
};

export function Gantt({ rows, t, onSeek, label: aria }: { rows: GanttRow[]; t: number; onSeek: (t: number) => void; label: string }) {
  const x0 = 150;
  const x1 = 985;
  const rowH = 30;
  const top = 26;
  const height = top + rows.length * rowH + 10;
  const xOf = (m: number) => x0 + (Math.min(m, HORIZON) / HORIZON) * (x1 - x0);
  const svgRef = useRef<SVGSVGElement>(null);

  function seek(event: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1000;
    if (x >= x0 && x <= x1) onSeek(((x - x0) / (x1 - x0)) * HORIZON);
  }

  return (
    <div className="overflow-x-auto border border-line bg-surface">
      <svg ref={svgRef} viewBox={`0 0 1000 ${height}`} className="block h-auto w-full min-w-[48rem] cursor-crosshair" onClick={seek} role="img" aria-label={aria}>
        {Array.from({ length: 13 }, (_, i) => i * 120).map((m) => (
          <g key={m}>
            <path d={`M${xOf(m)},${top - 6} V${height - 8}`} stroke="#e7e4e2" />
            <text x={xOf(m)} y={14} textAnchor="middle" className="fill-muted font-mono text-[9px]">
              {clock(m)}
            </text>
          </g>
        ))}
        {rows.map((row, r) => {
          const y = top + r * rowH;
          const lanes = row.lanes ?? 1;
          const laneH = (rowH - 12) / lanes;
          return (
            <g key={row.name}>
              <rect x={10} y={y} width={980} height={rowH} fill={r % 2 ? "#f4f3f2" : "#ffffff"} />
              {row.blocked ? <rect x={xOf(row.blocked[0])} y={y + 4} width={xOf(row.blocked[1]) - xOf(row.blocked[0])} height={rowH - 8} fill="#fde2e2" stroke="#d11a1a" strokeDasharray="3 2" /> : null}
              <text x={20} y={y + rowH / 2 + 3} className="fill-foreground font-mono text-[9.5px] uppercase">
                {row.name}
              </text>
              {row.bars
                .filter((bar) => bar.start < HORIZON)
                .map((bar) => {
                  const w = Math.max(xOf(bar.end) - xOf(bar.start), 1.2);
                  const by = y + 6 + (bar.lane ?? 0) * laneH;
                  return (
                    <g key={bar.key}>
                      <rect x={xOf(bar.start)} y={by} width={w} height={laneH} fill={bar.color} stroke="#ffffff" strokeWidth={0.5} />
                      {bar.tag && w > 22 && lanes === 1 ? (
                        <text x={xOf(bar.start) + w / 2} y={y + rowH / 2 + 3} textAnchor="middle" className="fill-white font-mono text-[8px]">
                          {bar.tag}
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

function ProcessGuide({ steps, active, onSelect }: { steps: ProcessStep[]; active: string | null; onSelect: (id: string | null) => void }) {
  const [touring, setTouring] = useState(false);
  const index = steps.findIndex((s) => s.id === active);
  const step = index >= 0 ? steps[index] : null;

  useEffect(() => {
    if (!touring) return;
    const id = window.setInterval(() => {
      const next = steps[(steps.findIndex((s) => s.id === active) + 1) % steps.length];
      if (next.id === steps[0].id && active !== null) {
        setTouring(false);
        onSelect(null);
      } else onSelect(next.id);
    }, 9000);
    return () => window.clearInterval(id);
  }, [touring, active, steps, onSelect]);

  const pick = (id: string | null) => {
    setTouring(false);
    onSelect(id);
  };

  return (
    <div className="border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">How the process works · {steps.length} steps</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (touring) setTouring(false);
              else {
                onSelect(step ? step.id : steps[0].id);
                setTouring(true);
              }
            }}
            className={`${buttonBase} ${touring ? "bg-foreground text-background" : "bg-surface text-foreground hover:border-foreground"}`}
          >
            {touring ? "❚❚ Stop tour" : "▶ Guided tour"}
          </button>
          <button type="button" onClick={() => pick(null)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Whole plant
          </button>
        </div>
      </div>
      <ol className="flex flex-wrap gap-1.5 border-b border-line px-4 py-3">
        {steps.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={s.id === active}
              onClick={() => pick(s.id === active ? null : s.id)}
              className={`h-[31px] border px-2.5 font-mono text-[0.7rem] tracking-[-0.015rem] uppercase ${s.id === active ? "border-accent bg-accent text-white" : "border-line bg-surface text-muted hover:border-foreground hover:text-foreground"}`}
            >
              <span className={s.id === active ? "text-white/80" : "text-faint"}>{String(i + 1).padStart(2, "0")}</span> {s.title}
            </button>
          </li>
        ))}
      </ol>
      {step ? (
        <div className="grid gap-6 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">
              Step {index + 1} of {steps.length}
            </p>
            <h3 className="mt-1 text-2xl tracking-[-0.03em] text-foreground">{step.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-foreground">{step.summary}</p>
            <div className="mt-5 flex gap-2">
              <button type="button" disabled={index === 0} onClick={() => pick(steps[index - 1].id)} className={`${buttonBase} bg-surface text-foreground hover:border-foreground disabled:opacity-40`}>
                ← Previous
              </button>
              <button type="button" disabled={index === steps.length - 1} onClick={() => pick(steps[index + 1].id)} className={`${buttonBase} bg-surface text-foreground hover:border-foreground disabled:opacity-40`}>
                Next →
              </button>
            </div>
          </div>
          <dl className="grid content-start gap-3 text-sm leading-relaxed">
            {(
              [
                ["Goes in", step.inputs],
                ["Comes out", step.outputs],
                ["Operators watch", null],
                ["Runs on", step.systems],
                ["Data it creates", step.data],
              ] as [string, string | null][]
            ).map(([term, body]) => (
              <div key={term} className="grid gap-1 border-t border-line pt-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">{term}</dt>
                <dd className="text-foreground">
                  {body ?? (
                    <ul className="grid gap-1">
                      {step.watch.map((w) => (
                        <li key={w} className="flex gap-2">
                          <span className="mt-[0.55em] size-1.5 shrink-0 bg-accent" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p className="px-4 py-4 text-sm leading-relaxed text-faint">Pick a step, or start the guided tour, to fly the camera to that unit and see what goes in, what comes out, what operators watch, and which systems run it.</p>
      )}
    </div>
  );
}

export function TwinFrame<P, X>({
  create,
  plan,
  extra,
  steps,
  legend,
  children,
  speedSet = "default",
}: {
  create: (host: HTMLDivElement) => TwinScene<P, X>;
  plan: P;
  extra: X;
  steps: ProcessStep[];
  legend: ReactNode;
  children: (state: { mode: Mode; time: number; seek: (t: number) => void }) => ReactNode;
  speedSet?: "default" | "aluminum";
}) {
  const frameSpeeds = speedSet === "aluminum" ? aluminumSpeeds : speeds;
  const defaultSpeed = 1;
  const [mode, setMode] = useState<Mode>("live");
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [time, setTime] = useState(0);
  const [active, setActive] = useState<string | null>(null);

  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<TwinScene<P, X> | null>(null);
  const live = useRef({ t: 0, playing: true, speed: defaultSpeed, mode: "live" as Mode, plan, extra, speeds: frameSpeeds });

  useEffect(() => {
    Object.assign(live.current, { playing, speed, mode, plan, extra, speeds: frameSpeeds });
  }, [playing, speed, mode, plan, extra, frameSpeeds]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const api = create(host);
    apiRef.current = api;
    api.setPlan(live.current.plan);
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const state = live.current;
      if (state.playing) state.t = (state.t + dt * state.speeds[state.speed].minutesPerSecond) % HORIZON;
      api.update(state.t, state.mode, state.plan, state.extra);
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
  }, [create]);

  useEffect(() => {
    apiRef.current?.setPlan(plan);
  }, [plan]);

  const select = useCallback(
    (id: string | null) => {
      setActive(id);
      const step = steps.find((s) => s.id === id);
      apiRef.current?.focus(step ? { at: step.at, radius: step.radius } : null);
    },
    [steps],
  );

  const [seekTo, setSeekTo] = useState<{ t: number } | null>(null);
  useEffect(() => {
    if (seekTo) live.current.t = seekTo.t;
  }, [seekTo]);
  const seek = useCallback((t: number) => {
    setTime(t);
    setSeekTo({ t });
  }, []);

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
          {frameSpeeds.map((s, i) => (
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
        {legend}
        <span className="ml-auto text-muted normal-case">Drag to orbit · scroll to zoom</span>
      </div>

      <ProcessGuide steps={steps} active={active} onSelect={select} />

      {children({ mode, time, seek })}
    </div>
  );
}
