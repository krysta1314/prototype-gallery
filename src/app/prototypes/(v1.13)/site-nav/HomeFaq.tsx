"use client";

/* 首页「What is BuzzVideo AI?」+ FAQ(2026-12-15,Monica:首页在模型列表和页脚之间加 FAQ,先出原型)。
   目的(GEO):首页原来没有可见的产品定义和问答，AI 搜索很难引用。
   版式跟着上面的 Models 卡片走(同一种白卡、标题字体、橙色文字链):左边定义，右边问答。
   SEO / GEO:用原生 <details>,收起时答案仍在 HTML 里;同一份文案生成 FAQPage 结构化数据。
   定位说法和 SiteFooter 的 ENTITY_DEFINITION 一致(AI ad production studio by PressLogic),改一处要同步另一处。 */

import { useEffect } from "react";
import localFont from "next/font/local";
import { ChevronDown } from "lucide-react";
import { NavA, type OnLink } from "./SiteNavHeader";
import type { LinkStatus } from "./nav-data";

const bricolage = localFont({ src: "../../../fonts/BricolageGrotesque-ExtraBold.ttf", weight: "800", display: "swap" });

const ABOUT = {
  q: "What is BuzzVideo AI?",
  a: "BuzzVideo AI is an AI ad production studio by PressLogic, built for marketers and ecommerce brands. Give it a product link, a photo or a short brief, and it makes video ads, image ads, UGC-style ads and ad copy for TikTok, Instagram, YouTube and more. You choose from leading models such as Seedance, Kling and Nano Banana, and see the credit cost before you generate.",
};

type Faq = { q: string; a: string; link?: { label: string; href: string; status: LinkStatus } };
const FAQS: Faq[] = [
  { q: "Who is BuzzVideo AI for?", a: "Ecommerce sellers, in-house marketers, freelancers and agencies that need new ad creative often." },
  {
    q: "Can BuzzVideo turn a product link into a video ad?",
    a: "Yes. Paste a product page into Super Agent. It drafts the angles and scripts, then makes the video with the model you choose. Video needs the Starter plan or above.",
    link: { label: "See URL to Video", href: "/url-to-video", status: "new" },
  },
  {
    q: "Is BuzzVideo AI free?",
    a: "New accounts get 500 one-time credits for images and Super Agent. Video generation starts on the Starter plan.",
    link: { label: "Compare plans", href: "/pricing", status: "live" },
  },
  {
    q: "Can I use BuzzVideo in ChatGPT, Claude or Grok Bot?",
    a: "Yes. Connect BuzzVideo MCP once and make ads from the chat. It works on every plan, and video needs a paid plan.",
    link: { label: "Set up BuzzVideo MCP", href: "/mcp", status: "live" },
  },
];

const LINK = "inline-flex items-center gap-1.5 rounded-sm text-[14px] font-bold text-[#C93A0E] transition hover:gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]/50 focus-visible:ring-offset-2";

export function HomeFaq({ onLink }: { onLink: OnLink }) {
  /* 带 #faq 打开时直接停在这一块。首页上方的图片 / 视频加载会把位置往下推，所以在加载完后再对一次 */
  useEffect(() => {
    if (window.location.hash !== "#faq") return;
    const go = () => document.getElementById("faq")?.scrollIntoView({ block: "start" });
    const ids = [100, 900, 2000].map((t) => window.setTimeout(go, t));
    const stop = () => ids.forEach((id) => window.clearTimeout(id));
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);

  return (
    <section id="faq" aria-labelledby="home-about" className="scroll-mt-20 px-3 text-[#151722] py-4 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto grid max-w-[1600px] gap-x-16 gap-y-10 rounded-[24px] border border-[#ececf1] bg-white p-5 shadow-[0_4px_16px_rgba(26,26,46,0.04)] sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:p-12 xl:gap-x-24">
        <div>
          <h2 id="home-about" className={`${bricolage.className} text-balance text-[clamp(28px,3vw,44px)] leading-[1.08] tracking-[-0.035em] text-[#151722]`}>{ABOUT.q}</h2>
          <p className="mt-5 max-w-[60ch] text-pretty text-[16px] leading-[1.7] text-[#4b4c5a] sm:text-[17px]">{ABOUT.a}</p>
        </div>
        <div>
          <h2 className="sr-only">Frequently asked questions</h2>
          <div className="divide-y divide-[#ececf1] border-y border-[#ececf1]">
            {FAQS.map((f, i) => (
              <details key={f.q} open={i === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-5 transition-colors hover:text-[#C93A0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]/50 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[16px] font-bold leading-snug sm:text-[17px]">{f.q}</h3>
                  <ChevronDown aria-hidden className="size-5 shrink-0 text-[#6a6b7b] transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <div className="-mt-1 pb-6 pr-6 sm:pr-11">
                  <p className="max-w-[65ch] text-pretty text-[15px] leading-[1.7] text-[#4b4c5a] sm:text-[16px]">{f.a}</p>
                  {f.link && (
                    <NavA link={f.link} onLink={onLink} className={`${LINK} mt-3`}>
                      {f.link.label} <span aria-hidden>→</span>
                    </NavA>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [ABOUT, ...FAQS].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}
