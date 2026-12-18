"use client";

/* v1.12.1 Super Agent · Skills 技能广场。
   版式照即梦「探索 › 技能」:标题 Skills + All / Team 切换 → 分类胶囊(照即梦) → 横图卡片(封面叠标题 + Use)→ 详情弹窗。
   数据 skills.json 由 scripts/super-agent-skills/build.py 生成(同事 / 即梦改编 / GitHub 三个来源),封面全部取自素材库。
   卡片名称和介绍先用中文(Monica 2026-12-18),英文名放详情副标题;其余产品画面文字英文;右下角「演示面板」和详情里的「来源 · 配置说明」是给评审看的，用中文。 */

import { useEffect, useMemo, useState } from "react";
import { Bookmark, Check, ChevronDown, Flame, Heart, Search, Sparkles, Users, X } from "lucide-react";
import { ProductSidebar } from "../../(v1.12)/ai-tools/app/components/ProductSidebar";
import { ToolsTopBar } from "../../(v1.12)/ai-tools/app/components/ToolsTopBar";
import { Btn, SHADOW_FLOAT, Toast } from "../../(v1.12.2)/feedback-fixes/kit";
import { APPLE_FONT } from "../super-agent-brand-kit/ui";
import RAW from "./skills.json";

type Src = "team" | "jimeng" | "github";
function GithubMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

type Skill = {
  id: string;
  name: string;
  name_zh: string;
  desc_zh: string;
  cat: string;
  cats: string[];
  kind: string;
  ratio: string;
  by: string;
  src: Src;
  ref: string;
  config: "ready" | "filled" | "guideline";
  filled?: string;
  desc: string;
  about: string;
  inputs: { label: string; required: boolean }[];
  steps: string[];
  rules: string[];
  checks: string[];
  uses: number;
  hot: boolean;
  pin?: number;
  github?: string;
  cover: { type: "image" | "video" | "audio"; url: string; poster?: string; pos?: string } | null;
};
const SKILLS = RAW as unknown as Skill[];

/* ---------- 分类 ---------- */

/* 分类照即梦「探索 › 技能」那一排(Monica 2026-12-16 定),顺序和它一致;一个技能可以在几类里同时出现。
   只收非常热门的、常用的和同事的。即梦的「发现」= 其余全部，这里就是全部技能。 */
const CATS: { key: string; label: string }[] = [
  // 12-18 按 Ryan「AI agent 产品＝电商，一切为了 sales」+ 市场调研(社媒最常用 > 产品/电商 > 付费广告 > 品牌故事)排序
  { key: "trending", label: "Trending" },
  { key: "social", label: "Social Media" },
  { key: "ecom", label: "E-commerce" },
  { key: "ads", label: "Commercial Ads" },
  { key: "film", label: "Short Films" },
  { key: "design", label: "Graphic Design" },
  { key: "anime", label: "Anime & Games" },
  { key: "master", label: "Master Styles" },
];
const SRC_LABEL: Record<Src, string> = { team: "同事", jimeng: "即梦改编", github: "GitHub" };
const SRC_TONE: Record<Src, string> = { team: "bg-[#E7F6EC] text-[#0B7A2B]", jimeng: "bg-[#EEF0FF] text-[#4B54C9]", github: "bg-[#F2F2F2] text-[#250B03]" };
const CONFIG_LABEL = { ready: "可直接配置", filled: "可直接配置（部分内容由我们补全）", guideline: "通用规范，给其它 Skill 共用" };

/* ---------- 小工具 ---------- */

const thumb = (u: string, w = 520) => u.replace("https://assets.presslogic.com/", `https://assets.presslogic.com/cdn-cgi/image/width=${w},quality=78,format=auto,fit=scale-down/`);
function hash(s: string) {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
const AV_COLORS = ["#5B6CF0", "#E36F4C", "#2E9C6A", "#C9707D", "#8A6CE0", "#D99A2B"];

function Avatar({ name, size = 18 }: { name: string; size?: number }) {
  const team = name === "BuzzVideo";
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
      style={{ width: size, height: size, background: team ? "linear-gradient(135deg,#FFA73C,#FF5255)" : AV_COLORS[hash(name) % AV_COLORS.length] }}
    >
      {name[0]}
    </span>
  );
}

