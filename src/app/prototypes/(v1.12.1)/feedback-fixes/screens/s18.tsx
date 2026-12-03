"use client";

/* #18 配音方案预估积分：音频方案按文本长度和模型算出预估值(不再显示 0),写明按实际时长计费;
   生成完成后结果卡显示实扣，并和预估对照;估不出来时显示「约 xx」而不是 0。 */

import { AudioLines, Check, Info, Pause, Play } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, CreditIcon, IconBtn, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, PlanCard, PlanRow, ScrollEnd, Waveform } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：配音方案按字数预估积分，不再是 0" },
    { id: "done", label: "生成完成：结果卡显示实扣，和预估对得上" },
    { id: "unknown", label: "估不准时：写「约 20,按实际时长计费」,不能显示 0" },
  ],
  feature: [
    "Agent 出配音方案时，方案卡的这一行按脚本字数估时长(约 20 秒 / 38 个字)、按所选模型和声音算出积分，和图片、视频方案走同一套预估，Total credits 不再出现 0。",
    "行内参数写清：模型 · 声音 · 预估时长 · 字数;积分旁边加「≈」,下面一行小字说明「Estimated from script length — final charge is based on the actual audio length」。",
    "点 Generate 后生成完成，结果卡显示音频播放器(波形 + 时长)和「Charged 21 credits · estimate was ≈21」,一致时显示绿色对勾。",
    "实扣和预估有偏差时，结果卡写明原因(如「Audio ran 23s, longer than estimated」),让用户知道差在哪。",
  ],
  edge: [
    "模型没有返回单价、估不出来：积分位置显示「~20」,说明写「Billed by actual length, about 20 credits」,任何情况下都不能显示 0。",
    "克隆声音、音乐生成等其他音频类型同样走这套预估;开发排查是否也有预估为 0 的情况。",
    "脚本超过模型单次上限(如 5,000 字):方案里自动拆成多段，每段单独预估，合计显示在 Total。",
    "积分不足以覆盖预估：Generate 按钮变成 Top up,写出差额。",
  ],
  refs: [
    {
      name: "ElevenLabs",
      how: "文本转语音按字符数计费，每个字母、数字、标点和空格都算，用户在生成前就能按脚本长度算出要花多少；不同模型单价不同。我们照这个按脚本字数预估配音积分并在方案里写出字数。",
      url: "https://elevenlabs.io/docs/help-center/account/general/how-is-character-length-calculated",
      shot: "18-elevenlabs.png",
    },
    {
      name: "ElevenLabs",
      how: "官方说明 v3 等模型的消耗规则(按字符、不同模型倍率),和网页端 / API 的换算。我们照这个在方案行里写清模型和计费依据。",
      url: "https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-much-does-it-cost-to-generate-using-eleven-v3-alpha",
      shot: "18-elevenlabs-2.png",
    },
  ],
};

const SCRIPT = "「LUMEA 煥采精華，一滴就水潤。全新粉紅精華，買一送一，只限今個星期！」";

export default function Screen({ state, setState }: ScreenProps) {
  const unknown = state === "unknown";
  return (
    <AgentShell history={AGENT_HISTORY} activeIndex={3} title="Cantonese voiceover script" composer={<AgentComposer />}>
      <UserMsg>Make a Cantonese voiceover with my cloned voice for this script: {SCRIPT}</UserMsg>
      <AgentMsg>Here&apos;s the voiceover plan. I estimated the cost from the script length.</AgentMsg>
      <div className="pl-[38px]">
        {state === "done" ? (
          <div className="flex w-full items-center gap-4 rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <IconBtn title="Pause" className="size-10 rounded-full bg-[#250B03] text-white hover:bg-[#3a1a10]">
              <Pause size={16} />
            </IconBtn>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <AudioLines size={14} className="text-[#6F6C6C]" />
                <span className="text-[14px] font-semibold">LUMEA voiceover · Cantonese</span>
                <span className="ml-auto text-[12px] tabular-nums text-[#9E9E9E]">0:07 / 0:19</span>
              </div>
              <div className="mt-1.5">
                <Waveform bars={92} played={0.37} />
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#6F6C6C]">
                Seed Audio 1.0 · Host clone · 19s
                <span className="ml-auto inline-flex items-center gap-1 font-medium text-[#0B7A2B]">
                  <Check size={13} />
                  Charged <CreditIcon size={11} /> 21 · estimate was ≈21
                </span>
              </div>
            </div>
          </div>
        ) : (
          <PlanCard label="1 audio" total={unknown ? "~20" : 21} genLabel="Generate 1 audio" onGenerate={() => setState("done")}>
            <PlanRow
              idx="01"
              title="LUMEA voiceover · Cantonese"
              meta={unknown ? "Seed Audio 1.0 · Host clone · ~20s" : "Seed Audio 1.0 · Host clone · ~20s · 38 characters"}
              sub={SCRIPT}
              credits={unknown ? "~20" : "≈21"}
            >
              <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
                <Info size={12} className="shrink-0" />
                {unknown ? "Billed by actual audio length, about 20 credits." : "Estimated from script length — final charge is based on the actual audio length."}
                {unknown ? <Tag className="ml-1">Estimate</Tag> : null}
              </div>
            </PlanRow>
          </PlanCard>
        )}
      </div>
      {state === "done" ? (
        <AgentMsg>
          Your voiceover is ready — 19 seconds, 21 credits, same as estimated. Want me to add it to the Reel next?
          <div className="mt-2 flex gap-1.5">
            <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-3 text-[12px] font-semibold hover:bg-[#F5F5F5]">
              <Play size={12} />
              Add to Reel
            </button>
          </div>
        </AgentMsg>
      ) : null}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
