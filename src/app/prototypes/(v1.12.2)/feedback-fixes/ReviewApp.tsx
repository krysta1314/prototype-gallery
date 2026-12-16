"use client";

/* v1.12.2 反馈修复 · 评审原型外壳(结构照评审原型规范):
   左栏按模块分组的需求菜单(模块色浅底 + 分割线,可收起成窄栏);
   中间是这条需求改后的产品画面(1280×800,按列宽缩放，可直接点);
   下方像 Figma 一样把每个演示状态平铺成画面(有专门 Board 的用 Board),不放文字说明。
   网址 ?j=37 打开某一条，&s=<状态> 打开某个状态;&bare=1 只显示产品画面(开发原型 / 截图用)。
   外壳文字是中文(不是产品界面),产品画面里一律英文。 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, ChevronRight, Link2, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { ITEMS, ITEM_BY_ID, MODULES, MODULE_BY_KEY } from "./items";
import { FRAME_H, FRAME_W } from "./kit";
import { SCREENS } from "./screens";

const NAV_KEY = "v1121-feedback:nav-collapsed";

function tint(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export default function ReviewApp() {
  const params = useSearchParams();
  const router = useRouter();
  // 模型选择指引从 #33 拆到 #122 后,旧链接 ?j=33&s=hover… 仍打开同一个画面
  const jParam = params.get("j") === "33" && params.get("s")?.startsWith("hover") ? "122" : (params.get("j") ?? "");
  const j = ITEM_BY_ID.has(jParam) ? jParam : ITEMS[0].id;
  const bare = params.get("bare") === "1";
  const mod = SCREENS[j];
  const states = mod.spec.states;
  const sParam = params.get("s");
  const [state, setStateRaw] = useState(states.some((s) => s.id === sParam) ? (sParam as string) : states[0].id);
  // 换需求时回到该需求的默认状态
  useEffect(() => {
    setStateRaw(states.some((s) => s.id === sParam) ? (sParam as string) : states[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [j]);
  const [nonce, setNonce] = useState(0);
  const setState = (id: string) => setStateRaw(id);

  const go = (id: string) => {
    const q = new URLSearchParams();
    q.set("j", id);
    router.replace(`?${q.toString()}`, { scroll: false });
  };

  const Screen = mod.default;
  const frame = <Screen key={`${j}-${nonce}`} state={state} setState={setState} />;

  if (bare)
    return (
      <div data-shot className="relative overflow-hidden bg-white" style={{ width: FRAME_W, height: FRAME_H }}>
        {frame}
      </div>
    );

  return <Shell j={j} state={state} setState={setState} onReset={() => { setStateRaw(states[0].id); setNonce((n) => n + 1); }} go={go} frame={frame} />;
}

function Shell({ j, state, setState, onReset, go, frame }: { j: string; state: string; setState: (s: string) => void; onReset: () => void; go: (id: string) => void; frame: React.ReactNode }) {
  const item = ITEM_BY_ID.get(j)!;
  const m = MODULE_BY_KEY.get(item.module)!;
  const spec = SCREENS[j].spec;
  const Board = SCREENS[j].Board;
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(NAV_KEY) === "1");
    } catch {
      /* 存储不可用就默认展开 */
    }
  }, []);
  const toggleNav = (v: boolean) => {
    setCollapsed(v);
    try {
      localStorage.setItem(NAV_KEY, v ? "1" : "0");
    } catch {
      /* ignore */
    }
  };

  // 产品画面按列宽缩放
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / FRAME_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(`${location.origin}${location.pathname}?j=${j}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="flex h-screen bg-[#ECECEF] font-[Inter,system-ui,sans-serif] text-[#1a1a2e]">
      {collapsed ? (
        <div className="flex w-12 shrink-0 flex-col items-center border-r border-black/[0.06] bg-[#f4f4f6] pt-4">
          <button type="button" onClick={() => toggleNav(false)} title="展开菜单" className="rounded-md p-1.5 text-[#5f6070] hover:bg-white">
            <PanelLeftOpen size={16} />
          </button>
        </div>
      ) : (
        <Nav current={j} go={go} onCollapse={() => toggleNav(true)} />
      )}

      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-none px-6 pt-4 pb-10">
          {/* 路径行 */}
          <div className="mb-3 flex items-center gap-2 text-[13px]">
            <span className="font-semibold" style={{ color: m.color }}>
              {m.label}
            </span>
            <ChevronRight size={13} className="text-[#a0a1ad]" />
            <span className="font-semibold text-[#1a1a2e]">
              #{j} {item.title}
            </span>
            <button type="button" onClick={copy} className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#5f6070] ring-1 ring-black/[0.06] hover:bg-white">
              {copied ? <Check size={12} /> : <Link2 size={12} />}
              {copied ? "已复制" : "复制链接"}
            </button>
            <a href={`?j=${j}&bare=1`} target="_blank" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#5f6070] ring-1 ring-black/[0.06] hover:bg-white">
              只看界面
              <ArrowUpRight size={12} />
            </a>
          </div>

          {/* 产品画面 */}
          <div ref={boxRef} className="w-full">
            {spec.states.some((s) => s.problem) ? null : (
            <div className="overflow-hidden rounded-xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.10)] ring-1 ring-black/[0.06]" style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
              <div className="relative overflow-hidden" style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
                {frame}
              </div>
            </div>
            )}
          </div>

          {/* 状态平铺(Figma 式):各身份 / 限制 / 状态的界面变体 */}
          {Board ? (
            <div className="mt-4">
              <Board />
            </div>
          ) : null}

          {/* 没有专门 Board 的需求：把每个演示状态平铺成一张张画面(Figma 式),不放文字说明 */}
          {!Board && spec.states.length > 1 ? <StateBoard j={j} /> : null}
        </div>
      </div>
    </div>
  );
}

function Nav({ current, go, onCollapse }: { current: string; go: (id: string) => void; onCollapse: () => void }) {
  const curMod = ITEM_BY_ID.get(current)?.module;
  const [open, setOpen] = useState<Set<string>>(() => new Set(curMod ? [curMod] : []));
  useEffect(() => {
    if (curMod) setOpen((p) => (p.has(curMod) ? p : new Set(p).add(curMod)));
  }, [curMod]);
  const allOpen = MODULES.every((m) => open.has(m.key));
  const rowRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    rowRef.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <nav className="flex w-[280px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f4f4f6]">
      <header className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[15px] font-semibold">v1.12.2 反馈修复 · 评审</h1>
          <button type="button" onClick={onCollapse} title="收起菜单" className="-mr-1.5 rounded-md p-1 text-[#5f6070] hover:bg-white hover:text-[#1a1a2e]">
            <PanelLeftClose size={16} />
          </button>
        </div>
        <p className="mt-1 text-[12px] leading-[18px] text-[#5f6070]">53 条反馈的改后方案，编号对应 Notion「Web端需求列表」。画面可以直接点。</p>
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set(curMod ? [curMod] : []) : new Set(MODULES.map((m) => m.key)))}
          className="mt-2.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#5f6070] ring-1 ring-black/[0.05] hover:bg-white"
        >
          {allOpen ? "收起" : "全部展开"}
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {MODULES.map((m, idx) => {
          const items = ITEMS.filter((i) => i.module === m.key);
          const isOpen = open.has(m.key);
          return (
            <section key={m.key} className="mt-2 rounded-xl p-1.5 first:mt-0" style={{ backgroundColor: tint(m.color, 0.07) }}>
              <button
                type="button"
                onClick={() => setOpen((p) => { const n = new Set(p); if (n.has(m.key)) n.delete(m.key); else n.add(m.key); return n; })}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-[7px] text-left text-[13px] font-semibold hover:bg-white/50"
                style={{ color: m.color }}
              >
                <span className="size-2 shrink-0 rounded-[3px]" style={{ backgroundColor: m.color }} />
                <span className="flex-1">
                  {idx + 1} · {m.label}
                </span>
                {!isOpen ? <span className="text-[12px] font-normal opacity-60">{items.length}</span> : null}
                <ChevronRight size={13} strokeWidth={2.2} className={`shrink-0 opacity-60 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>
              {isOpen ? (
                <ul className="border-t pt-0.5" style={{ borderColor: tint(m.color, 0.18) }}>
                  {items.map((it) => {
                    const on = it.id === current;
                    return (
                      <li key={it.id}>
                        <button
                          ref={on ? rowRef : undefined}
                          type="button"
                          onClick={() => go(it.id)}
                          title={it.title}
                          className={`flex w-full items-start gap-1.5 rounded-lg py-[6px] pr-2 pl-2 text-left text-[13px] leading-[18px] transition-colors ${on ? "bg-white font-semibold text-[#1a1a2e] shadow-[0_1px_2px_rgba(26,26,46,0.08)]" : "text-[#3a3b45] hover:bg-white/60"}`}
                        >
                          <span className="flex h-[18px] w-[13px] shrink-0 items-center justify-center">{on ? <span className="size-1.5 rounded-full" style={{ backgroundColor: m.color }} /> : null}</span>
                          <span className="w-7 shrink-0 text-[12px] text-[#8a8b98] tabular-nums">{it.id}</span>
                          <span className="line-clamp-2">{it.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>
    </nav>
  );
}

/** 每个演示状态一张画面，按宽度排两列 / 三列;每张都能点(各自独立，从该状态开始) */
function StateBoard({ j }: { j: string }) {
  const mod = SCREENS[j];
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const GAP = 24;
  const states = mod.spec.states.filter((s) => s.board !== false);
  const byProblem = states.some((s) => s.problem);
  // 「问题 → 方案」模式：同一问题的几张方案横排成一组;所有画面同一尺寸(按最多那组的张数算)
  const perGroup = byProblem
    ? Math.min(3, Math.max(1, ...Object.values(states.reduce<Record<string, number>>((m, s) => (s.ui === false ? m : { ...m, [s.problem ?? ""]: (m[s.problem ?? ""] ?? 0) + 1 }), {}))))
    : 0;
  const cols = byProblem ? perGroup : w > 1900 ? 3 : w > 900 ? 2 : 1;
  // 问题模式：画面放大到约 1:1(占宽度 3/4),同组横排、整行可横向滚动
  const scale = w ? (byProblem ? Math.min(1, ((w - 40) * 0.75) / FRAME_W) : (w - GAP * (cols - 1)) / cols / FRAME_W) : 0;
  const groups = byProblem
    ? states.reduce<{ problem: string; items: typeof states }[]>((acc, s) => {
        const p = s.problem ?? "";
        const last = acc[acc.length - 1];
        if (last && last.problem === p) last.items.push(s);
        else acc.push({ problem: p, items: [s] });
        return acc;
      }, [])
    : null;
  return (
    <div ref={ref} className={mod.spec.states.some((s) => s.problem) ? "" : "mt-6"}>
      {scale ? (
        groups ? (
          <div className="space-y-6">
            {groups.map((g) => (
              <section key={g.problem} className="rounded-2xl bg-[#E9E9EF] p-5 ring-1 ring-black/[0.04]">
                <div className="mb-4 flex items-baseline gap-2.5 text-[18px] leading-7">
                  <span className="shrink-0 rounded-md bg-[#FDECEC] px-2 py-0.5 text-[14px] font-semibold text-[#C9372C]">问题</span>
                  <span className="font-semibold text-[#1a1a2e]">{g.problem}</span>
                </div>
                <div className="flex overflow-x-auto pb-2" style={{ columnGap: GAP }}>
                  {g.items.map((s) => s.ui === false ? (
                    <div key={`${j}-${s.id}`} className="flex flex-col gap-3">
                      <div className="flex items-baseline gap-2.5 text-[16px] leading-6 text-[#3d3e4c]">
                        <span className="shrink-0 rounded-md bg-[#E7F6EC] px-2 py-0.5 text-[14px] font-semibold text-[#1E7B43]">方案</span>
                        <span>{s.label}</span>
                      </div>
                      {mod.Snippet ? <mod.Snippet id={s.id} /> : null}
                    </div>
                  ) : (
                    <BoardFrame key={`${j}-${s.id}`} j={j} id={s.id} label={s.label} tag="方案" scale={scale} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: GAP }}>
            {states.map((s, i) => (
              <BoardFrame key={`${j}-${s.id}`} j={j} id={s.id} label={s.label} tag={String(i + 1)} scale={scale} />
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}

function BoardFrame({ j, id, label, tag, scale }: { j: string; id: string; label: string; tag: string; scale: number }) {
  const Screen = SCREENS[j].default;
  const [state, setState] = useState(id);
  return (
    <figure className="shrink-0">
      <figcaption className={`mb-2 flex items-baseline gap-2.5 ${tag === "方案" ? "text-[16px] leading-6 text-[#3d3e4c]" : "text-[12px] text-[#5f6070]"}`}>
        <span className={tag === "方案" ? "shrink-0 rounded-md bg-[#E7F6EC] px-2 py-0.5 text-[14px] font-semibold text-[#1E7B43]" : "font-semibold text-[#1a1a2e] tabular-nums"}>{tag}</span>
        <span className="truncate">{label}</span>
        {state !== id ? (
          <button type="button" onClick={() => setState(id)} className="ml-auto shrink-0 text-[#2f6fed] hover:underline">
            复原
          </button>
        ) : null}
      </figcaption>
      <div className="overflow-hidden rounded-lg bg-white shadow-[0_1px_6px_rgba(26,26,46,0.10)] ring-1 ring-black/[0.06]" style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
        <div className="relative overflow-hidden" style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
          <Screen state={state} setState={setState} />
        </div>
      </div>
    </figure>
  );
}
