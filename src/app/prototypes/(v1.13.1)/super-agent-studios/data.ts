/* 四个工作室的数据：模板、工具、风格、人物、价格。数值照需求 #104 / #107 / #108 / #109,
   模板名按我们实际有的画面起，保证「名字说的就是画面里的」。 */

import { IMG, VID, type Vid } from "./media";

export type StudioId = "marketing" | "motion" | "hybrid" | "clone" | "3d" | "editor";
export type ModeId = "ad" | "clone" | "hybrid" | "highlights" | "explainer" | "editor" | "marketing" | "motion";

/* ---------- #104 自动分流 ---------- */

export const MODES: { id: ModeId; name: string; desc: string }[] = [
  { id: "ad", name: "Creative ad", desc: "A new ad from one line or a product" },
  { id: "clone", name: "Clone a viral video", desc: "Keep the structure, swap in your product" },
  { id: "hybrid", name: "Hybrid Reel Studio", desc: "Your footage plus the shots you're missing" },
  { id: "highlights", name: "Long video to highlights", desc: "Cut a long recording into short clips" },
  { id: "explainer", name: "Narrated explainer", desc: "A topic, a script and a voice" },
  { id: "marketing", name: "Marketing Studio", desc: "Listing images and product ads" },
  { id: "motion", name: "Motion Studio", desc: "Motion graphics, logo and text animation" },
  { id: "editor", name: "Edit it myself", desc: "Open the timeline and cut by hand" },
];
export const MODE = Object.fromEntries(MODES.map((m) => [m.id, m])) as Record<ModeId, (typeof MODES)[number]>;

/** 首页输入框的示例，也是评审场景用的输入 */
export const EXAMPLES = [
  "A 15s morning-light ad for my vitamin C serum",
  "A logo animation that opens every video we post",
  "A full Amazon image set for this bottle",
  "Make one like this: https://www.tiktok.com/@shop/video/7431",
];

export type Attach = { kind: "image" | "video" | "long"; name: string; thumb: string };

/** 按输入内容判断路径。顺序就是优先级：先看明确的动效词，再看电商 / 换货，再看链接和素材 */
export function routeOf(text: string, files: Attach[]): { mode: ModeId; why: string } | null {
  const t = text.trim().toLowerCase();
  if (!t && !files.length) return null;
  const link = /https?:\/\/|tiktok\.com|instagram\.com|youtu/.test(t);
  if (/\b(motion|animation|animated|animate|kinetic|intro|opener)\b|logo anim/.test(t)) return { mode: "motion", why: "you asked for motion or animation" };
  if (/image set|listing|white background|product photo|remake this ad|swap the product|amazon|shopify|shopee/.test(t)) return { mode: "marketing", why: "it's a product listing or ad job" };
  if (files.some((f) => f.kind === "long") || /highlight|podcast|webinar|long video/.test(t)) return { mode: "highlights", why: "you have a long recording to cut down" };
  if (link || /viral|clone|like this video/.test(t)) return { mode: "clone", why: link ? "you pasted a video link to follow" : "you want to follow a video that already works" };
  if (files.some((f) => f.kind === "video")) return { mode: "hybrid", why: "you added your own footage" };
  if (/\b(edit|trim|timeline)\b.*\b(myself|by hand|manually)\b|open the editor/.test(t)) return { mode: "editor", why: "you want to cut it yourself" };
  if (/explain|how .* works|history of|what is|why do/.test(t)) return { mode: "explainer", why: "you gave a topic to explain" };
  return { mode: "ad", why: "you described a new ad idea" };
}

