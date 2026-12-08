"use client";
/* #47 3D Studio。
   问题 ①（编辑器太复杂、没有新手引导）：方案待讨论，不出界面。
   问题 ②（首页项目和模板在首屏以下，没有提示）：以 UAT 3D Studio 首页为底，只加一个下滑提示。 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, ChevronDown, CircleHelp, FolderOpen, Gift, Home, Search, Sparkles, UserPlus, Workflow } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CreditIcon } from "../kit";

const P1 = "① 编辑器对普通用户太复杂，缺少新手引导";
const P2 = "② 首页的项目和模板在首屏以下，没有下滑提示";

export const spec: ScreenSpec = {
  states: [
    { id: "q1", ui: false, label: "待讨论：编辑器怎么简化、新手引导怎么做，先和 Ryan / 3D 开发对齐范围再出方案。", problem: P1 },
    { id: "home", label: "改后：首屏底部加「My projects & templates」下滑提示", problem: P2 },
    { id: "scrolled", label: "点提示或往下滚：平滑滚到 Projects，提示消失", problem: P2 },
  ],
  feature: [
    "问题 ①（编辑器复杂、没有新手引导）：待讨论，本期不出方案。",
    "问题 ②：3D Studio 首页保持 UAT 现有布局（标题 + 3D 演示场景 + 底部输入框），只在输入框上方正中加一个下滑提示：白底胶囊「My projects & templates」+ 向下箭头，箭头轻微上下浮动，提示下面还有内容。",
    "点提示：页面平滑滚到 Projects 区域。用户自己往下滚超过 40px，提示淡出；滚回顶部再出现。",
    "提示只在首屏看不到 Projects 时出现：屏幕够高、Projects 已经露出来时不显示。",
  ],
  edge: [
    "新用户没有任何项目：提示文案改成「Templates」，点了滚到 Templates。",
    "系统设置了减少动态效果（prefers-reduced-motion）：箭头不浮动，滚动直接跳转。",
  ],
  refs: [
    {
      name: "通用做法（竞品截图待补）",
      how: "首屏被大图占满、下面还有内容时，在首屏底部放一个带向下箭头的提示，点了滚到下一块内容。这里只是常见做法，还没找到即梦 / Higgsfield 的对应截图。",
    },
  ],
};

const A = "/prototypes/feedback-fixes/47";
const PROJECTS = [
  { t: "Puppy Chef Stir-Frying", d: "Dec 1, 14:27", src: null },
  { t: "Desert Highway Speed Run", d: "Dec 1, 14:21", src: `${A}/p2.jpg` },
  { t: "Manhattan Canyon FPV Fli…", d: "Dec 1, 14:19", src: `${A}/p3.jpg` },
  { t: "Luxury Perfume Vertical Pr…", d: "Nov 23, 11:06", src: `${A}/p4.jpg` },
];
const TEMPLATES = [
  "Manhattan Canyon FPV Fli…",
  "Living Room Conversation",
  "Rooftop Vertigo",
  "Luxury Perfume Vertical Pr…",
  "Early Morning Street Jog",
  "Desert Highway Speed Run",
  "Golden Hour Ollie — 180° L…",
  "Minimalist Japandi Living …",
];

/* UAT 左侧导航 */
function Sidebar() {
  const items: [ReactNode, string, boolean?][] = [
    [<Home key="h" size={16} />, "Home"],
    [<Sparkles key="a" size={16} />, "Marketing Agent"],
    [<Workflow key="c" size={16} />, "Canvas"],
    [<Box key="3" size={16} />, "3D Studio", true],
    [<FolderOpen key="f" size={16} />, "Assets"],
  ];
  return (
    <aside className="flex w-[228px] shrink-0 flex-col px-3 pt-16 pb-4">
      {items.map(([icon, label, on]) => (
        <div key={label} className={`flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] font-semibold ${on ? "bg-[#F3F1F0] text-[#FF5E1A]" : "text-[#250B03]"}`}>
          {icon}
          {label}
        </div>
      ))}
      <div className="mt-auto space-y-2">
        {[
          ["Share BuzzVideo, Earn Cash", "Up to 50% commission"],
          ["Invite Friends, Earn Rewards", "1500 credits each"],
        ].map(([t, s]) => (
          <div key={t} className="flex items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#FFF1E6,#FDE3D8)] px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="text-[12px] leading-4 font-bold text-[#B23A12]">{t}</div>
              <div className="mt-0.5 text-[11px] text-[#250B03]">{s}</div>
            </div>
            <Gift size={26} className="shrink-0 text-[#C2410C]" strokeWidth={1.5} />
          </div>
        ))}
      </div>
    </aside>
  );
}

function TopBar() {
  return (
    <div className="pointer-events-none absolute top-3 right-4 z-30 flex items-center gap-2.5">
      <span className="inline-flex h-7 items-center gap-1 rounded-full border border-[#E8E8E8] bg-white px-2.5 text-[12px] font-semibold">
        <UserPlus size={13} /> Invite
      </span>
      <span className="inline-flex h-7 items-center gap-1 rounded-full bg-[#FFF1E6] px-2.5 text-[12px] font-semibold text-[#FF5E1A]">
        <CreditIcon size={13} /> 624,862
      </span>
      <CircleHelp size={17} className="text-[#6F6C6C]" />
      <span className="flex size-7 items-center justify-center rounded-full bg-[#250B03] text-[11px] font-bold text-white">M</span>
    </div>
  );
}

function Thumb({ src, ratio }: { src: string | null; ratio: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="w-full object-cover" style={{ aspectRatio: ratio }} />
  ) : (
    <div className="flex w-full flex-col items-center justify-center gap-1.5 bg-[#F1EEEC] text-[11px] text-[#6F6C6C]" style={{ aspectRatio: ratio }}>
      <Box size={18} />
      Preview not rendered
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(state === "scrolled");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ top: state === "scrolled" ? (projectsRef.current?.offsetTop ?? 0) - 96 : 0 });
  }, [state]);

  const goProjects = () => {
    ref.current?.scrollTo({ top: (projectsRef.current?.offsetTop ?? 0) - 96, behavior: "smooth" });
    setState("scrolled");
  };

  return (
    <div className="flex size-full bg-white text-[#250B03]">
      <style>{`@keyframes s47-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}`}</style>
      <Sidebar />
      <main className="relative my-2 mr-2 min-w-0 flex-1 overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#FEF5F0_0%,#EFE3D8_45%,#F3E4D6_100%)]">
        <TopBar />
        <div ref={ref} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 40)} className="size-full overflow-y-auto">
          {/* 首屏：标题 + 3D 演示场景（UAT 原样） */}
          <section className="relative h-[784px] shrink-0">
            <h1 className="pt-[88px] text-center text-[46px] leading-[54px] font-extrabold tracking-[-0.02em]">
              <span className="text-[#F3A15F]">3D Studio:</span> Build the scene,
              <br />
              generate the exact shot
            </h1>
            <p className="mx-auto mt-4 max-w-[440px] text-center text-[14px] leading-5 text-[#6F6C6C]">
              Place your subject, set the camera angle, lens and move in 3D — AI renders the video exactly as framed.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${A}/scene.jpg`} alt="" className="absolute top-[300px] left-1/2 w-[540px] -translate-x-1/2 [mask-image:radial-gradient(ellipse_closest-side,black_55%,transparent)]" />
          </section>

          {/* 首屏以下：Projects + Templates */}
          <section ref={projectsRef} className="px-6 pb-40">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold">Projects</span>
              <span className="text-[12px] text-[#6F6C6C]">4</span>
              <span className="ml-2 inline-flex rounded-lg bg-[#EFE7E1] p-0.5 text-[12px] font-semibold">
                <span className="rounded-md bg-white px-2.5 py-1">My Projects</span>
                <span className="px-2.5 py-1 text-[#9E9E9E]">Team Projects</span>
              </span>
              <span className="ml-auto inline-flex h-8 w-[240px] items-center gap-2 rounded-full bg-white px-3 text-[12px] text-[#9E9E9E]">
                <Search size={13} /> Search my projects
              </span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {PROJECTS.map((p) => (
                <div key={p.t} className="overflow-hidden rounded-xl bg-white">
                  <Thumb src={p.src} ratio="16/10" />
                  <div className="px-3 py-2.5">
                    <div className="truncate text-[12px] font-semibold">{p.t}</div>
                    <div className="mt-0.5 text-[11px] text-[#6F6C6C]">{p.d}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 text-[16px] font-bold">Templates</div>
            <div className="mt-3 grid grid-cols-5 gap-3">
              {TEMPLATES.map((t, i) => (
                <div key={t} className="overflow-hidden rounded-xl bg-white">
                  <Thumb src={`${A}/t${i + 1}.jpg`} ratio="16/10" />
                  <div className="truncate px-3 py-2.5 text-[12px] font-semibold">{t}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Live shot preview（UAT 原样） */}
        <div className="pointer-events-none absolute right-4 bottom-[96px] z-20 w-[170px]">
          <div className="mb-1 flex items-center gap-1 text-[9px] font-bold tracking-wide text-[#6F6C6C]">
            <span className="size-1.5 rounded-full bg-[#FF5255]" /> LIVE SHOT PREVIEW
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${A}/live.jpg`} alt="" className="w-full rounded-lg ring-2 ring-white" />
        </div>

        {/* 新增：下滑提示 */}
        <button
          type="button"
          onClick={goProjects}
          className={`absolute bottom-[100px] left-1/2 z-20 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#E8E8E8] bg-white/90 pr-3 pl-4 text-[13px] font-semibold shadow-[0_4px_16px_rgb(38_11_3/0.08)] backdrop-blur transition-[opacity,transform] duration-300 hover:bg-white ${scrolled ? "pointer-events-none translate-y-2 opacity-0" : "opacity-100"}`}
        >
          My projects & templates
          <ChevronDown size={16} className="text-[#FF5E1A] motion-safe:animate-[s47-nudge_1.6s_ease-in-out_infinite]" />
        </button>

        {/* 底部输入框（UAT 原样） */}
        <div className="absolute inset-x-0 bottom-5 z-20 mx-auto w-[660px]">
          <div className="mb-1 ml-2 text-[11px] text-[#B23A12]">
            Try: <span className="text-[#250B03]">Bowling strike</span>
          </div>
          <div className="flex h-[52px] items-center gap-2 rounded-2xl bg-white pr-2 pl-4 shadow-[0_6px_24px_rgb(38_11_3/0.10)]">
            <span className="flex-1 truncate text-[13px] text-[#9E9E9E]">Describe the scene, characters, action and camera move. Paste or drop reference images…</span>
            <span className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#FFB59A] px-4 text-[13px] font-semibold text-white">
              <Sparkles size={13} /> Create
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
