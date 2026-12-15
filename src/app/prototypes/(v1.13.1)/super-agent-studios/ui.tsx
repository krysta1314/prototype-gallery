"use client";

/* 四个工作室共用的界面零件。数值按 design.md §P:控件圆角 8px、卡片 12px、高度 28/32/36/40/44;
   品牌渐变只给「花积分生成」那一个按钮;其余主操作用墨色实底。 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Upload, X } from "lucide-react";
import { pic, type Vid } from "./media";
import { Btn, GRAD, IconBtn, Tag } from "../../(v1.12.2)/feedback-fixes/kit";
import { useStudio } from "./store";

export { Btn, GRAD, IconBtn, Tag };
export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2";
export const CARD = "rounded-xl border border-[#E8E8E8] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]";

export const Coin = ({ size = 16 }: { size?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/prototypes/homepage/credits-icon.svg" alt="" width={size} height={size} className="shrink-0" />
);
export const Cr = ({ n, className = "" }: { n: number; className?: string }) => (
  <span className={`inline-flex items-center gap-1 tabular-nums ${className}`} aria-label={`${n} credits`}>
    <Coin size={14} />
    {n.toLocaleString("en-US")}
  </span>
);

/** 唯一的品牌渐变按钮：花积分的那一步 */
export function MakeBtn({ children, cr, onClick, disabled, size = "lg", className = "" }: { children: ReactNode; cr?: number; onClick?: () => void; disabled?: boolean; size?: "md" | "lg"; className?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap text-white transition hover:brightness-[1.04] active:brightness-95 disabled:cursor-not-allowed disabled:opacity-40 ${GRAD} ${FOCUS} ${size === "lg" ? "h-10 px-4 text-[14px]" : "h-9 px-3.5 text-[14px]"} ${className}`}
    >
      {children}
      {cr !== undefined ? <span className="tabular-nums">· {cr.toLocaleString("en-US")} cr</span> : null}
    </button>
  );
}

export function Seg<T extends string>({ value, options, onChange, label, size = "md" }: { value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string; size?: "sm" | "md" }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md bg-[#F5F5F5] p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-[6px] px-3 font-medium whitespace-nowrap transition ${FOCUS} ${size === "sm" ? "h-7 text-[12px]" : "h-8 text-[14px]"} ${o.value === value ? "bg-white font-semibold text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C] hover:text-[#250B03]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** 标签页：选中墨色字 + 橙下划线 */
export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: readonly { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-6 overflow-x-auto [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={o.id === value}
          onClick={() => onChange(o.id)}
          className={`relative h-10 shrink-0 text-[14px] transition ${FOCUS} ${o.id === value ? "font-semibold text-[#250B03]" : "font-medium text-[#6F6C6C] hover:text-[#250B03]"}`}
        >
          {o.label}
          {o.id === value ? <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#FF5E1A]" /> : null}
        </button>
      ))}
    </div>
  );
}

export function Pic({ src, w = 640, alt = "", className = "", style }: { src: string; w?: number; alt?: string; className?: string; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={pic(src, w)} alt={alt} loading="lazy" className={`size-full object-cover ${className}`} style={style} />
  );
}

/** 视频缩略：默认封面帧，悬停播放;auto 时进入视口自动播放。开了「减少动态效果」只显示封面 */
export function Clip({ vid, auto, controls, className = "", fit = "object-cover" }: { vid: Vid; auto?: boolean; controls?: boolean; className?: string; fit?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || controls) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    const host = v.closest("[data-hover]") ?? v;
    const play = () => {
      setOn(true);
      v.play().catch(() => {});
    };
    const stop = () => {
      v.pause();
      if (!auto) setOn(false);
    };
    if (auto) {
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.35 });
      io.observe(v);
      return () => io.disconnect();
    }
    host.addEventListener("mouseenter", play);
    host.addEventListener("mouseleave", stop);
    return () => {
      host.removeEventListener("mouseenter", play);
      host.removeEventListener("mouseleave", stop);
    };
  }, [auto, controls]);
  if (controls) return <video src={vid.src} poster={vid.poster} controls playsInline preload="metadata" className={`size-full bg-black ${fit} ${className}`} />;
  return (
    <span className={`relative block size-full overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={vid.poster} alt="" loading="lazy" className={`absolute inset-0 size-full ${fit}`} />
      <video ref={ref} src={on || auto ? vid.src : undefined} muted loop playsInline preload="none" aria-hidden className={`absolute inset-0 size-full ${fit} transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}

/** 弹窗：挂到 body,Esc / 点遮罩关闭，打开时焦点移进来 */
export function Dialog({ title, sub, width = 640, onClose, children, footer, flush }: { title: ReactNode; sub?: ReactNode; width?: number; onClose: () => void; children: ReactNode; footer?: ReactNode; flush?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef(onClose);
  useEffect(() => {
    cb.current = onClose;
  });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!ready) return;
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && cb.current();
    window.addEventListener("keydown", key);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = prev;
      before?.focus?.();
    };
  }, [ready]);
  if (!ready) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#250B03]/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined} className="flex max-h-[min(760px,92vh)] w-full flex-col overflow-hidden rounded-2xl bg-white text-[#250B03] shadow-[0_4px_12px_rgb(37_11_3/0.08)] outline-none" style={{ maxWidth: width }}>
        <div className="flex items-start gap-3 px-6 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] leading-6 font-bold">{title}</h2>
            {sub ? <p className="mt-1 text-[14px] leading-5 text-[#6F6C6C]">{sub}</p> : null}
          </div>
          <IconBtn title="Close" onClick={onClose}>
            <X size={18} />
          </IconBtn>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto ${flush ? "" : "px-6 pb-6"}`}>{children}</div>
        {footer ? <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-6 py-4">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

/** 小浮层：挂到 body,不会被滚动容器裁掉 */
export function Pop({ trigger, children, width = 280, label }: { trigger: (open: boolean) => ReactNode; children: (close: () => void) => ReactNode; width?: number; label: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    const up = window.innerHeight - r.bottom < 320 && r.top > 320;
    setPos({ left: Math.max(12, Math.min(r.left, window.innerWidth - width - 12)), width, ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
  }, [open, width]);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => !box.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const off = () => setOpen(false);
    document.addEventListener("mousedown", out);
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", off, { passive: true });
    return () => {
      document.removeEventListener("mousedown", out);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", off);
    };
  }, [open]);
  return (
    <>
      <button ref={btn} type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`rounded-md ${FOCUS}`}>
        {trigger(open)}
      </button>
      {open && pos
        ? createPortal(
            <div ref={box} className="fixed z-[80] rounded-xl border border-[#E8E8E8] bg-white p-3 text-[#250B03] shadow-[0_4px_12px_rgb(37_11_3/0.08)]" style={pos}>
              {children(() => setOpen(false))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/** 输入框工具条上的参数按钮 */
export function Param({ icon, children, on, open, caret = true }: { icon?: ReactNode; children: ReactNode; on?: boolean; open?: boolean; caret?: boolean }) {
  return (
    <span className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] font-medium whitespace-nowrap transition ${on || open ? "border-[#FF5E1A] bg-[#FFF6F0]" : "border-[#E8E8E8] bg-white hover:bg-[#F5F5F5]"} text-[#250B03]`}>
      {icon}
      {children}
      {caret ? <ChevronDown size={14} className={`text-[#6F6C6C] transition ${open ? "rotate-180" : ""}`} /> : null}
    </span>
  );
}

export function Choice({ on, onClick, children, sub, disabled, className = "" }: { on: boolean; onClick: () => void; children: ReactNode; sub?: ReactNode; disabled?: boolean; className?: string }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-md border px-3 text-[13px] font-medium transition disabled:opacity-40 ${FOCUS} ${on ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#250B03]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"} ${className}`}>
      {children}
      {sub ? <span className="text-[12px] text-[#6F6C6C]">{sub}</span> : null}
    </button>
  );
}

export const Picked = () => (
  <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-[#FF5E1A] text-white">
    <Check size={13} strokeWidth={3} />
  </span>
);

/** 比例小框 */
export function RatioIcon({ r }: { r: string }) {
  const [a, b] = r.split(":").map(Number);
  if (!a || !b) return <span className="block size-3.5 rounded-[3px] border-[1.5px] border-[#6F6C6C]" />;
  const k = 14 / Math.max(a, b);
  return <span className="block shrink-0 rounded-[2px] border-[1.5px] border-[#6F6C6C]" style={{ width: Math.max(6, a * k), height: Math.max(6, b * k) }} />;
}

export function UploadBox({ label, hint, onPick, className = "" }: { label: string; hint?: string; onPick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onPick} className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] px-4 py-6 text-center transition hover:bg-[#F0F0F0] ${FOCUS} ${className}`}>
      <Upload size={20} className="mb-1 text-[#6F6C6C]" />
      <span className="text-[14px] font-semibold">{label}</span>
      {hint ? <span className="text-[12px] text-[#6F6C6C]">{hint}</span> : null}
    </button>
  );
}

/** 制作中的占位：浅灰扫光 */
export const Shimmer = ({ className = "" }: { className?: string }) => <span className={`sas-shimmer block ${className}`} />;

/** 套餐 / 积分拦截弹窗 */
export function GateDialog() {
  const { s, set, toast } = useStudio();
  const g = s.gate;
  if (!g) return null;
  const close = () => set({ gate: null });
  return (
    <Dialog
      title={g.title}
      width={440}
      onClose={close}
      footer={
        <>
          <Btn size="lg" onClick={close} className="ml-auto">
            Not now
          </Btn>
          <Btn
            size="lg"
            kind="dark"
            onClick={() => {
              close();
              toast(g.kind === "demo" ? "Opens the booking page" : g.kind === "credits" ? "Opens credit packs" : "Opens Pricing");
            }}
          >
            {g.cta}
          </Btn>
        </>
      }
    >
      <p className="text-[14px] leading-6 text-[#6F6C6C]">{g.body}</p>
    </Dialog>
  );
}
