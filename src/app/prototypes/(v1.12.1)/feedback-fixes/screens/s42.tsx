"use client";
/* #42 Memory:Agent 跨会话记忆。对话里识别到品牌 / 受众 / 常用声音 / 输出偏好时提议「Save to memory?」,用户点 Save 才存;
   新会话自动读取并在回复开头标出「Using memory」;Settings › Memory 可查看、编辑、删除、整体关闭，个人和团队分开。 */
import { useState } from "react";
import { Brain, Check, ChevronDown, Mic, Pencil, Plus, Trash2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Card, Composer, IconBtn, MEDIA, Media, Switch, Tag, UserMsg } from "../kit";
import { CheckBox, Segmented, SettingsShell } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "会话 A：提议保存到记忆" },
    { id: "saved", label: "已保存：Memory updated" },
    { id: "using", label: "会话 B：自动带上并注明" },
    { id: "settings", label: "设置页：查看 / 编辑 / 关闭" },
  ],
  feature: [
    "对话中 Agent 识别到可长期复用的信息（品牌、受众、常用素材 / 声音、输出偏好）时，在回复末尾出现「Save to memory?」卡片，逐条列出要记的内容，每条前有勾选框，可取消不想记的。",
    "点 Save → 卡片收起为一行「Memory updated · 3 items」+ Manage 链接；点 Not now 不保存，本会话内不再提议同类内容。",
    "新开会话：Agent 回复开头显示「Using memory」和用到的条目（LUMEA Skincare / Cantonese voice / 9:16 · 15s），点任一条可看来源并「Don't use this time」。",
    "Settings › Memory：总开关「Use memory」；分 Personal / Team · PressLogic 两个标签；按 Brand / Assets / Output 分组，每条可编辑、删除，也可「+ Add memory」手动添加。",
    "个人记忆只自己用；团队记忆全员共享、只有管理员可改。Project 内的记忆见 #41（项目记忆优先于个人记忆）。",
  ],
  edge: [
    "关闭 Use memory：新会话不读取任何记忆、也不再提议保存；已有条目保留，重新打开即恢复。",
    "记忆和当前指令冲突（如记忆是粤语声音，用户这次说用英文）：以本次指令为准，回复里写明「Using English this time instead of your saved Cantonese voice」。",
    "记忆引用的素材 / 声音被删除：该条显示「Asset missing」，Agent 使用时跳过并提示。",
    "临时会话（Temporary chat）：不读取、不写入记忆。",
    "单个空间记忆上限（如 100 条）：满了提示先删除旧条目。",
  ],
  refs: [
    {
      name: "ChatGPT Memory",
      how: "Settings › Personalization › Memory 有总开关和「Reference saved memories」「Reference chat history」两个开关；Manage 里可逐条查看、删除；回复的 Sources 面板可看「Why this memory?」并纠正。我们的设置页分组 + 每条编辑删除 + 回复里标出用了哪些记忆，照这个做。",
      url: "https://help.openai.com/en/articles/8590148-memory-faq",
    },
    {
      name: "ChatGPT Projects",
      how: "项目设置里的 Memory 分「Default」和「Project-only」，共享项目只用项目内记忆。我们把个人记忆、团队记忆、Project 记忆分开，Project 内以项目记忆为准。",
      url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
    },
  ],
};

const SAVE_ITEMS = [
  { k: "Brand", v: "LUMEA Skincare · selling to women 25–35 in the US" },
  { k: "Voice", v: "Host (Cantonese clone) for all voiceovers" },
  { k: "Output", v: "9:16 · 15s · captions on" },
];

