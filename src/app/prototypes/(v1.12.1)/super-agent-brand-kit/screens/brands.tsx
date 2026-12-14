"use client";

/* 2026-12-14 改版：结构照 Higgsfield Ads Studio 的 Brand Kit 做，交互和视觉再往上提。
   - 二级导航 Brands / Products / Avatars 并列(Higgsfield 侧栏 Assets 下三项);产品和人物是独立素材库，按品牌筛选。
   - Brands:品牌卡片墙，每张卡用品牌自己的底色和字体，一眼认出是谁。
   - 品牌页 = 一页「品牌名片」:顶部名片(大号品牌名、网址、标语、颜色、Logo),下面字段(卖点、调性、受众、观感、字体、介绍、声音、视频风格、社媒),
     看和改在同一页：悬停出现编辑，点一下原地改，保存即新版本。版本记录 / 复制 / 分享 / 锁定收进右上角「⋯」。
   - 新建 = 整页专注：输入网址 → 读取(名片逐项填出来)→ 在名片上审阅 → 保存;或手动创建(同一张名片，空字段带示例)。
   比 Higgsfield 多做的：原地编辑带版本号、读取过程可见、没找到的字段明确标出来、产品和人物在品牌页直接预览。 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ColorPopover } from "../color-popover";
import {
  PenLine,
  AlignLeft,
  ArrowLeft,
  AtSign,
  ChevronLeft,
  Box,
  Check,
  ChevronRight,
  Copy,
  Film,
  Globe,
  History,
  Link2,
  Lock,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Target,
  Trash2,
  Type,
  Upload,
  UserRound,
  Users,
  Eye,
  Palette,
} from "lucide-react";
import { Btn, MEDIA, SHADOW_FLOAT } from "../../../(v1.12.2)/feedback-fixes/kit";
import { IMG, KIT_BY_ID, kitWord, type Kit, type KitSection } from "../ui";

/* ---------- 品牌资料(原型数据，虚构品牌) ---------- */

type Brand = {
  url: string;
  tagline: string;
  surface: string;
  ink: string;
  head: string;
  headWeight?: number;
  upper?: boolean;
  colors: { hex: string; name: string; role: string }[];
  selling: string[];
  tone: string[];
  audience: string;
  aesthetics: string;
  fonts: { head: string; body: string };
  description: string;
  voice?: { name: string; note: string };
  video?: string;
  socials: string[];
  products: { src: string; name: string }[];
  avatars: { src: string; name: string }[];
};

const SERIF = "'Cormorant Garamond', 'Didot', Georgia, serif";
const SANS = "Inter, ui-sans-serif, system-ui, sans-serif";

