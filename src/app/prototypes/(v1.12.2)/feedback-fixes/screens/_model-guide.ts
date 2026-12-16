/* #122 模型选择指引：后台启用的全部生成模型的「模型卡」内容(2026-12-11)。
   画布的模型下拉(screens/s122.tsx)和「全部模型卡片」对照页(/prototypes/model-guide)共用这一份。

   来源:
   - 模型清单、模式、时长 / 分辨率 / 参考素材上限:dev 后台启用的模型(BuzzVideo MCP dev list_models,2026-12-11),
     共 51 个:视频 20、图片 18、配音 8、音乐 4、音效 1。
   - 积分:线上定价接口 webapi.buzzvideo.ai/web/v1/pricing/models(2026-12-11);线上还没有的模型用 dev 的 estimate_credits 报价(src: "dev")。
     视频统一取「5 秒、720p」这一档方便横向比;图片取最低一档;查不到价的不写。
   - 示例素材:只用有生成记录、确认是该模型做出来的成片(素材库 assets.json 的 model 字段,或生成脚本);没有的不放。
   - 文案:2026-12-16 按 Artificial Analysis 榜单和官方文档逐个核过,依据和待确认的点记在 model-guide/research.ts。
   这套字段以后也喂给 Canvas Agent,用来推荐最合适的模型;上新模型时必填。 */

export type GuideKind = "video" | "image" | "audio";
export type GuideUse = { title: string; example: string };
export type GuideSample = { kind: "video" | "image" | "audio"; src: string; /** 配音的粤语试听 */ yue?: string; ratio?: string; /** 视频没有音轨,不放声音开关 */ silent?: boolean };
export type GuideCredits = {
  /** 积分数 */
  n: number;
  /** 这个数对应的规格,接在「credits」后面,比如 "for 5s at 720p" */
  per: string;
  /** From = 最低一档 */
  from?: boolean;
  /** live = 线上定价接口;dev = dev 报价,上线前再核 */
  src: "live" | "dev";
};
export type GuideModel = {
  id: string;
  kind: GuideKind;
  /** 音频细分 */
  sub?: "Voiceover" | "Music" | "Sound effects";
  /** public/prototypes/site/logos/ 下的文件名 */
  logo: string;
  name: string;
  /** 下拉里的一句大白话 */
  desc: string;
  /** What it can do */
  can: string[];
  /** Best for,每条带一个具体例子 */
  best: GuideUse[];
  /** 模式标签(蓝色) */
  modes?: string[];
  /** 特点标签(不含成本,成本档由积分自动算) */
  tags: string[];
  credits?: GuideCredits;
  sample?: GuideSample;
};

const S = "/prototypes/site/models";
const T2V = "Text to Video";
const OMNI = "Omni Reference";
const FLF = "First & Last Frame";
const KEY = "Keyframes";
const EDIT = "Edit Video";
const EXT = "Extend Video";
const live = (n: number, per: string, from = false): GuideCredits => ({ n, per, from, src: "live" });
const dev = (n: number, per: string, from = false): GuideCredits => ({ n, per, from, src: "dev" });
const V5 = "for 5s at 720p";
const IMG = "per image";

/* ───────────── 视频 20 ───────────── */

