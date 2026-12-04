"use client";

/* 模块「工作区 · MCP · 其他」(#16 #17 #27 #41 #42 #43 #44 #45 #46 #47)共用的零件。
   只有这个模块的屏幕用。视觉按 design.md §P,和 kit.tsx 保持同一套。 */

import type { CSSProperties, ReactNode } from "react";
import { Box, Check, Folder, FolderKanban, Home, LayoutGrid, Play, Sparkles, UserRound } from "lucide-react";
import { Avatar, Logo, Media, TopRight, Tag, CreditIcon } from "../kit";

/* ---------- 带 Projects / Avatars 的左侧导航(新加的两项带文字，便于看出入口) ---------- */

export type WsNav = "home" | "projects" | "agent" | "canvas" | "3d" | "avatars" | "assets";

export function WsRail({ active, show = ["home", "projects", "agent", "canvas", "3d", "avatars", "assets"] }: { active: WsNav | "none"; show?: WsNav[] }) {
  const all: { k: WsNav; icon: ReactNode; label: string }[] = [
    { k: "home", icon: <Home size={18} />, label: "Home" },
    { k: "projects", icon: <FolderKanban size={18} />, label: "Projects" },
    { k: "agent", icon: <Sparkles size={18} />, label: "Agent" },
    { k: "canvas", icon: <LayoutGrid size={18} />, label: "Canvas" },
    { k: "3d", icon: <Box size={18} />, label: "3D Studio" },
    { k: "avatars", icon: <UserRound size={18} />, label: "Avatars" },
    { k: "assets", icon: <Folder size={18} />, label: "Assets" },
  ];
  return (
    <aside className="flex w-[72px] shrink-0 flex-col items-center border-r border-[#E8E8E8] bg-white py-3">
      <Logo size={30} />
      <div className="mt-4 flex flex-col gap-1">
        {all
          .filter((i) => show.includes(i.k))
          .map((it) => (
            <div key={it.k} className={`flex h-[52px] w-[60px] flex-col items-center justify-center gap-1 rounded-lg ${active === it.k ? "bg-[#FFF1E8] text-[#FF5E1A]" : "text-[#6F6C6C]"}`}>
              {it.icon}
              <span className={`text-[10px] leading-3 font-semibold ${active === it.k ? "text-[#C2410C]" : "text-[#6F6C6C]"}`}>{it.label}</span>
            </div>
          ))}
      </div>
    </aside>
  );
}

/** 页面外框(用 WsRail):顶栏左侧面包屑 / 标题，右侧操作 + 积分头像 */
export function WsPage({ active, title, crumbs, actions, children, noTop }: { active: WsNav | "none"; title?: ReactNode; crumbs?: string[]; actions?: ReactNode; children: ReactNode; noTop?: boolean }) {
  return (
    <div className="flex size-full bg-white text-[#250B03]">
      <WsRail active={active} />
      <main className="relative flex min-w-0 flex-1 flex-col">
        {noTop ? null : (
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[#E8E8E8] px-6">
            {crumbs ? (
              <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
                {crumbs.map((c, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 ? <span className="text-[#9E9E9E]">/</span> : null}
                    <span className={i === crumbs.length - 1 ? "font-semibold text-[#250B03]" : "text-[#6F6C6C]"}>{c}</span>
                  </span>
                ))}
              </div>
            ) : null}
            {title ? <h1 className="text-[18px] font-bold">{title}</h1> : null}
            <div className="ml-auto flex items-center gap-2">
              {actions}
              <TopRight />
            </div>
          </header>
        )}
        <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      </main>
    </div>
  );
}

/* ---------- 设置页外框(Settings 左侧二级菜单) ---------- */

export type SettingsKey = "account" | "workspace" | "members" | "credits" | "memory" | "apps";

export function SettingsShell({ section, children, title, subtitle, actions }: { section: SettingsKey; children: ReactNode; title: string; subtitle?: string; actions?: ReactNode }) {
  const items: { k: SettingsKey; label: string }[] = [
    { k: "account", label: "Account" },
    { k: "workspace", label: "Workspace" },
    { k: "members", label: "Members" },
    { k: "credits", label: "Credits & usage" },
    { k: "memory", label: "Memory" },
    { k: "apps", label: "Connected apps" },
  ];
  return (
    <WsPage active="none" title="Settings">
      <div className="flex size-full">
        <nav className="w-[220px] shrink-0 border-r border-[#E8E8E8] bg-[#FAFAFA] p-3">
          <div className="mb-2 flex items-center gap-2 rounded-lg px-2 py-2">
            <WsMark name="P" color="#250B03" size={28} />
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold">PressLogic</div>
              <div className="text-[11px] text-[#6F6C6C]">Enterprise · 71 members</div>
            </div>
          </div>
          {items.map((i) => (
            <div key={i.k} className={`flex h-9 items-center rounded-md px-2.5 text-[14px] ${section === i.k ? "bg-[#F0F0F0] font-semibold" : "text-[#250B03]/80"}`}>
              {i.label}
            </div>
          ))}
        </nav>
        <div className="min-w-0 flex-1 overflow-hidden px-10 py-8">
          <div className="mx-auto max-w-[820px]">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h2 className="text-[24px] leading-8 font-bold">{title}</h2>
                {subtitle ? <p className="mt-1 text-[14px] text-[#6F6C6C]">{subtitle}</p> : null}
              </div>
              {actions}
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </WsPage>
  );
}

/* ---------- 工作区标识 / 行 ---------- */

export function WsMark({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-lg font-bold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.44 }}>
      {name.slice(0, 1)}
    </span>
  );
}

