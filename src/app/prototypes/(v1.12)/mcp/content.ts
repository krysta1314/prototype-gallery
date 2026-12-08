/* MCP 落地页的文案数据:轮播卡、FAQ、连接地址。
   单独放一个普通模块(不带 "use client"),这样服务端的 page.tsx 能拿同一份数据生成结构化数据,
   页面上看到的和搜索引擎 / AI 读到的永远是同一份。 */

export const MCP_URL = "https://webapi.buzzvideo.ai/mcp";

export type ShowcaseItem = {
  name: string;
  d: string;
  prompt: string;
  /** 实际生成用的模型(按工程文件夹里的生成参数核对,2026-12-08),页面「Made with」和结构化数据都用它 */
  models: string[];
  vid: string;
  thumb: string;
  isNew?: boolean;
  poster?: boolean;
};

export const SHOWCASE: ShowcaseItem[] = [
  {
    // 图片卡:一张时尚大片(GPT Image 2.5 Sunburst 生成),海报字是后期叠的,夹在背景和抠出来的人物之间
    name: "Generate image",
    models: ["GPT Image 2.5 Sunburst"],
    d: "Describe the shot and get a campaign-ready image back: the styling, the light and the colour palette, in one prompt.",
    prompt:
      "Create a high-fashion campaign photo: a model in a butter-yellow trapeze mini dress with a black bow at the back, laughing as she runs along the clifftop grass in front of the white chalk cliffs of the English coast, holding seven balloons in the same yellow as the dress. Candid mid-stride snapshot, soft coastal daylight, 85mm.",
    vid: "",
    thumb: "/prototypes/mcp/gen-image.jpg",
    poster: true,
  },
  {
    // 1080p 正片(Seedance 2.5),水蓝裙 + 眼睛穿入转场
    name: "Generate video",
    models: ["Seedance 2.5"],
    d: "Describe a scene and get a cinematic clip back, with real camera moves and natural motion, ready to cut.",
    prompt: "Generate a 15-second fashion film in four shots: a macro of a hazel eye reflecting a figure in an aqua gown on a dune; push through the eye into the scene as she strides across the sand, her train trailing far behind; a drone pull-back revealing the train as a blue river winding through the desert to the horizon; tourists on a ridge filming it on their phones.",
    vid: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/aeda5c4a-3836-4061-bdb1-49a3c090284d.mp4",
    thumb: "/prototypes/mcp/gen-video-thumb.jpg",
  },
  {
    // 同一个客厅空镜:1 条底片 + 6 次视频编辑(Seedance 2.5 Flash),后期按时间连续快切
    name: "Edit video",
    models: ["Seedance 2.5 Flash"],
    d: "Send a clip and say what to change: swap the furniture, restyle the room, replace a product or change the whole setting.",
    prompt: "Edit this living-room clip, one change at a time: swap the grey sofa for pink boucle, then cognac leather, then emerald velvet. Try checkerboard cushions, then mustard and terracotta. Finally turn the room into a glass garden conservatory full of plants. Keep the camera and the curtains exactly as they are.",
    vid: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388594520360542208.mp4",
    thumb: "/prototypes/mcp/edit-video-thumb.jpg",
  },
  {
    // 随手拍 → 广告大片:1 张原图 + 6 次图片编辑(Nano Banana 2),后期加「虚线选框 → 输入框打字 → 发送」动效,约 13 秒
    name: "Edit image",
    models: ["Nano Banana 2"],
    d: "Upload a photo and describe the change. Clear the clutter, swap the background or relight the scene in one message.",
    prompt: "Edit this phone photo of my perfume bottle into a fragrance ad: clear the kitchen clutter, then give me five looks — beige studio, water splash on black slate, citrus and orange blossom, desert at golden hour, emerald silk on a mirror plinth. Keep the bottle exactly the same.",
    vid: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388592945479081984.mp4",
    thumb: "/prototypes/mcp/edit-image-thumb.jpg",
  },
  {
    // 三条 9:16 秋日 vlog 片段(Seedance 2.5 Flash)并排成 16:9,黄色大字后期加
    name: "Generate shorts",
    models: ["Seedance 2.5 Flash"],
    d: "Turn one idea into scroll-stopping shorts with a hook, cuts and captions, sized for TikTok, Reels and Shorts.",
    prompt: "Make a cozy autumn \"a day in my life\" short in three vertical clips: 8 AM tea and a book in bed, 9 AM reading on a park bench in a trench coat and loafers, 10 AM walking down a street of yellow trees. Add the title and time stamps in soft yellow.",
    vid: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388586051796525056.mp4",
    thumb: "/prototypes/mcp/shorts-thumb.jpg",
  },
  {
    // podcast 数字人:定妆图(Nano Banana 2) + 配音(MiniMax Speech) → 对口型(MiniMax H3 Max talking avatar)
    name: "Generate avatar",
    models: ["Nano Banana 2", "MiniMax Speech 2.8 HD", "MiniMax H3 Max"],
    d: "Pick a face and a voice, paste a script, and get a presenter who says it to camera with natural lip sync.",
    prompt: "Create a podcast host avatar: a woman in her twenties with honey-blonde wavy hair and a charcoal blazer, sitting at a studio mic. Have her say: \"Welcome back to the show. Today we're talking about the one habit that completely changed how I work.\"",
    vid: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/94e62069-69a7-424d-9b3b-ad1238153f33.mp4",
    thumb: "/prototypes/mcp/avatar-thumb.jpg",
  },
  {
    // 街头试用 UGC:16:9 自拍铺满卡片(2026-12-08 Monica 不要竖屏加模糊底),Seedance 2.5 Flash 直出带口播
    name: "Generate UGC ads",
    models: ["Seedance 2.5 Flash"],
    d: "Upload a product and get a creator-style ad back. The presenter, the voiceover and the native feel are all generated for you.",
    prompt: "Create a 10-second 16:9 UGC-style selfie video for my burgundy half-moon shoulder bag: a girl in a leather jacket and wired earphones walks down a sunny street, lifts the bag up to the camera and says it fits everything and she's obsessed with the colour.",
    vid: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/37aeb223-9d5d-4495-a395-5290e764d0da.mp4",
    thumb: "/prototypes/mcp/ugc-thumb.jpg",
  },
  {
    // 霸总身份反转:服务员其实是董事长;16:9 电影感 + 后期加的英文台词字幕
    name: "Short drama",
    models: ["Seedance 2.5 Flash"],
    d: "Give a premise and get a short drama scene with consistent characters, spoken dialogue and a twist ending.",
    prompt: "Generate a 15-second short drama scene in a fine-dining restaurant: a wealthy guest humiliates a waitress, then the CEO walks in, bows to the waitress and calls her Madam Chairwoman. Cinematic 16:9, with English dialogue.",
    vid: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388593916212994048.mp4",
    thumb: "/prototypes/mcp/drama-thumb.jpg",
  },
];

