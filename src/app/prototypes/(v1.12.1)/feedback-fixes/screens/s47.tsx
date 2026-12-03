"use client";
/* #47 3D Studio 简化：编辑器默认 Simple 模式，只留镜头预设 + 时长 + 主体 + 一句话 AI 指令，专业参数收进 Advanced;
   首次进入有 3 步引导;应用镜头后有明确反馈和 Undo;3D Studio 首页首屏缩小，露出 My Projects 和 Templates。 */
import { useState } from "react";
import { ArrowUp, ArrowUpFromLine, Box, Clock3, Download, MoveHorizontal, Pause, Pin, Play, Plus, Rotate3d, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Card, GRAD, MEDIA, Tag, Toast } from "../kit";
import { Segmented, WsPage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Simple 模式编辑器" },
    { id: "onboarding", label: "首次进入：3 步引导" },
    { id: "applied", label: "应用镜头后的反馈" },
    { id: "home", label: "3D Studio 首页：露出项目和模板" },
  ],
  feature: [
    "编辑器右上角 Simple / Advanced 切换，默认 Simple。Simple 只有四样：镜头预设、时长、主体、一句话 AI 指令；焦距、关键帧曲线、灯光等专业参数收进 Advanced，切过去不丢设置。",
    "镜头预设 6 个，每个带运动示意图标：Push in / Orbit / Pull out / Pan / Crane up / Static；悬停时视口里预览 2 秒运动轨迹，点击即应用到当前片段。",
    "时长 3s / 5s / 10s 三档；主体用场景里识别出的对象（Bottle / Box / Flowers）点选，镜头围绕主体运动。",
    "底部 AI 指令：输入「slowly orbit the bottle, end on the label」，AI 自动选预设并调参数，结果同样写进时间轴，可再手动改。",
    "应用后时间轴对应片段标出镜头名，顶部 toast「Camera changed: Orbit applied to 0:00–0:05」+ Undo，让用户明确知道改了什么。",
    "首次进入编辑器显示 3 步引导（选镜头 → 选时长和主体 → 预览导出），可跳过，之后在 Help 里重看。",
    "3D Studio 首页：首屏场景展示缩小到原来一半高度，下方直接露出 My Projects 和 Templates，不用往下滚才找到自己的项目。",
  ],
  edge: [
    "场景里没识别出主体：主体一栏显示「Center of scene」，镜头围绕画面中心运动。",
    "AI 指令理解不了（如「make it cooler」）：回复「Try describing the camera move, e.g. push in on the bottle」并给 3 个可点的示例，不改动时间轴。",
    "在 Advanced 里手动改过的参数，切回 Simple 时预设卡片显示「Custom」，不覆盖用户设置。",
    "选中的片段短于所选时长：自动延长片段并提示「Clip extended to 5s」，可 Undo。",
  ],
  refs: [
    {
      name: "即梦（运镜预设）",
      how: "即梦视频生成的运镜控制是一排带动态示意的预设（推近、环绕、拉远、平移、升降等），选一个就能用，不需要理解参数。我们把 3D Studio 的镜头控制简化成同样的预设卡片。已有截图 competitor/J-camera-presets.png。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate", shot: "47-jimeng.png",
    },
    {
      name: "Higgsfield Camera Controls",
      how: "Higgsfield 把几十种电影运镜做成带预览视频的预设库，按名称点选，悬停即预览运动效果。我们预设卡片的悬停预览照这个做。",
      url: "https://higgsfield.ai/camera-controls",
      shot: "47-higgsfield.png",
    },
  ],
};

const PRESETS = [
  { id: "push", label: "Push in", icon: ZoomIn },
  { id: "orbit", label: "Orbit", icon: Rotate3d },
  { id: "pull", label: "Pull out", icon: ZoomOut },
  { id: "pan", label: "Pan", icon: MoveHorizontal },
  { id: "crane", label: "Crane up", icon: ArrowUpFromLine },
  { id: "static", label: "Static", icon: Pin },
];

function Viewport({ preset }: { preset: string }) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-[#1E1A18]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={MEDIA.serumSquare} alt="" className="absolute inset-0 m-auto h-full object-contain" />
      {/* 主体选框 */}
      <div className="absolute top-[22%] left-1/2 h-[62%] w-[22%] -translate-x-1/2 rounded-md border-2 border-[#FF5E1A]">
        <span className="absolute -top-6 left-0 inline-flex h-5 items-center rounded bg-[#FF5E1A] px-1.5 text-[11px] font-semibold text-white">Bottle</span>
      </div>
      {/* 镜头轨迹 */}
      {preset === "orbit" ? (
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <ellipse cx="50" cy="78" rx="30" ry="7" fill="none" stroke="#FF5E1A" strokeWidth="0.5" />
        </svg>
      ) : null}
      <div className="absolute top-3 left-3 flex gap-1.5">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-black/55 px-2 text-[12px] font-medium text-white">
          <Box size={13} /> Camera view
        </span>
      </div>
    </div>
  );
}

