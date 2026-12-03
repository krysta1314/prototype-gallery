"use client";

/* #19 Confirm 一次就执行：方案卡上的生成按钮直接触发执行，卡片原地变成「Confirmed · Generating」,
   不在对话里发一条「Confirm」消息让模型再理解;设置变了导致方案重算时，卡片顶部提示变化项并要求重新确认。 */

import { CircleCheck, LoaderCircle, RefreshCcw } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, GRAD, MEDIA, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, PlanCard, PlanRow, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "方案卡：点一次 Generate 即执行" },
    { id: "running", label: "点击后：卡片原地变成生成中，不发 Confirm 消息" },
    { id: "changed", label: "设置变了：顶部提示方案已更新，需重新确认" },
  ],
  feature: [
    "方案卡底部的「Generate 1 video」按钮直接调用执行，不经过模型去理解一句「Confirm」:点一次就开始生成。",
    "点击后对话里不新增用户消息;方案卡原地切换为已确认状态：头部标「Confirmed」,底部按钮区换成进度条 + 已用时间 + 预计时长，Cancel 变成「Stop」。",
    "同一方案只能确认一次：确认后按钮消失，再点卡片任何位置都不会重复提交;生成结果出现在卡片下方。",
    "用户在方案出来后改了 Model Settings(或在对话里改了参数)导致方案重算：卡片顶部出现提示条「Settings changed — plan updated」,变化项写成「Duration 20s → 15s」,积分同步更新，需要重新点一次生成。",
    "用户在对话里打字「confirm」「go」「yes」:等同于点按钮，同样直接执行，不会重新出方案。",
  ],
  edge: [
    "点击后网络失败、任务没有提交成功：卡片回到待确认状态并提示「Couldn't start. Try again.」,不扣积分。",
    "方案卡已过期(会话里又出了新方案):旧卡片按钮置灰，标「Replaced by a newer plan」,避免点到旧方案。",
    "被模型重新出方案的那一轮不应产生对话 token 费用(本次后台记录多扣 66 积分);改成按钮执行后不会再发生。",
    "Stop 后已产生的积分按实际进度结算并在卡片上写明。",
  ],
  refs: [
    {
      name: "Cursor",
      how: "Plan mode 生成计划后，用户点计划上的「Build」按钮就开始执行，按钮随后变成「Built」;执行不靠再发一句话让模型理解。我们照这个让方案卡的生成按钮直接触发执行并原地变状态。",
      url: "https://cursor.com/docs/agent/plan-mode",
    },
    {
      name: "Claude Code",
      how: "计划模式结束时弹出明确的「是否执行这个计划」选项，用户选一次即开始执行，不需要在对话里再打一遍确认。我们照这个把确认做成一个动作而不是一条消息。",
      url: "https://docs.anthropic.com/en/docs/claude-code/common-workflows",
      shot: "19-claude-code.png",
    },
  ],
};

export default function Screen({ state, setState }: ScreenProps) {
  const running = state === "running";
  const changed = state === "changed";
  return (
    <AgentShell history={AGENT_HISTORY} activeIndex={0} title="LUMEA serum launch Reel" composer={<AgentComposer />}>
      <UserMsg attachments={[MEDIA.puffer, MEDIA.serum1]}>Make a 20s 9:16 launch Reel for LUMEA serum with this host and our bottle.</UserMsg>
      <AgentMsg>Here&apos;s the plan — 4 shots, host holding the bottle by a window, ending on the product. Generate when you&apos;re ready.</AgentMsg>
      <div className="pl-[38px]">
        <PlanCard
          label="1 video"
          badge={
            running ? (
              <Tag tone="green">
                <CircleCheck size={11} />
                Confirmed
              </Tag>
            ) : null
          }
          top={
            changed ? (
              <div className="flex items-center gap-2 border-b border-[#F7D9B8] bg-[#FFF8EE] px-4 py-2.5 text-[12px] text-[#7A4A00]">
                <RefreshCcw size={13} />
                <b>Settings changed — plan updated.</b>
                <span>
                  Duration <s className="text-[#B08A50]">20s</s> → <b>15s</b> · Credits <s className="text-[#B08A50]">1,680</s> → <b>1,260</b>
                </span>
                <span className="ml-auto">Please confirm again</span>
              </div>
            ) : null
          }
          total={changed ? 1260 : 1680}
          genLabel="Generate 1 video"
          onGenerate={() => setState("running")}
          footer={
            running ? (
              <div className="border-t border-[#E8E8E8] px-4 py-3.5">
                <div className="flex items-center gap-2 text-[13px]">
                  <LoaderCircle size={15} className="animate-spin text-[#FF5E1A]" />
                  <span className="font-semibold">Generating</span>
                  <span className="text-[#6F6C6C]">· 0:42 elapsed · usually ~4 min</span>
                  <button type="button" onClick={() => setState("default")} className="ml-auto h-8 rounded-md px-3 text-[12px] font-semibold text-[#6F6C6C] hover:bg-[#F5F5F5]">
                    Stop
                  </button>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#F0F0F0]">
                  <div className={`h-full w-[18%] rounded-full ${GRAD}`} />
                </div>
                <div className="mt-2 font-mono text-[12px] text-[#9E9E9E]">1,680 credits reserved · refunded if it fails</div>
              </div>
            ) : undefined
          }
        >
          <PlanRow
            idx="01"
            title="LUMEA launch Reel · window light"
            meta={
              changed ? (
                <>
                  Wan 3.0 Prime · 9:16 · <b className="text-[#250B03]">15s</b> · 1080p
                </>
              ) : (
                "Wan 3.0 Prime · 9:16 · 20s · 1080p"
              )
            }
            sub="Shot 1: host lifts the pink bottle into the window light, slow push-in…"
            credits={changed ? "1,260" : "1,680"}
          />
        </PlanCard>
      </div>
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
