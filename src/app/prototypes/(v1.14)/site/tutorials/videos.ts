// 教程视频清单(v1.14,2026-11-30)。这是「官网教程中心」和「YouTube 频道」共用的唯一数据源：
//   首页的视频卡片、教程页的 YouTube 播放器、结构化数据(VideoObject / ItemList)都从这里读;
//   YouTube 发布管理页(给 Natasha 的发布日历)也按这份清单排。
//
// 发布一条视频后只改这一个文件：
//   youtubeId   —— 视频链接 https://www.youtube.com/watch?v=XXXXXXXXXXX 里 v= 后面那 11 位
//   published   —— 发布日期 YYYY-MM-DD(结构化数据 uploadDate 用，必须和 YouTube 上一致)
//   duration    —— 成片时长，秒
//   chapters    —— 章节：[秒，标题](和 YouTube 描述里的时间戳一致)
// 没有 youtubeId 的视频在页面上显示「Coming soon」,不输出 VideoObject(不写假数据)。
//
// 标题来自第一期调研(docs/research/2026-11-30-youtube-phase1-plan.md):按 YouTube / Google 上真实的搜索说法起，
//   不按功能名起。blurb 只写教程页里核实过的事实(content.ts 各篇的 answer)。

export type Category = "start" | "models" | "ads" | "agents" | "characters" | "product" | "creator";

export type TutorialVideo = {
  /** 稳定的编号，YouTube 发布管理页也用它 */
  id: string;
  /** 对应的站内教程页 /tutorials/<slug>。频道预告片没有教程页;教程页还没写的先不填(卡片不可点，显示 Coming soon) */
  slug?: string;
  /** YouTube 标题(也是首页卡片标题) */
  title: string;
  /** 一句话说明：这条视频教什么、要准备什么。首页卡片和结构化数据 description 都用它 */
  blurb: string;
  category?: Category;
  /** 新手从这几条开始，数字是顺序 */
  startHere?: number;
  /** 计划时长(分钟，下限–上限)。2026-11-30 Monica 定的三档：主力 10–12、标准 7–9、短 3–5;
      依据是同类视频的实际时长(87 条头部视频中位数 13:24,5 分钟以内只有 1 条)。成片后以 duration 为准 */
  minutes?: [number, number];
  /** 第几期。第二期的视频还没排期：有教程页的显示「Written guide」,没有的不上首页 */
  phase: 1 | 2;
  youtubeId?: string;
  /** 成片做好、YouTube 还没发布时先放 BuzzVideo 上的 mp4(2026-12-01 Monica:「现在就放，之后 YouTube 发布之后有链接我们就换上」)。
      填了 youtubeId 后自动改用 YouTube 播放器，这两项可以留着不删 */
  videoUrl?: string;
  /** 本期的 YouTube 封面(满屏品牌橙风格，每期单独做)。没发布前卡片和播放器用它，发布后用 YouTube 上的封面 */
  poster?: string;
  published?: string;
  duration?: number;
  chapters?: [number, string][];
  /** 发布前用的代码封面：两行大字 + 配色 + 主持人表情(expr-1…6)。发布后页面改用 YouTube 封面 */
  cover: { words: [string, string]; tone: "orange" | "cream" | "dark"; expr: number; exprAlt: string };
};

const EXPR = ["", "The host smiling", "The host laughing", "The host looking surprised", "The host thinking with a finger on her chin", "The host winking", "The host talking and gesturing"];
const cover = (a: string, b: string, tone: "orange" | "cream" | "dark", expr: number) => ({ words: [a, b] as [string, string], tone, expr, exprAlt: EXPR[expr] });

/* 七个分类(2026-11-30 Monica 定：模型教程和对比要做;Faceless / 动画 / 短片 / MV 这类创作者玩法也要做，
   「我们的用户也可能是想做内容赚钱的创作者」)。依据：docs/research/2026-11-30-youtube-content-research.md。
   h2 用真实搜索说法;intro 是一段可以被 AI 单独摘走的直接回答，只写核实过的事实。 */
