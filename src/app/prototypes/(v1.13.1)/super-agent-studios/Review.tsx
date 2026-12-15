"use client";

/* 评审版：左侧按旅程的菜单，中间是同一个原型(iframe,1440×900 缩放),下面是功能说明 / 异常情况 / 依据。外壳用中文 */

import { useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { MODULES } from "./scenes";

const W = 1440;
const H = 900;
const ALL = MODULES.flatMap((m) => m.items.map((i) => ({ m, i })));

export function Review() {
  const q = useSearchParams();
  const router = useRouter();
  const cur = ALL.find((x) => x.i.id === q.get("j")) ?? ALL[0]!;
  const scene = cur.i.scenes.find((x) => x.id === q.get("s")) ?? cur.i.scenes[0]!;
  const go = (j: string, s?: string) => router.replace(`?review=1&j=${j}${s ? `&s=${s}` : ""}`, { scroll: false });
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(Math.min(1, el.clientWidth / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const src = `?scene=${scene.id}`;
  return (
    <div className="flex h-dvh bg-[#ECECEF] text-[#1a1a2e]">
      <nav className="w-[260px] shrink-0 overflow-y-auto border-r border-black/[0.06] bg-[#f4f4f6] px-3 pt-5 pb-6">
        <h1 className="px-2 text-[15px] font-semibold">v1.13.1 Super Agent Studios</h1>
        <p className="mt-1 mb-4 px-2 text-[12px] leading-[18px] text-[#5f6070]">四条需求合成一个原型，画面都可以直接点。</p>
        {MODULES.map((m, a) => (
          <section key={m.id} className="mb-2 rounded-xl p-1.5" style={{ background: `${m.color}12` }}>
            <h2 className="flex items-center gap-2 px-2 py-1.5 text-[13px] font-semibold" style={{ color: m.color }}>
              {a + 1} {m.name}
              <span className="ml-auto text-[11px] font-medium opacity-80">{m.req}</span>
            </h2>
            {m.items.map((i, b) => (
              <button key={i.id} type="button" onClick={() => go(i.id)} className={`flex w-full gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] leading-[18px] ${i.id === cur.i.id ? "bg-white font-semibold shadow-[0_1px_2px_rgba(26,26,46,0.08)]" : "hover:bg-white/60"}`}>
                <span className="w-6 shrink-0 text-[12px] text-[#70717f] tabular-nums">{a + 1}.{b + 1}</span>
                {i.title}
              </button>
            ))}
          </section>
        ))}
      </nav>
      <div className="min-w-0 flex-1 overflow-y-auto px-6 pt-4 pb-12">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <h2 className="mr-3 text-[14px] font-semibold">{cur.i.title}</h2>
          {cur.i.scenes.map((x) => (
            <button key={x.id} type="button" onClick={() => go(cur.i.id, x.id)} className={`h-7 rounded-full px-3 text-[12px] font-medium ${x.id === scene.id ? "bg-[#1a1a2e] text-white" : "bg-white ring-1 ring-black/[0.06] hover:bg-white/70"}`}>
              {x.label}
            </button>
          ))}
          <a href={src} target="_blank" className="ml-auto inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#5f6070] hover:bg-white">
            只看界面 <ArrowUpRight size={12} />
          </a>
        </div>
        <div ref={box} className="overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.06]" style={{ height: H * k }}>
          {k ? <iframe key={src} src={src} title={scene.label} style={{ width: W, height: H, transform: `scale(${k})`, transformOrigin: "0 0", border: 0 }} /> : null}
        </div>
        <div className="mt-5 grid gap-8 rounded-xl bg-white p-6 ring-1 ring-black/[0.06] lg:grid-cols-2">
          <List title="功能说明" items={cur.i.feature} />
          <div className="space-y-6">
            <List title="异常情况" items={cur.i.edge} />
            <List title="依据" items={cur.i.refs} />
          </div>
        </div>
      </div>
    </div>
  );
}

const List = ({ title, items }: { title: string; items: string[] }) => (
  <section>
    <h3 className="mb-2 text-[14px] font-semibold">{title}</h3>
    <ol className="space-y-2 text-[13px] leading-[21px]">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2">
          <span className="w-4 shrink-0 text-[#70717f] tabular-nums">{i + 1}.</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  </section>
);
