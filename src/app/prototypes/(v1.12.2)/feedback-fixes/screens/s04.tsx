"use client";

/* #04 Manual 模式参数不被覆盖：用户在对话里明确说了比例 / 清晰度 / 时长 / 模型，Agent 以对话为准直接改掉锁定参数，
   计划上方显示「旧值 → 新值」+ Undo,计划按新参数出价;Model Settings 面板始终显示实际生效的值，被改过的项标「Changed by Agent」。 */

import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, SHADOW_FLOAT, Switch, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, Collapsed, PlanCard, PlanRow, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Agent 按对话改参数，显示 旧值 → 新值 + Undo" },
    { id: "panel", label: "打开 Model Settings：显示实际生效值，标出被 Agent 改过的项" },
    { id: "undo", label: "点 Undo：恢复原设置，计划按原参数重算" },
  ],
  feature: [
    "Manual 模式(Auto 关闭)下，用户在对话里明确提出比例 / 清晰度 / 时长 / 模型，以对话为准：Agent 直接改掉锁定的参数，不再回复「you can adjust them in the Model Settings panel」。",
    "计划卡上方出现一条设置变更提示：「Updated your settings to match your request」,逐项写「Aspect ratio 4:5 → 16:9」「Resolution Low → High」,右侧 Undo。",
    "计划卡用新参数出价，改动过的值加粗显示(GPT-image-2 · 16:9 · High · 46),用户点 Generate 前就能看到差别和积分变化。",
    "点输入框的 Model settings 图标 → 面板显示的是此刻真实生效的值(16:9、High),被 Agent 改过的项旁边标「Changed by Agent just now」;用户在面板里再改，以面板为准。",
    "点 Undo → 参数恢复到改之前(4:5 · Low),计划卡按原参数重算积分(4),提示条变成「Restored your previous settings」并给 Redo。",
  ],
  edge: [
    "用户说的参数当前模型不支持(如 GPT-image-2 没有 21:9):Agent 不硬改，说明不支持并给最接近的选项(16:9)或推荐支持的模型，用户确认后再改。",
    "对话里的说法有歧义(「大一点」「高清一点」):Agent 按最接近的档位改，并在提示条里写清改成了什么，用户可 Undo。",
    "关闭 / 打开 Auto 的任何时刻，面板显示的值 = 下一次计划使用的值;不允许出现「面板显示 1:1、实际锁 4:5」这种不同步。",
    "Agent 改参数只影响本会话之后的计划，不改用户的全局默认设置。",
  ],
  refs: [
    {
      name: "Midjourney",
      how: "比例等参数可以直接写在 prompt 里(--ar 16:9),写在 prompt 里的参数优先于设置面板里的默认值，不需要用户先去设置里改。我们照这个让「对话里说的参数」优先于锁定的 Model Settings。",
      url: "https://docs.midjourney.com/aspect-ratios",
      shot: "04-midjourney.png",
    },
    {
      name: "即梦",
      how: "生成面板的比例 / 清晰度是当前生效值，对话里提出新尺寸时直接按新尺寸出图，结果卡上写明实际用的比例和分辨率。我们照这个让计划卡和面板都显示实际生效值。",
      url: "https://jimeng.jianying.com/ai-tool/generate",
    },
  ],
};

function Seg({ items, active, changed }: { items: string[]; active: string; changed?: boolean }) {
  return (
    <div className={`flex rounded-md bg-[#F5F5F5] p-1 ${changed ? "ring-1 ring-[#FF5E1A]/40" : ""}`}>
      {items.map((it) => (
        <span key={it} className={`flex h-8 flex-1 items-center justify-center rounded text-[12px] font-medium ${it === active ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#9E9E9E]"}`}>
          {it}
        </span>
      ))}
    </div>
  );
}

function Field({ label, changed, children }: { label: string; changed?: boolean; children: ReactNode }) {
  return (
    <div className="mt-3">
      <div className="mb-1.5 flex items-center gap-2 text-[12px] font-medium text-[#9E9E9E]">
        {label}
        {changed ? <Tag tone="orange">Changed by Agent just now</Tag> : null}
      </div>
      {children}
    </div>
  );
}

