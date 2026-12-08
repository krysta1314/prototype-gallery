"use client";

/* #13 克隆声音：Canvas 弹窗的 My Voice 不显示、Marketing Agent 不能直接选用。
   改法:①所有入口共用一个声音列表,My Voice 显示当前工作区全部克隆声音，顶部写明工作区并可切换;
   ②加载失败显示错误 + Retry,不再显示「No cloned voices yet」;
   ③Agent 能读声音库：1 个直接用并写进方案卡片(Voiceover 行可 Change)、多个让用户选、没有就停下提示去克隆。 */

import { useEffect, useState } from "react";
import { AlertCircle, AudioLines, Film, Pause, Play, Plus, RotateCw, Wand2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Card, CanvasNode, CanvasShell, Composer, Credits, GRAD, Media, MEDIA, Tag, UserMsg } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { AudioBody, Curve, VoiceCard, VoiceModal, Wave, type VoiceItem } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "canvas", label: "改后：Canvas 弹窗 My Voice 显示克隆声音" },
    { id: "error", label: "异常：声音列表加载失败" },
    { id: "agent-one", label: "改后：Agent 直接用唯一的克隆声音" },
    { id: "agent-pick", label: "改后：有多个克隆声音，让用户选" },
    { id: "agent-none", label: "异常：没有克隆声音，Agent 先停下" },
  ],
  feature: [
    "Canvas 音频节点、Marketing Agent 的 Model Settings / Audio Gen、Audio 工具页共用同一个声音列表接口，三处 My Voice 结果一致。",
    "「Select or add a voice」弹窗右上角显示当前工作区(Workspace: LUMEA Team),下拉可切到其他工作区；切换后 My Voice 重新加载该工作区的克隆声音。标签下一行写明「Cloned voices are saved to this workspace」。",
    "My Voice 第一张是 Clone voice 入口卡，后面是克隆声音卡：名字(橙色大写)、语言、克隆日期、试听。点卡片选中，Use voice 确认。",
    "Marketing Agent：用户提到 my voice / cloned voice 时，Agent 先读当前工作区的声音库，再出方案。",
    "只有 1 个克隆声音：直接用，回复里写明用的是哪个；方案卡片固定有「Voiceover」一行(声音名 + Cloned + 语言),Change 可换声音，用户 Confirm 前就能看到。",
    "有多个克隆声音：Agent 在对话里列出(可试听),用户点 Use this voice 后才出方案。",
    "需要先配音再合成视频时，方案自动排成两步：① 配音(Seed Audio · 克隆声音)② 视频(用第 1 步的配音做音频参考),不需要用户手动点 Use as reference。",
  ],
  edge: [
    "声音列表接口出错：My Voice 显示「Couldn't load your voices」+ Retry，不显示「No cloned voices yet」,避免用户以为声音丢了。",
    "当前工作区没有克隆声音、但其他工作区有：My Voice 空状态写「No cloned voices in LUMEA Team」并提示切换工作区。",
    "没有任何克隆声音：Agent 停下，不提交生成、不扣积分，给 Clone my voice 和 Use a preset voice 两个出口。",
    "克隆声音还在处理中(Cloning…):卡片显示处理中，不可选；Agent 提示稍后再试或先用预设声音。",
    "克隆声音的模型和当前音频模型不兼容：卡片置灰并说明原因(沿用 v1.12 的做法)。",
    "问题 1 尚未在 UAT 复现(测试账号的工作区本身没有克隆声音),需用有克隆声音的账号再测，确认是 bug 还是工作区不同。",
  ],
  refs: [
    { name: "即梦", how: "配音面板的音色库分「我的音色」和公共音色两栏，「我的音色」里直接列出自己创建 / 克隆的声音，旁边就是「创建音色」入口；克隆的声音在任何生成入口都能直接选。照此让 My Voice 读到账号的克隆声音。", url: "https://jimeng.jianying.com/ai-tool/home", shot: "13-jimeng.png" },
    {
      name: "ElevenLabs",
      how: "My Voices 里集中列出自己克隆的声音；默认只有自己可见，可在 ⋯ 菜单 Share Voice 给工作区成员。我们照它：克隆声音按工作区存放，弹窗写明当前工作区并可切换。",
      url: "https://elevenlabs.io/docs/help-center/product/voices/my-voices/who-has-access-to-my-voices",
      shot: "13-elevenlabs.png",
    },
    {
      name: "HeyGen AI Studio",
      how: "在 AI Studio 选声音时直接看到自己的克隆声音和公共声音库，克隆后的声音在所有项目里都能用；可给数字人设主声音，之后自动带上。对应我们 Agent 读声音库、只有一个就直接用。",
      url: "https://help.heygen.com/en/articles/11202248-using-voices-in-the-ai-studio",
      shot: "13-heygen.png",
    },
  ],
};