const VIDEO: GuideModel[] = [
  {
    id: "seedance-2-5",
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.5",
    desc: "For long ads built from lots of product photos, clips and music.",
    can: [
      "One continuous take up to 30s",
      "Use up to 30 images, 10 clips and 10 audio files as references",
      "Native sound made together with the picture",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Ads built from a full product shoot", example: "Feed in every pack shot and model photo, get one 30s ad" },
      { title: "Long single takes", example: "Walk a viewer through your whole store without a cut" },
      { title: "Fixing part of a finished video", example: "Swap the background or extend the ending without re-shooting" },
      { title: "Testing ad variations", example: "Same product, different hooks and scenes" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Up to 30s", "1080p", "With audio", "Many references"],
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/public/2026-08-12/345831915154104320.mp4", ratio: "16:9" },
    credits: live(232, V5),
  },
  {
    id: "seedance-2-5-flash",
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/e069f1e2-36af-4b26-a68b-0452f3fce0e6.mp4", ratio: "4:3", silent: true },
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.5 Flash",
    desc: "Faster and cheaper than Seedance 2.5. Good for drafts and lots of variations.",
    can: [
      "Faster and cheaper than Seedance 2.5, at up to 720p",
      "Clips up to 30s with native sound",
      "Use up to 10 images, 5 clips and 5 audio files as references",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Drafts before the final version", example: "Check the motion and framing, then switch to Seedance 2.5" },
      { title: "High-volume variations", example: "Many versions of one idea for A/B testing" },
      { title: "Testing hooks", example: "Five different first 3 seconds for the same ad" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "Great for drafts", "Up to 30s", "With audio"],
    credits: live(152, V5),
  },
  {
    id: "seedance-2-0",
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.0",
    desc: "Cinematic short clips up to 15s, in up to 4K. For hero shots and brand films.",
    can: [
      "Cinematic 4 to 15s clips at up to 4K",
      "Use up to 9 images, 3 clips and 3 audio files as references",
      "Edit or extend a clip you already have",
      "Sound you can keep or switch off",
    ],
    best: [
      { title: "Hero ads and brand films", example: "A surfer rides into a wave at sunrise" },
      { title: "4K visuals for big screens", example: "Website banners and event screens" },
      { title: "Multi-shot scenes in one clip", example: "Three quick shots of a food truck at dusk" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Cinematic", "4K", "Up to 15s", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/8c2414e6-b676-4b90-b5fb-b9da0badb2f5.mp4", ratio: "16:9" },
    credits: live(145, V5),
  },
  {
    id: "seedance-2-0-fast",
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.0 Fast",
    desc: "Faster, cheaper Seedance 2.0. For product shots, scenery and B-roll.",
    can: [
      "4 to 15s clips at up to 720p, at a lower cost than Seedance 2.0",
      "Use up to 9 images, 3 clips and 3 audio files as references",
      "Sound you can keep or switch off",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Product-only clips", example: "A lipstick turning on a marble counter" },
      { title: "Scenery and travel shots", example: "A drone pass over a coastline for a hotel ad" },
      { title: "B-roll in bulk", example: "Ten background clips for one campaign" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "Up to 15s", "With audio"],
    credits: live(116, V5),
    sample: { kind: "video", src: "/prototypes/model-guide/v-seedance-2-0-fast.mp4", ratio: "16:9" },
  },
  {
    id: "seedance-2-0-mini",
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.0 Mini",
    desc: "The cheapest Seedance. Short clips for social posts and quick tests.",
    can: [
      "4 to 15s clips at up to 720p with native audio",
      "Use up to 9 images, 3 clips and 3 audio files as references",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Social posts", example: "A 6s fashion clip by the sea for Reels" },
      { title: "Testing an idea first", example: "Try the prompt here, then re-run it on a bigger model" },
      { title: "Product teasers", example: "A quick reveal clip before launch day" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Great for drafts", "Up to 15s", "With audio"],
    credits: live(72, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-16/e8cbe746-3684-483f-b4aa-2baf8691d3e8.mp4", ratio: "16:9" },
  },
  {
    id: "kling-4-0",
    kind: "video",
    logo: "kling-color.svg",
    name: "Kling 4.0",
    desc: "Plan an ad shot by shot, up to 30s, with the same person or product in every shot.",
    can: [
      "Up to 30s in one go, planned shot by shot",
      "Pin key moments: start, end and up to 8 frames in between",
      "Keep the same person or product across every shot",
      "Mix product photos and reference clips in one shot",
      "Give characters a cloned voice, up to 3 per video",
      "Edit a finished clip with a prompt",
    ],
    best: [
      { title: "Product commercials", example: "Lifestyle scenes cut with close-ups of your product" },
      { title: "Story ads with a recurring host", example: "The same creator, with the same voice, from the first shot to the last" },
      { title: "Ads where timing matters", example: "The logo lands exactly at 0:08, the product turns at 0:15" },
      { title: "Changing a finished clip", example: "Swap the product or the scene, keep the rest" },
    ],
    modes: [T2V, OMNI, KEY, EDIT],
    tags: ["Up to 30s", "Multi-shot", "Consistent characters", "Voice cloning", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/31c8ea64-7302-41e1-9304-da9447dcf623.mp4", ratio: "16:9" },
    credits: live(157, V5),
  },
  {
    id: "kling-3-0",
    kind: "video",
    logo: "kling-color.svg",
    name: "Kling 3.0",
    desc: "Bring a product or character photo to life in short multi-shot clips with sound.",
    can: [
      "Bring a still photo to life from the first frame",
      "Several shots in one clip of up to 15s",
      "Native sound you can switch off",
      "Output up to 4K",
    ],
    best: [
      { title: "E-commerce product clips", example: "Turn a white-background pack shot into a lively product video" },
      { title: "Short UGC-style ads under 15s", example: "A creator picks up the product and reacts" },
      { title: "4K hero shots", example: "Website banners and big-screen visuals" },
    ],
    modes: [T2V, FLF],
    tags: ["4K", "With audio", "Multi-shot", "Up to 15s"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/87dd9cf0-a938-4f6e-93aa-378042f06b3d.mp4", ratio: "16:9" },
    credits: live(100, V5),
  },
  {
    id: "kling-3-0-omni",
    kind: "video",
    logo: "kling-color.svg",
    name: "Kling 3.0 Omni",
    desc: "Give it reference photos and it keeps your product and people looking the same. Edits clips too.",
    can: [
      "Use up to 7 reference images",
      "Keep products and characters consistent across clips",
      "Edit a finished clip with a prompt",
      "3 to 15s at up to 4K",
    ],
    best: [
      { title: "Ads where the product must look exact", example: "The same bottle, tube and labels in every clip of a campaign" },
      { title: "Editing a finished clip", example: "Change the outfit color, keep the motion" },
      { title: "A recurring brand character", example: "One mascot across ten short clips" },
    ],
    modes: [T2V, OMNI, FLF, EDIT],
    tags: ["4K", "Consistent characters", "Up to 15s"],
    credits: dev(84, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-16/699a3a48-87e1-4f2a-aa2b-79e8eaf10bde.mp4", ratio: "16:9" },
  },
  {
    id: "happywan",
    kind: "video",
    logo: "wan.svg",
    name: "HappyWan",
    desc: "Our longest clips: up to 45s in one go, with several people in the scene. Change one part without redoing it.",
    can: [
      "Up to 45s of video in a single generation",
      "Use up to 50 images, 10 clips and 10 audio files as references",
      "Change one moment or one area of a clip and leave the rest",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Short dramas", example: "A 45s episode scene with three characters talking" },
      { title: "Scenes with many people", example: "A ballroom full of guests turns to face one person" },
      { title: "Long product ads", example: "One ad that covers the problem, the product and the result" },
      { title: "Revising a finished ad", example: "Turn the summer version into a holiday sale version" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Up to 45s", "Many references", "Multi-character", "With audio"],
    sample: { kind: "video", src: "/prototypes/model-guide/happywan-promo.mp4", ratio: "16:9" },
    credits: live(100, V5),
  },
  {
    id: "happywan-prime",
    kind: "video",
    logo: "wan.svg",
    name: "HappyWan Prime",
    desc: "The faster HappyWan, for quick rounds of changes. Costs more per second.",
    can: [
      "Faster than HappyWan, with the same 45s length",
      "Use up to 50 images, 10 clips and 10 audio files as references",
      "Change one moment or one area of a clip and leave the rest",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Quick rounds of changes", example: "The same walk in three outfits before the client call" },
      { title: "High-volume ads", example: "The same 30s ad for ten different products" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "Up to 45s", "Many references", "With audio"],
    credits: live(140, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-16/8079f177-d51b-461e-a390-dc938e952b1c.mp4", ratio: "16:9" },
  },
  {
    id: "wan-3-0",
    kind: "video",
    logo: "wan.svg",
    name: "Wan 3.0",
    desc: "One long take up to 30s with sound. Can turn a web page into a video.",
    can: [
      "A single take up to 30s with native audio, at up to 1080p",
      "Use up to 10 images, 5 clips and 5 audio files as references",
      "Paste a web page or add a document, and it builds the video from that",
      "Set the first frame, the last frame, or both",
    ],
    best: [
      { title: "Product page to ad", example: "Paste your product link, get a 30s ad" },
      { title: "Product demo videos", example: "One take that walks through how the product is used" },
      { title: "Explainers", example: "A 30s answer to one customer question" },
      { title: "UGC-style ads", example: "A creator talks about the product in one unbroken shot" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Up to 30s", "From a web page", "With audio", "1080p"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/09e06a84-46c9-4f98-9e2a-9bc6f38214ed.mp4", ratio: "16:9" },
    credits: live(100, V5),
  },
  {
    id: "wan-3-0-prime",
    kind: "video",
    logo: "wan.svg",
    name: "Wan 3.0 Prime",
    desc: "The faster Wan 3.0. Turns a web page into a video. Costs more per second.",
    can: [
      "Faster to generate than Wan 3.0",
      "Clips up to 30s with native audio",
      "Use up to 10 images, 5 clips and 5 audio files as references",
      "Paste a web page or add a document, and it builds the video from that",
      "Set the first frame, the last frame, or both",
    ],
    best: [
      { title: "Web page to video", example: "Paste a blog post, get a 30s recap" },
      { title: "Quick drafts", example: "Try the idea fast, then adjust it and run it again" },
      { title: "Short-form ads and product demos", example: "Explain what the product does in under 30s" },
      { title: "Many takes of one scene", example: "Five versions of the same opening shot" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Fast", "Up to 30s", "From a web page", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-07/4cf54a09-2644-4fe6-b5be-0035b9dc7512.mp4", ratio: "16:9" },
    credits: live(140, V5),
  },
  {
    id: "minimax-h3",
    kind: "video",
    logo: "hailuo-color.svg",
    name: "MiniMax H3",
    desc: "People who talk to camera, with lips that match the words and stereo sound.",
    can: [
      "Native stereo sound with lip sync",
      "5 to 15s clips at up to 4K",
      "Copy the motion from a reference clip",
      "Use up to 9 images, 3 clips and 3 audio files as references",
    ],
    best: [
      { title: "Talking-head ads", example: "A spokesperson explains the offer to camera" },
      { title: "Product stories", example: "A founder tells how the product started" },
      { title: "Short dialogue scenes", example: "Two friends talk about a product over coffee" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Lip sync", "Motion reference", "4K", "Up to 15s", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/d052973d-6402-403c-b821-e07eb5f57690.mp4", ratio: "16:9" },
    credits: live(75, "for 5s at 768p"),
  },
  {
    id: "minimax-h3-max",
    kind: "video",
    logo: "hailuo-color.svg",
    name: "MiniMax H3 Max",
    desc: "Set how the clip starts and how it ends. Faster than MiniMax H3 and closer to your prompt.",
    can: [
      "Control the first and last frame, with frames pinned in between",
      "Follows detailed prompts more closely than MiniMax H3",
      "1 to 15s clips with sound",
      "Extend a clip from where it ends",
      "Use up to 9 images, 3 clips and 3 audio files as references",
    ],
    best: [
      { title: "Transitions", example: "A shop front going from day to a rainy night" },
      { title: "Before and after", example: "An empty room turning into the finished interior" },
      { title: "Detailed scenes", example: "A long prompt where every action has to happen" },
    ],
    modes: [T2V, OMNI, KEY, EXT],
    tags: ["Fast", "Start & end control", "Up to 15s", "With audio"],
    credits: live(80, "for 5s at 768p"),
    sample: { kind: "video", src: `${S}/minimax-h3-max/lp-day-night.mp4`, ratio: "16:9" },
  },
  {
    id: "minimax-h3-max-turbo",
    kind: "video",
    logo: "hailuo-color.svg",
    name: "MiniMax H3 Max Turbo",
    desc: "Our lowest-cost video model. Try lots of ideas before picking one.",
    can: [
      "Faster than MiniMax H3 Max",
      "1 to 15s clips",
      "Start from text, references or a first and last frame",
      "Extend a clip from where it ends",
    ],
    best: [
      { title: "Quick ad variations", example: "A dog in sunglasses as the hook, in ten versions" },
      { title: "Testing a prompt", example: "See if the idea works before using a premium model" },
    ],
    modes: [T2V, OMNI, FLF, EXT],
    tags: ["Fast", "Great for drafts", "Up to 15s"],
    credits: dev(40, "for 5s at 768p"),
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-16/43c53b42-927e-4285-a916-991643b3fd32.mp4", ratio: "16:9" },
  },
  {
    id: "gemini-omni-flash",
    kind: "video",
    logo: "gemini-color.svg",
    name: "Gemini Omni Flash",
    desc: "Short clips with sound, and on-screen text you can actually read.",
    can: [
      "4, 6, 8 or 10s clips at 720p",
      "On-screen text reads clearly when you put the exact words in the prompt",
      "Native audio",
      "Use up to 5 reference images",
    ],
    best: [
      { title: "Social clips with a caption in the frame", example: "A sale banner that reads correctly on screen" },
      { title: "Surreal product moments", example: "A glass of iced coffee turns into a wave, then into paper birds" },
      { title: "Ad drafts", example: "A quick first pass of the storyboard" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Readable text", "Up to 10s", "With audio"],
    credits: live(122, "for 6s at 720p"),
    sample: { kind: "video", src: `${S}/gemini-omni-flash/lp-morph.mp4`, ratio: "16:9" },
  },
  {
    id: "gemini-omni-1-2-flash",
    kind: "video",
    logo: "gemini-color.svg",
    name: "Gemini Omni 1.2 Flash",
    desc: "Scenes with signs, headlines or labels that people need to read.",
    can: [
      "3 to 15s clips with native audio",
      "On-screen text reads clearly when you put the exact words in the prompt",
      "Use up to 6 images and 3 short clips as references",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Scenes with signs and headlines", example: "A bakery flips its sign to OPEN under a Grand Opening window" },
      { title: "Explainers with labels", example: "A coffee roasting guide with each step named on screen" },
      { title: "Quick edits", example: "Change the caption or extend the ending" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Readable text", "Up to 15s", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/a6f1247b-2780-4ec6-8942-c440c718f914.mp4", ratio: "16:9" },
    credits: dev(74, V5),
  },
  {
    id: "grok-imagine-video-1-5",
    kind: "video",
    logo: "grok.svg",
    name: "Grok Imagine Video 1.5",
    desc: "Cinematic shots where something has to happen at an exact second.",
    can: [
      "1 to 15s clips at up to 1080p",
      "Native sound with lip-synced speech",
      "Use up to 7 reference images, at up to 720p",
      "Pin frames to exact moments between the start and the end",
    ],
    best: [
      { title: "Stylized and cinematic shots", example: "An epic push-in on a knight above a misty valley" },
      { title: "Clips that must hit a moment", example: "The product appears at second 3, the logo at second 6" },
    ],
    modes: [T2V, OMNI, KEY],
    tags: ["Up to 15s", "1080p", "Timed keyframes", "With audio"],
    credits: dev(140, V5),
    sample: { kind: "video", src: `${S}/grok-imagine-video-1-5/lp-knight.mp4`, ratio: "16:9" },
  },
  {
    id: "flux-3-video",
    kind: "video",
    logo: "flux.svg",
    name: "FLUX 3 Video",
    desc: "Time-lapse and nature shots up to 20s, and clips you want to make longer.",
    can: [
      "5 to 20s clips, with sound you can switch off",
      "Sharpen the result to up to 4K",
      "Start from text or a first and last frame",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Time-lapse and nature shots", example: "One oak tree moves through all four seasons" },
      { title: "Faceless explainer videos", example: "A whiteboard sketch walks through your idea, no presenter needed" },
      { title: "Extending a clip", example: "Add 5 more seconds to the end of a shot" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Up to 20s", "Up to 4K", "With audio"],
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/23afc7d3-bfab-4aef-92ff-6116563b4ca3.mp4", ratio: "16:9" },
    credits: dev(170, V5),
  },
  {
    id: "flux-3-max-video",
    kind: "video",
    logo: "flux.svg",
    name: "FLUX 3 Max Video",
    desc: "Faster and sharper than FLUX 3. Choose how a product clip starts and ends.",
    can: [
      "5 to 20s clips, with sound you can switch off",
      "Sharpen the result to up to 4K",
      "Start from text, a first frame, or a first and last frame",
      "Follows the prompt closely",
    ],
    best: [
      { title: "Logo and product reveals", example: "Liquid drops flow together into the brand name" },
      { title: "Miniature product scenes", example: "A tiny crew builds a cupcake with a toy crane" },
      { title: "Planned product moves", example: "Start on the box, end on the product in hand" },
    ],
    modes: [T2V, FLF],
    tags: ["Up to 20s", "Up to 4K", "Start & end control", "With audio"],
    credits: dev(170, V5),
    sample: { kind: "video", src: `${S}/flux-3-max-video/ex-lp-cupcake-crew.mp4`, ratio: "16:9" },
  },
];

/* ───────────── 图片 18 ───────────── */

const IMAGE: GuideModel[] = [
  {
    id: "nano-banana-3",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana 3",
    desc: "Our strongest Nano Banana. Clean cutouts, one-object edits and images up to 8K.",
    can: [
      "Images up to 8K (4K and 8K are enlarged from a smaller image)",
      "Transparent backgrounds",
      "Split an image into layers you can edit one by one",
      "Change one object and leave the rest alone",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "Brand and packaging sets", example: "A cup, bag, menu and tote that all share one logo" },
      { title: "Cutouts and stickers", example: "A sticker pack on a transparent background" },
      { title: "Designs you keep editing", example: "Move the product and the headline on separate layers" },
      { title: "Changing one thing", example: "Recolor the can, keep the rest of the photo" },
    ],
    tags: ["Transparent background", "Editable layers", "Photo editing", "Up to 8K"],
    sample: { kind: "video", src: "/prototypes/model-guide/nano-banana-3-promo.mp4", ratio: "16:9" },
    credits: live(7, IMG, true),
  },
  {
    id: "nano-banana-2-1",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana 2.1",
    desc: "The everyday pick. Fast, sharp text, and the same character across images.",
    can: ["Images up to 4K", "Sharp text in the image", "Keep the same character across images", "Use up to 14 reference images"],
    best: [
      { title: "Product shots", example: "Your bottle on a kitchen counter in morning light" },
      { title: "Ad creatives", example: "A web banner with a headline and a call to action" },
      { title: "A series with one model", example: "The same person in five different scenes" },
      { title: "Lifestyle photos", example: "A florist holding sunflowers at a weekend market" },
    ],
    tags: ["Fast", "All-rounder", "4K", "Consistent characters"],
    credits: live(7, IMG, true),
    sample: { kind: "image", src: "/prototypes/model-guide/img-nano-banana-2-1.jpg", ratio: "16:9" },
  },
  {
    id: "nano-banana-2",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana 2",
    desc: "Fast images up to 4K that stay close to your reference photos.",
    can: [
      "Images up to 4K",
      "Keeps products and people steady across reference photos",
      "Readable text for simple layouts",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "Product visuals with a twist", example: "A giant version of your tube standing on the beach" },
      { title: "Mockups", example: "Your design on a billboard or a phone screen" },
      { title: "Simple infographics", example: "Five product benefits with icons and labels" },
    ],
    tags: ["Fast", "Readable text", "4K"],
    credits: live(14, IMG, true),
    sample: { kind: "image", src: `${S}/nano-banana-2/ex-lp-giant-tube.webp`, ratio: "16:9" },
  },
  {
    id: "nano-banana-pro",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana Pro",
    desc: "Takes time to think through long instructions and text-heavy layouts.",
    can: [
      "Follows long, complex instructions",
      "Readable text in text-heavy layouts",
      "Images up to 4K",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "Hero visuals", example: "The main image for a campaign landing page" },
      { title: "Products with small print", example: "A supplement jar where the ingredients list stays readable" },
      { title: "Posters", example: "An event poster with a title, date and venue" },
    ],
    tags: ["Long prompts", "Readable text", "4K"],
    credits: live(27, IMG, true),
    sample: { kind: "image", src: `${S}/nano-banana-pro/lp-shop-night.webp`, ratio: "16:9" },
  },
  {
    id: "nano-banana",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana",
    desc: "Quick, simple edits to a photo you already have.",
    can: [
      "Quick edits and simple compositing",
      "Restore and recolor old photos",
      "Use up to 3 reference images",
    ],
    best: [
      { title: "Product tweaks", example: "Change the background color of a pack shot" },
      { title: "Photo fixes", example: "Restore and colorize an old photo" },
      { title: "Simple social images", example: "Put the product next to a cup of coffee" },
    ],
    tags: ["Fast", "Photo editing"],
    credits: live(8, IMG),
    sample: { kind: "image", src: `${S}/nano-banana/lp-old-after.webp`, ratio: "4:3" },
  },
  {
    id: "nano-banana-2-lite",
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-11/a91709c5-1027-4b1f-884d-db9b10e27ee2.jpg", ratio: "16:9" },
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana 2 Lite",
    desc: "The fastest Nano Banana. For rough concepts and big batches.",
    can: [
      "The fastest Nano Banana",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "Quick concepts", example: "Six rough directions for a campaign before picking one" },
      { title: "Bulk ad variations", example: "Fifty backgrounds for the same product" },
    ],
    tags: ["Fast", "Great for drafts"],
    credits: live(7, IMG),
  },
  {
    id: "gpt-image-2",
    kind: "image",
    logo: "openai.svg",
    name: "GPT-image-2",
    desc: "Words in the image come out right. For banners and promo graphics.",
    can: ["Accurate text in the image, with readable headlines and labels", "Use up to 16 reference images"],
    best: [
      { title: "Banners and promo graphics", example: "A sale banner with the discount and the dates" },
      { title: "Thumbnails", example: "A YouTube thumbnail with a big, clean title" },
      { title: "Ad creatives with copy", example: "A product ad with three benefit lines" },
    ],
    tags: ["Readable text", "Many references"],
    credits: live(3, IMG, true),
    sample: { kind: "image", src: `${S}/gpt-image-2/lp-thumbnail.webp`, ratio: "16:9" },
  },
  {
    id: "gpt-image-2-5-sunburst",
    kind: "image",
    logo: "openai.svg",
    name: "GPT Image 2.5 Sunburst",
    desc: "Fine print and labels stay readable. For packaging shots and final assets.",
    can: [
      "Fine print, product labels and detailed portraits",
      "Transparent backgrounds",
      "Use up to 16 reference images",
      "Five quality levels, from low to max",
    ],
    best: [
      { title: "Packaging shots", example: "A coffee bag where the tasting notes are readable" },
      { title: "Final assets", example: "A poolside sunscreen ad with a crisp headline and logo" },
      { title: "Detailed portraits", example: "A model close-up with natural skin" },
    ],
    tags: ["High detail", "Readable text", "Transparent background", "Many references"],
    credits: live(1, IMG, true),
    sample: { kind: "image", src: "/prototypes/model-guide/img-gpt-image-2-5-sunburst.jpg", ratio: "16:9" },
  },
  {
    id: "gpt-image-2-5-flare",
    kind: "image",
    logo: "openai.svg",
    name: "GPT Image 2.5 Flare",
    desc: "Fast, realistic product and lifestyle photos, in bulk.",
    can: ["Fast photoreal product and lifestyle shots", "Transparent backgrounds", "Use up to 16 reference images", "Five quality levels, from low to max"],
    best: [
      { title: "E-commerce photos", example: "The same shoe on ten different backgrounds" },
      { title: "Ad variations in bulk", example: "A lifestyle shot for each audience" },
      { title: "Product cutouts", example: "A sneaker on a transparent background for your store" },
      { title: "Website heroes", example: "A wide banner for a product page" },
    ],
    tags: ["Fast", "Photoreal", "Transparent background", "Many references"],
    credits: live(1, IMG, true),
    sample: { kind: "image", src: `${S}/gpt-image-2-5-flare/lp-banner.webp`, ratio: "16:9" },
  },
  {
    id: "gpt-image-2-6-sunburst",
    kind: "image",
    logo: "openai.svg",
    name: "GPT-Image-2.6 Sunburst",
    desc: "Our most detailed images. Keep refining the same one over several rounds.",
    can: [
      "Fine detail for key visuals and packaging",
      "Edit the same image over several rounds",
      "Transparent backgrounds",
      "Use up to 16 reference images",
    ],
    best: [
      { title: "Key visuals", example: "The one image the whole campaign is built on" },
      { title: "Packaging close-ups", example: "A macro of a watch with an engraved caseback" },
      { title: "Step-by-step refinement", example: "Change the lighting, then the label, then the background" },
    ],
    tags: ["High detail", "Transparent background", "Many references"],
    credits: dev(10, IMG, true),
    sample: { kind: "image", src: `${S}/gpt-image-2-6-sunburst/ex-lp-popup-book.webp`, ratio: "16:9" },
  },
  {
    id: "gpt-image-2-6-flare",
    kind: "image",
    logo: "openai.svg",
    name: "GPT-Image-2.6 Flare",
    desc: "Fast everyday images, good at busy layouts with many elements.",
    can: ["Fast everyday images and complex layouts", "Transparent backgrounds", "Use up to 16 reference images"],
    best: [
      { title: "Social posts", example: "A carousel cover with a title and three icons" },
      { title: "Sticker and icon sets", example: "Six coffee-shop stickers on a transparent background" },
      { title: "Ads with several elements", example: "Product, price tag, badge and headline in one image" },
    ],
    tags: ["Fast", "Transparent background", "Many references"],
    credits: dev(10, IMG, true),
    sample: { kind: "image", src: `${S}/gpt-image-2-6-flare/lp-stickers.webp`, ratio: "1:1" },
  },
  {
    id: "seedream-5-5",
    kind: "image",
    logo: "bytedance-color.svg",
    name: "Seedream 5.5",
    desc: "Clean product cutouts on a see-through background, ready to drop into a design.",
    can: ["Images up to 2K", "Transparent backgrounds", "Use up to 10 reference images"],
    best: [
      { title: "Product cutouts", example: "Headphones on a transparent background for a banner" },
      { title: "Marketplace listings", example: "A clean main image for an online store" },
      { title: "Stickers and icons", example: "A set of sticker designs on a transparent background" },
    ],
    tags: ["Transparent background", "2K"],
    credits: live(4, IMG, true),
    sample: { kind: "image", src: `${S}/seedream-5-5/ex-lp-dog-walker.webp`, ratio: "16:9" },
  },
  {
    id: "seedream-5-0-pro",
    kind: "image",
    logo: "bytedance-color.svg",
    name: "Seedream 5.0 Pro",
    desc: "Posters, infographics and page layouts with a lot of text, in many languages.",
    can: [
      "Dense layouts with readable text",
      "Text in many languages",
      "Precise edits to part of an image",
      "Use up to 10 reference images",
    ],
    best: [
      { title: "Catalogs and lookbooks", example: "A season lookbook spread with product names and notes" },
      { title: "Infographics", example: "A one-page chart with labeled sections" },
      { title: "Ads in several languages", example: "The same banner in English and Arabic" },
    ],
    tags: ["Readable text", "Multilingual", "2K"],
    credits: live(9, IMG, true),
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-11/c3993a7d-ff04-498e-80db-66571d73f629.jpeg", ratio: "16:9" },
  },
  {
    id: "seedream-5-0-lite",
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-11/02af3a5c-e8ea-4161-a58a-c6bacf5950eb.jpeg", ratio: "16:9" },
    kind: "image",
    logo: "bytedance-color.svg",
    name: "Seedream 5.0 lite",
    desc: "Images up to 4K, for large amounts of social content.",
    can: [
      "Images up to 4K",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "High-volume social content", example: "A month of daily post images in one batch" },
      { title: "Infographics and trend visuals", example: "A quick chart-style graphic for a trending topic" },
    ],
    tags: ["4K", "Great for drafts"],
    credits: live(7, IMG),
  },
  {
    id: "flux-3-image",
    kind: "image",
    logo: "flux.svg",
    name: "FLUX 3 Image",
    desc: "Photo-like images and edits up to 4K, from text and up to 10 references.",
    can: ["Images and edits up to 4K", "Use up to 10 reference images", "15 aspect ratios"],
    best: [
      { title: "Product shots", example: "A sneaker on wet asphalt with city lights behind" },
      { title: "Campaign visuals", example: "A wide landscape image for a travel brand" },
      { title: "Social graphics", example: "A square post image in the brand's style" },
    ],
    tags: ["4K", "Photoreal"],
    credits: dev(9, IMG, true),
    sample: { kind: "image", src: `${S}/flux-3-image/lp-big-sur.webp`, ratio: "16:9" },
  },
  {
    id: "muse-image",
    kind: "image",
    logo: "muse-color.svg",
    name: "Muse Image",
    desc: "A low-cost model that makes and edits images in bulk for social posts.",
    can: [
      "Low-cost image generation and editing",
      "Changes only what you ask for in an edit",
      "Keeps a character or style across a series",
      "Use up to 10 reference images",
    ],
    best: [
      { title: "Bulk social posts", example: "Thirty Instagram posts for a bakery" },
      { title: "Ad variations", example: "The same ad with twenty different headlines" },
    ],
    tags: ["Great for drafts", "Photo editing"],
    credits: dev(2, IMG),
    sample: { kind: "image", src: `${S}/muse-image/ex-lp-web-banner.webp`, ratio: "16:9" },
  },
  {
    id: "qwen-image-3-0",
    kind: "image",
    logo: "qwen-color.svg",
    name: "Qwen Image 3.0",
    desc: "Follows long, detailed prompts closely, with small text that stays sharp.",
    can: [
      "Follows long, detailed prompts",
      "Sharp small text in 12 languages",
      "1K and 2K images and edits",
      "Use up to 3 reference images",
    ],
    best: [
      { title: "Images from a detailed brief", example: "A shop window where every sign is written in the prompt" },
      { title: "Graphics in several languages", example: "A menu in English and Japanese" },
      { title: "Product shots and banners", example: "A banner built exactly to the layout you wrote" },
    ],
    tags: ["Long prompts", "Readable text", "2K"],
    credits: dev(6, IMG),
    sample: { kind: "image", src: "/prototypes/model-guide/img-qwen-image-3-0.jpg", ratio: "16:9" },
  },
  {
    id: "grok-imagine-2-0",
    kind: "image",
    logo: "grok.svg",
    name: "Grok Imagine 2.0",
    desc: "Fix one part of a photo or remove its background, and leave the rest alone.",
    can: ["Precise local edits", "Background removal", "Images up to 2K", "Use up to 5 reference images"],
    best: [
      { title: "Cleaning up product photos", example: "Remove a reflection from the bottle, keep everything else" },
      { title: "Background removal", example: "Cut the product out of a phone photo" },
      { title: "Ad visual touch-ups", example: "Replace the text on a sign in the background" },
      { title: "Cinematic scenes", example: "An astronaut on horseback crossing a salt flat at sunset" },
    ],
    tags: ["Photo editing", "2K"],
    credits: live(8, IMG, true),
    sample: { kind: "image", src: "/prototypes/model-guide/img-grok-imagine-2-0.jpg", ratio: "16:9" },
  },
];

/* ───────────── 音频 13(配音 8、音乐 4、音效 1)───────────── */

const AUDIO: GuideModel[] = [
  {
    id: "seed-audio-1-0",
    kind: "audio",
    sub: "Voiceover",
    logo: "bytedance-color.svg",
    name: "Seed Audio 1.0",
    desc: "Voice, sound effects and ambience in one track. Can copy a voice from a sample.",
    can: [
      "Voiceover with sound effects and ambience in one track",
      "51 ready-made voices",
      "Copy a voice from up to 3 audio samples",
      "Dialogue between several characters",
      "20+ languages, up to 2 minutes",
    ],
    best: [
      { title: "A finished ad soundtrack in one go", example: "A voiceover with a whoosh at the logo and street sounds underneath" },
      { title: "Your own brand voice", example: "Clone the founder's voice for every ad" },
      { title: "Dialogue scenes", example: "Two people chatting in a cafe" },
    ],
    tags: ["English", "Cantonese", "Voice cloning", "20+ languages", "All-in-one"],
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-seed-audio.mp3", yue: "/prototypes/model-guide/yue-seed-audio-1-0.mp3" },
    credits: live(0.5, "per second"),
  },
  {
    id: "elevenlabs-v4",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-elevenlabs-v4.mp3", yue: "/prototypes/model-guide/yue-elevenlabs-v4.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v4",
    desc: "Expressive voices in 90+ languages. Use tags to tell it when to whisper or laugh.",
    can: [
      "Expressive voiceover in 90+ languages",
      "20 ready-made voices",
      "Tags like [whispers] or [laughs] direct the delivery",
      "Timestamps for captions that stay in sync",
    ],
    best: [
      { title: "Ad voiceovers", example: "A warm 20s read for a skincare ad" },
      { title: "Character voices", example: "A grumpy narrator who sighs mid-sentence" },
      { title: "Videos with captions", example: "Each word lights up as it is spoken" },
      { title: "Cantonese voiceovers", example: "An upbeat Cantonese read for a weekend sale" },
    ],
    tags: ["English", "Cantonese", "90+ languages", "Expressive", "Audio tags"],
  },
  {
    id: "elevenlabs-v4-turbo",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-elevenlabs-v4-turbo.mp3", yue: "/prototypes/model-guide/yue-elevenlabs-v4-turbo.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v4 Turbo",
    desc: "The faster ElevenLabs v4, for drafts and lots of voiceovers.",
    can: [
      "Much faster than ElevenLabs v4",
      "20 ready-made voices",
      "Tags like [whispers] or [laughs] direct the delivery",
      "90+ languages",
    ],
    best: [
      { title: "High-volume voiceovers", example: "The same script read for fifty product videos" },
      { title: "Quick drafts", example: "Hear the script before you make the final take" },
      { title: "Cantonese voiceovers", example: "Quick Cantonese drafts for a batch of ads" },
    ],
    tags: ["English", "Cantonese", "90+ languages", "Fast", "Audio tags"],
  },
  {
    id: "elevenlabs-v3",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-elevenlabs-v3.mp3", yue: "/prototypes/model-guide/yue-elevenlabs-v3.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v3",
    desc: "Natural speech in 70+ languages. For ads you need in many markets.",
    can: [
      "Natural, expressive speech in 70+ languages",
      "20 ready-made voices",
      "Dialogue between several speakers",
      "Timestamps for captions that stay in sync",
    ],
    best: [
      { title: "Localized ads", example: "One ad voiced in English, Spanish and French" },
      { title: "Two-person dialogue", example: "A customer and a support agent talking" },
      { title: "Synced captions", example: "Subtitles that match every word" },
      { title: "Cantonese voiceovers", example: "The Cantonese version of an English ad" },
    ],
    tags: ["English", "Cantonese", "70+ languages", "Caption timings"],
  },
  {
    id: "minimax-speech-2-8-hd",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-minimax-2-8.mp3", yue: "/prototypes/model-guide/yue-minimax-speech-2-8-hd.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "minimax-color.svg",
    name: "MiniMax Speech 2.8 HD",
    desc: "Set the mood of the voice: emotion, speed, pitch and volume.",
    can: [
      "Expressive voiceover in 40+ languages",
      "17 ready-made voices",
      "Control over emotion, speed, pitch and volume",
      "Natural laughs, sighs and breaths",
    ],
    best: [
      { title: "Voiceovers with a set mood", example: "An excited read for a sale, a calm one for a spa" },
      { title: "Character voices", example: "A cheerful mascot voice" },
      { title: "Human touches", example: "A little laugh before the punchline" },
      { title: "Cantonese voiceovers", example: "A cheerful Cantonese promo, with the mood set to happy" },
    ],
    tags: ["English", "Cantonese", "40+ languages", "Emotion control", "Laughs and sighs"],
  },
  {
    id: "minimax-speech-2-6-hd",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-minimax-2-6.mp3", yue: "/prototypes/model-guide/yue-minimax-speech-2-6-hd.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "minimax-color.svg",
    name: "MiniMax Speech 2.6 HD",
    desc: "Control the pauses and how names are said.",
    can: [
      "Exact pauses, set in seconds",
      "17 ready-made voices",
      "Custom pronunciation for brand names",
      "Whispered delivery",
      "40 languages, Cantonese included",
    ],
    best: [
      { title: "Scripts that need exact pacing", example: "A pause before the price is revealed" },
      { title: "Brand names said right", example: "Teach it how to say your product name once" },
      { title: "Cantonese voiceovers", example: "A promo read in natural Cantonese" },
    ],
    tags: ["English", "Cantonese", "40 languages", "Pause control", "Custom pronunciation"],
  },
  {
    id: "gemini-3-8-flash-tts",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-gemini-3-8.mp3", yue: "/prototypes/model-guide/yue-gemini-3-8-flash-tts.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "gemini-color.svg",
    name: "Gemini 3.8 Flash TTS",
    desc: "Natural voiceover in 130+ languages. Describe the tone you want in plain words.",
    can: [
      "Voiceover in 130+ languages",
      "30 ready-made voices",
      "Set the tone and pace with a short note",
      "Up to 2 speakers in one track",
    ],
    best: [
      { title: "Explainers", example: "A 60s how-to narration" },
      { title: "Social video voiceovers", example: "A quick read for a daily Reel" },
      { title: "Two-person chat", example: "A host and a guest on one track" },
      { title: "Cantonese voiceovers", example: "A Reel script that mixes Cantonese and English" },
    ],
    tags: ["English", "Cantonese", "130+ languages", "Style control", "Two speakers"],
    credits: dev(1, "for a 20-word line"),
  },
  {
    id: "kling-tts",
    sample: { kind: "audio", src: "/prototypes/model-guide/voice-kling-tts-male.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "kling-color.svg",
    name: "Kling TTS",
    /* 后台这个模型没有填描述,只知道它是默认配音模型;能力等运营补 */
    desc: "Type a script and get a simple voice track.",
    can: [
      "Voice track from a typed script, in English or Chinese",
      "44 ready-made voices",
      "Adjustable speaking speed",
    ],
    best: [{ title: "Everyday voiceovers", example: "A simple read of your ad script" }],
    tags: ["English", "2 languages", "Simple reads"],
  },
  {
    id: "lyria-3-5",
    kind: "audio",
    sub: "Music",
    logo: "gemini-color.svg",
    name: "Lyria 3.5",
    desc: "Full songs with singing and lyrics, from a description or your photos.",
    can: [
      "Full songs with vocals and lyrics",
      "About 2 minutes per song",
      "Use up to 10 images as inspiration",
    ],
    best: [
      { title: "Campaign soundtracks", example: "One song the whole campaign is cut to" },
      { title: "Jingles", example: "A catchy hook with the brand name sung" },
      { title: "Photos to song", example: "Upload moodboard pictures and get a song that fits" },
    ],
    tags: ["With vocals", "About 2 min"],
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/e5dfcbe4-368d-458a-a772-9d7d11c76130.mp3" },
    credits: dev(16, "per song"),
  },
  {
    id: "minimax-music-3",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/240a4555-1006-443d-8280-724389c52d4e.wav" },
    kind: "audio",
    sub: "Music",
    logo: "minimax-color.svg",
    name: "MiniMax Music 3",
    desc: "Full songs from your lyrics and a style, up to 5 minutes.",
    can: [
      "Songs written from your own lyrics",
      "Set the style, mood and tempo in the prompt",
      "Songs up to 5 minutes",
    ],
    best: [
      { title: "Branded songs", example: "Your slogan sung over an upbeat pop beat" },
      { title: "Background music for ads", example: "30s of upbeat music under a product demo" },
      { title: "Story-led videos", example: "A warm country ballad for a road trip film" },
    ],
    tags: ["With vocals", "Your lyrics", "Up to 5 min"],
  },
  {
    id: "mureka-v9-5",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/94d3183c-b914-49f1-a8db-3bbe9f0dfea8.mp3" },
    kind: "audio",
    sub: "Music",
    logo: "mureka.webp",
    name: "Mureka V9.5",
    desc: "Turns your lyrics, or a description, into a full song of 2 to 5 minutes.",
    can: [
      "Songs written from your lyrics or a description",
      "Describe the genre, mood and vocals",
      "Song or instrumental",
      "2 to 5 minutes per song",
    ],
    best: [
      { title: "Brand songs from your own lyrics", example: "Your slogan and two verses turned into a song" },
      { title: "Event and launch anthems", example: "A full 2-minute song for opening night" },
      { title: "Ad soundtracks", example: "An instrumental in the style you describe" },
    ],
    tags: ["With vocals", "Instrumental", "2 to 5 min"],
    credits: dev(100, "per song"),
  },
  {
    id: "elevenlabs-music-v2-5",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/5c21ca2b-e8e6-440d-9e3c-1f0cee514b67.mp3" },
    kind: "audio",
    sub: "Music",
    logo: "elevenlabs.svg",
    name: "ElevenLabs Music v2.5",
    desc: "Music cut to the exact length you need, from 3 seconds to 10 minutes.",
    can: ["Songs and scores from 3 seconds to 10 minutes", "Instrumental or with lyrics"],
    best: [
      { title: "Music cut to an exact length", example: "Exactly 15s for a bumper ad" },
      { title: "Long background scores", example: "10 minutes of music for a livestream" },
    ],
    tags: ["3s to 10 min", "With vocals", "Instrumental"],
    credits: dev(120, "for 30s"),
  },
  {
    id: "elevenlabs-sfx-v3",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/279c4f8f-6d56-4faf-b28d-b18f2a15925a.mp3" },
    kind: "audio",
    sub: "Sound effects",
    logo: "elevenlabs.svg",
    name: "ElevenLabs Sound Effects v3",
    desc: "Whooshes, hits and background sounds, from half a second to 30s.",
    can: ["Sound effects from 0.5 to 30s", "Optional seamless looping"],
    best: [
      { title: "Transition sounds", example: "A whoosh when the product slides in" },
      { title: "Ambience", example: "A looping cafe background under a UGC ad" },
    ],
    tags: ["Loopable", "Up to 30s"],
    credits: dev(2, "for 5s"),
  },
];

export const GUIDE: GuideModel[] = [...VIDEO, ...IMAGE, ...AUDIO];
export const guideOf = (kind: GuideKind) => GUIDE.filter((m) => m.kind === kind);
export const LOGO_DIR = "/prototypes/site/logos";

/* 成本档:由积分自动算,不手写。视频按「5 秒 720p」比,图片按最低一档比;音频规格不统一,不分档。 */
export type CostTier = "Low cost" | "Mid cost" | "High cost";
export function costTier(m: GuideModel): CostTier | undefined {
  if (!m.credits) return undefined;
  const n = m.credits.n;
  if (m.kind === "video") return n <= 100 ? "Low cost" : n <= 160 ? "Mid cost" : "High cost";
  if (m.kind === "image") return n <= 8 ? "Low cost" : n <= 20 ? "Mid cost" : "High cost";
  return undefined;
}
/** 按时长计费的模型换算成每秒单价(和 v1.13 画布输入框同一写法);不按时长计费的返回 undefined */
function perSecond(m: GuideModel): { n: number; at?: string } | undefined {
  if (!m.credits) return undefined;
  if (m.credits.per === "per second") return { n: m.credits.n };
  const hit = /^for (\d+)s(?: at (.+))?$/.exec(m.credits.per);
  return hit ? { n: Math.max(0.1, Math.round((m.credits.n / Number(hit[1])) * 10) / 10), at: hit[2] } : undefined;
}
/** 下拉每行右侧的积分,和模型卡同一个数:视频写每秒,图片写每张最低价 */
export function creditsShort(m: GuideModel): string | undefined {
  if (!m.credits) return undefined;
  const r = perSecond(m);
  return r ? `${r.n} / s` : `${m.credits.from ? "From " : ""}${m.credits.n}`;
}
/** 模型卡名字下面那行积分 */
export function creditsLine(m: GuideModel): string | undefined {
  if (!m.credits) return undefined;
  const { n, per, from } = m.credits;
  const r = perSecond(m);
  if (r) return `${r.n} ${r.n === 1 ? "credit" : "credits"} / s${r.at ? ` at ${r.at}` : ""}`;
  return `${from ? "From " : ""}${n} ${n === 1 ? "credit" : "credits"} ${per}`;
}

/* 下拉按公司分组:公司由 logo 推出,不用每个模型再填一遍。
   Muse Image 归 Meta(Monica 2026-12-11 确认)。 */
const COMPANY: Record<string, string> = {
  "bytedance-color.svg": "ByteDance",
  "kling-color.svg": "Kling",
  "wan.svg": "Alibaba",
  "qwen-color.svg": "Alibaba",
  "hailuo-color.svg": "MiniMax",
  "minimax-color.svg": "MiniMax",
  "gemini-color.svg": "Google",
  "nanobanana-color.svg": "Google",
  "grok.svg": "xAI",
  "flux.svg": "Black Forest Labs",
  "openai.svg": "OpenAI",
  "muse-color.svg": "Meta",
  "elevenlabs.svg": "ElevenLabs",
  "mureka.webp": "Mureka",
};
export const companyOf = (m: GuideModel) => COMPANY[m.logo] ?? "Other";

/** 某一类的模型按公司分组,公司顺序 = 该公司第一个模型在列表里的顺序 */
export function guideByCompany(kind: GuideKind): { company: string; models: GuideModel[] }[] {
  const out: { company: string; models: GuideModel[] }[] = [];
  for (const m of guideOf(kind)) {
    const c = companyOf(m);
    const g = out.find((x) => x.company === c);
    if (g) g.models.push(m);
    else out.push({ company: c, models: [m] });
  }
  return out;
}
