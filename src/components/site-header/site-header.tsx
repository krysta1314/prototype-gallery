"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loop } from "./media";
import {
  MODEL_GROUPS,
  TOOL_GROUPS,
  TOOLS_FEATURED_VIDEO,
  MODELS_FEATURED_VIDEO,
} from "./models-data";

const ASSET = "/prototypes/seedance-2-5";

/* Resources 下拉里除 Blog 之外的条目(尚无对应原型,点了给提示) */
const RESOURCE_LINKS = [
  { label: "Help Center", desc: "Guides and troubleshooting" },
  { label: "Affiliate", desc: "Earn by referring creators" },
] as const;

/* Site header / nav, shared by the landing page and sub-pages.
   `solid` = white solid bar (over dark content / after scroll); transparent otherwise. */
export function SiteHeader({
  solid,
  notify,
  inline = false,
  hideBrand = false,
  compact = false,
  sticky = false,
  panelOverlay = false,
  brandInert = false,
  rightContent,
}: {
  solid: boolean;
  notify: (msg: string) => void;
  inline?: boolean;
  hideBrand?: boolean;
  compact?: boolean;
  sticky?: boolean;
  panelOverlay?: boolean;
  /** true 时品牌区不再是链接 —— blog 用:点 logo 不该把人带去 seedance 落地页 */
  brandInert?: boolean;
  rightContent?: ReactNode;
}) {
  const navLink = solid
    ? "transition hover:text-[#1a1a2e]"
    : "transition hover:text-white";
  // 下拉里的大视频(单条最大 37MB)等第一次打开那个下拉再加载,不拖首屏
  const [seen, setSeen] = useState({ tools: false, models: false });
  // 窄屏菜单:整站顶栏 7 个入口在 1024 以下放不下(Sign Up 会被挤出屏幕),收进一个菜单;
  // 嵌在产品外壳里的紧凑版(inline / compact / hideBrand)入口少,保持 768 断点
  const [menu, setMenu] = useState(false);
  const [sec, setSec] = useState<"tools" | "models" | "resources" | null>(null);
  const wide = !(inline || compact || hideBrand);
  const go = (msg: string) => {
    setMenu(false);
    notify(msg);
  };
  const rowCls = "flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left text-[16px] font-semibold text-[#1a1a2e] transition active:bg-[#fff7f1]";
  const subCls = "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-[15px] font-medium text-[#3a3b4a] transition active:bg-[#fff7f1]";

  return (
    <header
      className={`${panelOverlay ? "absolute inset-x-0 top-0 rounded-t-[16px]" : sticky ? "sticky top-0" : inline ? "relative" : "fixed inset-x-0 top-0"} z-50 transition-colors duration-300 ${
        solid ? "bg-white/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className={`mx-auto flex ${compact ? "h-14" : "h-16"} items-center justify-between gap-5 ${inline ? "max-w-none px-4 sm:px-6" : "max-w-[1200px] px-6"}`}>
        {!hideBrand &&
          (() => {
            const brand = (
              <>
                <img src={`${ASSET}/logo.svg`} alt="AI BuzzVideo" className="size-8" />
                <span
                  className={`font-[family-name:var(--font-display)] text-[19px] font-extrabold tracking-tight transition-colors ${solid ? "text-[#1a1a2e]" : "text-white"}`}
                >
                  AI BuzzVideo
                </span>
              </>
            );
            return brandInert ? (
              <span className="flex shrink-0 items-center gap-2.5">{brand}</span>
            ) : (
              <a href={ASSET} className="flex shrink-0 items-center gap-2.5">
                {brand}
              </a>
            );
          })()}
        <nav
          className={`${hideBrand ? "flex-1" : ""} hidden items-center ${compact ? "gap-5 text-[13px]" : "gap-8 text-[15px]"} font-semibold transition-colors ${wide ? "lg:flex" : "md:flex"} ${solid ? "text-[#6a6b7b]" : "text-white/85"}`}
        >
          <button onClick={() => notify("Marketing Agent 将跳转到首页")} className={navLink}>Marketing Agent</button>
          <div className="group/tools relative" onMouseEnter={() => setSeen((v) => (v.tools ? v : { ...v, tools: true }))} onFocus={() => setSeen((v) => (v.tools ? v : { ...v, tools: true }))}>
            <button aria-haspopup="true" className={`${navLink} inline-flex items-center gap-1`}>
              Tools <ChevronDown className="size-3.5" />
            </button>
            <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition-all duration-150 group-hover/tools:visible group-hover/tools:translate-y-0 group-hover/tools:opacity-100 group-focus-within/tools:visible group-focus-within/tools:translate-y-0 group-focus-within/tools:opacity-100">
              <div className="flex w-[660px] gap-2 rounded-[20px] border border-[#ececf1] bg-white p-2 text-[#1a1a2e] shadow-[0_24px_60px_rgba(26,26,46,0.18)]">
                <div className="flex flex-1 gap-1">
                  {TOOL_GROUPS.map((g) => (
                    <div key={g.label} className="flex-1">
                      <div className="px-2.5 pb-1 pt-2 text-[12px] font-semibold text-[#9a9aa8]">
                        {g.label}
                      </div>
                      {g.items.map((it) => (
                        <button
                          key={it.label}
                          onClick={() =>
                            notify(
                              `跳转首页,输入框选中 ${g.label === "Images" ? "Image Gen" : "Video Gen"}`,
                            )
                          }
                          className="block w-full rounded-xl px-2.5 py-2 text-left text-[14px] font-medium text-[#1a1a2e] transition hover:text-[#ff5e1a]"
                        >
                          {it.label}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
                <a
                  href={ASSET}
                  className="group/f relative w-[220px] shrink-0 self-start aspect-[4/5] overflow-hidden rounded-[14px] bg-[#1a1a2e]"
                >
                  {seen.tools && (
                    <Loop
                      src={TOOLS_FEATURED_VIDEO}
                      className="absolute inset-0 size-full object-cover transition duration-500 group-hover/f:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="relative flex h-full flex-col justify-end p-4 text-left">
                    <div className="text-[15px] font-bold text-white">Product to UGC Ads</div>
                    <div className="mt-0.5 flex items-center gap-1 text-[12px] text-white/80">
                      Turn product shots into UGC ads
                      <ArrowRight className="size-3.5 transition group-hover/f:translate-x-0.5" />
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
          <div className="group/models relative" onMouseEnter={() => setSeen((v) => (v.models ? v : { ...v, models: true }))} onFocus={() => setSeen((v) => (v.models ? v : { ...v, models: true }))}>
            <button aria-haspopup="true" className={`${navLink} inline-flex items-center gap-1`}>
              Models <ChevronDown className="size-3.5" />
            </button>
            <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition-all duration-150 group-hover/models:visible group-hover/models:translate-y-0 group-hover/models:opacity-100 group-focus-within/models:visible group-focus-within/models:translate-y-0 group-focus-within/models:opacity-100">
              <div className="flex w-[740px] gap-3 rounded-[20px] border border-[#ececf1] bg-white p-3 text-[#1a1a2e] shadow-[0_24px_60px_rgba(26,26,46,0.18)]">
                <div className="flex flex-1 flex-col">
                  <div className="flex flex-1 gap-3">
                    {MODEL_GROUPS.map((g) => (
                      <div key={g.label} className="flex-1">
                        <div className="px-1 pb-1 text-[12px] font-semibold text-[#9a9aa8]">
                          {g.label}
                        </div>
                        <div>
                          {g.items.map((m) => (
                            <button
                              key={m.name}
                              onClick={() =>
                                notify(
                                  `跳转首页,输入框选中 ${g.type === "video" ? "Video Gen" : "Image Gen"} 和 ${m.name}`,
                                )
                              }
                              className="group/m block w-full rounded-xl px-2.5 py-2 text-left transition"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="text-[14px] font-medium text-[#1a1a2e] transition group-hover/m:text-[#ff5e1a]">
                                  {m.name}
                                </span>
                                {m.badge && (
                                  <span
                                    style={{
                                      clipPath:
                                        "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
                                    }}
                                    className={`shrink-0 px-2 py-[3px] text-[9px] font-extrabold uppercase tracking-[0.12em] text-white ${m.badge === "Hot" ? "bg-gradient-to-r from-[#ff6a00] to-[#ff1f6f]" : "bg-gradient-to-r from-[#7c3aed] to-[#2563eb]"}`}
                                  >
                                    {m.badge}
                                  </span>
                                )}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <a
                    href={`${ASSET}/models`}
                    className="group/sa mt-1 flex items-center gap-1 self-start rounded-xl px-2.5 py-2 text-[13px] font-semibold text-[#ff5e1a] transition"
                  >
                    See all models
                    <ArrowRight className="size-3.5 transition group-hover/sa:translate-x-0.5" />
                  </a>
                </div>
                <a
                  href={ASSET}
                  className="group/f relative w-[210px] shrink-0 self-start aspect-[9/16] overflow-hidden rounded-[14px] bg-[#1a1a2e]"
                >
                  {seen.models && (
                    <Loop
                      src={MODELS_FEATURED_VIDEO}
                      className="absolute inset-0 size-full object-cover transition duration-500 group-hover/f:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="relative flex h-full flex-col justify-end p-4 text-left">
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        30s native video
                      </span>
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        4K HD
                      </span>
                    </div>
                    <div className="text-[15px] font-bold text-white">Seedance 2.5</div>
                    <div className="mt-0.5 flex items-center gap-1 text-[12px] text-white/80">
                      Our newest video model
                      <ArrowRight className="size-3.5 transition group-hover/f:translate-x-0.5" />
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
          <div className="group/res relative">
            <button aria-haspopup="true" className={`${navLink} inline-flex items-center gap-1`}>
              Resources <ChevronDown className="size-3.5" />
            </button>
            <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition-all duration-150 group-hover/res:visible group-hover/res:translate-y-0 group-hover/res:opacity-100 group-focus-within/res:visible group-focus-within/res:translate-y-0 group-focus-within/res:opacity-100">
              <div className="w-[260px] rounded-[20px] border border-[#ececf1] bg-white p-2 text-[#1a1a2e] shadow-[0_24px_60px_rgba(26,26,46,0.18)]">
                <a
                  href="/prototypes/blog"
                  className="group/r block rounded-xl px-3 py-2.5 transition hover:bg-[#fff7f1]"
                >
                  <span className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1a1a2e] transition group-hover/r:text-[#ff5e1a]">
                    Blog
                    <ArrowRight className="size-3.5 opacity-0 transition group-hover/r:translate-x-0.5 group-hover/r:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-[#9a9aa8]">
                    Product updates, tutorials and case studies
                  </span>
                </a>
                {RESOURCE_LINKS.map((r) => (
                  <button
                    key={r.label}
                    onClick={() => notify(`${r.label} 将跳转到对应页面`)}
                    className="group/r block w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-[#fff7f1]"
                  >
                    <span className="block text-[14px] font-semibold text-[#1a1a2e] transition group-hover/r:text-[#ff5e1a]">
                      {r.label}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-[#9a9aa8]">
                      {r.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <a href="/prototypes/2026-06-09-affiliate" className={navLink}>Affiliate</a>
          <a href="/prototypes/mcp" className={navLink}>MCP</a>
          <button onClick={() => notify("Pricing 将跳转到定价页")} className={navLink}>Pricing</button>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {rightContent ?? (
            <Button
              className="h-9 rounded-[10px] bg-gradient-to-r from-[#FFA73C] to-[#FF5255] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(255,82,85,0.3)] transition hover:brightness-105 max-sm:px-4"
              onClick={() => notify("Sign Up 将跳转到首页")}
            >
              Sign Up
            </Button>
          )}
          <button
            onClick={() => setMenu((v) => !v)}
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            className={`grid size-11 place-items-center rounded-xl transition ${wide ? "lg:hidden" : "md:hidden"} ${solid ? "text-[#1a1a2e] hover:bg-black/5" : "text-white hover:bg-white/10"}`}
          >
            {menu ? <X className="size-[22px]" /> : <Menu className="size-[22px]" />}
          </button>
        </div>
      </div>
      {/* 窄屏菜单:和桌面下拉同一套白底面板;Tools / Models / Resources 点开才展开 */}
      {menu && (
        <div className={`absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#ececf1] bg-white p-3 shadow-[0_24px_60px_rgba(26,26,46,0.18)] ${wide ? "lg:hidden" : "md:hidden"}`}>
          <button onClick={() => go("Marketing Agent 将跳转到首页")} className={rowCls}>Marketing Agent</button>
          <button onClick={() => setSec(sec === "tools" ? null : "tools")} aria-expanded={sec === "tools"} className={rowCls}>
            Tools <ChevronDown className={`size-4 text-[#9a9aa8] transition-transform ${sec === "tools" ? "rotate-180" : ""}`} />
          </button>
          {sec === "tools" && (
            <div className="pb-2 pl-2">
              {TOOL_GROUPS.map((g) => (
                <div key={g.label}>
                  <div className="px-3 pb-1 pt-3 text-[12px] font-semibold text-[#9a9aa8]">{g.label}</div>
                  {g.items.map((it) => (
                    <button key={it.label} onClick={() => go(`跳转首页,输入框选中 ${g.label === "Images" ? "Image Gen" : "Video Gen"}`)} className={subCls}>
                      {it.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <button onClick={() => setSec(sec === "models" ? null : "models")} aria-expanded={sec === "models"} className={rowCls}>
            Models <ChevronDown className={`size-4 text-[#9a9aa8] transition-transform ${sec === "models" ? "rotate-180" : ""}`} />
          </button>
          {sec === "models" && (
            <div className="pb-2 pl-2">
              {MODEL_GROUPS.map((g) => (
                <div key={g.label}>
                  <div className="px-3 pb-1 pt-3 text-[12px] font-semibold text-[#9a9aa8]">{g.label}</div>
                  {g.items.map((m) => (
                    <button key={m.name} onClick={() => go(`跳转首页,输入框选中 ${g.type === "video" ? "Video Gen" : "Image Gen"} 和 ${m.name}`)} className={subCls}>
                      {m.name}
                    </button>
                  ))}
                </div>
              ))}
              <a href={`${ASSET}/models`} className={`${subCls} font-semibold text-[#ff5e1a]`}>See all models</a>
            </div>
          )}
          <button onClick={() => setSec(sec === "resources" ? null : "resources")} aria-expanded={sec === "resources"} className={rowCls}>
            Resources <ChevronDown className={`size-4 text-[#9a9aa8] transition-transform ${sec === "resources" ? "rotate-180" : ""}`} />
          </button>
          {sec === "resources" && (
            <div className="pb-2 pl-2">
              <a href="/prototypes/blog" className={subCls}>Blog</a>
              {RESOURCE_LINKS.map((r) => (
                <button key={r.label} onClick={() => go(`${r.label} 将跳转到对应页面`)} className={subCls}>
                  {r.label}
                </button>
              ))}
            </div>
          )}
          <a href="/prototypes/2026-06-09-affiliate" className={rowCls}>Affiliate</a>
          <a href="/prototypes/mcp" className={rowCls}>MCP</a>
          <button onClick={() => go("Pricing 将跳转到定价页")} className={rowCls}>Pricing</button>
        </div>
      )}
    </header>
  );
}