const MINE: VoiceItem[] = [
  { id: "ryan", name: "Host clone", gender: "Male", lang: "Cantonese", desc: "Cloned", color: "#FF5E1A" },
  { id: "studio", name: "Studio narration", gender: "Male", lang: "English", desc: "Cloned", color: "#FF5E1A" },
];
const META: Record<string, string> = { ryan: "Cloned · Cantonese · Dec 2", studio: "Cloned · English · Nov 18" };

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "canvas" || state === "error") return <CanvasModal state={state} setState={setState} />;
  return <AgentView state={state} setState={setState} />;
}

/* ---------- Canvas:声音弹窗 My Voice ---------- */

function CanvasModal({ state, setState }: ScreenProps) {
  const [ws, setWs] = useState("lumea");
  const [picked, setPicked] = useState<string | null>("ryan");
  const [playing, setPlaying] = useState<string | null>(null);
  const [tab, setTab] = useState<"preset" | "mine">("mine");
  useEffect(() => {
    setTab("mine");
    setPicked(state === "canvas" ? "ryan" : null);
  }, [state]);
  const err = state === "error";
  const list = ws === "lumea" ? MINE : [];
  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={150} y={170} w={250} title="Video 1" icon={<Film size={13} />} meta="9:16 · 8s">
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" className="max-h-[300px] w-full" />
      </CanvasNode>
      <Curve from={[400, 320]} to={[520, 300]} />
      <CanvasNode x={520} y={240} w={300} title="Voice 1" icon={<AudioLines size={13} />} meta="Seed Audio 1.0" selected>
        <AudioBody voice="No voice selected" duration="—" />
      </CanvasNode>
      <VoiceModal
        tab={tab}
        onTab={setTab}
        width={900}
        bodyH={250}
        headerExtra={
          <div className="w-[230px] self-start">
            <div className="mb-1 text-[12px] font-semibold text-[#6F6C6C]">Workspace</div>
            <DropdownSelect
              size="md"
              label="Workspace"
              value={ws}
              onChange={setWs}
              options={[
                { value: "lumea", label: "LUMEA Team", hint: "2 cloned voices" },
                { value: "personal", label: "Personal", hint: "No cloned voices" },
              ]}
            />
          </div>
        }
        right={tab === "mine" && !err ? <span className="text-[12px] text-[#6F6C6C]">Cloned voices are saved to this workspace</span> : null}
        footer={
          <>
            <span className="text-[12px] text-[#6F6C6C]">{picked ? `Selected: ${MINE.find((m) => m.id === picked)?.name}` : err ? "" : "Click a card to select a voice"}</span>
            <Btn size="md" className="ml-auto">
              Cancel
            </Btn>
            <Btn size="md" kind="dark" disabled={!picked}>
              Use voice
            </Btn>
          </>
        }
      >
        {tab === "preset" ? (
          <div className="flex h-full items-center justify-center text-[13px] text-[#9E9E9E]">Preset voices — same as today</div>
        ) : err ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#FDECEA] text-[#C93D1C]">
              <AlertCircle size={20} />
            </span>
            <div className="mt-3 text-[15px] font-semibold text-[#250B03]">Couldn&apos;t load your voices</div>
            <div className="mt-1 max-w-[360px] text-[13px] text-[#6F6C6C]">Your cloned voices are safe. Check your connection and try again.</div>
            <Btn size="md" className="mt-4" icon={<RotateCw size={14} />} onClick={() => setState("canvas")}>
              Retry
            </Btn>
          </div>
        ) : list.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-[15px] font-semibold text-[#250B03]">No cloned voices in Personal</div>
            <div className="mt-1 text-[13px] text-[#6F6C6C]">Your team&apos;s voices are in LUMEA Team.</div>
            <div className="mt-4 flex gap-2">
              <Btn size="md" onClick={() => setWs("lumea")}>
                Switch to LUMEA Team
              </Btn>
              <Btn size="md" kind="primary" icon={<Wand2 size={14} />}>
                Clone voice
              </Btn>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            <button type="button" className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-xl border border-[#E8E8E8] text-[#6F6C6C] hover:border-[#FF5E1A] hover:text-[#FF5E1A]">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#F5F5F5]">
                <Plus size={18} />
              </span>
              <span className="text-[13px] font-semibold">Clone voice</span>
            </button>
            {list.map((v) => (
              <VoiceCard
                key={v.id}
                v={v}
                cloned
                langTag
                meta={META[v.id]}
                selected={picked === v.id}
                playing={playing === v.id}
                onPlay={() => setPlaying((p) => (p === v.id ? null : v.id))}
                onPick={() => setPicked(v.id)}
              />
            ))}
          </div>
        )}
      </VoiceModal>
    </CanvasShell>
  );
}

/* ---------- Marketing Agent ---------- */

const PROMPT = "I am happy to say that I have launched this product, and please make a 20 seconds IG reels for me, speaking in cantonese using my voice (cloned one)";

