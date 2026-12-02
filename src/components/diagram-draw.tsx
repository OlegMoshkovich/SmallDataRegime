"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

type Point = { x: number; y: number };
type Stroke = Point[];
type Note = { id: string; x: number; y: number; text: string };
type Tool = "pen" | "text" | "eraser";

const ERASE_RADIUS_PX = 12;

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) {
    const ex = px - ax;
    const ey = py - ay;
    return Math.hypot(ex, ey);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function strokeHitsPoint(stroke: Stroke, px: number, py: number, radius: number, width: number, height: number) {
  if (stroke.length === 0) return false;
  if (stroke.length === 1) {
    return Math.hypot(stroke[0].x * width - px, stroke[0].y * height - py) <= radius;
  }
  for (let i = 1; i < stroke.length; i += 1) {
    const prev = stroke[i - 1];
    const next = stroke[i];
    if (
      distToSegment(px, py, prev.x * width, prev.y * height, next.x * width, next.y * height) <= radius
    ) {
      return true;
    }
  }
  return false;
}
type Snapshot = {
  id: string;
  name: string;
  savedAt: number;
  strokes: Stroke[];
  notes: Note[];
};
type Store = {
  strokes: Stroke[];
  notes: Note[];
  snapshots: Snapshot[];
};

const STORE_PREFIX = "diagram-draw:";

function emptyStore(): Store {
  return { strokes: [], notes: [], snapshots: [] };
}

function loadStore(key: string): Store {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(`${STORE_PREFIX}${key}`);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      strokes: Array.isArray(parsed.strokes) ? parsed.strokes : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      snapshots: Array.isArray(parsed.snapshots) ? parsed.snapshots : [],
    };
  } catch {
    return emptyStore();
  }
}

