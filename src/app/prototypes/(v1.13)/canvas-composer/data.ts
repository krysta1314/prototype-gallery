/* 画布输入框用的模型清单。
   来源:UAT 的 BuzzVideo MCP list_models(2026-12-15),视频 20、图片 18、音频 13,共 51 个,全部是当前启用的。
   模式、比例、清晰度、时长、参考上限照接口返回;logo 和基准积分取自 v1.12.2 模型卡(feedback-fixes/_model-guide)。
   模式、素材会改变的限制(首尾帧后比例跟随画面、延长时清晰度变少等)照 get_model 写在 eff() 里;其余设置在 settings.ts。 */

import type { Shot } from "../../(v1.12)/video-gen-modes/app/state";
import { companyOf, GUIDE, type GuideModel } from "../../(v1.12.2)/feedback-fixes/screens/_model-guide";

export type Kind = "video" | "image" | "audio";
export type Mode = "omni" | "frames" | "keyframes" | "edit" | "extend";
export type AudioType = "voice" | "music" | "sfx";

export const MODE: Record<Mode, { label: string; hint: string }> = {
  omni: { label: "Omni Reference", hint: "Combine images, videos and audio" },
  frames: { label: "First & Last Frame", hint: "Set the first frame, the last frame, or both" },
  keyframes: { label: "Keyframes", hint: "Pin frames along the way between start and end" },
  edit: { label: "Edit Video", hint: "Change what's in an existing video" },
  extend: { label: "Extend Video", hint: "Keep a video going from where it ends" },
};

export type Model = {
  id: string;
  kind: Kind;
  name: string;
  desc: string;
  company: string;
  logo: string;
  isDefault?: boolean;
  /** 参考上限:图 / 视频 / 音频 */
  refs: [number, number, number];
  ratios: string[];
  res: string[];
  defaultRes?: string;
  /** 这一行在界面上叫 Resolution 还是 Quality(GPT 系列是质量档,Kling 3.0 是 std / pro / 4K) */
  resLabel: "Resolution" | "Quality";
  /** [最短, 最长, 默认];-1 档 = Auto */
  secs?: [number, number, number];
  /** 只有固定几档的模型 */
  steps?: number[];
  autoSecs?: boolean;
  /** 接口的 soundCanBeTurnedOff */
  soundOff?: boolean;
  modes: Mode[];
  /** 音频类型 */
  audio?: AudioType;
  /** 音频自己的模式(Mureka:Song / Instrumental) */
  variants?: string[];
  /** 基准积分:视频 = 5 秒 720p(或 768p);图片 = 最低一档;没有数据为 undefined */
  base?: number;
  guide?: GuideModel;
};

const guide = new Map(GUIDE.map((g) => [g.name, g]));
const LOGO = "/prototypes/site/logos";

const A7 = ["Auto", "16:9", "9:16", "1:1", "4:3", "3:4", "21:9"];
const S6 = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];
const K3 = ["16:9", "9:16", "1:1"];
const FX = ["Auto", "21:9", "2:1", "16:9", "4:3", "1:1", "3:4", "9:16"];
const GPT = ["1:1", "16:9", "9:16", "3:4", "4:3", "4:5"];
const NB14 = ["1:1", "16:9", "9:16", "1:4", "1:8", "21:9", "2:3", "3:2", "3:4", "4:1", "4:3", "4:5", "5:4", "8:1"];
const NB10 = ["1:1", "9:16", "16:9", "3:4", "4:3", "3:2", "2:3", "5:4", "4:5", "21:9"];
const SD9 = ["1:1", "4:3", "3:4", "16:9", "9:16", "3:2", "2:3", "21:9", "4:5"];
const Q5 = ["Low", "Medium", "High", "X-High", "Max"];
const OFEX: Mode[] = ["omni", "frames", "edit", "extend"];

type V = Partial<Model> & Pick<Model, "name" | "desc" | "company" | "refs" | "ratios" | "res" | "modes">;
const build = (kind: Kind, m: Partial<Model> & Pick<Model, "name" | "desc" | "company">): Model => {
  const g = guide.get(m.name);
  return {
    id: m.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    kind,
    logo: `${LOGO}/${g?.logo ?? "bytedance-color.svg"}`,
    refs: [0, 0, 0],
    ratios: [],
    res: [],
    resLabel: "Resolution",
    modes: [],
    base: g?.credits?.n,
    guide: g,
    ...m,
    company: g ? companyOf(g) : m.company,
    desc: g?.desc ?? m.desc, // 一句话说明以模型卡为准,只维护一处
  };
};
const v = (m: V) => build("video", m);
const i = (m: Partial<Model> & Pick<Model, "name" | "desc" | "company" | "refs" | "ratios" | "res">) => build("image", m);
const a = (audio: AudioType, m: Partial<Model> & Pick<Model, "name" | "desc" | "company">) => build("audio", { audio, ...m });

