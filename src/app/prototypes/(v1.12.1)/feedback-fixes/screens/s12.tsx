"use client";
/* #12 Canvas 时间轴:Video Combiner 改名 Timeline、进 Add node 菜单;节点内缩略时间轴(视频 / 配音 / 音乐 / 字幕轨);
   配音和片段原声的关系可选;视频比配音短时明确提示并给默认处理;导出失败写原因;「Open full editor」进全屏多轨编辑 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, IconBtn, Media, MEDIA, Tag } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { AddNodeMenu, AudioBody, Board, Node, NODE_ICON, Wire } from "./_canvas";
import { ArrowLeft, CircleAlert, CircleX, Download, Maximize2, Music, Pause, Play, Plus, RotateCw, Scissors, Type } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Timeline 节点 + 缩略时间轴" },
    { id: "menu", label: "入口：Add node 菜单里的 Timeline" },
    { id: "failed", label: "异常：导出失败，写原因 + Retry" },
    { id: "editor", label: "Open full editor：全屏多轨编辑" },
  ],
  feature: [
    "Video Combiner 改名「Timeline」，放进左侧 Add node 菜单的 Edit 分组（标 New），和双击画布、右键 Add node 是同一份清单。",
    "把视频节点、配音节点连到 Timeline → 节点里直接是缩略时间轴：顶部刻度，下面 Video / Voice / Music / Captions 四条轨道，每段写明节点名和起止时间（Shot 1 · 0:00–0:02），合成前就能看清。",
    "接了配音时，下方选择配音和片段原声的关系：Replace（只留配音，默认）/ Mix（混合）/ Background only（原声压低当背景）。",
    "视频总长比配音短时，黄色提示「Video is 2s shorter than the voiceover」，默认「Hold last frame」定格最后一帧补齐，可改 Loop / Slow down / Extend with AI（会花积分，写明多少）/ Trim voiceover；不再静默拼接导致人声重叠。",
    "Music / Captions 轨道点「+ Add music」「+ Add captions」从声音库选音乐、自动生成字幕。",
    "点「Export video」导出成片（不花积分，Extend with AI 除外）；点「Open full editor」进入全屏多轨编辑：排序、裁头尾、转场、字幕、配音、音乐。",
  ],
  edge: [
    "导出失败（某个片段读不出来等）→ 节点标题旁红色「Export failed」，节点里写原因和哪个片段，Retry 只重新导出；未扣积分。",
    "上游片段还在生成 → 对应位置显示灰色占位「Generating…」，Export 按钮置灰并写「Waiting for 1 clip」。",
    "没有接任何视频 → 节点显示「Connect video clips to start」，不显示轨道。",
    "片段比例不一致（如 9:16 和 16:9 混接）→ 提示按第一个片段的比例输出，其余片段自动加边或裁切，可在全屏编辑里改。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布里有时间线节点：把多个片段接进来排成缩略时间线，点进去是全屏剪辑。我们的「画布缩略时间轴 + Open full editor」照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "12-jimeng.png",
    },
    {
      name: "Dreamina AI Canvas",
      how: "选中片段点「新增到時間線」，在时间轴里排序、裁剪、配 AI 音乐，可导出 MP4 / XML / CapCut 草稿。我们轨道里的音乐、导出参照它。",
      url: "https://dreamina.capcut.com/zh-tw/ai-video/ai-canvas-review",
    },
    {
      name: "Krea Nodes",
      how: "没有时间轴，只有 Stitch Videos / Trim 这类单功能节点，拼接后无法预览每段起止——这正是我们要补的。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
      shot: "12-krea.png",
    },
  ],
};

const S1 = { x: 140, y: 96, w: 118 };
const S2 = { x: 140, y: 360, w: 118 };
const VO = { x: 110, y: 630, w: 200 };
const TL = { x: 370, y: 96, w: 870 };

type Fit = "hold" | "loop" | "slow" | "extend" | "trim";
const FITS: { k: Fit; label: string }[] = [
  { k: "hold", label: "Hold last frame" },
  { k: "loop", label: "Loop" },
  { k: "slow", label: "Slow down" },
  { k: "extend", label: "Extend with AI · 20 credits" },
  { k: "trim", label: "Trim voiceover" },
];

export default function Screen({ state, setState }: ScreenProps) {
  const [mode, setMode] = useState<"replace" | "mix" | "bg">("replace");
  const [fit, setFit] = useState<Fit>("hold");
  if (state === "editor") return <Editor onBack={() => setState("default")} />;

  const failed = state === "failed";
  const tlMid = TL.y + 26 + 120;

  return (
    <Board
      title="Flowerscape Spring Reel"
      rail={state === "menu" ? "expanded" : "collapsed"}
      onRailAdd={(k) => (k === "add" ? setState("menu") : null)}
      railMenu={state === "menu" ? <AddNodeMenu title="Add node" active="timeline" style={{ left: 220, top: 170 }} onPick={() => setState("default")} /> : null}
      onBgClick={() => (state === "menu" ? setState("default") : null)}
    >
      <Wire from={[S1.x + S1.w + 6, S1.y + 26 + 105]} to={[TL.x - 6, tlMid]} />
      <Wire from={[S2.x + S2.w + 6, S2.y + 26 + 105]} to={[TL.x - 6, tlMid]} />
      <Wire from={[VO.x + VO.w + 6, VO.y + 26 + 36]} to={[TL.x - 6, tlMid]} />

      <Node {...S1} title="Shot 1" icon={NODE_ICON.video} meta="0:02">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node {...S2} title="Shot 2" icon={NODE_ICON.video} meta="0:05" cardClass={failed ? "!border-[#EB502D]" : ""}>
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node {...VO} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09">
        <AudioBody />
      </Node>

      <Node
        {...TL}
        titleSlot={
          <span className="flex items-center gap-1.5">
            {NODE_ICON.timeline}
            <span>Timeline</span>
            {failed ? <Tag tone="red">Export failed</Tag> : null}
          </span>
        }
        meta="0:09 · 9:16"
        selected={!failed}
        z={20}
      >
        <div className="p-3">
          {/* 播放与导出 */}
          <div className="mb-2 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#250B03] text-white">
              <Play size={13} className="translate-x-px fill-white" />
            </span>
            <span className="text-[12px] text-[#6F6C6C] tabular-nums">0:00 / 0:09</span>
            <div className="ml-auto flex items-center gap-1.5">
              <Btn kind="ghost" size="sm" icon={<Maximize2 size={13} />} onClick={() => setState("editor")}>
                Open full editor
              </Btn>
              <Btn kind="dark" size="sm" icon={<Download size={13} />} onClick={() => setState(failed ? "default" : "failed")}>
                Export video · 0:09
              </Btn>
            </div>
          </div>

          {failed ? (
            <div className="mb-2 flex items-center gap-2.5 rounded-lg border border-[#EB502D]/40 bg-[#FDECEA]/60 px-3 py-2">
              <CircleX size={16} className="shrink-0 text-[#EB502D]" />
              <div className="min-w-0 flex-1 text-[12px] leading-[18px]">
                <span className="font-semibold">Export failed.</span>{" "}Shot 2 · Video couldn&apos;t be loaded. No credits were charged.
              </div>
              <Btn kind="secondary" size="sm" icon={<RotateCw size={13} />} onClick={() => setState("default")}>
                Retry
              </Btn>
            </div>
          ) : null}

          <Tracks failed={failed} labelW={74} />

          {/* 配音与原声 */}
          <div className="mt-3 flex items-center gap-3 border-t border-[#E8E8E8] pt-3">
            <span className="text-[12px] font-semibold text-[#6F6C6C]">Voiceover with the clips&apos; own sound</span>
            <div className="ml-auto grid grid-cols-3 gap-1 rounded-lg bg-[#F5F5F5] p-1">
              {(
                [
                  ["replace", "Replace"],
                  ["mix", "Mix"],
                  ["bg", "Background only"],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMode(k)}
                  className={`h-7 rounded-md px-3 text-[12px] font-semibold whitespace-nowrap ${mode === k ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* 时长不一致 */}
          <div className="mt-3 rounded-lg border border-[#F5D48A] bg-[#FFF9E8] p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold">
              <CircleAlert size={15} className="text-[#D99A00]" />
              Video is 2s shorter than the voiceover
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FITS.map((f) => (
                <button
                  key={f.k}
                  type="button"
                  onClick={() => setFit(f.k)}
                  className={`h-8 rounded-md border px-3 text-[12px] font-medium ${fit === f.k ? "border-[#FF5E1A] bg-white text-[#C2410C]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Node>
    </Board>
  );
}

/* 缩略时间轴(画布节点和全屏编辑器共用) */
function Tracks({ failed, labelW, big }: { failed?: boolean; labelW: number; big?: boolean }) {
  const pct = (s: number) => `${(s / 9) * 100}%`;
  const h = big ? "h-12" : "h-9";
  const Row = ({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) => (
    <div className="flex items-center gap-2">
      <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-[#6F6C6C]" style={{ width: labelW }}>
        <span className="text-[#9E9E9E]">{icon}</span>
        {label}
      </span>
      <div className={`relative ${h} flex-1 rounded-md bg-[#F5F5F5]`}>{children}</div>
    </div>
  );
  return (
    <div className="relative flex flex-col gap-1.5">
      {/* 刻度 */}
      <div className="flex items-center gap-2">
        <span style={{ width: labelW }} />
        <div className="relative h-4 flex-1 text-[10px] text-[#9E9E9E] tabular-nums">
          {[0, 3, 6, 9].map((t) => (
            <span key={t} className={`absolute ${t === 9 ? "-translate-x-full" : t === 0 ? "" : "-translate-x-1/2"}`} style={{ left: pct(t) }}>
              {t}s
            </span>
          ))}
        </div>
      </div>
      <Row label="Video" icon={NODE_ICON.video}>
        <Clip l={0} w={2} src={MEDIA.ugc1} label="Shot 1 · 0:00–0:02" />
        <Clip l={2} w={5} src={MEDIA.ugc2} label="Shot 2 · 0:02–0:07" bad={failed} />
        <div className="absolute inset-y-0.5 flex items-center overflow-hidden rounded border border-[#FFD2B8] bg-[#FFF1E8] px-2 text-[11px] font-medium whitespace-nowrap text-[#C2410C]" style={{ left: `calc(${pct(7)} + 2px)`, width: `calc(${pct(2)} - 4px)` }}>
          Hold last frame
        </div>
      </Row>
      <Row label="Voice" icon={NODE_ICON.audio}>
        <div className="absolute inset-y-0.5 right-0.5 left-0.5 flex items-center gap-2 overflow-hidden rounded bg-[#250B03]/85 px-2 text-[11px] font-medium text-white">
          <span className="flex h-4 items-center gap-[2px]">
            {[6, 10, 14, 8, 12, 16, 9, 13, 7, 11, 15, 8, 12, 6, 10, 14, 9, 12].map((b, i) => (
              <span key={i} className="w-[2px] rounded-full bg-white/70" style={{ height: b }} />
            ))}
          </span>
          Voiceover · Mia clone · 0:00–0:09
        </div>
      </Row>
      <Row label="Music" icon={<Music size={13} />}>
        <button type="button" className="absolute inset-0 flex items-center gap-1 rounded-md border border-[#E8E8E8] bg-white px-2 text-[11px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]">
          <Plus size={12} /> Add music
        </button>
      </Row>
      <Row label="Captions" icon={<Type size={13} />}>
        <button type="button" className="absolute inset-0 flex items-center gap-1 rounded-md border border-[#E8E8E8] bg-white px-2 text-[11px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]">
          <Plus size={12} /> Add captions
        </button>
      </Row>
      {/* 播放头 */}
      <span className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FF5E1A]" style={{ left: `calc(${labelW + 8}px + (100% - ${labelW + 8}px) * ${big ? 0.31 : 0})` }} />
    </div>
  );
}

function Clip({ l, w, src, label, bad }: { l: number; w: number; src: string; label: string; bad?: boolean }) {
  return (
    <div
      className={`absolute inset-y-0.5 flex items-center gap-1.5 overflow-hidden rounded border bg-white pr-2 text-[11px] font-medium whitespace-nowrap ${bad ? "border-[#EB502D] text-[#C93D1C]" : "border-[#E8E8E8] text-[#250B03]"}`}
      style={{ left: `calc(${(l / 9) * 100}% + 2px)`, width: `calc(${(w / 9) * 100}% - 4px)` }}
    >
      <div className="h-full w-7 shrink-0 overflow-hidden">
        <Media src={src} video ratio="9/16" rounded="rounded-none" />
      </div>
      <span className="truncate">{label}</span>
    </div>
  );
}

/* 全屏多轨编辑器 */
function Editor({ onBack }: { onBack: () => void }) {
  const [trans, setTrans] = useState("fade");
  const [playing, setPlaying] = useState(false);
  return (
    <div className="flex size-full flex-col bg-[#F7F7F7] text-[#250B03]">
      <div className="flex h-14 items-center gap-3 border-b border-[#E8E8E8] bg-white px-4">
        <Btn kind="ghost" size="sm" icon={<ArrowLeft size={14} />} onClick={onBack}>
          Back to canvas
        </Btn>
        <span className="h-5 w-px bg-[#E8E8E8]" />
        <span className="text-[15px] font-bold">Flowerscape Spring Reel · Timeline</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[12px] text-[#9E9E9E]">Saved</span>
          <Btn kind="dark" size="md" icon={<Download size={14} />}>
            Export video
          </Btn>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 素材 */}
        <div className="w-[220px] border-r border-[#E8E8E8] bg-white p-3">
          <div className="mb-2 text-[12px] font-semibold text-[#6F6C6C]">From this canvas</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              [MEDIA.ugc1, "Shot 1 · 0:02"],
              [MEDIA.ugc2, "Shot 2 · 0:05"],
            ].map(([src, l]) => (
              <div key={l}>
                <div className="overflow-hidden rounded-lg border border-[#E8E8E8]">
                  <Media src={src} video ratio="9/16" rounded="rounded-none" />
                </div>
                <div className="mt-1 truncate text-[11px] text-[#6F6C6C]">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-[#E8E8E8]">
            <AudioBody h={64} />
          </div>
          <Btn kind="secondary" size="sm" icon={<Music size={13} />} className="mt-3 w-full justify-center">
            Music library
          </Btn>
        </div>

        {/* 预览 */}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 bg-[#EFEFEF]">
          <div className="w-[200px] overflow-hidden rounded-lg shadow-[0_8px_24px_rgb(37_11_3/0.18)]">
            <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
          </div>
          <div className="flex items-center gap-2">
            <IconBtn title={playing ? "Pause" : "Play"} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </IconBtn>
            <span className="text-[12px] text-[#6F6C6C] tabular-nums">0:02.8 / 0:09</span>
          </div>
        </div>

        {/* 属性 */}
        <div className="w-[260px] border-l border-[#E8E8E8] bg-white p-4">
          <div className="mb-3 text-[14px] font-bold">Shot 2 · Video</div>
          <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Trim</div>
          <div className="mb-4 flex gap-2 text-[13px] tabular-nums">
            <span className="flex h-9 flex-1 items-center rounded-md border border-[#E8E8E8] px-2.5">0:00.0</span>
            <span className="flex h-9 flex-1 items-center rounded-md border border-[#E8E8E8] px-2.5">0:05.0</span>
          </div>
          <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Transition in</div>
          <DropdownSelect
            label="Transition"
            size="md"
            value={trans}
            onChange={setTrans}
            options={[
              { value: "none", label: "None" },
              { value: "fade", label: "Fade" },
              { value: "slide", label: "Slide left" },
              { value: "zoom", label: "Zoom in" },
            ]}
          />
          <div className="mt-4 mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Clip sound</div>
          <div className="flex items-center gap-2 text-[12px] text-[#6F6C6C]">
            <div className="relative h-1.5 flex-1 rounded-full bg-[#E8E8E8]">
              <div className="absolute inset-y-0 left-0 w-[20%] rounded-full bg-[#FF5E1A]" />
            </div>
            20%
          </div>
          <Btn kind="secondary" size="sm" icon={<Scissors size={13} />} className="mt-5 w-full justify-center">
            Split at playhead
          </Btn>
        </div>
      </div>

      {/* 多轨 */}
      <div className="border-t border-[#E8E8E8] bg-white px-4 pt-3 pb-4">
        <Tracks labelW={84} big />
      </div>
    </div>
  );
}
