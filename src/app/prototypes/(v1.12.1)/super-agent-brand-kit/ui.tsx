"use client";

/* v1.12.1 Super Agent · Brand Kit 原型的共用零件。
   外框用最新产品外壳(v1.12 ai-tools / video-gen-modes):ProductSidebar + 白色圆角面板 + ToolsTopBar,Agent 底部是 Marketing Agent 输入框;
   面板里的控件按 design.md §P,复用 v1.12.2 feedback-fixes/kit.tsx。
   这里只放 Brand Kit 专属的东西：侧栏(按 #111 把 Brand Kit 从 My studio 拆成一级入口)、
   Kit 数据、Kit 列表、色块、Logo 标记、Agent 外框和输入框里的 Kit 选择胶囊。
   产品画面里的文字一律英文;品牌用自家虚构品牌 LUMEA,不放真实客户。 */

import { createContext, useContext, useState, type ReactNode } from "react";
import { Check, ChevronDown, FolderKanban, Lock, MessageSquarePlus, MoreHorizontal, Palette, Plus, Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { ProductSidebar } from "../../(v1.12)/ai-tools/app/components/ProductSidebar";
import { ToolsTopBar } from "../../(v1.12)/ai-tools/app/components/ToolsTopBar";
import { Btn, SHADOW_CARD, SHADOW_FLOAT, Tag, Input, MEDIA } from "../../(v1.12.2)/feedback-fixes/kit";


/* ---------- 素材(全部来自素材库，虚构品牌 LUMEA) ---------- */

export const IMG = {
  ...MEDIA,
  presenter: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-07/388269738695909376.jpg",
  amber: "https://assets.presslogic.com/aigc/tasks/images/b2b799ee-144d-4684-b7d7-2735bed6bb3c/2026-12-09/d661ced6-5b44-46fc-8631-d10298bc9b57.jpg",
  poster: "https://assets.presslogic.com/aigc/tasks/images/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-10/24851d4d-1c15-4c59-8924-ba863d155604.jpg",
  sun: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-10/7262ae87-f199-4b44-92cf-80c136d33fe1.jpg",
};

/* ---------- Kit 数据 ---------- */

/** Kit 跟工作区走(Ryan 稿:Team Brand Kits 属于团队工作区;个人空间的 Kit 只有自己能用)。
    kind:team = 团队自己的 Kit;personal = 某个人个人空间里的 Kit(只有自己能用，不能分享到团队);starter = 官方预设，只读。 */
export type Kit = {
  id: string;
  name: string;
  kind: "team" | "personal" | "starter";
  colors: string[];
  by?: string;
  ver?: number;
  locked?: boolean;
  client?: string;
  /** personal Kit 的主人;"me" = 当前用户 */
  owner?: string;
};

export const LUMEA_COLORS = [
  { role: "Primary", hex: "#F2C4C4", name: "Blush" },
  { role: "Secondary", hex: "#C9707D", name: "Rose" },
  { role: "Accent", hex: "#A8B5A0", name: "Sage" },
  { role: "Background", hex: "#FBF4EC", name: "Cream" },
  { role: "Text", hex: "#2B1E1A", name: "Cocoa" },
];

export const KITS: Kit[] = [
  { id: "lumea", name: "LUMEA Skincare", kind: "team", colors: ["#F2C4C4", "#C9707D", "#A8B5A0"], by: "Mia Chen", ver: 4, client: "LUMEA" },
  { id: "pique", name: "Pique Sportswear", kind: "personal", owner: "Leo Wong", colors: ["#111111", "#E4FF3C", "#F2F2F2"], by: "Leo Wong", ver: 2, client: "Pique" },
  { id: "hearth", name: "Hearth & Co. Home", kind: "personal", owner: "me", colors: ["#B5651D", "#F3E7D3", "#3E4A3D"], by: "you", ver: 1, client: "Hearth & Co." },
  { id: "fern", name: "Fern & Fable Tea", kind: "personal", owner: "me", colors: ["#3F5B45", "#E9DFC8", "#C2873E"], by: "you", ver: 3, client: "Fern & Fable" },
  { id: "sola", name: "Sola Sun Care", kind: "team", colors: ["#FFB547", "#FFF4DF", "#1F3A5F"], by: "Ava Park", ver: 6, client: "Sola" },
  { id: "northwind", name: "Northwind Coffee", kind: "team", colors: ["#2B1D16", "#D9A066", "#F4EDE4"], by: "Mia Chen", ver: 3, client: "Northwind" },
  { id: "kiko", name: "Kiko Kids Snacks", kind: "team", colors: ["#FF6B4A", "#FFE066", "#3BB273"], by: "Sam Lee", ver: 2, client: "Kiko" },
  { id: "bloom", name: "Bloom & Bark Pet Co.", kind: "team", colors: ["#7A9E7E", "#F6F1E7", "#2F3A2F"], by: "Ava Park", ver: 1, client: "Bloom & Bark" },
  { id: "mori", name: "Mori Ceramics", kind: "personal", owner: "me", colors: ["#8C8279", "#EFEAE3", "#2E2B28"], by: "you", ver: 2, client: "Mori" },
  { id: "minimal", name: "Clean Minimal", kind: "starter", colors: ["#FFFFFF", "#1A1A1A", "#D9D9D9"] },
  { id: "ugc", name: "Bold UGC", kind: "starter", colors: ["#FFE14D", "#111111", "#FF4D6D"] },
  { id: "editorial", name: "Luxury Editorial", kind: "starter", colors: ["#0E0E0E", "#C8A96A", "#F5F1EA"] },
  { id: "pop", name: "Playful Pop", kind: "starter", colors: ["#7B5CFF", "#FF8AC8", "#FFD84D"] },
];
export const KIT_BY_ID = new Map(KITS.map((k) => [k.id, k]));

/** 字标文字 / 首字母(非 LUMEA 的 Kit 用自己的名字，别都显示 LUMEA) */
export const kitWord = (k: Kit) => k.name.split(/[\s&]+/)[0]!.toUpperCase();
export const kitColors = (k: Kit) =>
  k.id === "lumea" ? LUMEA_COLORS : k.colors.map((hex, i) => ({ role: ["Primary", "Secondary", "Accent"][i] ?? "Extra", hex, name: "" }));

/* ---------- 工作区:个人空间 / 团队空间各看各的 Kit ---------- */

export type KitSection = { title: string; ids: string[] };

/** 团队空间里能看到的 Kit:团队自己的 + 成员从个人空间分享进来的 + 官方预设 */
export function teamSections(): KitSection[] {
  return [
    { title: "Team Brand Kits", ids: KITS.filter((k) => k.kind === "team").map((k) => k.id) },
  ];
}

/** 个人空间:只有自己的 Kit + 官方预设 */
export function personalSections(): KitSection[] {
  return [
    { title: "My Brand Kits", ids: KITS.filter((k) => k.kind === "personal" && k.owner === "me").map((k) => k.id) },
  ];
}

/** 列表里一套 Kit 的副标题 */
export function kitSubtitle(k: Kit, space: "team" | "personal", sharedTo?: string | null) {
  if (k.kind === "starter") return "Read-only · duplicate to edit";
  if (k.kind === "team") return `${k.by}`;
  if (space === "team") return `Shared by ${k.owner === "me" ? "you" : k.owner}`;
  return sharedTo ? `Shared with ${sharedTo}` : "Only you";
}

/* ---------- 小零件 ---------- */

/** 三个色点(列表、胶囊里代表一套 Kit) */
export function Dots({ colors, size = 10 }: { colors: string[]; size?: number }) {
  return (
    <span className="inline-flex shrink-0">
      {colors.slice(0, 3).map((c, i) => (
        <span key={i} className="rounded-full ring-2 ring-white" style={{ width: size, height: size, background: c, marginLeft: i ? -size * 0.3 : 0, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
      ))}
    </span>
  );
}

/** LUMEA 字标(虚构品牌，用衬线字体写出来) */
export function LumeaMark({ size = 22, color = "#2B1E1A", text = "LUMEA" }: { size?: number; color?: string; text?: string }) {
  return (
    <span className="leading-none font-medium" style={{ fontFamily: "'Cormorant Garamond', 'Didot', Georgia, serif", fontSize: size, letterSpacing: size * 0.22, color }}>
      {text}
    </span>
  );
}

/** Logo 方块：棋盘格底表示透明(不用虚线) */
export function LogoTile({ bg, children, w = 160, h = 96, checker }: { bg?: string; children: ReactNode; w?: number | string; h?: number; checker?: boolean }) {
  return (
    <div
      className="flex items-center justify-center overflow-hidden rounded-lg border border-[#E8E8E8]"
      style={{
        width: w,
        height: h,
        backgroundColor: checker ? undefined : bg,
        backgroundImage: checker ? "conic-gradient(#F2F2F2 25%, #fff 0 50%, #F2F2F2 0 75%, #fff 0)" : undefined,
        backgroundSize: checker ? "14px 14px" : undefined,
      }}
    >
      {children}
    </div>
  );
}

/** 品牌色块 + 角色 + hex */
export function Swatch({ hex, role, name, editing }: { hex: string; role: string; name?: string; editing?: boolean }) {
  return (
    <div className="flex w-[104px] flex-col gap-1.5">
      <div className="h-16 rounded-lg" style={{ background: hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
      <div className="text-[12px] leading-4 font-semibold text-[#250B03]">{role}</div>
      {editing ? (
        <div className="flex h-7 items-center rounded-md border border-[#E8E8E8] px-2 text-[12px] tabular-nums text-[#250B03]">{hex}</div>
      ) : (
        <div className="text-[12px] leading-4 text-[#6F6C6C] tabular-nums">
          {name ? `${name} · ` : ""}
          {hex}
        </div>
      )}
    </div>
  );
}

/** 浅灰胶囊(国家 / 语言 / 受众这类标签) */
export function Chip({ children, icon, removable }: { children: ReactNode; icon?: ReactNode; removable?: boolean }) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#F5F5F5] px-3 text-[12px] font-medium text-[#250B03]">
      {icon}
      {children}
      {removable ? <span className="text-[#9E9E9E]">×</span> : null}
    </span>
  );
}

/** 详情页里的分区卡片 */
export function Section({ title, hint, action, children, className = "" }: { title: ReactNode; hint?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-[#E8E8E8] bg-white p-5 ${SHADOW_CARD} ${className}`}>
      <div className="mb-4 flex items-start gap-3">
        <div className="flex-1">
          <h3 className="text-[16px] leading-5 font-semibold text-[#250B03]">{title}</h3>
          {hint ? <p className="mt-1 text-[12px] leading-[18px] text-[#6F6C6C]">{hint}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <div className="mb-2 text-[12px] leading-4 font-semibold text-[#6F6C6C]">{children}</div>;
}

/* ---------- 外框：最新产品外壳(v1.12 ai-tools / video-gen-modes 的 ProductSidebar + ToolsTopBar) ---------- */

export const APPLE_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';

export type RailKey = "home" | "agent" | "canvas" | "brand";

/** 产品外壳：浅灰底 + 侧边栏(直接用 ai-tools 的 ProductSidebar,extraNav 打开 Brand Kit 入口,#111)
    + 白色圆角面板 + 叠在面板顶部的顶栏(ToolsTopBar:Invite / 积分 / 账号) */
/** 完整原型用：外壳侧栏的点击交给 App 处理(切页面 / toast);评审单屏里不传，点了没反应 */
export const ShellCtx = createContext<{ onNav?: (target: string) => void; notify?: (text: string) => void }>({});

export function HomeShell({ active, children, overlay }: { active: RailKey; children: ReactNode; overlay?: ReactNode }) {
  const ctx = useContext(ShellCtx);
  return (
    <div className="relative flex size-full overflow-hidden bg-[#FAFBFC] text-[#250B03]" style={{ fontFamily: APPLE_FONT }}>
      <ProductSidebar extraNav={["brand"]} active={{ nav: active }} onNav={(t) => ctx.onNav?.(t)} onNotice={(t) => ctx.notify?.(t)} />
      <main className="relative m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)]">
        <ToolsTopBar credits={35600} />
        {children}
      </main>
      {overlay}
    </div>
  );
}

/** Brand Kit 页：照线上 Assets 页——大标题 + 右上深色主按钮，下面 My / Team 切换配一句可见范围说明 */
export function BrandPage({
  children,
  actions,
  usage = "Enterprise · shared with the team",
  bare,
  onNew,
  canCreate = true,
  scope,
  onScope,
  scopeNote,
  upsell,
}: {
  children: ReactNode;
  actions?: ReactNode;
  usage?: string | null;
  /** 整页流程(新建)不要页标题栏，跟 Higgsfield 一样只留左上角返回 */
  bare?: boolean;
  onNew?: () => void;
  canCreate?: boolean;
  /** 团队空间才有 My Brand Kits / Team Brand Kits 切换;个人空间不传 */
  scope?: "mine" | "team";
  onScope?: (v: "mine" | "team") => void;
  scopeNote?: string;
  /** 个人空间：标题下方显示权益用量 + 升级入口(替代右上角的用量小字) */
  upsell?: { text: string; cta: string; onClick: () => void };
}) {
  const note = scopeNote ?? (scope === "team" ? "Shared with everyone in Atlas Media Group." : "Private to you — only you can see these.");
  return (
    <HomeShell active="brand">
      {bare ? null : (
        <div className="shrink-0 px-10 pt-[68px]">
          <div className="flex items-center gap-3 pb-2">
            <h1 className="text-[34px] leading-[42px] font-extrabold tracking-[-0.02em]">Brand Kit</h1>
            <div className="ml-auto flex items-center gap-2">
              {usage && !upsell ? <span className="mr-1 text-[12px] text-[#9E9E9E]">{usage}</span> : null}
              {actions}
              {canCreate ? (
                <Btn kind="dark" icon={<Plus size={15} />} onClick={onNew}>
                  New Brand Kit
                </Btn>
              ) : null}
            </div>
          </div>
          {/* 个人空间不显示「Private to you」说明，只有团队空间显示 My / Team 切换和说明 */}
          {scope ? (
          <div className="flex items-center gap-3 pt-3 pb-5">
            {scope ? (
              <div className="flex rounded-lg bg-[#F5F5F5] p-1">
                {(
                  [
                    { v: "mine", label: "My Brand Kits", icon: <Lock size={14} /> },
                    { v: "team", label: "Team Brand Kits", icon: <Users size={14} /> },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => onScope?.(o.v)}
                    className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-semibold transition ${scope === o.v ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgba(37,11,3,0.08)]" : "text-[#6F6C6C] hover:text-[#250B03]"}`}
                  >
                    {o.icon}
                    {o.label}
                  </button>
                ))}
              </div>
            ) : null}
            <span className="text-[12px] text-[#6F6C6C]">{note}</span>
          </div>
          ) : upsell ? (
            <div className="flex items-center gap-1.5 pt-1 pb-5 text-[13px] leading-5">
              <span className="text-[#6F6C6C]">{upsell.text}</span>
              <button type="button" onClick={upsell.onClick} className="font-semibold text-[#FF5E1A] hover:underline">
                {upsell.cta}
              </button>
            </div>
          ) : <div className="pb-5" />}
        </div>
      )}
      <div className="relative mx-10 flex min-h-0 flex-1 overflow-hidden">{children}</div>
    </HomeShell>
  );
}

export type RowMenuItem = "sep" | { label: string; icon?: ReactNode; hint?: string; danger?: boolean; onClick?: () => void };

/** 左侧 Kit 列表：团队空间 Team Brand Kits / Starter styles;个人空间 My Brand Kits / Starter styles */
export function KitList({
  selected,
  onSelect,
  onNew,
  lockedIds = [],
  sections = teamSections(),
  space = "team",
  hideOnlyYou,
  sharedTo,
  canCreate = true,
  menuFor,
  onRename,
  footer,
}: {
  /** 每行悬停出现的「⋯」管理菜单 */
  menuFor?: (k: Kit, startRename: () => void) => RowMenuItem[];
  onRename?: (k: Kit, name: string) => void;
  /** 列表底部的说明 / 入口(如：从个人空间分享 Kit 到团队) */
  footer?: ReactNode;
  selected: string;
  onSelect?: (id: string) => void;
  onNew?: () => void;
  lockedIds?: string[];
  sections?: KitSection[];
  space?: "team" | "personal";
  /** 个人空间：列表副标题不写 Only you */
  hideOnlyYou?: boolean;
  /** 个人空间里某套 Kit 分享到了哪个团队 */
  sharedTo?: (id: string) => string | null;
  /** 没有建 Kit 权限(权限页 Brand Kits = Can view)时不显示 New Brand Kit */
  canCreate?: boolean;
}) {
  const [menu, setMenu] = useState<{ id: string; top: number; left: number } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const row = (k: Kit) => {
    const on = k.id === selected;
    const open = menu?.id === k.id;
    const name = names[k.id] ?? k.name;
    if (renaming === k.id)
      return (
        <div key={k.id} className="flex items-center gap-2.5 rounded-md bg-[#F5F5F5] px-2.5 py-1.5">
          <Dots colors={k.colors} />
          <input
            autoFocus
            defaultValue={name}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={() => setRenaming(null)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setRenaming(null);
              if (e.key === "Enter") {
                const v = e.currentTarget.value.trim();
                if (v && v !== name) {
                  setNames((m) => ({ ...m, [k.id]: v }));
                  onRename?.(k, v);
                }
                setRenaming(null);
              }
            }}
            className="h-8 min-w-0 flex-1 rounded-md border border-[#FF5E1A] bg-white px-2 text-[13px] text-[#250B03] outline-none"
          />
        </div>
      );
    return (
      <div key={k.id} className={`group relative flex items-center rounded-md transition ${on || open ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"}`}>
        <button type="button" onClick={() => onSelect?.(k.id)} className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left">
          <Dots colors={k.colors} />
          <span className="min-w-0 flex-1">
            <span className={`block truncate text-[13px] leading-[18px] ${on ? "font-semibold" : "font-medium"} text-[#250B03]`}>{name}</span>
            {(() => {
              /* 个人空间不写 Only you:本来就只有自己 */
              const sub = kitSubtitle(k, space, sharedTo?.(k.id));
              return hideOnlyYou && sub === "Only you" ? null : <span className="block truncate text-[11px] leading-4 text-[#9E9E9E]">{sub}</span>;
            })()}
          </span>
          {/* 共享信息已写在副标题(Shared by you / Shared with …),行尾不再放头像和人形图标 */}
          {k.locked || lockedIds.includes(k.id) ? <Lock size={12} className={`shrink-0 text-[#6F6C6C] ${menuFor ? "group-hover:hidden" : ""} ${open ? "hidden" : ""}`} /> : null}
        </button>
        {menuFor ? (
          <button
            type="button"
            aria-label={`Manage ${name}`}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu(open ? null : { id: k.id, top: r.bottom + 4, left: r.left });
            }}
            className={`mr-1.5 size-7 shrink-0 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#E8E8E8] hover:text-[#250B03] ${open ? "flex bg-[#E8E8E8] text-[#250B03]" : "hidden group-hover:flex"}`}
          >
            <MoreHorizontal size={15} />
          </button>
        ) : null}
      </div>
    );
  };
  const menuKit = menu ? KIT_BY_ID.get(menu.id) : undefined;
  const menuItems = menuKit && menuFor ? menuFor(menuKit, () => setRenaming(menuKit.id)) : [];
  return (
    <aside className="flex w-[240px] shrink-0 flex-col pr-4">
      <div className="space-y-2 pt-1 pb-3">
        <Input placeholder="Search Brand Kits" icon={<Search size={14} />} className="h-9" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-3">
        {sections.map((sec, i) => (
          <div key={sec.title} className={i ? "mt-3" : ""}>
            {sections.length > 1 ? <div className="px-2.5 pt-2 pb-1.5 text-[12px] font-medium text-[#9E9E9E]">{sec.title}</div> : null}
            {sec.ids.map((id) => row(KIT_BY_ID.get(id)!))}
          </div>
        ))}
        {footer}
      </div>
      {menu && menuItems.length ? (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setMenu(null)} />
          <div style={{ top: menu.top, left: menu.left }} className={`fixed z-40 w-[248px] rounded-xl border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
            {menuItems.map((it, i) =>
              it === "sep" ? (
                <div key={i} className="my-1 h-px bg-[#F0F0F0]" />
              ) : (
                <button
                  key={it.label}
                  type="button"
                  disabled={!it.onClick}
                  onClick={() => {
                    setMenu(null);
                    it.onClick?.();
                  }}
                  className={`flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] enabled:hover:bg-[#F5F5F5] disabled:cursor-default ${it.danger ? "text-[#C93D1C]" : it.onClick ? "text-[#250B03]" : "text-[#9E9E9E]"}`}
                >
                  <span className={`[&>svg]:size-[15px] ${it.danger ? "text-[#C93D1C]" : "text-[#6F6C6C]"}`}>{it.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{it.label}</span>
                    {it.hint ? <span className="block text-[11px] leading-4 text-[#9E9E9E]">{it.hint}</span> : null}
                  </span>
                </button>
              ),
            )}
          </div>
        </>
      ) : null}
    </aside>
  );
}

/* ---------- Super Agent 外框 ---------- */

const PROJECTS = [
  { client: "LUMEA", name: "Holiday campaign" },
  { client: "LUMEA", name: "SPF launch" },
  { client: "Pique", name: "Running shoe teaser" },
  { client: "Hearth & Co.", name: "Candle story" },
];

const PERSONAL_PROJECTS = [
  { client: "Fern & Fable", name: "Winter tea teaser" },
  { client: "Hearth & Co.", name: "Candle story" },
];

/** Super Agent 页面：首页外壳 + 面板里左侧项目 / 会话列表 + 中间对话 + 底部首页同款输入框 */
export function AgentFrame({ title, project, children, composer, overlay, onNewChat, personal }: { title?: string; project?: ReactNode; children?: ReactNode; composer: ReactNode; overlay?: ReactNode; onNewChat?: () => void; personal?: boolean }) {
  const projects = personal ? PERSONAL_PROJECTS : PROJECTS;
  return (
    <HomeShell active="agent">
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[208px] shrink-0 flex-col border-r border-[#ececf1] px-2 pt-4">
          <div className="flex items-center justify-between px-2 pb-2 text-[12px] font-semibold text-[#6F6C6C]">
            Projects
            <Plus size={14} />
          </div>
          {projects.map((p, i) => (
            <div key={p.name} className={`rounded-lg px-2.5 py-2 text-[13px] ${i === 0 ? "bg-[#F5F5F5] font-semibold" : "text-[#250B03]/80"}`}>
              <span className="block truncate">{p.name}</span>
              <span className="block truncate text-[11px] font-normal text-[#9E9E9E]">{p.client}</span>
            </div>
          ))}
          <button type="button" onClick={onNewChat} className="mt-4 flex h-8 items-center gap-2 rounded-lg px-2 text-left text-[12px] font-semibold text-[#6F6C6C] hover:bg-[#F5F5F5]">
            <MessageSquarePlus size={14} />
            New chat
          </button>
        </aside>
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[#ececf1] pr-[520px] pl-5">
            {project}
            {title ? <span className="truncate text-[13px] font-semibold">{title}</span> : null}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-[720px] flex-col gap-4 px-6 py-5">{children}</div>
          </div>
          <div className="shrink-0 px-6 pb-4">
            <div className="relative mx-auto max-w-[720px]">{composer}</div>
          </div>
          {overlay}
        </div>
      </div>
    </HomeShell>
  );
}

/** 对话顶部的项目名(带客户) */
export function ProjectCrumb({ name, client }: { name: string; client?: string }) {
  return (
    <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] text-[#6F6C6C]">
      <FolderKanban size={14} />
      {client ? <span className="font-medium text-[#250B03]">{client}</span> : null}
      {client ? <span>/</span> : null}
      <span>{name}</span>
      <span className="mx-1 text-[#E8E8E8]">|</span>
    </span>
  );
}

const PILL = "inline-flex h-[34px] items-center gap-1.5 rounded-lg border bg-white px-3 text-[13px] font-semibold transition";

/** 输入框里的 Brand Kit 胶囊(和首页输入框的 Marketing Agent / Auto 胶囊同款):有 Kit / 锁定 / 没有 */
export function KitChip({ kit, locked, onClick, open }: { kit?: Kit | null; locked?: boolean; onClick?: () => void; open?: boolean }) {
  const border = open ? "border-[#ff5e1a] bg-[#fffaf7]" : "border-[#ececf1] hover:border-[#ffbd99] hover:bg-[#fffaf7]";
  if (!kit)
    return (
      <button type="button" onClick={onClick} className={`${PILL} ${border} text-[#6a6b7b]`}>
        <Palette size={15} />
        Brand Kit
      </button>
    );
  return (
    <button type="button" onClick={onClick} title={locked ? "Locked by your Admin for this client" : "Brand Kit for this chat"} className={`${PILL} ${border} text-[#250B03]`}>
      <Dots colors={kit.colors} size={9} />
      {kit.name}
      {locked ? <Lock size={12} className="text-[#6F6C6C]" /> : <ChevronDown size={14} className="text-[#9a9bb0]" />}
    </button>
  );
}

const CREATE_CTA = "inline-flex h-10 shrink-0 items-center gap-2 rounded-[14px] bg-gradient-to-b from-[#ff5255] to-[#ffa73c] px-5 text-[15px] font-bold text-white shadow-[0_3px_0_#b65a42]";

/** 首页同款输入框(Marketing Agent / Auto / Create),Kit 胶囊放在 Auto 后面 */
export function BkComposer({ text, chip, popover, refs, onCreate }: { text?: string; chip?: ReactNode; popover?: ReactNode; webOn?: boolean; refs?: ReactNode; onCreate?: () => void }) {
  return (
    <div className="relative rounded-[22px] border border-[#ececf1] bg-white p-3 shadow-[0_20px_50px_rgba(26,26,46,0.12)]">
      {popover}
      {refs ? <div className="mb-2 flex items-center gap-1.5 px-1">{refs}</div> : null}
      <div className={`h-[56px] px-2 pt-1 text-[15px] leading-relaxed ${text ? "text-[#1a1a2e]" : "text-[#9a9bb0]"}`}>{text ?? "Describe your idea or campaign..."}</div>
      <div className="flex items-center gap-2 px-1 pt-1">
        <span className="grid size-9 place-items-center rounded-lg border border-[#ececf1] bg-white text-[#6a6b7b]">
          <Plus size={18} />
        </span>
        <span className={`${PILL} border-[#ececf1] text-[#ff5e1a]`}>
          <Sparkles size={15} />
          Marketing Agent
          <ChevronDown size={14} />
        </span>
        <span className={`${PILL} border-[#ececf1] text-[#6a6b7b]`}>
          <SlidersHorizontal size={15} />
          Auto
        </span>
        {chip}
        <button type="button" onClick={onCreate} disabled={onCreate ? !text : false} className={`${CREATE_CTA} ml-auto disabled:opacity-50`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototypes/homepage/member-sparkle.svg" alt="" className="size-[18px]" />
          Create
        </button>
      </div>
    </div>
  );
}

/** Agent 里一步「已完成 / 进行中」的工作行 */
export function StepRow({ done = true, children, sub }: { done?: boolean; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <span className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full ${done ? "bg-[#E9F7EE] text-[#0B7A2B]" : "bg-[#FFF1E8] text-[#FF5E1A]"}`}>
        {done ? <Check size={11} strokeWidth={3} /> : <span className="size-1.5 animate-pulse rounded-full bg-[#FF5E1A]" />}
      </span>
      <div className="min-w-0 flex-1 text-[13px] leading-5">
        <div className="text-[#250B03]">{children}</div>
        {sub ? <div className="mt-0.5 text-[12px] leading-[18px] text-[#6F6C6C]">{sub}</div> : null}
      </div>
    </div>
  );
}

export { Tag };
