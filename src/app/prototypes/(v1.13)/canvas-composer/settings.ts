/* 每个模型除了比例 / 清晰度 / 时长 / 声音以外的设置。
   逐个照 UAT 的 get_model 核对(2026-12-15,51 个模型全查):选项、范围、默认值、哪个模式才有,都来自接口。
   front = 重要,单独一颗按钮,直接写当前值(chipText);其余收进最后一颗「格式」按钮(2026-12-15 Monica:重要的信息要前置)。 */

import { byId, type Draft } from "./data";

type Base = { key: string; label: string; hint?: string; front?: boolean };
export type Setting =
  | (Base & { type: "pick"; options: [string, string][]; def: string })
  | (Base & { type: "switch"; def: boolean })
  | (Base & { type: "range"; min: number; max: number; step: number; def: number; unit?: string });

const pick = (key: string, label: string, options: [string, string][], def: string, hint?: string, front = true): Setting => ({ type: "pick", key, label, options, def, hint, front });
const range = (key: string, label: string, min: number, max: number, step: number, def: number, o: Partial<Base> & { unit?: string } = {}): Setting => ({ type: "range", key, label, min, max, step, def, ...o });
const toggle = (key: string, label: string, def: boolean, hint?: string, front = true): Setting => ({ type: "switch", key, label, def, hint, front });
const same = (...x: string[]): [string, string][] => x.map((v) => [v, v]);

const LMH: [string, string][] = [["low", "Low"], ["medium", "Medium"], ["high", "High"]];
const ONOFF: [string, string][] = [["enabled", "On"], ["disabled", "Off"]];
const BG = pick("background", "Background", [["auto", "Auto"], ["transparent", "Transparent"], ["opaque", "Opaque"]], "auto", "Transparent works for stickers and product cut-outs.");
const REASON = "High thinks through the details more but takes longer.";
const ENHANCE = "Let the model add detail to your prompt.";
const LANGS = ["Auto", "English", "Mandarin", "Cantonese", "Spanish", "French", "German", "Portuguese", "Italian", "Japanese", "Korean", "Arabic", "Russian", "Turkish", "Dutch", "Ukrainian", "Vietnamese", "Indonesian", "Thai", "Polish", "Romanian", "Greek", "Czech", "Finnish", "Hindi", "Bulgarian", "Danish", "Hebrew", "Malay", "Slovak", "Swedish", "Croatian", "Hungarian", "Norwegian", "Slovenian", "Catalan", "Norwegian Nynorsk", "Afrikaans"];
const EL_FORMATS = ["MP3 22.05 kHz 32 kbps", "MP3 44.1 kHz 32 kbps", "MP3 44.1 kHz 64 kbps", "MP3 44.1 kHz 96 kbps", "MP3 44.1 kHz 128 kbps", "MP3 44.1 kHz 192 kbps", "PCM 8 kHz", "PCM 16 kHz", "PCM 22.05 kHz", "PCM 24 kHz", "PCM 44.1 kHz", "PCM 48 kHz", "ULAW 8 kHz", "ALAW 8 kHz", "OPUS 48 kHz 32 kbps", "OPUS 48 kHz 64 kbps", "OPUS 48 kHz 96 kbps", "OPUS 48 kHz 128 kbps", "OPUS 48 kHz 192 kbps"];
const SUBS = toggle("subtitles", "Subtitles", false, "Also return word timings you can export as subtitles.");
const PITCH = (front = false) => range("pitch", "Pitch", -12, 12, 1, 0, { front });