export const BRANDS: Record<string, Brand> = {
  lumea: {
    url: "lumea-skin.com",
    tagline: "Gentle skincare for sensitive skin",
    surface: "#FBF4EC",
    ink: "#2B1E1A",
    head: SERIF,
    colors: [
      { hex: "#F2C4C4", name: "Blush", role: "Primary" },
      { hex: "#C9707D", name: "Rose", role: "Secondary" },
      { hex: "#A8B5A0", name: "Sage", role: "Accent" },
      { hex: "#FBF4EC", name: "Cream", role: "Background" },
      { hex: "#2B1E1A", name: "Cocoa", role: "Text" },
    ],
    selling: ["Fragrance-free and dermatologist-tested", "10% niacinamide for calm, even skin", "Recyclable glass bottles"],
    tone: ["Calm", "Expert", "Warm"],
    audience: "Women 22–35 with sensitive or acne-prone skin who read ingredient lists and shop clean beauty.",
    aesthetics: "Soft window light, blush and cream tones, glass and water textures, slow close-ups.",
    fonts: { head: "Cormorant Garamond", body: "Inter" },
    description: "LUMEA makes gentle, science-backed skincare for sensitive skin. Every formula is fragrance-free and comes in recyclable glass.",
    voice: { name: "Kiki", note: "Says LUMEA as “loo-MAY-uh”" },
    video: "2–3s shots · bold white captions · logo end card",
    socials: ["instagram.com/lumea.skin", "tiktok.com/@lumeaskin"],
    products: [
      { src: IMG.serum1, name: "Glow Serum 30ml" },
      { src: IMG.serum2, name: "Night Repair Serum" },
      { src: IMG.serum3, name: "Holiday Gift Set" },
      { src: IMG.serum4, name: "Hydra Mist" },
    ],
    avatars: [{ src: IMG.presenter, name: "Ava" }],
  },
  pique: {
    url: "piquesport.com",
    tagline: "Built for the second half",
    surface: "#111111",
    ink: "#E4FF3C",
    head: SANS,
    headWeight: 800,
    upper: true,
    colors: [
      { hex: "#111111", name: "Pitch", role: "Primary" },
      { hex: "#E4FF3C", name: "Volt", role: "Accent" },
      { hex: "#F2F2F2", name: "Chalk", role: "Background" },
    ],
    selling: ["Sweat-wicking recycled fabric", "Free returns for 60 days"],
    tone: ["Direct", "Energetic"],
    audience: "Runners and gym-goers 18–30 who train before work.",
    aesthetics: "High contrast, hard flash, motion blur, city at dawn.",
    fonts: { head: "Archivo Black", body: "Inter" },
    description: "Pique makes performance sportswear from recycled fabric.",
    video: "1s cuts · beat-synced · big uppercase captions",
    socials: ["instagram.com/piquesport"],
    products: [{ src: IMG.puffer, name: "Storm Puffer" }],
    avatars: [{ src: "https://assets.presslogic.com/aigc/tasks/images/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/d6f860ef-fb10-4ae0-92d7-f0fdb79c61b5.jpg", name: "Jay" }],
  },
  hearth: {
    url: "hearthandco.com",
    tagline: "Slow living, warm light",
    surface: "#F3E7D3",
    ink: "#3E4A3D",
    head: "Georgia, serif",
    colors: [
      { hex: "#B5651D", name: "Ember", role: "Primary" },
      { hex: "#F3E7D3", name: "Linen", role: "Background" },
      { hex: "#3E4A3D", name: "Moss", role: "Text" },
    ],
    selling: ["Hand-poured soy wax", "60-hour burn time"],
    tone: ["Cosy", "Thoughtful"],
    audience: "Homeowners 28–45 who decorate slowly and buy gifts.",
    aesthetics: "Golden hour, linen, wood grain, candle flicker.",
    fonts: { head: "Georgia", body: "Inter" },
    description: "Hearth & Co. makes candles and home goods for slow evenings.",
    socials: ["instagram.com/hearthandco"],
    products: [{ src: IMG.amber, name: "Amber Candle" }],
    avatars: [],
  },
  fern: {
    url: "fernandfable.com",
    tagline: "Tea for the quiet hours",
    surface: "#E9DFC8",
    ink: "#3F5B45",
    head: SERIF,
    colors: [
      { hex: "#3F5B45", name: "Fern", role: "Primary" },
      { hex: "#E9DFC8", name: "Parchment", role: "Background" },
      { hex: "#C2873E", name: "Honey", role: "Accent" },
    ],
    selling: ["Single-estate loose leaf", "Compostable tea bags"],
    tone: ["Gentle", "Storytelling"],
    audience: "Tea lovers 25–50 who want a calm ritual.",
    aesthetics: "Steam, morning light, botanical illustration, paper textures.",
    fonts: { head: "Cormorant Garamond", body: "Inter" },
    description: "Fern & Fable blends small-batch teas with stories from the farms.",
    voice: { name: "Maya", note: "Soft, slow pace" },
    video: "Slow dissolves · handwritten captions",
    socials: ["instagram.com/fernandfable"],
    products: [{ src: IMG.sun, name: "Winter Blend" }],
    avatars: [{ src: "https://assets.presslogic.com/aigc/tasks/images/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-27/99b7017c-87cb-41b2-866b-37a05b036ca0.jpg", name: "Noor" }],
  },
  sola: {
    url: "solasun.co",
    tagline: "Sun care you forget you're wearing",
    surface: "#FFF4DF",
    ink: "#1F3A5F",
    head: "'Archivo Black', Inter, sans-serif",
    colors: [
      { hex: "#FFB547", name: "Noon", role: "Primary" },
      { hex: "#FFF4DF", name: "Sand", role: "Background" },
      { hex: "#1F3A5F", name: "Tide", role: "Text" },
    ],
    selling: ["SPF 50, no white cast", "Reef-safe minerals", "Sweat-proof for 80 minutes"],
    tone: ["Sunny", "Direct"],
    audience: "Active 20–35s who skip sunscreen because it feels greasy.",
    aesthetics: "Hard midday light, pool tiles, sun-warmed skin, blue sky.",
    fonts: { head: "Archivo Black", body: "Inter" },
    description: "Sola makes lightweight mineral sunscreen for every day outdoors.",
    socials: ["instagram.com/solasun", "tiktok.com/@solasun"],
    products: [{ src: IMG.sun, name: "Daily Shield SPF 50" }],
    avatars: [],
  },
  northwind: {
    url: "northwindcoffee.com",
    tagline: "Roasted slow, poured fast",
    surface: "#F4EDE4",
    ink: "#2B1D16",
    head: "Georgia, serif",
    colors: [
      { hex: "#2B1D16", name: "Roast", role: "Primary" },
      { hex: "#D9A066", name: "Crema", role: "Accent" },
      { hex: "#F4EDE4", name: "Oat", role: "Background" },
    ],
    selling: ["Single-origin, roasted weekly", "Ships within 48 hours of roasting"],
    tone: ["Warm", "Knowing"],
    audience: "Home brewers 25–45 who own a grinder and care about origin.",
    aesthetics: "Morning steam, dark wood, pour-over close-ups, soft window light.",
    fonts: { head: "Georgia", body: "Inter" },
    description: "Northwind roasts small-batch coffee and delivers it fresh.",
    socials: ["instagram.com/northwindcoffee"],
    products: [],
    avatars: [],
  },
  kiko: {
    url: "kikosnacks.com",
    tagline: "Snacks kids grab first",
    surface: "#FFE066",
    ink: "#1E1E1E",
    head: "'Archivo Black', Inter, sans-serif",
    colors: [
      { hex: "#FF6B4A", name: "Tangerine", role: "Primary" },
      { hex: "#FFE066", name: "Lemon", role: "Background" },
      { hex: "#3BB273", name: "Leaf", role: "Accent" },
    ],
    selling: ["No added sugar", "Real fruit, nothing hidden"],
    tone: ["Playful", "Reassuring"],
    audience: "Parents of 3–10 year-olds packing lunchboxes.",
    aesthetics: "Bright kitchens, lunchboxes, crumbs, big smiles, flat bright color.",
    fonts: { head: "Archivo Black", body: "Inter" },
    description: "Kiko makes fruit snacks with nothing parents need to google.",
    socials: ["instagram.com/kikosnacks", "tiktok.com/@kikosnacks"],
    products: [],
    avatars: [],
  },
  bloom: {
    url: "bloomandbark.com",
    tagline: "Good things for good dogs",
    surface: "#F6F1E7",
    ink: "#2F3A2F",
    head: "Georgia, serif",
    colors: [
      { hex: "#7A9E7E", name: "Sage", role: "Primary" },
      { hex: "#F6F1E7", name: "Cream", role: "Background" },
      { hex: "#2F3A2F", name: "Forest", role: "Text" },
    ],
    selling: ["Vet-formulated treats", "Compostable packaging"],
    tone: ["Gentle", "Funny"],
    audience: "Dog owners 25–40 who treat their dog like family.",
    aesthetics: "Park walks, muddy paws, linen beds, afternoon light.",
    fonts: { head: "Georgia", body: "Inter" },
    description: "Bloom & Bark makes natural treats and gear for dogs.",
    socials: ["instagram.com/bloomandbark"],
    products: [],
    avatars: [],
  },
  mori: {
    url: "moriceramics.studio",
    tagline: "Made by hand, used every day",
    surface: "#EFEAE3",
    ink: "#2E2B28",
    head: "'Cormorant Garamond', Georgia, serif",
    colors: [
      { hex: "#8C8279", name: "Clay", role: "Primary" },
      { hex: "#EFEAE3", name: "Bisque", role: "Background" },
      { hex: "#2E2B28", name: "Charcoal", role: "Text" },
    ],
    selling: ["Wheel-thrown in small batches", "Dishwasher safe"],
    tone: ["Calm", "Honest"],
    audience: "Design-minded 28–45s furnishing a first home.",
    aesthetics: "Raw clay, hands at the wheel, matte glaze, quiet tables.",
    fonts: { head: "Cormorant Garamond", body: "Inter" },
    description: "Mori is a one-person ceramics studio making everyday tableware.",
    socials: ["instagram.com/moriceramics"],
    products: [],
    avatars: [],
  },
  minimal: {
    url: "",
    tagline: "Clean layouts, lots of space",
    surface: "#FFFFFF",
    ink: "#1A1A1A",
    head: SANS,
    headWeight: 700,
    colors: [
      { hex: "#FFFFFF", name: "White", role: "Background" },
      { hex: "#1A1A1A", name: "Ink", role: "Text" },
      { hex: "#D9D9D9", name: "Mist", role: "Accent" },
    ],
    selling: [],
    tone: ["Clear"],
    audience: "",
    aesthetics: "White space, product centered, soft shadow.",
    fonts: { head: "Inter Bold", body: "Inter" },
    description: "",
    video: "Static shots · small lower-third captions",
    socials: [],
    products: [],
    avatars: [],
  },
  ugc: {
    url: "",
    tagline: "Phone-shot, real and loud",
    surface: "#FFE14D",
    ink: "#111111",
    head: SANS,
    headWeight: 800,
    colors: [
      { hex: "#FFE14D", name: "Sun", role: "Primary" },
      { hex: "#111111", name: "Black", role: "Text" },
      { hex: "#FF4D6D", name: "Punch", role: "Accent" },
    ],
    selling: [],
    tone: ["Casual", "Funny"],
    audience: "",
    aesthetics: "Handheld, natural light, talking to camera.",
    fonts: { head: "Inter Black", body: "Inter" },
    description: "",
    video: "Jump cuts · word-by-word captions",
    socials: [],
    products: [],
    avatars: [],
  },
  editorial: {
    url: "",
    tagline: "Quiet luxury, magazine pace",
    surface: "#0E0E0E",
    ink: "#C8A96A",
    head: SERIF,
    colors: [
      { hex: "#0E0E0E", name: "Onyx", role: "Background" },
      { hex: "#C8A96A", name: "Gold", role: "Accent" },
      { hex: "#F5F1EA", name: "Pearl", role: "Text" },
    ],
    selling: [],
    tone: ["Refined"],
    audience: "",
    aesthetics: "Low key light, slow push-ins, texture close-ups.",
    fonts: { head: "Didot", body: "Inter" },
    description: "",
    video: "Long takes · serif title cards",
    socials: [],
    products: [],
    avatars: [],
  },
  pop: {
    url: "",
    tagline: "Bright, bouncy, made to stop the scroll",
    surface: "#7B5CFF",
    ink: "#FFD84D",
    head: SANS,
    headWeight: 800,
    colors: [
      { hex: "#7B5CFF", name: "Grape", role: "Primary" },
      { hex: "#FF8AC8", name: "Bubble", role: "Secondary" },
      { hex: "#FFD84D", name: "Lemon", role: "Accent" },
    ],
    selling: [],
    tone: ["Playful"],
    audience: "",
    aesthetics: "Flat color sets, stickers, quick zooms.",
    fonts: { head: "Inter Black", body: "Inter" },
    description: "",
    video: "Fast zooms · sticker captions",
    socials: [],
    products: [],
    avatars: [],
  },
};