export const CATEGORIES: { key: Category; label: string; h2: string; intro: string }[] = [
  {
    key: "start",
    label: "Start here",
    h2: "How to start making AI videos",
    intro: "New to AI video? Start with these. You will learn the prompt box, the model settings and the start frame, which every other tutorial builds on.",
  },
  {
    key: "models",
    label: "AI models",
    h2: "AI model tutorials and comparisons",
    intro: "How to use the video and image models on BuzzVideo, such as Seedance 2.5, Kling 4.0 and Nano Banana 2.1, and how they compare on the same prompts.",
  },
  {
    key: "ads",
    label: "Ads and UGC",
    h2: "How to make AI video ads",
    intro: "Start from a product photo, a product page link or a plain brief. These tutorials cover UGC-style ads and product ads in 9:16 for TikTok and Reels.",
  },
  {
    key: "agents",
    label: "Claude and agents",
    h2: "How to make videos with Claude, ChatGPT and AI agents",
    intro: "Connect BuzzVideo MCP once and ask Claude or ChatGPT for the video, or brief the Marketing Agent and let it plan the campaign and pick the models.",
  },
  {
    key: "characters",
    label: "Characters and avatars",
    h2: "How to make AI influencers, avatars and consistent characters",
    intro: "Keep one character's face, hair and outfit the same across every shot, or make a photo talk with lip sync.",
  },
  {
    key: "product",
    label: "Product videos",
    h2: "How to make product videos with AI",
    intro: "Turn one product photo or an existing clip into a new video. The image becomes the first frame or the reference, so the product, label and shape stay the same.",
  },
  {
    key: "creator",
    label: "Creator playbooks",
    h2: "How to make faceless channels, cartoons and AI shows",
    intro: "Full workflows for creators: faceless YouTube channels, animated cartoon shows, short films and music videos, from the idea to the finished episode.",
  },
];

/* 第一期 = 12 条教程 + 1 条频道预告片(2026-11-30 Monica 确认的选题);第二期只列已有教程页的。
   还没写教程页的不填 slug,写好后填上，卡片就能点。 */
