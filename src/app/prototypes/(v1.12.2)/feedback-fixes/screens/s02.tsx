"use client";

/* #02 失败原因说清楚：失败卡片按原因写清楚 + 积分已退 + 一键 Retry / 换备用模型;参考文件报错指明是哪个文件;
   Agent 的回复跟任务真实状态一致，失败后自动补一条说明，不再说「已开始生成」。 */

import { CircleAlert, Image as ImageIcon, LoaderCircle, RefreshCw, Scissors, Trash2, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CreditIcon, GRAD, MEDIA, Media, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, Collapsed, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：模型服务异常，写清原因 + 已退积分 + Retry" },
    { id: "retrying", label: "点 Retry 后：卡片内重试，不用重新打字" },
    { id: "ref", label: "参考文件不可用：指出是哪个文件、什么原因" },
    { id: "credits", label: "积分不足：显示差额和充值入口" },
  ],
  feature: [
    "任务失败时，结果卡片变成失败状态：红色图标 + 一句用户能懂的原因(标题)+ 一行补充说明 + 「Credits refunded」标签，按钮在卡片里，不需要用户再打字。",
    "按原因分别给文案和下一步：① 模型服务异常 → 「Image model is temporarily unavailable」,写明已自动重试过几次，按钮 Retry(显示积分)+ 换同类备用模型;② 积分不足 → 写出需要多少、还有多少、差多少，按钮 Top up + 降一档参数;③ 内容审核 / 参数不支持 → 写明是哪一项;④ 参考文件不可用 → 写出第几个文件、文件名、具体原因。",
    "参考文件出错时，卡片里列出本次所有参考文件，有问题的那个缩略图标红 + 写原因(如「22s — limit is 15s」),给能自动处理的选项(Trim to 15s & retry)和 Remove & retry。",
    "点 Retry → 卡片原地变成生成中(Retrying · attempt 1 of 2),用原 prompt 和参数重新提交，不在对话里多出一条用户消息。",
    "换备用模型(Try with Seedream 4.5)时，新结果卡片标「Switched from GPT-image-2」。",
    "Agent 的确认语跟真实状态走：任务创建失败或很快失败时，不发「has started generating」;如果确认语已发出、任务随后失败，Agent 自动补一条：原因 + 下一步 + 积分已退回，不等用户来问。",
  ],
  edge: [
    "创建任务失败先自动重试 1–2 次，都失败才显示失败卡片;卡片写「We tried 2 times」,让用户知道不是没试。",
    "原因拿不到(上游没有返回错误码)时，标题用「Something went wrong on our side」,仍然写积分已退 + Retry,并附一个可复制的任务 ID 给客服。",
    "同一模型短时间失败率超过阈值：后端自动通知开发和产品群(界面外);用户这边在模型菜单里该模型旁显示「Busy」。",
    "Retry 再次失败：卡片显示 Retry 次数用完，只保留换模型和 Copy task ID,避免用户一直点。",
    "积分不足且没有充值权限(团队成员)：Top up 换成「Ask your admin」。",
  ],
  refs: [
    {
      name: "Higgsfield",
      how: "帮助中心写明失败的生成会自动退回积分、可在 Usage 里看到每一笔扣费和退款；临时错误建议稍后重试，内容问题建议改 prompt 或换参考图。我们照这个在失败卡片上写「Credits refunded」并按原因给下一步。",
      url: "https://higgsfield.ai/creator-hub/help-center/troubleshooting/generation-is-stuck-or-failed",
      shot: "02-higgsfield.png",
    },
    {
      name: "Higgsfield API",
      how: "错误按类型分(failed / nsfw / 参数错误等),失败和 nsfw 不扣费。我们照这个把失败原因分成服务异常 / 审核 / 参数 / 参考文件 / 积分不足几类分别写文案。",
      url: "https://docs.higgsfield.ai/docs/concepts/errors.md",
      shot: "02-higgsfield-api.png",
    },
  ],
};

function FailCard({ icon, title, body, tag, children, actions, foot = "LUMEA logo background · GPT-image-2 · 16:9 · High" }: { foot?: string; icon?: ReactNode; title: string; body: ReactNode; tag?: ReactNode; children?: ReactNode; actions: ReactNode }) {
  return (
    <div className="w-[600px] overflow-hidden rounded-xl border border-[#F3C7BB] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
      <div className="flex gap-3 p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FDECEA] text-[#C93D1C]">{icon ?? <CircleAlert size={17} />}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold">{title}</span>
            {tag}
          </div>
          <div className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">{body}</div>
          {children}
          <div className="mt-3 flex flex-wrap gap-2">{actions}</div>
        </div>
      </div>
      <div className="flex h-9 items-center gap-2 border-t border-[#E8E8E8] bg-[#FAFAFA] px-4 text-[12px] text-[#9E9E9E]">
        <ImageIcon size={13} />
        {foot}
        <span className="ml-auto font-mono">Task 7d2c…a91f</span>
      </div>
    </div>
  );
}

const Refunded = () => <Tag tone="green">46 credits refunded</Tag>;