export const brandOf = (k: Kit) => BRANDS[k.id] ?? BRANDS.minimal!;

/** 品牌字标：用品牌自己的标题字体写名字 */
export function Wordmark({ kit, size, color }: { kit: Kit; size: number; color?: string }) {
  const b = brandOf(kit);
  const text = kit.kind === "starter" ? kit.name : kitWord(kit);
  return (
    <span
      className="leading-none whitespace-nowrap"
      style={{ fontFamily: b.head, fontWeight: b.headWeight ?? 500, fontSize: size, letterSpacing: b.upper || kit.kind !== "starter" ? size * 0.16 : 0, color: color ?? b.ink }}
    >
      {b.upper || kit.kind !== "starter" ? text.toUpperCase() : text}
    </span>
  );
}

export function brandMeta(k: Kit, space: "team" | "personal", sharedTo?: string | null) {
  if (k.kind === "starter") return "Starter style · read-only";
  if (k.kind === "team") return `Team · ${k.by}`;
  if (space === "team") return `Shared by ${k.owner === "me" ? "you" : k.owner}`;
  return sharedTo ? `Only you · shared with ${sharedTo}` : "Only you";
}

/* ---------- 空状态 / 无权限 ---------- */

export function BrandsEmpty({ canCreate, onNew }: { canCreate: boolean; onNew?: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe overflow-y-auto px-8 pt-6 pb-[184px] text-center">
      {/* 照 Higgsfield:顶部一段短视频(用 LUMEA 的成片示意「品牌出现在每条视频里」) */}
      {/* 视频直接用 Higgsfield Brands 空状态那条(录屏：输入网址 → 读出品牌 → 生成广告) */}
      <video src="/prototypes/super-agent-brand-kit/empty/brands-empty.mp4?v=20261214b" poster="/prototypes/super-agent-brand-kit/empty/brands-empty-poster.webp" muted loop autoPlay playsInline className="aspect-[700/394] w-[600px] rounded-2xl bg-[#F5F5F5] object-cover shadow-[0_24px_60px_-24px_rgba(37,11,3,0.25)]" />
      <h2 className={`mt-7 ${DISPLAY} text-[32px] leading-10`}>Your brand in every video</h2>
      <p className="mt-2 max-w-[420px] text-[15px] leading-[22px] text-pretty text-[#6F6C6C]">
        {canCreate ? "BuzzVideo reads your website and keeps every video on brand, from colors to tone of voice" : "No team Brand Kits yet. Ask an Admin to set one up."}
      </p>
      {canCreate ? (
        <button type="button" onClick={onNew} className={`mt-6 h-11 px-6 text-[15px] ${CTA}`}>
          <Palette size={17} />
          Set up Brand Kit
        </button>
      ) : null}
    </div>
  );
}

/** 整页流程的大标题：照 Higgsfield 全大写粗体(颜色和字体仍按我们的规范，不用渐变字) */
const DISPLAY = "font-extrabold tracking-[-0.01em] uppercase text-[#250B03] text-balance";
/** 整页流程的主按钮(品牌渐变，一屏只一个) */
const CTA =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[linear-gradient(135deg,#FFA73C,#FF5255)] font-semibold text-white transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 focus-visible:outline-none active:brightness-[.94]";

/** 整页流程的小标签(Higgsfield 的「ADS STUDIO」位置) */
function FlowChip() {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#E8E8E8] bg-white px-2 text-[11px] font-bold tracking-[0.04em] text-[#250B03] uppercase">
      <Palette size={12} className="text-[#FF5E1A]" />
      Brand Kit
    </span>
  );
}

/** 整页流程的标题区 */
function FlowHead({ title, sub }: { title: string; sub: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <FlowChip />
      <h2 className={`mt-3 ${DISPLAY} text-[36px] leading-[44px]`}>{title}</h2>
      <p className="mt-1.5 text-[15px] text-[#6F6C6C]">{sub}</p>
    </div>
  );
}

/** 整页流程的左上角返回 */
function FlowBack({ onBack }: { onBack?: () => void }) {
  return (
    <div className="flex h-14 shrink-0 items-center px-6">
      <button type="button" onClick={onBack} className="flex h-8 items-center gap-1.5 rounded-md pr-2 pl-1.5 text-[14px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]">
        <ArrowLeft size={16} />
        Brand Kit
      </button>
    </div>
  );
}

/** 整页流程的底部操作栏：左 Back,右 Continue(照 Higgsfield) */
function FlowFooter({ onBack, next, onNext, extra }: { onBack?: () => void; next: string; onNext?: () => void; extra?: ReactNode }) {
  return (
    <div className="flex h-[72px] shrink-0 items-center gap-3 border-t border-[#F0F0F0] bg-white px-6">
      <button type="button" onClick={onBack} className="flex h-10 items-center gap-1 rounded-md pr-3 pl-2 text-[15px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
        <ChevronLeft size={18} />
        Back
      </button>
      <div className="ml-auto flex items-center gap-3">
        {extra}
        <button type="button" onClick={onNext} className={`h-11 px-6 text-[15px] ${CTA}`}>
          {next}
        </button>
      </div>
    </div>
  );
}

/* ---------- 一页品牌名片 ---------- */

type FieldProps = {
  label: string;
  icon: ReactNode;
  /** 编辑时的纯文本 */
  text: string;
  children?: ReactNode;
  editable: boolean;
  placeholder?: string;
  /** 审阅时：网站上没读到 */
  missing?: boolean;
  wide?: boolean;
  /** 竖向占两行(照 Higgsfield 的 Audience) */
  tall?: boolean;
  onSave?: (label: string) => void;
  autoEdit?: boolean;
};

/** 名片上的一个字段：悬停出现编辑提示，点一下原地改;Esc 取消，⌘↵ 保存 */
function Field({ label, icon, text, children, editable, placeholder, missing, wide, tall, onSave, autoEdit }: FieldProps) {
  const [editing, setEditing] = useState(!!autoEdit);
  const [val, setVal] = useState(text);
  /* 保存后显示改过的内容(原型里不回写数据) */
  const [saved, setSaved] = useState(text);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);
  const empty = !text && !children;
  const save = () => {
    setEditing(false);
    if (val !== saved) {
      setSaved(val);
      onSave?.(label);
    }
  };
  return (
    <div
      className={`group relative rounded-2xl p-5 transition-colors ${wide ? "col-span-2" : ""} ${tall ? "row-span-2" : ""} ${
        editing ? "bg-white ring-2 ring-[#FF5E1A] shadow-[0_8px_24px_rgba(37,11,3,0.06)]" : missing ? "bg-[#FFF7E3]" : "bg-[#F7F7F7]"
      } ${editable && !editing ? "cursor-text hover:bg-[#F2F2F2]" : ""}`}
      onClick={() => editable && !editing && setEditing(true)}
    >
      {/* 照 Higgsfield:图标单独一行(强调色)，下面字段名，再下面内容 */}
      <span className="block text-[#FF5E1A] [&>svg]:size-5">{icon}</span>
      {editable && !editing ? (
        <span className="absolute top-4 right-4 flex items-center gap-1 text-[12px] font-medium text-[#6F6C6C] transition-colors group-hover:text-[#250B03]">
          <Pencil size={12} />
          Edit
        </span>
      ) : null}
      <div className="mt-2.5 flex items-center gap-2 text-[13px] leading-4 font-semibold text-[#6F6C6C]">
        {label}
        {missing ? <span className="font-medium text-[#8A6100]">· Not found on your site</span> : null}
      </div>
      {editing ? (
        <div onClick={(e) => e.stopPropagation()}>
          <textarea
            ref={ref}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setVal(saved);
                setEditing(false);
              }
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
            }}
            rows={Math.max(2, val.split("\n").length)}
            placeholder={placeholder}
            className="mt-2 w-full resize-none bg-transparent text-[14px] leading-[22px] text-[#250B03] placeholder:text-[#9E9E9E] focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[12px] text-[#6F6C6C]">⌘ Enter to save · Esc to cancel</span>
            <div className="ml-auto flex gap-1.5">
              <Btn
                kind="ghost"
                size="sm"
                onClick={() => {
                  setVal(saved);
                  setEditing(false);
                }}
              >
                Cancel
              </Btn>
              <Btn kind="dark" size="sm" onClick={save}>
                Save
              </Btn>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-2 text-[14px] leading-[22px] text-[#250B03]">
          {saved !== text ? (
            saved ? <p className="text-pretty whitespace-pre-line">{saved}</p> : <span className="text-[#9E9E9E]">{placeholder ?? "Add"}</span>
          ) : empty ? (
            <span className="text-[#9E9E9E]">{placeholder ?? "Add"}</span>
          ) : (
            (children ?? <p className="text-pretty">{text}</p>)
          )}
        </div>
      )}
    </div>
  );
}