export const FAQ = [
  { q: "Where does BuzzVideo MCP work?", a: "Claude (desktop and claude.ai), ChatGPT, and Grok Bot today. Any other MCP-compatible client works too: point it at the BuzzVideo connector URL and sign in." },
  { q: "How do I connect?", a: "In ChatGPT, find BuzzVideo in the Plugins Directory and click Add. In Grok Bot, install the app, then add the BuzzVideo plugin. In Claude, go to Customize, then Connectors, and paste the BuzzVideo connector URL. Either way you sign in once and stay connected." },
  { q: "Which models can I call?", a: "All of them. Video: Seedance 2.5, Seedance 2.0, Seedance 2.0 Mini, Seedance 2.0 Fast, HappyWan, HappyWan Prime, Kling 3.0, Gemini Omni Flash, MiniMax H3 Max, and MiniMax H3. Image: GPT Image 2.5 Sunburst, GPT Image 2.5 Flare, GPT-image-2, Nano Banana Pro, Nano Banana 2, Nano Banana 2 Lite, Nano Banana, Seedream 5.0 Pro, and Seedream 5.0 lite. Audio: Seed Audio 1.0. New models become available through the same connection." },
  { q: "How do I know which model is used?", a: "BuzzVideo picks a model that fits the request and names it in the reply. Ask for a specific one at any time and it uses that instead." },
  { q: "Can I generate video with audio?", a: "Yes. Ask for a clip with sound and BuzzVideo returns a video with a matched audio track. Seed Audio 1.0 can also generate voiceover or music on its own." },
  { q: "Can I use my own product photos?", a: "Yes. Attach an image in the chat and ask for a UGC ad, a product shot, or an animated version of it. The reference stays consistent across everything generated from it." },
  { q: "Can I run bulk operations?", a: "Yes. Batch requests like resizing a hero shot into every social format run in one message." },
  { q: "How long does a generation take?", a: "Images come back in seconds and most videos in a couple of minutes, depending on the model and length. The chat keeps working while a render is in progress." },
  { q: "Does my plan cover the MCP?", a: "MCP is not available on the Free plan. Starter, Pro, and Ultra subscribers get unlimited image and video generation with any AI model." },
  { q: "Do generations from chat use the same account?", a: "Yes. It is one BuzzVideo account: everything you generate from a chat client lands in the same library as the web app, with the same plan and limits." },
  { q: "Can I use what I generate commercially?", a: "Yes. Everything you generate is yours to use in ads, campaigns, and client work, with no extra licensing." },
  { q: "How is my data handled?", a: "Renders are tied to your account and follow the same privacy and retention rules as the BuzzVideo web app." },
];
