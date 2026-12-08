"use client";

/* #23 Agent 做完的结果一键 Open in Canvas / Save as skill:
   结果卡上两个按钮;转画布时按 Script → Keyframes → Shots 自动排好节点和连线;
   存成 skill 时选要保留的设定，产品 / 模特 / logo 每次再问;之后在输入框打「/」调用。 */

import { Check, Download, Heart, MoreHorizontal, RefreshCw, FileText, Image as ImageIcon, LayoutGrid, Music, Plus, Slash, Sparkles, Video, Zap } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentShell, AgentMsg, UserMsg, CanvasShell, MEDIA, Btn, Modal, Toast, Pill, IconBtn, Input, GRAD, SHADOW_FLOAT } from "../kit";
import { Node, Wire, Fill } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "current", label: "现状：单条 Edit in Canvas（悬停图标）" },
    { id: "default", label: "改后：整段转 Canvas + Save as skill" },
    { id: "save", label: "点 Save as skill：选要保留的" },
    { id: "slash", label: "下次在输入框打「/」调用" },
    { id: "canvas", label: "点 Open all in Canvas：整段自动排好" },
    { id: "error", label: "异常：还有镜头没生成完" },
  ],
  feature: [
    "【已有】Agent 每条成片悬停后右上角 5 个无文字图标：Add to favorites / Download / Regenerate / Edit in Canvas / More（More 里只有 View prompt）。点 Edit in Canvas 新建一个画布（名字 = 成片标题），里面只有这一条的 Reference Image → Video Generator 两个节点；多镜头的片子要一条条转，Script、其他镜头、配音都带不过去。",
    "【保留】单条的悬停图标原样保留，Edit in Canvas 仍是「只转这一条」。",
    "【新增】多镜头 / 整段会话交付时，结果卡底部加一排按钮：Open all in Canvas（整段一起转）/ Save as skill / Download all。",
    "【新增】Open all in Canvas：新建一个画布「<对话标题> (from Agent)」，把这次用到的 Script、关键帧、各镜头视频、配音按 Script → Keyframes → Shots → Voiceover 从左到右自动排开并连好线；prompt、模型和参数原样带进每个节点，可以单独改某一镜重出。对话里留一条「Opened in canvas」记录，可再次点开。",
    "【新增】Save as skill：弹窗里填名字（默认取对话标题），勾选要保留的设定——镜头结构、prompt 写法、模型与参数、配音与音乐、比例与时长；产品图、模特、logo 不存，每次调用时再问用户要。保存后进入「My skills」。",
    "【新增】调用：在 Agent 输入框打「/」弹出 My skills 列表（名称 + 镜头数 / 模型 / 预估积分），选中后输入框出现橙色 skill 标签，Agent 会先问缺的素材（产品图 / 模特），再按 skill 生成。",
    "skill 预估积分按保存时的模型和镜头数算，列表里直接显示。",
  ],
  edge: [
    "还有镜头在生成 / 失败：Open all in Canvas 和 Save as skill 仍可点；转画布时未完成的镜头以空节点带 prompt 放进去，toast 说明「Shot 3 is still generating · it will appear in the canvas when done」。",
    "结果里用了用户上传的真人照片：Save as skill 默认不保存这张图（隐私），即使用户勾选也只存「需要一张人像」这个输入位。",
    "skill 名称重复：输入框下红字「You already have a skill with this name」，保存按钮置灰。",
    "skill 里的模型下线：调用时提示「Kling 4.0 is no longer available · using Seedance 2.0 instead」，积分按新模型重算。",
    "同一个对话多次 Open all in Canvas：第二次弹出选择「Open existing canvas / Create a new one」，不重复建。",
    "「/」后没有任何已存 skill：列表显示空状态「No skills yet · Save one from any finished result」。",
  ],
  refs: [
    {
      name: "Claude（Skills）",
      how: "对话做完一件事后可以说「把刚才的做法存成 skill」，Claude 总结步骤生成 skill，之后自动或手动调用；我们照它在结果卡上放 Save as skill，存的是做法（镜头结构、prompt、参数），不存具体素材。",
      url: "https://support.claude.com/en/articles/12599426-how-to-create-a-skill-with-claude-through-conversation",
      shot: "23-claude.png",
    },
    {
      name: "即梦 Agent",
      how: "2026-12-03 实测（Notion 记录）：即梦 Agent 的输入框打「/」弹出技能列表直接调用；我们的「/」调用照搬这个入口，列表加上镜头数和预估积分。需登录即梦查看。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "23-jimeng.png",
    },
    {
      name: "Flora",
      how: "画布里每个生成步骤都是一个节点、用连线串起来，可以单独改某一步重出；我们转画布时按 Script → Keyframes → Shots 自动生成这样的节点链。",
      url: "https://docs.flora.ai/",
      shot: "23-flora.png",
    },
  ],
};