/** 非工作室路径的方案：每一镜的内容和价格。批准前不扣积分 */
export type Beat = { t: string; title: string; desc: string; cr: number; img: string };
export const PLANS: Record<"ad" | "clone" | "highlights" | "explainer", { title: string; sum: string; beats: Beat[] }> = {
  ad: {
    title: "Sunlit serum, 15s",
    sum: "15s · 9:16 · Seedance 2.5 · English voiceover",
    beats: [
      { t: "0–4s", title: "Hook", desc: "She holds the bottle up to the morning light and turns it slowly.", cr: 168, img: IMG.serumHand },
      { t: "4–10s", title: "Use", desc: "Close-up at the sink, two drops pressed into the cheek.", cr: 252, img: IMG.face },
      { t: "10–15s", title: "End card", desc: "Bottle on an orange set, product name and Shop now in the empty top third.", cr: 210, img: IMG.serumHero },
    ],
  },
  clone: {
    title: "Same structure, your product",
    sum: "10s · 9:16 · follows the hook, pacing and cuts of the link",
    beats: [
      { t: "0–3s", title: "Impossible opener", desc: "Elevator doors slide open and your product pours out.", cr: 126, img: VID.lift.poster },
      { t: "3–7s", title: "Reaction", desc: "Passers-by stop and film it on their phones.", cr: 168, img: VID.friends.poster },
      { t: "7–10s", title: "Payoff", desc: "One can lands upright in front of the lens.", cr: 126, img: IMG.volta },
    ],
  },
  highlights: {
    title: "3 clips from 42 minutes",
    sum: "3 clips · 9:16 · captions on · cut from your recording",
    beats: [
      { t: "04:12", title: "The strongest claim", desc: "“We cut our edit time from two days to one afternoon.” 28s", cr: 8, img: IMG.avNia },
      { t: "17:40", title: "The live demo", desc: "Product on screen from start to finish. 41s", cr: 8, img: VID.unboxPods.poster },
      { t: "33:05", title: "The question everyone asks", desc: "Price and who it's for, answered in one take. 35s", cr: 8, img: IMG.avLena },
    ],
  },
  explainer: {
    title: "Why coffee tastes the way it does",
    sum: "30s · 16:9 · narrated · captions on",
    beats: [
      { t: "0–8s", title: "The bean", desc: "Cutaway of a raw bean turning inside the roaster.", cr: 120, img: VID.bean.poster },
      { t: "8–20s", title: "The roast", desc: "Moisture leaves, sugars brown, the shell cracks.", cr: 180, img: VID.espresso.poster },
      { t: "20–30s", title: "The cup", desc: "Steam rises from a fresh cup while the voice wraps up.", cr: 150, img: VID.milk.poster },
    ],
  },
};

/* ---------- #107 Marketing Studio ---------- */

export type MStyle = { id: string; name: string; cover: string; vid?: Vid };
export const M_STYLES: MStyle[] = [
  { id: "general", name: "General", cover: IMG.serumHero },
  { id: "drama", name: "Selling short drama", cover: VID.london.poster, vid: VID.london },
  { id: "photo", name: "Photo to motion", cover: VID.orbit.poster, vid: VID.orbit },
  { id: "talk", name: "Talking recommendation", cover: VID.ugcA.poster, vid: VID.ugcA },
  { id: "creator", name: "Creator selling", cover: VID.ugcB.poster, vid: VID.ugcB },
  { id: "brand", name: "Brand film", cover: VID.dune.poster, vid: VID.dune },
  { id: "tvc", name: "Product TVC", cover: VID.shoeAd.poster, vid: VID.shoeAd },
  { id: "asmr", name: "Squishy ASMR", cover: VID.lift.poster, vid: VID.lift },
  { id: "spin", name: "360° product spin", cover: VID.tumblerTurn.poster, vid: VID.tumblerTurn },
  { id: "detail", name: "Detail close-ups", cover: VID.ring.poster, vid: VID.ring },
  { id: "made", name: "How it's made", cover: VID.espresso.poster, vid: VID.espresso },
  { id: "orbit", name: "Ingredients orbit", cover: VID.burger.poster, vid: VID.burger },
  { id: "unbox", name: "Unboxing", cover: VID.unboxJar.poster, vid: VID.unboxJar },
  { id: "scene", name: "Scene switch", cover: VID.mist.poster, vid: VID.mist },
];

export type Product = { id: string; name: string; img: string; from: "Brand Kit" | "Shopify" | "Upload"; note: string };
export const PRODUCTS: Product[] = [
  { id: "serum", name: "LUMEA Glow Serum", img: IMG.serumWhite, from: "Brand Kit", note: "15% Vitamin C · 30 ml" },
  { id: "sun", name: "MOSSA Sun SPF 50", img: IMG.mossa, from: "Brand Kit", note: "50 ml tube" },
  { id: "cleanser", name: "Mossa Cleanser", img: IMG.mossaShelf, from: "Brand Kit", note: "Pump bottle" },
  { id: "volta", name: "VOLTA Energy", img: IMG.volta, from: "Shopify", note: "473 ml can" },
  { id: "bag", name: "Butter Shoulder Bag", img: IMG.bag, from: "Shopify", note: "Small · Butter" },
  { id: "tumbler", name: "Steel Tumbler", img: IMG.tumbler, from: "Shopify", note: "20 oz" },
  { id: "matcha", name: "Kumo Matcha", img: IMG.matcha, from: "Shopify", note: "Ceremonial · 30 g" },
  { id: "coat", name: "Camel Wool Coat", img: IMG.coat, from: "Upload", note: "coat-front.png" },
  { id: "perfume", name: "Amber Eau de Parfum", img: IMG.perfume, from: "Upload", note: "perfume.jpg" },
  { id: "can", name: "POMELO Yellow", img: "/prototypes/super-agent-studios/can-yellow.jpg", from: "Upload", note: "can-yellow.jpg" },
  { id: "shoe", name: "Coral Runner", img: IMG.sneaker, from: "Upload", note: "runner-side.jpg" },
];
export const PRODUCT = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<string, Product>;