/** 名片上的单行文字(品牌名 / 网址 / 口号)：悬停出浅底和铅笔，点一下就地改，Enter 保存、Esc 取消 */
function InlineEdit({
  value,
  editable,
  placeholder,
  ink,
  textStyle,
  inputClass = "",
  onSave,
  children,
}: {
  value: string;
  editable: boolean;
  placeholder: string;
  ink: string;
  textStyle?: React.CSSProperties;
  inputClass?: string;
  onSave?: () => void;
  /** 不在编辑时怎么显示(比如网址显示成链接);不传就显示文字 */
  children?: (v: string) => ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(value);
  const [val, setVal] = useState(value);
  const commit = () => {
    setEditing(false);
    if (val !== saved) {
      setSaved(val);
      onSave?.();
    }
  };
  if (editing)
    return (
      <input
        autoFocus
        value={val}
        placeholder={placeholder}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setVal(saved);
            setEditing(false);
          }
        }}
        className={`-mx-2 block w-[calc(100%+16px)] rounded-lg bg-white/80 px-2 ring-2 ring-[#FF5E1A] outline-none placeholder:opacity-40 ${inputClass}`}
        style={{ ...textStyle, color: ink }}
      />
    );
  return (
    <div className={`group/ie -mx-2 flex w-fit max-w-[calc(100%+16px)] items-center gap-2 rounded-lg px-2 ${editable ? "hover:bg-black/[.05]" : ""}`}>
      {saved ? (children ? children(saved) : <span style={textStyle}>{saved}</span>) : <span style={{ ...textStyle, opacity: 0.4 }}>{placeholder}</span>}
      {editable ? (
        <button
          type="button"
          title="Edit"
          onClick={() => setEditing(true)}
          className="flex size-7 shrink-0 items-center justify-center rounded-md opacity-60 transition-opacity group-hover/ie:opacity-100 hover:bg-black/[.06] focus-visible:opacity-100"
          style={{ color: ink }}
        >
          <Pencil size={13} />
        </button>
      ) : null}
    </div>
  );
}

export type ProfileMode = "view" | "review" | "draft";