export function settingsOf(d: Draft): Setting[] {
  const m = byId(d.model);
  const n = m.name;
  if (m.kind === "image") {
    if (n === "Nano Banana 3") return [BG, pick("thinking", "Thinking", [["minimal", "Minimal"], ["medium", "Medium"], ["high", "High"]], "medium", REASON)];
    if (n.startsWith("GPT-Image-2.6")) return [BG, pick("reasoning", "Reasoning", LMH, "high", REASON)];
    if (n.startsWith("GPT Image 2.5") || n === "Seedream 5.5") return [BG];
    if (n === "Seedream 5.0 Pro") return [pick("background", "Background", [["opaque", "Opaque"], ["transparent", "Transparent"]], "opaque", "Transparent needs exactly one reference image.")];
    if (n === "Grok Imagine 2.0") return [pick("quality", "Quality", [["low", "Standard"], ["medium", "High"]], "medium")];
    return [];
  }
  if (m.kind === "video") {
    if (n.startsWith("Wan 3.0")) return [pick("enhance", "Enhance", ONOFF, d.web?.kind === "doc" ? "enabled" : "disabled", ENHANCE)];
    if (n.startsWith("MiniMax H3")) {
      const max = n !== "MiniMax H3";
      if (d.mode === "extend") return [pick("output", "Output", [["extended", "Full video"], ["continuation", "New part only"]], "extended", "Get the whole video with the new part added, or only the new part."), pick("enhanceExtend", "Enhance", ONOFF, "enabled", ENHANCE)];
      return [pick("enhanceLevel", "Enhance", [["disabled", "Off"], ["balanced", "Balanced"], ["quality", "Quality"]], max ? "balanced" : "disabled", `${ENHANCE} Quality takes longer but follows your idea more closely.`)];
    }
    if (n.startsWith("Kling")) {
      if (d.mode === "edit") return [toggle("keepSound", "Original sound", false, "Keep the audio from the source video.")];
      if (n === "Kling 3.0" && d.last) return [];
      return [pick("shots", "Multi-shot", [["off", "Off"], ...(n === "Kling 4.0" ? [] : ([["auto", "Smart"]] as [string, string][])), ["custom", "Custom"]], "off", n === "Kling 4.0" ? "Custom lets you write each shot and set its length." : "Smart splits the shots for you. Custom lets you write each one.")];
    }
    if (n === "FLUX 3 Max Video") return [pick("reasoning", "Reasoning", [["low", "Low"], ["high", "High"]], "high", REASON)];
    return [];
  }
  if (n.startsWith("MiniMax Speech"))
    return [
      range("speed", "Speed", 0.5, 2, 0.1, 1, { front: true, unit: "×" }),
      pick("emotion", "Emotion", same("Auto", "Happy", "Sad", "Angry", "Fearful", "Disgusted", "Surprised", "Neutral"), "Auto"),
      pick("language", "Language", same(...LANGS), "Auto", "Pick it when the accent comes out wrong."),
      range("volume", "Volume", 0.01, 10, 0.01, 1),
      PITCH(),
      toggle("numbers", "Read numbers in English", false, "Better reading of numbers, dates and units.", false),
      pick("format", "Format", same("MP3", "PCM", "FLAC"), "MP3", undefined, false),
      pick("rate", "Sample rate", same("8 kHz", "16 kHz", "22.05 kHz", "24 kHz", "32 kHz", "44.1 kHz"), "32 kHz", undefined, false),
      pick("bitrate", "Bitrate", same("32 kbps", "64 kbps", "128 kbps", "256 kbps"), "128 kbps", undefined, false),
      pick("channels", "Channels", same("Mono", "Stereo"), "Mono", undefined, false),
    ];
  if (/^ElevenLabs v\d/.test(n))
    return [
      range("stability", "Stability", 0, 1, 0.01, 0.5, { front: true, hint: "Lower sounds more expressive, higher sounds more even." }),
      ...(n === "ElevenLabs v3" ? [] : [range("similarity", "Similarity", 0, 1, 0.01, 0.75, { front: true, hint: "How closely it sticks to the original voice." })]),
      SUBS,
      pick("normalize", "Spell out numbers", same("Auto", "On", "Off"), "Auto", "Numbers, dates and abbreviations.", false),
      pick("elFormat", "Format", same(...EL_FORMATS), "MP3 44.1 kHz 128 kbps", undefined, false),
    ];
  if (n === "Seed Audio 1.0")
    return [
      range("speechRate", "Speed", -50, 100, 1, 0, { front: true, hint: "0 is normal." }),
      PITCH(true),
      SUBS,
      range("loudness", "Volume", -50, 100, 1, 0),
      pick("seedFormat", "Format", same("MP3", "WAV"), "WAV", undefined, false),
      pick("seedRate", "Sample rate", same("Auto", "8 kHz", "16 kHz", "24 kHz", "32 kHz", "40 kHz", "44.1 kHz", "48 kHz"), "Auto", undefined, false),
    ];
  if (n === "Kling TTS") return [range("speed", "Speed", 0.8, 2, 0.1, 1, { front: true, unit: "×" })];
  if (n === "ElevenLabs Music v2.5") return [toggle("instrumental", "Instrumental", false, "Music only, no vocals.")];
  if (n === "MiniMax Music 3") return [range("guidance", "Prompt strength", 0, 20, 0.1, 1.7, { front: true, hint: "Higher follows your description more closely." }), range("steps", "Quality steps", 1, 100, 1, 30, { front: true, hint: "More steps can add detail but take longer." })];
  if (n === "Mureka V9.5" && d.variant === "Song" && d.lyrics.trim()) return [pick("vocals", "Vocals", same("Auto", "Female", "Male"), "Auto")];
  if (m.audio === "sfx") return [range("influence", "Prompt influence", 0, 1, 0.01, 0.3, { front: true, hint: "Higher follows your description more closely." }), toggle("loop", "Loop", false, "Make it loop seamlessly.")];
  return [];
}