export type AvatarT = { id: string; name: string; img: string; tab: "avatars" | "subjects"; owner: "official" | "mine"; until?: string; expired?: boolean };
export const AVATARS: AvatarT[] = [
  { id: "maya", name: "Maya", img: IMG.avMaya, tab: "avatars", owner: "official" },
  { id: "ana", name: "Ana", img: IMG.avAna, tab: "avatars", owner: "official" },
  { id: "lena", name: "Lena", img: IMG.avLena, tab: "avatars", owner: "official" },
  { id: "chloe", name: "Chloe", img: IMG.avChloe, tab: "avatars", owner: "official" },
  { id: "nia", name: "Nia", img: IMG.avNia, tab: "avatars", owner: "official" },
  { id: "yuna", name: "Yuna", img: IMG.avYuna, tab: "avatars", owner: "official" },
  { id: "rosa", name: "Rosa · our founder", img: IMG.avRosa, tab: "avatars", owner: "mine", until: "Mar 31, 2027" },
  { id: "zoe", name: "Zoe · fall campaign", img: IMG.avZoe, tab: "avatars", owner: "mine", until: "Dec 1, 2026", expired: true },
  { id: "toy", name: "Boba mascot", img: VID.toy.poster, tab: "subjects", owner: "mine" },
  { id: "purifier", name: "Nimbus purifier", img: IMG.purifier, tab: "subjects", owner: "mine" },
];
export const AVATAR = Object.fromEntries(AVATARS.map((a) => [a.id, a])) as Record<string, AvatarT>;

export const M_VIDEO_MODELS = [
  { value: "sd25", label: "Seedance 2.5", hint: "Best for people and products together" },
  { value: "kling", label: "Kling 4.0", hint: "Strong camera moves" },
  { value: "wan", label: "HappyWan", hint: "Up to 45s in one take" },
] as const;
export const M_IMAGE_MODELS = [
  { value: "nb3", label: "Nano Banana 3", hint: "Keeps labels and small text sharp" },
  { value: "gpt", label: "GPT Image 2.6 Sunburst", hint: "Layouts with headlines" },
  { value: "sd5", label: "Seedream 5.0 Pro", hint: "Posters and still life" },
] as const;

export const M_SKILLS = [
  { id: "viral", name: "Viral ad video", desc: "A hook-led ad in the style that's working now", prompt: "Make a hook-led 15s ad for my product. Open on something unexpected in the first two seconds." },
  { id: "remake", name: "Ad remake", desc: "Keep the ad's structure, change the product", prompt: "Remake the ad I attached with my product. Keep the pacing and the shots." },
  { id: "swap", name: "Element swap", desc: "Change one thing, keep the rest", prompt: "Swap the product in this ad for mine and keep everything else the same." },
  { id: "local", name: "Localize video", desc: "New voice and captions in another language", prompt: "Localize my last ad into Spanish and German: voice, captions and on-screen text." },
  { id: "batch", name: "Batch ads", desc: "Several versions to test at once", prompt: "Make 6 versions of this ad: 3 hooks, each in 9:16 and 1:1." },
] as const;

/** 视频价：约 8.4 积分 / 秒 × 清晰度系数，+6 人物;图片 4 张一组 */
export const videoPrice = (sec: number, res: string, avatar: boolean) => Math.round((sec / 5) * 42 * (res === "1080p" ? 1.5 : res === "480p" ? 0.6 : 1)) + (avatar ? 6 : 0);
export const imagePrice = (res: string) => (res === "4K" ? 32 : 16);

