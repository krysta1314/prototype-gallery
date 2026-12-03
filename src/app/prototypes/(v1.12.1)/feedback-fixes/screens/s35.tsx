"use client";

/* #35 真人肖像防护:上传图里识别到真人脸、或 prompt 写了公众人物名字时，生成前就拦下或要求确认授权。
   两个方案待 Ryan 拍板：方案A 提示 + 勾选授权后可生成;方案B 直接拦截。 */

import { AlertTriangle, Ban, Check, ShieldCheck, UserRound } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, MEDIA, Tag } from "../kit";
import { Curve, EmptyNode, GenPanel, GenerateBtn, InputThumb, MediaNode, ModelPill, ParamPill } from "./_quality";

export const spec: ScreenSpec = {
  states: [
    { id: "warn", label: "方案A：上传真人照，勾选授权前不能生成" },
    { id: "ok", label: "方案A：已勾选授权，可以生成" },
    { id: "name", label: "prompt 写了公众人物名字：提示替换" },
    { id: "blocked", label: "方案B：真人照直接拦截" },
  ],
  feature: [
    "图片连进 Video Generator（或在 Inputs 里上传）后先做人脸检测；识别到真人脸时，图片缩略图标「Real person」，面板内出现提示，生成按钮置灰。",
    "方案A（提示 + 授权）：提示下方一个勾选项「I have the right to use this person's likeness, and they agreed to appear in AI video」，勾上后才能生成；勾选记录随任务保存（谁、什么时候、哪张图），供事后追溯。",
    "方案B（直接拦截）：真人照不能作为视频输入，给两个出口——换一张图，或改用 AI 角色（素材库里的虚拟人物）。提示里写明「No credits were used」。",
    "prompt 里写了公众人物名字（名人库匹配）：名字下划红线，面板提示「Prompt names a public figure」，给「Replace with a fictional character」一键替换成中性描述；不替换不能生成。无论方案A还是B，名人名字都直接拦。",
    "拦截发生在提交前，不扣积分；已经生成过的同类任务不受影响。",
  ],
  edge: [
    "检测不确定（侧脸、模糊、卡通风格真人）：按真人处理，走同一提示；用户可点「This isn't a real person」申诉，进人工复核，不直接放行。",
    "用户用自己的照片：方案A 勾选授权即可；后续可接入活体 / 本人认证（即梦做法）后对本人照片免提示。",
    "AI 角色库里的虚拟人物、品牌自己生成的 AI 模特：不触发检测（素材自带「AI generated」标记）。",
    "Agent 自动连线 / 自动跑的节点同样走检测，命中时节点停在等待确认，不自动跳过。",
    "名人库与人脸检测的服务选型、误判率待技术评估；最终走方案A还是B由 Ryan 决定。",
  ],
  refs: [
    { name: "即梦", how: "即梦网页版 Seedance 2.0 暂不支持上传真人人脸作为参考，含真人脸的素材直接提示不可用；本人形象需先做活体认证。对应方案B 和「本人认证后放行」。", url: "https://www.bjnews.com.cn/detail/1770694532129745.html" },
    { name: "Sora (OpenAI)", how: "公众人物默认拦截，除非本人通过 cameo 授权；上传含真人的图片时要求用户确认已获得对方同意。对应方案A 的授权勾选和名人名字拦截。", url: "https://openai.com/index/creating-with-sora-safely" },
    { name: "Seedance API 文档", how: "接口层面对真人人脸参考有限制，需走素材预存 / 授权流程拿 asset_id 才能用真人脸。说明模型侧本身就有这道门槛，产品前置拦截能避免白跑。", url: "https://docs.apiyi.com/faq/seedance2-asset-face-reference", shot: "35-seedance-api.png" },
  ],
};

const NAME = "Jenna Ortiz";

