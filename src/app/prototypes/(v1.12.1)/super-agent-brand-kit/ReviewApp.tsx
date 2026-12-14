"use client";

/* v1.12.1 Super Agent · Brand Kit 评审原型外壳(评审原型标准结构):
   左栏按用户旅程分模块(模块色浅底);中间是产品画面(1280×800,按列宽缩放，可直接点);
   画面上方是演示状态切换，下方白底区是 PM 式说明：功能说明 / 异常情况 / 竞品与依据。
   ?j=<条目> 打开某一条，&s=<状态> 打开某个状态;&bare=1 只显示产品画面(开发原型 / 截图用)。
   外壳文字是中文，产品画面里一律英文。 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, ChevronRight, Link2 } from "lucide-react";
import { FRAME_H, FRAME_W } from "../../(v1.12.2)/feedback-fixes/kit";
import { ITEMS, ITEM_BY_ID, MODULES } from "./screens";

function tint(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export default function ReviewApp() {
  const params = useSearchParams();
  const router = useRouter();
  const j = ITEM_BY_ID.has(params.get("j") ?? "") ? (params.get("j") as string) : ITEMS[0].id;
  const bare = params.get("bare") === "1";
  const item = ITEM_BY_ID.get(j)!;
  const states = item.screen.spec.states;
  const sParam = params.get("s");
  const pickState = () => (states.some((s) => s.id === sParam) ? (sParam as string) : states[0].id);
  const [state, setState] = useState(pickState);
  /* 换条目 / 换状态参数时重新取状态(渲染中调整，不用 effect) */
  const routeKey = `${j}|${sParam ?? ""}`;
  const [prevRoute, setPrevRoute] = useState(routeKey);
  if (prevRoute !== routeKey) {
    setPrevRoute(routeKey);
    setState(pickState());
  }

  const go = (id: string, s?: string) => {
    const q = new URLSearchParams();
    q.set("j", id);
    if (s) q.set("s", s);
    if (bare) q.set("bare", "1");
    router.replace(`?${q.toString()}`, { scroll: false });
  };

  const Screen = item.screen.default;
  const frame = <Screen key={j} state={state} setState={setState} />;

  if (bare)
    return (
      // 开发原型铺满整个浏览器窗口(最小 1280×800),和真实产品一样随窗口伸缩
      <div data-shot className="relative h-screen w-screen overflow-hidden bg-white" style={{ minWidth: FRAME_W, minHeight: FRAME_H }}>
        {frame}
      </div>
    );

  return (
    <div className="flex h-screen bg-[#ECECEF] font-[Inter,system-ui,sans-serif] text-[#1a1a2e]">
      <Nav current={j} go={go} />
      <Main j={j} state={state} setState={setState} frame={frame} />
    </div>
  );
}

