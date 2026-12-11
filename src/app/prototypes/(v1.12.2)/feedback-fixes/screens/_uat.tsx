"use client";

/* UAT Canvas 1:1 复刻零件(2026-12-03 照 uat-app.buzzvideo.ai 真实画布截图还原，底图存 ~/Desktop/BuzzVideo反馈整理工程/uat-base/)。
   方案界面一律以这里为底，只改需求要动的那一处。不要在这里加 UAT 没有的东西。
   - 顶栏左：白卡 logo / 项目名 / Share(橙色人像图标) / 撤销重做；顶栏右：积分胶囊 / 礼物 / 分隔线 / 帮助 / 头像
   - 左侧竖栏：橙色 + / Assets / Workflows | 3D / Image / Video / Audio
   - + 菜单：Upload(Image Video Audio) / Generate(Image Video Audio) / From library(Avatar Voice)
   - 节点：卡片上方「图标 + Video Generator」左、节点 ID 右；左右灰色连接点；选中 = 橙边 + 右侧橙点和橙色 +
   - 选中视频节点上方白色工具条(2026-12-11 照 UAT 截图更新)：Upscale Video / Lip Sync / Character Swap / Motion Control / 3D to Video | Download Video / Favorites / 复制 / 删除
   - 底部缩放条：− 63% + Reset | 键盘；右下角消息按钮 */

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import {
  AudioLines,
  Box,
  Copy,
  Download,
  Drama,
  FileAudio,
  FolderOpen,
  Gift,
  Heart,
  Image as ImageIcon,
  ImagePlus,
  Keyboard,
  Maximize,
  MessageSquareText,
  Minus,
  MonitorUp,
  Music,
  PersonStanding,
  Play,
  Plus,
  Redo2,
  Route,
  Sparkles,
  SquarePlay,
  Trash2,
  Undo2,
  Upload,
  UserRound,
  Users,
  Video,
  Volume2,
  CircleHelp,
  Library,
  ChevronRight,
} from "lucide-react";
import { GRAD } from "../kit";

