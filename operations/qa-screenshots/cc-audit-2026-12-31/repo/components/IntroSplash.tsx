"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FADE_MS = 350;
const PLAY_MS = 2800;
const SAFETY_MS = 3400;

let introFinishedThisLoad = false;

function onLoginPage(): boolean {
  return window.location.pathname === "/login";
}

export function IntroSplash() {
  const leavingRef = useRef(false);
  const playTimerRef = useRef(0);
  const [visible, setVisible] = useState(() => !introFinishedThisLoad);
  const [leaving, setLeaving] = useState(false);

  const finish = useCallback((immediate: boolean) => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    introFinishedThisLoad = true;
    window.clearTimeout(playTimerRef.current);
    if (immediate) {
      document.documentElement.setAttribute("data-artex-intro", "skip");
      setVisible(false);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      document.documentElement.setAttribute("data-artex-intro", "skip");
      setVisible(false);
    }, FADE_MS);
  }, []);

  useEffect(() => {
    if (onLoginPage() || introFinishedThisLoad) {
      leavingRef.current = true;
      setVisible(false);
      return;
    }

    document.documentElement.removeAttribute("data-artex-intro");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      finish(true);
      return;
    }

    playTimerRef.current = window.setTimeout(() => finish(false), PLAY_MS);
    const safety = window.setTimeout(() => finish(false), SAFETY_MS);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(true);
    };
    window.addEventListener("keydown", onKey);

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      window.clearTimeout(safety);
      window.clearTimeout(playTimerRef.current);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [finish]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      id="artex-intro-splash"
      className={leaving ? "is-leaving" : undefined}
      onClick={() => finish(true)}
    >
      <div className="artex-intro-stage">
        <div className="artex-intro-glow" />
        <svg
          className="artex-intro-mark"
          viewBox="70 70 372 372"
          role="img"
          aria-label="ARTEX Data"
        >
          <defs>
            <linearGradient id="intro-white-blade" x1="20%" y1="10%" x2="75%" y2="95%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#EEEFEF" />
              <stop offset="100%" stopColor="#DCE3EE" />
            </linearGradient>
            <linearGradient id="intro-deep-facet" x1="30%" y1="15%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#225BD4" />
              <stop offset="55%" stopColor="#1B4FBF" />
              <stop offset="100%" stopColor="#143B94" />
            </linearGradient>
            <linearGradient id="intro-signal-wedge" x1="0%" y1="65%" x2="100%" y2="25%">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="65%" stopColor="#5392F7" />
              <stop offset="100%" stopColor="#4285F4" />
            </linearGradient>
          </defs>
          <g transform="translate(-16.656 -13.472) scale(1.06512)">
            <polygon points="284,84 422,422 340,422 256,216.3" fill="url(#intro-deep-facet)" />
            <polygon points="284,84 290.9,301.8 256,216.3" fill="#1642A3" opacity="0.55" />
            <polygon points="228,84 284,84 256,216.3 172,422 90,422" fill="url(#intro-white-blade)" />
            <polygon points="212.8,322.1 365,282.5 387.9,338.5 184.5,391.4" fill="url(#intro-signal-wedge)" />
            <polygon points="290.9,301.8 365,282.5 387.9,338.5 313.8,357.8" fill="#1B4FBF" opacity="0.22" />
            <polygon points="212.8,322.1 365,282.5 366.3,285.7 211.5,325.3" fill="#B9D0FA" opacity="0.82" />
          </g>
        </svg>
        <div className="artex-intro-sweep" />
      </div>
    </div>
  );
}
