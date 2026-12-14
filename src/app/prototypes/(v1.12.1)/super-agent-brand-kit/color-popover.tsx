"use client";

/* Brand Kit 色板的取色浮层：点色块或「+」在它下方弹出。
   饱和度 / 亮度面板 + 色相条 + HEX 输入 + 吸管，改动实时写回色块。
   不用系统取色器(各系统长得不一样);算法沿用 v1.12 hybrid-reel 的 colorpicker。 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pipette, Trash2 } from "lucide-react";

type Hsv = { h: number; s: number; v: number };

function hexToHsv(hex: string): Hsv {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0x9e9e9e;
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

function hsvToHex({ h, s, v }: Hsv): string {
  const f = (k: number) => {
    const x = (k + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(x, 4 - x, 1));
  };
  return `#${[f(5), f(3), f(1)].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function useDrag(onMove: (x: number, y: number) => void) {
  return (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (ev: { clientX: number; clientY: number }) =>
      onMove(Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width)), Math.min(1, Math.max(0, (ev.clientY - box.top) / box.height)));
    at(e);
    const move = (ev: PointerEvent) => at(ev);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
}

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

export function ColorPopover({
  anchor,
  role,
  value,
  onChange,
  onClose,
  onRemove,
}: {
  /** 被点的色块，浮层对齐在它下方 */
  anchor: HTMLElement;
  role: string;
  value: string;
  onChange: (hex: string) => void;
  onClose: () => void;
  /** 自己加的颜色可以删 */
  onRemove?: () => void;
}) {
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [hex, setHex] = useState(value.toUpperCase());
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const pop = popRef.current;
      if (!pop) return;
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
      const top = r.bottom + 8 + h <= window.innerHeight - 8 ? r.bottom + 8 : Math.max(8, r.top - h - 8);
      setPos({ left, top });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);

  useEffect(() => {
    const off = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!popRef.current?.contains(t) && !anchor.contains(t)) onClose();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("pointerdown", off);
    window.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("pointerdown", off);
      window.removeEventListener("keydown", esc, true);
    };
  }, [anchor, onClose]);

  const set = (next: Hsv) => {
    setHsv(next);
    const h = hsvToHex(next);
    setHex(h);
    onChange(h);
  };
  const dragPad = useDrag((x, y) => set({ ...hsv, s: x, v: 1 - y }));
  const dragHue = useDrag((x) => set({ ...hsv, h: x * 360 }));
  const Dropper = typeof window !== "undefined" ? (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper : undefined;
  const commitHex = () => {
    const v = (hex.startsWith("#") ? hex : `#${hex}`).toUpperCase();
    if (/^#[0-9A-F]{6}$/.test(v)) set(hexToHsv(v));
    else setHex(hsvToHex(hsv));
  };

  return createPortal(
    <div
      ref={popRef}
      role="dialog"
      aria-label={`${role} color`}
      className="fixed z-[320] w-[248px] rounded-2xl bg-white p-3 shadow-[0_16px_40px_rgba(37,11,3,0.16),0_0_0_1px_rgba(37,11,3,0.06)]"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999 }}
    >
      <div className="mb-2.5 flex items-center gap-2 px-0.5">
        <span className="text-[13px] font-semibold text-[#250B03]">{role}</span>
        {onRemove ? (
          <button
            type="button"
            title="Remove color"
            onClick={onRemove}
            className="ml-auto flex size-7 items-center justify-center rounded-md text-[#9E9E9E] hover:bg-[#F5F5F5] hover:text-[#250B03]"
          >
            <Trash2 size={14} />
          </button>
        ) : null}
      </div>
      {/* 饱和度(横)× 亮度(竖) */}
      <div
        onPointerDown={dragPad}
        className="relative h-[140px] cursor-crosshair touch-none rounded-xl"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.2)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }}
        />
      </div>
      {/* 色相 */}
      <div
        onPointerDown={dragHue}
        className="relative mt-3 h-3 cursor-pointer touch-none rounded-full"
        style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.2)]"
          style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
        />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span aria-hidden className="size-8 shrink-0 rounded-lg ring-1 ring-black/10 ring-inset" style={{ background: hex }} />
        <div className="flex h-8 min-w-0 flex-1 items-center rounded-lg bg-[#F5F5F5] px-2.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#FF5E1A]">
          <span className="text-[12px] text-[#9E9E9E]">HEX</span>
          <input
            aria-label="Hex color"
            value={hex}
            spellCheck={false}
            onChange={(e) => setHex(e.target.value.toUpperCase())}
            onBlur={commitHex}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="ml-2 min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[#250B03] tabular-nums outline-none"
          />
        </div>
        {Dropper ? (
          <button
            type="button"
            title="Pick from screen"
            onClick={async () => {
              try {
                const r = await new Dropper().open();
                set(hexToHsv(r.sRGBHex));
              } catch {
                /* 用户取消 */
              }
            }}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]"
          >
            <Pipette size={15} />
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