export type Tpl = { id: string; name: string; cat: "social" | "product" | "creative" | "poster"; ratio: string; sec?: number; cr: number; img?: string; vid?: Vid; slots: ("Product" | "Character")[]; product: string };
export const TPL_CATS = [
  { id: "all", label: "All" },
  { id: "social", label: "Social" },
  { id: "product", label: "Product showcase" },
  { id: "creative", label: "Creative ads" },
  { id: "poster", label: "Posters" },
] as const;
export const TEMPLATES: Tpl[] = [
  { id: "lift", name: "Elevator flood stunt", cat: "creative", ratio: "9:16", sec: 10, cr: 200, vid: VID.lift, slots: ["Product"], product: "Pink gummies" },
  { id: "glow", name: "Orange-set hero", cat: "product", ratio: "1:1", cr: 11, img: IMG.serumHero, slots: ["Product"], product: "Serum bottle" },
  { id: "dune", name: "Perfume on black sand", cat: "product", ratio: "16:9", sec: 8, cr: 160, vid: VID.dune, slots: ["Product"], product: "Perfume bottle" },
  { id: "sunsafe", name: "Balloon-letter selfie", cat: "social", ratio: "4:5", cr: 11, img: IMG.sunSafe, slots: ["Product", "Character"], product: "Sunscreen tube" },
  { id: "flash", name: "Flash sale story", cat: "poster", ratio: "9:16", cr: 11, img: IMG.flash, slots: ["Product"], product: "Sneakers and tote" },
  { id: "burger", name: "Exploded ingredients", cat: "creative", ratio: "9:16", sec: 8, cr: 160, vid: VID.burger, slots: ["Product"], product: "Burger" },
  { id: "pool", name: "Poolside drink ad", cat: "creative", ratio: "16:9", cr: 11, img: IMG.pomeloAd, slots: ["Product"], product: "Pomelo can" },
  { id: "desert", name: "Runner across dry lakebed", cat: "creative", ratio: "16:9", sec: 10, cr: 200, vid: VID.desertShoe, slots: ["Product"], product: "Running shoe" },
  { id: "talk", name: "Bathroom-mirror review", cat: "social", ratio: "9:16", sec: 15, cr: 300, vid: VID.ugcA, slots: ["Product", "Character"], product: "Cream jar" },
  { id: "grand", name: "Seventies sale poster", cat: "poster", ratio: "1:1", cr: 11, img: IMG.grand, slots: ["Product"], product: "Record player" },
  { id: "towel", name: "Beach-towel flat lay", cat: "social", ratio: "9:16", cr: 11, img: IMG.pomelo, slots: ["Product"], product: "Pomelo can" },
  { id: "rap", name: "Gym granny rap", cat: "creative", ratio: "9:16", sec: 15, cr: 450, vid: VID.rap, slots: ["Product", "Character"], product: "Energy drink" },
  { id: "dunk", name: "Street-court dunk", cat: "creative", ratio: "3:4", cr: 11, img: IMG.dunk, slots: ["Character"], product: "" },
  { id: "spin", name: "Pedestal spin", cat: "product", ratio: "4:3", sec: 5, cr: 100, vid: VID.shoeTurn, slots: ["Product"], product: "White sneaker" },
  { id: "fleur", name: "Art Nouveau label", cat: "poster", ratio: "9:16", cr: 11, img: IMG.fleur, slots: ["Product"], product: "Perfume bottle" },
  { id: "citrus", name: "Citrus splash burst", cat: "product", ratio: "9:16", sec: 12, cr: 240, vid: VID.citrus, slots: ["Product"], product: "Citrus drink" },
  { id: "skate", name: "Five-panel campaign board", cat: "poster", ratio: "3:4", cr: 11, img: IMG.buzzSkate, slots: ["Product", "Character"], product: "Skateboard" },
  { id: "unbox", name: "Quiet ASMR unboxing", cat: "social", ratio: "9:16", sec: 8, cr: 160, vid: VID.unboxJar, slots: ["Product"], product: "Candle jar" },
  { id: "locker", name: "Locker-room still life", cat: "product", ratio: "4:3", cr: 11, img: IMG.locker, slots: ["Product"], product: "Watch" },
  { id: "market", name: "Farmers' market snap", cat: "social", ratio: "9:16", cr: 11, img: IMG.bagStreet, slots: ["Product", "Character"], product: "Shoulder bag" },
];
export const TPL = Object.fromEntries(TEMPLATES.map((t) => [t.id, t])) as Record<string, Tpl>;

/* 10 个工具。fields 决定左侧设置面板，result 是演示结果 */
export type Field =
  | { k: "product"; label: string; hint?: string }
  | { k: "source"; label: string; name: string; img: string; hint: string }
  | { k: "seg"; id: string; label: string; options: string[] }
  | { k: "select"; id: string; label: string; options: { value: string; label: string; hint?: string }[] }
  | { k: "types"; id: string; label: string; options: { name: string; img: string }[]; def: string[] }
  | { k: "multi"; id: string; label: string; options: string[]; def: string[] }
  | { k: "text"; id: string; label: string; placeholder: string };
export type Tool = { id: string; name: string; kind: "Image" | "Video"; desc: string; from: string; to: string; toVid?: Vid; base: number; unit?: string; fields: Field[]; result: { img?: string; vid?: Vid; name: string }[] };

export const PLATFORMS_M = [
  { value: "amazon", label: "Amazon", hint: "Main image on pure white, product fills 85%" },
  { value: "shopify", label: "Shopify", hint: "Square 2048 px, any background" },
  { value: "tiktok", label: "TikTok Shop", hint: "Square, no borders or watermarks" },
  { value: "etsy", label: "Etsy", hint: "4:3, at least 2000 px wide" },
  { value: "shopee", label: "Shopee", hint: "Square, up to 9 images" },
  { value: "tmall", label: "Tmall", hint: "Square 800 px main image" },
  { value: "taobao", label: "Taobao", hint: "Square 800 px main image" },
  { value: "hktv", label: "HKTVmall", hint: "Square, white main image" },
];
const LANGS = ["Spanish", "German", "French", "Japanese", "Portuguese", "Arabic"];

