"use client";

/* #34 运镜 / 表情 / 风格预设:
   Video 节点参数栏加「Camera & expression」入口，点开是带动态预览的预设面板;
   选中的预设以橙色标签进 prompt,可单独删;模型不支持的预设置灰并说明。 */

import { Camera, Check, Clapperboard, Image as ImageIcon, Palette, Smile, Video, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CanvasShell, MEDIA, Toast, SHADOW_FLOAT } from "../kit";
import { Node, Wire, NodePanel, GenBtn, ParamBtn, Thumb, Fill, EmptyGen } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：参数栏多一个入口" },
    { id: "camera", label: "运镜：20 个带动态预览的预设" },
    { id: "expression", label: "表情：有人物参考图时出现" },
    { id: "applied", label: "选好后：标签进 prompt" },
    { id: "unsupported", label: "异常：换的模型不支持部分预设" },
  ],
  feature: [
    "Video 节点的参数栏新增「Camera & expression」按钮，点开预设面板，分三个标签页：Camera（运镜）、Expression（表情）、Style（画面风格）。",
    "Camera 页 20 个运镜预设（迎面跟拍、侧面跟拍、左 / 右 / 上 / 下移、急推、急拉、FPV 穿越、一镜到底、盘旋抬升、手持、低角度环绕、第一视角、希区柯克变焦、子弹时间、快速摇摄、定格、焦点转移、机械臂），每个卡片是一段循环小预览，悬停放大播放；运镜单选。",
    "Expression 页只在节点连了人物参考图时出现，8 个表情单选 + 强度（Subtle / Natural / Strong），面板顶部写明作用在哪张人物图上。",
    "Style 页 6 个画面风格（Cinematic、Handheld UGC、Studio clean、Film grain、Soft glow、High contrast），可和运镜、表情叠加。",
    "选中后在 prompt 开头以橙色标签显示（如「Camera: Rapid push in ×」「Expression: Smile ×」），点 × 单独删；入口按钮显示已选数量。生成时标签转换成该模型最认的写法拼进 prompt，用户看不到也不用写。",
    "预设本身不加积分，Generate 按钮积分不变。",
  ],
  edge: [
    "换成不支持部分运镜的模型：对应卡片置灰并写「Not on Hailuo 03」；已选的预设标签变灰带删除线，顶部 toast 说明并给「Remove」一键清掉，不阻止生成。",
    "没连人物参考图时：Expression 标签页置灰，悬停提示「Connect a photo of a person to set an expression」。",
    "连了多张人物图：Expression 页顶部下拉选择作用在哪个人身上（DropdownSelect，不用原生下拉）。",
    "prompt 里自己写的运镜和预设冲突（如写了 slow pan 又选了 Rapid push in）：以预设为准，prompt 下方灰字提示「Camera preset overrides camera words in your prompt」。",
    "首尾帧模式：运镜预设仍可用，但「一镜到底 / FPV」这类需要长镜头的在 5s 以下置灰，提示需要 8s 以上。",
    "预览视频加载失败：卡片显示静态缩略图 + 名称，不影响选择。",
  ],
  refs: [
    {
      name: "即梦（导演工具箱）",
      how: "2026-12-03 实测（Notion 记录）：视频生成里有 20 种运镜预设，卡片带动态预览，点选即用；我们的 20 个运镜照搬这份清单，并补上表情和风格两个页签。需登录即梦查看。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "34-jimeng.png",
    },
    {
      name: "Higgsfield Camera Controls",
      how: "约 70 个带预览视频的运镜预设卡片（Crash zoom、Dolly、FPV、Bullet time 等），选中后直接生成；我们照它用循环小预览代替文字说明。",
      url: "https://higgsfield.ai/camera-controls",
      shot: "34-higgsfield.png",
    },
  ],
};

type P = { n: string; img: string; anim: string; off?: boolean };
const CAMERA: P[] = [
  { n: "Follow · front", img: MEDIA.puffer, anim: "pushin" },
  { n: "Follow · side", img: MEDIA.puffer, anim: "panr" },
  { n: "Truck left", img: MEDIA.serum2, anim: "panl" },
  { n: "Truck right", img: MEDIA.serum2, anim: "panr" },
  { n: "Pedestal up", img: MEDIA.serum3, anim: "up" },
  { n: "Pedestal down", img: MEDIA.serum3, anim: "down" },
  { n: "Rapid push in", img: MEDIA.serum1, anim: "pushin" },
  { n: "Rapid pull out", img: MEDIA.serum1, anim: "pullout" },
  { n: "FPV fly-through", img: MEDIA.poster, anim: "pushin" },
  { n: "One take", img: MEDIA.serum4, anim: "panr" },
  { n: "Crane up orbit", img: MEDIA.serum4, anim: "orbit" },
  { n: "Handheld", img: MEDIA.puffer, anim: "shake" },
  { n: "Low-angle orbit", img: MEDIA.puffer, anim: "orbit" },
  { n: "First person", img: MEDIA.serum2, anim: "shake" },
  { n: "Dolly zoom", img: MEDIA.serum1, anim: "pullout", off: true },
  { n: "Bullet time", img: MEDIA.puffer, anim: "orbit", off: true },
  { n: "Whip pan", img: MEDIA.serum3, anim: "panl" },
  { n: "Freeze frame", img: MEDIA.serum4, anim: "none" },
  { n: "Rack focus", img: MEDIA.serum2, anim: "focus" },
  { n: "Robotic arm", img: MEDIA.serum1, anim: "orbit" },
];
const EXPR = ["Smile", "Laugh", "Surprised", "Thinking", "Confident", "Shy", "Excited", "Calm"];

