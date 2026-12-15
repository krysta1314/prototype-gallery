"use client";

/* 外壳分两种：
   - 首页 = 官网首页，用最新的站点导航(v1.13 site-nav)。只换三处：Studios 菜单加上新工作室、账号区跟着演示套餐走、首页底部输入框换成会自动分流的 Super Agent 输入框。
   - 其余所有页面(Super Agent / Canvas / AI Tools / 各工作室)= 产品外壳：新侧边栏 + 内缩 8px 的白色面板 + 面板顶部账号条(Monica 2026-12-15:每个 studio 都要有侧边栏)。 */

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { CircleHelp, Gift, UserPlus } from "lucide-react";
import { HEADER, type NavTile, type TopItem } from "../../(v1.13)/site-nav/nav-data";
import { appOf, SiteNavHeader } from "../../(v1.13)/site-nav/SiteNavHeader";
import { APPLE_FONT } from "../../(v1.12)/hybrid-reel/agent/chat/shell";
import { IMG, VID, pic } from "./media";
import { useStudio, type Route, type State } from "./store";
import { TOOLS as APP_TOOLS, type ToolKey } from "../../(v1.12)/ai-tools/app/sidebarMenus";
import { Coin, GateDialog } from "./ui";
import { Home } from "./home";
import { AgentPage } from "./agent";
import { Marketing } from "./marketing";
import { ToolPage } from "./tools";
import { Motion } from "./motion";
import { Hybrid } from "./hybrid";
import { CanvasPage } from "./canvas";
import { AiToolApp, AiTools, SuperPage } from "./aitools";
import { StudioDrawer, StudioSidebar } from "./sidebar";
import { ToolsTopBar } from "../../(v1.12)/ai-tools/app/components/ToolsTopBar";
import "./styles.css";

/* Studios 菜单：新工作室排在 Super Agent 后面，Hybrid Reel Studio 去掉 Coming soon */
const tile = (label: string, href: string, img: string, video?: string): NavTile => ({ label, href, status: "new", img, video, cat: "Video" });
const ROUTES: Record<string, Route> = {
  "/marketing-studio": "marketing",
  "/motion-studio": "motion",
  "/hybrid-reel": "hybrid",
  "/marketing-agent": "super",
  "/canvas": "canvas",
};
const rename = (t: NavTile): NavTile => (t.href === "/marketing-agent" ? { ...t, label: "Super Agent", nav: "Super Agent" } : t);
export const MENU: TopItem[] = HEADER.map((item) => {
  if (item.label === "Agent") return { ...item, heading: { text: "Super Agent", icon: "agent" }, tiles: item.tiles?.map(rename) };
  if (item.label !== "Studios") return item;
  const old = (item.tiles ?? []).map(rename);
  const by = (href: string) => old.filter((t) => t.href === href);
  const hybrid = by("/hybrid-reel").map((t) => ({ ...t, badge: undefined, nav: "Hybrid Reel Studio", img: VID.lumTalk.poster, video: VID.lumTalk.src }));
  const used = new Set(["/marketing-agent", "/hybrid-reel", "/canvas", "/3d-studio"]);
  return {
    ...item,
    tiles: [
      ...by("/marketing-agent"),
      tile("Marketing Studio", "/marketing-studio", pic(IMG.serumBanner, 640)),
      tile("Motion Studio", "/motion-studio", VID.noir.poster, VID.noir.src),
      ...hybrid,
      ...by("/canvas"),
      ...by("/3d-studio"),
      ...old.filter((t) => !used.has(t.href)),
    ],
  };
});

/* narrow：演示栏展开时产品区变窄，收掉次要按钮，头像才不会被挤出去 */
function Account({ narrow }: { narrow: boolean }) {
  const { s, toast } = useStudio();
  const ghost = "grid size-9 place-items-center rounded-full text-[#240A03] transition hover:bg-[#240A03]/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF744D]/50";
  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      {narrow ? null : <button type="button" onClick={() => toast("Invite link copied")} className="hidden h-9 items-center gap-1.5 rounded-full border border-[#240A03]/15 bg-white px-3.5 text-[13.5px] font-bold text-[#240A03] transition hover:bg-[#FFF3EC] lg:inline-flex">
        <UserPlus aria-hidden className="size-4" strokeWidth={2.2} />
        Invite
      </button>}
      <button type="button" onClick={() => toast("Opens Pricing")} aria-label={`${s.credits} credits`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FFF0EA] px-3 text-[14.5px] font-bold text-[#FF5E3A] tabular-nums transition hover:bg-[#FFE4DA]">
        <Coin size={18} />
        {s.credits.toLocaleString("en-US")}
      </button>
      {narrow ? null : <button type="button" onClick={() => toast("Opens rewards")} aria-label="Rewards" className={`${ghost} max-sm:hidden`}>
        <Gift aria-hidden className="size-[22px] text-[#FF5E3A]" strokeWidth={1.9} />
      </button>}
      <span aria-hidden className="mx-0.5 h-5 w-px bg-[#240A03]/15 max-sm:hidden" />
      <button type="button" onClick={() => toast("Opens Help Center")} aria-label="Help" className={`${ghost} max-sm:hidden`}>
        <CircleHelp aria-hidden className="size-[22px]" strokeWidth={1.8} />
      </button>
      <button type="button" onClick={() => toast(`${s.plan} plan`)} aria-label="Account menu" className="grid size-9 place-items-center rounded-full bg-[#240A03] text-[13px] font-bold text-white transition hover:opacity-90">
        M
      </button>
    </div>
  );
}

