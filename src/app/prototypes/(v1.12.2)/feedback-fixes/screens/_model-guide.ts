/* #33 模型选择指引：后台启用的全部生成模型的「模型卡」内容(2026-12-11)。
   画布的模型下拉(screens/s33.tsx)和「全部模型卡片」对照页(/prototypes/model-guide)共用这一份。

   来源:
   - 模型清单、模式、时长 / 分辨率 / 参考素材上限:dev 后台启用的模型(BuzzVideo MCP dev list_models,2026-12-11),
     共 51 个:视频 20、图片 18、配音 8、音乐 4、音效 1。
   - 积分:线上定价接口 webapi.buzzvideo.ai/web/v1/pricing/models(2026-12-11);线上还没有的模型用 dev 的 estimate_credits 报价(src: "dev")。
     视频统一取「5 秒、720p」这一档方便横向比;图片取最低一档;查不到价的不写。
   - 示例素材:官网模型页用该模型真实生成的成片(public/prototypes/site/models/<slug>/),没有成片的不放。
   - Seedance 2.5 / 2.5 Flash / Kling 3.0 / Kling 4.0 / Wan 3.0 Prime 的文案是 2026-12-04 已评审过的版本,只按后台事实和实际积分修了对不上的地方。
   这套字段以后也喂给 Canvas Agent,用来推荐最合适的模型;上新模型时必填。 */

