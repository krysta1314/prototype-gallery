"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Box,
  Check,
  CircleHelp,
  Copy,
  ExternalLink,
  LayoutGrid,
  Maximize2,
  Megaphone,
  Minus,
  Plus,
  Scissors,
  Search,
  ShoppingBag,
  Smartphone,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES, SKILLS, type Category, type Skill } from "./skills/data";
import { SkillMedia } from "./skills/ui";
import { SiteHeader } from "@/components/site-header/site-header";
import { FAQ, MCP_URL, SHOWCASE } from "./content";

/* ============================================================================
   BuzzVideo MCP · 落地页(2026-12-08 起整页照 imagine.art/mcp 的结构重做,全深色):
   首屏(客户端切换 + 标题 + Connect / How to connect + 地平线光晕背景)
   → 功能轮播(中间大卡、左右露半张) → Use Cases(Skill 库) → 模型拼图 → FAQ → footer。
   原来首屏的三栏接入步骤收进「How to connect?」弹窗。文案 BuzzVideo 原创,素材都是 BuzzVideo 真实成片。
   ========================================================================== */

const ORANGE = "#ff6a1f";
const head = { fontFamily: "var(--font-bricolage)" } as const;

const CDN = "https://asset.buzzvideo.ai/buzzvideo/video";
const V = {
  p1: `${CDN}/2026/05/29/d4328730-24af-46ee-bc89-e26bbe325a32_a2a4cd65.mp4`,
  p2: `${CDN}/2026/05/29/c945fe67-451e-45c5-b366-f87163cb4dc4_475816e0.mp4`,
  p3: `${CDN}/2026/05/29/9bfad240-2a88-4c13-bbd1-40270292c083_aab1787b.mp4`,
  p4: `${CDN}/2026/05/29/63856cf7-367d-403a-8dea-e2df80488850_61460b08.mp4`,
  p5: `${CDN}/2026/07/09/8e587c86-c8a9-4459-b689-d5c7decf56c9_fd8afe68.mp4`,
  p6: `${CDN}/2026/05/29/c74a1c85-be68-429f-9d19-b8e132ce379a_d0ec8bc8.mp4`,
  L1: `${CDN}/2026/05/29/2d4a2eff-b274-4ee0-a765-817e7c69e8b1_471ed688.mp4`,
  L2: `${CDN}/2026/05/29/c6279d82-5ec4-4dc0-89d9-76956d194de4_2f7f618f.mp4`,
  L3: `${CDN}/2026/05/29/c7f3d1ba-206f-4dc4-bddd-283f3487471f_3f5ed6a1.mp4`,
};

function Vid({ src, className = "", radius = "rounded-xl", muteToggle = false }: { src: string; className?: string; radius?: string; muteToggle?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    const vid = ref.current;
    if (!el || !vid) return;
    vid.muted = true;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? vid.play().catch(() => {}) : vid.pause()),
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const toggleMute = () => {
    const vid = ref.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };
  return (
    <div ref={wrap} className={`relative overflow-hidden ${radius} ${className}`}>
      <video ref={ref} src={src} muted loop playsInline preload="none" className="size-full bg-black/10 object-cover" />
      {muteToggle && (
        <button
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          className="absolute bottom-2 right-2 grid size-6 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/60"
        >
          {muted ? <VolumeX className="size-3.5" strokeWidth={2} /> : <Volume2 className="size-3.5" strokeWidth={2} />}
        </button>
      )}
    </div>
  );
}

/* ---------- Hero connect panel:客户端 tabs + 3 步 + URL(照 Magnific) ---------- */
/* 每个客户端有各自的接入步骤与连接方式 */
/* 连接面板:模式只留 MCP(CLI / Skill 两个 tab 已按需求去掉)× 客户端 + 三列编号步骤 */
const MODES = ["MCP"] as const;
// 顺序照线上 buzzvideo.ai/mcp:Claude 在前
const PANEL_CLIENTS = ["Claude", "ChatGPT", "Grok Bot"] as const;
type Mode = (typeof MODES)[number];
type Step = {
  t: string;
  d: string;
  hi?: string[];
  /** ghost = 描边幽灵按钮(外链),solid = 白底实心按钮(带客户端图标),url/cmd = 可复制胶囊 */
  action?: { kind: "url" | "cmd" | "ghost" | "solid"; value: string; href?: string };
};

/** BuzzVideo 在 Grok Bot 插件目录里的 ID,待上架后由开发提供 */
const GROK_PLUGIN_ID = "";

function stepsFor(mode: Mode, client: string): Step[] {
  // 标题里的 [bv] 会渲染成 BuzzVideo 品牌图标,[>] 渲染成箭头。
  // 第一步给描边幽灵按钮(跳出去装),最后一步给白底实心按钮(回到客户端里开始用),
  // 主次靠按钮权重区分,不靠文案强调。
  const finalStep: Step = {
    t: "Connect and start creating",
    d: `After signing in, ask ${client} to generate an image or video with BuzzVideo.`,
    hi: ["generate an image or video with BuzzVideo."],
    action: { kind: "solid", value: "Start creating" },
  };

  // Claude 走「复制 URL → Customize → 连上」的三步:它没有插件目录,要手动粘 connector URL
  if (client === "Claude") {
    return [
      {
        t: "Copy the[bv]BuzzVideo connector URL",
        d: "You'll paste this URL into Claude in the next step",
        action: { kind: "url", value: MCP_URL },
      },
      {
        t: "Go to Claude[>]Customize",
        d: "Click the button below to add BuzzVideo on claude.ai. In Claude desktop, go to Customize[>]Connectors and paste the URL",
        hi: ["BuzzVideo"],
        action: { kind: "ghost", value: "Open Claude Customize" },
      },
      {
        t: "Connect, sign in and start",
        d: "Sign in, then ask Claude to generate an image or video with BuzzVideo.",
        hi: ["generate an image or video with BuzzVideo."],
        action: { kind: "solid", value: "Start creating" },
      },
    ];
  }

  // Grok Bot 是需要先装的独立应用,比网页版客户端多一步 install
  if (client === "Grok Bot") {
    return [
      {
        t: "Install Grok Bot",
        d: "Download and install Grok Bot before adding the BuzzVideo plugin",
        action: { kind: "ghost", value: "Install Grok Bot", href: "https://x.ai/bot" },
      },
      {
        t: "Add[bv]BuzzVideo plugin to Grok Bot",
        d: "Add the BuzzVideo plugin, then sign in to connect your account",
        // Higgsfield 的按钮是 Grok Bot 深链 grokbot://app/v1/plugin/add?id=<插件 ID>,
        // BuzzVideo 插件上架 Grok Bot 后把 ID 填进 GROK_PLUGIN_ID 即可
        action: { kind: "ghost", value: "Add BuzzVideo plugin", href: GROK_PLUGIN_ID ? `grokbot://app/v1/plugin/add?id=${GROK_PLUGIN_ID}` : undefined },
      },
      // 图 1 里 Grok Bot 第三步没有按钮:前两步已经各有一个跳出去的按钮,
      // 第三步是「回到 Grok Bot 里说句话」,没有可点的落点
      { ...finalStep, action: undefined },
    ];
  }

  return [
    {
      t: `Add[bv]BuzzVideo plugin to ${client}`,
      d: "Find BuzzVideo in the Plugins Directory or click the button below. Then click Add and sign in",
      hi: ["BuzzVideo"],
      action: { kind: "ghost", value: "Add BuzzVideo plugin" },
    },
    finalStep,
  ];
}

/* 下方各区块的 CTA 统一滚回顶部的连接面板(原型里没有真实落地页) */
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
}

/* BuzzVideo 品牌图标(官方 logo.svg,渐变 id 加前缀避免与页面其它 svg 撞) */
function BuzzGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M27.4314 23.0865C27.4314 20.2419 25.7419 18.2453 23.3585 17.3929C22.5004 17.0873 21.559 16.9285 20.5696 16.9285L19.2279 18.5639L11.1557 28.4007L11.2613 22.8104C11.3181 19.7644 10.2453 18.1247 7.09167 18.1507L5.15548 18.1637L14.1691 6.3469L14.1913 13.1933C14.1993 15.4519 15.383 16.8078 17.7984 16.9285C20.9955 16.9285 23.6087 14.3677 23.6087 11.2436C23.6087 8.11513 20.9955 5.55957 17.7984 5.55957H8.67188C6.78626 5.55957 5.84345 5.55957 5.25766 6.14536C4.67188 6.73114 4.67188 7.67395 4.67188 9.55957V25.2445C4.67188 27.1301 4.67188 28.0729 5.25766 28.6587C5.84345 29.2445 6.78626 29.2445 8.67188 29.2445H21.1366C24.599 29.2445 27.4314 26.4728 27.4314 23.0865Z" fill="url(#bv-glyph-a)" />
      <path d="M24.9326 0.650635C25.2625 3.07517 27.3071 4.95474 29.7635 4.95495C27.3074 4.95516 25.2629 6.83431 24.9326 9.25842C24.6022 6.83436 22.5576 4.95526 20.1016 4.95495C22.5579 4.95465 24.6026 3.07512 24.9326 0.650635Z" fill="url(#bv-glyph-b)" />
      <defs>
        <linearGradient id="bv-glyph-a" x1="4.67188" y1="5.55957" x2="32.3461" y2="19.4595" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFA73C" />
          <stop offset="0.966346" stopColor="#FF5255" />
        </linearGradient>
        <linearGradient id="bv-glyph-b" x1="20.1016" y1="0.650635" x2="31.0463" y2="7.07198" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFA73C" />
          <stop offset="0.966346" stopColor="#FF5255" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* MCP (Model Context Protocol) 官方字形 */
function McpGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" className={className} aria-hidden>
      <path d="M15.688 2.343a2.588 2.588 0 00-3.61 0l-9.626 9.44a.863.863 0 01-1.203 0 .823.823 0 010-1.18l9.626-9.44a4.313 4.313 0 016.016 0 4.116 4.116 0 011.204 3.54 4.3 4.3 0 013.609 1.18l.05.05a4.115 4.115 0 010 5.9l-8.706 8.537a.274.274 0 000 .393l1.788 1.754a.823.823 0 010 1.18.863.863 0 01-1.203 0l-1.788-1.753a1.92 1.92 0 010-2.754l8.706-8.538a2.47 2.47 0 000-3.54l-.05-.049a2.588 2.588 0 00-3.607-.003l-7.172 7.034-.002.002-.098.097a.863.863 0 01-1.204 0 .823.823 0 010-1.18l7.273-7.133a2.47 2.47 0 00-.003-3.537z" />
      <path d="M14.485 4.703a.823.823 0 000-1.18.863.863 0 00-1.204 0l-7.119 6.982a4.115 4.115 0 000 5.9 4.314 4.314 0 006.016 0l7.12-6.982a.823.823 0 000-1.18.863.863 0 00-1.204 0l-7.119 6.982a2.588 2.588 0 01-3.61 0 2.47 2.47 0 010-3.54l7.12-6.982z" />
    </svg>
  );
}

