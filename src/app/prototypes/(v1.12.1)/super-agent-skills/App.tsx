"use client";

/* v1.12.1 Super Agent · Skills 技能广场。
   版式照即梦「探索 › 技能」:标题 Skills + All / Team 切换 → 9 个分类胶囊 → 5 列卡片(封面叠标题 + Use)→ 详情弹窗。
   数据 skills.json 由 scripts/super-agent-skills/build.py 生成(同事 / 即梦改编 / GitHub 三个来源),封面全部取自素材库。
   产品画面文字一律英文;右下角「演示面板」和详情里的「来源 · 配置说明」是给评审看的，用中文。 */

import { useEffect, useMemo, useState } from "react";
import { Bookmark, Check, ChevronDown, Flame, Heart, Play, Search, Sparkles, Users, X } from "lucide-react";
import { ProductSidebar } from "../../(v1.12)/ai-tools/app/components/ProductSidebar";
import { ToolsTopBar } from "../../(v1.12)/ai-tools/app/components/ToolsTopBar";
import { Btn, SHADOW_CARD, SHADOW_FLOAT, Toast } from "../../(v1.12.2)/feedback-fixes/kit";
import { APPLE_FONT } from "../super-agent-brand-kit/ui";
import RAW from "./skills.json";

type Src = "team" | "jimeng" | "github";
type Skill = {
  id: string;
  name: string;
  cat: string;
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
  cover: { type: "image" | "video" | "audio"; url: string; poster?: string } | null;
};
const SKILLS = RAW as unknown as Skill[];

/* ---------- 分类 ---------- */

/* 分类依据(2026-12-15 竞品调研):按用途分，营销类在前;"Made by your team" 是归属不是用途，改成 All / Team 切换;
   Camera 并进 Film,Art Styles 并进 Effects,Audio 内容太少不单列。 */
const CATS: { key: string; label: string }[] = [
  { key: "trending", label: "Trending" },
  { key: "ads", label: "Product Ads" },
  { key: "social", label: "UGC & Social" },
  { key: "ecom", label: "E-commerce" },
  { key: "design", label: "Design" },
  { key: "drama", label: "Short Drama" },
  { key: "film", label: "Film" },
  { key: "character", label: "Characters" },
  { key: "fun", label: "Effects & Styles" },
];
const SRC_LABEL: Record<Src, string> = { team: "同事", jimeng: "即梦改编", github: "GitHub" };
const SRC_TONE: Record<Src, string> = { team: "bg-[#E7F6EC] text-[#0B7A2B]", jimeng: "bg-[#EEF0FF] text-[#4B54C9]", github: "bg-[#F2F2F2] text-[#250B03]" };
const CONFIG_LABEL = { ready: "可直接配置", filled: "可直接配置（部分内容由我们补全）", guideline: "通用规范，给其它 Skill 共用" };

/* ---------- 小工具 ---------- */

