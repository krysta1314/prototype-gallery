"use client";

/* 产品侧边栏(Monica 2026-12-15):照即梦归位 —— Image / Video / Voiceover / Music / Sound Effects / Avatar 六个入口收进「AI Tools」一页，
   四个工作室一组;Projects / Assets 一组;再往下是创作工具、AI 与连接两组(只用分隔线，不写组名)。行样式、logo、底部邀请卡沿用 v1.12 的 ProductSidebar。
   lg 以上可收起(240 → 64),md–lg 固定只剩图标，md 以下藏起来，由顶栏菜单按钮打开抽屉。 */

import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import { Lightbulb, Mic, PanelLeft, Plug, UserRound, WandSparkles, X, Zap, type LucideProps } from "lucide-react";
import { SidebarPromo } from "../../(v1.12)/ai-tools/app/components/ProductSidebar";
import { useStudio, type Route, type State } from "./store";

type Key =
  | "home" | "super" | "canvas" | "tools"
  | "marketing" | "motion" | "hybrid" | "3d"
  | "projects" | "assets"
  | "brand" | "avatars" | "voice" | "styles"
  | "skills" | "connectors" | "memory";
/** icon = 图标文件名(public/…/nav,前六个是 dev-app 的原件，其余按同样线宽补画);Icon = 线上二级入口同一套的 lucide */
type Entry = { key: Key; label: string; icon?: string; Icon?: ComponentType<LucideProps> };
const GROUPS: { items: Entry[] }[] = [
  {
    items: [
      { key: "home", label: "Home", icon: "home" },
      { key: "super", label: "Super Agent", icon: "marketing-agent" },
      { key: "canvas", label: "Canvas", icon: "canvas" },
      { key: "tools", label: "AI Tools", icon: "ai-tools" },
    ],
  },
  {
    items: [
      { key: "marketing", label: "Marketing Studio", icon: "marketing-studio" },
      { key: "motion", label: "Motion Studio", icon: "motion-studio" },
      { key: "hybrid", label: "Hybrid Reel Studio", icon: "hybrid-reel-studio" },
      { key: "3d", label: "3D Studio", icon: "3d-studio" },
    ],
  },
  {
    items: [
      { key: "projects", label: "Projects", icon: "projects" },
      { key: "assets", label: "Assets", icon: "assets" },
    ],
  },
  {
    items: [
      { key: "brand", label: "Brand Kit", icon: "brand-kit" },
      { key: "avatars", label: "Avatars", Icon: UserRound },
      { key: "voice", label: "Voiceover", Icon: Mic },
      { key: "styles", label: "Styles & effects", Icon: WandSparkles },
    ],
  },
  {
    items: [
      { key: "skills", label: "Skills", Icon: Zap },
      { key: "connectors", label: "Connectors", Icon: Plug },
      { key: "memory", label: "Memory", Icon: Lightbulb },
    ],
  },
];
/** 已有自己原型的入口，直接打开那一页 */
const PAGES: Partial<Record<Key, string>> = { "3d": "/prototypes/3d-studio", brand: "/prototypes/super-agent-brand-kit", skills: "/prototypes/super-agent-skills" };
/** 还没有页面的入口 */
const SOON: Key[] = ["projects", "assets", "avatars", "styles", "connectors", "memory"];
const ON: Partial<Record<Route, Key>> = { home: "home", super: "super", agent: "super", canvas: "canvas", tools: "tools", aitool: "tools", marketing: "marketing", motion: "motion", hybrid: "hybrid" };
/** 营销单项工具两个地方都能进：从哪进的就亮哪一项 */
const activeOf = (s: State): Key => (s.route === "aitool" && s.aiTool === "Voiceover" ? "voice" : s.route === "mtool" ? (s.toolFrom === "tools" ? "tools" : "marketing") : ON[s.route]!);

const RING = "outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]/40";

