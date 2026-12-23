"use client";

import { useEffect, useRef, useState } from "react";
import { Pipette } from "lucide-react";

type ColorPickerPopoverProps = {
  value: string;
  onChange: (hex: string) => void;
  label: string;
  desc: string;
  placeholder: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 0, s: 0, v: 0 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function ColorPickerPopover({
  value,
  onChange,
  label,
  desc,
  placeholder,
}: ColorPickerPopoverProps) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : placeholder;
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(safeHex));
  const containerRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    setHsv(hexToHsv(safeHex));
  }, [safeHex]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const updateFromPad = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const s = clamp((clientX - rect.left) / rect.width, 0, 1);
    const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    const next = { h: hsv.h, s, v };
    setHsv(next);
    onChange(hsvToHex(next.h, next.s, next.v));
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    updateFromPad(e.clientX, e.clientY);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPad(e.clientX, e.clientY);
  };

  const handlePadPointerUp = () => {
    draggingRef.current = false;
  };

  const handleEyeDropper = async () => {
    const EyeDropperCtor = (
      window as unknown as {
        EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
      }
    ).EyeDropper;
    if (!EyeDropperCtor) return;
    try {
      const result = await new EyeDropperCtor().open();
      if (result?.sRGBHex) {
        onChange(result.sRGBHex.toLowerCase());
      }
    } catch {
      // User cancelled eyedropper
    }
  };

  const hueColor = `hsl(${hsv.h}, 100%, 50%)`;

  return (
    <div
      ref={containerRef}
      className="group relative rounded-2xl border border-white/[0.1] bg-[#1f1f1f] transition-colors hover:border-white/25"
    >
      {/* Full-width clickable color swatch banner */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative block h-20 w-full cursor-pointer overflow-hidden rounded-t-2xl border-b border-white/[0.08]"
      >
        <div
          className="size-full transition-transform duration-300 group-hover:scale-[1.03]"
          style={{ backgroundColor: safeHex }}
        />
        <span className="pointer-events-none absolute right-2.5 bottom-2 rounded-full bg-[#1a1a1a]/80 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          {open ? "Close" : "Pick Color"}
        </span>
      </button>

      {/* Card details + Hex input */}
      <div className="space-y-2.5 p-3.5">
        <div>
          <span className="block text-xs font-semibold text-white">{label}</span>
          <p className="text-[11px] text-white/45">{desc}</p>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border-0 bg-[#2a2a2a] px-3 font-mono text-xs text-white outline outline-1 outline-white/[0.1] placeholder:text-white/35 focus:bg-[#303030] focus:outline-primary/60"
        />
      </div>

      {/* Custom Central Hub Pro Color Picker Popover */}
      {open ? (
        <div className="absolute bottom-full left-0 z-50 mb-2 w-64 space-y-3.5 rounded-2xl bg-[linear-gradient(165deg,#282828_0%,#1f1f1f_100%)] p-3.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] outline outline-1 outline-white/[0.14]">
          {/* 2D Saturation / Brightness Pad */}
          <div
            ref={padRef}
            onPointerDown={handlePadPointerDown}
            onPointerMove={handlePadPointerMove}
            onPointerUp={handlePadPointerUp}
            className="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-xl outline outline-1 outline-white/10"
            style={{
              backgroundColor: hueColor,
              backgroundImage:
                "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
            }}
          >
            <span
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_4px_10px_rgba(0,0,0,0.5)]"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: safeHex,
              }}
            />
          </div>

          {/* Hue Slider */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={360}
              value={hsv.h}
              onChange={(e) => {
                const h = Number(e.target.value);
                const next = { ...hsv, h };
                setHsv(next);
                onChange(hsvToHex(next.h, next.s, next.v));
              }}
              aria-label="Hue"
              className="h-3 w-full cursor-pointer appearance-none rounded-full outline outline-1 outline-white/15 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#1f1f1f] [&::-webkit-slider-thumb]:shadow"
              style={{
                background:
                  "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
              }}
            />
          </div>

          {/* Bottom Bar: Swatch + Hex + Eyedropper */}
          <div className="flex items-center gap-2">
            <span
              className="size-8 shrink-0 rounded-lg outline outline-1 outline-white/15"
              style={{ backgroundColor: safeHex }}
            />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 min-w-0 flex-1 rounded-lg bg-[#2a2a2a] px-2.5 font-mono text-xs text-white outline outline-1 outline-white/[0.1] focus:outline-primary/60"
            />
            <button
              type="button"
              onClick={handleEyeDropper}
              title="Pick color from screen"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#2a2a2a] text-white/75 outline outline-1 outline-white/[0.1] transition-colors hover:text-primary"
            >
              <Pipette className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
