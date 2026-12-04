"use client";

/* v1.12.1 反馈修复 · 共用的产品界面零件。
   视觉按 design.md §P(开发给的 BuzzVideo 规范):主文字 #250B03、次要 #6F6C6C、第三级 #9E9E9E、
   边框 #E8E8E8、悬停 #F5F5F5、交互橙 #FF5E1A、危险 #EB502D、成功 #10A239;
   控件圆角 8px,卡片 12px;控件高度 sm 32 / md 36 / lg 40;品牌渐变只用在生成 / 发送 / 升级这类按钮。
   每条需求的界面(screens/sNN.tsx)都用这些零件拼，保证 52 屏像同一个产品。
   产品界面里的文字一律英文;下拉一律 DropdownSelect,不用原生 <select>;不用虚线。 */

import type { ReactNode, CSSProperties } from "react";
import {
  Box,
  ChevronLeft,
  CircleHelp,
  Folder,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Minus,
  Mic,
  MessageSquarePlus,
  Music,
  Plus,
  Redo2,
  Search,
  Share2,
  Sparkles,
  Undo2,
  UserRound,
  Video,
  X,
} from "lucide-react";

/* ---------- 颜色 / 常量 ---------- */

export const C = {
  text: "#250B03",
  text2: "#6F6C6C",
  text3: "#9E9E9E",
  border: "#E8E8E8",
  hover: "#F5F5F5",
  light: "#F7F7F7",
  accent: "#FF5E1A",
  coral: "#FF734D",
  danger: "#EB502D",
  dangerStrong: "#C93D1C",
  success: "#10A239",
  warning: "#FFBF00",
};
export const GRAD = "bg-[linear-gradient(135deg,#FFA73C,#FF5255)]";
export const SHADOW_CARD = "shadow-[0_1px_2px_rgb(0_0_0/0.05)]";
export const SHADOW_FLOAT = "shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]";

/** 原型画面固定尺寸(评审外壳按比例缩放;?bare=1 开发原型 / 截图时原尺寸) */
export const FRAME_W = 1280;
export const FRAME_H = 800;

/** 真实素材(BuzzVideo 生成，虚构品牌 LUMEA),照片位置一律用这些，不画渐变块 */
export const MEDIA = {
  serum1: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/8b62d8b4-2c9b-446d-940e-f5fbf5de888c.png",
  serum2: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/7a5407fd-65bd-446e-ba38-6399875a2c08.png",
  serum3: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/dabf4818-495d-4954-94e2-bf1e5f9416f3.png",
  serum4: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/79b4435b-c45c-4426-956d-989b5bcf738d.png",
  serumSquare: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/ea421870-9e10-448b-861b-96b98efe828e.png",
  poster: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-12-03/2f515827-0d71-4f28-bd90-b72651354a09.png",
  puffer: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-01/c10469c1-76d5-4e0a-851f-49eac40df9a6.jpg",
  refA: "https://assets.presslogic.com/buzzvideo/public/2026-07-30/341142771702226944.png",
  refB: "https://assets.presslogic.com/buzzvideo/public/2026-07-30/341144290052857856.png",
  /* 9:16 视频 */
  ugc1: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/926fedc4-2016-4e56-9291-3004d13a01da.mp4",
  ugc2: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/bcb15832-82bc-40c9-b653-e1a4995e648d.mp4",
  snow: "https://assets.presslogic.com/aigc/tasks/videos/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-01/c6b33d4c-c87b-4111-88b1-c5e11f04a94a.mp4",
};

/* ---------- 基础控件 ---------- */

type BtnKind = "primary" | "secondary" | "ghost" | "danger" | "dark";
const BTN_SIZE = { sm: "h-8 px-3 text-[12px] gap-1.5", md: "h-9 px-3.5 text-[14px] gap-1.5", lg: "h-10 px-4 text-[14px] gap-2" } as const;

