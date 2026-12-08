/* HappyWan 作品集页的服务端元数据(2026-12-08):页面本体是客户端组件,标题、描述、canonical 和分享卡放这里在服务端输出。
   结构化数据(作品列表 / 问答 / 面包屑)在 page.tsx 里跟着作品清单一起生成。 */
import type { Metadata } from "next";

const URL = "https://buzzvideo.ai/gallery/happywan";
const TITLE = "HappyWan Video Examples: 45s AI Videos with Sound | BuzzVideo";
const DESCRIPTION = "Watch HappyWan AI video examples: short dramas, action takes, anime, fashion films and ads of up to 45 seconds with native audio. Make your own on BuzzVideo.";
const IMAGE = "https://buzzvideo.ai/video-library/posters/model-happywan.jpg";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 },
  openGraph: { type: "website", siteName: "BuzzVideo", url: URL, title: TITLE, description: DESCRIPTION, images: [{ url: IMAGE, width: 1920, height: 1080, alt: "HappyWan AI video examples on BuzzVideo" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
