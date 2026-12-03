"use client";

/* #36 浏览器录音克隆：克隆声音只能上传文件。
   改法:Clone a voice 弹窗加「Record now」,给一段朗读稿、实时波形和 10–30 秒计时；录完可回放、做质量检查(时长 / 噪音 / 音量),
   再克隆。Canvas 的音频节点也能直接录一段，当配音或当参考。麦克风被拒时给出开权限步骤和「改为上传」出口。 */

import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, AudioLines, Check, CircleCheck, Film, Lock, Mic, MicOff, Pause, Play, RotateCcw, Square, Upload, Wand2, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, IconBtn, Media, MEDIA, SHADOW_FLOAT, Tag } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { AudioBody, Curve, FieldLabel, Seg, Wave } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "clone-record", label: "改后：Clone a voice 选 Record now" },
    { id: "recording", label: "改后：录音中(实时波形 + 计时)" },
    { id: "review", label: "改后：录完回放 + 质量检查(有噪音提醒)" },
    { id: "canvas-record", label: "改后：Canvas 音频节点直接录音" },
    { id: "mic-blocked", label: "异常：浏览器拒绝了麦克风" },
  ],
  feature: [
    "入口：声音弹窗的 Clone voice → 「Clone a voice」弹窗，顶部切换 Upload audio / Record now,两种方式进同一个克隆流程。",
    "Record now:先给一段朗读稿(按所选语言给，粤语给粤语稿),旁边写明要求「10–30 秒 · 安静环境 · 正常语速」。点红色麦克风开始录，浏览器第一次会弹系统权限框。",
    "录音中：实时波形跟着说话起伏，计时 0:18 / 0:30;不到 10 秒时 Stop 按钮可点但会提示「Keep going — at least 10s」;到 30 秒自动停止。",
    "录完：可回放、Re-record;下方做三项质量检查——时长、背景噪音、音量。全部通过时 Clone voice 直接可点；有噪音时黄色提醒，但仍允许「Clone anyway」。",
    "克隆好的声音进当前工作区的 My Voice(和 #13 同一个列表),Canvas / Agent / Audio 工具页都能用。",
    "Canvas 音频节点：空节点给三个入口 Upload audio / Select voice / Record audio。录完的片段放在节点里，可选「Use as voiceover」(直接当这一段配音)或「Use as voice reference」(给 Seed Audio 等支持参考音频的模型用)。",
  ],
  edge: [
    "麦克风被拒：显示「Microphone access is blocked」+ 开权限三步(点地址栏锁头 → Microphone 选 Allow → Try again),并给「Upload a file instead」。",
    "没有麦克风设备 / 设备被占用：提示「No microphone found」,只保留上传。",
    "录到全是静音或音量太低(峰值低于 -30 dBFS):质量检查标红「Too quiet」,Clone voice 禁用，只能重录。",
    "录音中途切走标签页或关闭弹窗：自动停止并保留已录内容，回来可继续或重录。",
    "朗读稿与录音差异太大(ASR 比对 < 60%):提示「We couldn't match your recording to the script」,不影响克隆但建议重录。",
    "克隆失败(模型拒绝 / 疑似他人声音)沿用现有报错，不扣积分。",
  ],
  refs: [
    {
      name: "ElevenLabs",
      how: "Instant Voice Cloning 在网页上提供「Record audio」,直接在浏览器录一段样本，录完可回放和重录，再提交克隆。",
      url: "https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/instant-voice-cloning",
    },
    {
      name: "HeyGen",
      how: "Voice clone 支持上传或在线录音，并给录音要求(安静环境、清晰发音、时长)。",
      url: "https://help.heygen.com/en/articles/9123345-how-to-clone-your-voice",
    },
    {
      name: "CapCut",
      how: "剪辑器里 Audio → Record 可直接录旁白，录完自动生成音频片段放进时间线。",
      url: "https://www.capcut.com/tools/voice-recorder",
      shot: "36-capcut.png",
    },
  ],
};

const SCRIPT_EN =
  "Hi, I'm testing my voice for BuzzVideo. Our new LUMEA serum feels light, absorbs in seconds, and leaves skin glowing all day. I use it every morning before sunscreen.";

/* ---------- 背景：画布 + 声音弹窗(已从 Clone voice 进来) ---------- */

function CanvasBase({ children }: { children?: ReactNode }) {
  return (
    <CanvasShell title="LUMEA Serum · Founder Story">
      <CanvasNode x={120} y={130} w={230} title="Video 1" icon={<Film size={13} />} meta="9:16 · 10s">
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" className="max-h-[220px] w-full" />
      </CanvasNode>
      <Curve from={[350, 240]} to={[470, 210]} />
      <CanvasNode x={470} y={140} w={340} title="Voice 1" icon={<AudioLines size={13} />} meta="Seed Audio 1.0" selected>
        <AudioBody voice="Select a voice" duration="—" seed={2} />
      </CanvasNode>
      {children}
    </CanvasShell>
  );
}

