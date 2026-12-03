"use client";
/* #29 模板节点空着要说清楚为什么：运行失败显示 Failed + 原因 + Retry;有意留给用户的步骤标「Your turn」并直接放生成按钮;
   用模板新建时提示样例结果复制了几个;后台发布模板前自动检查空节点 */
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Media, MEDIA, Modal, Tag, Toast } from "../kit";
import { Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { Check, CircleAlert, CircleX, Loader2, RotateCw, Sparkles } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Failed / Your turn / Done 一眼分清" },
    { id: "retrying", label: "点 Retry：只重跑这一个节点" },
    { id: "copied", label: "用模板新建：提示样例结果复制了几个" },
    { id: "admin", label: "后台发布模板：空节点被拦住" },
  ],
  feature: [
    "运行失败或被跳过的节点不再退回「No Video Generated」的空白样子：标题旁红色「Failed」，卡片里写原因（如 The model timed out）和是否扣了积分（No credits were charged），并放 Retry 按钮。",
    "点 Retry → 只重跑这一个节点，节点显示进度；其他节点不动。",
    "模板里有意留给用户自己生成的节点：橙色边框 + 标题旁「Your turn」，卡片里写「Generate this step」和一句说明，生成按钮（带积分）直接放在节点里，和失败状态一眼区分。",
    "已有结果的节点标题旁绿色「Done」。",
    "从模板新建项目 → 顶部提示「Workflow added · 4 of 4 sample results copied」；如果有没复制成功的，提示里写出是哪个节点（如「3 of 4 copied · Variation 1 is missing」）。",
    "后台发布模板时自动检查：发现没有产出、也没标 Your turn 的生成节点 → 拦住不能发布，列出是哪个节点，给「Generate a sample」或「Mark as Your turn」两个处理方式。",
  ],
  edge: [
    "失败原因是积分不足 → 卡片写「Not enough credits」，按钮改成「Get more credits」，不显示 Retry。",
    "失败原因是内容审核不通过 → 写「This prompt was blocked by the safety filter. Edit the prompt and try again.」，按钮改为 Edit prompt。",
    "同一个节点连续失败 3 次 → Retry 旁加「Try another model」，打开模型选择。",
    "Your turn 节点缺少必填输入（如没有接产品图）→ 生成按钮置灰，节点里写缺哪一项，点一下高亮对应的输入点。",
  ],
  refs: [
    {
      name: "Luma",
      how: "帮助中心「Generation Failed」：生成失败会明确标出失败状态，并说明失败的生成自动退还积分。我们失败卡片写原因 + 是否扣积分参照它。",
      url: "https://lumaai-help.freshdesk.com/support/solutions/articles/151000221533-what-is-the-generation-failed-error-and-do-my-credits-get-refunded-",
    },
    {
      name: "Krea Nodes",
      how: "节点缺少参数时点节点就能看到缺的是哪个输入，并可只运行单个节点。我们的单节点 Retry 和 Your turn 缺输入提示参照它。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
      shot: "29-krea.png",
    },
    {
      name: "即梦",
      how: "画布里生成失败的节点直接显示失败原因和重试按钮，不会显示成空节点；失败不扣积分。",
      url: "https://jimeng.jianying.com/ai-tool/home",
    },
  ],
};

const SRC = { x: 150, y: 190, w: 220 };
const VX = 540;
const VYS = [86, 304, 522];
const W = 280;
const CARD_H = 160;
const FIN = { x: 960, y: 290, w: 240 };

