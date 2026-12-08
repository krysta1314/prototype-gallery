"use client";

/* #10 中文字 / Logo 不乱码:视频默认「画面不带字」,字幕标题后期用真实字体叠;logo 默认成片后贴图;
   结果图上加 Remove text 一键清掉模型自己加的乱码小字;必须出字时模型下拉标明谁写中文更准。 */

import { Check, Lock, Download, Eraser, PenLine, Type, Video } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import type { ScreenProps, ScreenSpec } from "../types";
import { CanvasShell, MEDIA, Switch, Tag, Toast, Btn, IconBtn } from "../kit";
import { Curve, GenPanel, GenerateBtn, LumeaLogo, MediaNode, ModelLogo, ModelPill, ParamPill, Pop, Segmented, CreditsInline, type ModelId } from "./_quality";
import { useState } from "react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：默认画面不带字，Logo 成片后贴图" },
    { id: "models", label: "关掉「不带字」：模型下拉标明中文字准不准" },
    { id: "remove", label: "结果图 Remove text：框出假字" },
    { id: "removed", label: "清除完成，存为 V2" },
  ],
  feature: [
    "Video / Image Generator 的生成面板顶部新增「Text in frame」区：No on-screen text 开关默认打开，生成时给 prompt 加「不生成屏幕文字和字幕」的约束；下面一行小字说明标题、字幕会在生成后用真实字体叠加（走时间轴 / 字幕功能）。",
    "Chinese text 下拉（Traditional / Simplified）：选繁体时 prompt 自动加「所有中文用繁体」；图片 prompt 默认再加「除了指定文字不要加其他字」，从源头减少模型自己加的小字。",
    "Brand logo：连入或上传的 logo 显示在这一行，默认「Overlay after generation」——成片后按原图像素贴上；需要 logo 出现在包装、招牌上时切到「Use as reference」，作为参考图交给模型。",
    "关掉 No on-screen text 时，模型下拉每项右侧显示文字能力标签：Best for Chinese text / Good for short English / Avoid text in frame，并把文字最准的模型排在最前。",
    "图片 / 视频结果节点上方工具条新增 Remove text：点击后自动框出画面里的文字区域（橙色框），右侧列出每一处，可取消勾选要保留的（如标题、logo），点 Remove 只清除勾选的区域，结果存为新版本 V2，可切回 V1。",
  ],
  edge: [
    "没检测到文字：Remove text 弹层显示「No text found in this image」，按钮置灰，不扣积分。",
    "清除失败（区域太大 / 盖住主体）：toast 提示「Couldn't clean this area. Try a smaller selection.」，不扣积分，原图不变。",
    "logo 文件不是透明底 PNG / SVG：Overlay 时提示「Use a transparent PNG for a clean overlay」，仍可继续。",
    "用户在 prompt 里明确写了要出现的文字（引号内容）而 No on-screen text 是开的：面板内提示「Your prompt asks for text. Turn off No on-screen text?」，一键关闭。",
    "模型文字能力标签需按实测结果维护（UAT：用户指定的大字 4 个图片模型都写对，乱码集中在模型自己加的小字；Seedream 在繁体 prompt 下自加简体字）。",
  ],
  refs: [
    { name: "即梦", how: "主推 Seedream / Seedance 的中文文字生成能力，生成面板写明支持中文字；本方案在模型下拉里用同样的思路给每个模型标「中文字准不准」。", url: "https://jimeng.jianying.com/ai-tool/image/generate", shot: "10-jimeng.png" },
    { name: "Freepik", how: "图片模型说明页逐个写「best for」：Ideogram 适合排版文字、Seedream / Qwen 中文多语言文字准，并提供 Auto 自动选模型。照此在下拉里加文字能力标签。", url: "https://www.freepik.com/ai/docs/image-ai-models", shot: "10-freepik.png" },
    { name: "CapCut", how: "AI text remover：上传图片 → 刷选文字 → Remove，一键清掉画面上的字；视频里用 AI remove 刷掉 logo / 文字。照此做结果图上的 Remove text。", url: "https://www.capcut.com/create/ai-text-remover", shot: "10-capcut.png" },
  ],
};

const PROMPT = "A young woman walks past a boutique window at dusk, warm holiday lights, the LUMEA serum on the shelf, slow push-in.";

const TEXT_MODELS: { m: ModelId; tag: string; tone: "green" | "neutral" | "orange"; credits: number }[] = [
  { m: "seedance", tag: "Best for Chinese text", tone: "green", credits: 340 },
  { m: "kling4", tag: "Good for short English", tone: "neutral", credits: 120 },
  { m: "kling3", tag: "Avoid text in frame", tone: "orange", credits: 108 },
  { m: "wan", tag: "Avoid text in frame", tone: "orange", credits: 96 },
];