export const SET_TYPES = [
  { name: "White background", img: IMG.serumWhite },
  { name: "Product poster", img: IMG.serumSale },
  { name: "Product photography", img: VID.lumShelf.poster },
  { name: "Scene display", img: VID.lumFlat.poster },
  { name: "Detail close-up", img: VID.lumMacro.poster },
  { name: "Ingredients", img: IMG.serumInfo },
  { name: "Before / after", img: "ba" },
  { name: "Size", img: "size" },
  { name: "Spec table", img: "spec" },
];

export const TOOLS: Tool[] = [
  {
    id: "set", name: "Product image set", kind: "Image", desc: "A full listing set from one product photo", from: IMG.serumWhite, to: VID.lumShelf.poster, base: 4, unit: "per image",
    fields: [
      { k: "product", label: "Product", hint: "One clear photo is enough" },
      { k: "select", id: "platform", label: "Where you sell", options: PLATFORMS_M },
      { k: "types", id: "types", label: "Images in the set", options: SET_TYPES, def: ["White background", "Product poster", "Product photography", "Detail close-up", "Ingredients", "Size"] },
      { k: "text", id: "points", label: "Selling points", placeholder: "15% Vitamin C, fragrance-free, dermatologist tested" },
    ],
    result: SET_TYPES.map((s) => ({ img: s.img, name: s.name })),
  },
  {
    id: "remake", name: "Video remake", kind: "Video", desc: "Rebuild a reference ad with your product", from: VID.desertShoe.poster, to: VID.shoeAd.poster, toVid: VID.shoeAd, base: 80,
    fields: [
      { k: "source", label: "Reference video", name: "desert-run-ad.mp4", img: VID.desertShoe.poster, hint: "MP4 or MOV, up to 30s" },
      { k: "seg", id: "how", label: "What to keep", options: ["Subject swap", "Motion copy", "Creative remake"] },
      { k: "product", label: "Your product" },
      { k: "text", id: "note", label: "Anything to change", placeholder: "Move it from the desert to a wet city street" },
    ],
    result: [{ vid: VID.shoeAd, name: "Remake · 8s" }],
  },
  {
    id: "swap", name: "Product swap", kind: "Image", desc: "Put your product into an existing image", from: IMG.poolPink, to: IMG.poolYellow, base: 8,
    fields: [
      { k: "source", label: "Image to change", name: "pool-campaign.jpg", img: IMG.poolPink, hint: "JPG or PNG" },
      { k: "product", label: "Your product" },
      { k: "seg", id: "keep", label: "Light and shadow", options: ["Match the scene", "Keep my photo"] },
    ],
    result: [{ img: IMG.poolYellow, name: "Swapped" }],
  },
  {
    id: "photo", name: "Product photography", kind: "Image", desc: "Studio and lifestyle shots, no shoot needed", from: IMG.perfume, to: IMG.perfumeSilk, base: 8,
    fields: [
      { k: "product", label: "Product" },
      { k: "seg", id: "set", label: "Set", options: ["Studio", "Lifestyle", "Seasonal"] },
      { k: "text", id: "scene", label: "Describe the scene", placeholder: "On champagne silk with warm string lights behind" },
    ],
    result: [{ img: IMG.perfumeSilk, name: "Silk" }, { img: IMG.perfumeStone, name: "Stone" }, { img: IMG.perfumeRose, name: "Drape" }],
  },
  {
    id: "ad", name: "Product ad", kind: "Video", desc: "A finished 15s ad from a product photo", from: IMG.serumWhite, to: VID.lumRed.poster, toVid: VID.lumRed, base: 132,
    fields: [
      { k: "product", label: "Product" },
      { k: "seg", id: "type", label: "Ad type", options: ["Creator", "Product only", "Story"] },
      { k: "seg", id: "len", label: "Length", options: ["8s", "15s", "30s"] },
      { k: "text", id: "offer", label: "Offer", placeholder: "Free shipping this week" },
    ],
    result: [{ vid: VID.lumRed, name: "Creator ad · 10s" }],
  },
  {
    id: "sizes", name: "Image every size", kind: "Image", desc: "One image, every placement", from: IMG.serumHero, to: IMG.serumStory, base: 6,
    fields: [
      { k: "source", label: "Image", name: "glow-hero.jpg", img: IMG.serumHero, hint: "JPG or PNG" },
      { k: "multi", id: "sizes", label: "Sizes", options: ["1:1", "9:16", "16:9"], def: ["1:1", "9:16", "16:9"] },
    ],
    result: [{ img: IMG.serumHero, name: "1:1 Feed" }, { img: IMG.serumStory, name: "9:16 Story" }, { img: IMG.serumBanner, name: "16:9 Banner" }],
  },
  {
    id: "reframe", name: "Video reframe", kind: "Video", desc: "Turn 16:9 into 9:16 and keep the subject in frame", from: VID.rally.poster, to: VID.rally.poster, toVid: VID.rally, base: 20,
    fields: [
      { k: "source", label: "Video", name: "dune-jump.mp4", img: VID.rally.poster, hint: "Up to 60s" },
      { k: "seg", id: "ratio", label: "New ratio", options: ["9:16", "1:1", "4:5"] },
      { k: "seg", id: "fill", label: "Empty area", options: ["Follow subject", "Extend scene"] },
    ],
    result: [{ vid: VID.rally, name: "Reframed" }],
  },
  {
    id: "vtrans", name: "Video translate", kind: "Video", desc: "New voice, lips and captions in another language", from: VID.ugcA.poster, to: VID.ugcA.poster, toVid: VID.ugcA, base: 40, unit: "per language",
    fields: [
      { k: "source", label: "Video", name: "creator-review.mp4", img: VID.ugcA.poster, hint: "Up to 3 min" },
      { k: "multi", id: "langs", label: "Languages", options: LANGS, def: ["Spanish"] },
      { k: "seg", id: "voice", label: "Voice", options: ["Keep the speaker's voice", "Pick a new voice"] },
    ],
    result: [{ vid: VID.ugcA, name: "Spanish" }],
  },
  {
    id: "itrans", name: "Image translate", kind: "Image", desc: "Translate text in an image, keep the layout", from: IMG.pomelo, to: IMG.towelEs, base: 6, unit: "per language",
    fields: [
      { k: "source", label: "Image", name: "summer-in-a-can.jpg", img: IMG.pomelo, hint: "JPG or PNG" },
      { k: "multi", id: "langs", label: "Languages", options: ["Spanish", "Japanese"], def: ["Spanish", "Japanese"] },
    ],
    result: [{ img: IMG.towelEs, name: "Spanish" }, { img: IMG.towelJa, name: "Japanese" }],
  },
  {
    id: "poster", name: "Ad poster remake", kind: "Image", desc: "Use a poster you like as the layout", from: IMG.grand, to: IMG.serumSale, base: 11,
    fields: [
      { k: "source", label: "Reference poster", name: "seventies-sale.jpg", img: IMG.grand, hint: "JPG or PNG" },
      { k: "product", label: "Your product" },
      { k: "text", id: "head", label: "Headline", placeholder: "Summer Glow, 30% off" },
    ],
    result: [{ img: IMG.serumSale, name: "Remade poster" }],
  },
];
export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t])) as Record<string, Tool>;