export const MODELS: Model[] = [
  /* ── 视频 ── */
  v({ name: "Seedance 2.5", company: "ByteDance", desc: "Flagship quality, up to 30s with native audio", refs: [30, 10, 10], ratios: A7, res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [4, 30, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Seedance 2.5 Flash", company: "ByteDance", desc: "Faster, lower-cost Seedance 2.5 for testing hooks", refs: [10, 5, 5], ratios: A7, res: ["480p", "720p"], defaultRes: "720p", secs: [4, 30, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Seedance 2.0", company: "ByteDance", desc: "Cinematic 4 to 15s video at up to 4K", refs: [9, 3, 3], ratios: A7, res: ["480p", "720p", "1080p", "4K"], defaultRes: "720p", secs: [4, 15, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Seedance 2.0 Fast", company: "ByteDance", desc: "Lower-cost product and scenery clips without faces", refs: [9, 3, 3], ratios: A7, res: ["480p", "720p"], defaultRes: "720p", secs: [4, 15, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Seedance 2.0 Mini", company: "ByteDance", desc: "Affordable clips for social posts and ad tests", refs: [9, 3, 3], ratios: A7, res: ["480p", "720p"], defaultRes: "720p", secs: [4, 15, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Wan 3.0 Prime", company: "Alibaba", isDefault: true, desc: "30s video guided by images, videos and audio clips", refs: [10, 5, 5], ratios: A7, res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [2, 30, 5], autoSecs: true, soundOff: true, modes: ["omni", "frames"] }),
  v({ name: "Wan 3.0", company: "Alibaba", desc: "30s single takes with native audio", refs: [10, 5, 5], ratios: A7, res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [2, 30, 5], autoSecs: true, soundOff: true, modes: ["omni", "frames"] }),
  v({ name: "HappyWan", company: "Alibaba", desc: "45s native video with up to 70 references", refs: [50, 10, 10], ratios: A7, res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [2, 45, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "HappyWan Prime", company: "Alibaba", desc: "Faster HappyWan with the same 45s length", refs: [50, 10, 10], ratios: A7, res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [2, 45, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "Kling 4.0", company: "Kuaishou", desc: "Up to 30s with dialogue, ambience and effects", refs: [10, 5, 3], ratios: ["Auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"], res: ["720p", "1080p", "4K"], defaultRes: "720p", secs: [3, 30, 5], modes: ["omni", "keyframes", "edit"] }),
  v({ name: "Kling 3.0", company: "Kuaishou", desc: "Multi-shot scenes with dialogue at up to 4K", refs: [5, 1, 0], ratios: K3, res: ["720p", "1080p", "4K"], secs: [3, 15, 5], soundOff: true, modes: ["frames"] }),
  v({ name: "Kling 3.0 Omni", company: "Kuaishou", desc: "Keeps products and characters consistent", refs: [7, 0, 0], ratios: K3, res: ["720p", "1080p", "4K"], secs: [3, 15, 5], soundOff: true, modes: ["omni", "frames", "edit"] }),
  v({ name: "MiniMax H3", company: "MiniMax", desc: "Native audio, lip sync and consistent characters", refs: [9, 3, 3], ratios: S6, res: ["480P", "768P", "2K", "4K"], defaultRes: "768P", secs: [5, 15, 5], modes: ["omni", "frames"] }),
  v({ name: "MiniMax H3 Max", company: "MiniMax", desc: "Fast drafts, transitions and product videos", refs: [9, 3, 3], ratios: A7, res: ["480P", "768P", "1080P", "2K"], defaultRes: "768P", secs: [1, 15, 5], modes: ["omni", "keyframes", "extend"] }),
  v({ name: "MiniMax H3 Max Turbo", company: "MiniMax", desc: "Quick ad variations up to 2K", refs: [9, 3, 3], ratios: A7, res: ["480P", "768P", "1080P", "2K"], defaultRes: "768P", secs: [1, 15, 5], modes: ["omni", "frames", "extend"] }),
  v({ name: "Gemini Omni 1.2 Flash", company: "Google", desc: "Fast video with clear on-screen text", refs: [6, 3, 0], ratios: ["16:9", "9:16"], res: ["360p", "720p", "1080p", "4K"], defaultRes: "720p", secs: [3, 15, 5], modes: OFEX }),
  v({ name: "Gemini Omni Flash", company: "Google", desc: "Fast 4 to 10s clips for social and ad drafts", refs: [5, 0, 0], ratios: ["16:9", "9:16"], res: ["720p"], defaultRes: "720p", secs: [4, 10, 4], steps: [4, 6, 8, 10], modes: ["omni", "frames"] }),
  v({ name: "Grok Imagine Video 1.5", company: "xAI", desc: "References or timed keyframes at up to 1080p", refs: [7, 0, 0], ratios: ["21:9", "5:2", "16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16"], res: ["480p", "720p", "1080p"], defaultRes: "720p", secs: [1, 15, 5], soundOff: true, modes: ["omni", "keyframes"] }),
  v({ name: "FLUX 3 Video", company: "Black Forest Labs", desc: "5 to 20s video with editing and extension", refs: [1, 0, 0], ratios: FX, res: ["720p", "1080p", "1440p", "2160p"], defaultRes: "720p", secs: [5, 20, 5], autoSecs: true, soundOff: true, modes: OFEX }),
  v({ name: "FLUX 3 Max Video", company: "Black Forest Labs", desc: "Control how product videos start, move and end", refs: [2, 0, 0], ratios: FX, res: ["720p", "1080p", "2K", "4K"], defaultRes: "720p", secs: [5, 20, 5], soundOff: true, modes: ["frames"] }),

  /* ── 图片 ── */
  i({ name: "Nano Banana 3", company: "Google", desc: "Up to 8K, transparent backgrounds, layers", refs: [14, 0, 0], ratios: NB14, res: ["1K", "2K", "4K", "8K"] }),
  i({ name: "Nano Banana 2.1", company: "Google", desc: "Fast all-rounder with sharp text", refs: [14, 0, 0], ratios: NB14, res: ["1K", "2K", "4K"] }),
  i({ name: "Nano Banana 2", company: "Google", desc: "Pro-level text rendering at Flash speed", refs: [14, 0, 0], ratios: NB14, res: ["1K", "2K", "4K"] }),
  i({ name: "Nano Banana 2 Lite", company: "Google", desc: "Fastest, lowest-cost images for quick concepts", refs: [14, 0, 0], ratios: NB14, res: [] }),
  i({ name: "Nano Banana Pro", company: "Google", desc: "Highest fidelity for hero visuals and posters", refs: [14, 0, 0], ratios: NB10, res: ["1K", "2K", "4K"] }),
  i({ name: "Nano Banana", company: "Google", desc: "Quick, low-cost edits and simple compositing", refs: [3, 0, 0], ratios: NB10, res: [] }),
  i({ name: "GPT-image-2", company: "OpenAI", isDefault: true, desc: "Accurate in-image text for banners and promos", refs: [16, 0, 0], ratios: GPT, res: ["Low", "Medium", "High"], resLabel: "Quality" }),
  i({ name: "GPT-Image-2.6 Sunburst", company: "OpenAI", desc: "Finest detail for key visuals and packaging", refs: [16, 0, 0], ratios: GPT, res: Q5, resLabel: "Quality" }),
  i({ name: "GPT-Image-2.6 Flare", company: "OpenAI", desc: "Fast everyday images and complex layouts", refs: [16, 0, 0], ratios: GPT, res: Q5, resLabel: "Quality" }),
  i({ name: "GPT Image 2.5 Sunburst", company: "OpenAI", desc: "Fine print, product labels and portraits", refs: [16, 0, 0], ratios: GPT, res: Q5, resLabel: "Quality" }),
  i({ name: "GPT Image 2.5 Flare", company: "OpenAI", desc: "Fast photoreal product and lifestyle shots", refs: [16, 0, 0], ratios: GPT, res: Q5, resLabel: "Quality" }),
  i({ name: "Seedream 5.5", company: "ByteDance", desc: "Transparent product cutouts and listings", refs: [10, 0, 0], ratios: SD9, res: ["1K", "1.5K", "2K"] }),
  i({ name: "Seedream 5.0 Pro", company: "ByteDance", desc: "Premium detail for catalogs and lookbooks", refs: [10, 0, 0], ratios: SD9, res: ["1K", "1.5K", "2K"] }),
  i({ name: "Seedream 5.0 lite", company: "ByteDance", desc: "Budget images for high-volume social content", refs: [14, 0, 0], ratios: ["16:9", "1:1", "21:9", "2:3", "3:2", "3:4", "4:3", "9:16"], res: ["2K", "3K", "4K"] }),
  i({ name: "FLUX 3 Image", company: "Black Forest Labs", desc: "Up to 4K product shots and campaign visuals", refs: [10, 0, 0], ratios: ["Auto", "21:9", "2:1", "16:9", "3:2", "7:5", "4:3", "5:4", "1:1", "4:5", "3:4", "5:7", "2:3", "9:16", "1:2"], res: ["768px", "1K", "2K", "4K"] }),
  i({ name: "Grok Imagine 2.0", company: "xAI", desc: "Precise local edits and background removal", refs: [5, 0, 0], ratios: ["Auto", "5:2", "21:9", "20:9", "19.5:9", "2:1", "16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16", "1:2", "9:19.5", "9:20"], res: ["1K", "2K"] }),
  i({ name: "Qwen Image 3.0", company: "Alibaba", desc: "Follows long, detailed prompts", refs: [3, 0, 0], ratios: ["Auto", "21:9", "16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16"], res: ["1K", "2K"], defaultRes: "2K" }),
  i({ name: "Muse Image", company: "Meta", desc: "Low-cost images for bulk social posts", refs: [10, 0, 0], ratios: ["21:9", "16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16", "9:21"], res: [] }),

  /* ── 音频 ── */
  a("voice", { name: "MiniMax Speech 2.8 HD", company: "MiniMax", isDefault: true, desc: "Expressive voiceover in 40+ languages", refs: [0, 0, 1] }),
  a("voice", { name: "MiniMax Speech 2.6 HD", company: "MiniMax", desc: "Precise pauses and pronunciation, with Cantonese" }),
  a("voice", { name: "ElevenLabs v4", company: "ElevenLabs", desc: "Natural, expressive voiceover in many languages" }),
  a("voice", { name: "ElevenLabs v4 Turbo", company: "ElevenLabs", desc: "Lower-cost v4 for high-volume voiceovers" }),
  a("voice", { name: "ElevenLabs v3", company: "ElevenLabs", desc: "70+ languages with word-level timestamps" }),
  a("voice", { name: "Gemini 3.8 Flash TTS", company: "Google", desc: "Low-cost multilingual text to speech" }),
  a("voice", { name: "Seed Audio 1.0", company: "ByteDance", desc: "Voice, music and effects in one track", refs: [1, 0, 3] }),
  a("voice", { name: "Kling TTS", company: "Kuaishou", desc: "Simple text to speech" }),
  a("music", { name: "Lyria 3.5", company: "Google", isDefault: true, base: 24, desc: "Full songs with vocals, about 2 minutes", refs: [10, 0, 0] }),
  a("music", { name: "ElevenLabs Music v2.5", company: "ElevenLabs", desc: "Songs and scores from 3s to 10 minutes", secs: [3, 600, 30] }),
  a("music", { name: "MiniMax Music 3", company: "MiniMax", desc: "Background music matched to mood and length", secs: [1, 300, 30] }),
  a("music", { name: "Mureka V9.5", company: "Mureka", desc: "Songs from your lyrics or a description", variants: ["Song", "Instrumental"], secs: [120, 300, 120], autoSecs: true }),
  a("sfx", { name: "ElevenLabs Sound Effects v3", company: "ElevenLabs", isDefault: true, desc: "Effects from 0.5 to 30s, with seamless looping", secs: [0.5, 30, 5], autoSecs: true }),
];

export const byId = (id: string) => MODELS.find((m) => m.id === id)!;
export const modelsOf = (kind: Kind, audio?: AudioType) => MODELS.filter((m) => m.kind === kind && (!audio || m.audio === audio));
export const defaultModel = (kind: Kind, audio?: AudioType) => modelsOf(kind, audio).find((m) => m.isDefault)!;

/* ── 素材 ── */
export type AssetKind = "image" | "video" | "audio";
export type Asset = { id: string; kind: AssetKind; name: string; url: string; secs?: number; nodeId?: string };

/* ── 输入框状态 ── */
export type Draft = {
  model: string;
  mode: Mode;
  audioType: AudioType;
  ratio: string;
  res: string;
  /** -1 = Auto */
  secs: number;
  sound: boolean;
  variant: string;
  voice: string;
  prompt: string;
  refs: Asset[];
  first?: Asset;
  last?: Asset;
  middle: Asset[];
  source?: Asset;
  /** 网页或文档,二选一(只有 Wan 3.0 系列收) */
  web?: { kind: "url" | "doc"; value: string };
  /** 其余设置(settings.ts),只存改过的 */
  extra: Record<string, string | number | boolean>;
  /** Kling 的自定义分镜 */
  shots: Shot[];
  /** 会唱歌词的音乐模型 */
  lyrics: string;
};

/** 当前模式和素材下真正能选的范围:ratios / res 为空、secs 为 undefined = 这一项不让选 */
export function eff(d: Draft): Model {
  const m = byId(d.model);
  const n = m.name;
  const p: Partial<Model> = {};
  if (m.kind === "video") {
    if (d.mode === "edit") {
      Object.assign(p, { ratios: [], secs: undefined });
      if (n === "FLUX 3 Video") Object.assign(p, { res: [], refs: [0, 0, 0] });
      if (n === "Kling 3.0 Omni") p.refs = [4, 0, 0];
    } else if (d.mode === "extend") {
      if (/^(Seedance 2\.5|HappyWan|Gemini)/.test(n)) p.ratios = [];
      if (n.startsWith("Gemini")) p.secs = [3, 10, 5];
      if (n === "FLUX 3 Video") p.res = ["720p", "1080p"];
    } else if (d.mode !== "omni") {
      const framed = !!(d.first || d.last);
      if (/^(MiniMax|Grok)/.test(n) || n === "Kling 3.0 Omni" || (framed && (/^Seedance 2\.5/.test(n) || n.startsWith("Kling")))) p.ratios = [];
      if (n === "Gemini Omni 1.2 Flash" && d.last) p.secs = [3, 10, 5];
      if (n === "FLUX 3 Video" && d.last) p.res = ["720p", "1080p"];
    }
    if (n.startsWith("MiniMax H3 Max") && d.mode !== "extend") p.res = d.mode === "keyframes" && d.middle.length ? ["480P", "768P"] : ["480P", "768P", "1080P"];
    if (n.startsWith("Grok") && d.mode === "omni" && d.refs.length) p.res = ["480p", "720p"];
    if (n === "FLUX 3 Video") p.autoSecs = d.mode === "extend";
  }
  if (n === "Qwen Image 3.0" && d.ratio === "Auto") p.res = [];
  if (n === "Mureka V9.5" && d.variant !== "Song") p.secs = undefined;
  return { ...m, ...p };
}
/** 改完任何东西都过一遍,保证没有当前不支持的值 */
export const normal = (d: Draft): Draft => fit(eff(d), d);

/** 编辑时没有单独声音开关的模型 */
export const hasSound = (d: Draft) => !(d.mode === "edit" && /^(FLUX 3 Video|Kling)/.test(byId(d.model).name));
/** 自定义分镜生效中:prompt 换成分镜列表,时长 = 各段之和 */
export const shotsOn = (d: Draft) => {
  const n = byId(d.model).name;
  return n.startsWith("Kling") && d.mode !== "edit" && byId(d.model).kind === "video" && d.extra.shots === "custom" && !(n === "Kling 3.0" && d.last);
};
export const lyricsOf = (d: Draft): "required" | "optional" | null => {
  const n = byId(d.model).name;
  return n === "MiniMax Music 3" ? "required" : n === "Mureka V9.5" && d.variant === "Song" ? "optional" : null;
};

/** 各家预置声音(节选),[名字, 性别, 风格];风格归类是示意 */
type V3 = [string, "Female" | "Male", string];
const VOICE_SETS: [RegExp, V3[]][] = [
  [/^MiniMax/, [["Wise Woman", "Female", "Narration"], ["Friendly Person", "Male", "Conversational"], ["Inspirational Girl", "Female", "Advertisement"], ["Deep Voice Man", "Male", "Narration"], ["Calm Woman", "Female", "Educational"], ["Casual Guy", "Male", "Social Media"], ["Lively Girl", "Female", "Social Media"], ["Patient Man", "Male", "Educational"], ["Young Knight", "Male", "Characters"], ["Determined Man", "Male", "Advertisement"], ["Elegant Man", "Male", "Entertainment"], ["Exuberant Girl", "Female", "Entertainment"]]],
  [/^ElevenLabs/, [["Aria", "Female", "Social Media"], ["Roger", "Male", "Conversational"], ["Sarah", "Female", "Narration"], ["Laura", "Female", "Social Media"], ["Charlie", "Male", "Conversational"], ["George", "Male", "Narration"], ["Callum", "Male", "Characters"], ["Charlotte", "Female", "Characters"], ["Alice", "Female", "Educational"], ["Matilda", "Female", "Narration"], ["Brian", "Male", "Advertisement"], ["Daniel", "Male", "Educational"]]],
  [/^Gemini/, [["Kore", "Female", "Advertisement"], ["Puck", "Male", "Social Media"], ["Zephyr", "Female", "Conversational"], ["Charon", "Male", "Educational"], ["Fenrir", "Male", "Entertainment"], ["Leda", "Female", "Social Media"], ["Orus", "Male", "Narration"], ["Aoede", "Female", "Conversational"]]],
  [/^Kling/, [["UK man", "Male", "Narration"], ["Elegant lady", "Female", "Advertisement"], ["Gentle mother", "Female", "Conversational"], ["News anchor", "Male", "Educational"], ["Girl next door", "Female", "Social Media"], ["Sporty teen", "Male", "Social Media"]]],
];
/** 空 = 这个模型没有声音可选(Seed Audio 靠 prompt 和参考音频) */
export const voicesOf = (m: Model): V3[] => (m.audio === "voice" ? (VOICE_SETS.find(([r]) => r.test(m.name))?.[1] ?? []) : []);

const fit = (m: Model, d: Draft): Draft => ({
  ...d,
  model: m.id,
  mode: m.modes.includes(d.mode) ? d.mode : (m.modes[0] ?? d.mode),
  ratio: !m.ratios.length || m.ratios.includes(d.ratio) ? d.ratio : m.ratios.includes("Auto") ? "Auto" : m.ratios[0],
  res: !m.res.length || m.res.includes(d.res) ? d.res : (m.res.find((r) => r.toLowerCase() === d.res.toLowerCase()) ?? m.defaultRes ?? m.res[0]),
  secs: snap(m, d.secs),
  sound: m.soundOff ? d.sound : true,
  voice: !voicesOf(m).length || voicesOf(m).some(([x]) => x === d.voice) ? d.voice : voicesOf(m)[0][0],
  variant: m.variants && !m.variants.includes(d.variant) ? m.variants[0] : d.variant,
});

/** 时长夹到模型支持的范围;固定几档的取最近一档 */
export function snap(m: Model, secs: number): number {
  if (!m.secs) return secs;
  if (secs === -1) return m.autoSecs ? -1 : m.secs[2];
  if (m.steps) return m.steps.reduce((x, y) => (Math.abs(y - secs) < Math.abs(x - secs) ? y : x));
  return Math.min(m.secs[1], Math.max(m.secs[0], m.secs[0] < 1 ? Math.round(secs * 2) / 2 : Math.round(secs)));
}

/** 换模型:保留素材和 prompt,不支持的设置换成新模型的默认值,并返回改了哪几项(底栏对应按钮会亮一下) */
export function switchModel(d: Draft, id: string): { draft: Draft; changed: string[] } {
  const m = byId(id);
  const keep = m.kind !== "video" || m.modes.includes(d.mode);
  const next = normal(fit(m, keep ? d : switchMode(d, m.modes[0])));
  const e = eff(next);
  const changed: string[] = [];
  if (m.kind === "video" && next.mode !== d.mode) changed.push("mode");
  if (e.ratios.length && next.ratio !== d.ratio) changed.push("size");
  else if (e.res.length && next.res.toLowerCase() !== d.res.toLowerCase()) changed.push("size");
  if (e.secs && next.secs !== d.secs) changed.push("secs");
  return { draft: next, changed };
}

export function newDraft(kind: Kind, over: Partial<Draft> & { model?: string } = {}): Draft {
  const m = over.model ? byId(over.model) : defaultModel(kind, kind === "audio" ? (over.audioType ?? "voice") : undefined);
  return normal({
    model: m.id,
    mode: m.modes[0] ?? "omni",
    audioType: m.audio ?? "voice",
    ratio: kind === "video" ? "9:16" : "4:5",
    res: m.defaultRes ?? m.res[0] ?? "",
    secs: m.secs?.[2] ?? 5,
    sound: true,
    variant: m.variants?.[0] ?? "",
    voice: "Wise Woman",
    extra: {},
    shots: [],
    lyrics: "",
    prompt: "",
    refs: [],
    middle: [],
    ...over,
  });
}

/* ── 积分(示意:基准价 × 时长 × 清晰度;正式价格以定价接口为准) ── */
const RES_X: Record<string, number> = { "360p": 0.6, "480p": 0.7, "720p": 1, "768p": 1, "1080p": 1.5, "1440p": 1.8, "2k": 2, "2160p": 3, "4k": 3, standard: 1, pro: 1.35 };
/** 按时长计费的模型(视频、音效):每秒多少积分,跟着当前清晰度走。模型列表和模型卡显示这个(2026-12-15 Monica) */
export function perSecond(d: Draft): number | undefined {
  const m = byId(d.model);
  if (m.base === undefined || !m.secs) return undefined;
  const r = m.kind === "video" ? (m.base / 5) * (RES_X[d.res.toLowerCase()] ?? 1) : m.base / m.secs[2];
  return Math.max(0.1, Math.round(r * 10) / 10);
}
export function credits(d: Draft): number | undefined {
  const m = byId(d.model);
  /* UAT 实测(2026-12-15):186 个字符 6 积分,空白 1 积分 */
  if (m.name === "MiniMax Speech 2.8 HD") return Math.max(1, Math.ceil(d.prompt.length * 0.03));
  if (m.base === undefined) return undefined;
  if (m.kind === "video") {
    if ((d.mode === "edit" || d.mode === "extend") && !d.source) return undefined;
    const s = d.mode === "edit" ? (d.source?.secs ?? 5) : d.secs === -1 ? m.secs![2] : d.secs;
    return Math.max(1, Math.round((m.base / 5) * s * (RES_X[d.res.toLowerCase()] ?? 1)));
  }
  if (m.kind === "image") return Math.max(1, Math.round(m.base * Math.pow(1.6, Math.max(0, m.res.indexOf(d.res)))));
  if (m.audio === "voice") return Math.max(1, Math.round(m.base * Math.max(1, d.prompt.trim().split(/\s+/).length / 20)));
  if (m.secs) return Math.max(1, Math.round((m.base / m.secs[2]) * (d.secs === -1 ? m.secs[2] : d.secs)));
  return Math.round(m.base);
}

/** 当前模式收哪些素材(+ 菜单、从画布选、拖入都按这个判断) */
export function accepts(d: Draft, slot: Slot): AssetKind[] {
  const m = byId(d.model);
  if (slot === "source") return ["video"];
  if (m.kind === "video" && d.mode === "edit") return eff(d).refs[0] ? ["image"] : [];
  if (slot === "first" || slot === "last" || slot === "middle") return ["image"];
  const kinds: AssetKind[] = ["image", "video", "audio"];
  return kinds.filter((_, k) => m.refs[k] > 0);
}
export type Slot = "refs" | "first" | "last" | "middle" | "source";

export const limitOf = (m: Model, k: AssetKind) => m.refs[k === "image" ? 0 : k === "video" ? 1 : 2];

/** 当前生效的素材 + 显示名(Image 1 / Video 1 …),@ 引用和角标共用 */
export function labelled(d: Draft): { asset: Asset; label: string }[] {
  const m = byId(d.model);
  const list: Asset[] =
    m.kind !== "video" || d.mode === "omni" ? d.refs
    : d.mode === "frames" ? ([d.first, d.last].filter(Boolean) as Asset[])
    : d.mode === "keyframes" ? ([d.first, ...d.middle, d.last].filter(Boolean) as Asset[])
    : d.mode === "edit" ? ([d.source, ...d.refs.filter((r) => r.kind === "image")].filter(Boolean) as Asset[])
    : ([d.source].filter(Boolean) as Asset[]);
  const n: Record<AssetKind, number> = { image: 0, video: 0, audio: 0 };
  return list.map((asset) => ({ asset, label: `${asset.kind[0].toUpperCase()}${asset.kind.slice(1)}${++n[asset.kind]}` }));
}

/** 当前模式真正会用到的参考(Edit Video 只用图片参考) */
export const liveRefs = (d: Draft) => (byId(d.model).kind === "video" && d.mode === "edit" ? d.refs.filter((r) => r.kind === "image") : d.refs);

/** 还能往参考里加的种类(没到上限的) */
export const addable = (d: Draft, slot: Slot): AssetKind[] =>
  slot === "refs" ? accepts(d, slot).filter((k) => d.refs.filter((r) => r.kind === k).length < limitOf(eff(d), k)) : accepts(d, slot);

/** 改素材:编号会变,prompt 里的 @Image2 跟着改;被删掉的那个引用从 prompt 里去掉 */
export function changeAssets(d: Draft, patch: Partial<Draft>): Draft {
  const before = labelled(d);
  const next = { ...d, ...patch };
  const after = new Map(labelled(next).map((x) => [x.asset.id, x.label]));
  const map = new Map(before.map((x) => [x.label, after.get(x.asset.id)]));
  next.prompt = next.prompt.replace(/@((?:Image|Video|Audio)\d+)( ?)/g, (all, l: string, sp: string) => (!map.has(l) ? all : map.get(l) ? `@${map.get(l)}${sp}` : ""));
  return next;
}

/** 换模式:素材跟着走。参考里的前两张图填进首尾帧,第一条视频填进源视频 */
export function switchMode(d: Draft, mode: Mode): Draft {
  const imgs = d.refs.filter((r) => r.kind === "image");
  const patch: Partial<Draft> = { mode };
  if ((mode === "frames" || mode === "keyframes") && !d.first && !d.last) Object.assign(patch, { first: imgs[0], last: imgs[1] });
  if ((mode === "edit" || mode === "extend") && !d.source) patch.source = d.refs.find((r) => r.kind === "video");
  return { ...d, ...patch };
}

export const fmtSecs = (s: number) => (s === -1 ? "Auto" : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${s % 60 ? ` ${s % 60}s` : ""}`);

/** 有问题时返回一句提示;没问题返回 null。只报真正违规的,没填完不算错 */
export function problem(d: Draft): string | null {
  const m = eff(d);
  if (shotsOn(d)) {
    const total = d.shots.reduce((t, x) => t + x.secs, 0);
    const [lo, hi] = m.secs!;
    if (m.name !== "Kling 4.0" && d.shots.length > 6) return `${m.name} takes up to 6 shots. Remove ${d.shots.length - 6} to generate.`;
    if (d.shots.some((x) => x.secs < 1)) return "Each shot needs to be at least 1s.";
    if (total < lo || total > hi) return `Your shots add up to ${total}s. ${m.name} makes ${lo}s to ${hi}s.`;
  }
  if (m.name === "Seedream 5.0 Pro" && d.extra.background === "transparent" && d.refs.length !== 1) return `Transparent background on ${m.name} needs exactly one reference image.`;
  if (m.kind === "video" && d.mode !== "omni" && d.mode !== "edit") return null;
  const live = liveRefs(d);
  for (const k of ["image", "video", "audio"] as const) {
    const n = live.filter((r) => r.kind === k).length;
    const max = limitOf(m, k);
    if (n > max) {
      const word = k === "audio" ? "audio file" : k;
      return max === 0 ? `${m.name} doesn't take ${k} references. Remove ${n === 1 ? "it" : "them"} to generate.` : `${m.name} takes up to ${max} ${word}${max === 1 ? "" : "s"}. Remove ${n - max} to generate.`;
    }
  }
  if (m.name.startsWith("Seedance 2.0") && live.length && live.every((r) => r.kind === "audio")) return `${m.name} needs an image or video alongside audio.`;
  return null;
}

/** 网页 / 文档只有 Wan 3.0 和 Wan 3.0 Prime 的 Omni 收 */
export const takesWeb = (d: Draft) => d.mode === "omni" && /^Wan 3\.0/.test(byId(d.model).name);
/** prompt 字数上限,照接口 */
export const maxChars = (d: Draft) => {
  const n = byId(d.model).name;
  if (n.startsWith("MiniMax Speech")) return 10000;
  if (n === "Mureka V9.5") return d.variant === "Song" ? 2000 : 1024;
  return { "Gemini 3.8 Flash TTS": 8000, "Seed Audio 1.0": 3000, "Kling TTS": 500, "ElevenLabs Music v2.5": 4100, "ElevenLabs Sound Effects v3": 450 }[n] ?? 5000;
};

/** 能不能点生成 */
export function ready(d: Draft): boolean {
  const m = byId(d.model);
  if (problem(d)) return false;
  if (shotsOn(d)) return d.shots.every((x) => x.prompt.trim());
  if (m.kind === "video") {
    if (d.mode === "edit" || d.mode === "extend") return !!d.source && (d.mode === "extend" || !!d.prompt.trim());
    if (d.mode === "frames" || d.mode === "keyframes") return !!d.first || !!d.last || !!d.prompt.trim();
  }
  if (m.kind === "audio" && d.prompt.length > maxChars(d)) return false;
  if (lyricsOf(d) === "required" && !d.lyrics.trim()) return false;
  if (lyricsOf(d) === "optional" && d.lyrics.trim()) return true;
  return !!d.prompt.trim() || (m.kind === "video" && (d.refs.length > 0 || (!!d.web && takesWeb(d))));
}
