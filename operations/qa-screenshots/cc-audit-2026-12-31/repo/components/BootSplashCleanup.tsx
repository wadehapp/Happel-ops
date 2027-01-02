"use client";

import { useEffect } from "react";

const BOOT_SEEN_KEY = "artex-boot-seen";

export function BootSplashCleanup() {
  useEffect(() => {
    const root = document.documentElement;
    const splash = document.getElementById("artex-boot-splash");
    if (!splash) return;

    function markSeen() {
      try {
        window.sessionStorage.setItem(BOOT_SEEN_KEY, "1");
      } catch {
        /* ignore quota / private-mode failures */
      }
    }

    if (root.getAttribute("data-artex-splash") === "skip") {
      splash.classList.add("is-done");
      markSeen();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = Number(root.dataset.artexBootStart || "0") || performance.now();
    const minAssembly = reduced ? 0 : 750;
    const wait = Math.max(0, minAssembly - (performance.now() - started));

    let leaveTimer = 0;
    let doneTimer = 0;

    leaveTimer = window.setTimeout(() => {
      splash.classList.add("is-leaving");
      doneTimer = window.setTimeout(() => {
        splash.classList.add("is-done");
        markSeen();
      }, 220);
    }, wait);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return null;
}