export default function Screen({ state, setState }: ScreenProps) {
  return (
    <AgentShell history={AGENT_HISTORY} activeIndex={1} title="LUMEA logo background" composer={<AgentComposer />}>
      <UserMsg attachments={[MEDIA.serumSquare]}>Use the LUMEA logo to generate a dynamic background to put in the Canva deck.</UserMsg>
      <Collapsed>Plan confirmed · 1 image · GPT-image-2 · 16:9 · High · 46 credits</Collapsed>

      {state === "default" ? (
        <>
          <div className="pl-[38px]">
            <FailCard
              title="Image model is temporarily unavailable"
              tag={<Refunded />}
              body="GPT-image-2 didn't respond. We tried 2 times before stopping. Nothing was charged."
              actions={
                <>
                  <button type="button" onClick={() => setState("retrying")} className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-[14px] font-semibold text-white ${GRAD}`}>
                    <RefreshCw size={14} />
                    Retry · <CreditIcon size={12} /> 46
                  </button>
                  <Btn kind="secondary">Try with Seedream 4.5 · 38</Btn>
                </>
              }
            />
          </div>
          <AgentMsg>
            The image didn&apos;t generate — GPT-image-2 is temporarily unavailable on our side, and your 46 credits are back. You can retry now, or I can switch to Seedream 4.5, which also supports 16:9 at
            high resolution.
          </AgentMsg>
        </>
      ) : null}

      {state === "retrying" ? (
        <>
          <div className="pl-[38px]">
            <div className="flex w-[600px] gap-3 rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
              <div className="relative w-[200px] shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5]" style={{ aspectRatio: "16/9" }}>
                <div className="absolute inset-0 flex items-center justify-center text-[#9E9E9E]">
                  <LoaderCircle size={22} className="animate-spin" />
                </div>
              </div>
              <div className="flex-1">
                <div className="text-[14px] font-semibold">Generating…</div>
                <div className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">Retrying with the same prompt and settings · attempt 1 of 2</div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F0F0]">
                  <div className={`h-full w-[38%] rounded-full ${GRAD}`} />
                </div>
                <div className="mt-2 text-[12px] text-[#9E9E9E]">GPT-image-2 · 16:9 · High · usually ~40s</div>
              </div>
            </div>
          </div>
          <AgentMsg>Retrying now with the same prompt. I&apos;ll let you know here if it fails again.</AgentMsg>
        </>
      ) : null}

      {state === "ref" ? (
        <>
          <UserMsg>Now make a 10s video version using this clip and these photos as references.</UserMsg>
          <div className="pl-[38px]">
            <FailCard
              title="1 reference file can't be used"
              foot="LUMEA logo video · Seedance 2.0 · 16:9 · 10s"
              tag={<Tag tone="green">280 credits refunded</Tag>}
              body="Everything else is fine. Fix this one file and we'll run it again."
              actions={
                <>
                  <button type="button" onClick={() => setState("retrying")} className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-[14px] font-semibold text-white ${GRAD}`}>
                    <Scissors size={14} />
                    Trim to 15s & retry
                  </button>
                  <Btn kind="secondary" icon={<Trash2 size={14} />}>
                    Remove & retry
                  </Btn>
                </>
              }
            >
              <div className="mt-3 flex gap-2">
                {[
                  { src: MEDIA.serum1, name: "Image 1 · bottle.png", ok: true },
                  { src: MEDIA.ugc1, name: "Video 1 · unboxing.mov", ok: false, video: true },
                  { src: MEDIA.serum4, name: "Image 2 · texture.jpg", ok: true },
                ].map((r) => (
                  <div key={r.name} className={`w-[150px] rounded-lg border p-1.5 ${r.ok ? "border-[#E8E8E8]" : "border-[#EB502D] bg-[#FFF7F5]"}`}>
                    <Media src={r.src} video={r.video} ratio="16/10" rounded="rounded-md" />
                    <div className="mt-1.5 truncate text-[11px] font-medium">{r.name}</div>
                    <div className={`text-[11px] ${r.ok ? "text-[#10A239]" : "font-semibold text-[#C93D1C]"}`}>{r.ok ? "OK" : "22s — limit is 15s"}</div>
                  </div>
                ))}
              </div>
            </FailCard>
          </div>
          <AgentMsg>
            <b>unboxing.mov</b> is 22 seconds, but Seedance 2.0 accepts reference videos up to 15s. I can trim it to the first 15s and retry, or run it without that clip.
          </AgentMsg>
        </>
      ) : null}

      {state === "credits" ? (
        <>
          <UserMsg>Now make the 20s video version in 1080p.</UserMsg>
          <div className="pl-[38px]">
            <FailCard
              icon={<Wallet size={17} />}
              title="Not enough credits"
              foot="LUMEA logo video · Seedance 2.0 · 16:9 · 20s · 1080p"
              body={
                <>
                  This video needs <b className="text-[#250B03]">1,680</b> credits. You have <b className="text-[#250B03]">1,212</b> — <b className="text-[#C93D1C]">468 short</b>. Nothing was
                  submitted.
                </>
              }
              actions={
                <>
                  <button type="button" className={`inline-flex h-9 items-center rounded-md px-4 text-[14px] font-semibold text-white ${GRAD}`}>
                    Top up credits
                  </button>
                  <Btn kind="secondary">Use 720p instead · 840</Btn>
                </>
              }
            />
          </div>
          <AgentMsg>You&apos;re 468 credits short for the 1080p version. Top up to continue, or I can make it in 720p for 840 credits — same shots and length.</AgentMsg>
        </>
      ) : null}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
