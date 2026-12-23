"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { createStage, label, outlined, type Focus, type Stage } from "@/components/twin-kit";

export type Built<S> = { update: (state: S) => void; focusOf: (id: string) => Focus };

export type Kit = {
  stage: Stage;
  unit: (id: string, name: string, x: number, z: number, labelY: number) => THREE.Group;
  box: (parent: THREE.Object3D, size: [number, number, number], color: number, at: [number, number, number], opts?: THREE.MeshStandardMaterialParameters) => THREE.Mesh;
  cyl: (parent: THREE.Object3D, radius: number, height: number, color: number, at: [number, number, number], opts?: THREE.MeshStandardMaterialParameters) => THREE.Mesh;
  tag: (parent: THREE.Object3D, text: string, at: [number, number, number]) => CSS2DObject;
};

export const C = {
  ink: 0x101010,
  accent: 0xff5c00,
  hot: 0xffc9a8,
  steel: 0xd8d3cf,
  wall: 0xf3f1ef,
  dark: 0x3a3836,
  sea: 0x5aa3c7,
  cold: 0x9fc3d6,
  red: 0xd11a1a,
  amber: 0xd99a00,
  metal: 0xb9b4b0,
};

export const setColor = (mesh: THREE.Mesh, color: number) => (mesh.material as THREE.MeshStandardMaterial).color.setHex(color);

export const along = (points: [number, number][], f: number): [number, number] => {
  const segs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = Math.max(0, Math.min(1, f)) * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i += 1) {
    if (left <= segs[i]) {
      const k = segs[i] ? left / segs[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= segs[i];
  }
  return points[points.length - 1];
};

export function Plant3D<S>({
  build,
  state,
  selected,
  onPick,
  target,
  plantWidth,
  ground,
  reach,
  className,
}: {
  build: (kit: Kit) => Built<S>;
  state: S;
  selected: string | null;
  onPick: (id: string) => void;
  target: [number, number];
  plantWidth: number;
  ground: [number, number];
  reach?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const live = useRef({ state, onPick });
  const api = useRef<{ stage: Stage; built: Built<S>; labels: Map<string, CSS2DObject> } | null>(null);

  useEffect(() => {
    live.current = { state, onPick };
  }, [state, onPick]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const stage = createStage(host, { target, plantWidth, ground, reach });
    const labels = new Map<string, CSS2DObject>();
    const pickables: THREE.Object3D[] = [];
    const mats: THREE.Material[] = [];
    const material = (color: number, opts?: THREE.MeshStandardMaterialParameters) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });
      mats.push(m);
      return m;
    };
    const kit: Kit = {
      stage,
      unit: (id, name, x, z, labelY) => {
        const g = new THREE.Group();
        g.userData.unit = id;
        stage.add(g, x, 0, z);
        if (name) {
          const l = label(name);
          l.position.set(0, labelY, 0);
          g.add(l);
          labels.set(id, l);
        }
        pickables.push(g);
        return g;
      },
      box: (parent, [w, h, d], color, [x, y, z], opts) => {
        const mesh = outlined(new THREE.BoxGeometry(w, h, d), material(color, opts));
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      },
      cyl: (parent, r, h, color, [x, y, z], opts) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), material(color, opts));
        mesh.castShadow = true;
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      },
      tag: (parent, text, [x, y, z]) => {
        const l = label(text, "text-muted");
        l.position.set(x, y, z);
        parent.add(l);
        return l;
      },
    };
    const built = build(kit);
    api.current = { stage, built, labels };

    const canvas = host.querySelector("canvas");
    let down: [number, number] | null = null;
    const raycaster = new THREE.Raycaster();
    const onDown = (e: PointerEvent) => {
      down = [e.clientX, e.clientY];
    };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = host.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), stage.camera);
      for (const hit of raycaster.intersectObjects(pickables, true)) {
        let o: THREE.Object3D | null = hit.object;
        while (o && o.userData.unit === undefined) o = o.parent;
        const id = o?.userData.unit ?? (hit.object.userData.pick as ((i: number | undefined) => string) | undefined)?.(hit.instanceId);
        if (id) {
          live.current.onPick(id);
          return;
        }
      }
    };
    canvas?.addEventListener("pointerdown", onDown);
    canvas?.addEventListener("pointerup", onUp);

    let raf = 0;
    const loop = () => {
      built.update(live.current.state);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      canvas?.removeEventListener("pointerdown", onDown);
      canvas?.removeEventListener("pointerup", onUp);
      mats.forEach((m) => m.dispose());
      stage.dispose();
      api.current = null;
    };
    // The scene is built once per mount; live props flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const a = api.current;
    if (!a) return;
    a.stage.focus(selected ? a.built.focusOf(selected) : null);
    a.labels.forEach((l, id) => {
      l.element.classList.toggle("!border-accent", id === selected);
      l.element.classList.toggle("!text-accent", id === selected);
    });
  }, [selected]);

  return <div ref={hostRef} className={`relative w-full overflow-hidden border border-line bg-[#f9f9f9] ${className ?? "h-[34rem]"}`} />;
}

export function ViewSwitch({ view, onChange }: { view: "2d" | "3d"; onChange: (v: "2d" | "3d") => void }) {
  return (
    <div className="flex border border-line" role="group" aria-label="View">
      {(["2d", "3d"] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          onClick={() => onChange(v)}
          className={`h-[31px] px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] uppercase ${v === "3d" ? "border-l border-line" : ""} ${view === v ? "bg-foreground text-background" : "bg-surface text-muted"}`}
        >
          {v === "2d" ? "Schematic" : "3D plant"}
        </button>
      ))}
    </div>
  );
}
