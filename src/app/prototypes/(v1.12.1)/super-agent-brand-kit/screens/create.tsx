"use client";

/* 模块 2 · 新建 Brand Kit:三个入口、从网站导入(复用 onboarding 的 Brand DNA 流程)、从参考视频读风格 */

import { useState } from "react";
import { AlertTriangle, ArrowLeft, Check, ChevronRight, Clapperboard, Globe, Link2, Loader2, PenLine, Pencil, Upload } from "lucide-react";
import { Btn, Card, Credits, Media, Modal, Tag, Toast } from "../../../(v1.12.2)/feedback-fixes/kit";
import type { ScreenModule, ScreenProps } from "../../../(v1.12.2)/feedback-fixes/types";
import { BrandPage, Chip, IMG, KIT_BY_ID, KitList, Label, LogoTile, LumeaMark, LUMEA_COLORS } from "../ui";
import { BrandKitPricingModal, KitDetail } from "./manage";

/* ---------- 三个入口 ----------
   网站导入是主路径：直接在这里贴网址，回车就开始读，省掉一步;
   视频 / 空白是次要路径，做成两行列表，不和主路径抢视觉。 */

export function NewKitOptions({ onPick }: { onPick?: (k: "web" | "video" | "blank", url?: string) => void }) {
  const [url, setUrl] = useState("");
  const ok = /\w+\.\w{2,}/.test(url.trim());
  const go = () => onPick?.("web", ok ? url.trim() : undefined);
  return (
    <div>
      <div className="rounded-xl border border-[#E8E8E8] bg-white p-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[14px] font-semibold text-[#250B03]">Start from your website</span>
          <span className="text-[12px] text-[#6F6C6C]">Free · about 30 seconds</span>
        </div>
        <p className="mt-0.5 text-[13px] leading-5 text-[#6F6C6C]">We pull your logo, colors, fonts, products and audience. You check everything before it&apos;s saved.</p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <div className="relative flex-1">
            <Globe size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#6F6C6C]" />
            <input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourbrand.com"
              className="h-9 w-full rounded-md border border-[#E8E8E8] bg-white pr-3 pl-9 text-[14px] text-[#250B03] placeholder:text-[#9E9E9E] hover:border-[#C9C9C9] focus-visible:border-[#FF5E1A] focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/[.12] focus-visible:outline-none"
            />
          </div>
          <Btn kind="dark" onClick={go}>
            Continue
          </Btn>
        </form>
      </div>
      <div className="mt-3 divide-y divide-[#F0F0F0] overflow-hidden rounded-xl border border-[#E8E8E8]">
        {[
          { k: "video" as const, icon: <Clapperboard size={16} />, title: "Match a video you like", desc: "Upload an ad. We read its pace, captions, motion and music.", meta: <Credits n={6} className="text-[12px] text-[#6F6C6C]" /> },
          { k: "blank" as const, icon: <PenLine size={16} />, title: "Start blank", desc: "Add your logo, colors and fonts yourself.", meta: null },
        ].map((o) => (
          <button key={o.k} type="button" onClick={() => onPick?.(o.k)} className="group flex w-full items-center gap-3 bg-white px-4 py-3 text-left transition-colors hover:bg-[#FAFAFA] focus-visible:bg-[#F5F5F5] focus-visible:outline-none">
            <span className="text-[#6F6C6C] group-hover:text-[#250B03]">{o.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-[#250B03]">{o.title}</span>
              <span className="block text-[12px] leading-[18px] text-[#6F6C6C]">{o.desc}</span>
            </span>
            {o.meta}
            <ChevronRight size={16} className="text-[#9E9E9E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#250B03]" />
          </button>
        ))}
      </div>
    </div>
  );
}

function NewEntryScreen({ state, setState }: ScreenProps) {
  return (
    <BrandPage usage={state === "limit" ? "1 of 1 kit · Pro" : "Enterprise · shared with the team"}>
      <KitList selected="lumea" onNew={() => setState("options")} />
      <KitDetail kit={KIT_BY_ID.get("lumea")!} tab="identity" setTab={() => undefined} />
      {state === "options" ? (
        <Modal title="New Brand Kit" subtitle="One kit per brand or client. You can edit everything after." width={560} onClose={() => setState("options")}>
          <NewKitOptions />
        </Modal>
      ) : null}
      {state === "limit" ? <BrandKitPricingModal reason="limit" plan="pro" /> : null}
    </BrandPage>
  );
}

export const entry: ScreenModule = {
  default: NewEntryScreen,
  spec: {
    states: [
      { id: "options", label: "新建：三个入口" },
      { id: "limit", label: "套餐数量用完:弹 pricing" },
    ],
    feature: [
      "入口：Brand Kits 页左上「New Brand Kit」;空状态页、Super Agent 输入框的 Kit 选择菜单底部也能进入。",
      "三个入口：From website(推荐，免费，复用 onboarding 的网址提取 + Review 流程，#97 Import from website);From a video(Ryan 稿「读参考视频风格」,6 积分，只读视频风格不读 Logo);Start blank(直接进空白 Kit 的编辑状态)。",
      "三种方式最后都落到同一个 Kit 详情，字段可以随时补；比如先从网站导入，再从视频读风格补进同一套。",
    ],
    edge: [
      "超出 Brand Kit 权益不用 toast,直接弹升级弹窗，标题和副标题按原因换：Free / Starter 点 Brand Kit →「Upgrade to Pro to unlock Brand Kits」;Pro 用满点 New 或复制 →「Upgrade to Ultra for more Brand Kits」+ 引导升 Ultra;Ultra 用满 → 不弹 pricing,直接弹 Enterprise 的 Contact Sales 表单(团队套餐未上线，文案不提 team plan)。",
      "From a video 积分不够：按钮变成「Get credits」,不进入上传页。",
    ],
    refs: [
      { name: "Higgsfield 新建流程", how: "先「Enter your website → Create my brand」,下面「Create brand kit manually」→ 我们照这个优先级，网站为主推荐，手动为次。", shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-from-website.jpg" },
      { name: "HeyGen / Pictory", how: "都是「Create from URL」+ 手动两种；HeyGen 另有从模板库选 → 对应我们的 Starter styles。" },
      { name: "Ryan 稿 v23", how: "按钮「New kit from a video」:Takes about a minute · 6 cr · nothing is posted anywhere。" },
    ],
  },
};

/* ---------- 从网站导入 ---------- */

const PULL = ["Logo", "Colors", "Fonts", "Products", "Audience", "Tone of voice"];

function WebShell({ children, step, onBack }: { children: React.ReactNode; step: string; onBack?: () => void }) {
  return (
    <BrandPage>
      <div className="flex min-w-0 flex-1 flex-col bg-[#FAFAFA]">
        <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[#E8E8E8] bg-white px-6 text-[13px]">
          <button type="button" onClick={onBack} title="Back to Brand Kits" className="-ml-1 grid size-7 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5]">
            <ArrowLeft size={15} />
          </button>
          <span className="font-semibold">New Brand Kit</span>
          <span className="text-[#6F6C6C]">· From website · {step}</span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </BrandPage>
  );
}

function ReviewCard({ title, children, warn, className = "" }: { title: string; children: React.ReactNode; warn?: boolean; className?: string }) {
  return (
    <Card className={`p-4 ${warn ? "border-[#FFBF00]" : ""} ${className}`}>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-[13px] font-semibold">{title}</span>
        {warn ? <AlertTriangle size={13} className="text-[#B38600]" /> : null}
        <button type="button" title="Edit" className="ml-auto flex size-7 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5]">
          <Pencil size={13} />
        </button>
      </div>
      {children}
    </Card>
  );
}

/** 完整原型里传 onBack / onSaved / onBlank;评审单屏不传 */
export function WebsiteScreen({ state, setState, onBack, onSaved, onBlank }: ScreenProps & { onBack?: () => void; onSaved?: () => void; onBlank?: () => void }) {
  if (state === "input" || state === "failed")
    return (
      <WebShell step="Website" onBack={onBack}>
        <div className="mx-auto mt-16 w-[560px]">
          <h2 className="text-[24px] leading-8 font-bold">What's your brand's website?</h2>
          <p className="mt-1 text-[14px] text-[#6F6C6C]">We'll read your public pages and build a Brand Kit you can review before saving.</p>
          <div className="mt-6 flex gap-2">
            <div className={`flex h-10 flex-1 items-center gap-2 rounded-md border bg-white px-3 text-[14px] ${state === "failed" ? "border-[#EB502D]" : "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12"}`}>
              <Globe size={15} className="text-[#9E9E9E]" />
              lumea-skin.com
            </div>
            <Btn kind="primary" size="lg" onClick={() => setState("reading")}>
              {state === "failed" ? "Try again" : "Import"}
            </Btn>
          </div>
          {state === "failed" ? (
            <div className="mt-3 rounded-lg border border-[#F6C7BB] bg-[#FDF3F0] p-4">
              <div className="text-[13px] font-semibold text-[#C93D1C]">We couldn't read lumea-skin.com</div>
              <p className="mt-1 text-[12px] leading-[18px] text-[#6F6C6C]">The site may block visitors, need a login, or be offline. No credits were used.</p>
              <div className="mt-3 flex gap-2">
                <Btn kind="secondary" size="sm" onClick={onBlank}>Start blank instead</Btn>
                <Btn kind="ghost" size="sm" icon={<Upload size={13} />}>
                  Upload logo and pick colors
                </Btn>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6">
                <Label>We'll look for</Label>
                <div className="flex flex-wrap gap-1.5">
                  {PULL.map((p) => (
                    <Chip key={p}>{p}</Chip>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-[12px] text-[#9E9E9E]">Public pages only · Free · Nothing is posted anywhere.</p>
            </>
          )}
        </div>
      </WebShell>
    );

  if (state === "reading")
    return (
      <WebShell step="Reading" onBack={onBack}>
        <div className="mx-auto mt-14 flex w-[880px] gap-10">
          <div className="w-[300px]">
            <h2 className="text-[20px] leading-7 font-bold">Reading lumea-skin.com</h2>
            <p className="mt-1 text-[13px] text-[#6F6C6C]">About 30 seconds. You can leave — we'll notify you when it's ready.</p>
            <div className="mt-6 space-y-3.5">
              {[
                ["Logo and colors", "done"],
                ["Fonts", "done"],
                ["Products · 3 found", "done"],
                ["Audience and tone of voice", "doing"],
                ["Countries and languages", "todo"],
              ].map(([t, s]) => (
                <div key={t} className="flex items-center gap-2.5 text-[13px]">
                  {s === "done" ? (
                    <span className="flex size-[18px] items-center justify-center rounded-full bg-[#E9F7EE] text-[#0B7A2B]">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  ) : s === "doing" ? (
                    <Loader2 size={18} className="animate-spin text-[#FF5E1A]" />
                  ) : (
                    <span className="size-[18px] rounded-full border border-[#E8E8E8]" />
                  )}
                  <span className={s === "todo" ? "text-[#9E9E9E]" : "text-[#250B03]"}>{t}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-3">
            <Card className="p-4">
              <Label>Logo</Label>
              <LogoTile checker w="100%" h={72}>
                <LumeaMark size={18} />
              </LogoTile>
            </Card>
            <Card className="p-4">
              <Label>Colors</Label>
              <div className="flex gap-1.5">
                {LUMEA_COLORS.map((c) => (
                  <span key={c.hex} className="h-[72px] flex-1 rounded-md" style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0/.08)" }} />
                ))}
              </div>
            </Card>
            <Card className="col-span-2 p-4">
              <Label>Products</Label>
              <div className="flex gap-2">
                {[IMG.serum1, IMG.serum2, IMG.amber].map((s) => (
                  <Media key={s} src={s} ratio="1/1" className="w-[72px]" />
                ))}
              </div>
            </Card>
            <Card className="col-span-2 p-4">
              <Label>Audience</Label>
              <div className="space-y-2">
                <div className="h-3 w-3/4 animate-pulse rounded bg-[#F0F0F0]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#F0F0F0]" />
              </div>
            </Card>
          </div>
        </div>
      </WebShell>
    );

  // review / review-nologo / saved
  const noLogo = state === "review-nologo";
  return (
    <WebShell step="Review" onBack={onBack}>
      <div className="mx-auto w-[960px] px-2 pt-6 pb-24">
        <div className="flex items-end gap-3">
          <div>
            <h2 className="text-[20px] leading-7 font-bold">Review your Brand Kit</h2>
            <p className="mt-0.5 text-[13px] text-[#6F6C6C]">Found {noLogo ? 11 : 12} items on lumea-skin.com. Check them, then save — you can change anything later.</p>
          </div>
          <div className="ml-auto flex h-9 items-center gap-2 rounded-md border border-[#E8E8E8] bg-white px-3 text-[13px]">
            <span className="text-[#6F6C6C]">Kit name</span>
            <span className="font-semibold">LUMEA Skincare</span>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <ReviewCard title="Logo" warn={noLogo}>
            {noLogo ? (
              <div className="flex h-[72px] flex-col items-center justify-center rounded-lg bg-[#FFF8E1] text-center">
                <span className="text-[12px] font-medium text-[#7A5B00]">No logo found</span>
                <span className="mt-1 text-[12px] font-semibold text-[#250B03] underline">Upload logo</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <LogoTile checker w="100%" h={72}>
                  <LumeaMark size={18} />
                </LogoTile>
                <LogoTile bg="#2B1E1A" w={72} h={72}>
                  <span className="text-[24px] text-[#FBF4EC]" style={{ fontFamily: "Didot, Georgia, serif" }}>L</span>
                </LogoTile>
              </div>
            )}
          </ReviewCard>
          <ReviewCard title="Colors">
            <div className="flex gap-1.5">
              {LUMEA_COLORS.map((c) => (
                <div key={c.hex} className="flex-1">
                  <span className="block h-12 rounded-md" style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0/.08)" }} />
                  <span className="mt-1 block text-[10px] text-[#6F6C6C]">{c.role}</span>
                </div>
              ))}
            </div>
          </ReviewCard>
          <ReviewCard title="Fonts">
            <div className="text-[24px] leading-8" style={{ fontFamily: "'Cormorant Garamond', Didot, Georgia, serif" }}>
              Glow that lasts
            </div>
            <div className="mt-1 text-[12px] text-[#6F6C6C]">Cormorant Garamond · Inter</div>
          </ReviewCard>
          <ReviewCard title="Brand overview" className="col-span-2">
            <p className="text-[13px] leading-5">LUMEA makes gentle, science-backed skincare for sensitive skin. Fragrance-free, dermatologist-tested, recyclable glass packaging.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["Calm", "Expert", "Warm"].map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          </ReviewCard>
          <ReviewCard title="Products · 3">
            <div className="flex gap-2">
              {[IMG.serum1, IMG.serum2, IMG.amber].map((s) => (
                <Media key={s} src={s} ratio="1/1" className="flex-1" />
              ))}
            </div>
          </ReviewCard>
          <ReviewCard title="Target audience" className="col-span-2">
            <div className="flex flex-wrap gap-1.5">
              {["Women 22–35", "Sensitive or acne-prone skin", "Clean-beauty shoppers"].map((a) => (
                <Chip key={a}>{a}</Chip>
              ))}
            </div>
          </ReviewCard>
          <ReviewCard title="Countries · Languages">
            <div className="flex flex-wrap gap-1.5">
              <Chip>United States</Chip>
              <Chip>United Kingdom</Chip>
              <Chip>English</Chip>
            </div>
          </ReviewCard>
        </div>
        <div className="mt-3 rounded-lg bg-white px-4 py-3 text-[12px] text-[#6F6C6C] ring-1 ring-[#E8E8E8]">Not found on the site: voice and video style. Add them later in Voice and Video style, or from a reference video.</div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-[#E8E8E8] bg-white px-6 py-3">
        <Btn kind="ghost" icon={<ArrowLeft size={14} />} onClick={() => setState("input")}>
          Back
        </Btn>
        <div className="ml-auto flex gap-2">
          <Btn kind="secondary" onClick={() => (onBack ? onBack() : setState("input"))}>Discard</Btn>
          <Btn kind="primary" onClick={() => (onSaved ? onSaved() : setState("saved"))}>
            Save Brand Kit
          </Btn>
        </div>
      </div>
      {state === "saved" ? <Toast tone="success">Brand Kit saved · LUMEA Skincare v1</Toast> : null}
    </WebShell>
  );
}

export const website: ScreenModule = {
  default: WebsiteScreen,
  spec: {
    states: [
      { id: "input", label: "输入网址" },
      { id: "reading", label: "读取中(逐项出结果)" },
      { id: "review", label: "Review:确认后保存" },
      { id: "review-nologo", label: "Review:没找到 Logo" },
      { id: "failed", label: "读取失败" },
      { id: "saved", label: "保存成功" },
    ],
    feature: [
      "复用 onboarding 原型的 Brand DNA 提取(Analyzing your website → Brand DNA 结果卡 → Edit your Brand DNA),搬到 Brand Kits 里作为「From website」入口(#97 Import from website)。onboarding 里提取的结果也存成第一套 Kit。",
      "读取：免费，约 30 秒；左边逐项打勾(Logo 和颜色 → 字体 → 产品 → 受众和语气 → 国家语言),右边结果卡随出随填，用户能看到进度；可以离开页面，完成后站内通知。",
      "Review:所有结果平铺成卡片，每张卡右上角可编辑(编辑弹窗沿用 onboarding 的 Edit your Brand DNA:Logo 最多 3 个、颜色 hex、字体从 Google Fonts 选或上传、知识文本、国家语言品类受众)。Kit 名默认取网站品牌名。",
      "底部写清楚没找到的项(比如声音和视频风格),引导之后补；点 Save Brand Kit 存为 v1。",
      "产品：网站上识别到的商品图存进「产品与人物」,默认不锁定，用户确认后再锁定。",
    ],
    edge: [
      "读取失败(网站拦截爬虫、需要登录、打不开):红框提示原因，不扣积分；给两个替代：Start blank、上传 Logo 再选颜色。",
      "部分成功：没找到的卡片标黄「No logo found」+ 上传入口，不阻止保存。",
      "网址格式错误(没有域名):输入框下方提示「Enter a website like yourbrand.com」,按钮置灰。",
      "同一网址已经建过 Kit:提示「You already have LUMEA Skincare from this site」,可打开已有的或继续新建。",
      "网站是别人的品牌(代理商给客户建):不影响，Kit 关联到客户即可。",
    ],
    refs: [
      { name: "onboarding 原型(我们自己的)", how: "Analyzing your website / Understanding brand DNA 文案轮播 → 卡片逐个淡入：Logo / Color / Typography / Brand Knowledge / Assets / Countries / Languages / Categories / Target Audience → Edit 弹窗。直接复用结构。" },
      { name: "Higgsfield", how: "「Enter your website · We'll analyze your business and generate your Brand kit」→ Create my brand,生成后检查再继续。", shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-from-website.jpg" },
      { name: "Google Pomelli Business DNA", how: "从网址抽 Logo、颜色、字体、语气、视觉风格；Logo 没识别到时让用户上传 → 对应我们的「No logo found」状态。" },
      { name: "Pictory", how: "失败时提示「Couldn't create Brand Kit」+ 手动创建链接；要求网址公开、不需登录。" },
    ],
  },
};

/* ---------- 从参考视频读风格 ---------- */

/** 「From a video」弹窗：upload → reading → result(完整原型和评审单屏共用) */
export function VideoKitModal({ state, setState, onClose, onSaveNew, onAdd }: ScreenProps & { onClose?: () => void; onSaveNew?: () => void; onAdd?: () => void }) {
  return (
    <Modal
      title={state === "result" ? "Style read from your video" : "New kit from a video"}
      subtitle={state === "result" ? "Save it as a new kit, or add it to an existing one." : "Takes about a minute · Nothing is posted anywhere."}
      width={640}
      onClose={onClose}
      footer={
        state === "upload" ? (
          <>
            <Btn kind="secondary" onClick={onClose}>Cancel</Btn>
            <Btn kind="primary" onClick={() => setState("reading")}>
              Read style · <Credits n={6} className="text-white" />
            </Btn>
          </>
        ) : state === "result" ? (
          <>
            <Btn kind="secondary" onClick={onSaveNew}>Save as new kit</Btn>
            <Btn kind="dark" onClick={onAdd}>Add to LUMEA Skincare</Btn>
          </>
        ) : null
      }
    >
      <div className="flex gap-5">
        <div className="relative w-[150px] shrink-0">
          <Media src={IMG.ugc1} video ratio="9/16" />
          {state === "reading" ? (
            <div className="absolute inset-0 overflow-hidden rounded-lg">
              <div className="absolute inset-x-0 h-0.5 animate-pulse bg-[#FF5E1A] shadow-[0_0_0_1px_rgb(255_94_26/0.3)]" style={{ top: "40%" }} />
            </div>
          ) : null}
          <div className="mt-1.5 truncate text-[11px] text-[#6F6C6C]">glow-serum-ugc.mp4 · 0:18</div>
        </div>
        <div className="min-w-0 flex-1">
          {state === "upload" ? (
            <>
              <div className="flex h-10 items-center gap-2 rounded-md border border-[#E8E8E8] px-3 text-[13px] text-[#9E9E9E]">
                <Link2 size={14} />
                Or paste a TikTok, Instagram or YouTube link
              </div>
              <div className="mt-4">
                <Label>We'll read</Label>
                <div className="flex flex-wrap gap-1.5">
                  {["Pace", "Captions", "Key words", "Motion", "Music", "Colors"].map((p) => (
                    <Chip key={p}>{p}</Chip>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-[12px] leading-[18px] text-[#6F6C6C]">We copy how the video moves, not its content. Logos, faces and footage in the video aren't saved.</p>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {[
                ["Pace", "1.8s average shot"],
                ["Captions", "Bold white, word by word"],
                ["Key words", "Pink highlight"],
                ["Motion", "Handheld, quick push-ins"],
                ["Music", "Upbeat pop · 118 BPM"],
                ["Intro / outro", "Hook in 1s · logo end card"],
              ].map(([k, v], i) => {
                const pending = state === "reading" && i > 2;
                return (
                  <div key={k} className="rounded-lg bg-[#FAFAFA] px-3 py-2.5">
                    <div className="text-[11px] font-semibold text-[#9E9E9E]">{k}</div>
                    {pending ? <div className="mt-1.5 h-3 w-3/4 animate-pulse rounded bg-[#EDEDED]" /> : <div className="mt-0.5 text-[13px] font-medium">{v}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function VideoScreen({ state, setState }: ScreenProps) {
  return (
    <BrandPage>
      <KitList selected="lumea" />
      <KitDetail kit={KIT_BY_ID.get("lumea")!} tab="style" setTab={() => undefined} />
      <VideoKitModal state={state} setState={setState} />
    </BrandPage>
  );
}

export const video: ScreenModule = {
  default: VideoScreen,
  spec: {
    states: [
      { id: "upload", label: "上传 / 贴链接" },
      { id: "reading", label: "读取中" },
      { id: "result", label: "结果：新建或加到已有 Kit" },
    ],
    feature: [
      "从一条喜欢的广告读「视频怎么动」:节奏(平均镜头时长)、字幕样式、关键词高亮、运镜、音乐、片头片尾。来自 Ryan 稿「New kit from a video」,6 积分，约 1 分钟。",
      "支持上传文件或贴 TikTok / Instagram / YouTube 链接。只读风格，不保存视频里的 Logo、人脸、画面(弹窗里写明)。",
      "结果可「Save as new kit」或「Add to <当前 Kit>」—— 后者只填进视频风格分区，并把视频存为参考视频。",
      "入口有三处：新建 Kit 的第二个选项；Kit 详情「Video style」分区的「Read style from a video」;Agent 里用户上传参考视频说「照这个风格」时，Agent 询问是否存进 Kit。",
    ],
    edge: [
      "视频超过 3 分钟或 500MB:提示裁短或换链接，不扣积分。",
      "链接是私密 / 需要登录：提示「We can't open this link. Upload the file instead.」,不扣积分。",
      "读取失败(无法识别)自动退回积分并提示。",
      "Kit 已锁定且当前用户不是 Admin:「Add to LUMEA Skincare」置灰，只能新建。",
    ],
    refs: [
      { name: "Ryan 稿 v23", how: "kitread 弹窗「New kit from a video · Takes about a minute · 6 cr · nothing is posted anywhere」;Kit 的视频风格字段 Rhythm / Captions / Key words / Chapters / Motion / Music / Voice。" },
      { name: "HeyGen Brand System · Motion", how: "Motion 标签页存 Video Agent 保存的动效风格 → 对应我们的视频风格分区。" },
      { name: "即梦 创意视频复制", how: "首页技能「创意视频复制」:上传参考视频复刻节奏和结构 → 我们把读出来的风格沉淀进 Kit,下次不用再传。" },
    ],
  },
};
