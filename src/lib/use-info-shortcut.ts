"use client";

import { useEffect, useEffectEvent, type Dispatch, type SetStateAction } from "react";

function typingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** Press I to toggle an Info switch while the host component is mounted. */
export function useInfoShortcut(
  setInfo: Dispatch<SetStateAction<boolean>>,
  onToggle?: () => void,
) {
  const afterToggle = useEffectEvent(() => {
    onToggle?.();
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "i" && event.key !== "I") return;
      if (typingTarget(event.target)) return;
      event.preventDefault();
      setInfo((value) => !value);
      afterToggle();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setInfo, afterToggle]);
}
