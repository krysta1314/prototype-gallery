"use client";

/* 「生成质量与模型」模块(#10 #11 #30 #31 #32 #33 #35)共用零件:
   模型 logo、画布上的图片 / 视频节点、节点下方的生成面板、生成按钮、曲线连线。只给本模块的屏用。 */

import type { ReactNode } from "react";
import { ChevronDown, Image as ImageIcon, Video } from "lucide-react";
import { CreditIcon, GRAD, Media, SHADOW_FLOAT } from "../kit";

/* ---------- 模型 ---------- */

const I = "/prototypes/starter-guide/icons";
export const MODELS = {
  seedance: { name: "Seedance 2.5", icon: `${I}/bytedance.svg` },
  kling3: { name: "Kling 3.0", icon: `${I}/kling-color.svg` },
  kling4: { name: "Kling 4.0", icon: `${I}/kling-color.svg` },
  klingO1: { name: "Kling O1 Edit", icon: `${I}/kling-color.svg` },
  wan: { name: "Wan 3.0 Prime", icon: "/prototypes/agent-llm-picker/icons/qwen.png" },
  nano21: { name: "Nano Banana 2.1", icon: `${I}/nanobanana-color.svg` },
  nanoPro: { name: "Nano Banana Pro", icon: `${I}/nanobanana-color.svg` },
  seedream: { name: "Seedream 5.5", icon: `${I}/bytedance.svg` },
  gpt2: { name: "GPT-image-2", icon: `${I}/openai.svg` },
} as const;
export type ModelId = keyof typeof MODELS;

export function ModelLogo({ m, size = 16 }: { m: ModelId; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MODELS[m].icon} alt="" className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

/** 参数胶囊里的模型选择(可点) */
export function ModelPill({ m, onClick, open, invalid }: { m: ModelId; onClick?: () => void; open?: boolean; invalid?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border bg-white px-2.5 text-[12px] font-semibold whitespace-nowrap text-[#250B03] hover:border-[#C9C9C9] ${
        invalid ? "border-[#EB502D]" : open ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"
      }`}
    >
      <ModelLogo m={m} size={14} />
      {MODELS[m].name}
      <ChevronDown size={13} className="text-[#9E9E9E]" />
    </button>
  );
}

/** 普通参数胶囊(比例 / 分辨率 / 时长),可点 */
export function ParamPill({ children, onClick, open, icon }: { children: ReactNode; onClick?: () => void; open?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border bg-white px-2.5 text-[12px] font-medium whitespace-nowrap text-[#250B03] hover:border-[#C9C9C9] ${
        open ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

/** 生成按钮:品牌渐变，写明秒数和积分 */
export function GenerateBtn({ label = "Generate", credits, disabled, onClick, className = "" }: { label?: string; credits?: number; disabled?: boolean; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[12px] font-bold whitespace-nowrap text-white ${GRAD} hover:brightness-[1.04] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {label}
      {credits !== undefined ? (
        <span className="inline-flex items-center gap-1 rounded bg-white/20 px-1.5 py-px tabular-nums">
          <span className="inline-flex size-3 items-center justify-center rounded-full bg-white text-[7px] leading-none text-[#FF5E1A]">✦</span>
          {credits}
        </span>
      ) : null}
    </button>
  );
}

/* ---------- 画布节点 ---------- */

/** 节点标题(卡片上方):图标 + 名字 + 右侧信息 */
export function NodeTitle({ kind, title, meta }: { kind: "image" | "video"; title: string; meta?: ReactNode }) {
  return (
    <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
      {kind === "image" ? <ImageIcon size={13} /> : <Video size={13} />}
      <span className="truncate">{title}</span>
      {meta ? <span className="ml-auto shrink-0 text-[11px] text-[#9E9E9E]">{meta}</span> : null}
    </div>
  );
}

/** 画布上的媒体节点(图片或视频结果),绝对定位 */
export function MediaNode({
  x,
  y,
  w,
  kind,
  title,
  meta,
  src,
  video,
  ratio = "9/16",
  selected,
  children,
  overlay,
  className = "",
}: {
  x: number;
  y: number;
  w: number;
  kind: "image" | "video";
  title: string;
  meta?: ReactNode;
  src: string;
  video?: boolean;
  ratio?: string;
  selected?: boolean;
  /** 卡片下方的附加内容(状态条等) */
  children?: ReactNode;
  /** 叠在画面上的内容 */
  overlay?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`absolute z-10 ${className}`} style={{ left: x, top: y, width: w }}>
      <NodeTitle kind={kind} title={title} meta={meta} />
      <div className={`relative overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)] ${selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}>
        <Media src={src} video={video} ratio={ratio} rounded="rounded-none" />
        {overlay}
        {children}
      </div>
    </div>
  );
}

