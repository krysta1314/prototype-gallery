"use client";

/* 「Canvas 基础操作」模块(#12 #24 #25 #26 #28 #29 #49 #50 #51 #52)共用的画布零件。
   照 UAT 真实画布还原：点阵底、左上项目名卡片、左侧竖排工具栏(Add node / Assets / Workflows | 3D Studio / Image / Video / Audio)、
   节点标题在卡片上方、卡片左右各一个连接点、底部缩放条。颜色尺寸走 kit 的 §P 常量。只给本模块的 screens 用。 */

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useState } from "react";
import {
  AudioLines,
  Box,
  ChevronRight,
  Clapperboard,
  Download,
  Folder,
  Image as ImageIcon,
  ImagePlus,
  Keyboard,
  Maximize2,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Redo2,
  Share2,
  SquarePlay,
  Undo2,
  Upload,
  UserRound,
  Video,
  Workflow,
  Mic,
  Expand,
} from "lucide-react";
import { Btn, Credits, GRAD, IconBtn, Logo, Menu, MenuItem, MenuSep, SHADOW_CARD, SHADOW_FLOAT, Tag, Toast, TopRight } from "../kit";

/* ---------- 画布外框 ---------- */

export const DOT_BG: CSSProperties = { backgroundImage: "radial-gradient(#D6D6D6 1px, transparent 1px)", backgroundSize: "20px 20px" };

