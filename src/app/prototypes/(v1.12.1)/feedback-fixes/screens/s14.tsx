"use client";

/* #14 配音：逐字读音修正、单句重新生成、语速 / 停顿 / 风格。
   改法：Voice 节点点 Edit script 打开配音编辑器 —— 文案按句拆开，每句单独试听 / 重做(只扣这一句);
   选中字词标注读音(粤语粤拼 / 普通话拼音),可存进 My Dictionary 以后自动套用;右侧整体控制语速、句间停顿、风格;字幕仍用原文案。 */

import { useEffect, useState } from "react";
import { AlertCircle, AudioLines, BookA, Check, Film, Loader2, Pause, Play, Plus, RotateCw, Subtitles, Timer, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Credits, GRAD, IconBtn, Media, MEDIA, SHADOW_FLOAT, Tag, Toast } from "../kit";
import { AudioBody, Curve, FieldLabel, Seg, Wave } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "pronounce", label: "改后：选中「九」标注读音" },
    { id: "edited", label: "改后：只重做改过的一句" },
    { id: "regenerating", label: "改后：单句重做中，其余不变" },
    { id: "invalid", label: "异常：读音格式不对" },
  ],
  feature: [
    "Canvas 的 Voice 节点生成后，点节点上的 Edit script 打开配音编辑器(Audio 工具页、Agent 配音步骤的 Edit 也打开同一个)。",
    "文案按句拆开，每句一行：序号、文字、时长、试听、Regenerate(按钮上写这一句的积分)。只扣这一句，其余句子的音频保持不变；顶部 Play all 连起来听。",
    "选中某个字或词 → 弹出读音面板：粤语显示粤拼候选(如 九：gau2 / gau1 / gau3),普通话显示拼音；可点候选或直接输入，Preview 先试听这一句，Apply 后原文上方显示标注的读音。",
    "勾选「Save to My Dictionary」:读音存进当前工作区的词库(品牌名、产品名、常读错的字),之后所有新文案自动套用；右侧 My Dictionary 可查看、删除。",
    "改了读音 / 文字 / 停顿的句子标为 Edited，底部按钮变成「Regenerate 1 edited line · 2」,一次只重做改过的句子。",
    "右侧 Delivery:语速(0.8×–1.3×)、句间停顿(0–1.0s)滑块；句内可点 Add pause 在光标处插入停顿标记；Style 用 Natural / Ad voiceover / Lively / Calm 控制语气和重音。",
    "字幕始终用原文案：读音标注只影响发音，字幕仍显示「九」，不会出现同音错字。",
  ],
  edge: [
    "输入的读音不合法(如粤拼声调不是 1–6):输入框标红，提示正确格式，Apply 置灰。",
    "所选音频模型不支持读音标注(如部分模型没有发音词典):读音面板提示「Not supported by this model」,并推荐支持的模型(MiniMax Speech 2.6 HD 等)。",
    "单句重做失败：只这一句显示失败 + Retry,不扣积分，其余句子不受影响。",
    "积分不足：Regenerate 按钮置灰，悬停提示所需积分和充值入口。",
    "词库里同一个字有多条规则：只用最先匹配的一条(和 ElevenLabs 一致),列表里提示冲突。",
    "Sales 反馈的入口问题尚未在 UAT 逐个核对，原型按所有配音入口统一使用这个编辑器设计。",
  ],
  refs: [
    { name: "即梦", how: "音频生成可以按时间戳逐段编排人声，每一段单独写文字、单独重做，不用整段重出。照此做逐句列表和单句重新生成。", url: "https://jimeng.jianying.com/ai-tool/home", shot: "14-jimeng.png" },
    {
      name: "ElevenLabs Studio",
      how: "按段落生成，可以只重做选中的段落或几个词；读音在 Pronunciations Editor 里加规则，存进项目的 Pronunciation Dictionary 后自动套用。我们照它做「按句重做 + 词库」。",
      url: "https://elevenlabs.io/docs/help-center/product/studio/studio/how-do-i-use-the-pronunciations-editor-in-studio",
      shot: "14-elevenlabs-studio.png",
    },
    {
      name: "ElevenLabs 帮助中心",
      how: "「Can I regenerate individual words in Studio?」:选中段落里的词只重做这部分；未改动文本时 Regenerate 不额外扣积分。对应我们「只扣这一句」。",
      url: "https://help.elevenlabs.io/hc/en-us/articles/30065456369169-Can-I-regenerate-individual-words-in-Studio",
      shot: "14-elevenlabs-help.png",
    },
    {
      name: "MiniMax Speech",
      how: "MiniMax Speech 2.6 HD 支持停顿标记和发音词典(含粤语),是读音标注能落地的模型依据。",
      url: "https://www.minimax.io/audio/text-to-speech/cantonese",
      shot: "14-minimax.png",
    },
  ],
};

