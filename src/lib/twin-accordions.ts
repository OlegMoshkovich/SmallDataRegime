"use client";

import { useEffect, useLayoutEffect, useState } from "react";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function readOpen(key: string, fallback: readonly string[]) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return new Set(fallback);
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) return new Set(fallback);
    return new Set(parsed);
  } catch {
    return new Set(fallback);
  }
}

/** Remembers which twin accordions are open for this browser tab. */
export function useTwinAccordions(key: string, fallback: readonly string[] = ["chain-twin"]) {
  const [open, setOpen] = useState(() => new Set(fallback));
  const [ready, setReady] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setOpen(readOpen(key, fallback));
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(key, JSON.stringify([...open]));
  }, [key, open, ready]);

  return [open, setOpen] as const;
}
