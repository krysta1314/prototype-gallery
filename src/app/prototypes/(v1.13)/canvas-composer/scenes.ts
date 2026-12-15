/* 画布上的节点和各个演示状态。素材都是 BuzzVideo 生成过的(虚构品牌 LUMEA),没有新生成。 */

import { AVATARS as PEOPLE } from "../../(v1.12)/video-gen-modes/app/samples";
import { MEDIA } from "../../(v1.12.2)/feedback-fixes/kit";
import type { SceneProps } from "./CanvasApp";
import { newDraft, type Asset, type Draft, type Kind } from "./data";

export type CNode = { id: string; media: Kind; title: string; x: number; y: number; asset?: Asset; ratio?: string; small?: boolean; status?: "busy"; draft?: Draft };

const MP3 = "https://assets.presslogic.com/aigc/tasks/audios/11fb762a-09f0-477c-a759-b9e4b72b65c8/2026-12-09/6ba915b9-0478-400d-b40a-4c2c12ab8347.mp3";
const A = (id: string, kind: Asset["kind"], name: string, url: string, secs?: number): Asset => ({ id, kind, name, url, secs });

export const LIBRARY: Asset[] = [
  A("l1", "image", "Serum on marble", MEDIA.serum1),
  A("l2", "image", "Serum with blossoms", MEDIA.serum2),
  A("l3", "image", "Serum by the window", MEDIA.serum3),
  A("l4", "image", "Serum in morning light", MEDIA.serum4),
  A("l5", "image", "Pink serum", MEDIA.serumSquare),
  A("l6", "video", "Red jacket globe", MEDIA.snow, 8),
  A("l7", "video", "Night routine", MEDIA.ugc2, 15),
  A("l8", "audio", "Summer pop track", MP3, 30),
];
/* 数字人库:沿用 v1.12 原型里的几张人像 */
export const AVATARS: Asset[] = PEOPLE.map((p, i) => A(p.id, "image", `Avatar ${i + 1}`, p.url));
export const RESULT: Record<Kind, Asset> = { video: A("r", "video", "New video", MEDIA.ugc2, 15), image: A("r", "image", "New image", MEDIA.serum3), audio: A("r", "audio", "New track", MP3, 30) };

const at = (id: string, a: Asset): Asset => ({ ...a, id: `n-${id}`, nodeId: id });
const serum = A("", "image", "Pink serum", MEDIA.serumSquare);
const hero = A("", "image", "Serum with blossoms", MEDIA.serum2);
const ugc = A("", "video", "Creator review", MEDIA.ugc1, 15);

const REFS = [at("i1", serum), at("i2", hero), at("v1", ugc)];
const PROMPT = "She picks up @Image1 from the marble counter, holds it to camera, and says it's the only serum she finishes every time. Keep the framing of @Video1.";

const img1: CNode = { id: "i1", media: "image", title: "Pink serum", x: 100, y: 130, asset: at("i1", serum), ratio: "1:1" };
const img2: CNode = { id: "i2", media: "image", title: "Image Generator", x: 110, y: 440, asset: at("i2", hero), ratio: "9:16", draft: newDraft("image", { model: "nano-banana-2-1", ratio: "9:16", res: "2K", prompt: "A pink glass serum bottle on a sunlit marble counter, pink blossoms behind it, soft morning light." }) };
const vid1: CNode = { id: "v1", media: "video", title: "Creator review", x: 420, y: 130, asset: at("v1", ugc), ratio: "9:16", draft: newDraft("video", { model: "seedance-2-5", secs: 15, prompt: "Selfie video in a bathroom. She shows the serum and talks to camera." }) };
const vid2 = (over: Partial<Draft> = {}): CNode => ({ id: "v2", media: "video", title: "Video Generator", x: 740, y: 130, draft: newDraft("video", { model: "seedance-2-5", secs: 8, refs: REFS, prompt: PROMPT, ...over }) });
const aud: CNode = { id: "a1", media: "audio", title: "Audio Generator", x: 1120, y: 130, draft: newDraft("audio", { prompt: "This is the only serum I finish every time. Two drops, every morning, and my skin stays calm all day." }) };