export const UAT_FONT: CSSProperties = { fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif' };
const INK = "#260B03";
const CARD = "rounded-[10px] bg-white shadow-[0_1px_3px_rgb(0_0_0/0.06)]";
export const FLOAT = "rounded-xl bg-white shadow-[0_6px_24px_rgb(38_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]";

/* ---------- 画布外框 ---------- */

export function UatBoard({
  title = "Untitled",
  zoom = "100%",
  plusOpen,
  children,
  onBgClick,
  onBgContextMenu,
}: {
  title?: string;
  zoom?: string;
  plusOpen?: boolean;
  children?: ReactNode;
  onBgClick?: () => void;
  onBgContextMenu?: (e: MouseEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      className="relative size-full overflow-hidden bg-[#F3F3F4] select-none"
      style={{ ...UAT_FONT, color: INK, backgroundImage: "radial-gradient(#C9C9CC 0.9px, transparent 0.9px)", backgroundSize: "14px 14px" }}
    >
      <div
        className="absolute inset-0 z-0"
        onClick={onBgClick}
        onContextMenu={(e) => {
          if (!onBgContextMenu) return;
          e.preventDefault();
          onBgContextMenu(e);
        }}
      />
      {/* 顶栏左 */}
      <div className="absolute top-3.5 left-4 z-30 flex items-center gap-2">
        <span className={`flex size-10 items-center justify-center ${CARD}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototypes/ai-tools/logo.svg" alt="BuzzVideo" className="size-[26px]" />
        </span>
        <span className={`flex h-10 items-center px-3.5 text-[17px] font-bold ${CARD}`}>{title}</span>
        <span className={`flex h-10 items-center gap-1.5 px-3.5 text-[14px] font-semibold ${CARD}`}>
          <Users size={16} className="text-[#FF6B3D]" />
          Share
        </span>
        <span className={`flex h-10 items-center gap-0.5 px-1.5 text-[#8C7F7B] ${CARD}`}>
          <span className="flex size-8 items-center justify-center">
            <Undo2 size={17} />
          </span>
          <span className="flex size-8 items-center justify-center">
            <Redo2 size={17} />
          </span>
        </span>
      </div>
      {/* 顶栏右 */}
      <div className="absolute top-3.5 right-4 z-30 flex items-center gap-2.5">
        <span className="flex h-9 items-center gap-1.5 rounded-full bg-[linear-gradient(90deg,#FFF1EA,#FFE3D6)] px-3 text-[15px] font-semibold text-[#FF6B3D] tabular-nums">
          <span className="flex size-[18px] items-center justify-center rounded-full bg-[#FF6B3D] text-white">
            <Sparkles size={11} fill="currentColor" />
          </span>
          581,686
        </span>
        <span className="relative flex size-9 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.06)]">
          <Gift size={17} className="text-[#FF6B3D]" />
          <span className="absolute right-1.5 bottom-1.5 size-2 rounded-full bg-[#FF2D78]" />
        </span>
        <span className="mx-0.5 h-5 w-px bg-[#DADADA]" />
        <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#5A4A45] shadow-[0_1px_3px_rgb(0_0_0/0.06)]">
          <CircleHelp size={18} />
        </span>
        <span className="flex size-9 items-center justify-center rounded-full bg-white text-[11px] font-black shadow-[0_1px_3px_rgb(0_0_0/0.06)]">PL</span>
      </div>
      {/* 左侧竖栏 */}
      <div className={`absolute top-1/2 left-4 z-30 flex w-12 -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl bg-white py-1.5 shadow-[0_1px_3px_rgb(0_0_0/0.06)]`}>
        <span className={`flex size-9 items-center justify-center rounded-[10px] text-white ${GRAD}`}>{plusOpen ? <Plus size={18} className="rotate-45" /> : <Plus size={18} />}</span>
        {[<FolderOpen key="a" size={18} />, <Route key="w" size={18} />].map((ic, i) => (
          <span key={i} className="flex size-9 items-center justify-center">
            {ic}
          </span>
        ))}
        <span className="my-0.5 h-px w-6 bg-[#E8E8E8]" />
        {[<Box key="3" size={18} />, <ImagePlus key="i" size={18} />, <SquarePlay key="v" size={18} />, <FileAudio key="au" size={18} />].map((ic, i) => (
          <span key={i} className="flex size-9 items-center justify-center">
            {ic}
          </span>
        ))}
      </div>
      {/* 底部缩放条 */}
      <div className={`absolute bottom-4 left-1/2 z-30 flex h-10 -translate-x-1/2 items-center gap-3 px-4 text-[14px] ${CARD}`}>
        <Minus size={16} />
        <span className="tabular-nums">{zoom}</span>
        <Plus size={16} />
        <span className="font-bold">Reset</span>
        <span className="h-5 w-px bg-[#E8E8E8]" />
        <Keyboard size={17} />
      </div>
      <span className={`absolute right-4 bottom-4 z-30 flex size-9 items-center justify-center ${CARD}`}>
        <MessageSquareText size={17} />
      </span>
      {children}
    </div>
  );
}

/* ---------- + 菜单(UAT 原样) ---------- */

export function UatAddMenu({ style }: { style?: CSSProperties }) {
  const sec = (icon: ReactNode, label: string) => (
    <div className="flex items-center gap-1.5 px-3 pt-2 pb-1 text-[12px] font-medium text-[#8A8A8A]">
      {icon}
      {label}
    </div>
  );
  const item = (icon: ReactNode, label: string) => (
    <div className="flex h-8 items-center gap-2.5 rounded-md px-3 text-[14px] font-medium hover:bg-[#F5F5F5]">
      <span className="text-[#6F6C6C]">{icon}</span>
      {label}
    </div>
  );
  return (
    <div className={`absolute z-40 w-[150px] p-1 ${FLOAT}`} style={{ ...UAT_FONT, color: INK, ...style }}>
      {sec(<Upload size={12} />, "Upload")}
      {item(<ImageIcon size={15} />, "Image")}
      {item(<Video size={15} />, "Video")}
      {item(<Music size={15} />, "Audio")}
      <div className="mx-2 my-1 h-px bg-[#EDEDED]" />
      {sec(<Sparkles size={12} />, "Generate")}
      {item(<ImagePlus size={15} />, "Image")}
      {item(<SquarePlay size={15} />, "Video")}
      {item(<FileAudio size={15} />, "Audio")}
      <div className="mx-2 my-1 h-px bg-[#EDEDED]" />
      {sec(<Library size={12} />, "From library")}
      {item(<UserRound size={15} />, "Avatar")}
      {item(<AudioLines size={15} />, "Voice")}
    </div>
  );
}

/* ---------- 节点 ---------- */

const KIND = {
  video: { icon: <SquarePlay size={12} />, label: "Video Generator" },
  image: { icon: <ImagePlus size={12} />, label: "Image Generator" },
  audio: { icon: <FileAudio size={12} />, label: "Audio Generator" },
};

export function UatNode({
  x,
  y,
  w,
  kind,
  nodeId,
  selected,
  hot,
  children,
  onClick,
  onContextMenu,
}: {
  x: number;
  y: number;
  w: number;
  kind: keyof typeof KIND;
  nodeId: string;
  selected?: boolean;
  /** 连线高亮(和选中节点相连)时连接点变橙 */
  hot?: boolean;
  children: ReactNode;
  onClick?: () => void;
  onContextMenu?: () => void;
}) {
  const port = (side: "l" | "r") => {
    const on = selected || (hot && side === "r");
    return <span className={`absolute top-1/2 size-[11px] -translate-y-1/2 rounded-full ${on ? "bg-[#FF6B3D]" : "bg-[#C9C9CC]"} ${side === "l" ? "-left-[6px]" : "-right-[6px]"}`} />;
  };
  return (
    <div
      className="absolute z-10"
      style={{ left: x, top: y, width: w }}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu?.();
      }}
    >
      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold whitespace-nowrap text-[#6F6C6C]">
        <span className="flex items-center gap-1">
          {KIND[kind].icon}
          {KIND[kind].label}
        </span>
        <span className="tabular-nums">{nodeId}</span>
      </div>
      <div className="relative">
        <div className={`overflow-hidden rounded-[10px] ${selected ? "ring-[1.5px] ring-[#FF6B3D]" : ""}`}>{children}</div>
        {port("l")}
        {port("r")}
        {selected ? (
          <span className="absolute top-1/2 -right-[30px] flex size-[18px] -translate-y-1/2 items-center justify-center rounded-full bg-[#FF6B3D] text-white">
            <Plus size={13} strokeWidth={2.5} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** 视频节点内容：封面 + 中间播放钮 + 底部控制条(UAT 原样) */
export function UatVideoBody({ src, ratio = "3/4", dur = "0:08" }: { src: string; ratio?: string; dur?: string }) {
  return (
    <div className="relative bg-black" style={{ aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#260B03]">
        <Play size={15} fill="currentColor" className="ml-0.5" />
      </span>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-2.5 pt-6 pb-2 text-white">
        <div className="mb-1.5 h-[3px] rounded-full bg-white/35" />
        <div className="flex items-center gap-2 text-[10px] tabular-nums">
          <Play size={11} />
          <Volume2 size={11} />
          <span>0:00 / {dur}</span>
          <Maximize size={11} className="ml-auto" />
        </div>
      </div>
    </div>
  );
}

/** 图片节点内容 */
export function UatImageBody({ src, ratio = "3/4" }: { src: string; ratio?: string }) {
  return (
    <div className="relative bg-[#EEE]" style={{ aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
    </div>
  );
}

/* ---------- 选中节点上方的工具条 ---------- */

const NODE_TOOLS = [
  { label: "Upscale Video", Icon: MonitorUp },
  { label: "Lip Sync", Icon: MessageSquareText },
  { label: "Character Swap", Icon: Drama },
  { label: "Motion Control", Icon: PersonStanding },
  { label: "3D to Video", Icon: Box },
];

/** cx = 工具条水平中心(对齐节点中心)。UAT 现在最右是垃圾桶；withDelete=false 是 #49 改后。
    iconOnly = #49 改后：Download Video / Favorites 只放图标(悬停出文字提示)，和复制一样 */
export function UatNodeToolbar({ cx, y, withDelete = true, iconOnly = false, onDelete }: { cx: number; y: number; withDelete?: boolean; iconOnly?: boolean; onDelete?: () => void }) {
  const iconBtn = "flex size-7 items-center justify-center rounded-md hover:bg-[#F5F5F5]";
  const item = "flex h-7 items-center gap-1.5 rounded-md px-2 whitespace-nowrap hover:bg-[#F5F5F5]";
  return (
    <div
      className={`absolute z-20 flex h-10 -translate-x-1/2 items-center gap-0.5 px-2 text-[13px] font-semibold ${FLOAT}`}
      style={{ left: cx, top: y, ...UAT_FONT, color: INK }}
      onClick={(e) => e.stopPropagation()}
    >
      {NODE_TOOLS.map(({ label, Icon }) => (
        <span key={label} className={item}>
          <Icon size={15} />
          {label}
        </span>
      ))}
      <span className="mx-1.5 h-4 w-px bg-[#E8E8E8]" />
      <span className={iconOnly ? iconBtn : item} title={iconOnly ? "Download Video" : undefined}>
        <Download size={15} />
        {iconOnly ? null : "Download Video"}
      </span>
      <span className={iconOnly ? iconBtn : item} title={iconOnly ? "Favorites" : undefined}>
        <Heart size={15} />
        {iconOnly ? null : "Favorites"}
      </span>
      <span className={iconBtn} title={iconOnly ? "Duplicate" : undefined}>
        <Copy size={15} />
      </span>
      {withDelete ? (
        <button type="button" onClick={onDelete} className="flex size-7 items-center justify-center rounded-md hover:bg-[#F5F5F5]">
          <Trash2 size={15} />
        </button>
      ) : null}
    </div>
  );
}

/* ---------- 右键菜单：纯文字 + 右侧快捷键(照即梦画布右键菜单) ---------- */

export type CtxItem = { label: string; kbd?: string; disabled?: boolean; sub?: boolean; active?: boolean; onClick?: () => void };

export function UatContextMenu({ groups, style, width = 220 }: { groups: CtxItem[][]; style?: CSSProperties; width?: number }) {
  return (
    <div className={`absolute z-40 p-1.5 ${FLOAT}`} style={{ width, ...UAT_FONT, color: INK, ...style }} onClick={(e) => e.stopPropagation()}>
      {groups.map((g, gi) => (
        <div key={gi}>
          {gi > 0 ? <div className="mx-2 my-1 h-px bg-[#EDEDED]" /> : null}
          {g.map((it) => (
            <button
              key={it.label}
              type="button"
              disabled={it.disabled}
              onClick={it.onClick}
              className={`flex h-8 w-full items-center rounded-md px-2.5 text-left text-[14px] ${
                it.disabled ? "cursor-default text-[#260B03]/30" : it.active ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"
              }`}
            >
              <span className="flex-1">{it.label}</span>
              {it.kbd ? <span className={`text-[12px] tracking-wide ${it.disabled ? "text-[#9E9E9E]/50" : "text-[#9E9E9E]"}`}>{it.kbd}</span> : null}
              {it.sub ? <ChevronRight size={14} className="text-[#9E9E9E]" /> : null}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** 节点之间的连线(贝塞尔) */
export function UatWire({ from, to, hot }: { from: [number, number]; to: [number, number]; hot?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = Math.max(40, (x2 - x1) / 2);
  return (
    <svg className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible">
      <path d={`M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`} fill="none" stroke={hot ? "#FF6B3D" : "#BDBDC2"} strokeWidth={hot ? 1.8 : 1.3} />
    </svg>
  );
}