export function Btn({
  kind = "secondary",
  size = "md",
  icon,
  children,
  onClick,
  disabled,
  className = "",
  title,
}: {
  kind?: BtnKind;
  size?: keyof typeof BTN_SIZE;
  icon?: ReactNode;
  children?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  const look =
    kind === "primary"
      ? `${GRAD} text-white hover:brightness-[1.04]`
      : kind === "danger"
        ? "bg-[#C93D1C] text-white hover:brightness-110"
        : kind === "dark"
          ? "bg-[#250B03] text-white hover:bg-[#3a1a10]"
          : kind === "ghost"
            ? "text-[#250B03] hover:bg-[#F5F5F5]"
            : "border border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]";
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-semibold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/20 disabled:cursor-not-allowed disabled:opacity-40 ${BTN_SIZE[size]} ${look} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconBtn({ children, onClick, title, active, className = "" }: { children: ReactNode; onClick?: () => void; title?: string; active?: boolean; className?: string }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md transition hover:bg-[#F5F5F5] ${active ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#6F6C6C]"} ${className}`}
    >
      {children}
    </button>
  );
}

/** 小标签:中性 / 橙(品牌提示)/ 绿(成功)/ 红(出错)/ 蓝(信息) */
export function Tag({ tone = "neutral", children, className = "" }: { tone?: "neutral" | "orange" | "green" | "red" | "blue"; children: ReactNode; className?: string }) {
  const look = {
    neutral: "bg-[#F5F5F5] text-[#6F6C6C]",
    orange: "bg-[#FFF1E8] text-[#C2410C]",
    green: "bg-[#E9F7EE] text-[#0B7A2B]",
    red: "bg-[#FDECEA] text-[#C93D1C]",
    blue: "bg-[#EAF1FE] text-[#2155C9]",
  }[tone];
  return <span className={`inline-flex h-5 items-center gap-1 rounded px-1.5 text-[11px] font-semibold whitespace-nowrap ${look} ${className}`}>{children}</span>;
}

export function Input({ value, placeholder, icon, className = "", focused }: { value?: string; placeholder?: string; icon?: ReactNode; className?: string; focused?: boolean }) {
  return (
    <div
      className={`flex h-10 items-center gap-2 rounded-md border bg-white px-3 text-[14px] ${focused ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"} ${className}`}
    >
      {icon ? <span className="text-[#9E9E9E]">{icon}</span> : null}
      {value ? <span className="truncate text-[#250B03]">{value}</span> : <span className="truncate text-[#9E9E9E]">{placeholder}</span>}
    </div>
  );
}

/** 开关(交互橙) */
export function Switch({ on, onClick }: { on: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-[#FF5E1A]" : "bg-[#D9D9D9]"}`}>
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

export function CreditIcon({ size = 14 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FF5E1A] font-black leading-none text-white" style={{ width: size, height: size, fontSize: size * 0.62 }}>
      ✦
    </span>
  );
}

export function Credits({ n, className = "" }: { n: number | string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${className}`}>
      <CreditIcon />
      {typeof n === "number" ? n.toLocaleString("en-US") : n}
    </span>
  );
}

/** BuzzVideo logo(渐变方块 + B,原样，不重新设计) */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-lg ${GRAD} font-extrabold text-white`} style={{ width: size, height: size, fontSize: size * 0.5 }}>
      B
    </span>
  );
}

export function Avatar({ name = "M", size = 28, color = "#5B6CF0" }: { name?: string; size?: number; color?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {name.slice(0, 1)}
    </span>
  );
}

/** 图片 / 视频缩略。ratio 如 "9/16"。video 时静音循环播放 */
export function Media({ src, ratio = "9/16", video, className = "", style, rounded = "rounded-lg" }: { src: string; ratio?: string; video?: boolean; className?: string; style?: CSSProperties; rounded?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#F5F5F5] ${rounded} ${className}`} style={{ aspectRatio: ratio, ...style }}>
      {video ? (
        <video src={src} muted loop autoPlay playsInline className="absolute inset-0 size-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  );
}

/* ---------- 浮层 ---------- */

export function Card({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD} ${className}`} style={style}>
      {children}
    </div>
  );
}

/** 浮层菜单(右键菜单 / 下拉菜单) */
export function Menu({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`absolute z-30 min-w-[200px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT} ${className}`} style={style}>
      {children}
    </div>
  );
}
export function MenuItem({ icon, children, kbd, danger, active, onClick }: { icon?: ReactNode; children: ReactNode; kbd?: string; danger?: boolean; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-medium ${active ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"} ${danger ? "text-[#EB502D]" : "text-[#250B03]"}`}
    >
      {icon ? <span className={danger ? "text-[#EB502D]" : "text-[#6F6C6C]"}>{icon}</span> : null}
      <span className="flex-1">{children}</span>
      {kbd ? <span className={`text-[12px] ${danger ? "text-[#EB502D]/60" : "text-[#9E9E9E]"}`}>{kbd}</span> : null}
    </button>
  );
}
export const MenuSep = () => <div className="my-1 h-px bg-[#E8E8E8]" />;

/** 居中弹窗(带遮罩，铺满所在的 frame) */
export function Modal({ title, subtitle, width = 520, onClose, children, footer }: { title: ReactNode; subtitle?: ReactNode; width?: number; onClose?: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
      <div className={`max-h-[92%] overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT} flex flex-col`} style={{ width }}>
        <div className="flex items-start gap-3 px-5 pt-5 pb-3">
          <div className="flex-1">
            <div className="text-[18px] leading-6 font-bold text-[#250B03]">{title}</div>
            {subtitle ? <div className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">{subtitle}</div> : null}
          </div>
          <IconBtn title="Close" onClick={onClose}>
            <X size={16} />
          </IconBtn>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-2 border-t border-[#E8E8E8] px-5 py-3">{footer}</div> : null}
      </div>
    </div>
  );
}

/** 轻提示(画面顶部居中,深色) */
export function Toast({ children, action, tone = "dark", style }: { children: ReactNode; action?: ReactNode; tone?: "dark" | "error" | "success"; style?: CSSProperties }) {
  const look = tone === "error" ? "bg-[#C93D1C]" : tone === "success" ? "bg-[#0B7A2B]" : "bg-[#250B03]";
  return (
    <div className={`absolute left-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-3 rounded-xl pr-2 pl-4 text-[13px] font-medium text-white ${look} ${SHADOW_FLOAT}`} style={{ top: 16, ...style }}>
      {children}
      {action ? <span className="flex h-[30px] items-center rounded-md bg-white/15 px-3 font-semibold">{action}</span> : <span className="w-2" />}
    </div>
  );
}

/* ---------- 产品外框 ---------- */

/** 全站左侧导航(Home / Marketing Agent / Canvas / 3D Studio / Assets),和 UAT 一致的 64px 图标栏 */
export function AppRail({ active }: { active: "home" | "agent" | "canvas" | "3d" | "assets" }) {
  const items = [
    { k: "home", icon: <Home size={18} />, label: "Home" },
    { k: "agent", icon: <Sparkles size={18} />, label: "Agent" },
    { k: "canvas", icon: <LayoutGrid size={18} />, label: "Canvas" },
    { k: "3d", icon: <Box size={18} />, label: "3D Studio" },
    { k: "assets", icon: <Folder size={18} />, label: "Assets" },
  ] as const;
  return (
    <aside className="flex w-[64px] shrink-0 flex-col items-center gap-1 border-r border-[#E8E8E8] bg-white py-3">
      <Logo size={30} />
      <div className="mt-4 flex flex-col gap-1">
        {items.map((it) => (
          <div key={it.k} title={it.label} className={`flex size-10 items-center justify-center rounded-lg ${active === it.k ? "bg-[#FFF1E8] text-[#FF5E1A]" : "text-[#6F6C6C]"}`}>
            {it.icon}
          </div>
        ))}
      </div>
    </aside>
  );
}

/** 顶部右侧:积分 + 帮助 + 头像 */
export function TopRight({ credits = 594135 }: { credits?: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-8 items-center rounded-full border border-[#E8E8E8] bg-white px-3 text-[13px]">
        <Credits n={credits} className="text-[#FF5E1A]" />
      </span>
      <IconBtn title="Help">
        <CircleHelp size={16} />
      </IconBtn>
      <Avatar name="M" size={30} />
    </div>
  );
}

/**
 * Canvas 页面外框:点阵画布 + 顶栏(logo、画布名、Share、撤销重做、积分)+ 左侧工具栏(+ / 素材 / 模板…)+ 底部缩放条。
 * children 绝对定位在画布里(坐标相对画布左上角，画布区约 1280×800)。
 */
export function CanvasShell({ title = "Summer Serum Launch", children, toolbarExtra, saved = "Saved", hideRail }: { title?: string; children?: ReactNode; toolbarExtra?: ReactNode; saved?: string; hideRail?: boolean }) {
  return (
    <div className="relative size-full overflow-hidden bg-[#F7F7F7]" style={{ backgroundImage: "radial-gradient(#D6D6D6 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
      {/* 顶栏 */}
      <div className="absolute inset-x-0 top-0 z-20 flex h-14 items-center gap-2 px-4">
        <Logo size={28} />
        <span className="ml-1 text-[14px] font-semibold text-[#250B03]">{title}</span>
        <span className="text-[12px] text-[#9E9E9E]">{saved}</span>
        <Btn size="sm" kind="secondary" icon={<Share2 size={13} />} className="ml-2">
          Share
        </Btn>
        <IconBtn title="Undo">
          <Undo2 size={15} />
        </IconBtn>
        <IconBtn title="Redo">
          <Redo2 size={15} />
        </IconBtn>
        {toolbarExtra}
        <div className="ml-auto">
          <TopRight />
        </div>
      </div>
      {/* 左侧工具栏 */}
      {hideRail ? null : (
        <div className="absolute top-1/2 left-4 z-20 flex -translate-y-1/2 flex-col gap-1 rounded-xl border border-[#E8E8E8] bg-white p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
          <span className={`flex size-9 items-center justify-center rounded-lg ${GRAD} text-white`}>
            <Plus size={18} />
          </span>
          {[<Folder key="f" size={17} />, <ImageIcon key="i" size={17} />, <Video key="v" size={17} />, <Music key="m" size={17} />, <UserRound key="u" size={17} />].map((ic, i) => (
            <span key={i} className="flex size-9 items-center justify-center rounded-lg text-[#6F6C6C]">
              {ic}
            </span>
          ))}
        </div>
      )}
      {/* 底部缩放条 */}
      <div className="absolute bottom-4 left-1/2 z-20 flex h-9 -translate-x-1/2 items-center gap-1 rounded-lg border border-[#E8E8E8] bg-white px-1.5 text-[12px] text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
        <IconBtn title="Zoom out" className="size-7">
          <Minus size={14} />
        </IconBtn>
        <span className="w-10 text-center tabular-nums">80%</span>
        <IconBtn title="Zoom in" className="size-7">
          <Plus size={14} />
        </IconBtn>
        <span className="px-2 font-semibold">Reset</span>
        <IconBtn title="Fit" className="size-7">
          <Maximize2 size={13} />
        </IconBtn>
      </div>
      {children}
    </div>
  );
}

/**
 * 画布节点:标题在卡片上方(图标 + 名字 + 右侧信息),卡片 12px 圆角白底;选中时交互橙描边。
 * 位置用 x / y(相对画布)。
 */
export function CanvasNode({
  x,
  y,
  w = 220,
  title,
  icon,
  meta,
  selected,
  children,
  className = "",
}: {
  x: number;
  y: number;
  w?: number;
  title: string;
  icon?: ReactNode;
  meta?: ReactNode;
  selected?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`absolute z-10 ${className}`} style={{ left: x, top: y, width: w }}>
      <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
        {icon}
        <span className="truncate">{title}</span>
        {meta ? <span className="ml-auto text-[11px] text-[#9E9E9E]">{meta}</span> : null}
      </div>
      <div className={`overflow-hidden rounded-xl border bg-white ${selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"} shadow-[0_1px_2px_rgb(0_0_0/0.05)]`}>{children}</div>
    </div>
  );
}

/** 节点之间的连线(水平直线,1.5px 灰;hl 时交互橙 2px) */
export function Edge({ x, y, w, hl }: { x: number; y: number; w: number; hl?: boolean }) {
  return <div className="absolute z-[5]" style={{ left: x, top: y, width: w, height: hl ? 2 : 1.5, background: hl ? "#FF5E1A" : "#BDBDBD" }} />;
}

/** 节点下方的 prompt 输入面板(像 UAT 选中节点时出现的那块) */
export function PromptPanel({ x, y, w = 560, prompt, children, footer }: { x: number; y: number; w?: number; prompt: ReactNode; children?: ReactNode; footer?: ReactNode }) {
  return (
    <div className={`absolute z-20 rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_FLOAT}`} style={{ left: x, top: y, width: w }}>
      <div className="min-h-[44px] text-[13px] leading-5 text-[#250B03]">{prompt}</div>
      {children}
      <div className="mt-2.5 flex items-center gap-1.5">{footer}</div>
    </div>
  );
}

/** 参数小胶囊(模型 / 比例 / 时长…) */
export function Pill({ children, icon, active, className = "" }: { children: ReactNode; icon?: ReactNode; active?: boolean; className?: string }) {
  return (
    <span className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium whitespace-nowrap ${active ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] bg-white text-[#250B03]"} ${className}`}>
      {icon}
      {children}
    </span>
  );
}

/**
 * Marketing Agent 页面外框:左侧导航栏 + 会话历史栏(New Chat / 搜索 / 历史)+ 中间对话区 + 底部输入框。
 * children 是对话内容;composer 不传时用默认输入框。
 */
export function AgentShell({
  history = DEFAULT_HISTORY,
  activeIndex = 0,
  children,
  composer,
  headerRight,
  title,
  sidebar,
  headerBorder = true,
}: {
  headerBorder?: boolean;
  history?: string[];
  activeIndex?: number;
  children?: ReactNode;
  composer?: ReactNode;
  headerRight?: ReactNode;
  title?: string;
  /** 替换整个历史栏 */
  sidebar?: ReactNode;
}) {
  return (
    <div className="flex size-full bg-white text-[#250B03]">
      <AppRail active="agent" />
      {sidebar ?? (
        <aside className="flex w-[248px] shrink-0 flex-col border-r border-[#E8E8E8] bg-[#FAFAFA]">
          <div className="flex h-12 items-center px-4 text-[13px] font-semibold">History</div>
          <div className="px-3">
            <Btn kind="secondary" size="md" icon={<MessageSquarePlus size={15} />} className="w-full justify-start">
              New Chat
            </Btn>
            <Input placeholder="Search chats..." icon={<Search size={14} />} className="mt-2 h-9" />
          </div>
          <div className="mt-3 min-h-0 flex-1 overflow-hidden px-2">
            {history.map((h, i) => (
              <div key={i} className={`truncate rounded-md px-2.5 py-2 text-[13px] ${i === activeIndex ? "bg-[#F0F0F0] font-semibold" : "text-[#250B03]/80"}`}>
                {h}
              </div>
            ))}
          </div>
        </aside>
      )}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className={`flex h-14 shrink-0 items-center gap-2 px-5 ${headerBorder ? "border-b border-[#E8E8E8]" : ""}`}>
          {title ? (
            <>
              <ChevronLeft size={16} className="text-[#9E9E9E]" />
              <span className="truncate text-[14px] font-semibold">{title}</span>
            </>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            {headerRight}
            <TopRight />
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-[760px] flex-col gap-4 px-6 py-6">{children}</div>
        </div>
        <div className="shrink-0 px-6 pb-5">
          <div className="mx-auto max-w-[760px]">{composer ?? <Composer />}</div>
        </div>
      </main>
    </div>
  );
}

const DEFAULT_HISTORY = ["LUMEA serum 4-shot UGC ad", "Pink serum launch posters", "Summer sale 9:16 video", "Cantonese voiceover script", "Brand kit · LUMEA Skincare", "Holiday gift set campaign"];

/** 用户气泡(右侧灰底) */
export function UserMsg({ children, attachments }: { children: ReactNode; attachments?: string[] }) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      {attachments?.length ? (
        <div className="flex gap-1.5">
          {attachments.map((a, i) => (
            <Media key={i} src={a} ratio="1/1" className="w-14" />
          ))}
        </div>
      ) : null}
      <div className="max-w-[78%] rounded-xl bg-[#F5F5F5] px-3.5 py-2.5 text-[14px] leading-[21px]">{children}</div>
    </div>
  );
}

/** Agent 回复(左侧，带小 logo) */
export function AgentMsg({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Logo size={26} />
      <div className="min-w-0 flex-1 text-[14px] leading-[22px] text-[#250B03]">{children}</div>
    </div>
  );
}

/** 底部输入框:文本 + 附件 + 模式 / Model settings / Auto 开关 + 发送 */
export function Composer({ text, placeholder = "Describe the ad you want to make…", chips, left, right, attachments }: { text?: string; placeholder?: string; chips?: ReactNode; left?: ReactNode; right?: ReactNode; attachments?: ReactNode }) {
  return (
    <div className={`rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_CARD}`}>
      {attachments ? <div className="mb-2 flex gap-2">{attachments}</div> : null}
      <div className={`min-h-[44px] text-[14px] leading-[21px] ${text ? "text-[#250B03]" : "text-[#9E9E9E]"}`}>{text ?? placeholder}</div>
      <div className="mt-2 flex items-center gap-1.5">
        <IconBtn title="Attach">
          <Plus size={16} />
        </IconBtn>
        {left ?? (
          <>
            <Pill icon={<Sparkles size={13} />}>Agent</Pill>
            <Pill>Model settings</Pill>
          </>
        )}
        {chips}
        <div className="ml-auto flex items-center gap-2">
          {right}
          <span className={`flex size-8 items-center justify-center rounded-md ${GRAD} text-white`}>
            <Mic size={15} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** 页面级通用外框(非 Canvas / Agent 的页面，如 Assets、3D Studio、设置) */
export function PageShell({ active, title, children, actions }: { active: "home" | "agent" | "canvas" | "3d" | "assets"; title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex size-full bg-white text-[#250B03]">
      <AppRail active={active} />
      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[#E8E8E8] px-6">
          {title ? <h1 className="text-[18px] font-bold">{title}</h1> : null}
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <TopRight />
          </div>
        </header>
        <div className="relative min-h-0 flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
