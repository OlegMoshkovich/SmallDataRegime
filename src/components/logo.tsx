"use client";

import { useEffect, useState, type TouchEvent } from "react";

const airGrid = [
  ["T", "H", "E"],
  ["A", "I", "R"],
  ["L", "A", "B"],
] as const;

export function AirLogo({ className = "w-full max-w-[5.118rem] md:max-w-[6.806rem]" }: { className?: string }) {
  const [toggled, setToggled] = useState<Set<number>>(new Set());

  function toggle(index: number) {
    setToggled((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function onTouchMove(event: TouchEvent) {
    event.preventDefault();
    const touch = event.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY)?.closest("[data-square-index]");
    if (!target) return;
    toggle(Number(target.getAttribute("data-square-index") || 0));
  }

  return (
    <div
      className={`grid aspect-square grid-cols-3 ${className}`}
      role="img"
      aria-label="THE AIR LAB"
    >
      {airGrid.map((row, rowIndex) =>
        row.map((letter, colIndex) => {
          const index = rowIndex * 3 + colIndex;
          const isOn = toggled.has(index);
          return (
            <button
              key={`${rowIndex}-${colIndex}`}
              type="button"
              data-square-index={index}
              aria-pressed={isOn}
              aria-label={letter}
              onMouseEnter={() => toggle(index)}
              onClick={() => toggle(index)}
              onTouchStart={() => toggle(index)}
              onTouchMove={onTouchMove}
              className={`flex aspect-square items-center justify-center border transition-colors duration-300 ease-in-out ${
                isOn ? "border-white bg-white text-black" : "border-black bg-black text-white"
              }`}
            >
              <span className="font-[family-name:var(--font-archivo)] text-[0.7rem] font-light tracking-widest md:text-[0.95rem]">
                {letter}
              </span>
            </button>
          );
        }),
      )}
    </div>
  );
}

const cells = [0, 1, 2].flatMap((row) =>
  [0, 1, 2].map((column) => ({
    x: 7.5 + column * 8,
    y: 7.5 + row * 8,
  })),
);

function pickOutlined() {
  const outlined = cells.map(() => Math.random() < 0.55);
  if (!outlined.some(Boolean)) {
    outlined[Math.floor(Math.random() * outlined.length)] = true;
  }
  return outlined;
}

export function Mark({
  className = "size-8",
  outlined,
  shuffle = false,
}: {
  className?: string;
  outlined?: boolean[] | null;
  shuffle?: boolean;
}) {
  const controlled = outlined !== undefined;
  const [local, setLocal] = useState<boolean[] | null>(null);
  const [rest, setRest] = useState<boolean[] | null>(null);
  const open = controlled ? outlined : local;

  useEffect(() => {
    if (controlled || !shuffle) return;
    const next = pickOutlined();
    setRest(next);
    setLocal(next);
  }, [controlled, shuffle]);

  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      aria-hidden="true"
      onMouseEnter={
        controlled
          ? undefined
          : () => {
              setLocal(pickOutlined());
            }
      }
      onMouseLeave={controlled ? undefined : () => setLocal(shuffle ? rest : null)}
    >
      {cells.map((cell, index) => {
        return (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width="5"
            height="5"
            fill="#ffffff"
            stroke="none"
            strokeWidth={0}
          />
        );
      })}
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`text-[0.95rem] font-medium tracking-[-0.045em] whitespace-nowrap text-foreground ${className}`}>
      AIR
    </span>
  );
}
