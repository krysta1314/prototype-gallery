"use client";

/* #33 模型选择指引:模型下拉按场景打标签 + 成本档;顶部「Help me choose」按目标推荐模型和参数;
   prompt 区给模板;首次打开 Video Generator 时弹 2 分钟上手指南。 */

import { Check, CirclePlay, Compass, Sparkles, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, MEDIA, Media, Modal, Tag, Toast } from "../kit";
import { Curve, EmptyNode, GenPanel, GenerateBtn, MODELS, MediaNode, ModelLogo, ModelPill, ParamPill, Pop, type ModelId } from "./_quality";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：模型下拉按场景打标签 + 成本档" },
    { id: "choose", label: "点 Help me choose：按目标推荐模型和参数" },
    { id: "applied", label: "用推荐 + 套模板：参数和 prompt 一次填好" },
    { id: "guide", label: "首次打开 Video Generator：2 分钟上手指南" },
  ],
  feature: [
    "模型下拉每个模型名下加一行「最适合做什么」的场景标签（Best for product detail / Best for people / Best for Chinese text / Fast & low cost），右侧写成本档（Low / Medium / High cost），不让新用户只看名字猜。",
    "下拉最上面固定一个「Help me choose」入口：用户勾选这条视频要做什么（产品特写、真人出镜、画面里有中文、先出草稿），系统给出一个推荐组合——模型 + 比例 + 分辨率 + 时长，附一句为什么，点「Use this」一次填好全部参数。",
    "prompt 输入框下方给 4 个模板（Product 360° spin / Model walks to camera / Unboxing / Hand pick-up），点一下把结构完整的 prompt 填进去，用户只需改产品名和细节。",
    "第一次打开 Video Generator 时弹 2 分钟上手指南（视频 + 三条要点），可跳过；之后从下拉底部「Watch the 2-min guide」随时再看。",
    "推荐只是预填，用户可以继续手动改任何参数；手动改过的参数不会被下一次推荐覆盖，除非再点 Use this。",
  ],
  edge: [
    "推荐的模型当前不可用（维护 / 套餐不含）：推荐卡显示第二推荐，并注明「Seedance 2.5 is unavailable right now」。",
    "余额不够推荐组合：Use this 仍可点，生成按钮按现有规则提示充值；推荐卡下方给一个更便宜的备选（降到 720p 或换 Fast & low cost 模型）。",
    "上游连了图片：推荐时考虑输入（有人像优先 Best for people 的模型；有参考图排除不支持参考图的模型，见 #30）。",
    "场景标签和成本档由运营在后台按模型维护，上新模型时必填；图中标签和积分为示意，待和实际计费核对。",
  ],
  refs: [
    { name: "Krea", how: "模型选择器里每个模型写明速度、质量、成本和最适合的用途，文档里还有一张对照表；照此在下拉里给每个模型加场景标签和成本档。", url: "https://www.krea.ai/docs/user-guide/features/model-overview.md", shot: "33-krea.png" },
    { name: "Freepik", how: "图片 / 视频生成默认「Auto」自动帮用户选模型，并有模型说明页按用途推荐；照此做「Help me choose」按目标给推荐组合。", url: "https://www.freepik.com/ai/docs/image-ai-models" },
    { name: "即梦", how: "视频生成的模型下拉每个模型带一句特点说明（如擅长运镜 / 速度快），并提供灵感模板一键套用 prompt；照此加场景说明和 prompt 模板。", url: "https://jimeng.jianying.com/ai-tool/video/generate", shot: "33-jimeng.png" },
  ],
};

type Row = { m: ModelId; tag: string; cost: "Low cost" | "Medium cost" | "High cost" };
/* 场景标签和成本档为示意 */
const ROWS: Row[] = [
  { m: "seedance", tag: "Best for product detail", cost: "High cost" },
  { m: "kling3", tag: "Best for people", cost: "Medium cost" },
  { m: "kling4", tag: "Best for Chinese text", cost: "Medium cost" },
  { m: "wan", tag: "Fast & low cost", cost: "Low cost" },
];

