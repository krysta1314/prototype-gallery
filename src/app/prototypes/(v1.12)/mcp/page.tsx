import type { Metadata } from "next";
import McpLanding from "./McpLanding";
import { FAQ, MCP_URL, SHOWCASE } from "./content";

/* MCP 落地页的服务端入口:只负责 SEO / GEO(标题、描述、canonical、分享卡片、结构化数据),
   界面全在 McpLanding.tsx(client 组件)。文案数据在 content.ts,两边读同一份。
   上线地址按正式站 buzzvideo.ai/mcp 写,原型部署在 Vercel 上也指向正式站,开发照抄即可。 */

const ORIGIN = "https://buzzvideo.ai";
const URL_ = `${ORIGIN}/mcp`;
const TITLE = "BuzzVideo MCP for Claude, ChatGPT & Grok Bot | AI Video & Image Generation in Chat";
const DESCRIPTION =
  "Connect BuzzVideo to Claude, ChatGPT or Grok Bot with one MCP connector. Generate videos, images, UGC ads, avatars and voiceovers with Seedance, Kling and more, without leaving the chat.";
// 1200×630 分享图:首屏同款星球地平线 + 三个客户端图标 + 首屏标题(2026-12-08 Monica 三选一选的 C 版;本地副本 public/prototypes/mcp/og.jpg)
const OG_IMAGE = "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388623542876430336.jpg";
const UPDATED = "2026-12-08";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL_ },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 },
  openGraph: {
    type: "website",
    siteName: "BuzzVideo",
    locale: "en_US",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "BuzzVideo MCP: generate videos, images and voiceover in Claude, ChatGPT and Grok Bot" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const abs = (u: string) => (u.startsWith("http") ? u : `${ORIGIN}${u}`);

/* 结构化数据:一个 @graph,节点之间用 @id 互相引用。
   - Organization / WebSite / WebPage / BreadcrumbList:告诉搜索引擎这页是谁的、在站里的位置
   - SoftwareApplication:BuzzVideo MCP 是什么、能做什么(featureList 取自轮播卡)
   - HowTo:在 Claude 里接入的三步(和「How to connect?」弹窗一致,改弹窗文案时这里一起改)
   - FAQPage:和页面上的 FAQ 同一份数据
   - ItemList + VideoObject:轮播里的示例成片 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${ORIGIN}/#organization`,
      name: "BuzzVideo",
      legalName: "PressLogic Limited",
      url: ORIGIN,
      sameAs: ["https://www.youtube.com/@buzzvideo", "https://www.instagram.com/buzzvideo.global/"],
    },
    { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: ORIGIN, name: "BuzzVideo", publisher: { "@id": `${ORIGIN}/#organization` }, inLanguage: "en" },
    {
      "@type": "WebPage",
      "@id": `${URL_}#webpage`,
      url: URL_,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${URL_}#app` },
      primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE },
      breadcrumb: { "@id": `${URL_}#breadcrumb` },
      dateModified: UPDATED,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${URL_}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN },
        { "@type": "ListItem", position: 2, name: "MCP", item: URL_ },
      ],
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${URL_}#app`,
      name: "BuzzVideo MCP",
      alternateName: ["BuzzVideo MCP server", "BuzzVideo connector for Claude", "BuzzVideo plugin for ChatGPT"],
      description:
        "BuzzVideo MCP is a Model Context Protocol server that lets Claude, ChatGPT, Grok Bot and other MCP-compatible agents generate and edit videos, images and voiceovers with BuzzVideo's models from inside a chat.",
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "AI video generator",
      operatingSystem: "Web, macOS, Windows",
      url: URL_,
      installUrl: MCP_URL,
      publisher: { "@id": `${ORIGIN}/#organization` },
      featureList: SHOWCASE.map((s) => `${s.name}: ${s.d}`),
    },
    {
      "@type": "HowTo",
      "@id": `${URL_}#howto`,
      name: "How to connect BuzzVideo to Claude with MCP",
      description: "Add BuzzVideo as a custom connector in Claude, sign in once, then ask Claude to generate images and videos.",
      totalTime: "PT1M",
      step: [
        { "@type": "HowToStep", position: 1, name: "Copy the BuzzVideo connector URL", text: `Copy the BuzzVideo MCP connector URL: ${MCP_URL}` },
        { "@type": "HowToStep", position: 2, name: "Open Claude Customize", text: "On claude.ai or in Claude desktop, go to Customize, then Connectors, add a custom connector and paste the URL." },
        { "@type": "HowToStep", position: 3, name: "Connect, sign in and start", text: "Sign in to BuzzVideo, then ask Claude to generate an image or video with BuzzVideo." },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${URL_}#faq`,
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@type": "ItemList",
      "@id": `${URL_}#examples`,
      name: "What you can make with BuzzVideo MCP",
      itemListElement: SHOWCASE.filter((s) => s.vid).map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "VideoObject",
          name: `${s.name} with BuzzVideo MCP`,
          description: `${s.d} Made with ${s.models.join(", ")} through BuzzVideo MCP. Prompt: ${s.prompt}`,
          contentUrl: s.vid,
          thumbnailUrl: abs(s.thumb),
          uploadDate: UPDATED,
          inLanguage: "en",
          keywords: ["BuzzVideo MCP", s.name, ...s.models].join(", "),
          publisher: { "@id": `${ORIGIN}/#organization` },
        },
      })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <McpLanding />
    </>
  );
}
