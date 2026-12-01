import localFont from "next/font/local";

// Space Grotesk(Google Fonts latin 子集，已下载到仓库，构建时不再联网取字体)
// 2026-11-30 教程中心首页照 higgsfield.ai/academy:标题用它的同款字体，全大写
export const Space_Grotesk = localFont({
  src: [{ path: "./space-grotesk-300-700.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-grotesk",
  display: "swap",
});
