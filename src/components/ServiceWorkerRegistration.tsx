"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    // Dev builds reuse chunk filenames across recompiles (unlike production's
    // content-hashed output), so a cache-first service worker in dev serves
    // stale JS/CSS forever after the first load. Production only.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    }
  }, []);

  return null;
}