/** 还没生成的视频 / 图片节点 */
export function EmptyNode({ x, y, w = 240, h = 300, kind, title, meta, selected }: { x: number; y: number; w?: number; h?: number; kind: "image" | "video"; title: string; meta?: ReactNode; selected?: boolean }) {
  return (
    <div className="absolute z-10" style={{ left: x, top: y, width: w }}>
      <NodeTitle kind={kind} title={title} meta={meta} />
      <div
        className={`flex flex-col items-center justify-center rounded-xl border bg-white text-center shadow-[0_1px_2px_rgb(0_0_0/0.05)] ${selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}
        style={{ height: h }}
      >
        <span className="text-[#6F6C6C]">{kind === "image" ? <ImageIcon size={18} /> : <Video size={18} />}</span>
        <div className="mt-2 text-[13px] font-semibold text-[#250B03]">No {kind === "image" ? "Image" : "Video"} Generated</div>
        <div className="mt-1 px-6 text-[12px] leading-[18px] text-[#9E9E9E]">Configure settings and start generation</div>
      </div>
    </div>
  );
}

/** 连接点(节点左右两侧的小圆点) */
export function Port({ x, y, hl }: { x: number; y: number; hl?: boolean }) {
  return <span className={`absolute z-20 size-2.5 rounded-full border-2 border-white ${hl ? "bg-[#FF5E1A]" : "bg-[#BDBDBD]"}`} style={{ left: x - 5, top: y - 5 }} />;
}

/** 两点之间的曲线连线(实线,1.5px 灰;hl 交互橙 2px) */
export function Curve({ from, to, hl }: { from: [number, number]; to: [number, number]; hl?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = Math.max(40, (x2 - x1) / 2);
  const minX = Math.min(x1, x2) - 2;
  const minY = Math.min(y1, y2) - 4;
  const w = Math.abs(x2 - x1) + 4;
  const h = Math.abs(y2 - y1) + 8;
  const p = `M ${x1 - minX} ${y1 - minY} C ${x1 - minX + dx} ${y1 - minY}, ${x2 - minX - dx} ${y2 - minY}, ${x2 - minX} ${y2 - minY}`;
  return (
    <>
      <svg className="pointer-events-none absolute z-[5] overflow-visible" style={{ left: minX, top: minY, width: w, height: h }}>
        <path d={p} fill="none" stroke={hl ? "#FF5E1A" : "#BDBDBD"} strokeWidth={hl ? 2 : 1.5} />
      </svg>
      <Port x={x1} y={y1} hl={hl} />
      <Port x={x2} y={y2} hl={hl} />
    </>
  );
}

/** 竖向曲线连线(从下方节点的上沿连到上方节点的下沿) */
export function VCurve({ from, to, hl }: { from: [number, number]; to: [number, number]; hl?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dy = Math.max(30, Math.abs(y2 - y1) / 2);
  const minX = Math.min(x1, x2) - 4;
  const minY = Math.min(y1, y2) - 2;
  const p = `M ${x1 - minX} ${y1 - minY} C ${x1 - minX} ${y1 - minY - dy}, ${x2 - minX} ${y2 - minY + dy}, ${x2 - minX} ${y2 - minY}`;
  return (
    <>
      <svg className="pointer-events-none absolute z-[5] overflow-visible" style={{ left: minX, top: minY, width: Math.abs(x2 - x1) + 8, height: Math.abs(y2 - y1) + 4 }}>
        <path d={p} fill="none" stroke={hl ? "#FF5E1A" : "#BDBDBD"} strokeWidth={hl ? 2 : 1.5} />
      </svg>
      <Port x={x1} y={y1} hl={hl} />
      <Port x={x2} y={y2} hl={hl} />
    </>
  );
}

/** 选中节点下方的生成面板(prompt + 附加区 + 参数行) */
export function GenPanel({ x, y, w = 560, children, prompt, params, right }: { x: number; y: number; w?: number; children?: ReactNode; prompt: ReactNode; params: ReactNode; right: ReactNode }) {
  return (
    <div className={`absolute z-20 rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_FLOAT}`} style={{ left: x, top: y, width: w }}>
      {children}
      <div className="min-h-[42px] text-[13px] leading-5 text-[#250B03]">{prompt}</div>
      <div className="mt-2.5 flex items-center gap-1.5">
        {params}
        <div className="ml-auto flex items-center gap-2">{right}</div>
      </div>
    </div>
  );
}

/** 浮层卡片(参数弹层、下拉面板) */
export function Pop({ x, y, w, children, className = "" }: { x: number; y: number; w: number; children: ReactNode; className?: string }) {
  return (
    <div className={`absolute z-40 rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT} ${className}`} style={{ left: x, top: y, width: w }}>
      {children}
    </div>
  );
}

/** 节点下方的输入缩略图 + 角色小标签 */
export function InputThumb({ src, label, tone = "neutral", onClick, active, size = 56 }: { src: string; label?: ReactNode; tone?: "neutral" | "orange" | "red"; onClick?: () => void; active?: boolean; size?: number }) {
  const look = tone === "orange" ? "bg-[#FFF1E8] text-[#C2410C]" : tone === "red" ? "bg-[#FDECEA] text-[#C93D1C]" : "bg-[#F5F5F5] text-[#250B03]";
  return (
    <div className="flex flex-col items-center gap-1" style={{ width: size + 18 }}>
      <Media src={src} ratio="1/1" className={`border ${active ? "border-[#FF5E1A]" : "border-[#E8E8E8]"}`} style={{ width: size }} />
      {label ? (
        <button type="button" onClick={onClick} className={`inline-flex h-5 items-center gap-0.5 rounded px-1.5 text-[11px] font-semibold whitespace-nowrap ${look}`}>
          {label}
          {onClick ? <ChevronDown size={11} /> : null}
        </button>
      ) : null}
    </div>
  );
}

export function CreditsInline({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
      <CreditIcon size={12} />
      {n}
    </span>
  );
}

/** 虚构品牌 LUMEA 的 logo 文件缩略(用户上传的品牌 logo,不是 BuzzVideo logo) */
export function LumeaLogo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-md border border-[#E8E8E8] bg-white" style={{ width: size, height: size }}>
      <span className="inline-flex items-center justify-center rounded-full bg-[#B7606E] font-serif tracking-wide text-white" style={{ width: size * 0.78, height: size * 0.78, fontSize: size * 0.17 }}>
        LUMEA
      </span>
    </span>
  );
}

/** 分段控件(浅灰底 + 白色滑块) */
export function Segmented<T extends string>({ value, options, onChange, size = "md" }: { value: T; options: { v: T; label: ReactNode; sub?: ReactNode }[]; onChange?: (v: T) => void; size?: "sm" | "md" }) {
  return (
    <div className="flex gap-1 rounded-md bg-[#F5F5F5] p-1">
      {options.map((o) => (
        <button
          type="button"
          key={o.v}
          onClick={() => onChange?.(o.v)}
          className={`flex flex-1 flex-col items-center justify-center rounded-[6px] px-2 ${size === "sm" ? "h-7 text-[12px]" : o.sub ? "h-11 text-[13px]" : "h-8 text-[13px]"} font-semibold ${
            value === o.v ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C] hover:text-[#250B03]"
          }`}
        >
          <span className="leading-4 whitespace-nowrap">{o.label}</span>
          {o.sub ? <span className="mt-0.5 text-[10px] leading-3 font-medium whitespace-nowrap text-[#9E9E9E]">{o.sub}</span> : null}
        </button>
      ))}
    </div>
  );
}