type Line = { id: number; parts: (string | { ch: string; py: string })[]; dur: string };
const LINES: Line[] = [
  { id: 1, parts: ["新品精華今日開賣。"], dur: "2.1s" },
  { id: 2, parts: ["連續用", { ch: "九", py: "gau2" }, "日，", "⏸", "皮膚明顯更有光澤。"], dur: "3.4s" },
  { id: 3, parts: ["質地輕盈，一抹就吸收。"], dur: "2.6s" },
  { id: 4, parts: ["早晚兩滴，保濕廿四個鐘。"], dur: "2.4s" },
  { id: 5, parts: ["即刻去 ", { ch: "LUMEA", py: "lu-me-a" }, " 官網睇睇。"], dur: "2.0s" },
  { id: 6, parts: ["限時優惠，買一送一", { ch: "啦", py: "laa1" }, "！"], dur: "2.2s" },
];

export default function Screen({ state, setState }: ScreenProps) {
  const [reading, setReading] = useState("gau2");
  const [save, setSave] = useState(true);
  const [style, setStyle] = useState("ad");
  const [playing, setPlaying] = useState<number | null>(null);
  useEffect(() => {
    setReading(state === "invalid" ? "gau7" : "gau2");
    setPlaying(null);
  }, [state]);

  const popOpen = state === "pronounce" || state === "invalid";
  const edited = state !== "pronounce" && state !== "invalid";
  const bad = state === "invalid";

  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={92} y={150} w={210} title="Video 1" icon={<Film size={13} />} meta="9:16">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[260px] w-full" />
      </CanvasNode>
      <Curve from={[302, 280]} to={[100, 480]} />
      <CanvasNode x={92} y={470} w={210} title="Voice 1" icon={<AudioLines size={13} />} meta="Kiki" selected>
        <AudioBody voice="Kiki · Cantonese" duration="0:15" seed={4} />
      </CanvasNode>

      {state === "regenerating" ? (
        <Toast>
          <Loader2 size={14} className="animate-spin" /> Regenerating line 2 only · other 5 lines stay the same
        </Toast>
      ) : null}

      {/* 配音编辑器 */}
      <div className={`absolute top-[68px] right-4 bottom-4 z-30 flex w-[920px] flex-col rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`}>
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[#E8E8E8] px-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF5E1A]">
            <AudioLines size={16} />
          </span>
          <div>
            <div className="text-[14px] font-semibold">Edit voiceover · Voice 1</div>
            <div className="text-[12px] text-[#6F6C6C]">Kiki · Cantonese · MiniMax Speech 2.6 HD · 6 lines · 0:15</div>
          </div>
          <Btn size="sm" className="ml-auto" icon={<Play size={13} />}>
            Play all
          </Btn>
          <IconBtn title="Close">
            <X size={16} />
          </IconBtn>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* 句子列表 */}
          <div className="relative flex min-w-0 flex-1 flex-col border-r border-[#E8E8E8]">
            <div className="flex items-center gap-2 px-5 pt-3 pb-2 text-[12px] text-[#6F6C6C]">
              Select a word to fix how it&apos;s read. Regenerate only the lines you change.
            </div>
            <div className="flex flex-col gap-1.5 px-4">
              {LINES.map((l) => {
                const isEdited = edited && l.id === 2;
                const busy = state === "regenerating" && l.id === 2;
                return (
                  <div key={l.id} className={`relative rounded-xl border px-3 py-2 ${isEdited ? "border-[#FFD3BC] bg-[#FFFAF6]" : "border-[#E8E8E8]"}`}>
                    <div className="flex items-start gap-3">
                      <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-[12px] font-semibold">{l.id}</span>
                      <div className="min-w-0 flex-1 pt-1 text-[17px] leading-[30px] text-[#250B03]">
                        {l.parts.map((p, i) =>
                          typeof p === "string" ? (
                            p === "⏸" ? (
                              <span key={i} className="mx-1 inline-flex h-5 translate-y-[-2px] items-center gap-0.5 rounded bg-[#F5F5F5] px-1.5 align-middle text-[11px] font-semibold text-[#6F6C6C]">
                                <Timer size={11} /> 0.5s
                              </span>
                            ) : (
                              <span key={i}>{p}</span>
                            )
                          ) : (
                            <ruby key={i} className={`rounded px-0.5 ${popOpen && l.id === 2 ? "bg-[#FFE3D3] ring-2 ring-[#FF5E1A]" : "bg-[#FFF1E8]"}`}>
                              {p.ch}
                              <rt className="text-[10px] font-semibold text-[#C2410C]">{l.id === 2 ? reading || "gau2" : p.py}</rt>
                            </ruby>
                          ),
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                        <span className="w-9 text-right text-[12px] tabular-nums text-[#9E9E9E]">{l.dur}</span>
                        <button
                          type="button"
                          aria-label="Play line"
                          onClick={() => setPlaying((p) => (p === l.id ? null : l.id))}
                          className={`flex size-8 items-center justify-center rounded-md ${playing === l.id ? `${GRAD} text-white` : "border border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
                        >
                          {playing === l.id ? <Pause size={13} /> : <Play size={13} />}
                        </button>
                        {busy ? (
                          <span className="flex h-8 w-[132px] items-center justify-center gap-1.5 rounded-md bg-[#F5F5F5] text-[12px] font-semibold text-[#6F6C6C]">
                            <Loader2 size={13} className="animate-spin" /> Regenerating…
                          </span>
                        ) : (
                          <Btn size="sm" kind={isEdited ? "dark" : "secondary"} icon={<RotateCw size={12} />} className="w-[132px]" onClick={() => setState(isEdited ? "regenerating" : "edited")}>
                            Regenerate · <Credits n={2} className={isEdited ? "" : "text-[#250B03]"} />
                          </Btn>
                        )}
                      </div>
                    </div>
                    <div className="mt-1 ml-9 flex items-center gap-2">
                      {isEdited && !busy ? <Tag tone="orange">Edited · reading changed</Tag> : null}
                      <Wave n={70} h={16} seed={l.id * 1.7} color={busy ? "#ECECEC" : "#D9D9D9"} active={playing === l.id} />
                    </div>

                    {/* 读音面板 */}
                    {popOpen && l.id === 2 ? (
                      <div className={`absolute top-[46px] left-[96px] z-40 w-[340px] rounded-xl border border-[#E8E8E8] bg-white p-3.5 ${SHADOW_FLOAT}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[22px] leading-none font-semibold">九</span>
                          <div>
                            <div className="text-[13px] font-semibold">Pronunciation</div>
                            <div className="text-[11px] text-[#6F6C6C]">Cantonese · Jyutping</div>
                          </div>
                          <IconBtn title="Close" className="ml-auto">
                            <X size={14} />
                          </IconBtn>
                        </div>
                        <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Pick a reading</div>
                        <div className="mt-1.5 flex gap-1.5">
                          {["gau2", "gau1", "gau3"].map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setReading(r)}
                              className={`flex h-8 items-center gap-1 rounded-md border px-3 text-[13px] font-semibold ${reading === r ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
                            >
                              {r}
                              {reading === r ? <Check size={13} /> : null}
                            </button>
                          ))}
                        </div>
                        <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Or type it</div>
                        <input
                          value={reading}
                          onChange={(e) => setReading(e.target.value)}
                          className={`mt-1.5 h-9 w-full rounded-md border px-3 text-[13px] outline-none ${bad ? "border-[#EB502D] ring-[3px] ring-[#EB502D]/12" : "border-[#E8E8E8] focus:border-[#FF5E1A]"}`}
                        />
                        {bad ? (
                          <div className="mt-1.5 flex items-center gap-1 text-[12px] text-[#C93D1C]">
                            <AlertCircle size={12} /> Jyutping tones are 1–6, e.g. gau2
                          </div>
                        ) : null}
                        <label className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-[#250B03]">
                          <button type="button" onClick={() => setSave((v) => !v)} className={`flex size-4 items-center justify-center rounded border ${save ? "border-[#FF5E1A] bg-[#FF5E1A] text-white" : "border-[#C9C9C9]"}`}>
                            {save ? <Check size={11} /> : null}
                          </button>
                          Save to My Dictionary · use in future scripts
                        </label>
                        <div className="mt-3 flex gap-2">
                          <Btn size="sm" icon={<Play size={12} />} disabled={bad}>
                            Preview line
                          </Btn>
                          <Btn size="sm" kind="dark" className="ml-auto" disabled={bad} onClick={() => setState("edited")}>
                            Apply
                          </Btn>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg bg-[#F7F7F7] px-3 py-2.5 text-[12px] text-[#6F6C6C]">
              <Subtitles size={14} className="mt-px shrink-0" />
              <span>
                Subtitles use your original script — <span className="text-[#250B03]">連續用九日，皮膚明顯更有光澤。</span> Readings only change how it sounds.
              </span>
            </div>
            <div className="mt-auto flex items-center gap-2 border-t border-[#E8E8E8] px-5 py-3">
              <span className="text-[12px] text-[#6F6C6C]">{edited ? "1 line edited · other lines keep their audio" : "No changes yet"}</span>
              <Btn size="md" kind="primary" className="ml-auto" disabled={!edited || state === "regenerating"} onClick={() => setState("regenerating")} icon={<RotateCw size={14} />}>
                Regenerate 1 edited line · 2 credits
              </Btn>
            </div>
          </div>

          {/* 右侧整体控制 */}
          <div className="flex w-[280px] shrink-0 flex-col gap-5 overflow-y-auto p-4">
            <div>
              <div className="mb-3 text-[13px] font-semibold">Delivery</div>
              <Slider label="Speed" value="1.1×" pct={0.6} />
              <Slider label="Pause between lines" value="0.4s" pct={0.4} />
              <FieldLabel>Style</FieldLabel>
              <Seg
                value={style}
                onChange={setStyle}
                className="w-full [&>button]:flex-1 [&>button]:justify-center [&>button]:px-1"
                options={[
                  { value: "natural", label: "Natural" },
                  { value: "ad", label: "Ad VO" },
                  { value: "lively", label: "Lively" },
                  { value: "calm", label: "Calm" },
                ]}
              />
              <Btn size="sm" className="mt-3 w-full" icon={<Plus size={13} />}>
                Add pause at cursor
              </Btn>
            </div>
            <div className="border-t border-[#E8E8E8] pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold">
                <BookA size={14} /> My Dictionary
                <span className="ml-auto text-[12px] font-normal text-[#9E9E9E]">LUMEA Team</span>
              </div>
              {[
                ["LUMEA", "lu-me-a"],
                ["九", "gau2"],
                ["啦", "laa1"],
                ["精華", "zing1 waa4"],
              ].map(([w, r]) => (
                <div key={w} className="flex h-9 items-center gap-2 border-b border-[#F0F0F0] text-[13px] last:border-0">
                  <span className="font-semibold">{w}</span>
                  <span className="text-[#9E9E9E]">→</span>
                  <span className="text-[#C2410C]">{r}</span>
                  <X size={13} className="ml-auto text-[#9E9E9E]" />
                </div>
              ))}
              <div className="mt-2 text-[11px] leading-4 text-[#9E9E9E]">Applied automatically to new scripts in this workspace.</div>
            </div>
          </div>
        </div>
      </div>
    </CanvasShell>
  );
}

function Slider({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="mb-4">
      <FieldLabel right={<span className="font-semibold text-[#250B03] tabular-nums">{value}</span>}>{label}</FieldLabel>
      <div className="relative h-4">
        <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-[#ECECEC]" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#FF5E1A]" style={{ width: `${pct * 100}%` }} />
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FF5E1A] bg-white" style={{ left: `${pct * 100}%` }} />
      </div>
    </div>
  );
}