export type GuideKind = "video" | "image" | "audio";
export type GuideUse = { title: string; example: string };
export type GuideSample = { kind: "video" | "image" | "audio"; src: string; ratio?: string };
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
    desc: "Our best quality. Mix many product photos, clips and music into one ad up to 30s.",
    can: [
      "One continuous take up to 30s",
      "Use up to 30 images, 10 clips and 10 audio files as references",
      "Native sound that can follow the beat of your music",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Ads built from a full product shoot", example: "Feed in every pack shot and model photo, get one polished 30s ad" },
      { title: "Music-driven montages", example: "Cuts land on the beat of your track" },
      { title: "Fixing part of a finished video", example: "Swap the background or extend the ending without re-shooting" },
      { title: "Testing ad variations", example: "Same product, different hooks and scenes" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Best quality", "Up to 30s", "1080p", "With audio", "Many references"],
    credits: live(232, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/public/2026-08-13/346122865675919360.mp4", ratio: "16:9" },
  },
  {
    id: "seedance-2-5-flash",
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/faaadabc-7ec4-4e1d-98b2-c4c85f615c98.mp4", ratio: "16:9" },
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.5 Flash",
    desc: "Same Seedance look, faster and cheaper. Good for drafts and lots of variations.",
    can: [
      "The Seedance 2.5 look, generated faster and at a lower cost",
      "Clips up to 30s at up to 720p",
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
      { title: "Hero ads and brand films", example: "A 10s opening shot for a product launch" },
      { title: "4K visuals for big screens", example: "Website banners and event screens" },
      { title: "Multi-shot scenes in one clip", example: "Three quick shots of a food truck at dusk" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Cinematic", "4K", "Up to 15s", "With audio"],
    credits: live(145, V5),
    sample: { kind: "video", src: `${S}/seedance-2-0/ex-lp-smash-burger.mp4`, ratio: "16:9" },
  },
  {
    id: "seedance-2-0-fast",
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340778056568332288.mp4", ratio: "16:9" },
    kind: "video",
    logo: "bytedance-color.svg",
    name: "Seedance 2.0 Fast",
    desc: "Cheaper Seedance 2.0 for product and scenery clips with no faces in them.",
    can: [
      "4 to 15s clips at up to 720p, at a lower cost than Seedance 2.0",
      "Use up to 9 images, 3 clips and 3 audio files as references",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Product-only clips", example: "A bottle turning on a marble counter, no people" },
      { title: "Scenery and travel shots", example: "A drone pass over a coastline for a hotel ad" },
      { title: "B-roll in bulk", example: "Ten background clips for one campaign" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "No faces", "Up to 15s"],
    credits: live(116, V5),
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
      { title: "Social posts", example: "A daily 5s product teaser for Reels" },
      { title: "Testing an idea first", example: "Try the prompt here, then re-run it on a bigger model" },
      { title: "Product teasers", example: "A quick reveal clip before launch day" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Great for drafts", "Up to 15s", "With audio"],
    credits: live(72, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340788772281049088.mp4", ratio: "9:16" },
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
      "Mix product photos, reference clips and saved voices in one shot",
      "Edit a finished clip with a prompt",
    ],
    best: [
      { title: "Product commercials", example: "Lifestyle scenes cut with close-ups of your product" },
      { title: "Story ads with a recurring host", example: "The same creator or mascot from the first shot to the last" },
      { title: "Ads where timing matters", example: "The logo lands exactly at 0:08, the product turns at 0:15" },
      { title: "Changing a finished clip", example: "Swap the product or the scene, keep the rest" },
    ],
    modes: [T2V, OMNI, KEY, EDIT],
    tags: ["Up to 30s", "Multi-shot", "Consistent characters", "With audio"],
    credits: live(157, V5),
    sample: { kind: "video", src: `${S}/kling-4-0/lp-taco-bilingual.mp4`, ratio: "16:9" },
  },
  {
    id: "kling-3-0",
    kind: "video",
    logo: "kling-color.svg",
    name: "Kling 3.0",
    desc: "Bring one product or character photo to life, up to 6 shots with sound. Offers 4K.",
    can: [
      "Bring a still photo to life from the first frame",
      "Up to 6 shots in one clip of up to 15s",
      "Keep up to 3 characters or products consistent",
      "Native 4K output, with sound",
    ],
    best: [
      { title: "E-commerce product clips", example: "Turn a white-background pack shot into a lively product video" },
      { title: "Short UGC-style ads under 15s", example: "A creator picks up the product and reacts" },
      { title: "4K hero shots", example: "Website banners and big-screen visuals" },
    ],
    modes: [T2V, FLF],
    tags: ["4K", "With audio", "Multi-shot", "Up to 15s"],
    credits: live(100, V5),
    sample: { kind: "video", src: `${S}/kling-3-0/lp-diner.mp4`, ratio: "16:9" },
  },
  {
    id: "kling-3-0-omni",
    kind: "video",
    logo: "kling-color.svg",
    name: "Kling 3.0 Omni",
    desc: "Give it reference photos and it keeps your product and people looking the same. Edits clips too.",
    can: [
      "Use up to 14 reference images and 1 reference clip",
      "Keep products and characters consistent across clips",
      "Edit a finished clip with a prompt",
      "3 to 15s at up to 4K",
    ],
    best: [
      { title: "Ads where the product must look exact", example: "The same serum bottle and label in every clip of a campaign" },
      { title: "Editing a finished clip", example: "Change the outfit colour, keep the motion" },
      { title: "A recurring brand character", example: "One mascot across ten short clips" },
    ],
    modes: [T2V, OMNI, FLF, EDIT],
    tags: ["4K", "Consistent characters", "Up to 15s"],
    credits: dev(84, V5),
  },
  {
    id: "happywan",
    kind: "video",
    logo: "wan.svg",
    name: "HappyWan",
    desc: "The longest clips we have: 45s in one go, with many people in the scene. Change one part without redoing it.",
    can: [
      "45s of video in a single generation",
      "Use up to 50 images, 10 clips and 10 audio files as references",
      "Change one moment or one area of a clip and leave the rest",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Short dramas", example: "A 45s episode scene with three characters talking" },
      { title: "Long product ads", example: "One ad that covers the problem, the product and the result" },
      { title: "Revising a finished ad", example: "Turn the summer version into a holiday sale version" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Up to 45s", "Many references", "Multi-character", "With audio"],
    credits: live(100, V5),
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388599848347164672.mp4", ratio: "16:9" },
  },
  {
    id: "happywan-prime",
    sample: { kind: "video", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-07/77ef81da-4ccf-44fe-98c7-3a4ce9323796.mp4", ratio: "16:9" },
    kind: "video",
    logo: "wan.svg",
    name: "HappyWan Prime",
    desc: "HappyWan, but faster. Same 45s length, for quick rounds of changes.",
    can: [
      "The same 45s length and 70 references as HappyWan, generated faster",
      "Change one moment or one area of a clip and leave the rest",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Quick rounds of changes", example: "Three takes of the same scene before the client call" },
      { title: "High-volume ads", example: "The same 30s ad for ten different products" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "Up to 45s", "Many references", "With audio"],
    credits: live(140, V5),
  },
  {
    id: "wan-3-0",
    kind: "video",
    logo: "wan.svg",
    name: "Wan 3.0",
    desc: "One long 30s take with sound. Good for demos and explainers on a budget.",
    can: [
      "A single take up to 30s with native audio, at up to 1080p",
      "Use up to 10 images, 5 clips and 5 audio files as references",
      "Set the first frame, the last frame, or both",
    ],
    best: [
      { title: "Product demo videos", example: "One take that walks through how the product is used" },
      { title: "Explainers", example: "A 30s answer to one customer question" },
      { title: "UGC-style ads", example: "A creator talks about the product in one unbroken shot" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Up to 30s", "With audio", "1080p"],
    credits: live(100, V5),
    sample: { kind: "video", src: `${S}/wan-3-0/wan30_candle_30s_take.mp4`, ratio: "16:9" },
  },
  {
    id: "wan-3-0-prime",
    kind: "video",
    logo: "wan.svg",
    name: "Wan 3.0 Prime",
    desc: "Paste a product page or brief and get an ad, fast.",
    can: [
      "Read a product page or document and turn it into an ad",
      "Up to 30s with sound",
      "Use images, clips and audio together as references",
      "The faster version of Wan 3.0",
    ],
    best: [
      { title: "Product page to ad", example: "Paste your store link, get a first-draft ad" },
      { title: "Short-form ads and product demos", example: "Explain what the product does in under 30s" },
      { title: "Quick drafts", example: "Try the idea fast, then finish it on another model" },
    ],
    modes: [T2V, OMNI, FLF, "From a web page"],
    tags: ["Fast", "Up to 30s", "With audio"],
    credits: live(140, V5),
    sample: { kind: "video", src: `${S}/wan-3-0-prime/ex-lp-pizza-freeze.mp4`, ratio: "16:9" },
  },
  {
    id: "minimax-h3",
    kind: "video",
    logo: "hailuo-color.svg",
    name: "MiniMax H3",
    desc: "People who talk. Lips match the words and the same face stays through the clip.",
    can: [
      "Native audio with lip sync",
      "Keep the same character from shot to shot",
      "5 to 15s at up to 4K",
      "Use up to 9 images, 3 clips and 4 audio files as references",
    ],
    best: [
      { title: "Talking-head ads", example: "A spokesperson explains the offer to camera" },
      { title: "Product stories", example: "A founder tells how the product started" },
      { title: "Short dialogue scenes", example: "Two friends talk about a product over coffee" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Lip sync", "Consistent characters", "4K", "With audio"],
    credits: live(75, "for 5s at 768p"),
    sample: { kind: "video", src: `${S}/minimax-h3/lp-poster.mp4`, ratio: "16:9" },
  },
  {
    id: "minimax-h3-max",
    kind: "video",
    logo: "hailuo-color.svg",
    name: "MiniMax H3 Max",
    desc: "Set how the clip starts and how it ends. Good for transitions and before-and-after shots.",
    can: [
      "Control the first and last frame, with frames pinned in between",
      "5 to 15s at up to 2K",
      "Extend a clip from where it ends",
      "Use up to 12 images, 3 clips and 4 audio files as references",
    ],
    best: [
      { title: "Transitions", example: "A shop front going from day to a rainy night" },
      { title: "Before and after", example: "An empty room turning into the finished interior" },
      { title: "Fast drafts", example: "Check the motion before spending on a bigger model" },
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
    desc: "Our cheapest video drafts. Try lots of ideas before picking one.",
    can: [
      "Fast drafts up to 2K, from 1 to 15s",
      "Start from text, references or a first and last frame",
      "Extend a clip from where it ends",
    ],
    best: [
      { title: "Quick ad variations", example: "Ten versions of one hook in a few minutes" },
      { title: "Testing a prompt", example: "See if the idea works before using a premium model" },
    ],
    modes: [T2V, OMNI, FLF, EXT],
    tags: ["Fast", "Great for drafts", "Up to 15s"],
    credits: dev(40, "for 5s at 768p"),
  },
  {
    id: "gemini-omni-flash",
    kind: "video",
    logo: "gemini-color.svg",
    name: "Gemini Omni Flash",
    desc: "Fast short clips with sound, and on-screen text you can actually read.",
    can: [
      "4, 6, 8 or 10s clips at 720p",
      "Clear, readable on-screen text",
      "Native audio",
      "Use up to 5 reference images",
    ],
    best: [
      { title: "Social clips with a caption in the frame", example: "A sale banner that reads correctly on screen" },
      { title: "Ad drafts", example: "A quick first pass of the storyboard" },
    ],
    modes: [T2V, OMNI, FLF],
    tags: ["Fast", "Readable text", "Up to 10s", "With audio"],
    credits: live(122, "for 6s at 720p"),
    sample: { kind: "video", src: `${S}/gemini-omni-flash/lp-morph.mp4`, ratio: "16:9" },
  },
  {
    id: "gemini-omni-1-2-flash",
    kind: "video",
    logo: "gemini-color.svg",
    name: "Gemini Omni 1.2 Flash",
    desc: "Fast clips with readable text and sound, up to 15s. Can edit and extend clips.",
    can: [
      "3 to 15s clips with native audio",
      "Clear, readable on-screen text",
      "Use up to 6 images and 3 short clips as references",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Explainers with labels", example: "A coffee roasting guide with each step named on screen" },
      { title: "Ads with a headline in the shot", example: "The offer text appears on the pack and reads correctly" },
      { title: "Quick edits", example: "Change the caption or extend the ending" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["Fast", "Readable text", "Up to 15s", "With audio"],
    credits: dev(74, V5),
    sample: { kind: "video", src: `${S}/gemini-omni-1-2-flash/lp-explainer.mp4`, ratio: "16:9" },
  },
  {
    id: "grok-imagine-video-1-5",
    kind: "video",
    logo: "grok.svg",
    name: "Grok Imagine Video 1.5",
    desc: "Short clips from text or photos, with frames you can pin to exact seconds.",
    can: [
      "1 to 15s clips at up to 1080p",
      "Use up to 7 reference images",
      "Pin frames to exact moments between the start and the end",
      "Nine aspect ratios, including 21:9",
    ],
    best: [
      { title: "Stylised and cinematic shots", example: "An epic push-in on a knight above a misty valley" },
      { title: "Clips that must hit a moment", example: "The product appears at second 3, the logo at second 6" },
    ],
    modes: [T2V, OMNI, KEY],
    tags: ["Up to 15s", "1080p", "Timed keyframes"],
    credits: dev(140, V5),
    sample: { kind: "video", src: `${S}/grok-imagine-video-1-5/lp-knight.mp4`, ratio: "16:9" },
  },
  {
    id: "flux-3-video",
    kind: "video",
    logo: "flux.svg",
    name: "FLUX 3 Video",
    desc: "Up to 20s in up to 4K. Set the start and end, then edit or extend the result.",
    can: [
      "5 to 20s at up to 4K",
      "Start from text, a first and last frame, or keyframes",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Sharp product visuals", example: "A 4K close-up of a watch for the website header" },
      { title: "Faceless explainer videos", example: "A whiteboard sketch walks through your idea, no presenter needed" },
      { title: "Extending a clip", example: "Add 5 more seconds to the end of a shot" },
    ],
    modes: [T2V, OMNI, FLF, EDIT, EXT],
    tags: ["4K", "Up to 20s"],
    credits: dev(170, V5),
    sample: { kind: "video", src: `${S}/flux-3-video/ex-lp-wolf-snow.mp4`, ratio: "16:9" },
  },
  {
    id: "flux-3-max-video",
    kind: "video",
    logo: "flux.svg",
    name: "FLUX 3 Max Video",
    desc: "Control how a product clip starts, moves and ends, up to 20s in up to 4K.",
    can: [
      "5 to 20s at up to 4K",
      "Start from text, a first frame or keyframes",
      "Control how the clip starts, moves and ends",
    ],
    best: [
      { title: "Logo and product reveals", example: "Liquid drops flow together into the brand name" },
      { title: "Planned product moves", example: "Start on the box, end on the product in hand" },
    ],
    modes: [T2V, FLF],
    tags: ["4K", "Up to 20s", "Start & end control"],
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
    desc: "The newest Nano Banana. Up to 8K, see-through backgrounds, and layers you can edit later.",
    can: [
      "Images up to 8K",
      "Transparent backgrounds",
      "Split an image into editable layers, or export a layered SVG",
      "Use up to 14 reference images",
    ],
    best: [
      { title: "Product ads and posters", example: "A poster where you can still move the headline afterwards" },
      { title: "Cutouts and stickers", example: "A sticker pack on a transparent background" },
      { title: "Print-size visuals", example: "An 8K key visual for a billboard" },
    ],
    tags: ["8K", "Transparent background", "Editable layers"],
    credits: live(7, IMG, true),
    sample: { kind: "video", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-09/388975956083138560.mp4", ratio: "16:9" },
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
    ],
    tags: ["Fast", "All-rounder", "4K", "Consistent characters"],
    credits: live(7, IMG, true),
    sample: { kind: "image", src: `${S}/nano-banana-2-1/lp-banner.webp`, ratio: "16:9" },
  },
  {
    id: "nano-banana-2",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana 2",
    desc: "Text-heavy images done fast: infographics, mockups and ads with lots of words.",
    can: ["Pro-level text rendering at Flash speed", "Images up to 4K", "Use up to 14 reference images"],
    best: [
      { title: "Infographics", example: "Five product benefits laid out with icons and labels" },
      { title: "Mockups", example: "Your design on a billboard or a phone screen" },
      { title: "Ad creatives with copy", example: "A promo graphic with a price and a headline" },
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
    desc: "Our most faithful image model. Keeps your product and its small print accurate.",
    can: ["Highest-fidelity images up to 4K", "Accurate products, labels and small text", "Text-heavy layouts", "Use up to 14 reference images"],
    best: [
      { title: "Hero visuals", example: "The main image for a campaign landing page" },
      { title: "Products with small print", example: "A supplement jar where the ingredients list stays readable" },
      { title: "Posters", example: "An event poster with a title, date and venue" },
    ],
    tags: ["Best quality", "Readable text", "4K"],
    credits: live(27, IMG, true),
    sample: { kind: "image", src: `${S}/nano-banana-pro/lp-shop-night.webp`, ratio: "16:9" },
  },
  {
    id: "nano-banana",
    kind: "image",
    logo: "nanobanana-color.svg",
    name: "Nano Banana",
    desc: "Quick, cheap edits to a photo you already have.",
    can: ["Quick edits and simple compositing", "Use up to 3 reference images"],
    best: [
      { title: "Product tweaks", example: "Change the background colour of a pack shot" },
      { title: "Photo fixes", example: "Restore and colourise an old photo" },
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
    desc: "The fastest images. For rough concepts and big batches.",
    can: ["The fastest images at the lowest cost", "Use up to 14 reference images"],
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
    can: ["Fine print, product labels and detailed portraits", "Use up to 16 reference images", "Five quality levels, from low to max"],
    best: [
      { title: "Packaging shots", example: "A coffee bag where the tasting notes are readable" },
      { title: "Final assets", example: "The image that goes to print or to the client" },
      { title: "Detailed portraits", example: "A model close-up with natural skin" },
    ],
    tags: ["Best quality", "Readable text", "Many references"],
    credits: live(1, IMG, true),
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/fafee5e4-e925-4f1e-bf79-bd13f76a2c48.png", ratio: "16:9" },
  },
  {
    id: "gpt-image-2-5-flare",
    kind: "image",
    logo: "openai.svg",
    name: "GPT Image 2.5 Flare",
    desc: "Fast, realistic product and lifestyle photos, in bulk.",
    can: ["Fast photoreal product and lifestyle shots", "Use up to 16 reference images", "Five quality levels, from low to max"],
    best: [
      { title: "E-commerce photos", example: "The same shoe on ten different backgrounds" },
      { title: "Ad variations in bulk", example: "A lifestyle shot for each audience" },
      { title: "Website heroes", example: "A wide banner for a product page" },
    ],
    tags: ["Fast", "Photoreal", "Many references"],
    credits: live(1, IMG, true),
    sample: { kind: "image", src: `${S}/gpt-image-2-5-flare/lp-banner.webp`, ratio: "16:9" },
  },
  {
    id: "gpt-image-2-6-sunburst",
    kind: "image",
    logo: "openai.svg",
    name: "GPT-Image-2.6 Sunburst",
    desc: "The finest detail we have. Keep refining the same image over several rounds.",
    can: ["Finest detail for key visuals and packaging", "Edit the same image over several rounds", "Transparent backgrounds", "Use up to 16 reference images"],
    best: [
      { title: "Key visuals", example: "The one image the whole campaign is built on" },
      { title: "Packaging close-ups", example: "A macro of a watch with an engraved caseback" },
      { title: "Step-by-step refinement", example: "Change the lighting, then the label, then the background" },
    ],
    tags: ["Best quality", "Transparent background", "Many references"],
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
      { title: "Marketplace listings", example: "A clean main image for an Amazon listing" },
      { title: "Layered ad assets", example: "Separate product, prop and background pieces" },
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
    desc: "Polished detail and type. For catalogs, lookbooks and store images.",
    can: ["Premium detail and typography at up to 2K", "Use up to 10 reference images"],
    best: [
      { title: "Catalogs and lookbooks", example: "A season lookbook page with the model and the product name" },
      { title: "E-commerce images", example: "A lifestyle photo of the product in use" },
    ],
    tags: ["Readable text", "2K"],
    credits: live(9, IMG, true),
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-11/c3993a7d-ff04-498e-80db-66571d73f629.jpeg", ratio: "16:9" },
  },
  {
    id: "seedream-5-0-lite",
    sample: { kind: "image", src: "https://assets.presslogic.com/aigc/tasks/images/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-11/02af3a5c-e8ea-4161-a58a-c6bacf5950eb.jpeg", ratio: "16:9" },
    kind: "image",
    logo: "bytedance-color.svg",
    name: "Seedream 5.0 lite",
    desc: "Cheap images up to 4K, for large amounts of social content.",
    can: ["Images up to 4K at a low cost", "Use up to 14 reference images"],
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
    desc: "The cheapest images. Make and edit in bulk for social posts.",
    can: ["Low-cost image generation and editing", "Use up to 10 reference images"],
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
    desc: "Follows long, detailed prompts closely. For product shots and banners.",
    can: ["1K and 2K images and edits", "Follows long, detailed prompts", "Use up to 3 reference images"],
    best: [
      { title: "Images from a detailed brief", example: "A 3x3 infographic where every cell is described" },
      { title: "Product shots and banners", example: "A banner built exactly to the layout you wrote" },
    ],
    tags: ["Long prompts", "2K"],
    credits: dev(6, IMG),
    sample: { kind: "image", src: `${S}/qwen-image-3-0/ex-lp-timetable-2.webp`, ratio: "16:9" },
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
    ],
    tags: ["Photo editing", "2K"],
    credits: live(8, IMG, true),
    sample: { kind: "image", src: `${S}/grok-imagine-2-0/lp-16x9.webp`, ratio: "16:9" },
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
    desc: "Voice, music and sound effects in one track. Can copy a voice from a sample.",
    can: ["Voiceover, music and sound effects in a single track", "Voice cloning from up to 3 audio samples", "21 languages"],
    best: [
      { title: "A finished ad soundtrack in one go", example: "A voiceover with background music and a whoosh at the logo" },
      { title: "Your own brand voice", example: "Clone the founder's voice for every ad" },
    ],
    tags: ["All-in-one", "Voice cloning", "21 languages"],
    credits: live(0.5, "per second"),
    sample: { kind: "audio", src: `${S}/seed-audio-1-0/a_vo_norm.mp3` },
  },
  {
    id: "elevenlabs-v4",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/daa8a346-ace2-452f-8a33-3ca3f72efc3f.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v4",
    desc: "The most natural-sounding voices, with timings so captions stay in sync.",
    can: ["Natural, expressive voiceover in many languages", "Timestamps for captions that stay in sync"],
    best: [
      { title: "Ad voiceovers", example: "A warm 20s read for a skincare ad" },
      { title: "Videos with captions", example: "Each word lights up as it is spoken" },
    ],
    tags: ["Most natural", "Caption timings", "Multilingual"],
  },
  {
    id: "elevenlabs-v4-turbo",
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v4 Turbo",
    desc: "Cheaper ElevenLabs v4, for lots of voiceovers.",
    can: ["Lower-cost ElevenLabs v4", "Audio tags to direct the delivery", "Custom pronunciation for brand names"],
    best: [
      { title: "High-volume voiceovers", example: "The same script read for fifty product videos" },
      { title: "Brand names said right", example: "Teach it how to say your product name once" },
    ],
    tags: ["Fast", "Custom pronunciation"],
  },
  {
    id: "elevenlabs-v3",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/0b44dfb5-9467-412e-8fa9-0d53771a3d1e.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "elevenlabs.svg",
    name: "ElevenLabs v3",
    desc: "Natural speech in 70+ languages. For ads you need in many markets.",
    can: ["Natural speech in 70+ languages", "Word-level timestamps for synced captions"],
    best: [
      { title: "Localised ads", example: "One ad voiced in English, Spanish and French" },
      { title: "Synced captions", example: "Subtitles that match every word" },
    ],
    tags: ["70+ languages", "Caption timings"],
  },
  {
    id: "minimax-speech-2-8-hd",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-27/30b7e720-6546-4e0e-8a72-0af3ff8fe521.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "minimax-color.svg",
    name: "MiniMax Speech 2.8 HD",
    desc: "Set the mood of the voice: emotion, speed, pitch and volume.",
    can: ["Expressive voiceover in 40+ languages", "Control over emotion, speed, pitch and volume"],
    best: [
      { title: "Voiceovers with a set mood", example: "An excited read for a sale, a calm one for a spa" },
      { title: "Character voices", example: "A cheerful mascot voice" },
    ],
    tags: ["Emotion control", "40+ languages"],
  },
  {
    id: "minimax-speech-2-6-hd",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/2f8ba9ec-d230-474c-af54-3208bc9ca4e6.mp3" },
    kind: "audio",
    sub: "Voiceover",
    logo: "minimax-color.svg",
    name: "MiniMax Speech 2.6 HD",
    desc: "Speaks Cantonese. You control the pauses and how names are said.",
    can: ["Voiceover with precise pause control", "Custom pronunciation", "Cantonese supported"],
    best: [
      { title: "Cantonese voiceovers", example: "A Hong Kong promo read in natural Cantonese" },
      { title: "Scripts that need exact pacing", example: "A pause before the price is revealed" },
    ],
    tags: ["Cantonese", "Pause control", "Custom pronunciation"],
  },
  {
    id: "gemini-3-8-flash-tts",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-26/2b38e6e3-261a-4c36-87a5-0b1a602b1c64.wav" },
    kind: "audio",
    sub: "Voiceover",
    logo: "gemini-color.svg",
    name: "Gemini 3.8 Flash TTS",
    desc: "The cheapest voiceover, in many languages.",
    can: ["Low-cost multilingual text to speech"],
    best: [
      { title: "Explainers", example: "A 60s how-to narration" },
      { title: "Social video voiceovers", example: "A quick read for a daily Reel" },
      { title: "Draft reads", example: "Check the script timing before the final voice" },
    ],
    tags: ["Fast", "Multilingual", "Great for drafts"],
    credits: dev(1, "for a 20-word line"),
  },
  {
    id: "kling-tts",
    kind: "audio",
    sub: "Voiceover",
    logo: "kling-color.svg",
    name: "Kling TTS",
    /* 后台这个模型没有填描述,只知道它是默认配音模型;能力等运营补 */
    desc: "The default voiceover model. Type a script and get a voice track.",
    can: ["Text to speech"],
    best: [{ title: "Everyday voiceovers", example: "A simple read of your ad script" }],
    tags: ["Default"],
  },
  {
    id: "lyria-3-5",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/b8bd3b94-4bda-4344-b2dc-b27ac763aff6.mp3" },
    kind: "audio",
    sub: "Music",
    logo: "gemini-color.svg",
    name: "Lyria 3.5",
    desc: "Full songs with singing and lyrics, about 2 minutes each.",
    can: ["Full songs with vocals and lyrics", "About 2 minutes per song", "Can take up to 10 images as inspiration"],
    best: [
      { title: "Jingles", example: "A catchy 20s hook with the brand name sung" },
      { title: "Campaign soundtracks", example: "One song the whole campaign is cut to" },
    ],
    tags: ["With vocals", "About 2 min"],
    credits: dev(16, "per song"),
  },
  {
    id: "minimax-music-3",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/240a4555-1006-443d-8280-724389c52d4e.wav" },
    kind: "audio",
    sub: "Music",
    logo: "minimax-color.svg",
    name: "MiniMax Music 3",
    desc: "Background music that fits the mood and length of your video.",
    can: ["Original background music", "Matched to the mood and length of the video"],
    best: [
      { title: "Background music for ads", example: "30s of upbeat music under a product demo" },
      { title: "Explainers", example: "A soft bed under a narrated how-to" },
    ],
    tags: ["Background music"],
  },
  {
    id: "mureka-v9-5",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/94d3183c-b914-49f1-a8db-3bbe9f0dfea8.mp3" },
    kind: "audio",
    sub: "Music",
    logo: "mureka.webp",
    name: "Mureka V9.5",
    desc: "Turns your lyrics, or a description, into a song. Also makes music with no vocals.",
    can: ["Songs written from your lyrics or a description", "Song or instrumental"],
    best: [
      { title: "A jingle from your own lyrics", example: "Your slogan turned into a 30s song" },
      { title: "Ad soundtracks", example: "An instrumental in the style you describe" },
    ],
    tags: ["With vocals", "Instrumental"],
    credits: dev(100, "per song"),
  },
  {
    id: "elevenlabs-music-v2-5",
    sample: { kind: "audio", src: "https://assets.presslogic.com/aigc/tasks/audios/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/5c21ca2b-e8e6-440d-9e3c-1f0cee514b67.mp3" },
    kind: "audio",
    sub: "Music",
    logo: "elevenlabs.svg",
    name: "ElevenLabs Music v2.5",
    desc: "Music of any length, from 3 seconds to 10 minutes, with or without lyrics.",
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
