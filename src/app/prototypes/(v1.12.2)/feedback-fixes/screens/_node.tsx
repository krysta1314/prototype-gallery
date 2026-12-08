"use client";

/* 模块「Canvas 节点与模板」(#06 #07 #08 #09 #23 #34)共用的画布零件。
   只给这几屏用;外框、按钮、菜单等通用零件仍从 ../kit 取。
   画布坐标:CanvasShell 内绝对定位，画面 1280×800,顶栏 56px,左侧工具栏占到 x≈64。 */

import type { CSSProperties, ReactNode } from "react";
import { Image as ImageIcon, Loader2, Video } from "lucide-react";
import { GRAD, SHADOW_CARD, SHADOW_FLOAT, CreditIcon } from "../kit";

/** 节点(标题在卡片上方 + 白底卡片 + 左右连接点)。h 是卡片本体高度，用来定位连接点 */
export function Node({
  x,
  y,
  w = 240,
  h,
  title,
  icon,
  meta,
  selected,
  flagged,
  handles = "both",
  children,
  style,
}: {
  x: number;
  y: number;
  w?: number;
  h: number;
  title: string;
  icon?: ReactNode;
  meta?: ReactNode;
  selected?: boolean;
  /** 橙色实线描边(模板里需要用户提供素材的输入位) */
  flagged?: boolean;
  handles?: "both" | "left" | "right" | "none";
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const ring = selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : flagged ? "border-[#FF5E1A]" : "border-[#E8E8E8]";
  return (
    <div className="absolute z-10" style={{ left: x, top: y, width: w, ...style }}>
      <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
        {icon}
        <span className="truncate">{title}</span>
        {meta ? <span className="ml-auto shrink-0 text-[11px] text-[#9E9E9E]">{meta}</span> : null}
      </div>
      <div className="relative">
        <div className={`relative overflow-hidden rounded-xl border bg-white ${ring} ${SHADOW_CARD}`} style={{ height: h }}>
          {children}
        </div>
        {handles === "both" || handles === "left" ? <Dot side="left" /> : null}
        {handles === "both" || handles === "right" ? <Dot side="right" /> : null}
      </div>
    </div>
  );
}

function Dot({ side }: { side: "left" | "right" }) {
  return <span className="absolute top-1/2 size-[10px] -translate-y-1/2 rounded-full border-2 border-white bg-[#BDBDBD] shadow-[0_0_0_1px_#D9D9D9]" style={side === "left" ? { left: -5 } : { right: -5 }} />;
}

/** 节点里「还没生成」的占位 */
export function EmptyGen({ kind = "video", title, sub = "Configure settings and start generation" }: { kind?: "video" | "image"; title?: string; sub?: string }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-1 px-4 text-center">
      {kind === "video" ? <Video size={16} className="text-[#6F6C6C]" /> : <ImageIcon size={16} className="text-[#6F6C6C]" />}
      <div className="mt-1 text-[13px] font-semibold text-[#250B03]">{title ?? (kind === "video" ? "No Video Generated" : "No Image Generated")}</div>
      <div className="text-[11px] leading-4 text-[#9E9E9E]">{sub}</div>
    </div>
  );
}

/** 生成中占位 */
export function Generating({ label = "Generating…" }: { label?: string }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-[#FAFAFA] text-[12px] text-[#6F6C6C]">
      <Loader2 size={16} className="animate-spin text-[#FF5E1A]" />
      {label}
    </div>
  );
}

