"use client";
/* #25 模型设置选项被截断：比例改成带形状图标的网格一次全显示;时长改成「滑块 + 数字输入框」(只有固定档位的模型用分段按钮);
   生成按钮带本次积分;Marketing Agent 的 Model Settings 三个模型一行放下，不出横向滚动条 */
import { useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Composer, Media, MEDIA, Pill, UserMsg } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { CircleAlert, Settings2, Sparkles } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：比例网格 + 时长滑块，全部可见" },
    { id: "fixed", label: "固定档位的模型：分段按钮" },
    { id: "clamp", label: "输入超出范围：自动改成 30s" },
    { id: "agent", label: "Marketing Agent：三个模型一行放下" },
  ],
  feature: [
    "点 Video 节点的设置 → 弹出 Model Settings：Model 下拉、Aspect Ratio、Duration、Resolution，全部一屏可见，不出现横向滚动条。",
    "Aspect Ratio 改成网格，每格画出画面形状；按模型支持的比例数自动分列（最多 6 列，超过换行），常用的 16:9 / 9:16 / 1:1 排前面，Auto 放最后。",
    "Duration：支持连续时长的模型（如 Wan 3.0 Prime 2–30s）用「滑块 + 数字输入框」，滑块带 2 / 10 / 20 / 30 刻度，可拖可打字；只有固定几档的模型（如 Kling 3.0 的 5s / 10s）仍用分段按钮平铺。可以切换上方 Model 看两种样子。",
    "底部 Generate 按钮带本次积分（例如「Generate · 120 credits」），改比例、时长、清晰度后实时更新。",
    "Marketing Agent 的 Model Settings 里 Image / Video / Audio Model 三个下拉一行等宽放下，不再横向滚动。",
  ],
  edge: [
    "在时长输入框里打超出范围的数字（如 45）→ 失焦或回车后自动改成最近的合法值 30s，输入框下方提示「Wan 3.0 Prime supports 2–30s.」约 3 秒。",
    "输入非数字或留空 → 恢复到上一次的合法值。",
    "切换模型后当前比例 / 时长不被新模型支持 → 自动换成新模型的默认值，并在该项旁短暂高亮。",
    "积分不足 → Generate 按钮变成「Get more credits」，积分数字标红。",
  ],
  refs: [
    {
      name: "即梦",
      how: "视频生成的参数面板：比例一行 6 个、每个画出画面形状；时长用「滑块 0–15 + 数字输入框」；发送键旁直接显示本次积分（例如 56）。我们的比例网格、时长控件和按钮积分都照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "25-jimeng.png",
    },
    {
      name: "Krea",
      how: "各视频模型的时长是模型自己的几档固定值，界面只给这几档选择。我们「固定档位的模型用分段按钮」参照它。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
      shot: "25-krea.png",
    },
  ],
};

type Model = "wan" | "kling" | "seedance" | "veo";
const MODELS: { value: Model; label: string; hint: string }[] = [
  { value: "wan", label: "Wan 3.0 Prime", hint: "2–30s" },
  { value: "kling", label: "Kling 3.0", hint: "5s / 10s" },
  { value: "seedance", label: "Seedance 2.0", hint: "4–15s" },
  { value: "veo", label: "Veo 3.1", hint: "4s / 6s / 8s" },
];
const RATIOS = [
  { r: "16:9", w: 22, h: 12.4 },
  { r: "9:16", w: 12.4, h: 22 },
  { r: "1:1", w: 17, h: 17 },
  { r: "4:3", w: 20, h: 15 },
  { r: "3:4", w: 15, h: 20 },
  { r: "Auto", w: 0, h: 0 },
];
const RES = ["480p", "720p", "1080p"] as const;
const RES_RATE: Record<(typeof RES)[number], number> = { "480p": 6, "720p": 9, "1080p": 12 };

const IMG = { x: 150, y: 150, w: 230 };
const V = { x: 470, y: 150, w: 240 };