function Timeline({ applied }: { applied?: boolean }) {
  return (
    <div className="mt-3 rounded-xl border border-[#E8E8E8] bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-md bg-[#F5F5F5]">
          {applied ? <Pause size={14} /> : <Play size={14} />}
        </span>
        <span className="text-[12px] text-[#6F6C6C] tabular-nums">0:00 / 0:10</span>
        <div className="relative ml-2 h-9 flex-1">
          <div className="absolute inset-y-0 left-0 flex w-1/2 items-center rounded-md bg-[#FFF1EA] px-2 text-[12px] font-semibold text-[#FF5E1A] ring-2 ring-[#FF5E1A]">
            {applied ? "Orbit · 0:00–0:05" : "Clip 1 · 0:00–0:05"}
          </div>
          <div className="absolute inset-y-0 right-0 flex w-[calc(50%-4px)] items-center rounded-md bg-[#F5F5F5] px-2 text-[12px] text-[#6F6C6C]">Clip 2 · Push in · 0:05–0:10</div>
          <div className="absolute -top-1 -bottom-1 left-[2%] w-0.5 rounded bg-[#250B03]" />
        </div>
      </div>
    </div>
  );
}

function Panel({ preset, setPreset, onApply }: { preset: string; setPreset: (p: string) => void; onApply: () => void }) {
  return (
    <aside className="flex w-[320px] shrink-0 flex-col border-l border-[#E8E8E8] bg-white p-4">
      <div className="text-[12px] text-[#6F6C6C]">Clip 1 · 0:00–0:05</div>
      <div className="mt-3 text-[14px] font-semibold">Camera</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {PRESETS.map((p) => {
          const on = preset === p.id;
          const I = p.icon;
          return (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`flex h-[72px] flex-col items-center justify-center gap-1.5 rounded-lg border text-[12px] font-medium ${on ? "border-[#FF5E1A] bg-[#FFF1EA] text-[#FF5E1A]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
            >
              <I size={18} />
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="mt-5 text-[14px] font-semibold">Duration</div>
      <div className="mt-2">
        <Segmented options={[{ v: "3", label: "3s" }, { v: "5", label: "5s" }, { v: "10", label: "10s" }]} value="5" />
      </div>
      <div className="mt-5 text-[14px] font-semibold">Focus on</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Bottle", "Box", "Flowers"].map((s, i) => (
          <span key={s} className={`inline-flex h-8 items-center rounded-lg border px-3 text-[13px] font-medium ${i === 0 ? "border-[#FF5E1A] bg-[#FFF1EA] text-[#FF5E1A]" : "border-[#E8E8E8]"}`}>
            {s}
          </span>
        ))}
      </div>
      <Btn kind="dark" size="lg" className="mt-auto w-full justify-center" onClick={onApply}>
        Apply to clip
      </Btn>
    </aside>
  );
}

function AiBar() {
  return (
    <div className="mt-3 flex h-12 items-center gap-2 rounded-xl border border-[#E8E8E8] bg-white pr-2 pl-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
      <Sparkles size={15} className="text-[#6F6C6C]" />
      <span className="flex-1 text-[14px] text-[#9E9E9E]">Tell AI how the camera should move, e.g. slowly orbit the bottle, end on the label</span>
      <span className={`flex size-8 items-center justify-center rounded-md ${GRAD} text-white`}>
        <ArrowUp size={15} />
      </span>
    </div>
  );
}

function Editor({ state, setState }: ScreenProps) {
  const [preset, setPreset] = useState("orbit");
  const applied = state === "applied";
  return (
    <WsPage
      active="3d"
      crumbs={["3D Studio", "Serum hero scene"]}
      actions={
        <>
          <Segmented options={[{ v: "simple", label: "Simple" }, { v: "adv", label: "Advanced" }]} value="simple" size="sm" />
          <Btn kind="secondary" icon={<Download size={14} />}>
            Export
          </Btn>
        </>
      }
    >
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col bg-[#F7F7F7] p-4">
          <Viewport preset={preset} />
          <Timeline applied={applied} />
          <AiBar />
        </div>
        <Panel preset={preset} setPreset={setPreset} onApply={() => setState("applied")} />
      </div>

      {applied ? (
        <Toast style={{ top: 16 }} action={<span onClick={() => setState("default")}>Undo</span>}>
          Camera changed: Orbit applied to 0:00–0:05
        </Toast>
      ) : null}

      {state === "onboarding" ? (
        <>
          <div className="absolute inset-0 z-30 bg-black/35" />
          {/* 高亮镜头预设区 */}
          <div className="absolute top-[44px] right-[8px] z-40 h-[194px] w-[304px] rounded-xl ring-[3px] ring-[#FF5E1A]" />
          <Card className="absolute top-[70px] right-[332px] z-40 w-[320px] p-4">
            <div className="text-[12px] font-semibold text-[#FF5E1A]">STEP 2 OF 3</div>
            <div className="mt-1 text-[16px] font-semibold">Pick a camera move</div>
            <p className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">Hover a preset to preview it in the scene. Click to use it on the selected clip — no settings needed.</p>
            <div className="mt-4 flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`h-1.5 rounded-full ${i === 1 ? "w-5 bg-[#250B03]" : "w-1.5 bg-[#E8E8E8]"}`} />
              ))}
              <span className="ml-auto text-[13px] font-medium text-[#6F6C6C]" onClick={() => setState("default")}>
                Skip
              </span>
              <Btn kind="dark" size="sm" onClick={() => setState("default")}>
                Next
              </Btn>
            </div>
          </Card>
        </>
      ) : null}
    </WsPage>
  );
}

function Home({ onOpen }: { onOpen: () => void }) {
  const projects = [
    { t: "Serum hero scene", d: "Edited 10 min ago", src: MEDIA.serumSquare },
    { t: "Gift box unboxing", d: "Edited yesterday", src: MEDIA.serum4 },
    { t: "Bathroom shelf", d: "Edited Dec 1", src: MEDIA.serum2 },
    { t: "Window light test", d: "Edited Nov 28", src: MEDIA.serum3 },
  ];
  const templates = [
    { t: "Product turntable", src: MEDIA.serum1 },
    { t: "Vanity counter", src: MEDIA.serum2 },
    { t: "Floating hero", src: MEDIA.poster },
    { t: "Gift box reveal", src: MEDIA.serum4 },
    { t: "Pink studio", src: MEDIA.serumSquare },
  ];
  return (
    <WsPage active="3d" title="3D Studio" actions={<Btn kind="dark" icon={<Plus size={14} />} onClick={onOpen}>New scene</Btn>}>
      <div className="h-full overflow-hidden px-6 pt-5">
        {/* 缩小后的首屏 */}
        <div className="relative flex h-[150px] items-center overflow-hidden rounded-xl bg-[#1E1A18] px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MEDIA.serumSquare} alt="" className="absolute top-0 right-0 h-full w-[46%] object-cover" />
          <div className="relative max-w-[480px]">
            <div className="text-[22px] leading-7 font-bold text-white">Turn a product photo into a 3D scene</div>
            <div className="mt-1.5 text-[13px] text-white/70">Upload one image, pick a camera move, export a video.</div>
            <Btn kind="secondary" className="mt-3" onClick={onOpen}>
              Upload a product photo
            </Btn>
          </div>
        </div>

        <div className="mt-6 flex items-center">
          <span className="text-[16px] font-semibold">My Projects</span>
          <span className="ml-auto text-[13px] font-medium text-[#6F6C6C]">View all</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-4">
          {projects.map((p) => (
            <div key={p.t} className="min-w-0 cursor-pointer" onClick={onOpen}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" className="aspect-video w-full rounded-lg object-cover" />
              <div className="mt-2 truncate text-[14px] font-semibold">{p.t}</div>
              <div className="flex items-center gap-1 text-[12px] text-[#6F6C6C]">
                <Clock3 size={12} /> {p.d}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-2">
          <span className="text-[16px] font-semibold">Templates</span>
          <Tag>Start from a ready scene</Tag>
          <span className="ml-auto text-[13px] font-medium text-[#6F6C6C]">View all</span>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-4">
          {templates.map((p) => (
            <div key={p.t} className="min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
              <div className="mt-2 truncate text-[13px] font-medium">{p.t}</div>
            </div>
          ))}
        </div>
      </div>
    </WsPage>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "home") return <Home onOpen={() => setState("default")} />;
  return <Editor state={state} setState={setState} />;
}