function AgentView({ state, setState }: ScreenProps) {
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <AgentShell
      title="LUMEA serum launch reel"
      activeIndex={0}
      history={["LUMEA serum launch reel", "Pink serum launch posters", "Summer sale 9:16 video", "Cantonese voiceover script", "Brand kit · LUMEA Skincare", "Holiday gift set campaign"]}
      composer={<Composer placeholder="Reply to the agent…" />}
    >
      <UserMsg attachments={[MEDIA.serum1, MEDIA.serum3]}>{PROMPT}</UserMsg>
      {state === "agent-one" ? (
        <AgentMsg>
          <p>
            I found 1 cloned voice in <b>LUMEA Team</b> — <b>Host clone</b>{" "}(Cantonese). I&apos;ll record the voiceover with it first, then use that audio for the video so it&apos;s your real voice.
          </p>
          <PlanCard />
        </AgentMsg>
      ) : state === "agent-pick" ? (
        <AgentMsg>
          <p>You have 2 cloned voices in LUMEA Team. Which one should I use for this reel?</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {MINE.map((v) => (
              <Card key={v.id} className="p-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF5E1A]">
                    <AudioLines size={15} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold">{v.name}</div>
                    <div className="text-[12px] text-[#6F6C6C]">{META[v.id]}</div>
                  </div>
                  {v.lang === "Cantonese" ? <Tag tone="orange" className="ml-auto">Cantonese</Tag> : <Tag className="ml-auto">English</Tag>}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button type="button" onClick={() => setPlaying((p) => (p === v.id ? null : v.id))} className={`flex size-7 items-center justify-center rounded-full ${playing === v.id ? `${GRAD} text-white` : "bg-[#F5F5F5]"}`}>
                    {playing === v.id ? <Pause size={12} /> : <Play size={12} className="ml-px" />}
                  </button>
                  <Wave n={28} h={18} seed={v.name.length} active={playing === v.id} className="flex-1" />
                </div>
                <Btn size="sm" kind={v.id === "ryan" ? "dark" : "secondary"} className="mt-3 w-full" onClick={() => setState("agent-one")}>
                  Use this voice
                </Btn>
              </Card>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-[#6F6C6C]">I&apos;ll show the plan and credits after you pick. Nothing has been generated yet.</p>
        </AgentMsg>
      ) : (
        <AgentMsg>
          <p>
            I couldn&apos;t find a cloned voice in <b>LUMEA Team</b>, so I haven&apos;t started anything — no credits used.
          </p>
          <p className="mt-2">Clone your voice first (record or upload 10–30 seconds), and I&apos;ll continue with this reel right after. Or I can use a Cantonese preset voice instead.</p>
          <div className="mt-3 flex gap-2">
            <Btn size="md" kind="primary" icon={<Wand2 size={14} />}>
              Clone my voice
            </Btn>
            <Btn size="md">Use a preset voice</Btn>
          </div>
          <div className="mt-3 rounded-lg bg-[#F7F7F7] px-3 py-2 text-[12px] text-[#6F6C6C]">Looking for a voice cloned in another workspace? Switch workspace from the top-right menu.</div>
        </AgentMsg>
      )}
    </AgentShell>
  );
}

function PlanCard() {
  return (
    <Card className="mt-3 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#E8E8E8] px-4 py-2.5">
        <span className="text-[11px] font-bold tracking-[0.08em] text-[#6F6C6C] uppercase">Plan</span>
        <span className="text-[13px] font-semibold">20s IG Reel · 9:16</span>
      </div>
      <div className="flex items-center gap-3 border-b border-[#E8E8E8] bg-[#FFFAF6] px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF5E1A]">
          <AudioLines size={16} />
        </span>
        <div className="min-w-0">
          <div className="text-[12px] text-[#6F6C6C]">Voiceover</div>
          <div className="flex items-center gap-1.5 text-[14px] font-semibold">
            Host clone <Tag tone="orange">Cloned</Tag>
            <Tag>Cantonese</Tag>
          </div>
        </div>
        <Btn size="sm" className="ml-auto">
          Change
        </Btn>
      </div>
      {[
        { n: 1, t: "Voiceover", d: "Seed Audio 1.0 · Host clone · 20s", c: 12 },
        { n: 2, t: "Video", d: "Wan 3.0 Prime · uses step 1 as audio reference", c: 1680 },
      ].map((s) => (
        <div key={s.n} className="flex items-center gap-3 px-4 py-2.5">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#F5F5F5] text-[12px] font-semibold">{s.n}</span>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold">{s.t}</div>
            <div className="text-[12px] text-[#6F6C6C]">{s.d}</div>
          </div>
          <Credits n={s.c} className="ml-auto text-[13px]" />
        </div>
      ))}
      <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-4 py-3">
        <span className="text-[13px] text-[#6F6C6C]">Total</span>
        <Credits n={1692} className="text-[14px]" />
        <Btn size="md" className="ml-auto">
          Cancel
        </Btn>
        <Btn size="md" kind="primary">
          Confirm
        </Btn>
      </div>
    </Card>
  );
}