function CloneModal({ children, footer, onClose, mode, onMode }: { children: ReactNode; footer?: ReactNode; onClose?: () => void; mode: "upload" | "record"; onMode: (m: "upload" | "record") => void }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
      <div className={`flex w-[640px] flex-col overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT}`}>
        <div className="flex items-start gap-3 px-6 pt-5 pb-4">
          <div className="flex-1">
            <div className="text-[18px] leading-6 font-bold tracking-[0.04em] text-[#250B03] uppercase">Clone a voice</div>
            <div className="mt-1 text-[13px] text-[#6F6C6C]">Saved to My Voice in LUMEA Team.</div>
          </div>
          <IconBtn title="Close" onClick={onClose}>
            <X size={16} />
          </IconBtn>
        </div>
        <div className="px-6">
          <div className="grid grid-cols-[1fr_180px] gap-3">
            <div>
              <FieldLabel>Voice name</FieldLabel>
              <div className="flex h-8 items-center rounded-md border border-[#E8E8E8] px-3 text-[13px] text-[#250B03]">Leo · Founder</div>
            </div>
            <div>
              <FieldLabel>Language</FieldLabel>
              <DropdownSelect size="sm" label="Language" value="English" onChange={() => {}} options={[{ value: "English", label: "English" }, { value: "Cantonese", label: "Cantonese" }, { value: "Mandarin", label: "Mandarin" }]} />
            </div>
          </div>
          <div className="mt-4">
            <Seg
              value={mode}
              onChange={onMode}
              options={[
                { value: "upload", label: <span className="inline-flex items-center gap-1.5"><Upload size={13} />Upload audio</span> },
                { value: "record", label: <span className="inline-flex items-center gap-1.5"><Mic size={13} />Record now</span> },
              ]}
            />
          </div>
        </div>
        <div className="px-6 pt-4 pb-5">{children}</div>
        {footer ? <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-6 py-3">{footer}</div> : null}
      </div>
    </div>
  );
}

function ScriptCard({ dim, progress = 0 }: { dim?: boolean; progress?: number }) {
  const words = SCRIPT_EN.split(" ");
  const read = Math.round(words.length * progress);
  return (
    <div className="rounded-xl bg-[#F7F7F7] p-4">
      <div className="mb-2 flex items-center text-[12px] font-semibold text-[#6F6C6C]">
        Read this aloud
        <span className="ml-auto font-normal text-[#9E9E9E]">10–30s · quiet room · normal pace</span>
      </div>
      <p className={`text-[16px] leading-7 ${dim ? "text-[#9E9E9E]" : "text-[#250B03]"}`}>
        {words.map((w, i) => (
          <span key={i} className={progress > 0 && i < read ? "text-[#9E9E9E]" : ""}>
            {w}{" "}
          </span>
        ))}
      </p>
    </div>
  );
}

function RecordIdle({ onStart }: { onStart: () => void }) {
  return (
    <>
      <ScriptCard />
      <div className="mt-5 flex flex-col items-center">
        <button type="button" onClick={onStart} className="flex size-16 items-center justify-center rounded-full bg-[#EB502D] text-white shadow-[0_4px_12px_rgb(235_80_45/0.3)] hover:brightness-105" title="Start recording">
          <Mic size={26} />
        </button>
        <div className="mt-2.5 text-[13px] font-semibold text-[#250B03]">Tap to start recording</div>
        <div className="mt-0.5 text-[12px] text-[#9E9E9E]">Your browser will ask to use the microphone</div>
      </div>
    </>
  );
}