const thumb = (u: string, w = 520) => u.replace("https://assets.presslogic.com/", `https://assets.presslogic.com/cdn-cgi/image/width=${w},quality=78,format=auto,fit=scale-down/`);
/** 没有真实用量的(GitHub / 同事 / 官方)给一个稳定的演示数字，按 id 算，每次一样 */
function hash(s: string) {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
const usesOf = (s: Skill) => (s.uses > 0 ? s.uses : 800 + (hash(s.id) % 9200));
const likesOf = (s: Skill) => Math.round(usesOf(s) * (0.05 + (hash(s.id + "l") % 40) / 1000));
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}K` : String(n));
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
      <video src={c.url} poster={c.poster} autoPlay={playing} muted loop playsInline preload="metadata" className={`object-cover ${className}`} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={c.poster} alt="" loading="lazy" className={`object-cover ${className}`} />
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
  return <img src={thumb(c.url)} alt="" loading="lazy" className={`object-cover ${className}`} />;
}

/* ---------- 卡片 ---------- */

function SkillCard({ s, onOpen, onUse, showSrc }: { s: Skill; onOpen: () => void; onUse: () => void; showSrc: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="group cursor-pointer" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={onOpen}>
      <div className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-[#F5F5F5] ${SHADOW_CARD}`}>
        <Cover s={s} playing={hover} className="absolute inset-0 size-full transition duration-300 group-hover:scale-[1.03]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(to_top,rgba(0,0,0,0.62),transparent)]" />
        {s.cover?.type === "video" ? (
          <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full bg-black/35 text-white">
            <Play size={11} fill="currentColor" />
          </span>
        ) : null}
        {showSrc ? <span className={`absolute top-2.5 left-2.5 rounded px-1.5 py-0.5 text-[11px] font-semibold ${SRC_TONE[s.src]}`}>{SRC_LABEL[s.src]}</span> : null}
        <div className="absolute inset-x-3 bottom-3 flex items-end gap-2">
          <div className="min-w-0 flex-1 text-[15px] leading-[20px] font-bold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.3)]">{s.name}</div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUse();
            }}
            className="h-7 shrink-0 rounded-full bg-white px-3 text-[12px] font-semibold text-[#250B03] opacity-0 transition group-hover:opacity-100 hover:bg-[#F5F5F5]"
          >
            Use
          </button>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
        <Avatar name={s.by} />
        <span className="truncate">@{s.by}</span>
        <span className="text-[#9E9E9E]">·</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-0.5">
          <Heart size={12} /> {fmt(likesOf(s))}
        </span>
        <span className="shrink-0">{fmt(usesOf(s))} uses</span>
      </div>
      <p className="mt-1 line-clamp-2 text-[13px] leading-[19px] text-[#250B03]">{s.desc}</p>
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
              <h2 className="text-[22px] leading-[30px] font-bold">{s.name}</h2>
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
                {fmt(likesOf(s))} likes · {fmt(usesOf(s))} uses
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
  const [showSrc, setShowSrc] = useState(true);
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
    if (kw) r = r.filter((s) => `${s.name} ${s.desc} ${s.by}`.toLowerCase().includes(kw));
    else if (cat === "trending") r = scope === "team" ? r : r.filter((s) => s.hot);
    else r = r.filter((s) => s.cat === cat);
    return sort === "popular" ? [...r].sort((a, b) => usesOf(b) - usesOf(a)) : [...r].reverse();
  }, [cat, q, scope, sort, src]);

  const use = (s: Skill) => {
    setOpen(null);
    setToast(`“${s.name}” added to Marketing Agent`);
  };

  return (
    <div className="relative flex size-full overflow-hidden bg-[#FAFBFC] text-[#250B03]" style={{ fontFamily: APPLE_FONT }}>
      <ProductSidebar
        extraNav={["explore", "brand"]}
        active={{ nav: "explore" }}
        onNav={(t) => t !== "explore" && setToast("这个原型只做了 Explore › Skills")}
        onNotice={(t) => setToast(t)}
      />
      <main className="relative m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)]">
        <ToolsTopBar credits={35600} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* 标题行：第一版只有 Skills,不放即梦那排内容类型页签(会和下面分类重名，Monica 2026-12-15 定) */}
          <div className="sticky top-0 z-20 bg-white px-8 pt-[60px]">
            <div className="flex items-center gap-6">
              <h1 className="text-[24px] leading-8 font-bold">Skills</h1>
              {/* 归属切换：全部 / 团队共享(竞品 Higgsfield 也是 Explore / My skills 并列) */}
              <div className="ml-auto flex shrink-0 rounded-md bg-[#F5F5F5] p-0.5">
                {(["all", "team"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setScope(k);
                      setCat("trending");
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-[13px] font-medium whitespace-nowrap ${scope === k ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
                  >
                    {k === "team" ? <Users size={14} /> : null}
                    {k === "all" ? "All skills" : "Team skills"}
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
            {/* 分类胶囊 */}
            <div className="flex items-center gap-2 py-4">
              <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {CATS.filter((c) => scope === "all" || c.key === "trending" || SKILLS.some((s) => s.src === "team" && s.cat === c.key)).map((c) => {
                  const on = !q && cat === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        setQ("");
                        setCat(c.key);
                      }}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition ${on ? "bg-[#250B03] text-white" : "bg-[#F5F5F5] text-[#250B03] hover:bg-[#EDEDED]"}`}
                    >
                      {c.key === "trending" && scope === "all" ? <Flame size={14} /> : null}
                      {c.key === "trending" && scope === "team" ? "All" : c.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex shrink-0 rounded-md bg-[#F5F5F5] p-0.5">
                {(["popular", "new"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSort(k)}
                    className={`h-7 rounded px-3 text-[12px] font-medium ${sort === k ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}
                  >
                    {k === "popular" ? "Most used" : "Newest"}
                  </button>
                ))}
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
              <div className="grid grid-cols-5 gap-x-4 gap-y-7">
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