function SessionA({ saved, onSave, onSkip }: { saved: boolean; onSave: () => void; onSkip: () => void }) {
  const [picked, setPicked] = useState([true, true, true]);
  return (
    <AgentShell
      history={["LUMEA brand intro", "Pink serum launch posters", "Summer sale 9:16 video", "Holiday gift set campaign"]}
      title="LUMEA brand intro"
      composer={<Composer />}
    >
      <UserMsg>We&apos;re LUMEA Skincare, selling to women 25–35 in the US. Always use my cloned Cantonese voice for voiceovers, and keep videos 9:16 and 15s with captions.</UserMsg>
      <AgentMsg>
        <p>Got it — LUMEA Skincare, women 25–35 in the US. I&apos;ll voice everything with your Cantonese clone and default to 9:16, 15s with captions.</p>
        <p className="mt-2">What would you like to make first? A product Reel, a poster set, or a UGC-style ad?</p>
        {saved ? (
          <div className="mt-3 flex items-center gap-2 text-[13px] text-[#6F6C6C]">
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#E9F7EE] text-[#0B7A2B]">
              <Check size={12} strokeWidth={3} />
            </span>
            Memory updated · 3 items
            <button type="button" className="font-semibold text-[#250B03] underline underline-offset-2">
              Manage
            </button>
          </div>
        ) : (
          <Card className="mt-3 p-4">
            <div className="flex items-center gap-2">
              <Brain size={16} className="text-[#FF5E1A]" />
              <span className="text-[14px] font-semibold">Save to memory?</span>
              <span className="text-[12px] text-[#6F6C6C]">I&apos;ll use these in your future chats.</span>
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              {SAVE_ITEMS.map((it, i) => (
                <label key={it.k} className="flex cursor-pointer items-center gap-3 rounded-lg bg-[#F7F7F7] px-3 py-2">
                  <CheckBox checked={picked[i]} onClick={() => setPicked((p) => p.map((x, j) => (j === i ? !x : x)))} />
                  <span className="w-[54px] text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase">{it.k}</span>
                  <span className="text-[13px]">{it.v}</span>
                </label>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Btn kind="dark" size="sm" onClick={onSave}>
                Save {picked.filter(Boolean).length}
              </Btn>
              <Btn kind="ghost" size="sm" onClick={onSkip}>
                Not now
              </Btn>
            </div>
          </Card>
        )}
      </AgentMsg>
    </AgentShell>
  );
}

function SessionB() {
  return (
    <AgentShell history={["New product Reel", "LUMEA brand intro", "Pink serum launch posters", "Summer sale 9:16 video"]} title="New product Reel" composer={<Composer />}>
      <UserMsg>Make a new product Reel.</UserMsg>
      <AgentMsg>
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6F6C6C]">
            <Brain size={13} /> Using memory
          </span>
          <Tag tone="orange">LUMEA Skincare</Tag>
          <Tag tone="orange">
            <Mic size={11} /> Cantonese voice
          </Tag>
          <Tag tone="orange">9:16 · 15s · captions</Tag>
          <button type="button" className="ml-1 inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#6F6C6C]">
            Details <ChevronDown size={12} />
          </button>
        </div>
        <p>Here&apos;s the plan: a 15s 9:16 Reel for LUMEA&apos;s new serum, aimed at women 25–35 in the US, voiced in your Cantonese clone with captions.</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {[
            [MEDIA.serum1, "Shot 1 · 0–5s", "Dropper close-up on marble"],
            [MEDIA.ugc1, "Shot 2 · 5–10s", "Creator applies serum, talks to camera"],
            [MEDIA.serum2, "Shot 3 · 10–15s", "Bottle with logo, end card"],
          ].map(([src, t, d], i) => (
            <Card key={i} className="overflow-hidden">
              <Media src={src} video={src === MEDIA.ugc1} ratio="4/3" rounded="rounded-none" />
              <div className="p-2.5">
                <div className="text-[12px] font-semibold">{t}</div>
                <div className="mt-0.5 text-[12px] leading-4 text-[#6F6C6C]">{d}</div>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F7F7F7] px-3 py-2 text-[13px]">
          <Mic size={14} className="text-[#6F6C6C]" />
          Voiceover · Host (Cantonese clone)
          <span className="ml-auto text-[12px] text-[#6F6C6C]">from memory</span>
        </div>
        <div className="mt-3 flex gap-2">
          <Btn kind="primary" size="md">
            Generate · 360 credits
          </Btn>
          <Btn kind="secondary" size="md">
            Edit plan
          </Btn>
        </div>
      </AgentMsg>
    </AgentShell>
  );
}

const GROUPS: { g: string; items: { v: string; icon?: "img" | "mic"; src?: string; from: string }[] }[] = [
  {
    g: "Brand",
    items: [
      { v: "LUMEA Skincare · clean beauty, dermatologist-tested", from: "From chat · LUMEA brand intro" },
      { v: "Audience · Women 25–35, US", from: "From chat · LUMEA brand intro" },
    ],
  },
  {
    g: "Assets",
    items: [
      { v: "Logo · lumea-logo.png", icon: "img", src: MEDIA.serumSquare, from: "Added manually" },
      { v: "Voice · Host (Cantonese clone)", icon: "mic", from: "From chat · LUMEA brand intro" },
    ],
  },
  { g: "Output", items: [{ v: "9:16 · 15s · captions on", from: "From chat · LUMEA brand intro" }] },
];

function SettingsMemory() {
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState<"personal" | "team">("personal");
  return (
    <SettingsShell section="memory" title="Memory" subtitle="The Agent reads these at the start of every new chat.">
      <Card className="flex items-center gap-4 p-4">
        <div className="flex-1">
          <div className="text-[14px] font-semibold">Use memory</div>
          <div className="mt-0.5 text-[12px] text-[#6F6C6C]">When off, new chats don&apos;t read or save anything. Your saved items stay here.</div>
        </div>
        <Switch on={on} onClick={() => setOn(!on)} />
      </Card>
      <div className={`mt-5 flex items-center gap-3 ${on ? "" : "pointer-events-none opacity-50"}`}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { v: "personal", label: "Personal · 5" },
            { v: "team", label: "Team · PressLogic · 8" },
          ]}
        />
        <span className="text-[12px] text-[#6F6C6C]">{tab === "personal" ? "Only you" : "Shared with everyone in PressLogic · admins can edit"}</span>
        <Btn size="md" kind="secondary" icon={<Plus size={14} />} className="ml-auto">
          Add memory
        </Btn>
      </div>
      <div className={`mt-3 flex flex-col gap-4 ${on ? "" : "opacity-50"}`}>
        {GROUPS.map((g) => (
          <div key={g.g}>
            <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase">{g.g}</div>
            <Card className="divide-y divide-[#E8E8E8]">
              {g.items.map((it, i) => (
                <div key={i} className="group flex items-center gap-3 px-4 py-2.5">
                  {it.icon === "img" ? (
                    <Media src={it.src!} ratio="1/1" className="w-8" rounded="rounded-md" />
                  ) : it.icon === "mic" ? (
                    <span className="flex size-8 items-center justify-center rounded-md bg-[#F5F5F5] text-[#6F6C6C]">
                      <Mic size={15} />
                    </span>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px]">{it.v}</div>
                    <div className="text-[11px] text-[#9E9E9E]">{it.from}</div>
                  </div>
                  <IconBtn title="Edit">
                    <Pencil size={14} />
                  </IconBtn>
                  <IconBtn title="Delete">
                    <Trash2 size={14} />
                  </IconBtn>
                </div>
              ))}
            </Card>
          </div>
        ))}
      </div>
    </SettingsShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "using") return <SessionB />;
  if (state === "settings") return <SettingsMemory />;
  return <SessionA saved={state === "saved"} onSave={() => setState("saved")} onSkip={() => setState("default")} />;
}
