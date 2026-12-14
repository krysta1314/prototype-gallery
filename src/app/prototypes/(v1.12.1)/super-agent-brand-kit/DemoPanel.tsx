"use client";

/* 完整原型右侧的演示控制栏(不属于产品界面，文案用中文):
   切工作区 / 角色 / 权限 / 套餐 / 空状态，一键跳到各个步骤。产品画面本身一个字不动。 */

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type DemoItem = { label: string; active?: boolean; disabled?: boolean; hint?: string; onClick: () => void };
export type DemoGroup = { title: string; note?: ReactNode; layout: "seg" | "list"; items: DemoItem[] };

export function DemoPanel({ groups }: { groups: DemoGroup[] }) {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-9 shrink-0 flex-col items-center gap-2 border-l border-[#E4E4EA] bg-[#F4F4F7] pt-4 text-[12px] font-semibold text-[#4B4B5C] hover:bg-[#EDEDF2]"
        title="展开演示控制"
      >
        <ChevronLeft size={16} />
        <span style={{ writingMode: "vertical-rl" }}>演示控制</span>
      </button>
    );
  return (
    <aside className="flex w-[288px] shrink-0 flex-col border-l border-[#E4E4EA] bg-[#F4F4F7] text-[#1a1a2e]">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[#E4E4EA] px-4">
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-bold">演示控制</div>
          <div className="text-[11px] text-[#7A7A8C]">不属于产品界面，只用来切状态</div>
        </div>
        <button type="button" onClick={() => setOpen(false)} className="grid size-7 place-items-center rounded-md text-[#7A7A8C] hover:bg-[#E6E6EC]" title="收起">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {groups.map((g) => (
          <section key={g.title}>
            <div className="mb-1.5 text-[12px] font-bold text-[#4B4B5C]">{g.title}</div>
            {g.note ? <div className="mb-2 text-[11px] leading-4 text-[#7A7A8C]">{g.note}</div> : null}
            {g.layout === "seg" ? (
              <div className="flex flex-wrap gap-1 rounded-lg bg-[#E6E6EC] p-1">
                {g.items.map((it) => (
                  <button
                    key={it.label}
                    type="button"
                    disabled={it.disabled}
                    title={it.hint}
                    onClick={it.onClick}
                    className={`min-h-7 flex-1 rounded-md px-2 text-[12px] font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 ${it.active ? "bg-white text-[#1a1a2e] shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-[#5A5A6E] hover:bg-white/60"}`}
                  >
                    {it.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-0.5">
                {g.items.map((it) => (
                  <button
                    key={it.label}
                    type="button"
                    disabled={it.disabled}
                    onClick={it.onClick}
                    className={`rounded-md px-2.5 py-1.5 text-left text-[12px] leading-4 transition disabled:cursor-not-allowed disabled:opacity-40 ${it.active ? "bg-white font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "hover:bg-white/70"}`}
                  >
                    {it.label}
                    {it.hint ? <span className="block text-[11px] font-normal text-[#8A8A9C]">{it.hint}</span> : null}
                  </button>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}
