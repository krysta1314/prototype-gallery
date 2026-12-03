"use client";

/* #20 没有品牌资料先问，不编造：用户说「用我的 logo」但会话里没有素材时，Agent 先追问(上传 / 从 My Assets 选);
   联网查到的品牌信息先列给用户确认;BuzzVideo 自家品牌内置，直接用。 */

import { useState } from "react";
import { Check, FolderOpen, Globe, Pencil, Upload } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Logo, MEDIA, Media, SHADOW_CARD, Tag, UserMsg } from "../kit";
import { AgentComposer, PlanCard, PlanRow, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：没上传 logo，Agent 先追问" },
    { id: "confirm", label: "联网查到的品牌信息，先让用户确认" },
    { id: "buzz", label: "说 BuzzVideo logo：直接用内置品牌，不联网猜" },
  ],
  feature: [
    "用户提到「my logo / my product / my brand / 我们的 logo」,但会话里没有对应素材时，Agent 不出方案，先回一张追问卡：「I don't see your logo in this chat yet」,给 Upload logo 和 Choose from My Assets 两个按钮。",
    "追问卡下方列出这个工作区已有的品牌素材(logo、产品图),点一下就选中，选中后 Agent 再出方案。",
    "需要联网查品牌信息时(用户只给了品牌名),Agent 把查到的结论列成品牌卡先让用户确认：logo、主色色块 + 色值、一句简介、来源网址;按钮「Looks right」和「Edit」。确认后才出方案。",
    "用户说「BuzzVideo logo」时直接用内置的 BuzzVideo 品牌(渐变 B logo、橙色 #FFA73C → #FF5255),不联网查，回复里写明用的是内置品牌素材。",
    "用户确认过的品牌信息保存到这个客户 / 工作区的品牌资料里(配合 Memory 需求),下次同一品牌直接使用，不再追问。",
  ],
  edge: [
    "联网查不到或结果互相矛盾：Agent 明确说没找到可靠信息，回到追问卡请用户上传，不用猜的配色出方案。",
    "用户上传的 logo 是低清截图(小于 256px):提示可能会糊，建议上传 SVG / 高清 PNG,用户可以选择继续。",
    "工作区里同名品牌有多个 logo 版本：追问卡让用户选，不默认挑一个。",
    "用户点「Edit」:品牌卡进入编辑，色值、简介可改，改完再确认。",
  ],
  refs: [
    {
      name: "Google Pomelli",
      how: "先扫描网站生成「Business DNA」(logo、配色、字体、语气),要求用户核对、改正后才生成营销内容；颜色和字体之后在每个创意里沿用。我们照这个把联网查到的品牌信息做成确认卡，确认后才出方案。",
      url: "https://blog.google/technology/google-labs/pomelli/",
      shot: "20-google-pomelli.png",
    },
    {
      name: "Canva",
      how: "Brand Kit 里存好 logo、品牌色、字体，生成设计时直接从 Brand Kit 取，不靠 AI 猜品牌。我们照这个让追问卡列出工作区已有的品牌素材、内置 BuzzVideo 自家品牌。",
      url: "https://www.canva.com/help/brand-kit/",
    },
  ],
};

function LumeaMark({ size = 56 }: { size?: number }) {
  return (
    <span className="flex items-center justify-center rounded-lg border border-[#EEDCD6] bg-[#FBF3F0] font-serif tracking-[0.18em] text-[#7A4B42]" style={{ width: size, height: size, fontSize: size * 0.2 }}>
      LUMEA
    </span>
  );
}