export const VIDEOS: TutorialVideo[] = [
  {
    id: "trailer",
    title: "BuzzVideo Tutorials: Learn AI Video From Zero",
    blurb: "What the BuzzVideo tutorials cover, who hosts them and which one to watch first.",
    phase: 1,
    cover: cover("AI VIDEO", "FROM ZERO", "orange", 1),
  },
  // ── Start here ──
  {
    id: "start-making-ai-videos",
    slug: "start-making-ai-videos",
    minutes: [10, 12],
    title: "How to Start Making AI Videos (Beginner Guide)",
    blurb: "The whole path for a first-timer: which kind of video to start with, how the prompt box and model settings work, and how to go from one clip to a finished video.",
    category: "start",
    startHere: 1,
    phase: 1,
    cover: cover("START", "AI VIDEO", "orange", 6),
  },
  {
    id: "image-to-video",
    minutes: [3, 5],
    slug: "image-to-video",
    title: "Image to Video AI: Beginner Tutorial",
    blurb: "Set a photo as the Start frame, describe the motion, pick the duration and resolution, and generate. The easiest first clip to make.",
    category: "start",
    startHere: 2,
    phase: 1,
    videoUrl: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/385974355290546176.mp4",
    poster: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/385985581462642688.jpg",
    duration: 205,
    // 章节按成片时间线(film/tl.js 每句旁白的起点);发布时 YouTube 描述里的时间戳照抄这份
    chapters: [
      [0, "What you'll make"],
      [17, "Upload your photo"],
      [42, "Pick a model"],
      [58, "Write the motion prompt"],
      [103, "Model settings"],
      [136, "Generate"],
      [140, "Why longer clips drift"],
      [165, "Fix a result"],
      [180, "Use it for ads"],
    ],
    cover: cover("IMAGE", "TO VIDEO", "cream", 2),
  },
  // ── AI models ──
  {
    id: "seedance-2-5-tutorial",
    slug: "seedance-2-5-tutorial",
    minutes: [10, 12],
    title: "Seedance 2.5 Tutorial: Full Guide for Beginners",
    blurb: "How to use Seedance 2.5 on BuzzVideo: text to video, reference images, first and last frames, and the settings that change the result most.",
    category: "models",
    phase: 1,
    cover: cover("SEEDANCE 2.5", "FULL GUIDE", "dark", 4),
  },
  {
    id: "kling-vs-seedance",
    slug: "kling-4-vs-seedance-2-5",
    minutes: [7, 9],
    title: "Kling 4.0 vs Seedance 2.5: Same 5 Prompts",
    blurb: "The same five prompts run on Kling 4.0 and Seedance 2.5, side by side, so you can see which model fits which kind of shot.",
    category: "models",
    phase: 1,
    cover: cover("KLING 4.0", "VS SEEDANCE 2.5", "orange", 3),
  },
  {
    id: "nano-banana-tutorial",
    slug: "nano-banana-2-1-tutorial",
    minutes: [10, 12],
    title: "Nano Banana 2.1 Tutorial: How to Use It",
    blurb: "How to generate and edit images with Nano Banana 2.1 on BuzzVideo, and how to use reference images to keep a product or a person the same.",
    category: "models",
    phase: 1,
    cover: cover("NANO BANANA", "TUTORIAL", "cream", 5),
  },
  // ── Ads and UGC ──
  {
    id: "ai-ugc-ads",
    minutes: [5, 6],
    slug: "ai-ugc-video",
    title: "How to Make AI UGC Ads That Look Real (Full Tutorial)",
    blurb: "Start from UGC Ads with one product photo, describe the creator, the room and the hook, pick the model and get a creator-style 9:16 ad for TikTok and Reels.",
    category: "ads",
    startHere: 3,
    phase: 1,
    videoUrl: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/386120460670132224.mp4",
    poster: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/386120466059812864.jpg",
    duration: 322,
    // 章节按成片时间线(02_ai-ugc-ads/film/tl.js 各章节卡的起点);发布时 YouTube 描述里的时间戳照抄这份
    chapters: [
      [0, "What you'll make"],
      [28, "Why AI UGC looks fake"],
      [54, "Step 1: Start from UGC Ads"],
      [83, "Step 2: Write it like a real person"],
      [170, "Step 3: Pick the model"],
      [195, "The result"],
      [233, "Change one thing"],
      [270, "3 mistakes to avoid"],
      [300, "Recap"],
    ],
    cover: cover("AI UGC", "ADS", "orange", 6),
  },
  {
    id: "product-ad-from-photo",
    minutes: [7, 9],
    slug: "product-video-from-photo",
    title: "How to Make AI Product Ads From One Photo (Step by Step)",
    blurb: "Upload one front-on product photo, write the shot in one line and get unboxings, demos and hero shots in 9:16 and 16:9, with the label and shape kept the same.",
    category: "product",
    phase: 1,
    cover: cover("ONE PHOTO", "ONE AD", "dark", 3),
  },
  {
    id: "link-to-video",
    slug: "url-to-video",
    title: "Turn Any Product Link Into a Video Ad With AI",
    blurb: "Paste a public product page link, pick the length and aspect ratio, and Wan 3.0 reads the page and returns a 2 to 30 second ad with sound. No script to write.",
    category: "ads",
    phase: 2,
    cover: cover("LINK", "TO VIDEO", "cream", 4),
  },
  // ── Claude and agents ──
  {
    id: "claude-video-ads",
    minutes: [7, 9],
    slug: "buzzvideo-mcp",
    title: "Claude Can Make Video Ads Now (Full Workflow)",
    blurb: "Connect BuzzVideo MCP to Claude or ChatGPT once, then ask for the ad in the chat. Covers the setup, the first request and how to ask for changes.",
    category: "agents",
    phase: 1,
    cover: cover("CLAUDE", "MAKES ADS", "cream", 6),
  },
  {
    id: "ai-marketing-agent",
    minutes: [10, 12],
    slug: "marketing-agent",
    title: "AI Marketing Agent Tutorial: From Brief to Finished Ads",
    blurb: "Brief the Marketing Agent in plain words, add a product photo or link, review the plan it shows, then get ad copy, image ads and video ads in one chat.",
    category: "agents",
    phase: 1,
    cover: cover("AI MARKETING", "AGENT", "dark", 5),
  },
  {
    id: "canvas-workflow",
    slug: "canvas",
    title: "How to Build an Ad Workflow on Canvas",
    blurb: "Generate each shot as a node, use one shot as the next one's reference, and build a whole ad on one board without redoing the rest.",
    category: "agents",
    phase: 2,
    cover: cover("CANVAS", "WORKFLOW", "orange", 4),
  },
  // ── Characters and avatars ──
  {
    id: "ai-influencer",
    minutes: [7, 9],
    slug: "consistent-character",
    title: "How to Create an AI Influencer With a Consistent Face",
    blurb: "Build a small set of reference images, attach the same ones to every prompt, then animate each still, so the face, hair and outfit stay the same in every post.",
    category: "characters",
    phase: 1,
    cover: cover("AI INFLUENCER", "SAME FACE", "orange", 1),
  },
  {
    id: "talking-avatar",
    slug: "talking-avatar",
    title: "How to Make a Realistic Talking AI Avatar (Step by Step)",
    blurb: "Upload one photo and one voice track, choose a model and generate. The photo speaks your audio with matching lip movement, as long as the audio runs.",
    category: "characters",
    phase: 2,
    cover: cover("TALKING", "AI AVATAR", "dark", 2),
  },
  // ── Product videos ──
  {
    id: "edit-video",
    slug: "edit-video-with-a-prompt",
    title: "How to Edit a Video With a Text Prompt",
    blurb: "Upload a clip, type what to change and what to keep, and generate. The people, motion and timing stay the same, with no masking or green screen.",
    category: "product",
    phase: 2,
    cover: cover("EDIT VIDEO", "WITH A PROMPT", "cream", 3),
  },
  // ── Creator playbooks ──
  {
    id: "faceless-channel",
    slug: "faceless-youtube-channel",
    minutes: [10, 12],
    title: "How to Start a Faceless YouTube Channel With AI",
    blurb: "The full workflow for a faceless channel: pick the format, write the script, generate the visuals and voice, and put the episode together.",
    category: "creator",
    phase: 1,
    cover: cover("FACELESS", "YOUTUBE CHANNEL", "dark", 5),
  },
  {
    id: "ai-cartoon-show",
    slug: "ai-cartoon-show",
    minutes: [10, 12],
    title: "How to Make an AI Cartoon Show (Full Guide)",
    blurb: "How to make an animated cartoon episode with AI: design the characters, keep them consistent across shots, animate each scene and add the voices.",
    category: "creator",
    phase: 1,
    cover: cover("AI CARTOON", "SHOW", "cream", 2),
  },

  /* ── 2026-11-30 Monica:每个分类至少 4 个视频。补的 12 个选题都排第二期，还没有教程页(卡片不可点，显示 coming soon);
     依据 docs/research/2026-11-30-youtube-content-research.md 的 YouTube 搜索需求和 Google 搜索量 ── */
  {
    id: "ai-video-prompts",
    title: "How to Write AI Video Prompts (Beginner Prompt Guide)",
    blurb: "What to put in a video prompt and in what order: the subject, the action, the scene, the camera and the sound, with before-and-after examples.",
    category: "start",
    phase: 2,
    cover: cover("AI VIDEO", "PROMPTS", "dark", 4),
  },
  {
    id: "text-to-video",
    title: "Text to Video AI: Beginner Tutorial",
    blurb: "Turn a written idea into a video clip with no image at all: write the prompt, pick the settings and generate.",
    category: "start",
    phase: 2,
    cover: cover("TEXT", "TO VIDEO", "orange", 2),
  },
  {
    id: "kling-4-tutorial",
    title: "Kling 4.0 Tutorial: How to Make Cinematic AI Videos",
    blurb: "How to use Kling 4.0 on BuzzVideo: long single takes, keyframes and the settings that change the result most.",
    category: "models",
    phase: 2,
    cover: cover("KLING 4.0", "TUTORIAL", "orange", 6),
  },
  {
    id: "ai-commercial",
    title: "How to Make an AI Commercial (Full Tutorial)",
    blurb: "Plan a short commercial shot by shot, generate each shot with the same product and look, and cut it into a finished ad.",
    category: "ads",
    phase: 2,
    cover: cover("AI", "COMMERCIAL", "dark", 1),
  },
  {
    id: "tiktok-ads",
    title: "How to Make TikTok Ads With AI (Full Tutorial)",
    blurb: "Make vertical 9:16 ads for TikTok: a hook in the first seconds, the product on screen and a clear call to action.",
    category: "ads",
    phase: 2,
    cover: cover("TIKTOK ADS", "WITH AI", "cream", 5),
  },
  {
    id: "chatgpt-videos",
    title: "Can ChatGPT Make Videos? Full Workflow",
    blurb: "Connect BuzzVideo MCP to ChatGPT and ask for a video in the chat, from the first request to the finished clip.",
    category: "agents",
    phase: 2,
    cover: cover("CHATGPT", "MAKES VIDEOS", "dark", 6),
  },
  {
    id: "face-swap-video",
    title: "AI Face Swap Video Tutorial",
    blurb: "Swap a face in a video clip with AI, keep the motion and lighting, and avoid the results that look fake.",
    category: "characters",
    phase: 2,
    cover: cover("FACE SWAP", "VIDEO", "cream", 3),
  },
  {
    id: "ai-lip-sync",
    title: "How to Lip Sync a Video With AI",
    blurb: "Match a person's mouth to a new voice track, so a clip can say a new line or speak another language.",
    category: "characters",
    phase: 2,
    cover: cover("AI LIP", "SYNC", "orange", 6),
  },
  {
    id: "ai-product-photography",
    title: "AI Product Photography Tutorial",
    blurb: "Turn one plain product photo into studio shots and lifestyle scenes for your store, with the label and shape kept the same.",
    category: "product",
    phase: 2,
    cover: cover("AI PRODUCT", "PHOTOS", "dark", 1),
  },
  {
    id: "shopify-product-videos",
    title: "How to Make Product Videos for a Shopify Store With AI",
    blurb: "Make product page videos and social ads for every product in a store, starting from the product photos you already have.",
    category: "product",
    phase: 2,
    cover: cover("SHOPIFY", "PRODUCT VIDEOS", "orange", 5),
  },
  {
    id: "ai-short-film",
    title: "How to Make an AI Short Film (Full Tutorial)",
    blurb: "From a one-line idea to a finished short film: write the scenes, keep the characters consistent and generate every shot.",
    category: "creator",
    phase: 2,
    cover: cover("AI SHORT", "FILM", "dark", 4),
  },
  {
    id: "ai-music-video",
    title: "How to Make an AI Music Video",
    blurb: "Turn a song into a music video with AI: plan the scenes to the beat, generate the shots and cut them to the music.",
    category: "creator",
    phase: 2,
    cover: cover("AI MUSIC", "VIDEO", "orange", 2),
  },
];

