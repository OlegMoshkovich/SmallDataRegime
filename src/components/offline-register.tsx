"use client";

import { useEffect, useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("offline", onStoreChange);
  window.addEventListener("online", onStoreChange);
  return () => {
    window.removeEventListener("offline", onStoreChange);
    window.removeEventListener("online", onStoreChange);
  };
}

export function OfflineRegister() {
  const offline = useSyncExternalStore(subscribe, () => !navigator.onLine, () => false);

  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex items-center gap-2 border border-line bg-surface px-3 py-1.5 font-mono text-[0.72rem] text-muted shadow-sm"
    >
      <span className="size-1.5 bg-accent" aria-hidden />
      Offline mode
    </div>
  );
}