export function PlanTag({ plan }: { plan: "Ultra" | "Enterprise" | "Free" }) {
  if (plan === "Enterprise") return <span className="inline-flex h-5 items-center rounded bg-[#250B03] px-1.5 text-[11px] font-semibold text-[#FFD08A]">Enterprise</span>;
  if (plan === "Ultra") return <span className="inline-flex h-5 items-center rounded bg-[#F1ECFE] px-1.5 text-[11px] font-semibold text-[#6D3FD8]">Ultra</span>;
  return <Tag>Free</Tag>;
}

export type WsAccess = "admin" | "cap" | "unlimited" | "own";

export const WORKSPACES = [
  /* access:用户在这个空间能看到什么。Owner / Admin 看团队池;Member 有月度额度(Soft / Hard cap)看自己本月剩余;
     Member 没有额度(Unlimited)看不到团队池，只显示 Unlimited。Owner / Admin 另看团队剩余(team)。credits = 自己的额度剩余。 */
  { id: "presslogic", name: "PressLogic", mark: "P", color: "#250B03", plan: "Enterprise" as const, kind: "Team", members: 71, credits: 0, team: 0, access: "unlimited" as WsAccess },
  { id: "mmg", name: "Northwind Studio", mark: "N", color: "#7C5CE6", plan: "Enterprise" as const, kind: "Team", members: 3, credits: 2180, team: 8420, access: "admin" as WsAccess },
  { id: "personal", name: "Alex Chen", mark: "A", color: "#5B6CF0", plan: "Ultra" as const, kind: "Personal", members: 1, credits: 0, team: 0, access: "own" as WsAccess },
];

/* ---------- 勾选框(带顺序编号)/ 分段 / 骨架 ---------- */

export function CheckBox({ checked, n, onClick, className = "" }: { checked?: boolean; n?: number; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!checked}
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] border text-[11px] font-bold tabular-nums ${checked ? "border-[#FF5E1A] bg-[#FF5E1A] text-white" : "border-[#6F6C6C]/60 bg-white/90"} ${className}`}
    >
      {checked ? (n ? n : <Check size={13} strokeWidth={3} />) : null}
    </button>
  );
}

export function Radio({ on }: { on: boolean }) {
  return (
    <span className={`inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${on ? "border-[#FF5E1A]" : "border-[#6F6C6C]/60"}`}>
      {on ? <span className="size-2 rounded-full bg-[#FF5E1A]" /> : null}
    </span>
  );
}

export function Segmented<T extends string>({ options, value, onChange, size = "md" }: { options: { v: T; label: string }[]; value: T; onChange?: (v: T) => void; size?: "sm" | "md" }) {
  return (
    <div className={`inline-flex rounded-md bg-[#F5F5F5] p-0.5 ${size === "sm" ? "h-8" : "h-9"}`}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange?.(o.v)}
          className={`rounded-[6px] px-3 font-semibold whitespace-nowrap ${size === "sm" ? "text-[12px]" : "text-[13px]"} ${value === o.v ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <div className={`animate-pulse rounded-lg bg-[#EDEDED] ${className}`} style={style} />;
}

/* ---------- 素材格 ---------- */

export function AssetTile({
  src,
  video,
  dur,
  name,
  checked,
  n,
  onClick,
  ratio = "1/1",
  loading,
  showCheck = true,
}: {
  src: string;
  video?: boolean;
  dur?: string;
  name?: string;
  checked?: boolean;
  n?: number;
  onClick?: () => void;
  ratio?: string;
  loading?: boolean;
  showCheck?: boolean;
}) {
  return (
    <div className="min-w-0" onClick={onClick}>
      <div className={`relative overflow-hidden rounded-lg ${checked ? "ring-2 ring-[#FF5E1A] ring-offset-1" : ""}`}>
        {loading ? <Skeleton className="w-full" style={{ aspectRatio: ratio }} /> : <Media src={src} ratio={ratio} rounded="rounded-lg" />}
        {showCheck ? <CheckBox checked={checked} n={n} className="absolute top-1.5 left-1.5" /> : null}
        {video && !loading ? (
          <span className="absolute right-1.5 bottom-1.5 inline-flex h-5 items-center gap-1 rounded-full bg-black/55 px-1.5 text-[10px] font-semibold text-white">
            <Play size={9} fill="white" />
            {dur}
          </span>
        ) : null}
      </div>
      {name ? <div className="mt-1 truncate text-[12px] text-[#6F6C6C]">{name}</div> : null}
    </div>
  );
}

/* ---------- MCP:授权 / 登录这类独立页面的底 ---------- */

export function StandalonePage({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex size-full flex-col bg-[#F7F7F7] text-[#250B03]">
      <div className="flex h-16 shrink-0 items-center gap-2 px-8">
        <Logo size={28} />
        <span className="text-[16px] font-bold">BuzzVideo</span>
        <div className="ml-auto flex items-center gap-2 text-[13px] text-[#6F6C6C]">
          <Avatar name="A" size={26} />
          alex@lumea.co
        </div>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center pb-10">{children}</div>
    </div>
  );
}

/** MCP 客户端标识(不点名具体 AI 产品,用通用「AI assistant」) */
export function ClientMark({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#E8E8E8] bg-white text-[#250B03]" style={{ width: size, height: size }}>
      <Sparkles size={size * 0.45} />
    </span>
  );
}

export function CreditsLine({ n, zero }: { n: number; zero?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums ${zero ? "text-[#9E9E9E]" : "text-[#250B03]"}`}>
      <CreditIcon size={13} />
      {n.toLocaleString("en-US")}
    </span>
  );
}