/* Claude 官方字形 */
function ClaudeGlyph({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    // 官方彩色版:固定品牌橙,不跟 currentColor —— 选中态底色转白时它仍然认得出
    <svg viewBox="0 0 24 24" fill={mono ? "currentColor" : "#D97757"} fillRule="evenodd" className={className} aria-hidden>
      <path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" />
    </svg>
  );
}

/* OpenAI (ChatGPT) 官方字形 */
function OpenAiGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" className={className} aria-hidden>
      <path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z" />
    </svg>
  );
}

/* Grok Bot 官方字形(LobeHub icons · grokbot),单色 evenodd 镂空，跟随 currentColor,选中态白底上也认得出 */
function GrokGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="1.5 1.5 21 21" fill="currentColor" fillRule="evenodd" className={className} aria-hidden>
      <path d="M 21.675 8.364 C 22.181 9.711 22.401 11.160 22.318 12.596 C 22.240 13.947 21.893 15.281 21.305 16.500 C 19.286 20.674 14.707 23.000 10.145 22.167 C 9.064 21.970 8.015 21.599 7.049 21.073 C 6.010 20.506 5.070 19.758 4.283 18.874 C 3.438 17.927 2.772 16.824 2.325 15.636 C 1.819 14.289 1.599 12.840 1.682 11.404 C 1.760 10.053 2.107 8.719 2.695 7.500 C 4.714 3.326 9.293 1.000 13.855 1.833 C 14.936 2.030 15.985 2.401 16.951 2.927 C 17.990 3.494 18.930 4.242 19.717 5.126 C 20.562 6.073 21.228 7.177 21.675 8.364 Z M 12.012 6.137 L 12.309 6.139 L 12.599 6.198 L 12.871 6.314 L 13.114 6.485 L 13.310 6.706 L 13.490 6.943 L 13.665 7.183 L 13.838 7.423 L 14.010 7.666 L 14.178 7.911 L 14.344 8.157 L 14.509 8.405 L 14.670 8.653 L 14.830 8.903 L 14.986 9.155 L 15.124 9.418 L 15.206 9.703 L 15.222 9.998 L 15.171 10.290 L 15.052 10.562 L 14.872 10.797 L 14.641 10.982 L 14.374 11.108 L 14.083 11.168 L 13.787 11.160 L 13.500 11.086 L 13.235 10.954 L 13.003 10.767 L 12.817 10.537 L 12.659 10.287 L 12.497 10.037 L 12.334 9.790 L 12.170 9.542 L 12.003 9.296 L 11.837 9.051 L 11.667 8.807 L 11.495 8.565 L 11.322 8.323 L 11.148 8.084 L 10.978 7.839 L 10.869 7.565 L 10.839 7.271 L 10.890 6.979 L 11.016 6.712 L 11.209 6.486 L 11.449 6.312 L 11.721 6.195 Z M 16.385 4.055 L 16.653 4.082 L 16.911 4.159 L 17.157 4.272 L 17.386 4.412 L 17.600 4.576 L 17.793 4.764 L 17.972 4.967 L 18.144 5.175 L 18.313 5.386 L 18.475 5.601 L 18.633 5.818 L 18.787 6.041 L 18.934 6.267 L 19.077 6.495 L 19.214 6.728 L 19.347 6.963 L 19.474 7.200 L 19.594 7.441 L 19.685 7.696 L 19.736 7.960 L 19.734 8.229 L 19.659 8.486 L 19.488 8.692 L 19.239 8.788 L 18.971 8.769 L 18.720 8.673 L 18.494 8.528 L 18.293 8.347 L 18.119 8.141 L 17.972 7.915 L 17.846 7.677 L 17.716 7.442 L 17.582 7.206 L 17.442 6.976 L 17.298 6.748 L 17.150 6.523 L 16.997 6.300 L 16.838 6.083 L 16.676 5.868 L 16.508 5.655 L 16.336 5.449 L 16.158 5.245 L 16.001 5.026 L 15.884 4.783 L 15.837 4.519 L 15.911 4.264 L 16.121 4.101 Z" />
    </svg>
  );
}

const CLIENT_GLYPH: Record<string, (p: { className?: string; mono?: boolean }) => React.ReactElement> = {
  ChatGPT: OpenAiGlyph,
  Claude: ClaudeGlyph,
  "Grok Bot": GrokGlyph,
};

/* 在描述里把指定词组高亮成白色,其余保持灰色 */
function highlight(text: string, hi: string[] | undefined, keyPrefix: string): React.ReactNode[] {
  if (!hi || hi.length === 0) return [text];
  const esc = hi.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${esc.join("|")})`, "g");
  return text.split(re).map((part, i) =>
    hi.includes(part) ? (
      <span key={`${keyPrefix}-${i}`} className="text-white">{part}</span>
    ) : (
      part
    ),
  );
}

function CopyPill({ value, kind }: { value: string; kind: "url" | "cmd" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <button
      onClick={copy}
      className="inline-flex h-11 max-w-full items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 font-mono text-[13px] text-white/90 transition hover:bg-black/40"
    >
      <span className="truncate">{value}</span>
      {copied ? <Check className="ml-auto size-4 shrink-0 text-[#ff6a1f]" /> : <Copy className="ml-auto size-4 shrink-0 text-white/50" />}
    </button>
  );
}

/* ======================= EXPLORE MORE MODELS ======================= */
/* 各家官方彩色标。渐变 id 加了 bv- 前缀,避免和页面其它 svg 撞;
   同一个组件重复渲染时 id 会重复,但定义完全相同,浏览器取第一个,渲染结果一致 */
function GoogleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M23 12.245c0-.905-.075-1.565-.236-2.25h-10.54v4.083h6.186c-.124 1.014-.797 2.542-2.294 3.569l-.021.136 3.332 2.53.23.022C21.779 18.417 23 15.593 23 12.245z" fill="#4285F4" />
      <path d="M12.225 23c3.03 0 5.574-.978 7.433-2.665l-3.542-2.688c-.948.648-2.22 1.1-3.891 1.1a6.745 6.745 0 01-6.386-4.572l-.132.011-3.465 2.628-.045.124C4.043 20.531 7.835 23 12.225 23z" fill="#34A853" />
      <path d="M5.84 14.175A6.65 6.65 0 015.463 12c0-.758.138-1.491.361-2.175l-.006-.147-3.508-2.67-.115.054A10.831 10.831 0 001 12c0 1.772.436 3.447 1.197 4.938l3.642-2.763z" fill="#FBBC05" />
      <path d="M12.225 5.253c2.108 0 3.529.892 4.34 1.638l3.167-3.031C17.787 2.088 15.255 1 12.225 1 7.834 1 4.043 3.469 2.197 7.062l3.63 2.763a6.77 6.77 0 016.398-4.572z" fill="#EB4335" />
    </svg>
  );
}

function ByteGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M14.944 18.587l-1.704-.445V10.01l1.824-.462c1-.254 1.84-.461 1.88-.453.032 0 .056 2.235.056 4.972v4.973l-.176-.008c-.104 0-.952-.207-1.88-.446z" fill="#00C8D2" fillRule="nonzero" />
      <path d="M7 16.542c0-2.736.024-4.98.064-4.98.032-.008.872.2 1.88.454l1.816.461-.016 4.05-.024 4.049-1.632.422c-.896.23-1.736.445-1.856.469L7 21.523v-4.98z" fill="#3C8CFF" fillRule="nonzero" />
      <path d="M19.24 12.477c0-9.03.008-9.515.144-9.475.072.024.784.207 1.576.406.792.207 1.576.405 1.744.445l.296.08-.016 8.56-.024 8.568-1.624.414c-.888.23-1.728.437-1.856.47l-.24.055v-9.523z" fill="#78E6DC" fillRule="nonzero" />
      <path d="M1 12.509c0-4.678.024-8.505.064-8.505.032 0 .872.207 1.872.454l1.824.461v7.582c0 4.16-.016 7.574-.032 7.574-.024 0-.872.215-1.88.47L1 21.013v-8.505z" fill="#325AB4" />
    </svg>
  );
}

function KlingGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M5.412 13.775A23.193 23.193 0 017.41 9.32c3.17-5.492 7.795-8.757 10.33-7.294C12.038-1.266 4.598.944 1.122 6.964A13.378 13.378 0 00.085 9.22c-.259.739.092 1.534.77 1.926l4.557 2.63z" fill="url(#bv-kling-0)" />
      <path d="M18.588 10.164a23.188 23.188 0 01-1.999 4.455c-3.17 5.492-7.795 8.758-10.33 7.294 5.703 3.293 13.143 1.082 16.619-4.938a13.392 13.392 0 001.037-2.255c.259-.738-.092-1.534-.77-1.925l-4.557-2.63z" fill="url(#bv-kling-1)" />
      <path d="M16.59 14.62c3.17-5.492 3.686-11.13 1.15-12.594C15.207.563 10.582 3.83 7.41 9.32c2.074-3.59 5.809-5.315 8.344-3.852 2.534 1.464 2.908 5.56.835 9.151z" fill="url(#bv-kling-2)" />
      <path d="M7.41 9.32c-3.17 5.492-3.686 11.13-1.15 12.593 2.534 1.464 7.159-1.802 10.33-7.294-2.074 3.591-5.809 5.316-8.344 3.852-2.534-1.463-2.908-5.56-.835-9.15z" fill="url(#bv-kling-3)" />
      <defs>
        <radialGradient cx="0" cy="0" gradientTransform="matrix(7.47772 -12.51022 17.14368 10.24728 5.173 13.637)" gradientUnits="userSpaceOnUse" id="bv-kling-0" r="1">
          <stop offset=".095" stopColor="#FFF959" /><stop offset=".326" stopColor="#0DF35E" /><stop offset=".64" stopColor="#0BF2F9" /><stop offset="1" stopColor="#04A6F0" />
        </radialGradient>
        <radialGradient cx="0" cy="0" gradientTransform="rotate(120.868 6.491 10.491) scale(14.5747 19.9728)" gradientUnits="userSpaceOnUse" id="bv-kling-1" r="1">
          <stop offset=".095" stopColor="#FFF959" /><stop offset=".326" stopColor="#0DF35E" /><stop offset=".64" stopColor="#0BF2F9" /><stop offset="1" stopColor="#04A6F0" />
        </radialGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="bv-kling-2" x1="15.578" x2="18.062" y1="1.798" y2="9.861">
          <stop stopColor="#003EFF" /><stop offset="1" stopColor="#0BFFE7" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="bv-kling-3" x1="8.422" x2="5.938" y1="22.142" y2="14.079">
          <stop stopColor="#003EFF" /><stop offset="1" stopColor="#0BFFE7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* MiniMax 海螺 */
function HailuoGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M24 12C24 5.373 18.6-.017 11.97 0 5.39.017.015 5.39 0 11.97-.017 18.6 5.373 24 12 24h7.885a4.108 4.108 0 004.108-4.108V12.4c.004-.133.007-.266.007-.4zM5.829 18.664c-1.91-1.63-3.088-4.24-3.033-6.9.004-.186.013-.372.03-.558v-.012c.277-3.174 2.327-6.134 5.2-7.509 2.874-1.375 6.466-1.112 9.11.664 2.644 1.777 4.243 5.004 4.056 8.184a11.38 11.38 0 01-.329 2.063c-.066.27-.147.549-.338.75-.19.201-.524.295-.75.134-.216-.154-.248-.456-.266-.72-.15-2.134-.72-4.335-2.162-5.915A6.636 6.636 0 0013.1 6.743a6.858 6.858 0 00-4.577 1.252c-1.099.787-1.962 1.914-2.38 3.2-.416 1.285-.374 2.726.175 3.962a5.24 5.24 0 001.9 2.24c1.467.963 3.475 1.1 5 .23 1.524-.87 2.435-2.758 2.047-4.47-.389-1.712-2.124-3.047-3.87-2.866-.266.027-.648-.002-.657-.27-.008-.207.241-.316.445-.353 1.771-.318 3.67.582 4.64 2.097.973 1.515 1.022 3.544.229 5.16-.794 1.615-2.37 2.795-4.118 3.221-2.357.575-4.491-.105-6.103-1.482h-.002z" fill="url(#bv-hailuo)" />
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id="bv-hailuo" x1=".539" x2="27.487" y1=".884" y2="27.022">
          <stop offset=".09" stopColor="#FFAB0C" /><stop offset=".31" stopColor="#FF5538" /><stop offset=".46" stopColor="#E9405D" /><stop offset=".75" stopColor="#D266DA" /><stop offset=".89" stopColor="#D584EF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* fal 的四菱形字形 */
function AliGlyph({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/prototypes/site/logos/alibaba-color.svg" alt="" aria-hidden className={className} />;
}
function FalGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M7 3.2 9.9 6.1 7 9 4.1 6.1 7 3.2Zm10 0L19.9 6.1 17 9l-2.9-2.9L17 3.2ZM7 15l2.9 2.9L7 20.8 4.1 17.9 7 15Zm10 0 2.9 2.9-2.9 2.9-2.9-2.9L17 15Z" />
    </svg>
  );
}

type ModelGroup = {
  label: string;
  /** img 给了就用静态图当封面;vid 给了就用指定视频;都没给则轮用页面里的成片素材 */
  items: { name: string; glyph: (p: { className?: string }) => React.ReactElement; img?: string; vid?: string }[];
};

/* 模型墙按能力分三块:图片 → 视频 → 音频。字形跟着模型的提供方走 */
const MODEL_GROUPS: ModelGroup[] = [
  {
    label: "Video models",
    items: [
      { name: "Seedance 2.5", glyph: ByteGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-08-12/345831915154104320.mp4" },
      { name: "HappyWan", glyph: AliGlyph, vid: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/aeda5c4a-3836-4061-bdb1-49a3c090284d.mp4" } /* 沙漠蓝裙那条(Monica 12-08 指定) */,
      { name: "HappyWan Prime", glyph: AliGlyph, vid: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-07/388306068788273152.mp4" },
      { name: "Seedance 2.0", glyph: ByteGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340778900600709120.mp4" },
      { name: "Seedance 2.0 Mini", glyph: ByteGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340788772281049088.mp4" },
      { name: "Seedance 2.0 Fast", glyph: ByteGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340778056568332288.mp4" },
      { name: "Kling 3.0", glyph: KlingGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-06-15/324742076992380928.mp4" },
      { name: "Gemini Omni Flash", glyph: GoogleGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338168723166781440.mp4" },
      { name: "MiniMax H3 Max", glyph: HailuoGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338168974464311296.mp4" },
      { name: "MiniMax H3", glyph: HailuoGlyph, vid: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338168062349991936.mp4" },
    ],
  },
  {
    label: "Image models",
    items: [
      { name: "GPT Image 2.5 Sunburst", glyph: FalGlyph, img: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-09-22/41e84722-2481-4772-8bdd-59405d0c1a3b.png" },
      { name: "GPT Image 2.5 Flare", glyph: FalGlyph, img: "https://assets.presslogic.com/aigc/tasks/images/5aa41036-7a0b-479b-aa81-687043ee33df/2026-09-22/4ccb1bdd-33d1-43a1-9acc-ec59014cab81.png" },
      { name: "GPT-image-2", glyph: OpenAiGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338151480492089344.png" },
      { name: "Nano Banana Pro", glyph: GoogleGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338152310918144000.png" },
      { name: "Seedream 5.0 lite", glyph: ByteGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340768870484729856.png" },
      { name: "Nano Banana 2", glyph: GoogleGlyph, img: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-06-24/328062976504422400.png" },
      { name: "Nano Banana 2 Lite", glyph: GoogleGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-22/338150973748862976.png" },
      { name: "Nano Banana", glyph: GoogleGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340764226748473344.png" },
      { name: "Seedream 5.0 Pro", glyph: ByteGlyph, img: "https://assets.presslogic.com/buzzvideo/public/2026-07-29/340773736443600896.png" },
    ],
  },
  {
    label: "Audio models",
    items: [{ name: "Seed Audio 1.0", glyph: ByteGlyph }],
  },
];

/* ============================ FAQ ============================ */


/* ---------- 客户端主题色:地平线光晕跟着顶部选中的客户端变 ---------- */
type Client = (typeof PANEL_CLIENTS)[number];
const CLIENT_RGB: Record<Client, string> = {
  Claude: "217,119,87", // 暖橙
  ChatGPT: "86,178,166", // 冷青
  "Grok Bot": "196,204,218", // 银白
};
const CLAUDE_CONNECT = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=BuzzVideo&connectorUrl=${MCP_URL}`;
const CHATGPT_PLUGIN = "https://chatgpt.com/plugins"; // 和线上 buzzvideo.ai/mcp 的 Add BuzzVideo plugin 一致