const CSS = `
@keyframes p34-pushin{from{transform:scale(1)}to{transform:scale(1.35)}}
@keyframes p34-pullout{from{transform:scale(1.35)}to{transform:scale(1)}}
@keyframes p34-panl{from{transform:scale(1.25) translateX(8%)}to{transform:scale(1.25) translateX(-8%)}}
@keyframes p34-panr{from{transform:scale(1.25) translateX(-8%)}to{transform:scale(1.25) translateX(8%)}}
@keyframes p34-up{from{transform:scale(1.25) translateY(8%)}to{transform:scale(1.25) translateY(-8%)}}
@keyframes p34-down{from{transform:scale(1.25) translateY(-8%)}to{transform:scale(1.25) translateY(8%)}}
@keyframes p34-orbit{0%{transform:scale(1.3) rotate(-4deg) translateX(-5%)}100%{transform:scale(1.3) rotate(4deg) translateX(5%)}}
@keyframes p34-shake{0%,100%{transform:scale(1.2) translate(0,0)}25%{transform:scale(1.2) translate(2%,-1%)}50%{transform:scale(1.2) translate(-1%,2%)}75%{transform:scale(1.2) translate(-2%,-1%)}}
@keyframes p34-focus{from{filter:blur(3px)}to{filter:blur(0)}}
`;

export default function Screen({ state, setState }: ScreenProps) {
  const open = state === "camera" || state === "expression" || state === "unsupported";
  const applied = state === "applied" || state === "unsupported";
  const unsupported = state === "unsupported";
  const imgN = { x: 96, y: 96, w: 170, h: 300 };
  const vidN = { x: 320, y: 96, w: 170, h: 300 };
  const mid = (n: { y: number; h: number }) => n.y + 26 + n.h / 2;

  return (
    <CanvasShell title="LUMEA Serum Reel">
      <style>{CSS}</style>
      {unsupported ? (
        <Toast action={<button onClick={() => setState("applied")}>Remove</button>}>Hailuo 03 can&apos;t follow Dolly zoom · it will be skipped</Toast>
      ) : null}

      <Wire from={[imgN.x + imgN.w, mid(imgN)]} to={[vidN.x, mid(vidN)]} hl />
      <Node {...imgN} title="Model photo" icon={<ImageIcon size={13} />} meta="Input">
        <Fill src={MEDIA.puffer} />
      </Node>
      <Node {...vidN} title="Shot 1 · Video" icon={<Video size={13} />} meta="New" selected>
        <EmptyGen kind="video" />
      </Node>

      <NodePanel x={96} y={440} w={540}>
        <div className="flex min-h-[64px] flex-wrap items-start gap-1.5 text-[13px] leading-[22px] text-[#250B03]">
          <Thumb src={MEDIA.puffer} size={28} />
          {applied ? (
            <>
              <PresetTag muted={unsupported} onX={() => setState("default")}>
                Camera: {unsupported ? "Dolly zoom" : "Rapid push in"}
              </PresetTag>
              <PresetTag onX={() => setState("default")}>Expression: Smile</PresetTag>
            </>
          ) : null}
          <span className="min-w-0 flex-1 basis-[300px]">She walks through falling snow toward the camera in a red puffer jacket, holding the LUMEA serum, golden hour.</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          <ParamBtn icon={<Video size={13} />} onClick={() => setState(unsupported ? "applied" : "unsupported")}>
            {unsupported ? "Hailuo 03" : "Kling 4.0"} ▾
          </ParamBtn>
          <ParamBtn>9:16</ParamBtn>
          <ParamBtn>5s</ParamBtn>
          <ParamBtn icon={<Clapperboard size={13} />} active={open || applied} onClick={() => setState(open ? (applied ? "applied" : "default") : "camera")}>
            Camera &amp; expression{applied ? " · 2" : ""}
          </ParamBtn>
          <div className="ml-auto">
            <GenBtn credits={unsupported ? 80 : 90} />
          </div>
        </div>
      </NodePanel>

      {open ? <PresetPanel state={state} setState={setState} /> : null}
    </CanvasShell>
  );
}