export default function Screen({ state, setState }: ScreenProps) {
  const [ratio, setRatio] = useState("9:16");
  const [dur, setDur] = useState(10);
  const [kDur, setKDur] = useState(5);
  const [res, setRes] = useState<(typeof RES)[number]>("1080p");
  const [draft, setDraft] = useState<string | null>(null);

  if (state === "agent") return <AgentScene />;

  const model: Model = state === "fixed" ? "kling" : "wan";
  const clamp = state === "clamp";
  const seconds = model === "kling" ? kDur : clamp ? 30 : dur;
  const credits = model === "kling" ? kDur * 10 : seconds * RES_RATE[res];
  const shown = draft ?? String(seconds);

  const commit = () => {
    const n = parseInt(draft ?? "", 10);
    setDraft(null);
    if (Number.isNaN(n)) return;
    if (n > 30 || n < 2) {
      setDur(n > 30 ? 30 : 2);
      setState("clamp");
    } else {
      setDur(n);
      setState("default");
    }
  };

  return (
    <Board>
      <Wire from={[IMG.x + IMG.w + 6, IMG.y + 26 + 143]} to={[V.x - 6, V.y + 26 + 210]} />
      <Node {...IMG} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png">
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...V} title="Shot 1 · Video" icon={NODE_ICON.video} meta={model === "kling" ? "Kling 3.0" : "Wan 3.0 Prime"} selected z={20}>
        <EmptyBody h={420} />
      </Node>

      {/* Model Settings 弹层 */}
      <div
        className="absolute z-30 w-[420px] rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]"
        style={{ left: V.x + V.w + 24, top: 112 }}
      >
        <div className="mb-3 flex items-center gap-2 text-[15px] font-bold">
          <Settings2 size={16} className="text-[#6F6C6C]" /> Model Settings
        </div>

        <Label>Model</Label>
        <DropdownSelect
          label="Model"
          size="md"
          value={model}
          options={MODELS}
          onChange={(v) => setState(v === "kling" ? "fixed" : "default")}
          icon={() => <Sparkles size={14} className="text-[#FF5E1A]" />}
        />

        <Label className="mt-4">Aspect Ratio</Label>
        <div className="grid grid-cols-6 gap-1.5">
          {RATIOS.map((x) => {
            const on = ratio === x.r;
            return (
              <button
                key={x.r}
                type="button"
                onClick={() => setRatio(x.r)}
                className={`flex h-[60px] flex-col items-center justify-center gap-1.5 rounded-lg border text-[12px] font-medium ${on ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
              >
                <span className="flex h-[22px] items-center justify-center">
                  {x.w ? (
                    <span className={`rounded-[3px] border-[1.5px] ${on ? "border-[#FF5E1A]" : "border-[#6F6C6C]"}`} style={{ width: x.w, height: x.h }} />
                  ) : (
                    <Sparkles size={15} className={on ? "text-[#FF5E1A]" : "text-[#6F6C6C]"} />
                  )}
                </span>
                {x.r}
              </button>
            );
          })}
        </div>

        <Label className="mt-4">Duration</Label>
        {model === "kling" ? (
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F5F5F5] p-1">
            {[5, 10].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setKDur(d)}
                className={`h-8 rounded-md text-[13px] font-semibold ${kDur === d ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
              >
                {d}s
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <input
                  type="range"
                  min={2}
                  max={30}
                  value={seconds}
                  onChange={(e) => {
                    setDur(Number(e.target.value));
                    if (clamp) setState("default");
                  }}
                  className="h-1.5 w-full cursor-pointer accent-[#FF5E1A]"
                  aria-label="Duration"
                />
                <div className="relative mt-1 h-4 text-[11px] text-[#9E9E9E] tabular-nums">
                  {[2, 10, 20, 30].map((t) => (
                    <span key={t} className="absolute -translate-x-1/2" style={{ left: `${((t - 2) / 28) * 100}%` }}>
                      {t}s
                    </span>
                  ))}
                </div>
              </div>
              <div className={`flex h-9 w-[76px] items-center rounded-md border bg-white pr-2.5 ${clamp ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}>
                <input
                  value={shown}
                  onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
                  onBlur={commit}
                  onKeyDown={(e) => (e.key === "Enter" ? commit() : null)}
                  className="w-full min-w-0 bg-transparent pl-2.5 text-right text-[14px] font-semibold tabular-nums outline-none"
                  aria-label="Duration in seconds"
                />
                <span className="pl-1 text-[13px] text-[#9E9E9E]">s</span>
              </div>
            </div>
            {clamp ? (
              <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
                <CircleAlert size={13} className="text-[#FF5E1A]" />
                Wan 3.0 Prime supports 2–30s. Set to 30s.
              </div>
            ) : (
              <div className="mt-2 text-[12px] text-[#9E9E9E]">Drag or type any length from 2s to 30s.</div>
            )}
          </>
        )}

        <Label className="mt-4">Resolution</Label>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F5F5F5] p-1">
          {RES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRes(r)}
              className={`h-8 rounded-md text-[13px] font-semibold ${res === r ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
            >
              {r}
            </button>
          ))}
        </div>

        <Btn kind="primary" size="lg" className="mt-5 w-full justify-center">
          Generate · {credits} credits
        </Btn>
      </div>
    </Board>
  );
}

function Label({ children, className = "" }: { children: string; className?: string }) {
  return <div className={`mb-1.5 text-[12px] font-semibold text-[#6F6C6C] ${className}`}>{children}</div>;
}

/* Marketing Agent:Model Settings 三个模型一行放下 */
function AgentScene() {
  const [img, setImg] = useState("nb2");
  const [vid, setVid] = useState("wan");
  const [aud, setAud] = useState("eleven");
  return (
    <AgentShell
      title="LUMEA serum 4-shot UGC ad"
      composer={
        <div className="relative">
          <div className="absolute right-0 bottom-full left-0 mb-2 rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]">
            <div className="mb-3 flex items-center gap-2 text-[14px] font-bold">
              <Settings2 size={15} className="text-[#6F6C6C]" /> Model Settings
              <span className="ml-auto text-[12px] font-normal text-[#9E9E9E]">Used for every step in this chat</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Image Model</Label>
                <DropdownSelect
                  label="Image Model"
                  size="md"
                  value={img}
                  onChange={setImg}
                  options={[
                    { value: "nb2", label: "Nano Banana 2" },
                    { value: "gpt", label: "GPT Image 2.5" },
                    { value: "seedream", label: "Seedream 4.5" },
                  ]}
                />
              </div>
              <div>
                <Label>Video Model</Label>
                <DropdownSelect
                  label="Video Model"
                  size="md"
                  value={vid}
                  onChange={setVid}
                  options={MODELS.map((m) => ({ value: m.value as string, label: m.label, hint: m.hint }))}
                />
              </div>
              <div>
                <Label>Audio Model</Label>
                <DropdownSelect
                  label="Audio Model"
                  size="md"
                  value={aud}
                  onChange={setAud}
                  options={[
                    { value: "eleven", label: "ElevenLabs v3" },
                    { value: "seed", label: "Seed Audio" },
                  ]}
                />
              </div>
            </div>
          </div>
          <Composer
            text="Make 3 more variations with a different hook in the first second."
            left={
              <>
                <Pill icon={<Sparkles size={13} />}>Agent</Pill>
                <Pill icon={<Settings2 size={13} />} active>
                  Model settings
                </Pill>
              </>
            }
          />
        </div>
      }
    >
      <UserMsg attachments={[MEDIA.serumSquare]}>Make a 10-second UGC ad for our LUMEA serum, 9:16, a girl talking to camera in her bathroom.</UserMsg>
      <AgentMsg>
        <p>Here is your first version. I used Wan 3.0 Prime at 1080p, 10 seconds.</p>
        <div className="mt-3 w-[120px]">
          <Media src={MEDIA.ugc1} video ratio="9/16" />
        </div>
      </AgentMsg>
    </AgentShell>
  );
}