/* 海报上模型自己加的两处小字(位置按 MEDIA.poster 实际画面) */
const AREAS = [
  { id: "a", label: "Small text · left wall", box: { left: "10%", top: "23%", width: "24%", height: "14%" } },
  { id: "b", label: "Small text · right wall", box: { left: "78%", top: "24%", width: "21%", height: "11%" } },
];

export default function Screen({ state, setState }: ScreenProps) {
  const noText = state !== "models";
  const [chinese, setChinese] = useState<"trad" | "simp">("trad");
  const [logoMode, setLogoMode] = useState<"overlay" | "ref">("overlay");
  const [keep, setKeep] = useState<Record<string, boolean>>({ a: true, b: true });
  const removing = state === "remove";
  const removed = state === "removed";

  return (
    <CanvasShell title="LUMEA Holiday Ad">
      {/* 上游:关键帧图 + logo 图 */}
      <MediaNode x={96} y={96} w={150} kind="image" title="Keyframe 1" meta="9:16" src={MEDIA.serum4} />
      <div className="absolute z-10" style={{ left: 96, top: 400, width: 176 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <Type size={13} /> Brand logo
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#E8E8E8] bg-white p-2 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
          <LumeaLogo size={40} />
          <div className="min-w-0">
            <div className="truncate text-[12px] font-semibold text-[#250B03]">lumea-logo.png</div>
            <div className="text-[11px] text-[#9E9E9E]">PNG · 1024 px</div>
          </div>
        </div>
      </div>
      <Curve from={[246, 230]} to={[330, 220]} hl={!removing && !removed} />
      <Curve from={[272, 446]} to={[330, 240]} hl={!removing && !removed} />

      {/* 视频生成节点(选中) */}
      <div className="absolute z-10" style={{ left: 330, top: 96, width: 240 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <Video size={13} /> Shot 1 · Video
        </div>
        <div className={`flex h-[260px] flex-col items-center justify-center rounded-xl border bg-white text-center ${!removing && !removed ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}>
          <Video size={18} className="text-[#6F6C6C]" />
          <div className="mt-2 text-[13px] font-semibold">No Video Generated</div>
          <div className="mt-1 px-8 text-[12px] leading-[18px] text-[#9E9E9E]">Configure settings and start generation</div>
        </div>
      </div>

      {!removing && !removed ? (
        <GenPanel
          x={330}
          y={384}
          w={600}
          prompt={PROMPT}
          params={
            <>
              <ModelPill m={noText ? "kling3" : "seedance"} open={!noText} onClick={() => setState(noText ? "models" : "default")} />
              <ParamPill>9:16</ParamPill>
              <ParamPill>1080p</ParamPill>
              <ParamPill>5s</ParamPill>
            </>
          }
          right={<GenerateBtn label="Generate · 5s" credits={noText ? 108 : 340} />}
        >
          <div className="mb-3 rounded-lg border border-[#E8E8E8]">
            <div className="flex items-center gap-3 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[#250B03]">No on-screen text</div>
                <div className="text-[12px] leading-[18px] text-[#6F6C6C]">
                  {noText ? "Titles and captions are added after generation with real fonts." : "The model will draw any text in your prompt. Pick a model that handles text well."}
                </div>
              </div>
              <Switch on={noText} onClick={() => setState(noText ? "models" : "default")} />
            </div>
            <div className="flex items-center gap-3 border-t border-[#E8E8E8] px-3 py-2">
              <div className="flex-1 text-[13px] font-semibold text-[#250B03]">Chinese text</div>
              <div className="w-[150px]">
                <DropdownSelect
                  size="sm"
                  label="Chinese text"
                  value={chinese}
                  onChange={setChinese}
                  options={[
                    { value: "trad", label: "Traditional", hint: "All Chinese in 繁體" },
                    { value: "simp", label: "Simplified", hint: "All Chinese in 简体" },
                  ]}
                />
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-[#E8E8E8] px-3 py-2">
              <LumeaLogo size={32} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[#250B03]">Brand logo</div>
                <div className="text-[12px] text-[#6F6C6C]">{logoMode === "overlay" ? "Placed on the finished video exactly as uploaded" : "Sent to the model — may be redrawn"}</div>
              </div>
              <div className="w-[300px]">
                <Segmented
                  size="sm"
                  value={logoMode}
                  onChange={setLogoMode}
                  options={[
                    { v: "overlay", label: "Overlay after generation" },
                    { v: "ref", label: "Use as reference" },
                  ]}
                />
              </div>
            </div>
          </div>
        </GenPanel>
      ) : null}

      {/* 必须出字时:模型下拉带文字能力标签 */}
      {state === "models" ? (
        <Pop x={330} y={420} w={330} className="p-1.5">
          <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#9E9E9E]">TEXT IN FRAME · SORTED BY TEXT ACCURACY</div>
          {TEXT_MODELS.map((t, i) => (
            <button key={t.m} type="button" onClick={() => setState("models")} className={`flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left hover:bg-[#F5F5F5] ${i === 0 ? "bg-[#F5F5F5]" : ""}`}>
              <ModelLogo m={t.m} size={18} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[#250B03]">{(t.m === "seedance" ? "Seedance 2.5" : t.m === "kling4" ? "Kling 4.0" : t.m === "kling3" ? "Kling 3.0" : "Wan 3.0 Prime")}</div>
                <div className="text-[11px] text-[#9E9E9E]">
                  <CreditsInline n={t.credits} /> · 5s 1080p
                </div>
              </div>
              <Tag tone={t.tone}>{t.tag}</Tag>
              {i === 0 ? <Check size={14} className="text-[#FF5E1A]" /> : <span className="w-[14px]" />}
            </button>
          ))}
        </Pop>
      ) : null}

      {/* 右侧：海报结果节点 + Remove text */}
      <div className="absolute z-30 flex items-center gap-0.5 rounded-lg border border-[#E8E8E8] bg-white p-1 shadow-[0_1px_2px_rgb(0_0_0/0.05)]" style={{ left: 958, top: 62 }}>
        <IconBtn title="Download" className="size-7">
          <Download size={14} />
        </IconBtn>
        <button
          type="button"
          onClick={() => setState(removing ? "default" : "remove")}
          className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-semibold ${removing ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#250B03] hover:bg-[#F5F5F5]"}`}
        >
          <Eraser size={14} /> Remove text
        </button>
        <button type="button" className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
          <PenLine size={14} /> Edit
        </button>
      </div>
      <MediaNode
        x={958}
        y={104}
        w={236}
        kind="image"
        title="Poster · Image"
        meta={removed ? "V2 · 9:16" : "9:16"}
        src={MEDIA.poster}
        selected={removing || removed}
        overlay={
          <>
            {removing
              ? AREAS.map((a) => (
                  <span key={a.id} className={`absolute rounded-[4px] border-2 ${keep[a.id] ? "border-[#FF5E1A] bg-[#FF5E1A]/10" : "border-white/80"}`} style={a.box} />
                ))
              : null}
            {removed ? AREAS.map((a) => <span key={a.id} className="absolute backdrop-blur-[7px]" style={a.box} />) : null}
          </>
        }
      />

      {removing ? (
        <Pop x={700} y={150} w={240} className="p-3">
          <div className="text-[14px] font-bold text-[#250B03]">2 text areas found</div>
          <div className="mt-0.5 text-[12px] leading-[18px] text-[#6F6C6C]">Uncheck any text you want to keep, like your headline or logo.</div>
          <div className="mt-2.5 flex flex-col gap-1">
            {AREAS.map((a) => (
              <button key={a.id} type="button" onClick={() => setKeep({ ...keep, [a.id]: !keep[a.id] })} className="flex h-8 items-center gap-2 rounded-md px-1.5 text-left text-[13px] hover:bg-[#F5F5F5]">
                <span className={`flex size-4 items-center justify-center rounded ${keep[a.id] ? "bg-[linear-gradient(135deg,#FFA73C,#FF5255)] text-white" : "border border-[#6F6C6C]"}`}>{keep[a.id] ? <Check size={11} strokeWidth={3} /> : null}</span>
                {a.label}
              </button>
            ))}
          </div>
          <div className="mt-1 flex h-8 items-center gap-2 px-1.5 text-[13px] text-[#9E9E9E]">
            <Lock size={13} />
            Headline and logo are kept
          </div>
          <Btn kind="primary" size="sm" className="mt-3 w-full" onClick={() => setState("removed")} disabled={!keep.a && !keep.b}>
            Remove {[keep.a, keep.b].filter(Boolean).length} areas · <CreditsInline n={4} />
          </Btn>
        </Pop>
      ) : null}

      {removed ? (
        <Toast tone="dark" action={<button type="button" onClick={() => setState("remove")}>Undo</button>} style={{ top: 64 }}>
          <Check size={15} /> Text removed · saved as V2
        </Toast>
      ) : null}
    </CanvasShell>
  );
}
