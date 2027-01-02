"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatCents } from "@/lib/money";
import { formatUsdString } from "@/lib/usd";

const DIGIT_ROWS = Array.from({ length: 30 }, (_, index) => String(index % 10));
const STRIP_ROWS = DIGIT_ROWS.length;
const GLOW_MS = 1400;

const PLACE_KEYS = [
  "cents-1",
  "cents-10",
  "ones",
  "tens",
  "hundreds",
  "thousands",
  "ten-thousands",
  "hundred-thousands",
  "millions",
  "ten-millions",
  "hundred-millions",
  "billions",
] as const;

type Token =
  | { kind: "digit"; digit: number; place: number }
  | { kind: "static"; char: string; slot: string };

function placeKey(place: number): string {
  return PLACE_KEYS[place] ?? `place-${place}`;
}

function tokenize(formatted: string): Token[] {
  const chars = Array.from(formatted);
  let place = 0;
  const tokens: Token[] = [];
  for (let index = chars.length - 1; index >= 0; index -= 1) {
    const char = chars[index] ?? "";
    if (char >= "0" && char <= "9") {
      tokens.push({ kind: "digit", digit: Number(char), place });
      place += 1;
    } else if (char === ",") {
      tokens.push({ kind: "static", char, slot: `comma-before-${placeKey(place)}` });
    } else if (char === ".") {
      tokens.push({ kind: "static", char, slot: "decimal" });
    } else if (char === "$") {
      tokens.push({ kind: "static", char, slot: "dollar" });
    } else if (char === "-") {
      tokens.push({ kind: "static", char, slot: "minus" });
    } else {
      tokens.push({ kind: "static", char, slot: `mark-${char}-${place}` });
    }
  }
  return tokens.reverse();
}

function parseNumeric(formatted: string): number {
  const negative = formatted.trim().startsWith("-");
  const digits = formatted.replace(/[^0-9.]/g, "");
  const value = Number.parseFloat(digits);
  if (!Number.isFinite(value)) return 0;
  return negative ? -value : value;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function cascadeCycles(place: number): number {
  if (place <= 0) return 2;
  if (place === 1) return 2;
  if (place <= 3) return 1;
  return 1;
}

function spinDurationMs(place: number): number {
  return Math.min(1300, 900 + place * 70);
}

function DigitColumn({
  digit,
  place,
  spinId,
  increasing,
}: {
  digit: number;
  place: number;
  spinId: number;
  increasing: boolean;
}) {
  const reduced = prefersReducedMotion();
  const initialRow = spinId === 0 ? digit : 0;
  const [row, setRow] = useState(initialRow);
  const [animate, setAnimate] = useState(false);
  const rowRef = useRef(initialRow);
  const digitRef = useRef(initialRow);
  const spinRef = useRef(0);
  const delayMs = place * 46;
  const durationMs = spinDurationMs(place);

  useLayoutEffect(() => {
    rowRef.current = row;
  }, [row]);

  useEffect(() => {
    if (spinId === 0) {
      digitRef.current = digit;
      spinRef.current = 0;
      setAnimate(false);
      setRow(digit);
      return;
    }
    if (spinId === spinRef.current) return;

    const previousDigit = digitRef.current;
    digitRef.current = digit;
    spinRef.current = spinId;

    if (reduced) {
      setAnimate(false);
      setRow(digit);
      return;
    }

    const startRow = ((rowRef.current % 10) + 10) % 10;
    const forward = (digit - previousDigit + 10) % 10;
    let steps = forward;
    if (increasing) {
      steps = cascadeCycles(place) * 10 + forward;
      if (steps === 0) steps = 10;
    } else if (digit !== previousDigit) {
      steps = forward === 0 ? 10 : forward;
    } else {
      setAnimate(false);
      setRow(digit);
      return;
    }

    let endRow = startRow + steps;
    while (endRow >= STRIP_ROWS) {
      steps -= 10;
      endRow = startRow + steps;
    }
    if (steps <= 0) {
      setAnimate(false);
      setRow(digit);
      return;
    }

    setAnimate(false);
    setRow(startRow);
    const startFrame = window.requestAnimationFrame(() => {
      setAnimate(true);
      setRow(endRow);
    });
    const settle = window.setTimeout(() => {
      setAnimate(false);
      setRow(digit);
    }, delayMs + durationMs + 40);

    return () => {
      window.cancelAnimationFrame(startFrame);
      window.clearTimeout(settle);
    };
  }, [delayMs, digit, durationMs, increasing, place, reduced, spinId]);

  return (
    <span className="rolling-odo-digit" data-place={placeKey(place)} aria-hidden="true">
      <span
        className={`rolling-odo-strip${animate ? " is-rolling" : ""}`}
        style={{
          transform: `translateY(-${(row / STRIP_ROWS) * 100}%)`,
          transitionDuration: animate && !reduced ? `${durationMs}ms` : "0ms",
          transitionDelay: animate && !reduced ? `${delayMs}ms` : "0ms",
        }}
      >
        {DIGIT_ROWS.map((value, index) => (
          <span key={`${placeKey(place)}-${index}`}>{value}</span>
        ))}
      </span>
    </span>
  );
}

export function RollingOdometer({
  formatted,
  className,
}: {
  formatted: string;
  className?: string;
}) {
  const tokens = tokenize(formatted);
  const previousFormatted = useRef(formatted);
  const previousNumeric = useRef(parseNumeric(formatted));
  const spinIdRef = useRef(0);
  const increasingRef = useRef(false);
  const [glow, setGlow] = useState(false);
  const [minChars, setMinChars] = useState(formatted.length);

  if (formatted !== previousFormatted.current) {
    const nextNumeric = parseNumeric(formatted);
    increasingRef.current = nextNumeric > previousNumeric.current;
    previousNumeric.current = nextNumeric;
    previousFormatted.current = formatted;
    spinIdRef.current += 1;
  }

  const spinId = spinIdRef.current;
  const increasing = increasingRef.current;

  useEffect(() => {
    setMinChars((current) => Math.max(current, formatted.length));
    if (!increasing || spinId === 0) return undefined;
    setGlow(true);
    const timer = window.setTimeout(() => setGlow(false), GLOW_MS);
    return () => window.clearTimeout(timer);
  }, [formatted, increasing, spinId]);

  return (
    <span
      className={`rolling-odo num${glow ? " is-up" : ""}${className ? ` ${className}` : ""}`}
      style={{ minWidth: `${minChars}ch` }}
    >
      <span className="rolling-odo-sr">{formatted}</span>
      {tokens.map((token) => {
        if (token.kind === "static") {
          return (
            <span className="rolling-odo-static" key={token.slot} aria-hidden="true">
              {token.char}
            </span>
          );
        }
        return (
          <DigitColumn
            key={placeKey(token.place)}
            digit={token.digit}
            place={token.place}
            spinId={spinId}
            increasing={increasing}
          />
        );
      })}
    </span>
  );
}

export function RollingCurrency({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  let formatted = "$0.00";
  try {
    formatted = formatUsdString(value);
  } catch {
    formatted = "$0.00";
  }
  return <RollingOdometer formatted={formatted} className={className} />;
}

export function RollingCents({
  cents,
  className,
}: {
  cents: number;
  className?: string;
}) {
  return <RollingOdometer formatted={formatCents(cents)} className={className} />;
}

export function RollingNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const safe = Number.isFinite(value) ? Math.trunc(value) : 0;
  return <RollingOdometer formatted={safe.toLocaleString("en-US")} className={className} />;
}
