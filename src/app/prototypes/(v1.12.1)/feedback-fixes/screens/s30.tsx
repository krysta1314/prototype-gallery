"use client";

/* #30 首帧和参考图分清角色:Video Generator 连入多张图时，每张图标明 First frame / Last frame / Reference,
   默认第一张 = 首帧，其余 = 参考(不再默认当尾帧);点标签改角色;按模型能力显示可选角色，用不上时直接提示。 */

import { AlertTriangle, Check, Image as ImageIcon, Video } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, MEDIA, Media, Tag } from "../kit";
import { Curve, GenPanel, GenerateBtn, InputThumb, MODELS, ModelLogo, ModelPill, ParamPill, Pop, type ModelId } from "./_quality";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：每张图标明角色（首帧 + 参考）" },
    { id: "role", label: "点角色标签：选首帧 / 尾帧 / 参考" },
    { id: "models", label: "模型下拉：写明每个模型支持哪些角色" },
    { id: "unsupported", label: "异常：换到不支持参考图的模型" },
  ],
  feature: [
    "图片连到 Video Generator 后，节点下方面板的 Inputs 区按连入顺序列出每张图，图下方小标签写明它的角色；画布连线中点也显示同一个角色名，一眼看出哪条线是首帧。",
    "默认规则：第一张 = First frame，其余 = Reference。只有用户明确选了 Last frame 才当尾帧，不再把第二张默认当尾帧（Kling 片尾变回白底产品图就是这个原因）。",
    "点角色标签 → 下拉三个选项，每项带一句说明：First frame「Video starts on this image」、Last frame「Video ends on this image」、Reference「Keeps its look, not shown as a frame」。首帧、尾帧各只能有一张，选了已被占用的角色时原来那张自动改成 Reference。",
    "模型下拉每项右侧列出支持的角色（First / Last / Ref），当前输入用不上的角色置灰。",
    "换到不支持当前角色的模型：对应图片的标签变红「Not used」，面板内出现提示，给两个出口——换回支持的模型，或把这张图改成首帧 / 尾帧。",
  ],
  edge: [
    "模型同时只能用首帧或参考（如部分模型不允许首帧 + 参考图同时提交）：选第二个角色时提示「This model can't mix a first frame with references」，并给「Use as reference instead」。",
    "参考图数量超过模型上限：超出的图标签显示「Over limit」，提示上限数量，生成时不提交这些图。",
    "首帧和视频比例不一致：比例胶囊旁显示「Follows first frame」，不再按设置的比例裁切。",
    "各模型支持哪些角色以实际 API 为准（参考 v1.12 视频模型输入模式表），图中为示意。",
  ],
  refs: [
    { name: "即梦", how: "视频生成把「首尾帧」和「全能参考」分成两个入口；全能参考里用 @图片1 指定「作为首帧」或「作为参考」，每张素材的用途由用户写明，不靠模型猜。照此让每张图有明确角色。", url: "https://jimeng.jianying.com/ai-tool/video/generate", shot: "30-jimeng.png" },
    { name: "Kling", how: "Kling O1 参考生视频把 Elements（参考主体）、Reference images 和 Start frame 分成不同输入槽位，上限各自写明。照此在 Inputs 区给每张图分角色。", url: "https://fal.ai/models/fal-ai/kling-video/o1/reference-to-video", shot: "30-kling.png" },
    { name: "Runway", how: "Gen-4 Turbo 起支持 First / Last / First+Last keyframes，References 是独立入口；参考图和关键帧在界面上明确分开。", url: "https://runwayml.com/changelog", shot: "30-runway.png" },
  ],
};

type Role = "first" | "last" | "ref";
const ROLE_LABEL: Record<Role, string> = { first: "First frame", last: "Last frame", ref: "Reference" };
const ROLE_HINT: Record<Role, string> = { first: "Video starts on this image", last: "Video ends on this image", ref: "Keeps its look, not shown as a frame" };

/* 图中为示意，以各模型实际 API 为准 */
const SUPPORT: { m: ModelId; roles: Role[]; credits: number }[] = [
  { m: "kling3", roles: ["first", "last", "ref"], credits: 108 },
  { m: "kling4", roles: ["first", "last", "ref"], credits: 120 },
  { m: "seedance", roles: ["first", "last", "ref"], credits: 272 },
  { m: "wan", roles: ["first", "last"], credits: 96 },
];