const SHOTS = [MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4];

/* 成片悬停时右上角的 5 个圆形图标(UAT 现有样式) */
function HoverIcons({ tip, onCanvas }: { tip?: boolean; onCanvas?: () => void }) {
  const icons = [
    { i: <Heart size={12} />, t: "Add to favorites" },
    { i: <Download size={12} />, t: "Download" },
    { i: <RefreshCw size={12} />, t: "Regenerate" },
    { i: <LayoutGrid size={12} />, t: "Edit in Canvas", on: true },
    { i: <MoreHorizontal size={12} />, t: "More" },
  ];
  return (
    <div className="absolute top-1.5 right-1.5 z-10 flex gap-1">
      {icons.map((x) => (
        <button
          key={x.t}
          type="button"
          title={x.t}
          onClick={x.on ? onCanvas : undefined}
          className={`relative flex size-6 items-center justify-center rounded-full text-white ${x.on && tip ? "bg-[#250B03]" : "bg-black/35 hover:bg-black/55"}`}
        >
          {x.i}
          {x.on && tip ? <span className="absolute top-8 left-1/2 -translate-x-1/2 rounded-md bg-[#250B03] px-2 py-1 text-[11px] font-medium whitespace-nowrap">Edit in Canvas</span> : null}
        </button>
      ))}
    </div>
  );
}