const GOALS = ["Product close-up", "Person on camera", "Chinese text on screen", "Quick draft"];
const TEMPLATES = ["Product 360° spin", "Model walks to camera", "Unboxing", "Hand pick-up"];
const TEMPLATE_PROMPT =
  "Product 360° spin: the LUMEA serum bottle turns slowly on a glossy pink pedestal, soft studio light, the label stays sharp and readable, clean pastel background, ends on the front label.";

export default function Screen({ state, setState }: ScreenProps) {
  const applied = state === "applied";
  const model: ModelId = applied ? "seedance" : "kling3";

  return (
    <CanvasShell title="LUMEA Serum Launch">
      <div className="absolute inset-y-0 right-0" style={{ left: 60 }}>
        <MediaNode x={96} y={110} w={160} kind="image" title="Product · Image" src={MEDIA.serumSquare} ratio="1/1" />
        <Curve from={[256, 200]} to={[330, 220]} hl />
        <EmptyNode x={330} y={96} w={240} h={260} kind="video" title="Shot 1 · Video" selected />

        <GenPanel
          x={330}
          y={384}
          w={660}
          prompt={applied ? TEMPLATE_PROMPT : <span className="text-[#9E9E9E]">Describe the video you want…</span>}
          params={
            <>
              <ModelPill m={model} open={state === "default" || state === "choose"} onClick={() => setState(state === "default" ? "applied" : "default")} />
              <ParamPill>9:16</ParamPill>
              <ParamPill>{applied ? "1080p" : "720p"}</ParamPill>
              <ParamPill>{applied ? "5s" : "4s"}</ParamPill>
            </>
          }
          right={<GenerateBtn label={applied ? "Generate · 5s" : "Generate · 4s"} credits={applied ? 683 : 108} />}
        >
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[12px] font-semibold text-[#6F6C6C]">Try a template</span>
            {TEMPLATES.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => setState("applied")}
                className={`inline-flex h-7 items-center rounded-md border px-2.5 text-[12px] font-medium ${applied && i === 0 ? "border-[#FF5E1A] bg-[#FFF3EC] text-[#250B03]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:border-[#C9C9C9]"}`}
              >
                {applied && i === 0 ? <Check size={12} className="mr-1 text-[#FF5E1A]" /> : null}
                {t}
              </button>
            ))}
          </div>
        </GenPanel>

        {/* 模型下拉:场景标签 + 成本档 */}
        {state === "default" ? (
          <Pop x={330} y={140} w={420} className="p-1.5">
            <button type="button" onClick={() => setState("choose")} className="flex h-12 w-full items-center gap-2.5 rounded-md bg-[#FFF3EC] px-2.5 text-left hover:bg-[#FFE9DC]">
              <Compass size={18} className="text-[#FF5E1A]" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-bold text-[#250B03]">Help me choose</div>
                <div className="text-[12px] text-[#6F6C6C]">Tell us what you&apos;re making, we&apos;ll set it up</div>
              </div>
            </button>
            <div className="mt-1 px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#9E9E9E]">ALL MODELS</div>
            {ROWS.map((r, i) => (
              <button key={r.m} type="button" onClick={() => setState("applied")} className={`flex h-[52px] w-full items-center gap-2.5 rounded-md px-2.5 text-left hover:bg-[#F5F5F5] ${i === 1 ? "bg-[#F5F5F5]" : ""}`}>
                <ModelLogo m={r.m} size={20} />
                <div className="min-w-0 flex-1">
                  <div className={`text-[13px] text-[#250B03] ${i === 1 ? "font-bold" : "font-semibold"}`}>{MODELS[r.m].name}</div>
                  <div className="text-[12px] text-[#6F6C6C]">{r.tag}</div>
                </div>
                <span className="text-[12px] text-[#9E9E9E]">{r.cost}</span>
                {i === 1 ? <Check size={14} className="text-[#FF5E1A]" /> : <span className="w-[14px]" />}
              </button>
            ))}
            <div className="my-1 h-px bg-[#E8E8E8]" />
            <button type="button" onClick={() => setState("guide")} className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-[12px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
              <CirclePlay size={15} className="text-[#6F6C6C]" /> Watch the 2-min guide
            </button>
          </Pop>
        ) : null}

        {/* Help me choose */}
        {state === "choose" ? (
          <Pop x={330} y={110} w={440} className="p-4">
            <div className="flex items-center gap-2">
              <Compass size={17} className="text-[#FF5E1A]" />
              <div className="flex-1 text-[15px] font-bold text-[#250B03]">Help me choose</div>
              <button type="button" onClick={() => setState("default")} className="text-[#9E9E9E] hover:text-[#250B03]">
                <X size={16} />
              </button>
            </div>
            <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">What is this video about?</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {GOALS.map((g, i) => {
                const on = i < 2;
                return (
                  <span key={g} className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[12px] font-medium ${on ? "border-[#FF5E1A] bg-[#FFF3EC] text-[#250B03]" : "border-[#E8E8E8] text-[#250B03]"}`}>
                    {on ? <Check size={12} className="text-[#FF5E1A]" /> : null}
                    {g}
                  </span>
                );
              })}
            </div>
            <div className="mt-4 rounded-lg border border-[#E8E8E8] p-3">
              <div className="text-[11px] font-semibold text-[#9E9E9E]">RECOMMENDED</div>
              <div className="mt-1.5 flex items-center gap-2">
                <ModelLogo m="seedance" size={20} />
                <span className="text-[14px] font-bold text-[#250B03]">Seedance 2.5</span>
                <Tag tone="orange">Best for product detail</Tag>
              </div>
              <div className="mt-2 flex gap-1.5">
                {["9:16", "1080p", "5s"].map((p) => (
                  <span key={p} className="inline-flex h-6 items-center rounded bg-[#F5F5F5] px-2 text-[12px] font-medium text-[#250B03]">
                    {p}
                  </span>
                ))}
              </div>
              <div className="mt-2 text-[12px] leading-[18px] text-[#6F6C6C]">Keeps the label sharp in close-ups and faces natural. 1080p so the product text stays readable.</div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Btn kind="dark" size="md" onClick={() => setState("applied")}>
                Use this
              </Btn>
              <Btn kind="ghost" size="md" onClick={() => setState("default")}>
                See all models
              </Btn>
              <button type="button" onClick={() => setState("guide")} className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#250B03] underline underline-offset-2">
                <CirclePlay size={14} /> 2-min guide
              </button>
            </div>
          </Pop>
        ) : null}
      </div>

      {applied ? (
        <Toast action="Undo">
          <Sparkles size={15} /> Seedance 2.5 · 9:16 · 1080p · 5s applied
        </Toast>
      ) : null}

      {state === "guide" ? (
        <Modal
          title="Pick the right model in 2 minutes"
          subtitle="A quick tour before your first video. You can find it again under the model menu."
          width={760}
          onClose={() => setState("default")}
          footer={
            <>
              <Btn kind="ghost" onClick={() => setState("default")}>
                Skip
              </Btn>
              <Btn kind="dark" onClick={() => setState("choose")}>
                Help me choose
              </Btn>
            </>
          }
        >
          <div className="flex gap-5">
            <div className="relative w-[220px] shrink-0 overflow-hidden rounded-xl">
              <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-xl" />
              <span className="absolute bottom-2 left-2 inline-flex h-6 items-center rounded bg-black/55 px-2 text-[11px] font-semibold text-white">2:04</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
              {[
                ["Start from your goal", "Product close-up, person on camera or text on screen — each needs a different model."],
                ["Read the tag under each model", "“Best for people”, “Fast & low cost”… the tag tells you what it does well."],
                ["Draft cheap, then go 1080p", "Try a short 720p draft first. Switch to 1080p once the motion looks right."],
              ].map(([t, d], i) => (
                <div key={t} className="flex gap-3 rounded-lg bg-[#F7F7F7] p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-bold text-[#250B03]">{i + 1}</span>
                  <div>
                    <div className="text-[13px] font-semibold text-[#250B03]">{t}</div>
                    <div className="mt-0.5 text-[12px] leading-[18px] text-[#6F6C6C]">{d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      ) : null}
    </CanvasShell>
  );
}