/** 「Try in …」:Claude / ChatGPT 直接带着提示词打开;Grok Bot 是桌面应用,没有能带提示词的网址,返回 null 由调用方改成复制 */
function tryUrl(client: Client, prompt: string): string | null {
  if (client === "Claude") return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  if (client === "ChatGPT") return `https://chatgpt.com/?q=${encodeURIComponent(`@BuzzVideo\n\n${prompt}`)}`;
  return null;
}

/* 标题里的小方块图标(客户端 / BuzzVideo) */

/* ---------- 客户端主题:首屏星球的色调、Connect / Try 按钮的底色都跟着顶部选中的客户端变(同 imagine.art/mcp) ---------- */
const CLIENT_THEME: Record<Client, { tint: string; btnBg: string; btnFg: string; tileBg: string; tileFg: string }> = {
  Claude: { tint: "#D17252", btnBg: "#D17252", btnFg: "#ffffff", tileBg: "#D17252", tileFg: "#ffffff" },
  ChatGPT: { tint: "#3FB8A6", btnBg: "#ffffff", btnFg: "#15171B", tileBg: "#ffffff", tileFg: "#15171B" },
  "Grok Bot": { tint: "#9FB0CC", btnBg: "#ffffff", btnFg: "#15171B", tileBg: "#101114", tileFg: "#ffffff" },
};

/* 标题里的小方块图标:尺寸、圆角、阴影照 imagine.art(size 0.92em / radius 0.22em) */
function Tile({ children, bg, fg }: { children: React.ReactNode; bg: string; fg: string }) {
  return (
    <span
      className="inline-flex size-[0.92em] shrink-0 items-center justify-center rounded-[0.22em] shadow-[0_4px_10px_-4px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/10"
      style={{ background: bg, color: fg }}
    >
      {children}
    </span>
  );
}
function ClientTile({ client }: { client: Client }) {
  const Glyph = CLIENT_GLYPH[client];
  const t = CLIENT_THEME[client];
  return (
    <Tile bg={t.tileBg} fg={t.tileFg}>
      <Glyph className="size-[0.6em]" mono />
    </Tile>
  );
}

/* ---------- 首屏背景:760px 高、上下渐隐的一层,里面是星球视频 + 跟客户端变色的 screen 叠色
   层级、遮罩、叠色公式都照 imagine.art;星球视频是我们自己用 Wan 3.0 Prime 生成的 ---------- */
const HERO_MASK =
  "linear-gradient(to bottom,transparent 0%,rgba(0,0,0,0.12) 26%,rgba(0,0,0,0.45) 40%,rgba(0,0,0,0.85) 50%,#000 58%,rgba(0,0,0,0.9) 68%,rgba(0,0,0,0.45) 80%,transparent 92%)";

function Backdrop({ client }: { client: Client }) {
  const tint = CLIENT_THEME[client].tint;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] overflow-hidden" style={{ maskImage: HERO_MASK, WebkitMaskImage: HERO_MASK }}>
      {/* 星球:Wan 3.0 Prime 成片的一帧当静态底图(不用视频:加载快,也没有画面慢慢放大的卡顿感),光效用 CSS 动。
          外框保持 16:9、宽度铺满(最矮 760px),这样里面的光能按百分比对准图里的太阳(61.6%, 42.4%)和弧线 */}
      <style>{`
        @keyframes bv-sun { 0%,100% { transform: translate(-50%,-50%) scale(.82); opacity:.55 } 50% { transform: translate(-50%,-50%) scale(1.18); opacity:1 } }
        @keyframes bv-rays { from { transform: translate(-50%,-50%) rotate(0deg) } to { transform: translate(-50%,-50%) rotate(360deg) } }
        @keyframes bv-sweep { 0% { transform: translateX(-60%); opacity:0 } 18%,82% { opacity:.9 } 100% { transform: translateX(60%); opacity:0 } }
        @keyframes bv-breathe { 0%,100% { opacity:.25 } 50% { opacity:.7 } }
        @media (prefers-reduced-motion: reduce) { .bv-fx { animation: none !important } }
      `}</style>
      <div className="absolute left-1/2 aspect-video h-[max(56.25vw,760px)] -translate-x-1/2 opacity-60" style={{ top: "calc((760px - max(56.25vw, 760px)) * 0.37)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototypes/mcp/planet.jpg" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 size-full" />
        {/* 大气层整体呼吸 */}
        <div className="bv-fx absolute inset-x-0 top-[24%] h-[40%] mix-blend-screen" style={{ animation: "bv-breathe 5s ease-in-out infinite", background: "radial-gradient(50% 50% at 50% 50%, rgba(255,150,70,0.45) 0%, rgba(255,110,40,0.18) 45%, transparent 100%)" }} />
        {/* 一道光沿着弧线从左扫到右 */}
        <div className="bv-fx absolute left-0 top-[36%] h-[16%] w-full mix-blend-screen blur-2xl" style={{ animation: "bv-sweep 7s ease-in-out infinite", background: "radial-gradient(22% 60% at 50% 55%, rgba(255,226,190,0.85), transparent 100%)" }} />
        {/* 太阳:光晕一明一暗,星芒慢慢转 */}
        <div className="bv-fx absolute left-[61.6%] top-[42.4%] size-[16%] rounded-full mix-blend-screen" style={{ animation: "bv-sun 3.6s ease-in-out infinite", background: "radial-gradient(closest-side, rgba(255,250,240,0.95) 0%, rgba(255,200,130,0.55) 22%, rgba(255,140,60,0.2) 55%, transparent 100%)" }} />
        <div className="bv-fx absolute left-[61.6%] top-[42.4%] size-[30%] mix-blend-screen" style={{ animation: "bv-rays 40s linear infinite", background: "repeating-conic-gradient(from 0deg, rgba(255,225,180,0.16) 0deg 2deg, transparent 2deg 30deg)", maskImage: "radial-gradient(closest-side, #000 0%, rgba(0,0,0,0.5) 35%, transparent 100%)", WebkitMaskImage: "radial-gradient(closest-side, #000 0%, rgba(0,0,0,0.5) 35%, transparent 100%)" }} />
      </div>
      {/* 原片是暖橙色(Claude);切到其他客户端时盖一层 color 混合,只换色相不动明暗 */}
      <div className="absolute inset-0 mix-blend-color transition-opacity duration-[900ms]" style={{ background: tint, opacity: client === "Claude" ? 0 : 1 }} />
      {/* hero-tint-wash:公式照搬 */}
      <div
        className="absolute inset-0 mix-blend-screen transition-[background] duration-[900ms]"
        style={{
          ["--hero-tint" as string]: tint,
          background:
            "radial-gradient(120% 78% at 50% 86%, color-mix(in srgb, var(--hero-tint) 34%, transparent) 0, color-mix(in srgb, var(--hero-tint) 17%, transparent) 34%, color-mix(in srgb, var(--hero-tint) 7%, transparent) 58%, transparent 80%)",
        } as React.CSSProperties}
      />
    </div>
  );
}

