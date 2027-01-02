"use client";

import { useEffect, useRef, useState } from "react";

export function SignaturePad({
  value,
  onChange,
  defaultName,
}: {
  value: string;
  onChange: (next: string) => void;
  defaultName: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [mode, setMode] = useState<"type" | "draw">(value.startsWith("data:image/png") ? "draw" : "type");
  const typed = value.startsWith("typed:") ? value.slice(6) : defaultName;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode !== "draw") return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    const height = 120;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = 2;
    context.lineCap = "round";
    context.strokeStyle = "#111111";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
  }, [mode]);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function start(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const next = point(event);
    context.beginPath();
    context.moveTo(next.x, next.y);
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const next = point(event);
    context.lineTo(next.x, next.y);
    context.stroke();
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL("image/png"));
  }

  function clearDraw() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.clientWidth, 120);
    onChange("");
  }

  return (
    <div className="signature-pad">
      <div className="signature-pad-modes">
        <button
          type="button"
          className={mode === "type" ? "btn-primary" : "btn-ghost"}
          onClick={() => {
            setMode("type");
            onChange(`typed:${typed || defaultName}`);
          }}
        >
          Type signature
        </button>
        <button
          type="button"
          className={mode === "draw" ? "btn-primary" : "btn-ghost"}
          onClick={() => {
            setMode("draw");
            onChange("");
          }}
        >
          Draw signature
        </button>
      </div>
      {mode === "type" ? (
        <label className="close-lead-field">
          <span>Typed signature</span>
          <input
            value={typed}
            onChange={(event) => onChange(`typed:${event.target.value}`)}
            autoComplete="name"
          />
          <em className="signature-preview">{typed || defaultName}</em>
        </label>
      ) : (
        <div className="signature-draw">
          <canvas
            ref={canvasRef}
            className="signature-canvas"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
          />
          <button type="button" className="btn-ghost" onClick={clearDraw}>
            Clear drawing
          </button>
        </div>
      )}
    </div>
  );
}