function AskCard() {
  const [sel, setSel] = useState(-1);
  const ring = (i: number) => (sel === i ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:border-[#C9C9C9]");
  return (
    <div className={`w-[600px] rounded-xl border border-[#E8E8E8] bg-white p-4 ${SHADOW_CARD}`}>
      <div className="text-[14px] font-semibold">Which logo should I use?</div>
      <p className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">Upload it, or pick one from this workspace. I&apos;ll start the plan once I have it.</p>
      <div className="mt-3 flex gap-2">
        <Btn kind="dark" icon={<Upload size={14} />}>
          Upload logo
        </Btn>
        <Btn kind="secondary" icon={<FolderOpen size={14} />}>
          Choose from My Assets
        </Btn>
      </div>
      <div className="mt-4 mb-2 text-[12px] font-semibold text-[#6F6C6C]">Brand assets in this workspace</div>
      <div className="flex gap-2.5">
        <button type="button" onClick={() => setSel(0)} className={`rounded-lg border p-1.5 text-left ${ring(0)}`}>
          <LumeaMark size={84} />
          <div className="mt-1 w-[84px] truncate text-[11px] font-medium">lumea-logo.svg</div>
        </button>
        {[
          { src: MEDIA.serumSquare, n: "serum-hero.png" },
          { src: MEDIA.serum3, n: "bottle-side.png" },
          { src: MEDIA.poster, n: "launch-poster.png" },
        ].map((a, i) => (
          <button key={a.n} type="button" onClick={() => setSel(i + 1)} className={`rounded-lg border p-1.5 text-left ${ring(i + 1)}`}>
            <Media src={a.src} ratio="1/1" className="w-[84px]" rounded="rounded-md" />
            <div className="mt-1 w-[84px] truncate text-[11px] font-medium">{a.n}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function BrandConfirm({ onOk }: { onOk?: () => void }) {
  const colors = [
    { hex: "#F4D9CF", n: "Blush" },
    { hex: "#7A4B42", n: "Clay" },
    { hex: "#FFFFFF", n: "White" },
  ];
  return (
    <div className={`w-[600px] overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD}`}>
      <div className="flex items-center gap-2 border-b border-[#E8E8E8] px-4 py-2.5 text-[12px] text-[#6F6C6C]">
        <Globe size={13} />
        Found on the web — please check before I use it
      </div>
      <div className="flex gap-4 p-4">
        <LumeaMark size={84} />
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-bold">LUMEA Skincare</div>
          <p className="mt-0.5 text-[13px] leading-5 text-[#6F6C6C]">Clean skincare brand known for its pink glow serum. Soft, minimal look.</p>
          <div className="mt-2.5 flex gap-3">
            {colors.map((c) => (
              <span key={c.hex} className="flex items-center gap-1.5 text-[12px]">
                <span className="size-5 rounded-md ring-1 ring-[#E8E8E8]" style={{ background: c.hex }} />
                <span className="font-medium">{c.n}</span>
                <span className="font-mono text-[#9E9E9E]">{c.hex}</span>
              </span>
            ))}
          </div>
          <div className="mt-2 text-[12px] text-[#9E9E9E]">Source: lumea-skincare.com · Instagram @lumea.skin</div>
        </div>
      </div>
      <div className="flex gap-2 border-t border-[#E8E8E8] px-4 py-3">
        <Btn kind="dark" icon={<Check size={14} />} onClick={onOk}>
          Looks right
        </Btn>
        <Btn kind="secondary" icon={<Pencil size={13} />}>
          Edit
        </Btn>
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const history = ["LUMEA logo background", "BuzzVideo logo background", "LUMEA serum launch Reel", "Holiday gift set posters"];
  if (state === "buzz")
    return (
      <AgentShell history={history} activeIndex={1} title="BuzzVideo logo background" composer={<AgentComposer />}>
        <UserMsg>use buzzvideo logo to generate a dynamic background to put in the canva</UserMsg>
        <AgentMsg>
          Using BuzzVideo&apos;s built-in brand kit — no web lookup needed.
          <div className={`mt-2 flex w-[520px] items-center gap-3 rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_CARD}`}>
            <Logo size={44} />
            <div className="flex-1">
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                BuzzVideo <Tag tone="green">Built-in</Tag>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[12px] text-[#6F6C6C]">
                <span className="h-4 w-10 rounded bg-[linear-gradient(135deg,#FFA73C,#FF5255)]" />
                <span className="font-mono">#FFA73C → #FF5255</span>
                <span>· Gradient B logo</span>
              </div>
            </div>
          </div>
        </AgentMsg>
        <div className="pl-[38px]">
          <PlanCard label="1 image" total={46} genLabel="Generate 1 image">
            <PlanRow idx="01" title="BuzzVideo dynamic background" meta="GPT-image-2 · 16:9 · High" sub="Soft orange-to-coral gradient waves flowing behind the BuzzVideo B logo, clean space for slide text…" credits="46" />
          </PlanCard>
        </div>
        <ScrollEnd dep={state} />
      </AgentShell>
    );
  return (
    <AgentShell history={history} activeIndex={0} title="LUMEA logo background" composer={<AgentComposer />}>
      {state === "confirm" ? (
        <>
          <UserMsg>Use the LUMEA Skincare logo and colors for a dynamic background in my Canva deck.</UserMsg>
          <AgentMsg>I looked up LUMEA Skincare. Is this the right brand?</AgentMsg>
          <div className="pl-[38px]">
            <BrandConfirm />
          </div>
        </>
      ) : (
        <>
          <UserMsg>use my logo to generate a dynamic background to put in the canva</UserMsg>
          <AgentMsg>I don&apos;t see your logo in this chat yet, and I don&apos;t want to guess your brand.</AgentMsg>
          <div className="pl-[38px]">
            <AskCard />
          </div>
        </>
      )}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