/* ---------- #108 Motion Studio ---------- */

export type MotionCat = "brand" | "explainer" | "effects" | "story" | "other";
export const MOTION_CATS = [
  { id: "all", label: "All" },
  { id: "brand", label: "Brand marketing" },
  { id: "explainer", label: "Explainers" },
  { id: "effects", label: "Visual effects" },
  { id: "story", label: "Story animation" },
  { id: "other", label: "Other" },
] as const;

export type MotionTpl = { id: string; name: string; cat: MotionCat; sec: number; pro: number; std: number; vid?: Vid; art?: string; guide: string; materials: string[]; prompt: string };
export const MOTION: MotionTpl[] = [
  { id: "flash", name: "Logo brand flash", cat: "brand", sec: 42, pro: 233, std: 91, art: "flash", guide: "Add your logo and up to five words about the brand.", materials: ["Logo (SVG or PNG)", "Brand colors"], prompt: "Flash my logo through bold color fields, one beat per word, then land it centered on a solid background." },
  { id: "exploded", name: "3D product demo", cat: "explainer", sec: 100, pro: 288, std: 88, vid: VID.pods, guide: "Works best with a product that has parts people never see.", materials: ["Product photos, 3 angles", "Part names"], prompt: "Lift the product apart in a dark studio, label each part with a thin line, then close it back up." },
  { id: "cards", name: "Card motion product show", cat: "brand", sec: 15, pro: 229, std: 60, art: "cards", guide: "Give it three to five product photos on a plain background.", materials: ["3–5 product photos", "Prices (optional)"], prompt: "Deal my product photos like cards on a table, flip each one to its name and price, and stack them at the end." },
  { id: "ink", name: "Ink-print story", cat: "story", sec: 78, pro: 157, std: 79, vid: VID.wave, guide: "Pick a topic with one clear image per sentence.", materials: ["Script or topic"], prompt: "Tell the story as a three-color screen print: flat shapes, visible grain, each scene printing over the last." },
  { id: "pixel", name: "Pixel adventure", cat: "story", sec: 10, pro: 210, std: 85, vid: VID.pixel, guide: "Describe your hero and what they collect.", materials: ["Character idea", "Product (optional)"], prompt: "A side-scrolling pixel game: the hero runs, jumps two gaps and collects my product as the final item." },
  { id: "geo", name: "Geometric opener", cat: "brand", sec: 10, pro: 212, std: 48, art: "geo", guide: "Good for intros. Keep the brand name under 12 letters.", materials: ["Brand name", "2–3 colors"], prompt: "Circles, squares and quarter arcs snap into a grid, rotate once on the beat and reveal the brand name." },
  { id: "noir", name: "Title-sequence noir", cat: "story", sec: 20, pro: 243, std: 60, vid: VID.noir, guide: "Best with one character and a short title.", materials: ["Title", "One character description"], prompt: "A seventies title sequence in mustard and black: a silhouette crosses cut-paper buildings as the credits slide in." },
  { id: "kinetic", name: "Kinetic type", cat: "brand", sec: 15, pro: 224, std: 66, vid: VID.precision, guide: "Write the words you want on screen, one line per beat.", materials: ["5–8 words"], prompt: "White type on black. Each word hits full frame on the beat, with one product cut between every two words." },
  { id: "minimal", name: "Minimal brand story", cat: "brand", sec: 15, pro: 224, std: 66, art: "minimal", guide: "One sentence per scene. Fewer words look better.", materials: ["3 short sentences", "Logo"], prompt: "A single line draws the product, becomes the skyline, then becomes my logo. One color on white." },
  { id: "bean", name: "Cutaway explainer", cat: "explainer", sec: 30, pro: 206, std: 80, vid: VID.bean, guide: "Name the thing and the three stages it goes through.", materials: ["Topic", "Three stages"], prompt: "Cut the object open and show what happens inside at each stage, with one short label per stage." },
  { id: "web", name: "Website walkthrough", cat: "brand", sec: 20, pro: 219, std: 56, art: "web", guide: "Paste a link. We capture the pages for you.", materials: ["Website link"], prompt: "Scroll my site in a floating window, zoom into three features and end on the sign-up button." },
  { id: "paper", name: "Pop-up paper storybook", cat: "story", sec: 30, pro: 174, std: 40, vid: VID.paper, guide: "A person plus a place works best.", materials: ["Story in 3–4 sentences"], prompt: "A real person moves through a world of cut white paper that folds up around them as they go." },
  { id: "stats", name: "Numbers recap", cat: "explainer", sec: 39, pro: 294, std: 76, art: "stats", guide: "Give three to six numbers with labels.", materials: ["3–6 numbers"], prompt: "Count each number up full screen, turn it into a bar, and line the bars up into one closing chart." },
  { id: "clay", name: "Clay explainer", cat: "explainer", sec: 15, pro: 132, std: 80, vid: VID.clay, guide: "Great for food, science and anything hard to film.", materials: ["Topic"], prompt: "Warm pastel clay, stop-motion feel. Give each ingredient a face and let them act out the process." },
  { id: "scenes", name: "Logo in many scenes", cat: "brand", sec: 24, pro: 297, std: 57, art: "scenes", guide: "Use a simple logo with clear edges.", materials: ["Logo (SVG)"], prompt: "Show my logo as a shop sign, a stamp, a neon tube and an app icon, one second each, always the same size." },
  { id: "collage", name: "Magazine collage", cat: "effects", sec: 25, pro: 273, std: 89, vid: VID.collage, guide: "Cut-out photos with plain edges look best.", materials: ["4–6 cut-out photos"], prompt: "Photo cut-outs slide onto off-white paper, get trimmed by scissors and settle into a magazine spread." },
  { id: "glass", name: "Liquid-glass feature tour", cat: "effects", sec: 30, pro: 259, std: 60, art: "glass", guide: "List three features with one line each.", materials: ["3 features", "App screenshots"], prompt: "A glass lens glides across my app screens and magnifies one feature at a time." },
  { id: "particles", name: "Glowing particles", cat: "effects", sec: 35, pro: 264, std: 66, vid: VID.skin, guide: "Good for skincare, health and anything invisible.", materials: ["What's happening inside"], prompt: "Follow glowing particles as they sink below the surface and spread light through each layer." },
  { id: "burst", name: "Event poster burst", cat: "other", sec: 15, pro: 160, std: 54, vid: VID.beer, guide: "Start from a poster you already have.", materials: ["Event poster", "Date and place"], prompt: "Break my poster into layers, pop each one in on the beat, and finish on the date and place." },
  { id: "holiday", name: "Holiday pop-up card", cat: "other", sec: 22, pro: 91, std: 35, art: "holiday", guide: "Add one photo and a short wish.", materials: ["One photo", "A short greeting"], prompt: "A folded card opens, paper trees stand up around my photo, and snow falls over the greeting." },
];
export const MOTION_BY = Object.fromEntries(MOTION.map((m) => [m.id, m])) as Record<string, MotionTpl>;