export default function Screen({ state, setState }: ScreenProps) {
  const model: ModelId = state === "unsupported" ? "wan" : "kling3";
  const bad = state === "unsupported";

  return (
    <CanvasShell title="Cheers Card Launch">
      <div className="absolute inset-y-0 right-0" style={{ left: 60 }}>
      {/* 上游两张图 */}
      <div className="absolute z-10" style={{ left: 96, top: 96, width: 150 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <ImageIcon size={13} /> Scene · Image
        </div>
        <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
          <Media src={MEDIA.serum2} ratio="9/16" rounded="rounded-none" />
        </div>
      </div>
      <div className="absolute z-10" style={{ left: 96, top: 420, width: 150 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <ImageIcon size={13} /> Product · Image
        </div>
        <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
          <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
        </div>
      </div>
      <Curve from={[246, 230]} to={[330, 210]} hl />
      <Curve from={[246, 520]} to={[330, 250]} hl={!bad} />
      {/* 连线上的角色名 */}
      <span className="absolute z-20" style={{ left: 254, top: 178 }}>
        <Tag tone="orange">First frame</Tag>
      </span>
      <span className="absolute z-20" style={{ left: 250, top: 360 }}>
        <Tag tone={bad ? "red" : "neutral"}>{bad ? "Not used" : "Reference"}</Tag>
      </span>

      {/* 视频节点 */}
      <div className="absolute z-10" style={{ left: 330, top: 96, width: 240 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <Video size={13} /> Shot 1 · Video
        </div>
        <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-[#FF5E1A] bg-white text-center ring-[3px] ring-[#FF5E1A]/12">
          <Video size={18} className="text-[#6F6C6C]" />
          <div className="mt-2 text-[13px] font-semibold">No Video Generated</div>
          <div className="mt-1 px-8 text-[12px] leading-[18px] text-[#9E9E9E]">Configure settings and start generation</div>
        </div>
      </div>

      <GenPanel
        x={330}
        y={384}
        w={640}
        prompt="The camera slowly pushes in on the serum bottle on a sunlit marble counter, petals drifting past. Keep the bottle shape and label exactly like the product photo."
        params={
          <>
            <ModelPill m={model} open={state === "models"} onClick={() => setState(state === "models" ? "default" : "models")} />
            <ParamPill>9:16</ParamPill>
            <ParamPill>1080p</ParamPill>
            <ParamPill>4s</ParamPill>
          </>
        }
        right={<GenerateBtn label="Generate · 4s" credits={bad ? 96 : 108} />}
      >
        <div className="mb-3 flex items-start gap-4">
          <div className="pt-1 text-[12px] font-semibold text-[#6F6C6C]">Inputs</div>
          <InputThumb src={MEDIA.serum2} label="First frame" tone="orange" onClick={() => setState("role")} />
          <InputThumb src={MEDIA.serumSquare} label={bad ? "Not used" : "Reference"} tone={bad ? "red" : "neutral"} active={state === "role"} onClick={() => setState(state === "role" ? "default" : "role")} />
          <div className="ml-1 min-w-0 flex-1 rounded-lg bg-[#F7F7F7] px-3 py-2 text-[12px] leading-[18px] text-[#6F6C6C]">
            <div>
              <span className="font-semibold text-[#250B03]">First frame</span> · Video starts on the scene image
            </div>
            <div>
              <span className="font-semibold text-[#250B03]">Reference</span> · Keeps the product&apos;s look, never shown as a frame
            </div>
          </div>
        </div>
        {bad ? (
          <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-[#F7C9BC] bg-[#FDF3F0] px-3 py-2.5">
            <AlertTriangle size={16} className="shrink-0 text-[#EB502D]" />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-[#250B03]">Wan 3.0 Prime doesn&apos;t accept reference images</div>
              <div className="text-[12px] leading-[18px] text-[#6F6C6C]">Product · Image won&apos;t be used in this video.</div>
            </div>
            <Btn size="sm" kind="secondary" onClick={() => setState("default")}>
              Switch to Kling 3.0
            </Btn>
            <Btn size="sm" kind="ghost">
              Use as Last frame
            </Btn>
          </div>
        ) : null}
      </GenPanel>

      {/* 角色下拉 */}
      {state === "role" ? (
        <Pop x={470} y={478} w={320} className="p-1.5">
          {(["first", "last", "ref"] as Role[]).map((r) => (
            <button key={r} type="button" onClick={() => setState("default")} className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-[#F5F5F5] ${r === "ref" ? "bg-[#F5F5F5]" : ""}`}>
              <div className="min-w-0 flex-1">
                <div className={`text-[13px] text-[#250B03] ${r === "ref" ? "font-bold" : "font-medium"}`}>{ROLE_LABEL[r]}</div>
                <div className="text-[12px] text-[#9E9E9E]">{r === "first" ? "Scene · Image will switch to Reference" : ROLE_HINT[r]}</div>
              </div>
              {r === "ref" ? <Check size={15} className="text-[#FF5E1A]" /> : null}
            </button>
          ))}
        </Pop>
      ) : null}

      {/* 模型下拉:每个模型支持的角色 */}
      {state === "models" ? (
        <Pop x={330} y={326} w={400} className="p-1.5">
          <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#9E9E9E]">IMAGE ROLES EACH MODEL ACCEPTS</div>
          {SUPPORT.map((s, i) => {
            const fits = s.roles.includes("ref");
            return (
              <button key={s.m} type="button" onClick={() => setState(s.m === "wan" ? "unsupported" : "default")} className={`flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left hover:bg-[#F5F5F5] ${i === 0 ? "bg-[#F5F5F5]" : ""}`}>
                <ModelLogo m={s.m} size={18} />
                <div className="min-w-0 flex-1">
                  <div className={`text-[13px] text-[#250B03] ${i === 0 ? "font-bold" : "font-semibold"}`}>{MODELS[s.m].name}</div>
                  {!fits ? <div className="text-[11px] text-[#C93D1C]">Product · Image won&apos;t be used</div> : null}
                </div>
                <div className="flex gap-1">
                  {(["first", "last", "ref"] as Role[]).map((r) => (
                    <span key={r} className={`inline-flex h-5 items-center rounded px-1.5 text-[11px] font-semibold ${s.roles.includes(r) ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#C9C9C9] line-through"}`}>
                      {r === "first" ? "First" : r === "last" ? "Last" : "Ref"}
                    </span>
                  ))}
                </div>
                {i === 0 ? <Check size={14} className="text-[#FF5E1A]" /> : <span className="w-[14px]" />}
              </button>
            );
          })}
        </Pop>
      ) : null}
      </div>
    </CanvasShell>
  );
}