export default function Screen({ state, setState }: ScreenProps) {
  const v1: "failed" | "retrying" | "done" = state === "retrying" ? "retrying" : state === "copied" ? "done" : "failed";
  const srcMid = SRC.y + 26 + 196;

  const title = (name: string, tag: ReactNode) => (
    <span className="flex min-w-0 items-center gap-1.5">
      {NODE_ICON.video}
      <span className="truncate">{name}</span>
      {tag}
    </span>
  );

  return (
    <Board title="Video Batch Variations" onBgClick={() => (state === "admin" ? setState("default") : null)}>
      {VYS.map((y, i) => (
        <Wire key={i} from={[SRC.x + SRC.w + 6, srcMid]} to={[VX - 6, y + 26 + CARD_H / 2]} />
      ))}
      {VYS.map((y, i) => (
        <Wire key={`f${i}`} from={[VX + W + 6, y + 26 + CARD_H / 2]} to={[FIN.x - 6, FIN.y + 26 + 80]} />
      ))}
      <Node {...FIN} title="Final cut · Timeline" icon={NODE_ICON.timeline}>
        <EmptyBody h={160} sub={v1 === "done" ? "Waiting for Variation 2" : "Waiting for Variation 1 and 2"} />
      </Node>

      <Node {...SRC} title="Source video" icon={NODE_ICON.video} meta="0:05">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>

      {/* Variation 1:失败 / 重试中 / 已复制样例 */}
      <Node
        x={VX}
        y={VYS[0]}
        w={W}
        titleSlot={title(
          "Variation 1",
          v1 === "failed" ? <Tag tone="red">Failed</Tag> : v1 === "retrying" ? <Tag tone="blue">Generating</Tag> : <Tag tone="green">Done</Tag>,
        )}
        cardClass={v1 === "failed" ? "!border-[#EB502D]/50" : ""}
      >
        {v1 === "done" ? (
          <Media src={MEDIA.ugc2} video ratio="7/4" rounded="rounded-none" />
        ) : v1 === "failed" ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-5 text-center" style={{ height: CARD_H }}>
            <span className="flex size-7 items-center justify-center rounded-full bg-[#FDECEA] text-[#EB502D]">
              <CircleX size={15} />
            </span>
            <span className="text-[14px] font-semibold">Generation failed</span>
            <span className="text-[12px] leading-[18px] text-[#6F6C6C]">The model timed out. No credits were charged.</span>
            <Btn kind="secondary" size="sm" icon={<RotateCw size={13} />} className="mt-0.5" onClick={() => setState("retrying")}>
              Retry
            </Btn>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5 px-5 text-center" style={{ height: CARD_H }}>
            <Loader2 size={20} className="animate-spin text-[#FF5E1A]" />
            <span className="text-[14px] font-semibold">Generating… 42%</span>
            <span className="text-[12px] leading-[18px] text-[#6F6C6C]">Only this node is running again.</span>
            <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-[#F5F5F5]">
              <div className="h-full w-[42%] rounded-full bg-[#FF5E1A]" />
            </div>
          </div>
        )}
      </Node>

      {/* Variation 2:留给用户 */}
      <Node x={VX} y={VYS[1]} w={W} titleSlot={title("Variation 2", <Tag tone="orange">Your turn</Tag>)} cardClass="!border-[#FF5E1A]">
        <div className="flex flex-col items-center justify-center gap-1.5 px-5 text-center" style={{ height: CARD_H }}>
          <span className="flex size-7 items-center justify-center rounded-full bg-[#FFF1E8] text-[#FF5E1A]">
            <Sparkles size={14} />
          </span>
          <span className="text-[14px] font-semibold">Generate this step</span>
          <span className="text-[12px] leading-[18px] text-[#6F6C6C]">Left empty on purpose. Run it with your own product.</span>
          <Btn kind="primary" size="sm" className="mt-1">
            Generate · 60 credits
          </Btn>
        </div>
      </Node>

      {/* Variation 3:已有结果 */}
      <Node x={VX} y={VYS[2]} w={W} titleSlot={title("Variation 3", <Tag tone="green">Done</Tag>)}>
        <Media src={MEDIA.ugc2} video ratio="7/4" rounded="rounded-none" />
      </Node>

      {state === "copied" ? (
        <Toast tone="success" style={{ top: 76 }}>
          <Check size={16} />
          Workflow added to your projects · 4 of 4 sample results copied
        </Toast>
      ) : null}

      {state === "admin" ? (
        <Modal
          title="1 issue must be fixed before publishing"
          subtitle="Template · Video Batch Variations"
          width={500}
          onClose={() => setState("default")}
          footer={
            <>
              <Btn kind="secondary" onClick={() => setState("default")}>
                Mark as Your turn
              </Btn>
              <Btn kind="dark" disabled>
                Publish
              </Btn>
            </>
          }
        >
          <div className="flex flex-col gap-2">
            <CheckRow ok label="All nodes are connected" />
            <CheckRow ok label="Cover image and description are set" />
            <CheckRow ok label="Variation 2 is marked as Your turn" />
            <div className="rounded-lg border border-[#EB502D]/40 bg-[#FDECEA]/50 p-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                <CircleAlert size={15} className="text-[#EB502D]" />
                Variation 1 · Video has no output
              </div>
              <div className="mt-1 pl-[23px] text-[12px] leading-[18px] text-[#6F6C6C]">Generate a sample, or mark it as “Your turn” with a note for users.</div>
              <div className="mt-2 pl-[23px]">
                <Btn kind="secondary" size="sm" icon={<Sparkles size={13} />}>
                  Generate a sample
                </Btn>
              </div>
            </div>
          </div>
        </Modal>
      ) : null}
    </Board>
  );
}

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex h-9 items-center gap-2 rounded-lg bg-[#F5F5F5] px-3 text-[13px]">
      {ok ? <Check size={15} className="text-[#10A239]" /> : <CircleAlert size={15} className="text-[#EB502D]" />}
      {label}
    </div>
  );
}
