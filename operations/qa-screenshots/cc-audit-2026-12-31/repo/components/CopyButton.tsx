"use client";

import { useState, type ReactNode } from "react";

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  shortLabel,
  variant = "outline",
  icon,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  shortLabel?: string;
  variant?: "outline" | "ghost";
  icon?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className={`${variant === "ghost" ? "btn-ghost" : "btn-outline"}${copied ? " is-copied" : ""}`}
      onClick={onCopy}
    >
      {icon}
      {copied ? (
        copiedLabel
      ) : shortLabel ? (
        <>
          <span className="action-full">{label}</span>
          <span className="action-short">{shortLabel}</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}