export const MOTION_IDEAS: { text: string; tag?: "Hot" | "New"; style: string }[] = [
  { text: "Explain a product in 3D animation", tag: "Hot", style: "exploded" },
  { text: "Turn the brand story into minimal animation", style: "minimal" },
  { text: "A pixel-style explainer short", tag: "New", style: "pixel" },
  { text: "Turn app features into motion cards", style: "cards" },
  { text: "A geometric opener for the brand", style: "geo" },
  { text: "Turn a photo into a holiday pop-up card", tag: "New", style: "holiday" },
];

/* ---------- Hybrid Reel Studio ---------- */

export type HClip = { id: string; name: string; vid: Vid; sec: number; read: string; bad?: boolean };
export const H_CLIPS: HClip[] = [
  { id: "a", name: "IMG_2041.mov", vid: VID.lumTalk, sec: 15, read: "She talks to camera with the bottle. Strong opening line at 0:02." },
  { id: "b", name: "IMG_2044.mov", vid: VID.lumDrop, sec: 5, read: "A second person, one drop on her hand. Good for showing use." },
  { id: "c", name: "IMG_2050.mov", vid: VID.lumShelf, sec: 5, read: "Slow push in, label readable. Good for a close-up." },
];
export type HShot = { role: string; t: string; desc: string; ai: boolean; img: string; vid?: Vid };
export type HBoard = { id: string; name: string; idea: string; shots: HShot[] };
export const H_BOARDS: HBoard[] = [
  {
    id: "proof", name: "Let her say it first", idea: "Opens on your creator's strongest line, then shows why.",
    shots: [
      { role: "Hook", t: "0–4s", desc: "“I stopped using four products for this one.”", ai: false, img: VID.lumTalk.poster, vid: VID.lumTalk },
      { role: "Ingredient", t: "4–7s", desc: "Golden serum drips into a glass bowl beside cut orange.", ai: true, img: VID.lumBowl.poster, vid: VID.lumBowl },
      { role: "Use", t: "7–11s", desc: "A second tester puts one drop on her hand.", ai: false, img: VID.lumDrop.poster, vid: VID.lumDrop },
      { role: "End card", t: "11–15s", desc: "Bottle on burnt orange, Shop now in the empty space.", ai: true, img: VID.lumFlat.poster, vid: VID.lumFlat },
    ],
  },
  {
    id: "stunt", name: "Start with a splash", idea: "An AI opener stops the scroll, your footage builds trust.",
    shots: [
      { role: "Hook", t: "0–3s", desc: "An orange slice drops into sparkling water next to the bottle.", ai: true, img: VID.lumFizz.poster, vid: VID.lumFizz },
      { role: "Ingredient", t: "3–6s", desc: "Golden serum drips into a glass bowl.", ai: true, img: VID.lumBowl.poster, vid: VID.lumBowl },
      { role: "Proof", t: "6–11s", desc: "Your creator explains what changed in two weeks.", ai: false, img: VID.lumTalk.poster, vid: VID.lumTalk },
      { role: "End card", t: "11–15s", desc: "Macro push in on the label, offer above it.", ai: true, img: VID.lumMacro.poster, vid: VID.lumMacro },
    ],
  },
  {
    id: "quiet", name: "Nothing but the product", idea: "Uses the most of your footage, so it costs the least.",
    shots: [
      { role: "Hook", t: "0–5s", desc: "Slow push in on the counter, morning light.", ai: false, img: VID.lumShelf.poster, vid: VID.lumShelf },
      { role: "Use", t: "5–10s", desc: "One drop on the back of a hand.", ai: false, img: VID.lumDrop.poster, vid: VID.lumDrop },
      { role: "End card", t: "10–15s", desc: "Bottle and cut orange, name and Shop now above.", ai: true, img: VID.lumMacro.poster, vid: VID.lumMacro },
    ],
  },
];
export const ANALYZE_CR = 12;
/** AI 镜头单价：Starter 用 Kling 3.0,Pro 及以上用 Seedance 2.5 */
export const aiShot = (plan: Plan) => (plan === "Starter" ? { model: "Kling 3.0", cr: 140 } : { model: "Seedance 2.5", cr: 460 });

export type Plan = "Free" | "Starter" | "Pro" | "Enterprise";
export const PLAN_LIST: Plan[] = ["Free", "Starter", "Pro", "Enterprise"];
export const PLAN_CREDITS: Record<Plan, number> = { Free: 500, Starter: 2400, Pro: 12800, Enterprise: 1127273 };