function SettingsPanel() {
  return (
    <div className={`absolute bottom-[calc(100%+8px)] left-12 z-30 w-[380px] rounded-xl border border-[#E8E8E8] bg-white p-4 ${SHADOW_FLOAT}`}>
      <div className="flex items-center">
        <span className="text-[16px] font-bold">Model Settings</span>
        <span className="ml-auto mr-2 text-[12px] text-[#9E9E9E]">Auto</span>
        <Switch on={false} />
      </div>
      <div className="mt-3">
        <Seg items={["Image Model", "Video Model", "Audio Model"]} active="Image Model" />
      </div>
      <Field label="Model">
        <div className="flex h-9 items-center rounded-md border border-[#E8E8E8] px-3 text-[13px] font-medium">
          GPT-image-2
          <ChevronDown size={14} className="ml-auto text-[#9E9E9E]" />
        </div>
      </Field>
      <Field label="Resolution" changed>
        <Seg items={["Low", "Medium", "High"]} active="High" changed />
      </Field>
      <Field label="Aspect Ratio" changed>
        <Seg items={["1:1", "3:4", "4:3", "4:5", "9:16", "16:9"]} active="16:9" changed />
      </Field>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const undone = state === "undo";
  return (
    <AgentShell
      history={["Pink perfume beach sunset", ...AGENT_HISTORY.filter((h) => h !== "Pink perfume beach sunset")]}
      activeIndex={0}
      title="Pink perfume beach sunset"
      composer={<AgentComposer auto={false} settingsOn={state === "panel"} onSettings={() => setState(state === "panel" ? "default" : "panel")} popover={state === "panel" ? <SettingsPanel /> : null} />}
    >
      <Collapsed>Earlier · 1 image · GPT-image-2 · 9:16 · High · 46 credits</Collapsed>
      <UserMsg>Make the same image again but in 16:9 at high resolution.</UserMsg>
      <div className="pl-[38px]">
        <div className="flex items-center gap-3 rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] px-4 py-3">
          <span className="flex size-7 items-center justify-center rounded-full bg-white text-[#6F6C6C] shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <SlidersHorizontal size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold">{undone ? "Restored your previous settings" : "Updated your settings to match your request"}</div>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[12px]">
              {undone ? (
                <span className="text-[#6F6C6C]">Aspect ratio 4:5 · Resolution Low</span>
              ) : (
                <>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[#6F6C6C] ring-1 ring-[#E8E8E8]">
                    Aspect ratio <s className="text-[#9E9E9E]">4:5</s> → <b className="text-[#250B03]">16:9</b>
                  </span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[#6F6C6C] ring-1 ring-[#E8E8E8]">
                    Resolution <s className="text-[#9E9E9E]">Low</s> → <b className="text-[#250B03]">High</b>
                  </span>
                </>
              )}
            </div>
          </div>
          <Btn kind="secondary" size="sm" icon={<RotateCcw size={13} />} onClick={() => setState(undone ? "default" : "undo")}>
            {undone ? "Redo" : "Undo"}
          </Btn>
        </div>
      </div>
      <AgentMsg>{undone ? "Back to 4:5 at Low, as before. Say the word if you want 16:9 again." : "Done — switched this chat to 16:9 at High. Here's the plan."}</AgentMsg>
      <div className="pl-[38px]">
        <PlanCard label="1 image" total={undone ? 4 : 46} genLabel="Generate 1 image" onGenerate={() => setState("default")}>
          <PlanRow
            idx="01"
            title="Pink Perfume Bottle Sunset Beach"
            meta={
              undone ? (
                "GPT-image-2 · 4:5 · Low"
              ) : (
                <>
                  GPT-image-2 · <b className="text-[#250B03]">16:9</b> · <b className="text-[#250B03]">High</b>
                </>
              )
            }
            sub="Luxury commercial product photography of an elegant pink perfume bottle on wet sand at golden hour…"
            credits={undone ? "4" : "46"}
          />
        </PlanCard>
      </div>
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