function Recording({ onStop }: { onStop: () => void }) {
  return (
    <>
      <ScriptCard progress={0.62} />
      <div className="mt-4 rounded-xl border border-[#E8E8E8] px-4 py-3.5">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="size-2 rounded-full bg-[#EB502D]" />
          <span className="font-semibold text-[#250B03]">Recording</span>
          <span className="text-[#9E9E9E]">MacBook Pro Microphone</span>
          <span className="ml-auto font-semibold text-[#250B03] tabular-nums">
            0:18 <span className="font-normal text-[#9E9E9E]">/ 0:30</span>
          </span>
        </div>
        <Wave n={72} h={44} seed={11} color="#F2B8A6" progress={0.62} activeColor="#EB502D" gap={2} bar={3} className="mt-3" />
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#F5F5F5]">
          <div className="h-full rounded-full bg-[#EB502D]" style={{ width: "60%" }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-[#9E9E9E] tabular-nums">
          <span>0:00</span>
          <span className="text-[#10A239]">Minimum reached · 0:10</span>
          <span>0:30</span>
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <button type="button" onClick={onStop} className="flex h-10 items-center gap-2 rounded-full bg-[#250B03] px-5 text-[14px] font-semibold text-white hover:bg-[#3a1a10]">
          <Square size={13} fill="currentColor" />
          Stop
        </button>
      </div>
    </>
  );
}

function Check3({ ok, warn, label, value }: { ok?: boolean; warn?: boolean; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5 text-[13px]">
      {warn ? <AlertTriangle size={15} className="text-[#C27A00]" /> : <CircleCheck size={15} className="text-[#10A239]" />}
      <span className="font-medium text-[#250B03]">{label}</span>
      <span className={`ml-auto ${warn ? "text-[#C27A00]" : ok ? "text-[#6F6C6C]" : ""}`}>{value}</span>
    </div>
  );
}

function Review({ playing, onPlay, onRe }: { playing: boolean; onPlay: () => void; onRe: () => void }) {
  return (
    <>
      <div className="rounded-xl border border-[#E8E8E8] px-4 py-3.5">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onPlay} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#250B03] text-white" title={playing ? "Pause" : "Play"}>
            {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
          </button>
          <Wave n={110} h={36} seed={11} color="#D9D9D9" progress={playing ? 0.35 : 0} gap={2} bar={3} className="flex-1" />
          <span className="text-[13px] font-semibold text-[#250B03] tabular-nums">0:24</span>
        </div>
        <div className="mt-2 flex items-center gap-2 pl-12 text-[12px] text-[#9E9E9E]">
          Recording 1 · just now
          <button type="button" onClick={onRe} className="ml-auto inline-flex items-center gap-1 font-semibold text-[#250B03] hover:underline">
            <RotateCcw size={12} />
            Re-record
          </button>
        </div>
      </div>
      <div className="mt-4">
        <FieldLabel>Quality check</FieldLabel>
        <div className="rounded-xl border border-[#E8E8E8] px-4 py-1.5">
          <Check3 ok label="Length" value="0:24 · good" />
          <Check3 ok label="Volume" value="Peak -6 dBFS · good" />
          <Check3 warn label="Background noise" value="Some noise detected" />
        </div>
        <div className="mt-3 flex gap-2.5 rounded-lg bg-[#FFF8E6] px-3 py-2.5 text-[12px] leading-5 text-[#7A4D00]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>
            We hear a fan or traffic in the background. Your clone may pick it up. For the best result, re-record somewhere quieter — or clone anyway.
          </span>
        </div>
      </div>
    </>
  );
}

function MicBlocked({ onRetry, onUpload }: { onRetry: () => void; onUpload: () => void }) {
  return (
    <div className="rounded-xl border border-[#F3C9BD] bg-[#FDF3F0] p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-white text-[#EB502D]">
          <MicOff size={18} />
        </span>
        <div>
          <div className="text-[15px] font-semibold text-[#250B03]">Microphone access is blocked</div>
          <div className="text-[13px] text-[#6F6C6C]">Allow BuzzVideo to use your microphone, then try again.</div>
        </div>
      </div>
      <ol className="mt-4 space-y-2.5 text-[13px] text-[#250B03]">
        <li className="flex items-center gap-2.5">
          <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-semibold">1</span>
          Click the <span className="inline-flex h-6 items-center gap-1 rounded border border-[#E8E8E8] bg-white px-1.5 text-[12px]"><Lock size={11} />lock</span> icon in the address bar
        </li>
        <li className="flex items-center gap-2.5">
          <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-semibold">2</span>
          Set <span className="font-semibold">Microphone</span> to <span className="font-semibold">Allow</span>
        </li>
        <li className="flex items-center gap-2.5">
          <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-semibold">3</span>
          Come back and click Try again
        </li>
      </ol>
      <div className="mt-5 flex gap-2">
        <Btn kind="dark" size="md" icon={<RotateCcw size={14} />} onClick={onRetry}>
          Try again
        </Btn>
        <Btn size="md" icon={<Upload size={14} />} onClick={onUpload}>
          Upload a file instead
        </Btn>
      </div>
    </div>
  );
}

/* ---------- Canvas 音频节点录音 ---------- */

function CanvasRecord() {
  const [use, setUse] = useState<"voiceover" | "reference">("reference");
  return (
    <CanvasShell title="LUMEA Serum · Founder Story">
      <CanvasNode x={120} y={130} w={230} title="Video 1" icon={<Film size={13} />} meta="9:16 · 10s">
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" className="max-h-[220px] w-full" />
      </CanvasNode>
      <Curve from={[350, 240]} to={[470, 210]} hl />
      <CanvasNode x={470} y={130} w={380} title="Voice 1" icon={<AudioLines size={13} />} meta="Seed Audio 1.0" selected>
        <div className="flex gap-1 border-b border-[#E8E8E8] p-1.5">
          {[
            { k: "u", icon: <Upload size={13} />, l: "Upload audio" },
            { k: "s", icon: <AudioLines size={13} />, l: "Select voice" },
            { k: "r", icon: <Mic size={13} />, l: "Record audio" },
          ].map((t) => (
            <span key={t.k} className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md text-[12px] font-medium ${t.k === "r" ? "bg-[#FFF1E8] text-[#C2410C]" : "text-[#6F6C6C] hover:bg-[#F5F5F5]"}`}>
              {t.icon}
              {t.l}
            </span>
          ))}
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#F5F5F5] text-[#250B03]">
              <Play size={12} className="ml-px" />
            </span>
            <Wave n={40} h={26} seed={7} color="#D9D9D9" className="flex-1" />
            <span className="text-[11px] text-[#6F6C6C] tabular-nums">0:07</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6F6C6C]">
            <span className="font-medium text-[#250B03]">Recording 1</span>· MacBook Pro Microphone
            <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#250B03]">
              <RotateCcw size={11} />
              Re-record
            </span>
          </div>
        </div>
      </CanvasNode>

      <div className={`absolute z-20 w-[380px] rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_FLOAT}`} style={{ left: 470, top: 300 }}>
        <div className="mb-2 text-[12px] font-semibold text-[#6F6C6C]">Use this recording as</div>
        {[
          { k: "voiceover" as const, t: "Voiceover", d: "Play it as the voice track for Video 1." },
          { k: "reference" as const, t: "Voice reference", d: "Seed Audio reads your script in this voice." },
        ].map((o) => (
          <button
            key={o.k}
            type="button"
            onClick={() => setUse(o.k)}
            className={`mb-1.5 flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left ${use === o.k ? "border-[#FF5E1A] bg-[#FFF6F0]" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}
          >
            <span className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ${use === o.k ? "border-[#FF5E1A] bg-[#FF5E1A]" : "border-[#BDBDBD]"}`}>{use === o.k ? <span className="size-1.5 rounded-full bg-white" /> : null}</span>
            <span>
              <span className="block text-[13px] font-semibold text-[#250B03]">{o.t}</span>
              <span className="block text-[12px] text-[#6F6C6C]">{o.d}</span>
            </span>
          </button>
        ))}
        {use === "reference" ? (
          <div className="mt-1 rounded-lg bg-[#F7F7F7] px-3 py-2 text-[12px] leading-5 text-[#250B03]">
            你好，我係 LUMEA 嘅創辦人 Leo。呢支精華係我哋用咗兩年先做出嚟㗎。
          </div>
        ) : null}
        <div className="mt-2.5 flex items-center gap-2">
          <span className="text-[11px] text-[#9E9E9E]">Clone it for reuse in </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#250B03]">
            <Wand2 size={11} />
            My Voice
          </span>
          <Btn kind="primary" size="sm" className="ml-auto">
            {use === "voiceover" ? "Use as voiceover" : "Generate · 5 credits"}
          </Btn>
        </div>
      </div>
    </CanvasShell>
  );
}

/* ---------- Screen ---------- */

export default function Screen({ state, setState }: ScreenProps) {
  const [mode, setMode] = useState<"upload" | "record">("record");
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setMode("record");
    setPlaying(false);
  }, [state]);

  if (state === "canvas-record") return <CanvasRecord />;

  let body: ReactNode;
  let footer: ReactNode = null;
  if (mode === "upload") {
    body = (
      <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] text-center">
        <Upload size={22} className="text-[#6F6C6C]" />
        <div className="mt-2 text-[14px] font-semibold text-[#250B03]">Drop an audio file or click to upload</div>
        <div className="mt-1 text-[12px] text-[#9E9E9E]">MP3, WAV or M4A · 10s – 5 min · up to 20 MB</div>
      </div>
    );
  } else if (state === "recording") {
    body = <Recording onStop={() => setState("review")} />;
  } else if (state === "review") {
    body = <Review playing={playing} onPlay={() => setPlaying((p) => !p)} onRe={() => setState("clone-record")} />;
    footer = (
      <>
        <span className="text-[12px] text-[#9E9E9E]">Cloning is free · ready in about 30s</span>
        <Btn size="md" className="ml-auto" icon={<RotateCcw size={14} />} onClick={() => setState("clone-record")}>
          Re-record
        </Btn>
        <Btn kind="primary" size="md" icon={<Check size={14} />}>
          Clone anyway
        </Btn>
      </>
    );
  } else if (state === "mic-blocked") {
    body = <MicBlocked onRetry={() => setState("clone-record")} onUpload={() => setMode("upload")} />;
  } else {
    body = <RecordIdle onStart={() => setState("recording")} />;
  }

  return (
    <CanvasBase>
      <CloneModal mode={mode} onMode={setMode} footer={footer}>
        {body}
      </CloneModal>
    </CanvasBase>
  );
}