/** 节点之间的连线:实线贝塞尔(1.5px 灰;hl 时交互橙 2px) */
export function Wire({ from, to, hl }: { from: [number, number]; to: [number, number]; hl?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = Math.max(40, (x2 - x1) / 2);
  const left = Math.min(x1, x2) - 4;
  const top = Math.min(y1, y2) - 4;
  const w = Math.abs(x2 - x1) + 8;
  const h = Math.abs(y2 - y1) + 8;
  const p = (x: number, y: number) => `${x - left} ${y - top}`;
  return (
    <svg className="pointer-events-none absolute z-[5] overflow-visible" style={{ left, top, width: w, height: h }}>
      <path d={`M ${p(x1, y1)} C ${p(x1 + dx, y1)} ${p(x2 - dx, y2)} ${p(x2, y2)}`} fill="none" stroke={hl ? "#FF5E1A" : "#BDBDBD"} strokeWidth={hl ? 2 : 1.5} />
    </svg>
  );
}

/** 选中节点上方的浮动工具条 */
export function NodeToolbar({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div className={`absolute z-30 flex h-10 items-center gap-0.5 rounded-xl border border-[#E8E8E8] bg-white px-1 ${SHADOW_FLOAT}`} style={{ left: x, top: y }}>
      {children}
    </div>
  );
}
export function TbBtn({ icon, label, active, onClick, caret, title }: { icon: ReactNode; label?: string; active?: boolean; onClick?: () => void; caret?: boolean; title?: string }) {
  return (
    <button
      type="button"
      title={title ?? label}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium whitespace-nowrap transition ${active ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#250B03] hover:bg-[#F5F5F5]"}`}
    >
      <span className="text-[#6F6C6C]">{icon}</span>
      {label}
      {caret ? <span className="text-[10px] text-[#9E9E9E]">▾</span> : null}
    </button>
  );
}
export const TbSep = () => <span className="mx-0.5 h-5 w-px bg-[#E8E8E8]" />;

/** 节点下方的浮动面板(prompt + 参数 + 生成) */
export function NodePanel({ x, y, w = 600, children, className = "" }: { x: number; y: number; w?: number; children: ReactNode; className?: string }) {
  return (
    <div className={`absolute z-20 rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_FLOAT} ${className}`} style={{ left: x, top: y, width: w }}>
      {children}
    </div>
  );
}

/** 生成按钮(品牌渐变,32px):文案 + 积分 */
export function GenBtn({ label = "Generate", credits, onClick, disabled, extra }: { label?: string; credits?: number | string; onClick?: () => void; disabled?: boolean; extra?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold whitespace-nowrap text-white transition ${disabled ? "cursor-not-allowed bg-[#D9D9D9]" : `${GRAD} hover:brightness-[1.04]`}`}
    >
      {label}
      {extra ? <span className="font-medium opacity-90">· {extra}</span> : null}
      {credits !== undefined ? (
        <span className="inline-flex items-center gap-1 font-medium">
          ·
          <span className="inline-flex size-3.5 items-center justify-center rounded-full bg-white/25 text-[8px] leading-none">✦</span>
          {credits}
        </span>
      ) : null}
    </button>
  );
}

/** 小积分说明(灰字 + 积分图标) */
export function CreditNote({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-[#9E9E9E]">
      <CreditIcon size={11} />
      {children}
    </span>
  );
}

/** 小号胶囊按钮(参数栏里能点的那种,32px) */
export function ParamBtn({ children, icon, active, onClick, muted }: { children: ReactNode; icon?: ReactNode; active?: boolean; onClick?: () => void; muted?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium whitespace-nowrap transition ${
        active ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : muted ? "border-[#E8E8E8] bg-white text-[#9E9E9E]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

/** 小方块缩略图(参考图) */
export function Thumb({ src, size = 28, className = "" }: { src: string; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`shrink-0 rounded-md object-cover ${className}`} style={{ width: size, height: size }} />
  );
}

/** 节点里铺满的图片 / 视频 */
export function Fill({ src, video, style }: { src: string; video?: boolean; style?: CSSProperties }) {
  return video ? (
    <video src={src} muted loop autoPlay playsInline className="absolute inset-0 size-full object-cover" style={style} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={style} />
  );
}

/** 节点角标(白底小胶囊，压在图片左上 / 右上) */
export function Badge({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={`absolute z-10 inline-flex h-6 items-center gap-1 rounded-md bg-white/95 px-2 text-[11px] font-semibold text-[#250B03] ${SHADOW_CARD} ${className}`} style={style}>
      {children}
    </span>
  );
}