/** 当前值:换过模型后旧值不合法就用默认 */
export function valueOf(d: Draft, s: Setting): string | number | boolean {
  const v = d.extra[s.key];
  if (s.type === "pick") return s.options.some(([o]) => o === v) ? v : s.def;
  if (s.type === "switch") return typeof v === "boolean" ? v : s.def;
  return typeof v === "number" && v >= s.min && v <= s.max ? v : s.def;
}
export function valueText(d: Draft, s: Setting): string {
  const v = valueOf(d, s);
  if (s.type === "pick") return s.options.find(([o]) => o === v)![1];
  if (s.type === "switch") return v ? "On" : "Off";
  return `${v}${s.unit ?? ""}`;
}

/** 按钮上的字:照即梦,不写标题,一句话就看得懂当前值(自动背景 → Auto background);标题只在弹层里出现(2026-12-15 Monica) */
export function chipText(d: Draft, s: Setting): string {
  const v = valueOf(d, s);
  const t = valueText(d, s);
  const signed = (x: number) => (x > 0 ? `+${x}` : `${x}`);
  switch (s.key) {
    case "background": return `${t} background`;
    case "thinking": return `${t} thinking`;
    case "reasoning": return `${t} reasoning`;
    case "quality": return `${t} quality`;
    case "enhance":
    case "enhanceExtend": return v === "enabled" ? "Enhance on" : "Enhance off";
    case "enhanceLevel": return v === "disabled" ? "Enhance off" : `${t} enhance`;
    case "shots": return v === "off" ? "Multi-shot off" : `${t} shots`;
    case "speed": return `${t} speed`;
    case "speechRate": return v === 0 ? "Normal speed" : `${signed(v as number)} speed`;
    case "pitch": return v === 0 ? "Normal pitch" : `${signed(v as number)} pitch`;
    case "emotion": return v === "Auto" ? "Auto emotion" : t;
    case "language": return v === "Auto" ? "Auto language" : t;
    case "stability": return `${t} stability`;
    case "similarity": return `${t} similarity`;
    case "guidance": return `${t} prompt strength`;
    case "steps": return `${t} steps`;
    case "influence": return `${t} influence`;
    case "vocals": return `${t} vocals`;
    case "instrumental": return v ? "Instrumental" : "With vocals";
  }
  return s.type === "switch" ? `${s.label} ${v ? "on" : "off"}` : t;
}
/** 选项少:弹层用分段按钮;多:竖排列表 */
export const isSeg = (s: Setting) => s.type === "pick" && s.options.length <= 4;