/* 默认画布:左边两个上传的素材,右边图片 / 视频 / 音频三种生成节点并排、底部对齐(输入框在下方,不会盖住旁边的节点) */
export const START: CNode[] = [
  { ...img1, x: 100, small: true },
  { ...vid1, x: 100, y: 310, small: true, draft: undefined },
  { id: "gi", media: "image", title: "Image Generator", x: 400, y: 130, draft: newDraft("image", { model: "nano-banana-3", ratio: "4:5", res: "2K", refs: [at("i1", serum)], prompt: "The serum from @Image1 on wet stone, water splashing around it, hard sunlight." }) },
  { ...vid2({ refs: [at("i1", serum), at("v1", ugc)] }), x: 690 },
  { ...aud, id: "ga", x: 1110, y: 180 },
];
const withV = (over: Partial<Draft> = {}) => [img1, img2, vid1, vid2(over), aud];
const withI = (over: Partial<Draft> = {}): CNode[] => [img1, vid1, { ...img2, id: "i3", title: "Image Generator", x: 740, y: 130, ratio: undefined, asset: undefined, draft: newDraft("image", { model: "nano-banana-3", ratio: "4:5", res: "2K", refs: [at("i1", serum)], prompt: "The serum from @Image1 on wet stone, water splashing around it, hard sunlight.", ...over }) }];
const withA = (over: Partial<Draft> & { model?: string } = {}): CNode[] => [img1, vid1, { ...aud, x: 720, y: 150, draft: newDraft("audio", { prompt: aud.draft!.prompt, ...over }) }];
const many = Array.from({ length: 12 }, (_, i) => ({ ...LIBRARY[i % 5], id: `m${i}` }));

export type State = { id: string; label: string; scene: SceneProps };
export type Item = { id: string; module: string; title: string; states: State[]; feature: string[]; edge: string[] };

export const MODULES = [
  { key: "video", label: "视频节点", color: "#D9480F" },
  { key: "ref", label: "参考素材", color: "#2F5BD3" },
  { key: "other", label: "图片 / 音频节点", color: "#5B46B2" },
  { key: "bad", label: "异常情况", color: "#B42318" },
  { key: "why", label: "现状与即梦对照", color: "#067647" },
];