function Nav({ wide, onDone, footer }: { wide: "always" | "lg" | "never"; onDone?: () => void; footer?: ReactNode }) {
  const { s, go, toast } = useStudio();
  const active = activeOf(s);
  const text = wide === "always" ? "" : wide === "lg" ? "max-lg:hidden" : "hidden";
  const row = wide === "always" ? "gap-3 px-2" : wide === "lg" ? "lg:gap-3 lg:px-2 max-lg:justify-center" : "justify-center";
  const pick = (k: Key) => {
    onDone?.();
    const page = PAGES[k];
    if (page) return void (window.location.href = page);
    if (SOON.includes(k)) return toast(`Opens ${GROUPS.flatMap((g) => g.items).find((x) => x.key === k)!.label}`);
    if (k === "voice") return go("aitool", { aiTool: "Voiceover", aiStart: { type: "audio" }, aiView: null });
    if (k === "canvas") return go("canvas", s.route === "canvas" ? {} : { cFrom: null });
    go(k as Route, k === "super" ? { forced: null } : k === "marketing" ? { mTpl: null, mDialog: null } : {});
  };
  const list = (xs: Entry[]) => (
    <ul className="space-y-0.5">
      {xs.map(({ key, label, icon, Icon }) => {
        const on = key === active;
        return (
          <li key={key}>
            <button
              type="button"
              title={wide === "always" ? undefined : label}
              aria-label={label}
              aria-current={on ? "page" : undefined}
              onClick={() => pick(key)}
              className={`flex h-10 w-full items-center rounded-md text-left text-[14px] font-semibold transition-colors ${RING} ${row} ${on ? "bg-[#F1F1F2] text-[#FF5E1A]" : "text-[#260B03] hover:bg-[#F5F5F5]"}`}
            >
              {Icon ? <Icon className="size-5 shrink-0" strokeWidth={2} /> : <span aria-hidden className="size-5 shrink-0 bg-current" style={{ mask: `url(/prototypes/super-agent-studios/nav/${icon}.svg) center / contain no-repeat` }} />}
              <span className={`truncate ${text}`}>{label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
  return (
    <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {GROUPS.map((g, i) => (
        <div key={i}>
          {i ? <div role="separator" className="mx-2 my-2 h-px bg-[#EDEEF0]" /> : null}
          {list(g.items)}
        </div>
      ))}
      {footer ? <div className="mt-auto pt-2">{footer}</div> : null}
    </nav>
  );
}

const Logo = ({ word = "" }: { word?: string }) => (
  <>
    {/* 官方 logo 原样引用 */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/prototypes/ai-tools/logo.svg" alt="BuzzVideo AI" className="size-9 shrink-0" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/prototypes/ai-tools/logo-wordmark.svg" alt="" aria-hidden className={`h-[15px] w-auto ${word}`} />
  </>
);

export function StudioSidebar() {
  const { s, set, go, toast } = useStudio();
  const open = s.navOpen;
  const toggle = (
    <button type="button" onClick={() => set({ navOpen: !open })} aria-label={open ? "Collapse sidebar" : "Expand sidebar"} title={open ? "Collapse sidebar" : "Expand sidebar"} aria-expanded={open} className={`grid size-8 shrink-0 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F1F1F2] hover:text-[#260B03] max-lg:hidden ${RING}`}>
      <PanelLeft size={18} />
    </button>
  );
  return (
    <aside className={`hidden shrink-0 flex-col bg-[#FAFBFC] px-2 py-5 md:flex md:w-[64px] ${open ? "lg:w-[240px] lg:px-3" : ""}`}>
      <div className={`mb-5 flex items-center gap-2.5 px-0.5 max-lg:justify-center ${open ? "" : "flex-col gap-3"}`}>
        <button type="button" onClick={() => go("home")} aria-label="BuzzVideo AI home" className={`flex min-w-0 items-center gap-2.5 rounded-md ${RING}`}>
          <Logo word={open ? "max-lg:hidden" : "hidden"} />
        </button>
        <span className={open ? "ml-auto" : ""}>{toggle}</span>
      </div>
      <Nav wide={open ? "lg" : "never"} footer={open ? <SidebarPromo onNotice={toast} /> : null} />
    </aside>
  );
}

/** 手机抽屉：同一份导航;Esc / 点遮罩关闭，打开时焦点进来 */
export function StudioDrawer() {
  const { s, set } = useStudio();
  const box = useRef<HTMLDivElement>(null);
  const open = s.drawer;
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("[aria-current]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return set({ drawer: false });
      if (e.key !== "Tab") return;
      const f = [...box.current!.querySelectorAll<HTMLElement>("button")];
      const edge = e.shiftKey ? f[0] : f.at(-1);
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? f.at(-1) : f[0])?.focus();
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      back?.focus();
    };
  }, [open, set]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] md:hidden">
      <div aria-hidden onClick={() => set({ drawer: false })} className="absolute inset-0 bg-[#250B03]/35" />
      <div ref={box} role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 left-0 flex w-[min(300px,86%)] flex-col bg-white px-3 py-4 shadow-[16px_0_48px_rgb(37_11_3/0.18)]">
        <div className="mb-4 flex items-center gap-2.5 px-1">
          <Logo />
          <button type="button" onClick={() => set({ drawer: false })} aria-label="Close menu" className={`ml-auto grid size-10 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${RING}`}>
            <X size={20} />
          </button>
        </div>
        <Nav wide="always" onDone={() => set({ drawer: false })} />
      </div>
    </div>
  );
}