function writeStore(key: string, value: Store) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${STORE_PREFIX}${key}`, JSON.stringify(value));
}

function snapshotLabel(strokes: Stroke[], notes: Note[], savedAt: number) {
  const filled = notes.filter((note) => note.text.trim()).length;
  const when = new Date(savedAt).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const parts = [
    filled ? `${filled} note${filled === 1 ? "" : "s"}` : null,
    strokes.length ? `${strokes.length} stroke${strokes.length === 1 ? "" : "s"}` : null,
  ].filter(Boolean);
  return parts.length ? `${parts.join(" · ")} — ${when}` : when;
}

function SavedNotesMenu({
  snapshots,
  selectedId,
  onLoad,
  onRename,
  onDelete,
}: {
  snapshots: Snapshot[];
  selectedId: string;
  onLoad: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const renameRef = useRef<HTMLInputElement>(null);
  const selected = snapshots.find((snapshot) => snapshot.id === selectedId);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setRenamingId(null);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setRenamingId(null);
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (renamingId) renameRef.current?.focus();
  }, [renamingId]);

  function commitRename() {
    if (!renamingId) return;
    const next = draft.trim();
    if (next) onRename(renamingId, next);
    setRenamingId(null);
    setDraft("");
  }

  return (
    <div ref={rootRef} className="relative inline-flex h-4 max-w-full min-w-0 items-center">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Previously saved notes"
        onClick={() => setOpen((value) => !value)}
        className="box-border flex h-4 w-[min(100%,15rem)] max-w-full min-w-0 items-center gap-3 border border-line bg-surface pl-2 pr-3.5 font-mono text-[11px] leading-none text-foreground outline-none"
      >
        <span className="min-w-0 flex-1 truncate text-left leading-none">{selected?.name ?? "Saved notes…"}</span>
        <svg viewBox="0 0 10 6" className="size-2 shrink-0 fill-muted" aria-hidden>
          <path d="M0 0 L5 6 L10 0 Z" />
        </svg>
      </button>
      {open ? (
        <div
          role="listbox"
          className="absolute top-full right-0 z-30 mt-1 min-w-[18rem] max-w-[24rem] border border-line bg-surface"
        >
          {snapshots.map((snapshot) => {
            const renaming = renamingId === snapshot.id;
            return (
              <div
                key={snapshot.id}
                className="flex items-center gap-2 border-b border-line px-2 py-1.5 last:border-b-0"
              >
                {renaming ? (
                  <input
                    ref={renameRef}
                    value={draft}
                    aria-label="Rename saved notes"
                    onChange={(event) => setDraft(event.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        commitRename();
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        setRenamingId(null);
                        setDraft("");
                      }
                    }}
                    className="min-w-0 flex-1 border border-line bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-foreground outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    role="option"
                    aria-selected={snapshot.id === selectedId}
                    onClick={() => {
                      onLoad(snapshot.id);
                      setOpen(false);
                    }}
                    className={`min-w-0 flex-1 truncate text-left font-mono text-[11px] ${
                      snapshot.id === selectedId ? "text-foreground" : "text-muted"
                    }`}
                  >
                    {snapshot.name}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRenamingId(snapshot.id);
                    setDraft(snapshot.name);
                  }}
                  className="shrink-0 font-mono text-[10px] tracking-[-0.015rem] text-muted uppercase underline underline-offset-2"
                >
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(snapshot.id);
                    if (snapshots.length <= 1) setOpen(false);
                  }}
                  className="shrink-0 font-mono text-[10px] tracking-[-0.015rem] text-muted uppercase underline underline-offset-2"
                >
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function useDiagramDraw(storageKey: string) {
  const reactId = useId();
  const [active, setActive] = useState(false);
  const [tool, setTool] = useState<Tool>("pen");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [focusNoteId, setFocusNoteId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [modHeld, setModHeld] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const current = useRef<Stroke | null>(null);
  const erasing = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const noteRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const dragRef = useRef<{ id: string; grabX: number; grabY: number } | null>(null);

  useEffect(() => {
    const stored = loadStore(storageKey);
    setStrokes(stored.strokes);
    setNotes(stored.notes);
    setSnapshots(stored.snapshots);
    strokesRef.current = stored.strokes;
    setSelectedId("");
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    writeStore(storageKey, { strokes, notes, snapshots });
  }, [storageKey, strokes, notes, snapshots, ready]);

  useEffect(() => {
    strokesRef.current = strokes;
    paint();
  }, [strokes]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const resize = () => paint();
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [active, tool, strokes.length, notes.length, ready]);

  useEffect(() => {
    if (!focusNoteId) return;
    const node = noteRefs.current[focusNoteId];
    if (!node) return;
    node.focus();
    node.select();
    setFocusNoteId(null);
  }, [focusNoteId, notes]);

  useEffect(() => {
    if (!justSaved) return;
    const timer = window.setTimeout(() => setJustSaved(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  useEffect(() => {
    if (!active) {
      setModHeld(false);
      return;
    }
    function syncMod(event: KeyboardEvent | MouseEvent) {
      setModHeld(event.metaKey || event.ctrlKey);
    }
    function clearMod() {
      setModHeld(false);
    }
    window.addEventListener("keydown", syncMod);
    window.addEventListener("keyup", syncMod);
    window.addEventListener("blur", clearMod);
    return () => {
      window.removeEventListener("keydown", syncMod);
      window.removeEventListener("keyup", syncMod);
      window.removeEventListener("blur", clearMod);
    };
  }, [active]);

  function sizeCanvas() {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return null;
    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function paint() {
    const sized = sizeCanvas();
    if (!sized) return;
    const { ctx, width, height } = sized;
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#FF5C00";
    ctx.lineWidth = 2.25;
    const lines = current.current ? [...strokesRef.current, current.current] : strokesRef.current;
    for (const stroke of lines) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * width, stroke[0].y * height);
      for (let i = 1; i < stroke.length; i += 1) {
        ctx.lineTo(stroke[i].x * width, stroke[i].y * height);
      }
      ctx.stroke();
    }
  }

  function point(event: ReactPointerEvent<HTMLCanvasElement>): Point {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / Math.max(rect.width, 1),
      y: (event.clientY - rect.top) / Math.max(rect.height, 1),
    };
  }

  function eraseAt(at: Point) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = at.x * rect.width;
    const py = at.y * rect.height;
    const next = strokesRef.current.filter(
      (stroke) => !strokeHitsPoint(stroke, px, py, ERASE_RADIUS_PX, rect.width, rect.height),
    );
    if (next.length === strokesRef.current.length) return;
    strokesRef.current = next;
    setStrokes(next);
    setSelectedId("");
    paint();
  }

  function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!active) return;
    event.preventDefault();
    const at = point(event);
    if (tool === "text") {
      const id = `${reactId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotes((currentNotes) => [...currentNotes, { id, x: at.x, y: at.y, text: "" }]);
      setSelectedId("");
      setFocusNoteId(id);
      return;
    }
    if (tool === "eraser") {
      erasing.current = true;
      canvasRef.current?.setPointerCapture(event.pointerId);
      eraseAt(at);
      return;
    }
    canvasRef.current?.setPointerCapture(event.pointerId);
    current.current = [at];
  }

  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!active) return;
    if (tool === "eraser" && erasing.current) {
      event.preventDefault();
      eraseAt(point(event));
      return;
    }
    if (tool !== "pen" || !current.current) return;
    event.preventDefault();
    current.current.push(point(event));
    paint();
  }

  function onPointerUp() {
    if (erasing.current) {
      erasing.current = false;
      return;
    }
    if (!current.current) return;
    const next = [...strokesRef.current, current.current];
    current.current = null;
    setStrokes(next);
    setSelectedId("");
  }

  function updateNote(id: string, text: string, commit = false) {
    setSelectedId("");
    setNotes((currentNotes) => {
      if (commit && !text.trim()) return currentNotes.filter((note) => note.id !== id);
      return currentNotes.map((note) => (note.id === id ? { ...note, text } : note));
    });
  }

  function wrapPoint(clientX: number, clientY: number): Point | null {
    const wrap = wrapRef.current;
    if (!wrap) return null;
    const rect = wrap.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / Math.max(rect.width, 1),
      y: (clientY - rect.top) / Math.max(rect.height, 1),
    };
  }

  function moveNote(id: string, x: number, y: number) {
    setSelectedId("");
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === id
          ? { ...note, x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) }
          : note,
      ),
    );
  }

  function onNotePointerDown(event: ReactPointerEvent<HTMLElement>, note: Note) {
    if (!active || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    event.stopPropagation();
    const at = wrapPoint(event.clientX, event.clientY);
    if (!at) return;
    dragRef.current = { id: note.id, grabX: at.x - note.x, grabY: at.y - note.y };
    setDraggingId(note.id);
    setModHeld(true);

    function onMove(moveEvent: PointerEvent) {
      const drag = dragRef.current;
      if (!drag) return;
      moveEvent.preventDefault();
      const point = wrapPoint(moveEvent.clientX, moveEvent.clientY);
      if (!point) return;
      moveNote(drag.id, point.x - drag.grabX, point.y - drag.grabY);
    }

    function onUp() {
      dragRef.current = null;
      setDraggingId(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function clear() {
    current.current = null;
    setStrokes([]);
    setNotes([]);
    setSelectedId("");
    setFocusNoteId(null);
  }

  function saveSnapshot() {
    const savedAt = Date.now();
    const snapshot: Snapshot = {
      id: `${reactId}-save-${savedAt}`,
      name: snapshotLabel(strokes, notes, savedAt),
      savedAt,
      strokes: structuredClone(strokes),
      notes: structuredClone(notes),
    };
    setSnapshots((currentSnapshots) => [snapshot, ...currentSnapshots]);
    setSelectedId(snapshot.id);
    setJustSaved(true);
  }

  function loadSnapshot(id: string) {
    const snapshot = snapshots.find((entry) => entry.id === id);
    if (!snapshot) return;
    current.current = null;
    setStrokes(structuredClone(snapshot.strokes));
    setNotes(structuredClone(snapshot.notes));
    strokesRef.current = snapshot.strokes;
    setSelectedId(id);
    setFocusNoteId(null);
    requestAnimationFrame(() => paint());
  }

  function renameSnapshot(id: string, name: string) {
    setSnapshots((currentSnapshots) =>
      currentSnapshots.map((snapshot) => (snapshot.id === id ? { ...snapshot, name } : snapshot)),
    );
  }

  function deleteSnapshot(id: string) {
    setSnapshots((currentSnapshots) => currentSnapshots.filter((snapshot) => snapshot.id !== id));
    if (selectedId === id) setSelectedId("");
  }

  function toolButton(id: Tool, label: string) {
    const on = tool === id;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={on}
        onClick={() => setTool(id)}
        className={`inline-flex h-4 shrink-0 items-center font-mono text-[11px] leading-none tracking-[-0.015rem] uppercase ${
          on ? "text-foreground underline underline-offset-4" : "text-muted"
        }`}
      >
        {label}
      </button>
    );
  }

  const toggle: ReactNode = (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label="Annotate diagram"
      onClick={() => setActive((value) => !value)}
      className="inline-flex h-4 items-center gap-2"
    >
      <span className={`relative h-4 w-[34px] shrink-0 rounded-full border border-foreground ${active ? "bg-foreground" : "bg-[#f4f3f2]"}`}>
        <span className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ${active ? "right-[3px] bg-white" : "left-[3px] bg-foreground"}`} />
      </span>
      <span className="font-mono text-[11px] leading-none tracking-[-0.015rem] text-muted uppercase">Draw</span>
    </button>
  );

  const hasContent = strokes.length > 0 || notes.some((note) => note.text.trim());

  const tools: ReactNode = active ? (
    <div className="flex min-h-4 flex-wrap items-center gap-x-3 gap-y-2">
      {toolButton("pen", "Pen")}
      {toolButton("text", "Text")}
      {toolButton("eraser", "Eraser")}
    </div>
  ) : null;

  const saves: ReactNode = active ? (
    <div className="flex min-h-4 min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      {snapshots.length > 0 ? (
        <SavedNotesMenu
          snapshots={snapshots}
          selectedId={selectedId}
          onLoad={loadSnapshot}
          onRename={renameSnapshot}
          onDelete={deleteSnapshot}
        />
      ) : null}
      <button
        type="button"
        disabled={!hasContent}
        onClick={saveSnapshot}
        className={`inline-flex h-4 shrink-0 items-center font-mono text-[11px] leading-none tracking-[-0.015rem] uppercase ${
          hasContent ? "text-foreground underline underline-offset-4" : "text-faint"
        }`}
      >
        {justSaved ? "Saved" : "Save"}
      </button>
      {strokes.length || notes.length ? (
        <button
          type="button"
          onClick={clear}
          className="inline-flex h-4 shrink-0 items-center font-mono text-[11px] leading-none tracking-[-0.015rem] text-muted uppercase underline underline-offset-4"
        >
          Clear
        </button>
      ) : null}
    </div>
  ) : null;

  const canvas: ReactNode = (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 z-10">
      <canvas
        ref={canvasRef}
        className={`h-full w-full touch-none ${
          active
            ? `pointer-events-auto ${
                tool === "text" ? "cursor-text" : tool === "eraser" ? "cursor-pointer" : "cursor-crosshair"
              }`
            : "pointer-events-none"
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      {notes.map((note) => (
        <div
          key={note.id}
          className={`absolute z-20 max-w-[12rem] -translate-y-1/2 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          } ${draggingId === note.id ? "cursor-grabbing" : modHeld ? "cursor-grab" : ""}`}
          style={{ left: `${note.x * 100}%`, top: `${note.y * 100}%` }}
          onPointerDown={(event) => onNotePointerDown(event, note)}
        >
          {active ? (
            <textarea
              ref={(node) => {
                noteRefs.current[note.id] = node;
              }}
              value={note.text}
              rows={Math.min(4, Math.max(1, note.text.split("\n").length))}
              aria-label="Diagram note. Hold ⌘ and drag to move."
              title="Hold ⌘ and drag to move"
              placeholder="Note"
              readOnly={draggingId === note.id}
              onChange={(event) => updateNote(note.id, event.target.value)}
              onBlur={(event) => {
                if (draggingId === note.id) return;
                updateNote(note.id, event.target.value, true);
              }}
              onPointerDown={(event) => {
                if (event.metaKey || event.ctrlKey) {
                  onNotePointerDown(event, note);
                  return;
                }
                event.stopPropagation();
              }}
              className={`min-w-[7rem] resize-none border border-accent bg-surface px-2 py-1 font-mono text-[0.7rem] leading-snug text-foreground outline-none ${
                draggingId === note.id ? "cursor-grabbing" : modHeld ? "cursor-grab" : ""
              }`}
            />
          ) : (
            <p className="border border-accent/40 bg-surface/95 px-2 py-1 font-mono text-[0.7rem] leading-snug text-foreground whitespace-pre-wrap">
              {note.text}
            </p>
          )}
        </div>
      ))}
    </div>
  );

  return { active, toggle, tools, saves, canvas };
}