export function Board({
  title = "Summer Serum Launch",
  titleSlot,
  saved = "Saved",
  savedSlot,
  projectCredits,
  projectCreditsActive,
  onProjectCredits,
  rail = "collapsed",
  railItems,
  railNotes,
  railMenu,
  onRailAdd,
  zoom = "80%",
  zoomExtra,
  children,
  onBgClick,
  onBgContextMenu,
  topExtra,
  topRight,
}: {
  title?: string;
  /** 替换项目名卡片(比如改名输入框) */
  titleSlot?: ReactNode;
  saved?: string;
  /** 替换顶栏的保存状态文字 */
  savedSlot?: ReactNode;
  /** 顶栏「This project · N credits」;不传不显示 */
  projectCredits?: number;
  /** 本项目积分胶囊高亮(明细弹窗打开时) */
  projectCreditsActive?: boolean;
  onProjectCredits?: () => void;
  /** collapsed:平时的图标栏(悬停展开);expanded:强制展开文字;none:不显示 */
  rail?: "collapsed" | "expanded" | "none";
  /** 换一套工具栏按钮(照即梦：没有 + 菜单，每类节点一个按钮，移入展开文字) */
  railItems?: RailItem[];
  /** 在工具栏旁显示各按钮的评审备注 */
  railNotes?: boolean;
  /** 工具栏旁边弹出的菜单(如 Add node 菜单) */
  railMenu?: ReactNode;
  onRailAdd?: (key: string) => void;
  zoom?: string;
  zoomExtra?: ReactNode;
  children?: ReactNode;
  onBgClick?: () => void;
  onBgContextMenu?: (e: MouseEvent<HTMLDivElement>) => void;
  topExtra?: ReactNode;
  /** 顶栏右侧、积分左边的额外入口 */
  topRight?: ReactNode;
}) {
  return (
    <div className="relative size-full overflow-hidden bg-[#F7F7F7] text-[#250B03] select-none" style={DOT_BG}>
      {/* 点空白处 / 右键空白处 */}
      <div
        className="absolute inset-0 z-0"
        onClick={onBgClick}
        onContextMenu={(e) => {
          if (!onBgContextMenu) return;
          e.preventDefault();
          onBgContextMenu(e);
        }}
      />
      {/* 顶栏 */}
      <div className="absolute inset-x-0 top-0 z-30 flex h-16 items-center gap-2 px-5">
        <Logo size={32} />
        {titleSlot ?? (
          <span className={`ml-1 flex h-9 items-center rounded-lg border border-[#E8E8E8] bg-white px-3 text-[15px] font-bold ${SHADOW_CARD}`}>{title}</span>
        )}
        {savedSlot ?? <span className="ml-1 text-[12px] text-[#9E9E9E]">{saved}</span>}
        <Btn size="md" kind="secondary" icon={<Share2 size={14} />} className="ml-2">
          Share
        </Btn>
        <span className={`flex h-9 items-center rounded-lg border border-[#E8E8E8] bg-white px-0.5 ${SHADOW_CARD}`}>
          <IconBtn title="Undo">
            <Undo2 size={15} />
          </IconBtn>
          <IconBtn title="Redo">
            <Redo2 size={15} />
          </IconBtn>
        </span>
        {topExtra}
        <div className="ml-auto flex items-center gap-2">
          {topRight}
          {projectCredits != null ? (
            <button
              type="button"
              onClick={onProjectCredits}
              className={`flex h-8 items-center gap-1.5 rounded-full border bg-white px-3 text-[12px] text-[#6F6C6C] ${projectCreditsActive ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}
            >
              This project
              <Credits n={projectCredits} className="text-[#250B03]" />
            </button>
          ) : null}
          <TopRight />
        </div>
      </div>
      {rail === "none" ? null : <Rail forceExpanded={rail === "expanded"} onPick={onRailAdd} items={railItems} notes={railNotes} />}
      {railMenu}
      {/* 底部缩放条 */}
      <div className={`absolute bottom-5 left-1/2 z-30 flex h-10 -translate-x-1/2 items-center gap-1 rounded-xl border border-[#E8E8E8] bg-white px-1.5 text-[13px] ${SHADOW_CARD}`}>
        {zoomExtra}
        <IconBtn title="Zoom out" className="size-8">
          <Minus size={14} />
        </IconBtn>
        <span className="w-11 text-center tabular-nums">{zoom}</span>
        <IconBtn title="Zoom in" className="size-8">
          <Plus size={14} />
        </IconBtn>
        <span className="px-2 font-semibold">Reset</span>
        <IconBtn title="Fit to screen" className="size-8">
          <Maximize2 size={13} />
        </IconBtn>
        <span className="mx-0.5 h-5 w-px bg-[#E8E8E8]" />
        <IconBtn title="Keyboard shortcuts" className="size-8">
          <Keyboard size={15} />
        </IconBtn>
      </div>
      {children}
    </div>
  );
}

/* ---------- 左侧工具栏 ---------- */

export type RailKey = "add" | "assets" | "workflows" | "3d" | "image" | "video" | "audio";
export const RAIL_ITEMS: { k: RailKey; label: string; icon: ReactNode; sepBefore?: boolean }[] = [
  { k: "add", label: "Add node", icon: <Plus size={18} /> },
  { k: "assets", label: "Assets", icon: <Folder size={17} /> },
  { k: "workflows", label: "Workflows", icon: <Workflow size={17} /> },
  { k: "3d", label: "3D Studio", icon: <Box size={17} />, sepBefore: true },
  { k: "image", label: "Image Generator", icon: <ImagePlus size={17} /> },
  { k: "video", label: "Video Generator", icon: <SquarePlay size={17} /> },
  { k: "audio", label: "Audio Generator", icon: <AudioLines size={17} /> },
];

export type RailItem = { k: string; label: string; icon: ReactNode; sepBefore?: boolean; isNew?: boolean; /** 评审备注(中文，像 Figma 便签贴在按钮旁) */ note?: string };

/** 工具栏:平时只有图标，鼠标移入整列淡入文字(即梦做法);forceExpanded 用于演示状态。
    传 items = 即梦式：没有渐变「+」，每类节点一个按钮，展开时文字浮在白色渐隐底上 */
export function Rail({ forceExpanded, onPick, items, notes }: { forceExpanded?: boolean; onPick?: (k: string) => void; items?: RailItem[]; notes?: boolean }) {
  const [hover, setHover] = useState(false);
  const open = forceExpanded || hover;
  if (items) {
    return (
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="absolute top-1/2 left-5 z-30 -translate-y-1/2"
      >
        {/* 展开时的底板(照即梦):紧贴图标栏右侧的磨砂半透明白，后面的画面被模糊，右边缘羽化;在 hover 区域内，移到文字上不会收起 */}
        <div
          className={`absolute inset-y-0 left-[44px] w-[190px] bg-white/70 backdrop-blur-xl transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
          style={{
            maskImage: "linear-gradient(to right, #000 0%, #000 70%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 94%, transparent 100%)",
            maskComposite: "intersect",
            WebkitMaskComposite: "source-in",
            WebkitMaskImage: "linear-gradient(to right, #000 0%, #000 70%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 94%, transparent 100%)",
          }}
        />
        <div className={`relative flex w-[52px] flex-col gap-0.5 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_CARD}`}>
          {items.map((it) => (
            <div key={it.k}>
              {it.sepBefore ? <div className="mx-1.5 my-1 h-px bg-[#E8E8E8]" /> : null}
              {notes && it.note && !open ? (
                <div className="pointer-events-none absolute left-[46px] z-10 flex -translate-y-1/2 items-center gap-2" style={{ marginTop: 20 }}>
                  <span className="h-px w-6 bg-[#E0A800]" />
                  <div className="w-[300px] rounded-lg border border-[#F2D27A] bg-[#FFF8DC] px-3 py-2 text-[13px] leading-5 text-[#5C4A00] shadow-[0_2px_8px_rgb(0_0_0/0.06)]">
                    <b className="font-semibold">备注</b> {it.note}
                  </div>
                </div>
              ) : null}
              <button
                type="button"
                title={open ? undefined : it.label}
                onClick={() => onPick?.(it.k)}
                className="group/ri relative flex h-10 w-10 items-center justify-center rounded-xl text-[#250B03] hover:bg-[#EDEDED]"
              >
                {it.icon}
                <span
                  className={`absolute top-1/2 left-[54px] flex w-[130px] py-2.5 -translate-y-1/2 items-center gap-1.5 text-[14px] whitespace-nowrap transition-opacity duration-200 group-hover/ri:font-medium group-hover/ri:text-[#250B03] ${open ? "opacity-100" : "pointer-events-none opacity-0"} text-[#6F6C6C]`}
                >
                  {it.label}
                  {it.isNew ? <span className="rounded bg-[#FFF1EA] px-1 text-[10px] leading-4 font-semibold text-[#FF5E1A]">New</span> : null}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`absolute top-1/2 left-5 z-30 flex -translate-y-1/2 flex-col gap-1 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 transition-[width] duration-200 ${open ? `w-[188px] ${SHADOW_FLOAT}` : `w-[52px] ${SHADOW_CARD}`}`}
    >
      {RAIL_ITEMS.map((it) => (
        <div key={it.k}>
          {it.sepBefore ? <div className="mx-1.5 my-1 h-px bg-[#E8E8E8]" /> : null}
          <button
            type="button"
            title={open ? undefined : it.label}
            onClick={() => onPick?.(it.k)}
            className={`flex h-10 w-full items-center gap-3 overflow-hidden rounded-xl px-[11px] text-left whitespace-nowrap transition ${
              it.k === "add" ? `${GRAD} text-white` : "text-[#250B03] hover:bg-[#F5F5F5]"
            }`}
          >
            <span className={`shrink-0 ${it.k === "add" ? "" : "text-[#6F6C6C]"}`}>{it.icon}</span>
            <span className={`text-[14px] font-medium transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}>{it.label}</span>
          </button>
        </div>
      ))}
    </div>
  );
}

/* ---------- Add node 菜单(左侧 Add node、双击画布、右键 Add node、节点「+」连出共用一份清单) ---------- */

export type AddKey = "up-image" | "up-video" | "up-audio" | "gen-image" | "gen-video" | "gen-audio" | "3d" | "timeline" | "avatar" | "voice";
export const ADD_SECTIONS: { label: string; items: { k: AddKey; label: string; icon: ReactNode; isNew?: boolean }[] }[] = [
  {
    label: "Upload",
    items: [
      { k: "up-image", label: "Image", icon: <ImageIcon size={15} /> },
      { k: "up-video", label: "Video", icon: <Video size={15} /> },
      { k: "up-audio", label: "Audio", icon: <AudioLines size={15} /> },
    ],
  },
  {
    label: "Generate",
    items: [
      { k: "gen-image", label: "Image Generator", icon: <ImagePlus size={15} /> },
      { k: "gen-video", label: "Video Generator", icon: <SquarePlay size={15} /> },
      { k: "gen-audio", label: "Audio Generator", icon: <AudioLines size={15} /> },
      { k: "3d", label: "3D Studio", icon: <Box size={15} /> },
    ],
  },
  { label: "Edit", items: [{ k: "timeline", label: "Timeline", icon: <Clapperboard size={15} />, isNew: true }] },
  {
    label: "From library",
    items: [
      { k: "avatar", label: "Avatar", icon: <UserRound size={15} /> },
      { k: "voice", label: "Voice", icon: <Mic size={15} /> },
    ],
  },
];

export function AddNodeMenu({
  style,
  disabled = [],
  active,
  onPick,
  title,
  hide = [],
}: {
  style?: CSSProperties;
  /** 不显示的项(还没上线的功能) */
  hide?: AddKey[];
  disabled?: AddKey[];
  active?: AddKey;
  onPick?: (k: AddKey) => void;
  title?: string;
}) {
  return (
    <Menu className="w-[232px]" style={style}>
      {title ? <div className="px-2.5 pt-1 pb-1.5 text-[12px] font-semibold text-[#250B03]">{title}</div> : null}
      {ADD_SECTIONS.map((sec) => ({ ...sec, items: sec.items.filter((it) => !hide.includes(it.k)) }))
        .filter((sec) => sec.items.length > 0)
        .map((sec, si) => (
        <div key={sec.label}>
          {si > 0 ? <MenuSep /> : null}
          <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-[#9E9E9E]">{sec.label}</div>
          {sec.items.map((it) => {
            const off = disabled.includes(it.k);
            return (
              <button
                key={it.k}
                type="button"
                disabled={off}
                onClick={() => onPick?.(it.k)}
                className={`flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-medium ${
                  off ? "cursor-not-allowed text-[#250B03]/30" : active === it.k ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#250B03] hover:bg-[#F5F5F5]"
                }`}
              >
                <span className={off ? "text-[#9E9E9E]/50" : "text-[#6F6C6C]"}>{it.icon}</span>
                <span className="flex-1">{it.label}</span>
                {it.isNew ? <Tag tone="orange">New</Tag> : null}
              </button>
            );
          })}
        </div>
      ))}
    </Menu>
  );
}

/* ---------- 节点 ---------- */

export const NODE_ICON = {
  image: <ImageIcon size={13} />,
  video: <Video size={13} />,
  audio: <AudioLines size={13} />,
  timeline: <Clapperboard size={13} />,
};

/**
 * 画布节点：标题在卡片上方，卡片左右各一个连接点。
 * plus = 右侧连接点画成「+」按钮(可点，连出新节点);flash = 新放下的节点短暂橙色边框。
 */
export function Node({
  x,
  y,
  w,
  title,
  titleSlot,
  icon,
  meta,
  selected,
  flash,
  handles = true,
  plus,
  onPlus,
  onClick,
  onContextMenu,
  className = "",
  children,
  cardClass = "",
  z = 10,
}: {
  x: number;
  y: number;
  w: number;
  title?: string;
  titleSlot?: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  selected?: boolean;
  flash?: boolean;
  handles?: boolean;
  plus?: boolean;
  onPlus?: () => void;
  onClick?: () => void;
  onContextMenu?: (e: MouseEvent<HTMLDivElement>) => void;
  className?: string;
  children?: ReactNode;
  cardClass?: string;
  z?: number;
}) {
  const ring = selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : flash ? "border-[#FF5E1A]" : "border-[#E8E8E8]";
  return (
    <div
      className={`absolute ${className}`}
      style={{ left: x, top: y, width: w, zIndex: z }}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onContextMenu={(e) => {
        if (!onContextMenu) return;
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(e);
      }}
    >
      <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
        {titleSlot ?? (
          <>
            <span className="shrink-0">{icon}</span>
            <span className="truncate">{title}</span>
          </>
        )}
        {meta ? <span className="ml-auto shrink-0 pl-2 text-[11px] text-[#9E9E9E] tabular-nums">{meta}</span> : null}
      </div>
      <div className="relative">
        <div className={`overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition ${ring} ${cardClass}`}>{children}</div>
        {handles ? (
          <>
            <span className="absolute top-1/2 -left-[6px] z-20 size-3 -translate-y-1/2 rounded-full border-2 border-white bg-[#BDBDBD] shadow-[0_0_0_1px_#E8E8E8]" />
            {plus ? (
              <button
                type="button"
                title="Add next node"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlus?.();
                }}
                className="absolute top-1/2 -right-[14px] z-40 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-[#FF5E1A] bg-white text-[#FF5E1A] shadow-[0_2px_6px_rgb(37_11_3/0.12)] hover:bg-[#FFF6F0]"
              >
                <Plus size={15} strokeWidth={2.4} />
              </button>
            ) : (
              <span className="absolute top-1/2 -right-[6px] z-20 size-3 -translate-y-1/2 rounded-full border-2 border-white bg-[#BDBDBD] shadow-[0_0_0_1px_#E8E8E8]" />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** 节点空状态(和 UAT 一样的「No Video Generated」) */
export function EmptyBody({ kind = "video", h = 150, sub = "Configure settings and start generation" }: { kind?: "video" | "image" | "audio"; h?: number; sub?: string }) {
  const icon = kind === "image" ? <ImageIcon size={16} /> : kind === "audio" ? <AudioLines size={16} /> : <Video size={16} />;
  const label = kind === "image" ? "No Image Generated" : kind === "audio" ? "No Audio Generated" : "No Video Generated";
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 px-4 text-center" style={{ height: h }}>
      <span className="text-[#6F6C6C]">{icon}</span>
      <span className="text-[13px] font-semibold text-[#250B03]">{label}</span>
      <span className="text-[11px] leading-4 text-[#9E9E9E]">{sub}</span>
    </div>
  );
}

/** 音频节点内容:波形 + 时长 */
export function AudioBody({ h = 72, label = "Voiceover · Mia (clone)", dur = "0:09" }: { h?: number; label?: string; dur?: string }) {
  const bars = [6, 14, 22, 10, 28, 18, 34, 12, 24, 30, 16, 8, 26, 20, 32, 14, 22, 10, 18, 26, 12, 20, 8, 16];
  return (
    <div className="flex flex-col justify-center gap-2 px-3" style={{ height: h }}>
      <div className="flex h-9 items-center gap-[3px]">
        {bars.map((b, i) => (
          <span key={i} className="w-[3px] rounded-full bg-[#250B03]/70" style={{ height: b }} />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] text-[#6F6C6C]">
        <span className="truncate">{label}</span>
        <span className="tabular-nums">{dur}</span>
      </div>
    </div>
  );
}

/* ---------- 连线 ---------- */

/** 节点间连线(SVG 贝塞尔)。坐标是画布绝对坐标;tone:idle 灰 / hover 橙粗 / selected 橙粗 */
export function Wire({
  from,
  to,
  tone = "idle",
  width,
  onEnter,
  onLeave,
  onClick,
  onContextMenu,
}: {
  from: [number, number];
  to: [number, number];
  tone?: "idle" | "hover" | "selected" | "faint";
  width?: number;
  onEnter?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
  onContextMenu?: (e: MouseEvent<SVGPathElement>) => void;
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  const color = tone === "idle" ? "#BDBDBD" : tone === "faint" ? "#D9D9D9" : "#FF5E1A";
  const sw = width ?? (tone === "idle" ? 2 : tone === "faint" ? 0.8 : 3);
  const interactive = !!(onEnter || onClick || onContextMenu);
  return (
    <svg className="pointer-events-none absolute inset-0 z-[5] overflow-visible" width="100%" height="100%">
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      {interactive ? (
        <path
          d={d}
          fill="none"
          stroke="transparent"
          strokeWidth={16}
          className="pointer-events-auto cursor-pointer"
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          onContextMenu={(e) => {
            if (!onContextMenu) return;
            e.preventDefault();
            e.stopPropagation();
            onContextMenu(e);
          }}
        />
      ) : null}
    </svg>
  );
}

/* ---------- 其他 ---------- */

/** 选中节点后卡片上方的工具条(只放编辑类工具，不放删除) */
export function NodeToolbar({ x, y, onMore, moreOpen }: { x: number; y: number; onMore?: () => void; moreOpen?: boolean }) {
  return (
    <div className={`absolute z-30 flex h-10 items-center gap-0.5 rounded-xl border border-[#E8E8E8] bg-white px-1 ${SHADOW_FLOAT}`} style={{ left: x, top: y }}>
      <Btn kind="ghost" size="sm" icon={<Pencil size={13} />}>
        Edit
      </Btn>
      <Btn kind="ghost" size="sm" icon={<Expand size={13} />}>
        Upscale
      </Btn>
      <IconBtn title="Download">
        <Download size={15} />
      </IconBtn>
      <IconBtn title="More" active={moreOpen} onClick={onMore}>
        <MoreHorizontal size={16} />
      </IconBtn>
    </div>
  );
}

/** 底部居中的轻提示(画布里的删除 / 撤销类提示放底部，避开顶栏) */
export function BottomToast({ children, action, tone, onAction }: { children: ReactNode; action?: ReactNode; tone?: "dark" | "error" | "success"; onAction?: () => void }) {
  return (
    <div onClick={onAction} className={onAction ? "cursor-pointer" : ""}>
      <Toast tone={tone} action={action} style={{ top: "auto", bottom: 76 }}>
        {children}
      </Toast>
    </div>
  );
}

/** 菜单项的右侧箭头(二级菜单) */
export const SubArrow = () => <ChevronRight size={14} className="text-[#9E9E9E]" />;

export { MenuItem, MenuSep, Menu, Upload };