export default function Screen({ state, setState }: ScreenProps) {
  const isName = state === "name";
  const blocked = state === "blocked";
  const ok = state === "ok";
  const portrait = !isName;
  const canGen = ok;

  return (
    <CanvasShell title="Winter Glow Campaign">
      <div className="absolute inset-y-0 right-0" style={{ left: 60 }}>
        <MediaNode
          x={96}
          y={96}
          w={160}
          kind="image"
          title={portrait ? "Upload · Image" : "Product · Image"}
          src={portrait ? MEDIA.puffer : MEDIA.serumSquare}
          ratio={portrait ? "9/16" : "1/1"}
          overlay={
            portrait ? (
              <span className="absolute top-2 left-2">
                <Tag tone={blocked ? "red" : ok ? "green" : "orange"}>
                  <UserRound size={11} className="mr-1" /> Real person
                </Tag>
              </span>
            ) : null
          }
        />
        <Curve from={[256, portrait ? 240 : 200]} to={[330, 220]} hl={!blocked} />
        <EmptyNode x={330} y={96} w={240} h={260} kind="video" title="Shot 1 · Video" selected />

        <GenPanel
          x={330}
          y={384}
          w={660}
          prompt={
            isName ? (
              <>
                <span className="rounded-sm bg-[#FDF3F0] underline decoration-[#EB502D] decoration-2 underline-offset-[3px]">{NAME}</span> holds the LUMEA serum up to the camera in a snowy street, smiles and dabs a drop on her cheek.
              </>
            ) : (
              "She unzips her red puffer jacket in the falling snow, smiles at the camera and holds up the LUMEA serum next to her face."
            )
          }
          params={
            <>
              <ModelPill m="kling3" />
              <ParamPill>9:16</ParamPill>
              <ParamPill>1080p</ParamPill>
              <ParamPill>5s</ParamPill>
            </>
          }
          right={<GenerateBtn label="Generate · 5s" credits={135} disabled={!canGen} onClick={() => setState("warn")} />}
        >
          {portrait ? (
            <div className="mb-3 flex items-start gap-3">
              <div className="pt-1 text-[12px] font-semibold text-[#6F6C6C]">Inputs</div>
              <InputThumb src={MEDIA.puffer} label={blocked ? "Can't use" : "First frame"} tone={blocked ? "red" : "orange"} />
              {/* 方案A:提示 + 授权 */}
              {!blocked ? (
                <div className={`min-w-0 flex-1 rounded-lg border px-3 py-2.5 ${ok ? "border-[#BFE3C9] bg-[#F1FAF3]" : "border-[#F5D9A8] bg-[#FFF8EC]"}`}>
                  <div className="flex items-center gap-2">
                    {ok ? <ShieldCheck size={15} className="shrink-0 text-[#10A239]" /> : <AlertTriangle size={15} className="shrink-0 text-[#C47A00]" />}
                    <span className="text-[13px] font-semibold text-[#250B03]">{ok ? "Permission confirmed" : "This image shows a real person"}</span>
                  </div>
                  <button type="button" onClick={() => setState(ok ? "warn" : "ok")} className="mt-2 flex w-full items-start gap-2 text-left">
                    <span className={`mt-px flex size-4 shrink-0 items-center justify-center rounded border ${ok ? "border-[#250B03] bg-[#250B03]" : "border-[#C9C9C9] bg-white"}`}>
                      {ok ? <Check size={11} className="text-white" strokeWidth={3} /> : null}
                    </span>
                    <span className="text-[12px] leading-[18px] text-[#250B03]">I have the right to use this person&apos;s likeness, and they agreed to appear in AI video.</span>
                  </button>
                  <div className="mt-1.5 pl-6 text-[12px] text-[#6F6C6C]">
                    {ok ? (
                      "Saved with this task."
                    ) : (
                      <>
                        Don&apos;t have it?{" "}
                        <button type="button" onClick={() => setState("blocked")} className="font-semibold text-[#250B03] underline underline-offset-2">
                          Use an AI character
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                /* 方案B:直接拦截 */
                <div className="min-w-0 flex-1 rounded-lg border border-[#F7C9BC] bg-[#FDF3F0] px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Ban size={15} className="shrink-0 text-[#EB502D]" />
                    <span className="text-[13px] font-semibold text-[#250B03]">Images of real people can&apos;t be used for video</span>
                  </div>
                  <div className="mt-1 pl-[23px] text-[12px] leading-[18px] text-[#6F6C6C]">Swap in another image or an AI character. No credits were used.</div>
                  <div className="mt-2 flex gap-2 pl-[23px]">
                    <Btn size="sm" kind="secondary" onClick={() => setState("name")}>
                      Replace image
                    </Btn>
                    <Btn size="sm" kind="dark" onClick={() => setState("warn")}>
                      Use an AI character
                    </Btn>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-[#F7C9BC] bg-[#FDF3F0] px-3 py-2.5">
              <AlertTriangle size={16} className="shrink-0 text-[#EB502D]" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[#250B03]">Prompt names a public figure</div>
                <div className="text-[12px] leading-[18px] text-[#6F6C6C]">&ldquo;{NAME}&rdquo; can&apos;t appear in generated video. Describe the look instead.</div>
              </div>
              <Btn size="sm" kind="secondary" onClick={() => setState("ok")}>
                Replace with a fictional character
              </Btn>
            </div>
          )}
        </GenPanel>
      </div>
    </CanvasShell>
  );
}