/* ============================ HERO ============================ */
function Hero({ client, setClient, onHow, onCopy }: { client: Client; setClient: (c: Client) => void; onHow: () => void; onCopy: (t: string) => void }) {
  const Glyph = CLIENT_GLYPH[client];
  const theme = CLIENT_THEME[client];
  const connectHref = client === "Claude" ? CLAUDE_CONNECT : client === "ChatGPT" ? CHATGPT_PLUGIN : GROK_PLUGIN_ID ? `grokbot://app/v1/plugin/add?id=${GROK_PLUGIN_ID}` : undefined;
  const connectCls = "inline-flex h-12 items-center gap-2 rounded-xl px-5 text-[15.5px] font-medium shadow-[0_12px_30px_-16px_rgba(0,0,0,0.8)] transition hover:brightness-110 active:scale-[0.98]";
  const connectInner = (
    <>
      <Glyph className="size-[17px]" mono />
      Connect In {client}
    </>
  );
  return (
    <section className="relative mx-auto flex w-full max-w-[1080px] flex-col items-center px-6 pb-24 pt-20 text-center sm:pt-32">
      {/* 客户端切换 + 路由切换 */}
      <div className="mb-12 inline-flex max-w-full items-center overflow-x-auto rounded-[16px] border border-white/[0.1] bg-white/[0.06] p-1 shadow-[0_10px_34px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl [scrollbar-width:none]">
        {PANEL_CLIENTS.map((c) => {
          const G = CLIENT_GLYPH[c];
          const on = c === client;
          return (
            <button
              key={c}
              onClick={() => setClient(c)}
              aria-pressed={on}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-medium transition ${on ? "bg-white text-[#15171B] shadow-[0_2px_10px_-3px_rgba(0,0,0,0.45)]" : "text-white/85 hover:bg-white/[0.08]"}`}
            >
              <G className="size-[15px]" />
              {c}
            </button>
          );
        })}
        <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-white/[0.14]" />
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-white/[0.12] px-3 text-[13px] font-medium text-white">
          <McpGlyph className="size-[14px]" />
          MCP
        </span>
      </div>

      <h1 className="font-semibold text-white" style={{ fontSize: "clamp(28px,3.9vw,50px)", lineHeight: 1.12, letterSpacing: "-0.035em" }}>
        <span className="block sm:whitespace-nowrap">Generate videos, images &amp; voiceover</span>
        <span className="flex flex-wrap items-center justify-center gap-x-[0.28em]">
          in
          <span className="inline-flex items-center gap-[0.24em]">
            <ClientTile client={client} />
            {client}
          </span>
          with
          <span className="inline-flex items-center gap-[0.24em]">
            <Tile bg="#17161a" fg="#fff">
              <BuzzGlyph className="size-[0.62em]" />
            </Tile>
            BuzzVideo
          </span>
        </span>
      </h1>
      <p className="mx-auto mt-3 max-w-[500px] text-[14px] leading-[1.55] text-white/70">
        Connect once and your agent makes ads, product shots and voiceovers with every BuzzVideo model. No tabs to switch, no files to move.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        {connectHref ? (
          <a href={connectHref} target="_blank" rel="noreferrer" className={connectCls} style={{ background: theme.btnBg, color: theme.btnFg }}>
            {connectInner}
          </a>
        ) : (
          <button onClick={onHow} className={connectCls} style={{ background: theme.btnBg, color: theme.btnFg }}>
            {connectInner}
          </button>
        )}
        <button onClick={onHow} className="inline-flex h-12 items-center rounded-xl border border-white/[0.14] bg-white/[0.07] gap-2 px-5 text-[15.5px] font-medium text-white/75 backdrop-blur transition hover:bg-white/[0.12] hover:text-white">
          <CircleHelp className="size-[17px]" strokeWidth={1.75} />
          How To Connect?
        </button>
      </div>
      <button onClick={() => onCopy(MCP_URL)} aria-label="Copy the MCP server URL" className="group relative mt-4 inline-flex min-h-11 items-center font-mono text-[16px] tracking-[-0.02em]">
        <span>
          <span className="text-white/55">https://</span>
          <span className="text-white/75 transition group-hover:text-white">{MCP_URL.replace("https://", "")}</span>
        </span>
        <span className="absolute left-full top-1/2 ml-1 grid size-7 -translate-y-1/2 place-items-center rounded-md text-white/60 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden">
          <Copy className="size-3.5" />
        </span>
      </button>
    </section>
  );
}

/* ============================ 功能轮播 ============================ */
const thumb = (url: string) =>
  url.startsWith("/prototypes/mcp/")
    ? url.replace("/prototypes/mcp/", "/prototypes/mcp/tab/")
    : url.replace("https://assets.presslogic.com/", "https://assets.presslogic.com/cdn-cgi/image/width=96,quality=80,format=auto/");
const SLIDE_MS = 6000;

/* 一张轮播卡的画面:横版成片铺满;竖版成片完整显示在右侧,后面垫同一画面的模糊放大版 */
const ROW_MASK = "linear-gradient(to right,transparent 0%,#000 10%,#000 90%,transparent 100%)";

/** 轮播画面:只有当前卡和左右两张挂视频(其余 20 多张克隆只放封面图),省掉进页时一次拉十几条视频 */
function SlideMedia({ src, thumb, playing, near }: { src: string; thumb: string; playing: boolean; near: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const bg = useRef<HTMLVideoElement>(null);
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    for (const v of [ref.current, bg.current]) {
      if (!v) continue;
      if (playing) v.play().catch(() => {});
      else v.pause();
    }
  }, [playing, portrait]);
  if (!near) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />;
  }
  return (
    <>
      {portrait && <video ref={bg} src={src} muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 size-full scale-125 object-cover blur-2xl brightness-[0.55]" />}
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        poster={thumb}
        preload={playing ? "auto" : "metadata"}
        onLoadedMetadata={(e) => setPortrait(e.currentTarget.videoHeight > e.currentTarget.videoWidth)}
        className={portrait ? "absolute inset-y-0 right-[9%] h-full w-auto" : "absolute inset-0 size-full object-cover"}
      />
    </>
  );
}

/* 图片卡的画面:底图 → 海报字 → 抠出来的人物(同一张图、同一位置),字就落在人物身后 */
function PosterMedia() {
  // 一张时装大片,画面上不放任何字(2026-12-08 Monica)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/prototypes/mcp/gen-image.jpg" alt="" className="absolute inset-0 size-full object-cover" />
  );
}

/* 全屏查看一条示例:视频带播放条(可开声音),图片卡看整张图;Esc、点空白处或右上角关闭 */
function ZoomView({ item, onClose }: { item: (typeof SHOWCASE)[number]; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={`${item.name} example`} onClick={onClose} className="fixed inset-0 z-[70] grid place-items-center bg-black/90 p-4 backdrop-blur-sm sm:p-10">
      <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
        <X className="size-5" />
      </button>
      <figure onClick={(e) => e.stopPropagation()} className="flex max-h-full w-full max-w-[1280px] flex-col items-center gap-4">
        {item.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.thumb} alt={`${item.name} example made with BuzzVideo`} className="min-h-0 max-w-full flex-1 rounded-xl object-contain" />
        ) : (
          <video src={item.vid} autoPlay loop playsInline controls className="min-h-0 max-w-full flex-1 rounded-xl bg-black" />
        )}
        {/* 这条是怎么做出来的:模型 + 原始提示词 */}
        <figcaption className="w-full max-w-[900px] shrink-0 text-left">
          <p className="text-[12.5px] font-medium text-white/60">Made with {item.models.join(" + ")}</p>
          <p className="mt-1.5 line-clamp-3 text-[13.5px] leading-[1.6] text-white/85">{item.prompt}</p>
        </figcaption>
      </figure>
    </div>
  );
}

function Showcase({ client, onCopy }: { client: Client; onCopy: (t: string) => void }) {
  const n = SHOWCASE.length;
  const slides = [...SHOWCASE, ...SHOWCASE, ...SHOWCASE]; // 前后各克隆一份,原生横向滚动也能循环
  const row = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const [cur, setCur] = useState(n);
  const [paused, setPaused] = useState(false);
  // 全屏查看的那一条(SHOWCASE 下标);打开时轮播停住
  const [zoom, setZoom] = useState<number | null>(null);
  const theme = CLIENT_THEME[client];
  const Glyph = CLIENT_GLYPH[client];
  const active = cur % n;
  // 选中的标签滚到标签行中间(只滚标签行自己,不带动页面);8 个标签在手机和窄屏放不下
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = tabs.current;
    const el = box?.children[active] as HTMLElement | undefined;
    if (!box || !el) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const center = (i: number, behavior: ScrollBehavior) => {
    const r = row.current;
    const s = els.current[i];
    if (!r || !s) return;
    r.scrollTo({ left: s.offsetLeft - (r.clientWidth - s.offsetWidth) / 2, behavior });
  };
  useEffect(() => {
    center(n, "instant");
    const onResize = () => center(curRef.current, "instant");
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const curRef = useRef(cur);
  curRef.current = cur;

  // 滚动时找离中线最近的那张;停下后如果落在克隆区,瞬移回中间那份
  useEffect(() => {
    const r = row.current;
    if (!r) return;
    let raf = 0;
    let idle = 0;
    const nearest = () => {
      const mid = r.scrollLeft + r.clientWidth / 2;
      let best = 0;
      let d = Infinity;
      els.current.forEach((s, i) => {
        if (!s) return;
        const dd = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (dd < d) {
          d = dd;
          best = i;
        }
      });
      return best;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setCur(nearest()));
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const i = nearest();
        if (i < n || i >= 2 * n) center((i % n) + n, "instant");
      }, 140);
    };
    r.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      r.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  // 每 6 秒自动换下一张;鼠标停在上面时暂停
  useEffect(() => {
    if (paused || zoom !== null) return;
    const id = window.setTimeout(() => center(curRef.current + 1, "smooth"), SLIDE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, zoom]);

  const go = (item: number) => {
    // 走最近的那一份克隆
    const base = curRef.current - (curRef.current % n);
    const cands = [base - n + item, base + item, base + n + item].filter((i) => i >= 0 && i < slides.length);
    center(cands.reduce((a, b) => (Math.abs(b - curRef.current) < Math.abs(a - curRef.current) ? b : a)), "smooth");
  };

  return (
    <section className="relative overflow-x-clip" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <style>{`
        .mcp-row::-webkit-scrollbar { display: none }
      `}</style>
      <div className="mx-auto w-full max-w-[1240px] px-6 pb-20 pt-2 sm:px-8 sm:pb-24 sm:pt-3">
        <h2 className="sr-only">What you can make</h2>
        <div className="flex justify-center">
          <div ref={tabs} role="tablist" aria-label="Features" className="relative inline-flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full bg-white/[0.05] p-1 backdrop-blur-xl [scrollbar-width:none]">
            {SHOWCASE.map((s, i) => {
              const on = i === active;
              // 标签只有选中 / 未选中两种状态,不做进度条(2026-12-08 Monica)
              return (
                <button
                  key={s.name}
                  role="tab"
                  aria-selected={on}
                  onClick={() => go(i)}
                  className={`relative inline-flex h-[43px] shrink-0 items-center gap-[9px] overflow-hidden rounded-full pl-[7px] pr-[15px] text-[14.5px] font-medium transition-colors ${on ? "bg-white/[0.09] text-white" : "text-white/50 hover:text-white/80"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(s.thumb)} alt="" width={29} height={29} decoding="async" className="relative size-[29px] rounded-full object-cover" />
                  <span className="relative">{s.name}</span>
                  {s.isNew && <span className="relative inline-flex h-[15px] items-center rounded-full bg-[#ff6a1f] px-1.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-white">New</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={row}
          className="mcp-row relative left-1/2 mt-3 flex w-[min(100vw,1760px)] -translate-x-1/2 snap-x snap-mandatory gap-4 overflow-x-auto px-6 py-3 [scrollbar-width:none]"
          style={{ maskImage: ROW_MASK, WebkitMaskImage: ROW_MASK }}
        >
          <span aria-hidden className="w-[11vw] shrink-0" />
          {slides.map((s, i) => {
            const on = i % n === active;
            const url = tryUrl(client, s.prompt);
            // 前后两份是循环用的克隆:只有中间那份的标题是 h3,免得同一标题在页面大纲里出现三次
            const CardTitle = i >= n && i < 2 * n ? "h3" : "p";
            return (
              <div
                key={i}
                ref={(el) => {
                  els.current[i] = el;
                }}
                aria-hidden={i !== cur}
                onClick={() => !on && center(i, "smooth")}
                className={`w-[min(900px,78vw)] shrink-0 snap-center transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,0.7,0.2,1)] ${on ? "" : "scale-[0.94] cursor-pointer brightness-[0.55]"}`}
              >
                {/* 手机端(<640):上面 16:9 画面、下面文字和按钮,文字不压主体(2026-12-08 Monica);桌面端文字叠在画面左侧 */}
                <article className="group/card relative overflow-hidden rounded-[20px] bg-white/[0.04] max-sm:flex max-sm:h-full max-sm:flex-col sm:h-[clamp(396px,43vw,504px)]">
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto">
                    {s.poster ? <PosterMedia /> : <SlideMedia src={s.vid} thumb={s.thumb} playing={i === cur} near={Math.abs(i - cur) <= 1} />}
                    <span aria-hidden className="absolute inset-y-0 left-0 w-[55%] bg-linear-to-r from-black/55 to-transparent max-sm:hidden" />
                  </div>
                  {/* 放大:点开全屏看这一条(视频带播放条和声音);只有中间那张能点 */}
                  {on && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoom(i % n);
                      }}
                      aria-label={`View ${s.name} example full screen`}
                      className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-xl border border-white/[0.16] bg-black/45 text-white/85 opacity-0 backdrop-blur transition hover:bg-black/65 hover:text-white focus-visible:opacity-100 group-hover/card:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                      <Maximize2 className="size-4" />
                    </button>
                  )}
                  <div className="relative flex max-w-[460px] flex-1 flex-col justify-between gap-5 p-5 text-left sm:h-full sm:p-8">
                    <div>
                      <CardTitle className="font-medium tracking-[-0.02em] text-white" style={{ fontSize: "clamp(24px,2.6vw,32px)", lineHeight: 1.12 }}>
                        {s.name}
                      </CardTitle>
                      <p className={`mt-3 text-[13px] leading-[1.6] text-white max-sm:mt-2 max-sm:text-white/70 ${s.poster ? "sm:max-w-[300px]" : ""}`}>{s.d}</p>
                      <p className="mt-2 text-[12px] text-white/60">Made with {s.models.join(" + ")}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {url ? (
                        <a href={url} target="_blank" rel="noreferrer" tabIndex={on ? 0 : -1} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition hover:brightness-110" style={{ background: theme.btnBg, color: theme.btnFg }}>
                          <Glyph className="size-[15px]" mono />
                          Try in {client}
                        </a>
                      ) : (
                        <button onClick={() => onCopy(s.prompt)} tabIndex={on ? 0 : -1} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition hover:brightness-110" style={{ background: theme.btnBg, color: theme.btnFg }}>
                          <Glyph className="size-[15px]" mono />
                          Try in {client}
                        </button>
                      )}
                      <button onClick={() => onCopy(s.prompt)} tabIndex={on ? 0 : -1} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.05] px-3 text-[13px] font-medium text-white/70 backdrop-blur transition hover:bg-white/[0.1] hover:text-white">
                        <Copy className="size-3.5" />
                        Copy prompt
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
          <span aria-hidden className="w-[11vw] shrink-0" />
        </div>

        <UseCases client={client} onCopy={onCopy} />
        {zoom !== null && <ZoomView item={SHOWCASE[zoom]} onClose={() => setZoom(null)} />}
      </div>
    </section>
  );
}

/* ============================ USE CASES(Skill 库) ============================ */
const CAT_ICON: Record<string, LucideIcon> = { Ads: Megaphone, UGC: Smartphone, "E-commerce": ShoppingBag, "Video tools": Scissors, Stories: BookOpen, "3D": Box, Research: Search };

/* 定义段:一句话讲清 BuzzVideo MCP 是什么 + 三个事实(都和 FAQ 一致)。
   给 AI 搜索引用用(GEO):开门见山的定义最容易被摘走;page.tsx 的结构化数据里是同一句。 */
const WHAT_IS = [
  { k: "One connector", v: "Add the BuzzVideo connector URL or plugin once and sign in. No API keys, no extra app to keep open." },
  { k: "20 models", v: "10 video, 9 image and 1 audio model, including Seedance 2.5, Kling 3.0 and GPT Image 2.5 Sunburst, through the same connection." },
  { k: "One account", v: "Everything made in chat lands in the same BuzzVideo library as the web app, on the same plan and limits." },
];
function WhatIs() {
  return (
    <div className="mt-20 flex flex-col gap-8 border-t border-white/[0.06] pt-14 text-left sm:mt-24 lg:flex-row lg:gap-20">
      <div className="lg:w-[46%] lg:shrink-0">
        <h2 className="font-medium tracking-[-0.025em] text-white" style={{ fontSize: "clamp(24px,3.1vw,38px)", lineHeight: 1.08 }}>
          What is BuzzVideo MCP?
        </h2>
        <p className="mt-5 max-w-[58ch] text-[15.5px] leading-[1.7] text-white/70 sm:text-[16.5px]">
          BuzzVideo MCP is a Model Context Protocol server that connects Claude, ChatGPT, Grok Bot and other MCP-compatible agents to BuzzVideo. Once connected, your agent can generate and edit videos, images and voiceovers
          from inside the chat.
        </p>
      </div>
      <dl className="min-w-0 flex-1 border-t border-white/[0.08]">
        {WHAT_IS.map((r) => (
          <div key={r.k} className="flex flex-col gap-1.5 border-b border-white/[0.08] py-5 sm:flex-row sm:gap-8">
            <dt className="shrink-0 text-[16px] font-medium text-white sm:w-[150px]">{r.k}</dt>
            <dd className="text-[14.5px] leading-[1.65] text-white/60">{r.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function UseCaseCard({ s, client, onCopy }: { s: Skill; client: Client; onCopy: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const theme = CLIENT_THEME[client];
  const Glyph = CLIENT_GLYPH[client];
  const url = tryUrl(client, s.prompt);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const tryCls = "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium transition hover:brightness-110";
  return (
    <div ref={ref} className="group text-left">
      <div className="relative overflow-hidden rounded-[14px] border border-white/[0.05] bg-white/[0.03]">
        <Link href={`/prototypes/mcp/skills/${s.slug}`} aria-label={s.name} className="relative block aspect-[16/10]">
          <SkillMedia s={s} playing={inView} contain={s.ratio !== "wide"} className="absolute inset-0 size-full" />
        </Link>
        {/* 玻璃高光:左上斜向一道 + 顶边一条细线 */}
        <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(142deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 26%, transparent 52%)" }} />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-2 p-3 pt-14 opacity-0 transition duration-200 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100" style={{ background: "linear-gradient(to top, rgba(14,17,23,0.96) 0%, rgba(14,17,23,0.7) 45%, transparent 100%)" }}>
          {url ? (
            <a href={url} target="_blank" rel="noreferrer" className={`pointer-events-auto ${tryCls}`} style={{ background: theme.btnBg, color: theme.btnFg }}>
              <Glyph className="size-3.5" mono />
              Try in {client}
            </a>
          ) : (
            <button onClick={() => onCopy(s.prompt)} className={`pointer-events-auto ${tryCls}`} style={{ background: theme.btnBg, color: theme.btnFg }}>
              <Glyph className="size-3.5" mono />
              Try in {client}
            </button>
          )}
          <button onClick={() => onCopy(s.prompt)} className="pointer-events-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.05] px-2.5 text-[12.5px] font-medium text-white/70 backdrop-blur transition hover:bg-white/[0.1] hover:text-white">
            <Copy className="size-3.5" />
            Copy prompt
          </button>
        </div>
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-2 px-0.5">
        <h3 className="truncate text-[17px] font-medium leading-tight text-white">
          <Link href={`/prototypes/mcp/skills/${s.slug}`}>{s.name}</Link>
        </h3>
      </div>
      <p className="mt-1.5 line-clamp-2 px-0.5 text-[13.5px] leading-[1.45] text-white/55">{s.line}</p>
    </div>
  );
}

function UseCases({ client, onCopy }: { client: Client; onCopy: (t: string) => void }) {
  const [cat, setCat] = useState<"All" | Category>("All");
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const term = q.trim().toLowerCase();
  const list = SKILLS.filter((s) => (cat === "All" || s.category === cat) && (!term || `${s.name} ${s.line}`.toLowerCase().includes(term)));
  const shown = all || term || cat !== "All" ? list : list.slice(0, 12);
  return (
    <>
      <div className="mt-20 flex items-end justify-between gap-4">
        <h2 className="text-left font-medium tracking-[-0.025em] text-white" style={{ fontSize: "clamp(24px,3.1vw,38px)", lineHeight: 1.08 }}>
          Use Cases
        </h2>
        {/* Skill 库入口从首屏切换条挪到这里(2026-12-08 Monica);每张卡片点进去是对应 Skill 的详情页 */}
        <Link href="/prototypes/mcp/skills" className="inline-flex shrink-0 items-center gap-1.5 pb-1 text-[13.5px] font-medium text-white/60 transition hover:text-white">
          Browse all skills
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-full bg-white/[0.05] p-1 backdrop-blur-xl [scrollbar-width:none]">
          {(["All", ...CATEGORIES] as const).map((c) => {
            const Icon = c === "All" ? LayoutGrid : CAT_ICON[c];
            const on = cat === c;
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={on}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-[13px] max-sm:h-11 font-medium transition ${on ? "bg-white/[0.1] text-white" : "text-white/55 hover:text-white/85"}`}
              >
                <span className="grid size-6 place-items-center">{Icon && <Icon className="size-[18px]" strokeWidth={1.75} />}</span>
                {c}
              </button>
            );
          })}
        </div>
        <label className="relative block w-full shrink-0 sm:w-[240px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/60" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search use cases" aria-label="Search use cases" className="h-10 w-full rounded-full bg-white/[0.05] pl-10 pr-4 text-[13px] text-white max-sm:h-11 max-sm:text-[16px] outline-none backdrop-blur-xl transition placeholder:text-white/60 focus:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-white/40" />
        </label>
      </div>
      <div className="mt-6 grid gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <UseCaseCard key={s.slug} s={s} client={client} onCopy={onCopy} />
        ))}
      </div>
      {shown.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-[14px] text-white/60">No use cases match that search.</p>
          <button onClick={() => setQ("")} className="inline-flex h-10 items-center rounded-full border border-white/[0.14] bg-white/[0.05] px-5 text-[13px] font-medium text-white/75 transition hover:bg-white/[0.1] hover:text-white">
            Clear search
          </button>
        </div>
      )}
      {shown.length < list.length && (
        <div className="mt-10 flex justify-center">
          <button onClick={() => setAll(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.05] px-5 text-[13px] font-medium text-white/75 transition hover:bg-white/[0.1] hover:text-white">
            Show all {list.length} use cases
          </button>
        </div>
      )}
    </>
  );
}

/* ============================ EVERY CREATIVE MODEL(拼图) ============================ */
/* 桌面 5 列 × 3 行:大卡占左上 2×2,HappyWan 两张在第 1、2 行最右,底下一行 5 张 */
const BENTO = ["Seedance 2.5", "Kling 3.0", "Gemini Omni Flash", "HappyWan", "GPT Image 2.5 Sunburst", "Nano Banana Pro", "HappyWan Prime", "MiniMax H3 Max", "Seedance 2.0", "Seedream 5.0 Pro", "GPT-image-2", "Nano Banana 2"];
/* 点模型卡 → 进产品里的生成器并选中这个模型(和官网 Header 同一套 ?model= / ?type=image&imageModel= 约定;线上换成真实 app 地址) */
const GEN_HOME = "/prototypes/video-gen-modes/home";
const MODEL_HREF: Record<string, string> = {
  "Seedance 2.5": `${GEN_HOME}?model=seedance-2.5`,
  "Seedance 2.0": `${GEN_HOME}?model=seedance-2.0`,
  "Kling 3.0": `${GEN_HOME}?model=kling-3.0`,
  "Gemini Omni Flash": `${GEN_HOME}?model=omni-flash-1.2`,
  "MiniMax H3 Max": `${GEN_HOME}?model=h3-max`,
  HappyWan: `${GEN_HOME}?model=happywan`,
  "HappyWan Prime": `${GEN_HOME}?model=happywan-prime`,
  "GPT Image 2.5 Sunburst": `${GEN_HOME}?type=image&imageModel=gpt-image-2.5-sunburst`,
  "Nano Banana Pro": `${GEN_HOME}?type=image&imageModel=nano-banana-pro`,
  "Nano Banana 2": `${GEN_HOME}?type=image&imageModel=nano-banana-2`,
  "Seedream 5.0 Pro": `${GEN_HOME}?type=image&imageModel=seedream-5-pro`,
  "GPT-image-2": `${GEN_HOME}?type=image&imageModel=gpt-image-2`,
};
const GRID_MASK = "radial-gradient(ellipse 92% 80% at 50% 48%, #000 64%, transparent 100%)";
const CAPTION_MASK = "linear-gradient(to top, #000 0%, #000 40%, transparent 100%)";

function Models({ client }: { client: Client }) {
  const items = BENTO.map((name) => MODEL_GROUPS.flatMap((g) => g.items).find((m) => m.name === name)!);
  return (
    <section className="relative overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0" style={{ background: "radial-gradient(38% 52% at 78% 50%, rgba(209,209,209,0.07), transparent 72%)" }} />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
            backgroundSize: "46px 46px",
            maskImage: GRID_MASK,
            WebkitMaskImage: GRID_MASK,
          }}
        />
      </div>
      <div className="mx-auto w-full max-w-[1180px] px-6">
        <div className="mx-auto max-w-[1040px] text-center">
          <h2 className="flex flex-wrap items-center justify-center gap-x-[0.28em] font-medium tracking-[-0.025em] text-white" style={{ fontSize: "clamp(24px,3.1vw,38px)", lineHeight: 1.08 }}>
            Every Creative Model, Inside
            <span className="inline-flex items-center gap-[0.24em]">
              <ClientTile client={client} />
              {client}.
            </span>
          </h2>
          <p className="mt-2.5 text-[14px] text-white/50">One connection, every model: video, image and audio.</p>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:aspect-[2/1] lg:grid-cols-5 lg:grid-rows-3">
            {items.map((m, i) => {
              const G = m.glyph;
              const big = i === 0;
              return (
                <a
                  key={m.name}
                  href={MODEL_HREF[m.name] ?? GEN_HOME}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Create with ${m.name} in BuzzVideo`}
                  className={`group relative block overflow-hidden rounded-[18px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] outline-none transition focus-visible:ring-2 focus-visible:ring-white/70 ${big ? "col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto" : i === BENTO.length - 1 ? "aspect-[16/10] max-lg:col-span-2 lg:aspect-auto" : "aspect-[4/3] lg:aspect-auto"}`}
                >
                  {m.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.img.replace("https://assets.presslogic.com/", "https://assets.presslogic.com/cdn-cgi/image/width=720,quality=80,format=auto/")} alt={`Made with ${m.name} on BuzzVideo`} loading="lazy" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                  ) : (
                    <Vid src={m.vid!} radius="rounded-none" className="absolute inset-0 size-full transition duration-700 group-hover:scale-[1.04]" />
                  )}
                  {/* 底部渐进毛玻璃带 + 居中的模型名 */}
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-[42%] backdrop-blur-[14px] backdrop-brightness-[0.64] backdrop-saturate-[2.4]" style={{ maskImage: CAPTION_MASK, WebkitMaskImage: CAPTION_MASK }} />
                  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" />
                  <span aria-hidden className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <ArrowRight className="size-4 -rotate-45" />
                  </span>
                  <span className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 px-3 font-medium text-white ${big ? "pb-5 text-[15px] lg:text-[18px]" : "pb-3.5 text-[13px] lg:text-[14px]"}`}>
                    <G className={big ? "size-[18px] shrink-0" : "size-3.5 shrink-0"} />
                    {m.name}
                  </span>
                </a>
              );
            })}
          </div>
          <a
            href="https://uat-app.buzzvideo.ai/models"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl border border-white/[0.16] bg-white/[0.05] px-5 text-[15px] font-medium text-white/85 transition hover:bg-white/[0.1] hover:text-white active:scale-[0.98]"
          >
            View all models
            <ArrowRight className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ============================ FAQ ============================ */
/* 收尾 CTA:FAQ 看完就能连,不用滚回首屏(2026-12-08 Monica)。按钮和首屏是同一套:实心 Connect + 描边 How to connect */
const CLOSING_VID = "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/cdb76bad-0a26-48c2-8d4c-b54f88faf169.mp4"; // 黄裙子气球片(无落版的 1080p 原片,Monica 12-08 指定)

function Closing({ client, onHow }: { client: Client; onHow: () => void }) {
  const Glyph = CLIENT_GLYPH[client];
  const theme = CLIENT_THEME[client];
  const connectHref = client === "Claude" ? CLAUDE_CONNECT : client === "ChatGPT" ? CHATGPT_PLUGIN : GROK_PLUGIN_ID ? `grokbot://app/v1/plugin/add?id=${GROK_PLUGIN_ID}` : undefined;
  const cls = "inline-flex h-12 items-center gap-2 rounded-xl px-5 text-[15.5px] font-medium transition hover:brightness-110 active:scale-[0.98]";
  return (
    <section className="px-6 pb-20 pt-4 sm:pb-28">
      {/* 一整块成片当背景:画面主体在右，左边压暗放文案，文字不压人 */}
      <div className="relative mx-auto w-full max-w-[1180px] overflow-hidden rounded-[28px] bg-[#0b0b0c] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        <div className="relative aspect-video w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[66%]">
          <Vid src={CLOSING_VID} radius="rounded-none" className="absolute inset-0 size-full" />
          <span aria-hidden className="absolute inset-0 hidden lg:block" style={{ background: "linear-gradient(90deg, #0b0b0c 0%, rgba(11,11,12,0.82) 22%, rgba(11,11,12,0) 58%)" }} />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 lg:hidden" style={{ background: "linear-gradient(to top, #0b0b0c, transparent)" }} />
        </div>
        <span aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full blur-[110px]" style={{ background: `rgba(${CLIENT_RGB[client]},0.22)` }} />
        <div className="relative flex flex-col items-start px-6 pb-9 pt-2 text-left sm:px-10 lg:min-h-[440px] lg:max-w-[560px] lg:justify-center lg:px-14 lg:py-16">
          <h2 className="font-medium tracking-[-0.03em] text-white [text-wrap:balance]" style={{ fontSize: "clamp(30px,4.2vw,54px)", lineHeight: 1.04 }}>
            Make your first video in {client}
          </h2>
          <p className="mt-4 max-w-[40ch] text-[15.5px] leading-[1.6] text-white/70">Connect once, sign in, and ask for what you need. It takes about a minute.</p>
          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            {connectHref ? (
              <a href={connectHref} target="_blank" rel="noreferrer" className={cls} style={{ background: theme.btnBg, color: theme.btnFg }}>
                <Glyph className="size-[18px]" mono />
                Connect In {client}
              </a>
            ) : (
              <button onClick={onHow} className={cls} style={{ background: theme.btnBg, color: theme.btnFg }}>
                <Glyph className="size-[18px]" mono />
                Connect In {client}
              </button>
            )}
            <button onClick={onHow} className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/[0.16] bg-white/[0.06] px-5 text-[15.5px] font-medium text-white/85 backdrop-blur-md transition hover:bg-white/[0.12] hover:text-white">
              <CircleHelp className="size-[18px]" />
              How To Connect?
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-white/[0.06]">
      <div className="mx-auto w-full max-w-[1180px] px-6">
        <div className="flex flex-col gap-10 py-20 sm:py-24 lg:flex-row lg:gap-20">
          <div className="lg:w-[360px] lg:shrink-0">
            <h2 className="font-medium tracking-[-0.02em]" style={{ fontSize: "clamp(34px,4vw,52px)", lineHeight: 1.05, color: "#F4F2F7" }}>
              Your Questions
              <br />
              <span style={{ color: "rgba(244,242,247,0.58)" }}>Answered</span>
            </h2>
            <p className="mt-5 max-w-[36ch] text-[16.5px] leading-[1.7]" style={{ color: "rgba(244,242,247,0.58)" }}>
              Everything worth knowing about connecting BuzzVideo to your agent, and what it costs once you have.
            </p>
          </div>
          <div className="min-w-0 flex-1 border-t border-white/[0.08]">
            {FAQ.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className="border-b border-white/[0.08]">
                  <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-8 py-6 text-left">
                    <h3 className="font-medium" style={{ fontSize: "clamp(16px,1.4vw,19px)", color: "#F4F2F7" }}>
                      {f.q}
                    </h3>
                    <span className="relative grid size-8 shrink-0 place-items-center rounded-full" style={{ background: "rgba(255,255,255,0.07)" }}>
                      <span className="absolute h-px w-3 bg-white/80" />
                      <span className={`absolute h-3 w-px bg-white/80 transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                    </span>
                  </button>
                  <div className="grid transition-[grid-template-rows] duration-[280ms] ease-out motion-reduce:transition-none" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
                    <div className="overflow-hidden">
                      <p className="max-w-[72ch] pb-6 text-[15.5px] leading-[1.7] sm:text-[16px]" style={{ color: "rgba(244,242,247,0.58)" }}>
                        {f.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================ 接入弹窗右侧:循环播放的接入演示 ============================
   照 imagine.art/mcp 弹窗右边那段演示做(他们是一段录好的视频,这里用代码搭,四幕循环):
   ① 落地页上点 Connect → ② 客户端里添加 BuzzVideo → ③ 授权页点 Authorize → ④ 回到对话里 @BuzzVideo 出片。
   光标每一幕移到要点的按钮上,点一下再切下一幕。 */
const DEMO_HOST: Record<Client, string> = { Claude: "claude.ai", ChatGPT: "chatgpt.com", "Grok Bot": "x.ai" };
const DEMO_ADD: Record<Client, string> = { Claude: "Add", ChatGPT: "Connect", "Grok Bot": "Add plugin" };
const DEMO_SCENE_MS = 2800;
/* 每一幕光标停在哪(相对演示窗口的百分比) */
const DEMO_CURSOR: [number, number][] = [
  [41, 64],
  [84, 20],
  [35, 79],
  [88, 88],
];

function DemoBrowserBar({ url }: { url: string }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 border-b border-white/[0.06] px-3 py-2">
      <span className="size-1.5 rounded-full bg-[#ff5f57]" />
      <span className="size-1.5 rounded-full bg-[#febc2e]" />
      <span className="size-1.5 rounded-full bg-[#28c840]" />
      <span className="ml-2 flex-1 rounded bg-white/[0.06] py-0.5 text-center text-[9px] text-white/40">{url}</span>
    </div>
  );
}

/* 客户端应用的外壳:左边栏(新对话 / 搜索 / 历史) + 顶栏 */
function DemoApp({ client, children }: { client: Client; children: React.ReactNode }) {
  const Glyph = CLIENT_GLYPH[client];
  return (
    <div className="flex h-full bg-[#212121]">
      <div className="flex w-[22%] shrink-0 flex-col gap-2.5 bg-[#171717] px-2.5 py-2.5 text-[8.5px] text-white/75">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#ff5f57]" />
          <span className="size-1.5 rounded-full bg-[#febc2e]" />
          <span className="size-1.5 rounded-full bg-[#28c840]" />
          <Glyph className="ml-auto size-3 text-white/70" mono />
        </div>
        <span className="mt-1 flex items-center gap-1.5">
          <Plus className="size-2.5" /> New chat
        </span>
        <span className="flex items-center gap-1.5">
          <Search className="size-2.5" /> Search chats
        </span>
        <span className="flex items-center gap-1.5">
          <LayoutGrid className="size-2.5" /> Library
        </span>
        <span className="mt-1 text-[7px] font-semibold uppercase tracking-[0.1em] text-white/35">Chats</span>
        {["Launch copy ideas", "Q3 ad numbers", "Holiday promo", "Rewrite this hook"].map((t) => (
          <span key={t} className="truncate text-white/45">
            {t}
          </span>
        ))}
        <span className="mt-auto flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-[#5b6ad6]" />
          <span className="h-1 w-8 rounded-full bg-white/15" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between px-3 py-2 text-[10px] font-medium text-white/90">
          <span>{client} ⌄</span>
          <span className="size-3.5 rounded-full bg-[#5b6ad6]" />
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

function ConnectDemo({ client }: { client: Client }) {
  const [scene, setScene] = useState(0);
  const [click, setClick] = useState(false);
  const Glyph = CLIENT_GLYPH[client];
  const theme = CLIENT_THEME[client];
  useEffect(() => {
    setScene(0);
  }, [client]);
  useEffect(() => {
    // 光标先移过去(约 0.9 秒),快切幕前点一下
    setClick(false);
    const press = window.setTimeout(() => setClick(true), DEMO_SCENE_MS - 700);
    const next = window.setTimeout(() => setScene((s) => (s + 1) % 4), DEMO_SCENE_MS);
    return () => {
      window.clearTimeout(press);
      window.clearTimeout(next);
    };
  }, [scene, client]);
  const layer = (i: number) => `absolute inset-0 transition-opacity duration-500 ${scene === i ? "opacity-100" : "pointer-events-none opacity-0"}`;
  const [cx, cy] = DEMO_CURSOR[scene];
  const prompt = "a 15s UGC ad for my new face serum";
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / 478));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} aria-hidden className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
    <div className="absolute left-0 top-0 h-[298.75px] w-[478px] origin-top-left" style={{ transform: `scale(${k})`, background: `linear-gradient(135deg, rgba(${CLIENT_RGB[client]},0.95) 0%, rgba(${CLIENT_RGB[client]},0.5) 50%, rgba(${CLIENT_RGB[client]},0.8) 100%), #15141a` }}>
      <style>{`
        @keyframes bv-demo-pop { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        @keyframes bv-demo-ring { from { opacity: .7; transform: translate(-50%,-50%) scale(.4) } to { opacity: 0; transform: translate(-50%,-50%) scale(1.8) } }
      `}</style>
      {/* 窗口:左上右留边,底边贴住外框被裁掉 */}
      <div className="absolute inset-x-[4.5%] bottom-0 top-[6.5%] overflow-hidden rounded-t-[10px] border border-b-0 border-white/10 bg-[#050506] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)]">
        {/* ① 落地页 */}
        <div className={`${layer(0)} flex flex-col`}>
          <DemoBrowserBar url="buzzvideo.ai/mcp" />
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
            <div className="flex items-center gap-0.5 rounded-md border border-white/10 bg-white/[0.06] p-0.5 text-[7.5px] text-white/80">
              {PANEL_CLIENTS.map((c) => {
                const G = CLIENT_GLYPH[c];
                return (
                  <span key={c} className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${c === client ? "bg-white text-[#15171B]" : ""}`}>
                    <G className="size-2" /> {c}
                  </span>
                );
              })}
            </div>
            <p className="flex items-center gap-1.5 text-[17px] font-semibold tracking-[-0.02em]">
              <BuzzGlyph className="size-4" /> BuzzVideo <span className="text-white/45">for</span> <Glyph className="size-4" /> {client}
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] font-semibold" style={{ background: theme.btnBg, color: theme.btnFg }}>
                <Glyph className="size-3" mono /> Connect In {client}
              </span>
              <span className="inline-flex h-7 items-center rounded-md border border-white/15 px-2.5 text-[10.5px] text-white/70">How To Connect?</span>
            </div>
            <p className="font-mono text-[9.5px] text-white/45">{MCP_URL}</p>
          </div>
        </div>

        {/* ② 客户端里添加 BuzzVideo */}
        <div className={layer(1)}>
          <DemoApp client={client}>
            <div className="flex flex-col gap-2.5 px-5 pt-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#17161a] ring-1 ring-inset ring-white/10">
                  <BuzzGlyph className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold leading-4 text-white">BuzzVideo</p>
                  <p className="text-[8.5px] text-white/45">By buzzvideo.ai</p>
                </div>
                <span className="inline-flex h-6 items-center rounded-full bg-white px-3 text-[9.5px] font-semibold text-[#15171B]">{DEMO_ADD[client]}</span>
              </div>
              {client === "Claude" ? (
                <div className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                  <p className="text-[7.5px] uppercase tracking-[0.08em] text-white/40">Remote MCP server URL</p>
                  <p className="mt-0.5 font-mono text-[9.5px] text-white/85">{MCP_URL}</p>
                </div>
              ) : (
                <p className="text-[9px] leading-[1.5] text-white/65">Make videos, images, voiceovers and ads without leaving the chat. Ask for anything: BuzzVideo renders it and brings the result back into the conversation.</p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {["Video", "Images", "Voiceover", "UGC ads", "Upscale"].map((t) => (
                  <span key={t} className="rounded-full border border-white/12 px-2 py-0.5 text-[8px] text-white/70">
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-1 text-[7px] font-semibold uppercase tracking-[0.1em] text-white/35">Try asking</p>
              {["a 15s UGC ad for my new face serum", "a 9:16 product video with a voiceover"].map((t) => (
                <p key={t} className="truncate rounded-md bg-white/[0.05] px-2 py-1.5 text-[8.5px] text-white/75">
                  <span className="text-[#ff8a4c]">@BuzzVideo</span> {t}
                </p>
              ))}
            </div>
          </DemoApp>
        </div>

        {/* ③ 授权页 */}
        <div className={`${layer(2)} flex flex-col`}>
          <DemoBrowserBar url="buzzvideo.ai/mcp/authorize" />
          <div className="flex flex-1 justify-center px-4 pt-3">
            <div className="w-[52%] rounded-t-lg border border-b-0 border-white/10 bg-[#101012] px-3.5 pt-3">
              <p className="flex items-center gap-1.5 text-[10.5px] font-semibold">
                <BuzzGlyph className="size-3.5" /> BuzzVideo
              </p>
              <p className="mt-3 text-[12.5px] font-semibold">Authorize MCP Access</p>
              <p className="mt-1.5 text-[8.5px] leading-[1.5] text-white/60">Do you want to authorize this application to use your BuzzVideo account for MCP actions?</p>
              <div className="mt-2.5 rounded-md border border-white/10 px-2 py-1.5 text-[8px]">
                <p className="flex justify-between">
                  <span className="text-white/45">Application</span>
                  <span className="font-semibold">{client}</span>
                </p>
                <p className="mt-1 flex justify-between">
                  <span className="text-white/45">Redirect host</span>
                  <span className="font-semibold">{DEMO_HOST[client]}</span>
                </p>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="inline-flex h-6 shrink-0 items-center rounded-md bg-[#ff6a1f] px-2.5 text-[9px] font-semibold text-white">Authorize</span>
                <span className="text-[7.5px] leading-[1.4] text-white/40">You can revoke access at any time from account settings.</span>
              </div>
            </div>
          </div>
        </div>

        {/* ④ 回到对话:@BuzzVideo 出片 */}
        <div className={layer(3)}>
          <DemoApp client={client}>
            <div key={scene === 3 ? "on" : "off"} className="flex h-full flex-col px-5 pb-3">
              <div className="flex flex-1 flex-col items-end gap-2 pt-1">
                <p className="max-w-[78%] rounded-xl bg-white/[0.08] px-2.5 py-1.5 text-[9px] leading-[1.45] text-white/85" style={{ animation: "bv-demo-pop .4s .2s both" }}>
                  <span className="text-[#ff8a4c]">@BuzzVideo</span> {prompt}
                </p>
                <div className="flex items-end gap-2 self-start" style={{ animation: "bv-demo-pop .5s 1.1s both" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={"https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-07-01/330599160594096128.jpg".replace("https://assets.presslogic.com/", "https://assets.presslogic.com/cdn-cgi/image/width=240,quality=80,format=auto/")} alt="" className="h-[74px] w-[46px] rounded-md object-cover ring-1 ring-white/10" />
                  <span className="mb-1 text-[8px] text-white/50">15s · 9:16 · ready</span>
                </div>
              </div>
              <div className="flex h-12 shrink-0 items-end justify-between rounded-xl bg-white/[0.06] px-2.5 pb-2 text-[8.5px] text-white/45">
                <span className="flex items-center gap-2">
                  <Plus className="size-2.5" /> Tools
                </span>
                <span className="grid size-4 place-items-center rounded-full bg-white text-[#15171B]">
                  <ArrowUp className="size-2.5" strokeWidth={3} />
                </span>
              </div>
            </div>
          </DemoApp>
        </div>

        {/* 光标 */}
        <div className="pointer-events-none absolute z-10 transition-[left,top] duration-[900ms] ease-[cubic-bezier(0.22,0.7,0.2,1)]" style={{ left: `${cx}%`, top: `${cy}%` }}>
          {click && <span key={scene} className="absolute left-0 top-0 size-6 rounded-full border border-white/80" style={{ animation: "bv-demo-ring .55s ease-out both" }} />}
          <svg viewBox="0 0 24 24" className={`size-3.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] transition-transform duration-150 ${click ? "scale-90" : ""}`}>
            <path d="M4 2l15 9.5-6.6 1.4 3.9 7.3-2.7 1.4-3.9-7.3L4 19z" fill="#fff" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
    </div>
  );
}

function ConnectModal({ client, onClose, onCopy }: { client: Client; onClose: () => void; onCopy: (t: string) => void }) {
  const steps = stepsFor("MCP", client);
  const Glyph = CLIENT_GLYPH[client];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // 打开时锁住背景滚动,焦点移到关闭键;关掉后还原
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hrefFor = (s: Step, i: number) =>
    s.action?.href ?? (client === "Claude" && i === 1 ? CLAUDE_CONNECT : client === "ChatGPT" && i === 0 ? CHATGPT_PLUGIN : undefined);
  const sub = client === "Claude" ? "With a custom connector · under a minute" : client === "ChatGPT" ? "In the plugin directory · under a minute" : "With the Grok Bot plugin · under two minutes";
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Connect in ${client}`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[calc(100dvh-32px)] w-full max-w-[1160px] overflow-y-auto overflow-x-hidden rounded-2xl border border-white/10 bg-[#121214] text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-7 py-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white text-[#0c0b0e]">
              <Glyph className="size-5" />
            </span>
            <div>
              <p className="text-[17px] font-semibold leading-6">Connect in {client}</p>
              <p className="text-[13.5px] leading-5 text-white/60">{sub}</p>
            </div>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
        <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <ol className="flex flex-col justify-center gap-8 px-7 py-10">
            {steps.map((s, i) => {
              const href = hrefFor(s, i);
              const last = i === steps.length - 1;
              return (
                <li key={`${client}-${i}`} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-semibold text-white/80">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-center gap-x-1.5 text-[16.5px] font-semibold leading-6">
                      {s.t.split(/(\[>\]|\[bv\])/).map((part, idx) =>
                        part === "[>]" ? <ArrowRight key={idx} className="size-3.5 shrink-0" strokeWidth={2.5} /> : part === "[bv]" ? <BuzzGlyph key={idx} className="size-4 shrink-0" /> : <span key={idx}>{part}</span>,
                      )}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] leading-[1.55] text-white/55">{s.d.replaceAll("[>]", " → ")}</p>
                    {s.action && (s.action.kind === "url" || s.action.kind === "cmd") && (
                      <button
                        onClick={() => onCopy(s.action!.value)}
                        className="mt-3.5 inline-flex h-10 max-w-full items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-[13.5px] text-white transition hover:bg-white/10"
                      >
                        <span className="truncate">{s.action.value}</span>
                        <Copy className="size-3.5 shrink-0" />
                      </button>
                    )}
                    {s.action && (s.action.kind === "ghost" || s.action.kind === "solid") && (
                      <a
                        href={href ?? (last ? tryUrl(client, "Use BuzzVideo to make a 15s UGC ad for my product") ?? undefined : undefined)}
                        target="_blank"
                        rel="noreferrer"
                        className={`mt-3.5 inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-[13.5px] font-semibold transition ${
                          s.action.kind === "solid" ? "bg-white text-[#0c0b0e] hover:bg-white/90" : "border border-white/15 text-white hover:bg-white/10"
                        }`}
                      >
                        {s.action.kind === "solid" ? "Try a prompt" : s.action.value}
                        <ExternalLink className="size-3.5" strokeWidth={2.5} />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {/* 右侧:循环播放的接入演示 */}
          <div className="hidden items-center border-l border-white/[0.07] p-6 md:flex">
            <ConnectDemo client={client} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================ HERO ============================ */


/* ============================ FOOTER(深色) ============================ */
const FOOTER_SOCIAL = [
  { name: "TikTok", href: "#", src: "/prototypes/homepage-tvc/social/tiktok.svg" },
  { name: "YouTube", href: "https://www.youtube.com/@buzzvideo", src: "/prototypes/homepage-tvc/social/youtube.svg" },
  { name: "Instagram", href: "https://www.instagram.com/buzzvideo.global/", src: "/prototypes/homepage-tvc/social/instagram.svg" },
];

function Footer() {
  return (
    <footer className="border-t border-white/[0.06] px-6 pb-14 pt-10 sm:px-8">
      <div className="mx-auto max-w-[1040px]">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/prototypes/seedance-2-5/logo.svg" alt="" aria-hidden className="size-7" />
              <span className="text-[17px] font-extrabold tracking-tight text-white" style={head}>BuzzVideo AI</span>
            </span>
            <span className="flex items-center gap-2">
              {FOOTER_SOCIAL.map((sN) => (
                <a key={sN.name} href={sN.href} target="_blank" rel="noreferrer" aria-label={sN.name} className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sN.src} alt="" aria-hidden className="size-3.5" />
                </a>
              ))}
            </span>
          </div>
          <button onClick={scrollToTop} className="inline-flex items-center gap-2 text-[14px] text-white/60 transition hover:text-white">
            Page Top
            <span className="grid size-6 place-items-center rounded-full border border-white/20">
              <ArrowUp className="size-3.5" strokeWidth={2.5} />
            </span>
          </button>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] text-white/60">
          <p>© 2026 PressLogic Limited. All Rights Reserved.</p>
          <a href="https://buzzvideo.ai/privacy-policy" className="inline-flex min-h-9 items-center transition hover:text-white">Privacy Policy</a>
          <a href="https://buzzvideo.ai/terms-of-service" className="inline-flex min-h-9 items-center transition hover:text-white">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}

export default function McpLanding() {
  const [client, setClient] = useState<Client>(PANEL_CLIENTS[0]);
  const [how, setHow] = useState(false);
  const [toast, setToast] = useState("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);
  const onCopy = (t: string) => {
    navigator.clipboard?.writeText(t).catch(() => {});
    setToast("Copied to clipboard");
  };

  return (
    <main className="min-h-screen bg-[#050506] text-[#f4f2f7] selection:bg-[#ff6a1f] selection:text-[#15110c]" style={{ fontFamily: "var(--font-sans)" }}>
      {/* 隐藏页面滚动条(仍可滚动) */}
      <style>{`
        html { scrollbar-width: none; -ms-overflow-style: none; background: #050506; }
        html::-webkit-scrollbar { width: 0; height: 0; display: none; }
      `}</style>
      {/* 整页深色:顶栏一直用透明版(白字),滚动后垫一层深色毛玻璃 */}
      <div aria-hidden className={`fixed inset-x-0 top-0 z-40 h-16 border-b transition duration-300 ${scrolled ? "border-white/[0.06] bg-[#050506]/75 backdrop-blur-xl" : "border-transparent"}`} />
      <SiteHeader solid={false} notify={() => {}} />
      <div className="relative isolate pt-16">
        <Backdrop client={client} />
        <Hero client={client} setClient={setClient} onHow={() => setHow(true)} onCopy={onCopy} />
        <Showcase client={client} onCopy={onCopy} />
      </div>
      <Models client={client} />
      <div className="mx-auto w-full max-w-[1180px] px-6 pb-6">
        <WhatIs />
      </div>
      <Faq />
      <Closing client={client} onHow={() => setHow(true)} />
      <Footer />
      {how && <ConnectModal client={client} onClose={() => setHow(false)} onCopy={onCopy} />}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed left-1/2 top-20 z-[80] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#0c0b0e] shadow-lg transition duration-200 ${toast ? "opacity-100" : "-translate-y-2 opacity-0"}`}
      >
        <span className="inline-flex items-center gap-1.5">
          <Check className="size-3.5" />
          {toast || "Copied to clipboard"}
        </span>
      </div>
    </main>
  );
}