function NewTag() {
  return <span className="ml-1 rounded bg-[#FF5E1A] px-1 text-[10px] leading-4 font-bold text-white">New</span>;
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "canvas") return <CanvasView setState={setState} />;
  const slash = state === "slash";
  const current = state === "current";
  return (
    <AgentShell
      title="LUMEA serum 4-shot UGC ad"
      composer={
        <div className="relative">
          {slash ? <SlashMenu onPick={() => setState("default")} /> : null}
          <div className="rounded-xl border border-[#E8E8E8] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <div className={`min-h-[44px] text-[14px] leading-[21px] ${slash ? "text-[#250B03]" : "text-[#9E9E9E]"}`}>
              {slash ? (
                <>
                  /serum<span className="ml-px inline-block h-4 w-px translate-y-[3px] bg-[#250B03]" />
                </>
              ) : (
                "Describe the ad you want to make… Type / to use a skill"
              )}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <IconBtn title="Attach">
                <Plus size={16} />
              </IconBtn>
              <Pill icon={<Sparkles size={13} />}>Agent</Pill>
              <Pill>Model settings</Pill>
              <button type="button" onClick={() => setState(slash ? "default" : "slash")} className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${slash ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"}`}>
                <Slash size={12} />
                Skills
              </button>
              <div className="ml-auto">
                <span className={`flex size-8 items-center justify-center rounded-md ${GRAD} text-white`}>
                  <Zap size={15} />
                </span>
              </div>
            </div>
          </div>
        </div>
      }
    >
      {state === "error" ? <Toast action={<button onClick={() => setState("canvas")}>Open now</button>}>Shot 4 is still generating · it joins the canvas when done</Toast> : null}
      <UserMsg attachments={[MEDIA.serum1]}>Make a 4-shot 9:16 UGC ad for our vitamin C serum, 1080p, warm morning light, with a voiceover.</UserMsg>
      <AgentMsg>
        <p>Your 4 shots are ready. I used Kling 4.0 at 9:16 · 1080p, a warm female voiceover and soft acoustic music.</p>
        <div className={`mt-3 rounded-xl ${current ? "" : "border border-[#E8E8E8] bg-white p-3"}`}>
          <div className={`flex items-center gap-2 ${current ? "hidden" : ""}`}>
            <span className="text-[14px] font-semibold">LUMEA serum · UGC ad</span>
            <span className="text-[12px] text-[#9E9E9E]">4 shots · 20s · 9:16</span>
          </div>
          <div className={`grid grid-cols-4 gap-2 ${current ? "" : "mt-2.5"}`}>
            {SHOTS.map((m, i) => (
              <div key={i}>
                <div className="relative overflow-hidden rounded-lg">
                  {i === 0 && (current || state === "default") ? <HoverIcons tip={current} onCanvas={() => setState(current ? "current" : "default")} /> : null}
                  {i === 3 && state === "error" ? (
                    <div className="flex h-[200px] w-full items-center justify-center bg-[#FAFAFA] text-[12px] text-[#6F6C6C]">Generating… 72%</div>
                  ) : i === 0 ? (
                    <video src={MEDIA.ugc1} muted loop autoPlay playsInline className="h-[200px] w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m} alt="" className="h-[200px] w-full object-cover" />
                  )}
                </div>
                <div className="mt-1 text-[12px] text-[#6F6C6C]">Shot {i + 1} · 5s</div>
              </div>
            ))}
          </div>
          {current ? null : (
          <div className="mt-3 flex items-center gap-2 border-t border-[#E8E8E8] pt-3">
            <Btn size="sm" kind="dark" icon={<LayoutGrid size={13} />} onClick={() => setState("canvas")}>
              Open all in Canvas
              <NewTag />
            </Btn>
            <Btn size="sm" kind="secondary" icon={<Zap size={13} />} onClick={() => setState("save")}>
              Save as skill
              <NewTag />
            </Btn>
            <Btn size="sm" kind="ghost" icon={<Download size={13} />}>
              Download all
            </Btn>
            <span className="ml-auto text-[12px] text-[#9E9E9E]">Used 432 credits</span>
          </div>
          )}
        </div>
      </AgentMsg>
      {state === "save" ? <SaveModal onClose={() => setState("default")} onSave={() => setState("slash")} /> : null}
    </AgentShell>
  );
}

function SaveModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const keep = ["Shot structure · 4 shots × 5s (hook, texture, apply, result)", "Prompt style · warm morning light, handheld UGC", "Models & settings · Kling 4.0 · 9:16 · 1080p", "Voiceover & music · Warm female voice · soft acoustic"];
  return (
    <Modal
      title="Save as skill"
      subtitle="Reuse how this ad was made. Your next product goes in, the same style comes out."
      width={560}
      onClose={onClose}
      footer={
        <>
          <span className="mr-auto inline-flex items-center gap-1 text-[12px] text-[#9E9E9E]">About 432 credits per run</span>
          <Btn size="md" kind="secondary" onClick={onClose}>
            Cancel
          </Btn>
          <Btn size="md" kind="dark" onClick={onSave}>
            Save skill
          </Btn>
        </>
      }
    >
      <div className="text-[13px] font-semibold">Name</div>
      <Input value="Serum UGC · 4 shots" className="mt-1.5 h-9" focused />
      <div className="mt-4 text-[13px] font-semibold">What to keep</div>
      <div className="mt-1.5 flex flex-col gap-1">
        {keep.map((k) => (
          <div key={k} className="flex h-9 items-center gap-2.5 rounded-md px-1 text-[13px]">
            <span className="flex size-4 items-center justify-center rounded bg-[#FF5E1A] text-white">
              <Check size={11} strokeWidth={3} />
            </span>
            {k}
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg bg-[#FAFAFA] p-3">
        <div className="text-[13px] font-semibold">Asked each time</div>
        <div className="mt-1 text-[12px] text-[#6F6C6C]">Product image, model and logo aren&apos;t saved. The Agent asks for them when you run the skill.</div>
        <div className="mt-2 flex gap-1.5">
          {[
            { i: <ImageIcon size={12} />, t: "Product image" },
            { i: <ImageIcon size={12} />, t: "Model" },
            { i: <ImageIcon size={12} />, t: "Logo" },
          ].map((x) => (
            <span key={x.t} className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E8E8E8] bg-white px-2 text-[12px] text-[#6F6C6C]">
              {x.i}
              {x.t}
            </span>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function SlashMenu({ onPick }: { onPick: () => void }) {
  const items = [
    { n: "Serum UGC · 4 shots", d: "4 shots · Kling 4.0 · ~432 credits", hl: true, s: "Just saved" },
    { n: "Serum launch posters", d: "3 images · GPT-image-2 · ~24 credits", s: "" },
    { n: "Holiday gift set teaser", d: "3 shots · Seedance 2.0 · ~300 credits", s: "" },
  ];
  return (
    <div className={`absolute bottom-[calc(100%+8px)] left-0 z-30 w-[460px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT}`}>
      <div className="flex items-center px-2.5 pt-1 pb-1.5 text-[12px] font-semibold text-[#6F6C6C]">
        My skills
        <span className="ml-auto font-normal text-[#9E9E9E]">↑↓ to choose · Enter to use</span>
      </div>
      {items.map((it) => (
        <button key={it.n} type="button" onClick={onPick} className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left ${it.hl ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"}`}>
          <span className="flex size-8 items-center justify-center rounded-md bg-[#FFF6F0] text-[#FF5E1A]">
            <Zap size={14} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-[#250B03]">{it.n}</span>
            <span className="block text-[12px] text-[#9E9E9E]">{it.d}</span>
          </span>
          {it.s ? <span className="text-[11px] font-semibold text-[#10A239]">{it.s}</span> : null}
        </button>
      ))}
    </div>
  );
}

/* 转成画布后的样子:Script → Keyframes → Shots → Voiceover 自动排开 */
function CanvasView({ setState }: { setState: (s: string) => void }) {
  const S = { x: 96, y: 230, w: 210, h: 210 };
  const KX = 380;
  const VX = 620;
  const NW = 160;
  const NH = 112;
  const rows = [80, 232, 384, 536];
  const mid = (y: number, h: number) => y + 26 + h / 2;
  const VO = { x: 900, y: 290, w: 220, h: 96 };
  return (
    <CanvasShell title="LUMEA serum 4-shot UGC ad (from Agent)">
      <Toast action={<button onClick={() => setState("default")}>Back to chat</button>}>
        <Check size={15} />
        Whole chat opened in canvas · 10 nodes
      </Toast>

      <Node {...S} title="Script" icon={<FileText size={13} />} meta="4 shots · 20s" selected>
        <div className="p-3 text-[12px] leading-[18px] text-[#250B03]">
          {["Hook · “My skin finally glows”", "Texture · dropper close-up", "Apply · pat into cheeks", "Result · morning glow, logo"].map((l, i) => (
            <div key={i} className="mb-2.5 flex gap-2">
              <span className="font-semibold text-[#9E9E9E]">{i + 1}</span>
              {l}
            </div>
          ))}
          <div className="mt-1 border-t border-[#E8E8E8] pt-2 text-[11px] leading-4 text-[#9E9E9E]">Kling 4.0 · 9:16 · 1080p · warm morning light, handheld UGC</div>
        </div>
      </Node>

      {rows.map((y, i) => (
        <div key={i}>
          <Wire from={[S.x + S.w, mid(S.y, S.h)]} to={[KX, mid(y, NH)]} />
          <Wire from={[KX + NW, mid(y, NH)]} to={[VX, mid(y, NH)]} />
          <Wire from={[VX + NW, mid(y, NH)]} to={[VO.x, mid(VO.y, VO.h)]} />
          <Node x={KX} y={y} w={NW} h={NH} title={`Keyframe ${i + 1}`} icon={<ImageIcon size={13} />}>
            <Fill src={SHOTS[i]} />
          </Node>
          <Node x={VX} y={y} w={NW} h={NH} title={`Shot ${i + 1}`} icon={<Video size={13} />} meta="5s">
            {i === 0 ? <Fill src={MEDIA.ugc1} video /> : i === 2 ? <Fill src={MEDIA.ugc2} video /> : <Fill src={SHOTS[i]} />}
          </Node>
        </div>
      ))}

      <Node {...VO} title="Voiceover + music" icon={<Music size={13} />} meta="20s" handles="left">
        <div className="flex h-full items-center gap-[3px] px-3">
          {Array.from({ length: 40 }).map((_, i) => (
            <span key={i} className="w-[3px] rounded-full bg-[#FF5E1A]/70" style={{ height: 8 + ((i * 37) % 44) }} />
          ))}
        </div>
      </Node>
    </CanvasShell>
  );
}