function PresetTag({ children, onX, muted }: { children: React.ReactNode; onX: () => void; muted?: boolean }) {
  return (
    <span className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-semibold ${muted ? "bg-[#F5F5F5] text-[#9E9E9E] line-through" : "bg-[#FFF6F0] text-[#C2410C]"}`}>
      {children}
      <button type="button" onClick={onX} className="ml-0.5 opacity-70 hover:opacity-100" title="Remove">
        <X size={12} />
      </button>
    </span>
  );
}

function PresetPanel({ state, setState }: ScreenProps) {
  const tab = state === "expression" ? "expression" : "camera";
  const unsupported = state === "unsupported";
  const sel = unsupported ? "Dolly zoom" : "Rapid push in";
  return (
    <div className={`absolute z-30 w-[600px] rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`} style={{ left: 656, top: 72 }}>
      <div className="flex items-center gap-1 border-b border-[#E8E8E8] px-3 pt-2">
        {[
          { id: "camera", icon: <Camera size={14} />, label: "Camera" },
          { id: "expression", icon: <Smile size={14} />, label: "Expression" },
          { id: "style", icon: <Palette size={14} />, label: "Style" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => (t.id === "style" ? null : setState(t.id))}
            className={`-mb-px inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-semibold ${tab === t.id ? "border-[#FF5E1A] text-[#250B03]" : "border-transparent text-[#6F6C6C] hover:text-[#250B03]"}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
        <span className="ml-auto pb-2 text-[12px] text-[#9E9E9E]">No extra credits</span>
      </div>

      {tab === "camera" ? (
        <div className="grid grid-cols-5 gap-2.5 p-3">
          {CAMERA.map((p) => {
            const on = p.n === sel;
            const off = unsupported && p.off;
            return (
              <button key={p.n} type="button" onClick={() => setState("applied")} className={`group text-left ${off ? "cursor-not-allowed" : ""}`}>
                <div className={`relative h-[62px] overflow-hidden rounded-lg border ${on ? (off ? "border-[#9E9E9E]" : "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12") : "border-[#E8E8E8]"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.img}
                    alt=""
                    className="size-full object-cover"
                    style={{
                      animation: p.anim === "none" || off ? undefined : `p34-${p.anim} 2.4s ease-in-out infinite alternate`,
                      filter: off ? "grayscale(1) opacity(0.45)" : undefined,
                    }}
                  />
                  {off ? <span className="absolute inset-x-1 bottom-1 rounded bg-white/90 px-1 text-center text-[10px] font-semibold text-[#6F6C6C]">Not on Hailuo 03</span> : null}
                  {on && !off ? (
                    <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#FF5E1A] text-white">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  ) : null}
                </div>
                <div className={`mt-1 truncate text-[11px] font-medium ${off ? "text-[#9E9E9E]" : on ? "text-[#C2410C]" : "text-[#250B03]"}`}>{p.n}</div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="p-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-[#FAFAFA] p-2.5">
            <Thumb src={MEDIA.puffer} size={36} />
            <div className="text-[12px] leading-4">
              <div className="font-semibold text-[#250B03]">Applies to Model photo</div>
              <div className="text-[#6F6C6C]">The person in the connected image</div>
            </div>
          </div>
          <div className="mt-4 text-[13px] font-semibold">Expression</div>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {EXPR.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setState("applied")}
                className={`h-9 rounded-md border text-[13px] font-medium ${e === "Smile" ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="mt-4 text-[13px] font-semibold">Intensity</div>
          <div className="mt-2 inline-flex rounded-md bg-[#F5F5F5] p-0.5">
            {["Subtle", "Natural", "Strong"].map((x) => (
              <span key={x} className={`flex h-8 items-center rounded-[6px] px-4 text-[12px] font-semibold ${x === "Natural" ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}>
                {x}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-3 py-2.5">
        <span className="text-[12px] text-[#6F6C6C]">
          Selected: <b className="text-[#250B03]">{sel}</b>
          {tab === "expression" || state !== "camera" ? (
            <>
              {" "}
              · <b className="text-[#250B03]">Smile</b>
            </>
          ) : null}
        </span>
        <button type="button" onClick={() => setState("default")} className="ml-auto h-8 rounded-md px-3 text-[12px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
          Clear
        </button>
        <button type="button" onClick={() => setState("applied")} className="h-8 rounded-md bg-[#250B03] px-3 text-[12px] font-semibold text-white">
          Done
        </button>
      </div>
    </div>
  );
}