export const ITEMS: Item[] = [
  {
    id: "overview",
    module: "video",
    title: "输入框总览",
    states: [
      { id: "image", label: "图片节点", scene: { selected: "gi" } },
      { id: "video", label: "视频节点", scene: { selected: "v2" } },
      { id: "audio", label: "音频节点", scene: { selected: "ga" } },
      { id: "empty", label: "新节点(空)", scene: { nodes: withV({ refs: [], prompt: "", model: "wan-3-0-prime", secs: 5 }) } },
      { id: "result", label: "已生成的节点", scene: { nodes: withV(), selected: "v1" } },
    ],
    feature: [
      "以 UAT 现有界面为底：节点、外框、参考格、prompt、积分、生成按钮都不变，只改底部那颗「模型 · 模式 · 比例 · 清晰度 · 时长」按钮。",
      "那颗按钮拆成几颗：模型、模式、比例和清晰度、时长、声音，点哪个只开哪个。模型特有的重要设置（Background、Enhance、Reasoning、Multi-shot、Speed、Emotion 等）也各占一颗，照即梦只写当前值，不写标题，例如 Auto background、Medium thinking、1× speed；标题在弹层里。选项少的弹层用分段按钮，多的用列表。一行放不下就换到第二行。原来的 Model Settings 大弹层去掉。",
      "画布上有图片、视频、音频三种生成节点，点哪个就打开对应的输入框。三种共用一套，只是参数不同。",
      "输入框固定在节点下方。下方放不下时画布自动往上移（必要时缩小一点），不再翻到节点上方，也不会压住节点工具条。",
      "输入框大小不随画布缩放变化，宽 720px（UAT 是 640px，加宽后大多数模型的参数一行放得下）。prompt 随内容长高，最多 5 行；右上角可以展开成大输入区。",
      "弹层优先往下开，不盖住节点和 prompt；下面放不下才往上开。模型列表最高，通常往上开。",
      "右侧积分和悬停明细（1 × 单价、剩余积分）沿用 UAT，改任何参数都实时更新。⌘ + Enter 直接生成。",
      "点空白处或按 Esc 关闭输入框；弹层开着时，Esc 先关弹层。",
    ],
    edge: [
      "没写 prompt、也没有任何素材：生成按钮置灰。",
      "生成中：按钮转圈，不能重复提交，参数和 prompt 还能继续改。",
      "窗口很窄时，输入框左右夹在画布范围内，不会被切掉。",
    ],
  },
  {
    id: "model",
    module: "video",
    title: "选模型",
    states: [
      { id: "open", label: "打开列表", scene: { nodes: withV(), open: "model" } },
      { id: "one", label: "只有一种模式的模型", scene: { nodes: withV({ model: "kling-3-0", mode: "frames", first: at("i1", serum), last: at("i2", hero), ratio: "9:16", res: "1080p", prompt: "The bottle turns slowly as blossoms open behind it." }) } },
    ],
    feature: [
      "模型列表顶部可以搜索，按公司分组。每行是 logo、名称、一句说明，右边是积分。视频和音效写每秒多少 credits，按当前清晰度算，悬停卡片写同一个数；图片、配音、音乐写生成一次多少。总价看输入框右下角。",
      "打开时自动滚到当前模型。鼠标停一下，右边出现 v1.12.2 做好的模型卡（示例、能做什么、适合什么）。",
      "模型清单来自 UAT 当前启用的模型：视频 20、图片 18、音频 13。新上的模型自动进列表。",
      "换模型时保留 prompt 和素材。新模型不支持的设置自动换成它的默认值，不出文字提示，只让改动的那颗按钮底色浅橙几秒。",
    ],
    edge: ["搜不到：显示 No models match “关键词”。", "模型只有一种模式（Kling 3.0、FLUX 3 Max Video）：模式只显示文字，不给下拉箭头。"],
  },
  {
    id: "size",
    module: "video",
    title: "比例、清晰度、时长",
    states: [
      { id: "size", label: "比例和清晰度", scene: { nodes: withV(), open: "size" } },
      { id: "secs", label: "时长", scene: { nodes: withV(), open: "secs" } },
      { id: "steps", label: "固定档位的时长", scene: { nodes: withV({ model: "gemini-omni-flash", refs: REFS.slice(0, 2), prompt: "Slow push in on @Image1 as the light shifts." , res: "720p" }), open: "secs" } },
      { id: "enhance", label: "Wan 的 Enhance", scene: { nodes: withV({ model: "wan-3-0-prime" }), open: "x:enhance" } },
      { id: "shots", label: "Kling 的分镜", scene: { nodes: withV({ model: "kling-4-0", refs: REFS.slice(0, 2), ratio: "9:16", secs: 9, extra: { shots: "custom" }, shots: [{ id: "s1", prompt: "She picks the serum up from the marble counter", secs: 3 }, { id: "s2", prompt: "Close up, two drops fall onto her fingertips", secs: 2 }, { id: "s3", prompt: "She smiles at the camera and holds up the bottle", secs: 4 }] }) } },
    ],
    feature: [
      "比例和清晰度放同一个弹层。比例带真实形状的小图标，一次全部看到，多了自动换行，不用横向滚动。",
      "时长照即梦：粗条滑块带刻度 + 灰底数字框。刻度从 0 开始，拖不到模型最短时长以下。支持自动时长的模型多一个 Auto 开关。",
      "只有固定几档的模型（Gemini Omni Flash：4 / 6 / 8 / 10 秒）直接给分段按钮。",
      "改比例不会改变画布上节点的尺寸。没生成的节点尺寸固定（图片方形、视频 16:9），生成后才按成片比例显示。",
      "GPT 图片的 low–max 叫 Quality，其余叫 Resolution。",
      "Kling 选 Multi-shot › Custom 后，prompt 换成分镜列表，每段写一句并设秒数，总时长自动相加，时长按钮不能单独改。",
      "模式会影响可选项，照接口规则走：例如 Seedance 2.5 放了首尾帧后比例跟着图走，不再显示比例；FLUX 3 Video 编辑时没有任何设置。",
    ],
    edge: ["时长输入超出范围：改成最近的可用值，并写明这个模型能做几秒到几秒。", "没有清晰度选项的模型：弹层只有比例；比例跟随画面的模式：只有清晰度。", "分镜总时长超出范围，或 Kling 3.0 系列超过 6 段：写明原因，不能生成。"],
  },
  {
    id: "mode",
    module: "video",
    title: "生成模式",
    states: [
      { id: "menu", label: "切换模式", scene: { nodes: withV(), open: "mode" } },
      { id: "frames", label: "First & Last Frame 首尾帧", scene: { nodes: withV({ mode: "frames", first: at("i1", serum), last: at("i2", hero), prompt: "The camera drifts back as morning light fills the room." }) } },
      { id: "keyframes", label: "Keyframes", scene: { nodes: withV({ model: "minimax-h3-max", mode: "keyframes", first: at("i1", serum), middle: [{ ...LIBRARY[2], id: "k2" }], last: at("i2", hero), res: "768P", prompt: "The bottle glides from frame to frame in one move." }) } },
      { id: "edit", label: "Edit Video 编辑视频", scene: { nodes: withV({ mode: "edit", source: at("v1", ugc), refs: [at("i1", serum)], prompt: "Replace the bottle in her hand with the one in @Image1." }) } },
      { id: "extend", label: "Extend Video 延长视频", scene: { nodes: withV({ mode: "extend", source: at("v1", ugc), refs: [], prompt: "" }), open: "secs" } },
    ],
    feature: [
      "模式菜单只列当前模型支持的模式，每种一句话说明。",
      "参考区跟着模式变：首尾帧是两个位置 + 互换按钮，放好图后只显示图，悬停才出现 First frame / Last frame；Keyframes 可以在中间加帧；编辑和延长先放要处理的视频。",
      "切换模式时素材跟着走：参考里的前两张图自动填进首帧和尾帧，第一条视频自动填进要编辑 / 延长的视频。切回 Omni Reference，原来的参考还在。",
      "模式名用全称，和模型卡一致：Omni Reference（全能参考）、First & Last Frame（首尾帧）、Keyframes（多帧）、Edit Video（编辑视频）、Extend Video（延长视频）。UAT 现在是 Omni、Frames、Edit、Extend 这几个缩写。",
      "Edit Video 不显示比例和时长，结果跟原视频一致。Extend Video 的时长显示成 +8s，表示在原视频后面再加几秒。",
    ],
    edge: ["编辑和延长没放视频：生成按钮置灰，不显示积分。", "首尾帧只放一张也能生成。"],
  },
  {
    id: "add",
    module: "ref",
    title: "添加参考",
    states: [
      { id: "menu", label: "四种来源", scene: { nodes: withV({ refs: [], prompt: "" }), open: "add-refs" } },
      { id: "web", label: "URL / Doc", scene: { nodes: withV({ refs: [], prompt: "", model: "wan-3-0-prime" }), open: "web" } },
      { id: "pick", label: "从画布选", scene: { nodes: withV({ refs: [at("i1", serum)] }), pick: "refs" } },
      { id: "many", label: "参考很多", scene: { nodes: withV({ refs: many, prompt: "Quick cuts between every bottle, ending on @Image12." }) } },
    ],
    feature: [
      "点「+」的四种来源沿用 UAT：Local Upload、Assets（可多选）、Avatar Library、Select from canvas。",
      "URL / Doc 沿用 UAT，只在 Wan 3.0 和 Wan 3.0 Prime 的 Omni Reference 里出现，网页和文档二选一。",
      "从画布选时输入框收起，能选的节点保持清晰，其他变淡。点一下加入并标序号，再点一下取消，Done 或 Esc 结束。不会新建节点，会自动连线。",
      "首帧、尾帧、源视频只要一个，点中就自动返回输入框。",
      "参考超过两排时在区域内上下滚动，不会把输入框撑得很高。",
    ],
    edge: ["某种素材到上限：不能再选这一种；全部到上限时「+」消失。", "一次上传太多：加到上限为止，并说明加了几个、没加几个。"],
  },
  {
    id: "mention",
    module: "ref",
    title: "@ 引用素材",
    states: [{ id: "open", label: "打开引用列表", scene: { nodes: withV(), open: "mention" } }],
    feature: [
      "在 prompt 里输入 @，弹出参考列表，上下键选、Enter 插入。",
      "缩略图左下角的序号和 @Image1 对得上，prompt 里的引用和正文同色，不加底色。",
      "删掉一个参考后，后面的编号自动往前补，prompt 里的引用一起改，不会指错图。",
      "First & Last Frame、Keyframes、Extend Video 不需要引用，输入 @ 不弹列表。",
    ],
    edge: ["被引用的参考删掉了：prompt 里对应的 @ 一起去掉。", "切到不支持引用的模式：已写的 @Image1 保留为普通文字；切回来恢复引用。"],
  },
  {
    id: "image",
    module: "other",
    title: "图片节点",
    states: [
      { id: "filled", label: "已填写", scene: { nodes: withI(), selected: "i3" } },
      { id: "bg", label: "透明背景", scene: { nodes: withI({ extra: { background: "transparent" } }), selected: "i3", open: "x:background" } },
      { id: "ratio", label: "比例很多的模型", scene: { nodes: withI(), selected: "i3", open: "size" } },
      { id: "quality", label: "GPT 画质档", scene: { nodes: withI({ model: "gpt-image-2-6-sunburst", res: "High", ratio: "4:5" }), selected: "i3", open: "size" } },
      { id: "model", label: "图片模型列表", scene: { nodes: withI(), selected: "i3", open: "model" } },
    ],
    feature: ["和视频节点同一个输入框，只是参数不同：模型、比例和清晰度，再加模型自己的设置。", "Background（Auto / Transparent / Opaque）只在支持的模型出现：Nano Banana 3、GPT-Image-2.6 和 GPT Image 2.5 的 Sunburst / Flare、Seedream 5.5；Seedream 5.0 Pro 只有 Opaque / Transparent。", "GPT-Image-2.6 还有 Reasoning，Nano Banana 3 有 Thinking，Grok Imagine 2.0 有 Quality。", "参考只收图片，上限跟着模型走（3 到 16 张）。", "14 到 16 个比例也一次看全。"],
    edge: ["没有清晰度的模型（Nano Banana、Nano Banana 2 Lite、Muse Image）：按钮只显示比例。", "Seedream 5.0 Pro 选 Transparent 要正好 1 张参考图，多了或没有都提示。", "Qwen Image 3.0 比例选 Auto 时不能选清晰度。"],
  },
  {
    id: "audio",
    module: "other",
    title: "音频节点",
    states: [
      { id: "filled", label: "配音", scene: { nodes: withA(), selected: "a1" } },
      { id: "blank", label: "空白配音", scene: { nodes: withA({ prompt: "" }), selected: "a1" } },
      { id: "voice", label: "选声音", scene: { nodes: withA(), selected: "a1", open: "voice" } },
      { id: "emotion", label: "选情绪", scene: { nodes: withA(), selected: "a1", open: "x:emotion" } },
      { id: "more", label: "少用的设置", scene: { nodes: withA(), selected: "a1", open: "more" } },
      { id: "type", label: "切换类型", scene: { nodes: withA(), selected: "a1", open: "type" } },
      { id: "music", label: "音乐", scene: { nodes: withA({ model: "elevenlabs-music-v2-5", prompt: "Upbeat summer pop, plucky synths, 120 bpm, no vocals." }), selected: "a1", open: "secs" } },
      { id: "lyrics", label: "带歌词的音乐", scene: { nodes: withA({ model: "minimax-music-3", prompt: "Dreamy indie pop, soft female vocals, slow build", lyrics: "Two drops in the morning light\nEverything is soft and bright" }), selected: "a1" } },
      { id: "sfx", label: "音效", scene: { nodes: withA({ model: "elevenlabs-sound-effects-v3", prompt: "Glass dropper tapping a bottle, close up." }), selected: "a1" } },
    ],
    feature: [
      "最前面是类型按钮，沿用 UAT：Voiceover、Music、Sound Effects。切类型后模型换成这一类的默认模型，已写的内容保留。",
      "配音选声音；音乐选时长，Mureka 选 Song 或 Instrumental；音效选时长、Prompt influence 和是否循环。MiniMax Music 3 必须写歌词，Mureka 的 Song 可写可不写。",
      "选声音打开产品现有的 Select or add a voice 弹窗。",
      "常用的前置成按钮，直接看到当前值：MiniMax 是 Speed、Emotion、Language；ElevenLabs 是 Stability、Similarity、Subtitles；Seed Audio 是 Speed、Pitch、Subtitles。",
      "少用的（Volume、Pitch、采样率、码率、声道等）收进最后一颗按钮，按钮上写当前格式，例如 MP3 · 32 kHz。",
      "声音名单跟着模型换：MiniMax、ElevenLabs、Gemini、Kling 各用自己的；Seed Audio 没有预置声音，不显示声音按钮。",
      "空白配音节点的 4 个例子（Product intro 等）和字数统计沿用 UAT，点例子直接填进去。",
      "能收参考的音频模型才显示「+」（UAT 里看到的是 MiniMax Speech 2.8 HD 和 Lyria 3.5）。",
    ],
    edge: ["没有报价数据的音频模型先不显示积分，开发接定价接口后补上。", "声音的风格归类和 4 个例子的正文是示意，实际用线上的。", "超过字数上限：字数变红，不能生成。上限照接口，每个模型不同（MiniMax 配音 10000、ElevenLabs 5000、Kling TTS 500、音效 450）。"],
  },
  {
    id: "errors",
    module: "bad",
    title: "超限、积分不够、换模型",
    states: [
      { id: "over", label: "参考超上限", scene: { nodes: withV({ model: "gemini-omni-flash", refs: [...many.slice(0, 6), at("v1", ugc)], prompt: "Quick cuts between every bottle." }) } },
      { id: "credits", label: "积分不够(点生成看提示)", scene: { nodes: withV({ secs: 20, res: "1080p" }), balance: 120 } },
      { id: "audio", label: "只放了音频", scene: { nodes: withV({ model: "seedance-2-0", refs: [LIBRARY[7]], prompt: "A dancer moves to @Audio1." }) } },
      { id: "source", label: "编辑缺源视频", scene: { nodes: withV({ mode: "edit", source: undefined, refs: [], prompt: "Change the jacket to blue." }) } },
    ],
    feature: [
      "换到收得更少的模型时，素材不会被自动删掉。超出的几个标红，写明要去掉几个，去掉后才能生成。",
      "积分不够时积分数字变红。点生成不会扣费，直接写明需要多少、现有多少，并给 Get credits 入口。",
      "换模型试一下：在任意视频状态里把 Seedance 2.5 换成 Kling 3.0，可以看到模式自动切换，改动的按钮浅橙几秒。",
    ],
    edge: ["Seedance 2.0 系列只放音频不能生成，提示要配一张图或一条视频。", "错误文字只在真的违规时出现；没填完只是按钮置灰，不报错。"],
  },
  { id: "why", module: "why", title: "为什么这样改", states: [], feature: [], edge: [] },
];