function Nav({ current, go }: { current: string; go: (id: string) => void }) {
  return (
    <nav className="flex w-[280px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f4f4f6]">
      <header className="px-5 pt-5 pb-3">
        <h1 className="text-[15px] font-semibold">v1.12.1 Super Agent · Brand Kit</h1>
        <p className="mt-1 text-[12px] leading-[18px] text-[#5f6070]">合并 Ryan 稿、onboarding Brand DNA 和 Notion v1.12.1–v1.12.4 里的 Brand Kit 需求。按用户旅程分三段，画面可以直接点。</p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {MODULES.map((m, idx) => (
          <section key={m.key} className="mt-2 rounded-xl p-1.5 first:mt-0" style={{ backgroundColor: tint(m.color, 0.07) }}>
            <div className="flex items-center gap-2 px-2 py-[7px] text-[13px] font-semibold" style={{ color: m.color }}>
              <span className="size-2 shrink-0 rounded-[3px]" style={{ backgroundColor: m.color }} />
              {idx + 1} · {m.label}
            </div>
            <ul className="border-t pt-0.5" style={{ borderColor: tint(m.color, 0.18) }}>
              {ITEMS.filter((i) => i.module === m.key).map((it, n) => {
                const on = it.id === current;
                return (
                  <li key={it.id}>
                    <button
                      type="button"
                      onClick={() => go(it.id)}
                      className={`flex w-full items-start gap-1.5 rounded-lg py-[6px] pr-2 pl-2 text-left text-[13px] leading-[18px] transition-colors ${on ? "bg-white font-semibold text-[#1a1a2e] shadow-[0_1px_2px_rgba(26,26,46,0.08)]" : "text-[#3a3b45] hover:bg-white/60"}`}
                    >
                      <span className="w-7 shrink-0 text-[12px] text-[#8a8b98] tabular-nums">
                        {idx + 1}.{n + 1}
                      </span>
                      <span>
                        {it.title}
                        <span className="block text-[11px] font-normal text-[#8a8b98]">{it.notion}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}

function Main({ j, state, setState, frame }: { j: string; state: string; setState: (s: string) => void; frame: React.ReactNode }) {
  const item = ITEM_BY_ID.get(j)!;
  const m = MODULES.find((x) => x.key === item.module)!;
  const spec = item.screen.spec;
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / FRAME_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [j]);

  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(`${location.origin}${location.pathname}?j=${j}&s=${state}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto">
      <div className="px-6 pt-4 pb-12">
        <div className="mb-3 flex items-center gap-2 text-[13px]">
          <span className="font-semibold" style={{ color: m.color }}>
            {m.label}
          </span>
          <ChevronRight size={13} className="text-[#a0a1ad]" />
          <span className="font-semibold">{item.title}</span>
          <span className="text-[12px] text-[#8a8b98]">{item.notion}</span>
          <button type="button" onClick={copy} className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#5f6070] ring-1 ring-black/[0.06] hover:bg-white">
            {copied ? <Check size={12} /> : <Link2 size={12} />}
            {copied ? "已复制" : "复制链接"}
          </button>
          <a href={`?j=${j}&s=${state}&bare=1`} target="_blank" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#5f6070] ring-1 ring-black/[0.06] hover:bg-white">
            只看界面
            <ArrowUpRight size={12} />
          </a>
        </div>

        {/* 演示状态 */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {spec.states.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setState(s.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${s.id === state ? "bg-[#1a1a2e] text-white" : "bg-white text-[#3a3b45] ring-1 ring-black/[0.06] hover:bg-white/70"}`}
            >
              {i + 1}. {s.label}
            </button>
          ))}
        </div>

        {/* 产品画面 */}
        <div ref={boxRef} className="w-full">
          {scale ? (
            <div className="overflow-hidden rounded-xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.10)] ring-1 ring-black/[0.06]" style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
              <div className="relative overflow-hidden" style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
                {frame}
              </div>
            </div>
          ) : null}
        </div>

        {/* PM 式说明 */}
        <div className="mt-5 rounded-xl bg-white p-6 ring-1 ring-black/[0.06]">
          <div className="grid grid-cols-2 gap-8">
            <Block title="功能说明" items={spec.feature} />
            <Block title="异常情况" items={spec.edge} />
          </div>
          {spec.refs.length ? (
            <div className="mt-6 border-t border-black/[0.06] pt-5">
              <h3 className="mb-3 text-[14px] font-semibold">竞品与依据</h3>
              <div className="grid grid-cols-2 gap-3">
                {spec.refs.map((r) => (
                  <div key={r.name} className="rounded-lg bg-[#f6f6f8] p-3">
                    <div className="text-[13px] font-semibold">{r.name}</div>
                    <p className="mt-1 text-[12px] leading-[19px] text-[#4a4b57]">{r.how}</p>
                    {r.shot ? (
                      <a href={r.shot} target="_blank">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.shot} alt={r.name} className="mt-2 w-full rounded-md ring-1 ring-black/[0.06]" />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Block({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-2.5 text-[14px] font-semibold">{title}</h3>
      <ol className="space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-[21px] text-[#2b2c38]">
            <span className="w-4 shrink-0 text-[#8a8b98] tabular-nums">{i + 1}.</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