export const TRAILER = VIDEOS.find((v) => v.id === "trailer")!;
export const videoOf = (slug: string) => VIDEOS.find((v) => v.slug === slug);
export const watchUrl = (v: TutorialVideo) => (v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : undefined);
export const thumbUrl = (v: TutorialVideo) => (v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/maxresdefault.jpg` : v.poster);
/** 页面上能看这条视频了(YouTube 已发布，或先放了 BuzzVideo 上的 mp4) */
export const hasVideo = (v: TutorialVideo) => !!(v.youtubeId || v.videoUrl);
export const embedUrl = (v: TutorialVideo) => (v.youtubeId ? `https://www.youtube-nocookie.com/embed/${v.youtubeId}` : undefined);
/** 3:07 这种显示用时长 */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
/** 结构化数据用的 ISO 8601 时长：PT3M7S */
export const isoDuration = (s: number) => `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S`;
export const CHANNEL_URL = "https://www.youtube.com/@buzzvideo";

/** 已发布视频的 VideoObject(发布日期、时长、封面都齐了才输出，否则 Google 会判为无效) */
export function videoLd(v: TutorialVideo, pageUrl: string) {
  if (!v.youtubeId || !v.published || !v.duration) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.blurb,
    thumbnailUrl: [thumbUrl(v)],
    uploadDate: v.published,
    duration: isoDuration(v.duration),
    embedUrl: embedUrl(v),
    contentUrl: watchUrl(v),
    url: pageUrl,
    publisher: { "@type": "Organization", name: "BuzzVideo", url: "https://buzzvideo.ai" },
    ...(v.chapters?.length
      ? {
          hasPart: v.chapters.map(([t, name], i) => ({
            "@type": "Clip",
            name,
            startOffset: t,
            endOffset: v.chapters![i + 1]?.[0] ?? v.duration,
            url: `${watchUrl(v)}&t=${t}s`,
          })),
        }
      : {}),
  };
}