const PAGE: Record<Route, () => React.ReactNode> = { home: Home, super: SuperPage, tools: AiTools, aitool: AiToolApp, agent: AgentPage, marketing: Marketing, mtool: ToolPage, motion: Motion, hybrid: Hybrid, canvas: CanvasPage };

export function Shell() {
  const { s } = useStudio();
  return (
    <>
      {s.route === "home" ? <SiteShell /> : s.route === "aitool" || s.route === "super" ? <div className="sas-nobar h-dvh min-w-0 flex-1">{s.route === "super" ? <SuperPage /> : <AiToolApp />}</div> : <ProductShell />}
      <StudioDrawer />
      <GateDialog />
    </>
  );
}

function ProductShell() {
  const { s, set, toast } = useStudio();
  const Page = useMemo(() => PAGE[s.route], [s.route]);
  return (
    <div className="sas-nobar flex h-dvh min-w-0 flex-1 overflow-hidden bg-[#FAFBFC] text-[#250B03]" style={{ fontFamily: APPLE_FONT }}>
      <StudioSidebar />
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)] md:m-2 md:rounded-2xl bg-white">
        <div className="relative z-20 h-14 shrink-0">
          <ToolsTopBar credits={s.credits} onMenu={() => set({ drawer: true })} onInvite={() => toast("Invite link copied")} notify={toast} />
        </div>
        <div key={s.route} data-panel-scroll className="relative min-h-0 flex-1 overflow-y-auto">
          <Page />
        </div>
      </main>
    </div>
  );
}

/** 顶栏里的功能 / 模型链接本来打开 v1.12 的独立页面;这里换成在本原型的新外壳里打开，参数照旧带上 */
function inApp(href: string): readonly [Route, Partial<State>] | null {
  const url = appOf(href);
  if (!url?.startsWith("/prototypes/")) return null;
  const u = new URL(url, "http://x");
  const path = u.pathname + u.search;
  const tool = Object.values(APP_TOOLS).find((t) => t.href === path);
  if (tool) return ["aitool", { aiTool: tool.label, aiStart: null, aiView: Object.keys(APP_TOOLS).find((k) => APP_TOOLS[k as ToolKey] === tool) as ToolKey }];
  if (u.pathname !== "/prototypes/video-gen-modes/home") return null;
  const q = Object.fromEntries(u.searchParams);
  if (q.type === "marketing") return ["super", { text: q.prompt ?? "", forced: null, files: [] }];
  return ["aitool", { aiTool: href, aiStart: q, aiView: null }];
}

function SiteShell() {
  const { go, toast } = useStudio();
  const root = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setNarrow(e!.contentRect.width < 1240));
    ro.observe(root.current!);
    return () => ro.disconnect();
  }, []);
  /* 顶栏里指向工作室的链接留在原型内，其余照 site-nav 原来的去向 */
  const grab = (e: MouseEvent) => {
    const href = (e.target as HTMLElement).closest("a")?.getAttribute("href");
    if (!href) return;
    const r = href === "/" ? "home" : ROUTES[href];
    const to = r ? ([r, {}] as const) : inApp(href);
    if (!to) return;
    e.preventDefault();
    e.stopPropagation();
    (document.activeElement as HTMLElement | null)?.blur();
    go(to[0], to[1]);
  };
  return (
    <div ref={root} className="relative min-w-0 flex-1 bg-white text-[#250B03]" style={{ fontFamily: APPLE_FONT }}>
      <div onClickCapture={grab} className="contents">
        <SiteNavHeader menu={MENU} glass mark={false} onLink={(l) => toast(`Opens ${l.label}`)} onAuth={() => {}} account={<Account narrow={narrow} />} />
      </div>
      <main>
        <Home />
      </main>
    </div>
  );
}
