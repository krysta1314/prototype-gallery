"use client";

/* 模块 3 · 在 Super Agent 里使用：输入框选 Kit、对话里显示正在用的 Kit、没 Logo 先追问(#20)、锁定时拒绝改品牌(#62) */

import { useState, type ReactNode } from "react";
import { Check, ChevronRight, Globe, Lock, Mic, Palette, Plus, Search, Settings2, Upload, X } from "lucide-react";
import { AgentMsg, Btn, Card, Credits, Media, Tag, Toast, UserMsg, SHADOW_FLOAT } from "../../../(v1.12.2)/feedback-fixes/kit";
import type { ScreenModule, ScreenProps } from "../../../(v1.12.2)/feedback-fixes/types";
import { AgentFrame, BkComposer, Dots, type Kit, IMG, KIT_BY_ID, KitChip, kitWord, type KitSection, LogoTile, LumeaMark, LUMEA_COLORS, ProjectCrumb, teamSections } from "../ui";

const LUMEA = KIT_BY_ID.get("lumea")!;

/* ---------- Kit 选择菜单 ---------- */

export function KitPicker({
  current,
  locked,
  onPick,
  onManage,
  sections = teamSections(),
  hideManage,
}: {
  /** 没有 Brand Kits 权限(No access)的成员：能选能用，但没有管理入口 */
  hideManage?: boolean;
  current?: string;
  locked?: boolean;
  onPick?: (id: string | null) => void;
  onManage?: () => void;
  /** 跟着当前工作区：团队空间列团队 Kit + 分享进来的;个人空间只列自己的 */
  sections?: KitSection[];
}) {
  const row = (id: string) => {
    const k = KIT_BY_ID.get(id)!;
    const on = id === current;
    const disabled = locked && !on;
    return (
      <button
        key={id}
        type="button"
        disabled={disabled}
        onClick={() => onPick?.(id)}
        className={`flex h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] ${on ? "bg-[#F5F5F5] font-semibold" : "font-medium hover:bg-[#F5F5F5]"} ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
      >
        <Dots colors={k.colors} />
        <span className="flex-1 truncate">{k.name}</span>
        {on ? <Check size={14} className="text-[#FF5E1A]" /> : null}
      </button>
    );
  };
  return (
    <div className={`absolute bottom-[calc(100%+8px)] left-[250px] z-30 w-[320px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT}`}>
      {locked ? (
        <div className="m-1 mb-2 flex gap-2 rounded-lg bg-[#F5F5F5] p-2.5 text-[12px] leading-[18px] text-[#250B03]">
          <Lock size={13} className="mt-0.5 shrink-0 text-[#6F6C6C]" />
          This project is locked to LUMEA Skincare by an Admin. Kits can&apos;t be switched here.
        </div>
      ) : (
        <div className="m-1 mb-1.5 flex h-8 items-center gap-2 rounded-md border border-[#E8E8E8] px-2.5 text-[12px] text-[#9E9E9E]">
          <Search size={13} />
          Search Brand Kits
        </div>
      )}
      {sections.map((sec, i) => (
        <div key={sec.title}>
          <div className={`px-2.5 pb-1 text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase ${i ? "pt-2" : "pt-1"}`}>{sec.title}</div>
          {(sec.title === "Starter styles" ? sec.ids.slice(0, 2) : sec.ids).map(row)}
        </div>
      ))}
      <div className="my-1 h-px bg-[#E8E8E8]" />
      {locked ? null : (
        <button type="button" onClick={() => onPick?.(null)} className="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]">
          <span className="size-[10px] rounded-full ring-1 ring-[#C9C9C9]" />
          No Brand Kit
        </button>
      )}
      {hideManage ? null : (
        <button type="button" onClick={onManage} className="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium text-[#250B03] hover:bg-[#F5F5F5]">
          <Settings2 size={14} className="text-[#6F6C6C]" />
          Manage Brand Kits
          <ChevronRight size={13} className="ml-auto text-[#9E9E9E]" />
        </button>
      )}
    </div>
  );
}

/** 空会话首屏：当前 Kit 的摘要卡 */
export function KitSummaryCard({ kit, locked }: { kit: Kit; locked?: boolean }) {
  return (
    <Card className="mt-6 flex w-[460px] items-center gap-3 p-3 text-left">
      <LogoTile checker w={56} h={56}>
        {kit.id === "lumea" ? <LumeaMark size={10} /> : <Dots colors={kit.colors} size={12} />}
      </LogoTile>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold">
          {kit.name} {kit.ver ? <span className="font-normal text-[#9E9E9E]">v{kit.ver}</span> : null}
          {locked ? <Lock size={11} className="text-[#6F6C6C]" /> : null}
        </div>
        <div className="mt-1 flex items-center gap-1">
          {(kit.id === "lumea" ? LUMEA_COLORS.map((c) => c.hex) : kit.colors).map((c) => (
            <span key={c} className="size-3.5 rounded-full" style={{ background: c, boxShadow: "inset 0 0 0 1px rgb(0 0 0/.08)" }} />
          ))}
          <span className="ml-1.5 text-[11px] text-[#6F6C6C]">{kit.id === "lumea" ? "Cormorant · Inter · 3 products · Ava · voice Kiki" : kit.kind === "starter" ? "Starter style · colors, fonts and video style" : "Logo · colors · fonts · products"}</span>
        </div>
      </div>
    </Card>
  );
}

/* ---------- 屏 1:输入框选 Kit ---------- */

function PickScreen({ state, setState }: ScreenProps) {
  const locked = state === "locked" || state === "locked-open";
  const none = state === "none";
  const open = state === "open" || state === "locked-open";
  const kit = none ? null : LUMEA;
  return (
    <AgentFrame
      project={<ProjectCrumb client="LUMEA" name="Holiday campaign" />}
      title="New chat"
      composer={
        <BkComposer
          chip={<KitChip kit={kit} locked={locked} open={open} onClick={() => setState(locked ? (open ? "locked" : "locked-open") : open ? "auto" : "open")} />}
          webOn={none}
          popover={open ? <KitPicker current="lumea" locked={locked} onPick={() => setState(locked ? "locked" : "auto")} /> : null}
        />
      }
    >
      <div className="flex flex-col items-center pt-16 text-center">
        <h2 className="text-[24px] leading-8 font-bold">What are we making for LUMEA?</h2>
        <p className="mt-1.5 text-[14px] text-[#6F6C6C]">
          {none ? "Add a Brand Kit so every video uses your logo, colors and products." : locked ? "This project always uses the LUMEA Skincare Brand Kit." : "This chat uses the project's Brand Kit. Switch it any time below."}
        </p>
        {kit ? (
          <KitSummaryCard kit={kit} locked={locked} />
        ) : (
          <div className="mt-6 flex gap-2">
            <Btn kind="secondary" icon={<Globe size={14} />}>
              Import from website
            </Btn>
            <Btn kind="secondary" icon={<Plus size={14} />}>
              New Brand Kit
            </Btn>
          </div>
        )}
      </div>
    </AgentFrame>
  );
}

export const pick: ScreenModule = {
  default: PickScreen,
  spec: {
    states: [
      { id: "auto", label: "按项目自动带上 Kit" },
      { id: "open", label: "点胶囊：切换 Kit" },
      { id: "locked", label: "项目锁定给客户" },
      { id: "locked-open", label: "锁定时点胶囊" },
      { id: "none", label: "还没有 Kit" },
    ],
    feature: [
      "输入框(首页同款)在 Marketing Agent、Auto 胶囊后面加「Brand Kit」胶囊：显示当前 Kit 的三个色点 + 名字。新会话自动带上所在项目(客户)的 Kit(#54「该客户下新建会话自动带上」);没有项目时带上次用过的 Kit。",
      "点胶囊弹出选择菜单：搜索、Team Brand Kits、My Brand Kits(菜单里不显示版本号)、No Brand Kit、底部 Manage Brand Kits 跳到管理页。",
      "空会话首屏显示当前 Kit 的摘要卡(Logo、颜色、字体、产品数、人物、声音),让用户一眼知道这次会用什么。",
      "项目锁定给客户时：胶囊带锁、没有下拉箭头；点开只显示锁定说明，其他 Kit 置灰不可选，也没有「No Brand Kit」。",
      "Web Explore:选了 Kit 的会话默认关闭联网(#101,避免 Agent 去网上找别的品牌素材),用户可手动打开。",
      "没有任何 Kit:胶囊显示「Brand Kit」,首屏给 Import from website / New Brand Kit 两个入口。",
    ],
    edge: [
      "会话中途切换 Kit:只影响之后的生成，已生成的结果不变；对话里插一条分隔提示(见下一条需求的状态 3)。",
      "Kit 被删除 / 权限被收回：胶囊变成灰色「Kit unavailable」,发送前提示选另一套或不用 Kit。",
      "Kit 在会话进行中被 Admin 更新到新版本：胶囊上出现小点，悬停「v5 available · Use v5」,不自动切。",
    ],
    refs: [
      { name: "即梦 营销工作室", how: "输入框左边固定三个槽位：人物(通用)/ 商品 / 数字人，选了就作为本次生成的参考 → 我们把品牌、产品、人物合成一个 Kit 胶囊，一次带齐。", shot: "/prototypes/super-agent-brand-kit/refs/jimeng-marketing-composer.jpg" },
      { name: "HeyGen Video Agent", how: "输入框「+」→「Brand System」选择 Kit;API 传 brand_kit_id。" },
      { name: "Canva", how: "编辑器下拉切换 Kit;文件夹开了 Brand Controls 后 Kit 不能换 → 对应锁定状态。" },
      { name: "Ryan 稿 v23", how: "composer 在 Create 前插 kit chip(色块图标 + Kit 名);kitpick 弹窗底部「Manage Brand Kits ›」。" },
    ],
  },
};

/* ---------- 屏 2:对话里显示正在用的 Kit ---------- */

const kitLabel = (k: Kit) => (k.ver ? `${k.name} v${k.ver}` : k.name);

/** 计划卡底部的「Using」引用条：逐个列出这次会用到的 Kit 内容(参考 HeyGen 先给计划再生成;
    避开「只说已套用品牌、不说用了哪张图」的坑)。Agent 自己按 prompt 挑的标「Matched」,点 × 可以去掉。 */
function RefChip({ thumb, label, matched, onRemove }: { thumb: ReactNode; label: string; matched?: boolean; onRemove?: () => void }) {
  return (
    <span className="group inline-flex h-8 items-center gap-2 rounded-md border border-[#E8E8E8] bg-white pr-1 pl-1 text-[12px] text-[#250B03]">
      <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-[#F7F7F7]">{thumb}</span>
      <span className="font-medium">{label}</span>
      {matched ? <span className="text-[#6F6C6C]">· Matched</span> : null}
      <button
        type="button"
        aria-label={`Don't use ${label}`}
        onClick={onRemove}
        className="-ml-1 flex size-6 items-center justify-center rounded text-[#9E9E9E] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[#F5F5F5] hover:text-[#250B03] focus-visible:opacity-100 focus-visible:outline-none"
      >
        <X size={12} />
      </button>
    </span>
  );
}

/** Agent 规划：一张计划卡 = 镜头 + 这次用到的 Kit 内容 + 生成。生成前就能看到、能去掉 */
export function UsingPlan({ kit, onGenerate, generated }: { kit: Kit; onGenerate?: () => void; generated?: boolean }) {
  const [off, setOff] = useState<string[]>([]);
  const refs = [
    { id: "logo", label: "Logo", thumb: <span className="text-[13px] text-[#2B1E1A]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{kitWord(kit)[0]}</span> },
    { id: "colors", label: "Colors", thumb: <Dots colors={kit.colors} size={8} /> },
    { id: "fonts", label: "Cormorant · Inter", thumb: <span className="text-[12px] text-[#250B03]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>Aa</span> },
    { id: "product", label: "Glow Serum 30ml", matched: true, thumb: <img src={IMG.serum1} alt="" className="size-full object-cover" /> },
    { id: "presenter", label: "Ava", thumb: <img src={IMG.presenter} alt="" className="size-full object-cover" /> },
    { id: "voice", label: "Voice Kiki", thumb: <Mic size={12} className="text-[#6F6C6C]" /> },
  ];
  const shown = refs.filter((r) => !off.includes(r.id));
  return (
    <AgentMsg>
      <p>Here&apos;s the plan. I&apos;ll keep it on brand with {kitLabel(kit)}.</p>
      <Card className="mt-3 overflow-hidden">
        <div className="p-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[14px] font-semibold text-[#250B03]">Glow Serum holiday reel</span>
            <span className="text-[12px] text-[#6F6C6C]">3 shots · 15s · 9:16</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              [IMG.serum1, "Gift box opens, Glow Serum inside"],
              [IMG.presenter, "Ava applies serum by the window"],
              [IMG.serum3, "Logo end card on Cream"],
            ].map(([src, t], i) => (
              <div key={t}>
                <Media src={src} ratio="4/5" />
                <div className="mt-1.5 text-[12px] leading-4 text-[#250B03]">
                  <span className="text-[#6F6C6C] tabular-nums">{i + 1}</span>&ensp;{t}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-[#F0F0F0] bg-[#FAFAFA] px-4 py-3">
          <div className="flex items-center text-[12px]">
            <span className="font-semibold text-[#250B03]">Using from {kitLabel(kit)}</span>
            {off.length ? (
              <button type="button" onClick={() => setOff([])} className="ml-2 font-medium text-[#6F6C6C] underline-offset-2 hover:text-[#250B03] hover:underline">
                Restore {off.length} removed
              </button>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shown.map((r) => (
              <RefChip key={r.id} thumb={r.thumb} label={r.label} matched={r.matched} onRemove={() => setOff((o) => [...o, r.id])} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#F0F0F0] px-4 py-3">
          {generated ? (
            <span className="mr-auto flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
              <Check size={13} className="text-[#10A239]" />
              Generated · see below
            </span>
          ) : null}
          <Btn kind="secondary" size="sm">
            Edit plan
          </Btn>
          {generated ? null : (
            <Btn kind="primary" size="sm" onClick={onGenerate}>
              Generate · <Credits n={180} className="text-white" />
            </Btn>
          )}
        </div>
      </Card>
    </AgentMsg>
  );
}

/** 生成结果：品牌检查收成一行状态，有问题时才展开具体哪一项 */
export function BrandResult({ kit }: { kit: Kit }) {
  return (
    <AgentMsg>
      <Card className="flex gap-4 p-3">
        <Media src={IMG.ugc2} video ratio="9/16" className="w-[150px]" />
        <div className="flex min-w-0 flex-1 flex-col py-1">
          <div className="text-[14px] font-semibold text-[#250B03]">Glow Serum · holiday reel</div>
          <div className="text-[12px] text-[#6F6C6C]">15s · 9:16 · {kitLabel(kit)}</div>
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#F3FAF5] px-3 py-2 text-[12px] leading-[18px]">
            <Check size={14} className="mt-0.5 shrink-0 text-[#0B7A2B]" />
            <span>
              <span className="font-semibold text-[#0B5A22]">On brand.</span> <span className="text-[#2F5A3B]">Logo bottom-right, kit colors and fonts, voice Kiki.</span>
            </span>
          </div>
          <div className="mt-auto flex gap-2 pt-3">
            <Btn kind="secondary" size="sm">
              Download
            </Btn>
            <Btn kind="ghost" size="sm">
              Make variations
            </Btn>
          </div>
        </div>
      </Card>
    </AgentMsg>
  );
}

function UsingScreen({ state }: ScreenProps) {
  const switched = state === "switched";
  return (
    <AgentFrame
      project={<ProjectCrumb client="LUMEA" name="Holiday campaign" />}
      title="Glow Serum holiday reel"
      composer={<BkComposer chip={<KitChip kit={switched ? KIT_BY_ID.get("hearth") : LUMEA} />} webOn={false} />}
    >
      <UserMsg>Make a 15s holiday reel for Glow Serum. Cozy, gift-giving mood.</UserMsg>
      <UsingPlan kit={LUMEA} generated={state !== "plan"} />
      {state === "result" ? <BrandResult kit={LUMEA} /> : null}
      {switched ? (
        <>
          <div className="flex items-center gap-3 text-[12px] text-[#6F6C6C]">
            <span className="h-px flex-1 bg-[#E8E8E8]" />
            <span className="flex items-center gap-1.5">
              <Palette size={12} />
              Brand Kit changed to Hearth & Co. Home · applies to new generations only
            </span>
            <span className="h-px flex-1 bg-[#E8E8E8]" />
          </div>
        </>
      ) : null}
    </AgentFrame>
  );
}

export const using: ScreenModule = {
  default: UsingScreen,
  spec: {
    states: [
      { id: "plan", label: "计划阶段：读取 Kit 的步骤" },
      { id: "result", label: "结果：品牌检查" },
      { id: "switched", label: "会话中途换了 Kit" },
    ],
    feature: [
      "Agent 回一张计划卡：镜头 + 底部「Using from LUMEA Skincare v4」引用条，用缩略图逐个列出这次会用到的 Kit 内容(Logo、颜色、字体、产品、人物、声音),让用户知道 Kit 生效了(#54「对话区显示当前用哪套」)。",
      "引用条在生成前给用户确认：Agent 按 prompt 自己挑的(比如产品)标「Matched」;悬停每项出 ×,去掉后可「Restore」。参考 HeyGen 先给计划再花积分，避开「只说已套用品牌、不说用了哪张图」的坑。",
      "结果卡片只用一行绿色状态「On brand.」说明 Logo、颜色、字体、声音都对上了，并记下 Kit 版本(v4),之后 Kit 更新也能追溯；有问题时才展开具体哪一项。",
      "中途切换 Kit:对话里插一条分隔线「Brand Kit changed to … · applies to new generations only」,之前的结果不受影响。",
    ],
    edge: [
      "Brand check 不通过(比如模型把 Logo 画歪了):对应项标黄，给「Fix」按钮重新叠加 Logo / 调色，免费；不能修的提示重新生成要多少积分。",
      "用户 prompt 和 Kit 冲突(比如要别的颜色):默认 Kit 优先，并说明是哪一条冲突(见「锁定时拒绝改品牌」的状态 2)。",
      "Kit 里没有用到的分区(比如没有声音)不列出，不显示空行。",
    ],
    refs: [
      { name: "Ryan 稿 v23", how: "会话第 1 步「Read project instructions, Brand Kit and 9 project memories」;侧栏「What the Agent is using: ✓ Brand Kit」;批准卡「Style: <kit>」;reviewCard 有 Brand 评分。" },
      { name: "HeyGen Video Agent", how: "传入 Kit 后 Agent 把颜色、字体、Logo 用到场景背景、文字和 Logo 位置上。" },
      { name: "Pomelli", how: "配好 Business DNA 后生成的 campaign 自动引用，没有选择器 → 我们在对话里明确展示用了什么，避免「不知道有没有生效」。" },
    ],
  },
};

/* ---------- 屏 3:#20 没 Logo 先追问 ---------- */

function OptionBtn({ icon, children, sub, onClick }: { icon: ReactNode; children: ReactNode; sub: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-1 items-start gap-2.5 rounded-lg border border-[#E8E8E8] bg-white p-3 text-left hover:bg-[#F5F5F5]">
      <span className="mt-0.5 text-[#6F6C6C]">{icon}</span>
      <span>
        <span className="block text-[13px] font-semibold">{children}</span>
        <span className="block text-[11px] leading-4 text-[#6F6C6C]">{sub}</span>
      </span>
    </button>
  );
}

/** #20 追问 Logo 的对话(评审单屏和完整原型共用) */
export function AskThread({ state, setState }: ScreenProps) {
  return (
    <>
      <UserMsg>Make a launch video for our new LUMEA serum, with our logo at the end.</UserMsg>
      <AgentMsg>
        <p>Happy to. I don&apos;t have your logo yet, and I don&apos;t want to guess it — AI-drawn logos usually come out wrong.</p>
        <div className="mt-3 flex gap-2">
          <OptionBtn icon={<Upload size={15} />} sub="PNG or SVG, transparent is best">
            Upload logo
          </OptionBtn>
          <OptionBtn icon={<Palette size={15} />} sub="Pick from your Brand Kits or My Assets">
            Choose from Brand Kit
          </OptionBtn>
          <OptionBtn icon={<Globe size={15} />} sub="I'll look it up and you confirm" onClick={() => state === "ask" && setState("confirm")}>
            Find it online
          </OptionBtn>
        </div>
        <button type="button" className="mt-2 text-[12px] font-medium text-[#6F6C6C] underline">
          Continue without a logo
        </button>
      </AgentMsg>
      {state !== "ask" ? (
        <>
          <UserMsg>Find it online — it&apos;s lumea-skin.com</UserMsg>
          <AgentMsg>
            <p>I found this on lumea-skin.com. Is this your brand?</p>
            <Card className="mt-3 flex items-center gap-4 p-3">
              <LogoTile checker w={140} h={72}>
                <LumeaMark size={16} />
              </LogoTile>
              <div className="flex-1">
                <div className="text-[13px] font-semibold">LUMEA · Gentle skincare for sensitive skin</div>
                <div className="mt-1.5 flex gap-1">
                  {LUMEA_COLORS.map((c) => (
                    <span key={c.hex} className="size-4 rounded" style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0/.08)" }} />
                  ))}
                </div>
                <div className="mt-1 text-[11px] text-[#6F6C6C]">Cormorant Garamond · Inter · 3 products</div>
              </div>
            </Card>
            {state === "confirm" ? (
              <div className="mt-3 flex gap-2">
                <Btn kind="dark" size="sm" onClick={() => setState("save")}>
                  Yes, that&apos;s us
                </Btn>
                <Btn kind="secondary" size="sm">
                  Not my brand
                </Btn>
              </div>
            ) : null}
          </AgentMsg>
        </>
      ) : null}
      {state === "save" || state === "saved" ? (
        <AgentMsg>
          <p>Got it. Save this as a Brand Kit so you won&apos;t need to share it again?</p>
          <Card className="mt-3 flex items-center gap-3 p-3">
            <Dots colors={LUMEA.colors} size={14} />
            <div className="flex-1 text-[13px]">
              <span className="font-semibold">LUMEA Skincare</span>
              <span className="text-[#6F6C6C]"> · logo, 5 colors, 2 fonts, 3 products</span>
            </div>
            {state === "saved" ? (
              <Tag tone="green">
                <Check size={10} />
                Saved
              </Tag>
            ) : (
              <>
                <Btn kind="ghost" size="sm">
                  Just this chat
                </Btn>
                <Btn kind="dark" size="sm" onClick={() => setState("saved")}>
                  Save Brand Kit
                </Btn>
              </>
            )}
          </Card>
          {state === "saved" ? <p className="mt-3">Starting the plan with your logo on the end card.</p> : null}
        </AgentMsg>
      ) : null}
    </>
  );
}

function AskScreen({ state, setState }: ScreenProps) {
  return (
    <AgentFrame title="Serum launch video" composer={<BkComposer chip={<KitChip kit={state === "saved" ? LUMEA : null} />} />}>
      <AskThread state={state} setState={setState} />
      {state === "saved" ? <Toast tone="success">Saved to Brand Kits · LUMEA Skincare</Toast> : null}
    </AgentFrame>
  );
}

export const ask: ScreenModule = {
  default: AskScreen,
  spec: {
    states: [
      { id: "ask", label: "没有 Logo:先追问" },
      { id: "confirm", label: "联网找到品牌：先让用户确认" },
      { id: "save", label: "确认后：问要不要存进 Kit" },
      { id: "saved", label: "已存为 Brand Kit" },
    ],
    feature: [
      "#20:用户要 Logo / 品牌元素，但会话没有 Kit、也没上传 Logo 时，Agent 先停下来追问，不自己画 Logo(AI 画的 Logo 基本是错的)。",
      "三个选项：Upload logo(上传 PNG / SVG);Choose from Brand Kit(从已有 Kit 或 My Assets 里选);Find it online(联网找)。另有「Continue without a logo」,跳过后结尾不放 Logo。",
      "联网找到的品牌信息必须先给用户确认(Logo、颜色、字体、产品数)再用，避免同名品牌搞错。",
      "确认后问一句是否存成 Brand Kit:「Save Brand Kit」直接新建一套(同网站导入的结果，存为 v1);「Just this chat」只在本会话用。存完输入框的 Kit 胶囊自动换成新 Kit。",
    ],
    edge: [
      "联网没找到：说明没找到，只保留 Upload logo / Choose from Brand Kit 两个选项。",
      "用户说「Not my brand」:请用户提供网址或直接上传。",
      "上传的不是 Logo(比如整张海报):提示「This looks like a full image. Crop to just the logo?」并给裁剪框。",
      "套餐不支持 Brand Kit(Free):不出现「Save Brand Kit」,只在本会话用，并提示 Pro 可保存。",
      "会话已有 Kit 但 Kit 里没有 Logo:追问时第一个选项变成「Add logo to LUMEA Skincare」,上传后直接补进 Kit(锁定 Kit 只有 Admin 能补)。",
    ],
    refs: [
      { name: "Notion #20", how: "没上传 logo 时先追问上传，或从 Brand Kit / My Assets 选；联网查到品牌先确认；确认的存下来。" },
      { name: "Pomelli", how: "网址没识别到 Logo 时让用户上传。" },
      { name: "HeyGen 文档", how: "Kit 可以只有颜色字体没有 Logo,Logo 视为可选 → 我们没有 Logo 时不阻止生成，只追问。" },
    ],
  },
};

/* ---------- 屏 4:锁定时拒绝改品牌 / 和 Kit 冲突 ---------- */

/** #62 锁定拒绝 / 未锁定冲突时先问(评审单屏和完整原型共用) */
export function RefuseThread({ locked, onChoose }: { locked: boolean; onChoose?: () => void }) {
  return (
    <>
      <UserMsg>{locked ? "Make the background purple and use a bolder, rounded font." : "Make the captions neon green so they pop."}</UserMsg>
      <AgentMsg>
        {locked ? (
          <>
            <div className="flex gap-2.5 rounded-lg bg-[#F5F5F5] p-3 text-[13px] leading-5">
              <Lock size={14} className="mt-0.5 shrink-0 text-[#6F6C6C]" />
              <span>
                <span className="font-semibold">LUMEA Skincare is locked by your Admin.</span> I can&apos;t change its colors, fonts, logo or voice in LUMEA projects.
              </span>
            </div>
            <p className="mt-3">Here&apos;s what I can do instead:</p>
            <div className="mt-2 flex flex-col gap-2">
              <button type="button" onClick={onChoose} className="flex items-center gap-3 rounded-lg border border-[#E8E8E8] p-3 text-left hover:bg-[#F5F5F5]">
                <span className="flex gap-1">
                  {["#C9707D", "#F2C4C4"].map((c) => (
                    <span key={c} className="size-5 rounded" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 text-[13px]">
                  <span className="font-semibold">Use a deeper Rose background</span>
                  <span className="block text-[12px] text-[#6F6C6C]">Closest kit color to purple</span>
                </span>
                <ChevronRight size={14} className="text-[#9E9E9E]" />
              </button>
              <button type="button" onClick={onChoose} className="flex items-center gap-3 rounded-lg border border-[#E8E8E8] p-3 text-left hover:bg-[#F5F5F5]">
                <span className="flex size-[44px] items-center justify-center rounded bg-[#F5F5F5] text-[13px] font-semibold">Aa</span>
                <span className="flex-1 text-[13px]">
                  <span className="font-semibold">Ask an Admin to update the kit</span>
                  <span className="block text-[12px] text-[#6F6C6C]">Sends your request to Mia Chen</span>
                </span>
                <ChevronRight size={14} className="text-[#9E9E9E]" />
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              Your Brand Kit sets key words to <span className="font-semibold">Rose</span> on bold white captions. Neon green isn&apos;t in LUMEA Skincare.
            </p>
            <div className="mt-2 rounded-lg bg-[#FAFAFA] px-3 py-2 text-[12px] text-[#6F6C6C]">
              Conflicts with: <span className="font-semibold text-[#250B03]">Video style → Key words · Rose highlight</span>
            </div>
            <div className="mt-3 flex gap-2">
              <Btn kind="dark" size="sm" onClick={onChoose}>
                Keep Brand Kit
              </Btn>
              <Btn kind="secondary" size="sm" onClick={onChoose}>
                Use neon green for this video only
              </Btn>
            </div>
          </>
        )}
      </AgentMsg>
    </>
  );
}

function RefuseScreen({ state }: ScreenProps) {
  const locked = state === "locked";
  return (
    <AgentFrame
      project={<ProjectCrumb client="LUMEA" name="Holiday campaign" />}
      title="Glow Serum holiday reel"
      composer={<BkComposer chip={<KitChip kit={LUMEA} locked={locked} />} webOn={false} />}
    >
      <RefuseThread locked={locked} />
    </AgentFrame>
  );
}

export const refuse: ScreenModule = {
  default: RefuseScreen,
  spec: {
    states: [
      { id: "locked", label: "Kit 已锁定：拒绝改品牌" },
      { id: "conflict", label: "未锁定：和 Kit 冲突时先问" },
    ],
    feature: [
      "#62 Brand lock:项目锁定给客户后，用户在对话里要求改颜色 / 字体 / Logo / 声音，Agent 明确说明「Kit 被 Admin 锁定，不能改」,不悄悄照做、也不悄悄无视。",
      "拒绝后给替代：用 Kit 里最接近的颜色(比如紫色 → 深一点的 Rose);或「Ask an Admin」把请求发给 Kit 最后编辑的 Admin(站内通知，带用户原话)。",
      "未锁定的 Kit 遇到冲突：默认 Kit 优先，并指出冲突的是 Kit 的哪一条(Video style → Key words);用户可以选「只在这条视频用」,不改 Kit 本身。",
      "MCP 同样生效：通过 Claude / ChatGPT 调用时，锁定 Kit 的品牌字段也不能被参数覆盖，返回同样的说明。",
    ],
    edge: [
      "锁定只管品牌字段(Logo、颜色、字体、声音、锁定的产品 / 人物);镜头内容、文案、时长、比例照常可以改。",
      "用户是 Admin:同样先拒绝(避免在会话里误改客户品牌),但多一个「Edit kit」按钮跳到管理页改。",
      "用户上传了别的品牌 Logo 要放进锁定项目的视频：提示与锁定 Kit 冲突，不使用。",
    ],
    refs: [
      { name: "Ryan 稿 v23 边界规则", how: "「Style conflicts with Brand Kit → Brand Kit wins, show which line」「Brand locked → AI cannot change logo, colours, voice」。" },
      { name: "Canva Brand Controls", how: "开了颜色 / 字体控制后，成员只能用 Kit 里的颜色字体。" },
      { name: "Notion #62", how: "Brand lock:AI 不能改 logo / 颜色 / 声音。" },
    ],
  },
};
