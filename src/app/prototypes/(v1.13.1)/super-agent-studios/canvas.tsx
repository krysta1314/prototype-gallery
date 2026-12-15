"use client";

/* 任何方案一键进 Canvas：每一镜是一个节点。没生成的节点不扣积分，可以单独生成或删掉 */

import { useState } from "react";
import { ArrowLeft, Check, Trash2 } from "lucide-react";
import { useStudio } from "./store";
import { Btn, Cr, FOCUS, MakeBtn, Pic, Shimmer } from "./ui";

export function CanvasPage() {
  const { s, go, spend, toast } = useStudio();
  const from = s.cFrom ?? { title: "Untitled", back: null, nodes: [] };
  const [nodes, setNodes] = useState(() => from.nodes.map((n, i) => ({ ...n, id: i, busy: false })));
  const [sel, setSel] = useState<number | null>(null);
  const left = nodes.filter((n) => !n.made);
  const total = left.reduce((a, n) => a + n.cr, 0);
  const run = (ids: number[], cr: number) =>
    spend(cr, "shots", () => {
      setNodes((x) => x.map((n) => (ids.includes(n.id) ? { ...n, busy: true } : n)));
      window.setTimeout(() => setNodes((x) => x.map((n) => (ids.includes(n.id) ? { ...n, busy: false, made: true } : n))), 2600);
    });
  return (
    <div className="relative h-full overflow-auto border-t border-[#E8E8E8] bg-[#F7F7F7]" style={{ backgroundImage: "radial-gradient(#D6D6D6 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
      <div className="sticky top-0 left-0 z-10 flex flex-wrap items-center gap-3 px-5 py-4">
        {from.back ? <Btn icon={<ArrowLeft size={15} />} onClick={() => go(from.back!)}>Back</Btn> : null}
        <h1 className="text-[16px] font-bold">{from.title}</h1>
        <span className="text-[13px] text-[#6F6C6C]" aria-live="polite">{!nodes.length ? "" : left.length ? `${left.length} of ${nodes.length} not made. You only pay for what you make.` : "Everything here is made"}</span>
        {left.length ? <span className="ml-auto"><MakeBtn cr={total} size="md" disabled={nodes.some((n) => n.busy)} onClick={() => run(left.map((n) => n.id), total)}>Make all {left.length}</MakeBtn></span> : null}
      </div>
      {!nodes.length ? (
        <div className="grid place-items-center px-6 pt-[14vh] text-center">
          <p className="text-[20px] leading-7 font-bold">This canvas is empty</p>
          <p className="mt-1 mb-5 max-w-[360px] text-[14px] leading-5 text-[#6F6C6C]">Describe an ad in Super Agent, then open its plan here. Each shot becomes a node you can make on its own.</p>
          <Btn size="lg" kind="dark" onClick={() => go("super")}>Start in Super Agent</Btn>
        </div>
      ) : null}
      <div className="flex w-max items-start px-10 pt-8 pb-16">
        {nodes.map((n, i) => (
          <div key={n.id} className="flex items-start">
            {i ? <span aria-hidden className="mt-[150px] h-[1.5px] w-12 bg-[#BDBDBD]" /> : null}
            <div className="w-[240px]">
              <p className="mb-1.5 flex items-center gap-2 text-[13px] font-medium text-[#6F6C6C]">
                {n.title}
                {n.made ? <Check size={14} className="text-[#10A239]" /> : null}
              </p>
              <div onClick={() => setSel(n.id)} className={`cursor-pointer overflow-hidden rounded-xl border bg-white ${sel === n.id ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}>
                <span className="relative block aspect-[4/5] overflow-hidden bg-[#F5F5F5]">
                  {n.busy ? <Shimmer className="absolute inset-0" /> : <Pic src={n.img} w={500} style={n.made ? undefined : { opacity: 0.35, filter: "grayscale(1)" }} />}
                  {!n.made && !n.busy ? <span className="absolute inset-0 grid place-items-center text-[13px] font-semibold">Not made yet</span> : null}
                </span>
                <p className="px-3 pt-2.5 pb-3 text-[13px] leading-[18px]">{n.desc}</p>
              </div>
              {!n.made ? (
                <div className="mt-2 flex gap-2">
                  <Btn size="sm" className="flex-1" disabled={n.busy} onClick={() => run([n.id], n.cr)}>{n.busy ? "Making" : <>Make <Cr n={n.cr} /></>}</Btn>
                  <button type="button" aria-label={`Delete ${n.title}`} onClick={() => { setNodes((x) => x.filter((y) => y.id !== n.id)); toast("Shot removed"); }} className={`grid size-8 place-items-center rounded-md border border-[#E8E8E8] bg-white text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}><Trash2 size={14} /></button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