export function BrandProfile({
  kit,
  mode = "view",
  readOnly,
  banner,
  meta,
  locked,
  noLogo,
  sourceUrl,
  actions,
  onBack,
  onSaveField,
  onShowProducts,
  editField,
  onContinue,
  embedded,
}: {
  /** 放在左侧 Kit 列表旁边：顶栏只显示品牌名，不要返回 */
  embedded?: boolean;
  /** 新建流程(审阅 / 手动)底部右下角 Save Brand Kit:产品已在本页 Products 里，不再单独一步选产品 */
  onContinue?: () => void;
  kit: Kit;
  mode?: ProfileMode;
  readOnly?: boolean;
  banner?: ReactNode;
  meta?: ReactNode;
  locked?: boolean;
  /** 审阅：网站上没找到 Logo */
  noLogo?: boolean;
  sourceUrl?: string;
  /** 右上角操作(Use in Agent、⋯ 菜单 / 审阅时的 Save) */
  actions?: ReactNode;
  onBack?: () => void;
  onSaveField?: (label: string) => void;
  onShowProducts?: () => void;
  /** 演示：打开时某个字段直接进入编辑 */
  editField?: string;
}) {
  const draft = mode === "draft";
  const review = mode === "review";
  const flow = draft || review;
  /* 颜色可改：点色块打开取色器改色;「+」先加一个色块再打开取色器。改的颜色按色块名记下 */
  const [colorEdits, setColorEdits] = useState<Record<string, string>>({});
  const [addedRoles, setAddedRoles] = useState<string[]>([]);
  /* 打开中的取色浮层：哪个色块、对齐哪个元素 */
  const [picker, setPicker] = useState<{ role: string; anchor: HTMLElement } | null>(null);
  /* Logo 可换：点 Replace / Upload 选图，原型里直接预览选中的图 */
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  /* 名片上每一项都带小标题，不然看不出是什么 */
  const cardLabel = (t: string, cls = "") => (
    <div className={`mb-1.5 text-[12px] leading-4 font-semibold ${cls}`} style={{ color: tint(b.ink, 0.8) }}>
      {t}
    </div>
  );
  /* 手动创建：中性灰名片，不带任何品牌的颜色(照 Higgsfield 的空白卡) */
  const b = draft
    ? { ...brandOf(kit), surface: "#F7F7F7", ink: "#250B03", head: SANS, headWeight: 800, upper: true, colors: [], selling: [], tone: [], audience: "", aesthetics: "", description: "", socials: [], tagline: "", url: "", products: [], avatars: [], voice: undefined, video: undefined }
    : review
      ? { ...brandOf(kit), voice: undefined, video: undefined, avatars: [] }
      : { ...brandOf(kit) };
  b.colors = [...b.colors.map((c) => (colorEdits[c.role] ? { ...c, hex: colorEdits[c.role] } : c)), ...addedRoles.map((role) => ({ role, name: role, hex: colorEdits[role] ?? "#9E9E9E" }))];
  /* 名片底色 / 字色直接取色板里的 Background / Text,改色板名片跟着变 */
  if (!draft) {
    const bg = b.colors.find((c) => c.role === "Background")?.hex;
    const tx = b.colors.find((c) => c.role === "Text")?.hex;
    if (bg) b.surface = bg;
    /* Text 色和底色对比不够(< 4.5:1)时，名片字色自动换深/浅，避免看不清 */
    /* 没有 Text 色时，从色板里挑和底色对比最高的那个 */
    const best = b.colors.map((c) => c.hex).sort((p, q) => contrast(q, b.surface) - contrast(p, b.surface))[0];
    const ink = tx ?? best ?? b.ink;
    b.ink = contrast(ink, b.surface) >= 4.5 ? ink : isDark(b.surface) ? "#FFFFFF" : "#250B03";
  }
  const editable = !readOnly;
  const starter = kit.kind === "starter";
  const dark = isDark(b.surface);
  const f = (label: string) => ({ editable, onSave: onSaveField, autoEdit: editField === label });

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {/* 顶栏：返回 + 操作(新建流程照 Higgsfield 只留左上角返回，操作在底部栏) */}
      {flow ? (
        <FlowBack onBack={onBack} />
      ) : (
      <div className={`flex h-14 shrink-0 items-center gap-3 pl-6 ${embedded ? "pr-6" : "border-b border-[#F0F0F0] pr-[620px]"}`}>
        {embedded ? null : (
          <>
            <button type="button" onClick={onBack} className="flex h-8 items-center gap-1.5 rounded-md pr-2 pl-1.5 text-[14px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]">
              <ArrowLeft size={16} />
              Brand Kit
            </button>
            <ChevronRight size={14} className="text-[#C9C9C9]" />
          </>
        )}
        {embedded ? (
          <span className="truncate text-[12px] text-[#6F6C6C]">{meta}</span>
        ) : (
          <span className="truncate text-[15px] font-semibold text-[#250B03]">{draft ? "New Brand Kit" : kit.name}</span>
        )}
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className={`mx-auto w-full px-8 pb-16 ${flow ? "max-w-[760px] pt-2" : "max-w-[920px] pt-6"}`}>
          {flow ? (
            <div className="mb-8">
              <FlowHead
                title={draft ? "Create your Brand Kit" : "Review your Brand Kit"}
                sub={draft ? "Everything here shapes your videos" : `Here's what we found on ${sourceUrl ?? "your site"}. Click anything to fix it.`}
              />
            </div>
          ) : null}
          {banner}

          {/* 名片 */}
          <section className="@container relative overflow-hidden rounded-3xl p-9" style={{ backgroundColor: b.surface, color: b.ink }}>
            {/* 窄屏(笔记本 + 演示面板)时 Logo 掉到下方，色板不被挤成两列 */}
            <div className="flex flex-col gap-7 @[680px]:flex-row @[680px]:gap-8">
              <div className="min-w-0 flex-1">
                {cardLabel("Brand name")}
                {draft ? (
                  <input
                    autoFocus
                    placeholder="YOUR BRAND NAME"
                    className="w-full bg-transparent text-[36px] leading-[44px] font-extrabold tracking-[-0.01em] uppercase placeholder:text-[#250B03]/25 focus:outline-none"
                    style={{ color: b.ink }}
                  />
                ) : (
                  <InlineEdit
                    value={kit.name}
                    editable={editable}
                    placeholder="Brand name"
                    ink={b.ink}
                    onSave={() => onSaveField?.("Brand name")}
                    textStyle={{ fontFamily: b.head, fontWeight: b.headWeight ?? 500, fontSize: 44, lineHeight: "52px", letterSpacing: b.upper ? "0.02em" : "-0.01em", textTransform: b.upper ? "uppercase" : undefined }}
                  >
                    {(v) => (
                      <h1 className="text-balance" style={{ fontFamily: b.head, fontWeight: b.headWeight ?? 500, fontSize: 44, lineHeight: "52px", letterSpacing: b.upper ? "0.02em" : "-0.01em", textTransform: b.upper ? "uppercase" : undefined }}>
                        {v}
                      </h1>
                    )}
                  </InlineEdit>
                )}
                {b.url || draft ? cardLabel("Website", "mt-5") : null}
                {b.url || draft ? (
                  <div className="flex items-center gap-1.5 text-[13px]" style={{ color: tint(b.ink, 0.72) }}>
                    <Link2 size={13} />
                    {draft ? (
                      <input placeholder="yourbrand.com" className="bg-transparent placeholder:text-black/30 focus:outline-none" />
                    ) : (
                      <InlineEdit value={b.url} editable={editable} placeholder="yourbrand.com" ink={b.ink} onSave={() => onSaveField?.("Website")} textStyle={{ fontSize: 13 }} inputClass="h-7">
                        {(v) => (
                          <a href={`https://${v.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                            {v}
                          </a>
                        )}
                      </InlineEdit>
                    )}
                  </div>
                ) : null}
                {cardLabel("Tagline", "mt-5")}
                <InlineEdit
                  value={draft ? "" : b.tagline}
                  editable={editable}
                  placeholder="Your tagline"
                  ink={b.ink}
                  onSave={() => onSaveField?.("Tagline")}
                  inputClass="h-9"
                  textStyle={{ fontFamily: b.head, fontStyle: b.head === SERIF ? "italic" : undefined, fontSize: 18, lineHeight: "28px", color: tint(b.ink, 0.9) }}
                />
                {/* 颜色 */}
                {/* 色板放在白色托盘里：Background 就是名片底色，直接放在名片上会看不见 */}
                {cardLabel("Colors", "mt-5")}
                <div className={`flex w-fit max-w-full flex-wrap items-end gap-2.5 ${draft ? "" : "rounded-2xl bg-white p-3 pb-2.5 shadow-[0_1px_2px_rgba(37,11,3,0.06)]"}`}>
                  {b.colors.map((c) => (
                    <div key={c.role} className="group/sw w-[60px]">
                      <button
                        type="button"
                        title={editable ? `Change ${c.role} color` : c.hex}
                        disabled={!editable}
                        aria-expanded={picker?.role === c.role}
                        onClick={(e) => {
                          const el = e.currentTarget;
                          setPicker((p) => (p?.role === c.role ? null : { role: c.role, anchor: el }));
                        }}
                        className={`relative block h-11 w-full rounded-lg transition-transform ${picker?.role === c.role ? "ring-2 ring-[#FF5E1A] ring-offset-2" : ""} ${editable ? "cursor-pointer hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none" : "cursor-default"}`}
                        style={{ backgroundColor: c.hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0/.08)" }}
                      >
                        {/* 常显小铅笔：色块可以点开改色 */}
                        {editable ? (
                          <span className="pointer-events-none absolute right-1 bottom-1 flex size-[18px] items-center justify-center rounded-full bg-white/90 text-[#6F6C6C] shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                            <Pencil size={10} />
                          </span>
                        ) : null}
                      </button>
                      <div className="mt-1.5 text-[11px] leading-[14px] font-medium text-[#250B03]">{c.role}</div>
                      <div className="text-[11px] leading-[14px] text-[#6F6C6C] tabular-nums">{c.hex.toUpperCase()}</div>
                    </div>
                  ))}
                  {editable ? (
                    <>
                    <button
                      type="button"
                      title="Add color"
                      onClick={(e) => {
                        const role = `Color ${b.colors.length + 1}`;
                        const el = e.currentTarget;
                        setAddedRoles((r) => [...r, role]);
                        setPicker({ role, anchor: el });
                      }}
                      className={`mb-[30px] flex h-11 w-[60px] items-center justify-center rounded-lg transition-colors ${draft ? "" : "bg-[#F5F5F5] text-[#6F6C6C] hover:bg-[#EDEDED]"}`}
                      style={draft ? { backgroundColor: dark ? "rgb(255 255 255/.08)" : "rgb(0 0 0/.05)", color: tint(b.ink, 0.7) } : undefined}
                    >
                      <Plus size={16} />
                    </button>
                    {picker ? (
                      <ColorPopover
                        key={picker.role}
                        anchor={picker.anchor}
                        role={picker.role}
                        value={b.colors.find((c) => c.role === picker.role)?.hex ?? "#9E9E9E"}
                        onChange={(hex) => setColorEdits((m) => ({ ...m, [picker.role]: hex }))}
                        onClose={() => setPicker(null)}
                        onRemove={
                          addedRoles.includes(picker.role)
                            ? () => {
                                setAddedRoles((r) => r.filter((x) => x !== picker.role));
                                setPicker(null);
                              }
                            : undefined
                        }
                      />
                    ) : null}
                    </>
                  ) : null}
                </div>
              </div>
              {/* Logo */}
              <div className="w-full max-w-[240px] shrink-0 @[680px]:w-[200px]">
                {cardLabel("Logo")}
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/svg+xml,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setLogoUrl(URL.createObjectURL(file));
                      onSaveField?.("Logo");
                    }
                    e.target.value = "";
                  }}
                />
                {(noLogo || draft) && !logoUrl ? (
                  <button
                    type="button"
                    onClick={() => logoInput.current?.click()}
                    className="flex h-[120px] w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-white/70 text-[13px] font-semibold text-[#250B03] ring-1 ring-black/[.06] transition-colors hover:bg-white"
                  >
                    <Upload size={18} className="text-[#6F6C6C]" />
                    Upload logo
                    <span className="text-[11px] font-medium text-[#6F6C6C]">PNG or SVG</span>
                  </button>
                ) : (
                  <div className="group/logo relative flex h-[120px] items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-black/[.06]">
                    {logoUrl ? <img src={logoUrl} alt="Logo" className="max-h-[84px] max-w-[80%] object-contain" /> : starter ? <span className="text-[12px] font-medium text-[#6F6C6C]">Uses your logo</span> : <Wordmark kit={kit} size={18} color={isDark(brandOf(kit).surface) ? "#111" : brandOf(kit).ink} />}
                    {/* 右上角常显 Replace,一眼看出 Logo 可以换 */}
                    {editable && !starter ? (
                      <button
                        type="button"
                        onClick={() => logoInput.current?.click()}
                        className="absolute top-2 right-2 flex h-7 items-center gap-1 rounded-md bg-[#F5F5F5] px-2 text-[12px] font-medium text-[#6F6C6C] transition-colors hover:bg-[#EDEDED] hover:text-[#250B03]"
                      >
                        <Pencil size={12} />
                        Replace
                      </button>
                    ) : null}
                  </div>
                )}
                {noLogo && !logoUrl ? (
                  <p className="mt-2 text-[11px] leading-4" style={{ color: tint(b.ink, 0.65) }}>
                    We couldn&apos;t find a logo on the site. The AI never draws logos, so upload yours.
                  </p>
                ) : null}
              </div>
            </div>
            {locked ? (
              <div className="mt-6 flex items-center gap-2 border-t pt-4 text-[12px] font-medium" style={{ borderColor: tint(b.ink, 0.15), color: tint(b.ink, 0.8) }}>
                <Lock size={13} />
                Locked to {kit.client}. Every {kit.client} project uses this brand and the AI can&apos;t change it.
              </div>
            ) : null}
          </section>
          {meta && !embedded ? <div className="mt-3 px-1 text-[12px] text-[#6F6C6C]">{meta}</div> : null}

          {/* 字段：顺序和排法照 Higgsfield(Selling points 整行 → Aesthetics | Audience 竖两行 → Fonts → Description → Socials) */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {!starter ? (
              <Field label="Selling points" icon={<Target size={14} />} text={b.selling.join("\n")} placeholder="Main reasons to buy, e.g. Free shipping over $50" wide {...f("Selling points")}>
                {b.selling.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {b.selling.map((s) => (
                      <li key={s} className="rounded-md bg-[#F7F7F7] px-2.5 py-1 text-[13px] leading-5">
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Field>
            ) : null}
            <Field label="Aesthetics" icon={<Eye size={14} />} text={b.aesthetics} placeholder="Look and feel, e.g. Soft daylight, muted colors" {...f("Aesthetics")} />
            {!starter ? <Field label="Audience" icon={<Users size={14} />} text={b.audience} placeholder="Who the videos are for, e.g. Women 25–40 who care about clean ingredients" tall {...f("Audience")} /> : null}
            <Field label="Fonts" icon={<Type size={14} />} text={draft ? "" : `${b.fonts.head} / ${b.fonts.body}`} placeholder="Display and body fonts, e.g. Playfair Display and Inter" {...f("Fonts")}>
              {draft ? null : (
                <div className="flex items-baseline gap-4">
                  <span className="text-[28px] leading-8 text-[#250B03]" style={{ fontFamily: b.head, fontWeight: b.headWeight ?? 500 }}>
                    Aa
                  </span>
                  <span className="text-[13px] leading-5 text-[#6F6C6C]">
                    <span className="text-[#250B03]">{b.fonts.head}</span> for titles
                    <br />
                    <span className="text-[#250B03]">{b.fonts.body}</span> for captions
                  </span>
                </div>
              )}
            </Field>
            {!starter ? <Field label="Description" icon={<AlignLeft size={14} />} text={b.description} placeholder="What the brand sells, who it's for and what makes it different" wide {...f("Description")} /> : null}
            {!starter ? (
              <Field label="Socials" icon={<AtSign size={14} />} text={b.socials.join("\n")} placeholder="Instagram, TikTok or other profile link" wide {...f("Socials")}>
                {b.socials.length ? (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                    {b.socials.map((s) => (
                      <span key={s} className="text-[#250B03]">
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}
              </Field>
            ) : null}
          </div>
          {/* 视频专用(Higgsfield 做的是广告图，没有这几项;视频需要声音和节奏) */}
          <h3 className="mt-8 text-[14px] leading-5 font-semibold text-[#250B03]">For video</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Tone of voice" icon={<MessageCircle size={14} />} text={b.tone.join(", ")} placeholder="How you sound, e.g. Calm, Expert" {...f("Tone of voice")}>
              {b.tone.length ? <p>{b.tone.join(" · ")}</p> : null}
            </Field>
            {!starter ? (
              <Field label="Voiceover" icon={<Mic size={14} />} text={b.voice ? `${b.voice.name} · ${b.voice.note}` : ""} placeholder="Describe the voice, e.g. warm female voice, slow pace. Add how to say your brand name." missing={review} {...f("Voiceover")}>
                {b.voice ? (
                  <div>
                    <span className="block font-semibold">{b.voice.name}</span>
                    <span className="block text-[12px] leading-4 text-[#6F6C6C]">{b.voice.note}</span>
                  </div>
                ) : null}
              </Field>
            ) : null}
            <Field label="Video style" icon={<Film size={14} />} text={b.video ?? ""} placeholder="Pace, captions, end card — or match a video you like" missing={review} wide {...f("Video style")} />
          </div>

          {/* 产品和人物：存在 Products / Avatars 库里，这里按品牌预览 */}
          {!starter ? (
            /* Products 和 Avatars 上下两行，不并排 */
            <div className="mt-8 flex flex-col gap-8">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-[16px] leading-6 font-semibold text-[#250B03]">Products</h3>
                  <span className="text-[13px] text-[#9E9E9E] tabular-nums">{b.products.length}</span>
                  {onShowProducts ? (
                    <button type="button" onClick={onShowProducts} className="ml-auto text-[13px] font-medium text-[#6F6C6C] hover:text-[#250B03]">
                      Open in Products
                    </button>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap items-start gap-3">
                  {b.products.map((p) => (
                    <figure key={p.name} className="w-[112px]">
                      <img src={p.src} alt="" className="aspect-square w-full rounded-lg bg-[#F7F7F7] object-cover" />
                      <figcaption className="mt-1.5 truncate text-[12px] leading-4 text-[#250B03]">{p.name}</figcaption>
                    </figure>
                  ))}
                  {editable ? <AddTile label="Add product" /> : null}
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-[16px] leading-6 font-semibold text-[#250B03]">Avatars</h3>
                  <span className="text-[13px] text-[#9E9E9E] tabular-nums">{b.avatars.length}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-start gap-3">
                  {b.avatars.map((a) => (
                    <figure key={a.name} className="w-[112px]">
                      <img src={a.src} alt="" className="aspect-square w-full rounded-lg bg-[#F7F7F7] object-cover object-top" />
                      <figcaption className="mt-1.5 truncate text-[12px] leading-4 text-[#250B03]">{a.name}</figcaption>
                    </figure>
                  ))}
                  {editable ? <AddTile label="Add avatar" /> : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {flow ? <FlowFooter onBack={onBack} next="Save Brand Kit" onNext={onContinue} /> : null}
    </div>
  );
}

/** 产品和人物的添加格子：和图片一样 112×112,全部同尺寸 */
function AddTile({ label }: { label: string }) {
  return (
    <button
      type="button"
      className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-[#F7F7F7] text-[12px] font-medium text-[#6F6C6C] transition-colors hover:bg-[#F0F0F0] hover:text-[#250B03] aspect-square w-[112px]`}
    >
      <Plus size={16} />
      {label}
    </button>
  );
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    bl = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * bl < 120;
}
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function tint(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ---------- 「⋯」菜单 ---------- */

export type MenuItem = { label: string; icon: ReactNode; onClick?: () => void; danger?: boolean; right?: ReactNode; hint?: string } | "sep";

export function MoreMenu({ items, open, setOpen }: { items: MenuItem[]; open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="More"
        onClick={() => setOpen(!open)}
        className={`flex size-9 items-center justify-center rounded-md border border-[#E8E8E8] text-[#250B03] transition-colors hover:bg-[#F5F5F5] ${open ? "bg-[#F5F5F5]" : "bg-white"}`}
      >
        <MoreHorizontal size={16} />
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className={`absolute top-11 right-0 z-40 w-[260px] rounded-xl border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
            {items.map((it, i) =>
              it === "sep" ? (
                <div key={i} className="my-1 h-px bg-[#F0F0F0]" />
              ) : (
                <button
                  key={it.label}
                  type="button"
                  onClick={() => {
                    it.onClick?.();
                    if (!it.right) setOpen(false);
                  }}
                  className={`flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[14px] hover:bg-[#F5F5F5] ${it.danger ? "text-[#C93D1C]" : "text-[#250B03]"}`}
                >
                  <span className={it.danger ? "text-[#C93D1C]" : "text-[#6F6C6C]"}>{it.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{it.label}</span>
                    {it.hint ? <span className="block text-[12px] leading-4 text-[#6F6C6C]">{it.hint}</span> : null}
                  </span>
                  {it.right}
                </button>
              ),
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

export const MENU_ICONS = { Rename: <PenLine size={15} />, History: <History size={15} />, Copy: <Copy size={15} />, Users: <Users size={15} />, Lock: <Lock size={15} />, Trash: <Trash2 size={15} /> };
/** 菜单行里的开关(行本身是按钮，开关只做显示，避免按钮套按钮) */
export function MenuSwitch({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-[#FF5E1A]" : "bg-[#D9D9D9]"}`}>
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}

/* ---------- 新建：整页专注 ---------- */

export type SetupState = "input" | "failed" | "reading";

const READ_STEPS = ["Finding your logo", "Picking out colors and fonts", "Reading your products", "Working out your audience and tone"];

export function BrandSetup({ state, onCreate, onManual, onBack, defaultUrl = "" }: { state: SetupState; onCreate: (url: string) => void; onManual: () => void; onVideo?: () => void; onBack: () => void; defaultUrl?: string }) {
  const [url, setUrl] = useState(defaultUrl);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (state !== "reading") return;
    const t = window.setInterval(() => setStep((s) => Math.min(s + 1, READ_STEPS.length - 1)), 650);
    return () => window.clearInterval(t);
  }, [state]);
  const failed = state === "failed";
  const shown = url || "lumea-skin.com";

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <FlowBack onBack={onBack} />
      {state === "reading" ? (
        <div className="flex flex-1 flex-col items-center px-8 pt-[6vh]">
          <FlowHead title={`Reading ${shown}`} sub="About 30 seconds. You'll check everything before it's saved." />
          {/* 名片骨架：读到哪一项，哪一项亮起来 */}
          <div className="mt-8 w-full max-w-[680px] rounded-2xl border border-[#F0F0F0] bg-[#FAFAFA] p-8">
            <div className="flex gap-8">
              <div className="flex-1">
                <div className="h-10 w-[60%] animate-pulse rounded-md bg-[#EDEDED]" />
                <div className="mt-3 h-3 w-[30%] animate-pulse rounded bg-[#EDEDED]" />
                <div className="mt-6 h-4 w-[70%] animate-pulse rounded bg-[#EDEDED]" />
                <div className="mt-6 flex gap-2.5">
                  {["#F2C4C4", "#C9707D", "#A8B5A0", "#FBF4EC", "#2B1E1A"].map((c, i) => (
                    <span key={c} className="size-12 rounded-lg transition-colors duration-500" style={{ backgroundColor: step >= 1 ? c : "#EDEDED", transitionDelay: `${i * 80}ms` }} />
                  ))}
                </div>
              </div>
              <div className="flex h-[120px] w-[200px] items-center justify-center rounded-xl bg-white ring-1 ring-black/[.05]">
                <span className="text-[18px] tracking-[0.3em] text-[#2B1E1A]" style={{ fontFamily: SERIF }}>
                  LUMEA
                </span>
              </div>
            </div>
          </div>
          <ul className="mt-6 w-full max-w-[680px] space-y-2">
            {READ_STEPS.map((s, i) => (
              <li key={s} className={`flex items-center gap-2.5 text-[14px] transition-colors ${i <= step ? "text-[#250B03]" : "text-[#9E9E9E]"}`}>
                <span className={`flex size-4 items-center justify-center rounded-full ${i < step ? "bg-[#250B03] text-white" : i === step ? "ring-2 ring-[#FF5E1A]" : "ring-1 ring-[#D9D9D9]"}`}>
                  {i < step ? <Check size={10} strokeWidth={3} /> : null}
                </span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center px-8 pt-[10vh]">
          {/* 照 Higgsfield:小标签 + ENTER YOUR WEBSITE + 一个网址框 + 大按钮 + or + 手动 */}
          <FlowHead title="Enter your website" sub="We'll analyze your business and generate your Brand Kit" />
          <form
            className="mt-8 w-full max-w-[420px]"
            onSubmit={(e) => {
              e.preventDefault();
              onCreate(url.trim());
            }}
          >
            <div className="relative">
              <Globe size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6F6C6C]" />
              <input
                autoFocus
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-invalid={failed}
                placeholder="www.yourwebsite.com"
                className="h-[52px] w-full rounded-lg border border-[#E8E8E8] bg-white pr-4 pl-11 text-[16px] text-[#250B03] placeholder:text-[#9E9E9E] hover:border-[#C9C9C9] focus-visible:border-[#FF5E1A] focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/[.12] focus-visible:outline-none aria-[invalid=true]:border-[#EB502D] aria-[invalid=true]:focus-visible:ring-[#EB502D]/[.12]"
              />
            </div>
            {failed ? <p className="mt-2 text-[13px] text-[#C93D1C]">We couldn&apos;t open {url || "that site"}. Check the address, or create your brand kit manually.</p> : null}
            <button type="submit" className={`mt-3 h-12 w-full text-[16px] ${CTA}`}>
              Create my Brand Kit
            </button>
          </form>
          <div className="my-5 flex w-full max-w-[420px] items-center gap-3 text-[13px] text-[#9E9E9E]">
            <span className="h-px flex-1 bg-[#EDEDED]" />
            or
            <span className="h-px flex-1 bg-[#EDEDED]" />
          </div>
          <button
            type="button"
            onClick={onManual}
            className="h-12 w-full max-w-[420px] rounded-lg border border-[#E8E8E8] bg-[#F7F7F7] text-[15px] font-semibold text-[#250B03] transition-colors hover:border-[#D6D6D6] hover:bg-[#F0F0F0]"
          >
            Create Brand Kit manually
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- 新建最后一步：选产品(照 Higgsfield:审阅后从网站读到的商品里选，可用链接 / 上传补充) ---------- */

const FOUND = [
  { src: MEDIA.serum1, name: "Glow Serum 30ml", price: "$38" },
  { src: MEDIA.serum2, name: "Night Repair Serum", price: "$42" },
  { src: MEDIA.serum3, name: "Holiday Gift Set", price: "$65" },
  { src: MEDIA.serum4, name: "Hydra Mist", price: "$24" },
  { src: MEDIA.serumSquare, name: "Glow Serum Mini", price: "$16" },
];

export function BrandProductsStep({ manual, sourceUrl = "lumea-skin.com", onBack, onSave }: { manual?: boolean; sourceUrl?: string; onBack?: () => void; onSave?: (n: number) => void }) {
  const list = manual ? [] : FOUND;
  const [picked, setPicked] = useState<string[]>(list.slice(0, 4).map((p) => p.name));
  const toggle = (n: string) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <FlowBack onBack={onBack} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] px-8 pt-2 pb-12">
          <FlowHead
            title={manual ? "Add your products" : "Pick your products"}
            sub={manual ? "Videos show these exactly as they look. You can add more later." : `We found ${list.length} products on ${sourceUrl}. Videos only use the ones you pick.`}
          />
          {list.length ? (
            <div className="mt-8 flex items-center text-[13px]">
              <span className="font-semibold text-[#250B03] tabular-nums">{picked.length} selected</span>
              <button type="button" onClick={() => setPicked(picked.length === list.length ? [] : list.map((p) => p.name))} className="ml-auto font-medium text-[#6F6C6C] hover:text-[#250B03]">
                {picked.length === list.length ? "Clear all" : "Select all"}
              </button>
            </div>
          ) : null}
          <div className={`grid grid-cols-4 gap-3 ${list.length ? "mt-3" : "mt-8"}`}>
            {list.map((p) => {
              const on = picked.includes(p.name);
              return (
                <button
                  key={p.name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(p.name)}
                  className={`group overflow-hidden rounded-xl border bg-white text-left transition-[border-color,box-shadow] ${on ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/[.12]" : "border-[#E8E8E8] hover:border-[#C9C9C9]"}`}
                >
                  <div className="relative">
                    <img src={p.src} alt="" className="aspect-square w-full bg-[#F7F7F7] object-cover" />
                    <span className={`absolute top-2 right-2 flex size-5 items-center justify-center rounded-md ${on ? "bg-[#FF5E1A] text-white" : "bg-white/90 ring-1 ring-black/10"}`}>
                      {on ? <Check size={12} strokeWidth={3} /> : null}
                    </span>
                  </div>
                  <div className="px-3 py-2.5">
                    <div className="truncate text-[13px] leading-5 font-semibold text-[#250B03]">{p.name}</div>
                    <div className="text-[12px] leading-4 text-[#6F6C6C]">{p.price}</div>
                  </div>
                </button>
              );
            })}
            <AddCard icon={<Link2 size={18} />} title="Add from link" sub="Paste a product page" />
            <AddCard icon={<Upload size={18} />} title="Upload photos" sub="PNG or JPG" />
          </div>
        </div>
      </div>
      <FlowFooter
        onBack={onBack}
        next={picked.length && !manual ? `Save Brand Kit · ${picked.length} product${picked.length > 1 ? "s" : ""}` : "Save Brand Kit"}
        onNext={() => onSave?.(manual ? 0 : picked.length)}
        extra={manual ? <span className="text-[13px] text-[#6F6C6C]">You can skip this for now</span> : null}
      />
    </div>
  );
}

function AddCard({ icon, title, sub }: { icon: ReactNode; title: string; sub: string }) {
  return (
    <button
      type="button"
      className="flex aspect-[1/1.24] flex-col items-center justify-center gap-1 rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] text-center transition-colors hover:border-[#D6D6D6] hover:bg-[#F0F0F0]"
    >
      <span className="mb-1 text-[#6F6C6C]">{icon}</span>
      <span className="text-[13px] font-semibold text-[#250B03]">{title}</span>
      <span className="text-[12px] text-[#6F6C6C]">{sub}</span>
    </button>
  );
}

/* ---------- 版本记录(⋯ 菜单 → Version history) ---------- */

export function VersionList({ canRestore, onRestore }: { canRestore: boolean; onRestore?: (v: string) => void }) {
  const rows = [
    ["v4", "Mia Chen", "Dec 12", "Accent changed to Sage; added Hydra Mist"],
    ["v3", "Mia Chen", "Dec 8", "Locked to LUMEA"],
    ["v2", "Monica", "Dec 4", "Added voice Kiki and how to say LUMEA"],
    ["v1", "Monica", "Dec 2", "Created from lumea-skin.com"],
  ] as const;
  return (
    <ol className="relative">
      {rows.map(([v, by, d, what], i) => (
        <li key={v} className="relative flex gap-3 pb-5 last:pb-0">
          {i < rows.length - 1 ? <span className="absolute top-5 bottom-0 left-[7px] w-px bg-[#E8E8E8]" /> : null}
          <span className={`mt-1 size-[15px] shrink-0 rounded-full ${i === 0 ? "bg-[#250B03]" : "border-2 border-[#D9D9D9] bg-white"}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[14px] leading-5">
              <span className="font-semibold text-[#250B03]">{v}</span>
              {i === 0 ? <span className="text-[12px] font-medium text-[#0B7A2B]">Current</span> : null}
              <span className="ml-auto text-[12px] text-[#6F6C6C]">
                {by} · {d}
              </span>
            </div>
            <p className="mt-0.5 text-[13px] leading-5 text-[#6F6C6C]">{what}</p>
            {i > 0 && canRestore ? (
              <button type="button" onClick={() => onRestore?.(v)} className="mt-1 text-[12px] font-semibold text-[#250B03] underline-offset-2 hover:underline">
                Restore {v}
              </button>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
