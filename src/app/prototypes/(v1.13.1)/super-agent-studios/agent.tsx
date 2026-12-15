"use client";

/* #104 其余路径(创意广告 / 复制爆款 / 长视频剪精华 / 主题解说):先给方案和价格，批准才扣积分;方案随时能整套进 Canvas */

import { useState } from "react";
import { ArrowLeft, Check, Download, Pencil, SquareArrowOutUpRight } from "lucide-react";
import { VID } from "./media";
import { MODE, MODES, PLANS, type Beat, type ModeId } from "./data";
import { useProgress, useStudio } from "./store";
import { useStart } from "./home";
import { Btn, CARD, Clip, Cr, FOCUS, MakeBtn, Pic, Pop, Shimmer } from "./ui";

/** 分镜方案：每一镜的说明都能改;价格随镜头数走 */
export function BeatList({ beats, onChange, busy = 0, making, done, editable = true }: { beats: Beat[]; onChange?: (b: Beat[]) => void; busy?: number; making?: boolean; done?: boolean; editable?: boolean }) {
  const [edit, setEdit] = useState<number | null>(null);
  return (
    <ol className="divide-y divide-[#E8E8E8]">
      {beats.map((b, i) => {
        const ready = done || (making && busy * beats.length >= i + 1);
        return (
          <li key={i} className="flex items-start gap-4 py-3">
            <span className="relative block h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5]">
              {making && !ready ? <Shimmer className="absolute inset-0" /> : <Pic src={b.img} w={180} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className="text-[14px] font-semibold">{b.title}</span>
                <span className="text-[12px] text-[#6F6C6C] tabular-nums">{b.t}</span>
              </span>
              {edit === i ? (
                <textarea
                  autoFocus
                  defaultValue={b.desc}
                  aria-label={`Describe ${b.title}`}
                  onBlur={(e) => {
                    onChange?.(beats.map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)));
                    setEdit(null);
                  }}
                  className="mt-1 h-14 w-full resize-none rounded-md border border-[#FF5E1A] px-2 py-1 text-[14px] leading-5 ring-[3px] ring-[#FF5E1A]/12 outline-none"
                />
              ) : (
                <span className="mt-0.5 block text-[14px] leading-5 text-[#6F6C6C]">{b.desc}</span>
              )}
            </span>
            {ready ? (
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0B7A2B]">
                <Check size={15} /> Ready
              </span>
            ) : making ? (
              <span className="text-[13px] text-[#6F6C6C]">Making</span>
            ) : (
              <span className="flex items-center gap-2">
                <Cr n={b.cr} className="text-[13px] text-[#6F6C6C]" />
                {editable && edit !== i ? (
                  <button type="button" aria-label={`Edit ${b.title}`} onClick={() => setEdit(i)} className={`grid size-8 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}>
                    <Pencil size={15} />
                  </button>
                ) : null}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const DONE_VID = { ad: VID.lumRed, clone: VID.lift, highlights: VID.ugcA, explainer: VID.bean } as const;

/* 换了模式就是另一份方案，用 key 重新开始 */
export function AgentPage() {
  const { s } = useStudio();
  return <Plan key={s.agentMode} />;
}

function Plan() {
  const { s, set, go, spend, toast } = useStudio();
  const start = useStart();
  const plan = PLANS[s.agentMode];
  const [beats, setBeats] = useState<Beat[]>(plan.beats);
  const total = beats.reduce((n, b) => n + b.cr, 0);
  const making = s.agentJob === "making";
  const p = useProgress(making, 4200, () => set({ agentJob: "done" }));
  const canvas = () => go("canvas", { cFrom: { title: plan.title, back: "agent", nodes: beats.map((b) => ({ title: b.title, desc: b.desc, img: b.img, cr: b.cr, made: s.agentJob === "done" })) } });

  return (
    <div className="mx-auto max-w-[760px] px-6 pt-6 pb-24">
      <button type="button" onClick={() => go("super")} className={`mb-6 inline-flex items-center gap-1.5 rounded text-[14px] font-medium text-[#6F6C6C] hover:text-[#250B03] ${FOCUS}`}>
        <ArrowLeft size={16} /> Super Agent
      </button>
      <p className="mb-6 ml-auto w-fit max-w-[80%] rounded-xl bg-[#F5F5F5] px-4 py-3 text-[14px] leading-6">{s.text || "A 15s morning-light ad for my vitamin C serum"}</p>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-[14px]">
        <span>
          Making this as <b className="font-semibold">{MODE[s.agentMode].name}</b>
        </span>
        {s.agentJob === "plan" ? (
          <Pop label="Change what to make" width={320} trigger={() => <span className="inline-flex h-7 items-center rounded-md px-2 font-semibold text-[#C2410C] hover:bg-[#FFF6F0]">Change</span>}>
            {(close) =>
              MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    close();
                    start(m.id as ModeId);
                  }}
                  className={`flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left hover:bg-[#F5F5F5] ${FOCUS}`}
                >
                  <span className="flex-1">
                    <span className={`block text-[14px] ${m.id === s.agentMode ? "font-semibold" : "font-medium"}`}>{m.name}</span>
                    <span className="block text-[12px] text-[#6F6C6C]">{m.desc}</span>
                  </span>
                  {m.id === s.agentMode ? <Check size={16} className="mt-0.5 text-[#FF5E1A]" /> : null}
                </button>
              ))
            }
          </Pop>
        ) : null}
      </div>

      <section className={`${CARD} px-5 pt-5 pb-4`}>
        <h1 className="text-[20px] leading-7 font-bold">{plan.title}</h1>
        <p className="mt-0.5 mb-2 text-[14px] text-[#6F6C6C]">{plan.sum}</p>
        <BeatList beats={beats} onChange={setBeats} making={making} busy={p} done={s.agentJob === "done"} />
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#E8E8E8] pt-4">
          <Btn size="lg" icon={<SquareArrowOutUpRight size={15} />} onClick={canvas}>
            Open in Canvas
          </Btn>
          {s.agentJob === "plan" ? (
            <>
              <span className="ml-auto text-[13px] text-[#6F6C6C]">Nothing is charged until you approve</span>
              <MakeBtn cr={total} onClick={() => spend(total, "videos", () => set({ agentJob: "making" }))}>
                Approve & make
              </MakeBtn>
            </>
          ) : making ? (
            <span className="ml-auto text-[14px] text-[#6F6C6C]">Making {Math.min(beats.length, Math.floor(p * beats.length) + 1)} of {beats.length}. You can leave this page.</span>
          ) : (
            <Btn size="lg" kind="dark" className="ml-auto" icon={<Download size={15} />} onClick={() => toast("Download started")}>
              Download
            </Btn>
          )}
        </div>
      </section>
      {s.agentJob === "done" ? (
        <div className={`sas-in mt-4 overflow-hidden rounded-xl bg-black ${s.agentMode === "explainer" ? "aspect-video" : "mx-auto aspect-[9/16] max-w-[320px]"}`}>
          <Clip vid={DONE_VID[s.agentMode]} controls />
        </div>
      ) : null}
    </div>
  );
}