/* ---------- 封面 ---------- */

function Cover({ s, playing, className = "" }: { s: Skill; playing?: boolean; className?: string }) {
  const c = s.cover;
  if (!c) return <div className={`bg-[#F5F5F5] ${className}`} />;
  /* 平时只放抽好的静态封面，悬停才加载视频(原片一条十几 MB) */
  if (c.type === "video")
    return playing || !c.poster ? (
      <video src={c.url} poster={c.poster} autoPlay={playing} muted loop playsInline preload="metadata" style={{ objectPosition: c.pos }} className={`object-cover ${className}`} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={c.poster} alt="" loading="lazy" style={{ objectPosition: c.pos }} className={`object-cover ${className}`} />
    );
  if (c.type === "audio")
    return (
      <div className={`flex items-center justify-center bg-[linear-gradient(160deg,#2B1D16,#4A2A1C)] ${className}`}>
        <div className="flex h-16 items-end gap-[3px]">
          {Array.from({ length: 22 }).map((_, i) => (
            <span key={i} className="w-[4px] rounded-full bg-[#FFA73C]/85" style={{ height: 10 + ((hash(s.id + i) % 50) as number) }} />
          ))}
        </div>
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={thumb(c.url, 720)} alt="" loading="lazy" style={{ objectPosition: c.pos }} className={`object-cover ${className}`} />;
}

/* ---------- 卡片 ---------- */

/* 卡片照即梦技能卡(Monica 2026-12-16 给的截图):整卡白底大圆角，上面 3:2 横图，名称压在图左下、右下白色 Use 按钮;
   图下面一行作者 · 赞 · 使用次数，再两行介绍。没有使用数据的放 Official / Team 标签，不编数字。 */
function SkillCard({ s, onOpen, onUse, showSrc }: { s: Skill; onOpen: () => void; onUse: () => void; showSrc: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="group cursor-pointer overflow-hidden rounded-2xl bg-white" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={onOpen}>
      <div className="relative aspect-[3/2] overflow-hidden bg-[#F5F5F5]">
        <Cover s={s} playing={hover} className="absolute inset-0 size-full transition duration-300 group-hover:scale-[1.03]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(to_top,rgba(0,0,0,0.78),transparent)]" />
        {showSrc ? <span className={`absolute top-3 left-3 rounded px-1.5 py-0.5 text-[11px] font-semibold ${SRC_TONE[s.src]}`}>{SRC_LABEL[s.src]}</span> : null}
        <div className="absolute inset-x-4 bottom-3 flex items-end gap-3">
          <div className="min-w-0 flex-1 pb-[5px]"><div className="line-clamp-2 text-[15px] leading-5 font-semibold text-white">{s.name_zh}</div></div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUse();
            }}
            className="h-[30px] shrink-0 rounded-lg bg-white px-3 text-[13px] font-medium text-[#250B03] transition hover:bg-[#F5F5F5]"
          >
            Use
          </button>
        </div>
      </div>
      <div className="px-4 pt-3 pb-4">
        {/* 作者 · 赞 · 使用次数这一行去掉(Monica 2026-12-18):数字是即梦的，不是我们的;团队技能保留作者 */}
        {s.src === "team" ? (
          <div className="mb-1.5 flex h-5 items-center gap-1.5 text-[13px] text-[#6F6C6C]">
            <span className="truncate">@{s.by}</span>
            <span className="rounded bg-[#F5F5F5] px-1.5 text-[12px] leading-5">Team</span>
          </div>
        ) : null}
        <p className="line-clamp-2 h-10 text-[13px] leading-5 text-[#6F6C6C]">{s.desc_zh}</p>
        {/* 12-18 Monica:放对应的 GitHub Skill 链接;新窗口打开，不触发卡片详情 */}
        {s.github ? (
          <a
            href={s.github}
            target="_blank"
            rel="noopener"
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 inline-flex max-w-full items-center gap-1 text-[12px] leading-[18px] text-[#6F6C6C] hover:text-[#250B03] hover:underline"
          >
            <GithubMark />
            <span className="truncate">{s.github.replace(/^https:\/\/github\.com\//, "").split("/").slice(0, 2).join("/")}</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- 详情弹窗 ---------- */

function SkillDetail({ s, onClose, onUse, saved, onSave }: { s: Skill; onClose: () => void; onUse: () => void; saved: boolean; onSave: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/35 p-8" onClick={onClose}>
      <div className={`flex h-[min(720px,100%)] w-[min(1080px,100%)] overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT}`} onClick={(e) => e.stopPropagation()}>
        <div className="relative w-[46%] shrink-0 bg-[#111]">
          {s.cover?.type === "video" ? (
            <video src={s.cover.url} poster={s.cover.poster} autoPlay muted loop playsInline controls className="absolute inset-0 size-full object-contain" />
          ) : (
            <Cover s={s} className="absolute inset-0 size-full !object-contain" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-3 px-6 pt-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-[22px] leading-[30px] font-bold">{s.name_zh}</h2>
              <div className="mt-0.5 text-[13px] text-[#9E9E9E]">{s.name}</div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]">
                <span className="rounded bg-[#F5F5F5] px-2 py-0.5 font-medium">{s.kind}</span>
                <span className="rounded bg-[#F5F5F5] px-2 py-0.5 font-medium">{s.ratio}</span>
                <span className="rounded bg-[#F5F5F5] px-2 py-0.5 font-medium">{CATS.find((c) => c.key === s.cat)?.label}</span>
                {s.src === "team" ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#FFF1EA] px-2 py-0.5 font-medium text-[#C2410C]">
                    <Users size={12} /> Shared in your workspace
                  </span>
                ) : null}
              </div>
            </div>
            <button type="button" onClick={onClose} className="flex size-8 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5]" title="Close">
              <X size={18} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-6">
            <p className="text-[14px] leading-[22px] text-[#250B03]">{s.about}</p>

            <h3 className="mt-6 text-[13px] font-semibold text-[#6F6C6C]">You provide</h3>
            <ul className="mt-2 space-y-1.5">
              {s.inputs.map((i) => (
                <li key={i.label} className="flex items-center gap-2 text-[14px] leading-5">
                  <Check size={14} className="shrink-0 text-[#FF5E1A]" />
                  <span className="flex-1">{i.label}</span>
                  <span className="text-[12px] text-[#9E9E9E]">{i.required ? "Required" : "Optional"}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 text-[13px] font-semibold text-[#6F6C6C]">How it works</h3>
            <ol className="mt-2 space-y-2">
              {s.steps.map((st, n) => (
                <li key={st} className="flex gap-2.5 text-[14px] leading-5">
                  <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-[11px] font-semibold">{n + 1}</span>
                  <span>{st}</span>
                </li>
              ))}
            </ol>

            {s.rules.length ? (
              <>
                <h3 className="mt-6 text-[13px] font-semibold text-[#6F6C6C]">Rules it follows</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] leading-5 marker:text-[#9E9E9E]">
                  {s.rules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {s.checks.length ? (
              <>
                <h3 className="mt-6 text-[13px] font-semibold text-[#6F6C6C]">Checked before delivery</h3>
                <ul className="mt-2 space-y-1.5">
                  {s.checks.map((c) => (
                    <li key={c} className="flex items-center gap-2 text-[14px] leading-5">
                      <Check size={14} className="shrink-0 text-[#0B7A2B]" />
                      {c}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {/* 演示用：给评审看来源和能不能直接配置，不是产品界面 */}
            <div className="mt-8 rounded-lg bg-[#FFF7ED] p-4 text-[13px] leading-[20px] text-[#7C2D12]">
              <div className="mb-1 font-semibold">来源 · 配置说明（演示）</div>
              <div>
                <span className={`mr-1.5 rounded px-1.5 py-0.5 text-[11px] font-semibold ${SRC_TONE[s.src]}`}>{SRC_LABEL[s.src]}</span>
                {s.ref}
              </div>
              <div className="mt-1">配置状态：{CONFIG_LABEL[s.config]}</div>
              {s.filled ? <div className="mt-1">我们补的部分：{s.filled}</div> : null}
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-6 py-4">
            <Avatar name={s.by} size={28} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold">@{s.by}</div>
              <div className="text-[12px] text-[#9E9E9E]">
                {s.src === "team" ? "Shared by your team" : "Official skill"}
              </div>
            </div>
            <Btn kind="secondary" icon={saved ? <Heart size={15} fill="#FF5E1A" className="text-[#FF5E1A]" /> : <Heart size={15} />} onClick={onSave}>
              {saved ? "Liked" : "Like"}
            </Btn>
            <Btn kind="dark" size="lg" icon={<Sparkles size={15} />} onClick={onUse} className="px-6">
              Use skill
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 演示面板(中文，给评审) ---------- */

function DemoPanel({ src, setSrc, showSrc, setShowSrc, counts }: { src: Src | "all"; setSrc: (v: Src | "all") => void; showSrc: boolean; setShowSrc: (v: boolean) => void; counts: Record<string, number> }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`absolute right-5 bottom-5 z-30 w-[260px] rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`}>
      <button type="button" onClick={() => setOpen(!open)} className="flex h-10 w-full items-center gap-2 px-3 text-[13px] font-semibold">
        演示面板 · 按来源看
        <ChevronDown size={15} className={`ml-auto transition ${open ? "" : "rotate-180"}`} />
      </button>
      {open ? (
        <div className="border-t border-[#E8E8E8] p-3">
          <div className="grid grid-cols-2 gap-1.5">
            {(["all", "team", "jimeng", "github"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSrc(k)}
                className={`h-8 rounded-md border text-[12px] font-medium ${src === k ? "border-[#250B03] bg-[#250B03] text-white" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}
              >
                {k === "all" ? "全部" : SRC_LABEL[k]} {counts[k]}
              </button>
            ))}
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-[#6F6C6C]">
            <input type="checkbox" checked={showSrc} onChange={(e) => setShowSrc(e.target.checked)} className="accent-[#FF5E1A]" />
            卡片上显示来源角标
          </label>
          <p className="mt-2 text-[11px] leading-4 text-[#9E9E9E]">同事 = Notion「Skill 收集」;即梦改编 = 照即梦技能广场的玩法重写成美英市场版;GitHub = 热门开源 skill / prompt 库。封面全部来自素材库。</p>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- 页面 ---------- */

export default function SkillsApp() {
  const [scope, setScope] = useState<"all" | "team">("all");
  const [cat, setCat] = useState("trending");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"popular" | "new">("popular");
  const [src, setSrc] = useState<Src | "all">("all");
  const [showSrc, setShowSrc] = useState(false);
  const [open, setOpen] = useState<Skill | null>(null);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: SKILLS.length };
    for (const s of SKILLS) c[s.src] = (c[s.src] ?? 0) + 1;
    return c;
  }, []);

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    let r = SKILLS.filter((s) => (src === "all" ? true : s.src === src));
    if (scope === "team") r = r.filter((s) => s.src === "team");
    if (kw) r = r.filter((s) => `${s.name} ${s.name_zh} ${s.desc} ${s.desc_zh} ${s.by}`.toLowerCase().includes(kw));
    else if (cat === "trending") r = scope === "team" ? r : r.filter((s) => s.hot);
    else if (cat !== "discover") r = r.filter((s) => s.cats.includes(cat));
    const sorted = sort === "popular" ? [...r].sort((a, b) => b.uses - a.uses) : [...r].reverse();
    /* 置顶的(pin)排最前，例如爆款视频复刻(Monica 2026-12-18) */
    return [...sorted.filter((s) => s.pin).sort((a, b) => (a.pin ?? 0) - (b.pin ?? 0)), ...sorted.filter((s) => !s.pin)];
  }, [cat, q, scope, sort, src]);

  const use = (s: Skill) => {
    setOpen(null);
    setToast(`“${s.name_zh}” added to Super Agent`);
  };

  return (
    <div className="relative flex size-full overflow-hidden bg-[#FAFBFC] text-[#250B03]" style={{ fontFamily: APPLE_FONT }}>
      <ProductSidebar
        extraNav={["explore", "brand"]}
        active={{ nav: "explore" }}
        onNav={(t) => t !== "explore" && setToast("这个原型只做了 Explore › Skills")}
        onNotice={(t) => setToast(t)}
      />
      <main className="relative m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-[#F8F9FB] shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)]">
        <ToolsTopBar credits={35600} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* 标题行：第一版只有 Skills,不放即梦那排内容类型页签(会和下面分类重名，Monica 2026-12-15 定) */}
          <div className="sticky top-0 z-20 bg-[#F8F9FB] px-8 pt-[60px]">
            <div className="flex items-center gap-6">
              <h1 className="text-[24px] leading-8 font-bold">Skills</h1>
              {/* 12-18 同事技能不放了，All / Team 切换去掉 */}
              <div className="ml-auto flex shrink-0 rounded-md bg-[#EFEFF1] p-0.5">
                {(["popular", "new"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSort(k)}
                    className={`h-8 rounded px-3 text-[13px] font-medium ${sort === k ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
                  >
                    {k === "popular" ? "Most used" : "Newest"}
                  </button>
                ))}
              </div>
              <div className="relative -ml-3">
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#9E9E9E]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search skills"
                  className="h-9 w-[200px] rounded-md border border-[#E8E8E8] bg-white pr-3 pl-9 text-[14px] outline-none placeholder:text-[#9E9E9E] focus:border-[#FF5E1A] focus:ring-[3px] focus:ring-[#FF5E1A]/15"
                />
              </div>
            </div>
            {/* 分类：照即梦一排纯文字，选中才有底色;只排一行，放不下横向滑动;没有技能的分类不显示 */}
            <div className="flex items-center gap-2 py-4">
              <div className="-mx-2 flex min-w-0 flex-1 flex-nowrap overflow-x-auto [scrollbar-width:none]">
                {CATS.filter((c) => c.key === "trending" || SKILLS.some((s) => s.cats.includes(c.key))).map((c) => {
                  const on = !q && cat === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        setQ("");
                        setCat(c.key);
                      }}
                      className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[13px] font-medium whitespace-nowrap transition ${on ? "bg-[#EBEBEE] text-[#250B03]" : "text-[#6F6C6C] hover:text-[#250B03]"}`}
                    >
                      {c.key === "trending" && scope === "all" ? <Flame size={14} /> : null}
                      {c.key === "trending" && scope === "team" ? "All" : c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="px-8 pb-28">
            {scope === "team" ? (
              <div className="mb-5 flex items-center gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3 text-[13px] text-[#6F6C6C]">
                <Users size={16} className="text-[#250B03]" />
                Skills your teammates built and shared to this workspace. Only people in PressLogic can see them.
                <Btn kind="secondary" size="sm" className="ml-auto" icon={<Bookmark size={14} />} onClick={() => setToast("Create skill 流程不在这个原型里")}>
                  Create a skill
                </Btn>
              </div>
            ) : null}
            {list.length ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-3">
                {list.map((s) => (
                  <SkillCard key={s.id} s={s} showSrc={showSrc} onOpen={() => setOpen(s)} onUse={() => use(s)} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-24 text-center">
                <Search size={28} className="text-[#9E9E9E]" />
                <div className="mt-3 text-[15px] font-semibold">No skills found</div>
                <div className="mt-1 text-[13px] text-[#6F6C6C]">Try another keyword or browse a category.</div>
              </div>
            )}
          </div>
        </div>
      </main>

      {open ? (
        <SkillDetail
          s={open}
          onClose={() => setOpen(null)}
          onUse={() => use(open)}
          saved={liked.has(open.id)}
          onSave={() =>
            setLiked((p) => {
              const n = new Set(p);
              if (n.has(open.id)) n.delete(open.id);
              else n.add(open.id);
              return n;
            })
          }
        />
      ) : null}
      <DemoPanel src={src} setSrc={setSrc} showSrc={showSrc} setShowSrc={setShowSrc} counts={counts} />
      {toast ? <Toast>{toast}</Toast> : null}
    </div>
  );
}
