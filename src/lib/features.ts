/**
 * 画廊首页按「功能」分组(2026-12-08 Monica 要求)。和 version 一样是纯数据：只决定首页卡片归在哪一组，
 * 和文件夹、路由都无关。新加原型时在这里补一行;没写的落进「其他」。
 */
export const FEATURE_OF: Record<string, string> = {
  // 官网 / 落地页
  "site-landing": "官网 / 落地页",
  "landing-pages-list": "官网 / 落地页",
  "landing-pages-list-v114": "官网 / 落地页",
  "site-footer-v114": "官网 / 落地页",
  "site-nav": "官网 / 落地页",
  tutorials: "官网 / 落地页",
  homepage: "官网 / 落地页",
  "homepage-tvc": "官网 / 落地页",
  about: "官网 / 落地页",
  "seedance-2-5": "官网 / 落地页",
  "seedance-2-5-waitlist": "官网 / 落地页",
  blog: "官网 / 落地页",
  "affiliate-bold": "官网 / 落地页",
  "2026-06-09-affiliate": "官网 / 落地页",

  // MCP
  mcp: "MCP",
  "mcp-skill-showcase": "MCP",
  "mcp-skill-library": "MCP",

  // 视频 / 图片 / 音频生成
  "model-map": "生成与模型",
  "video-gen-modes": "生成与模型",
  "ai-tools": "生成与模型",
  "audio-generation": "生成与模型",
  "consecutive-video": "生成与模型",

  // Hybrid Reel 与剪辑
  "hybrid-reel-agent": "Hybrid Reel / 剪辑",
  "hybrid-reel-agent-review": "Hybrid Reel / 剪辑",
  "hybrid-reel": "Hybrid Reel / 剪辑",
  "subtitle-styles": "Hybrid Reel / 剪辑",
  "text-styles": "Hybrid Reel / 剪辑",
  "edit-text": "Hybrid Reel / 剪辑",

  // Marketing Agent
  "marketing-agent-v14": "Marketing Agent",
  "marketing-agent-missions": "Marketing Agent",
  "agent-llm-picker": "Marketing Agent",
  "buzz-loader": "Marketing Agent",

  // Canvas
  "workflow-canvas": "Canvas",
  "canvas-templates": "Canvas",
  "canvas-billing": "Canvas",
  "plan-edit-in-canvas": "Canvas",

  // 工作室类功能
  "3d-studio": "Studio 工具",
  "design-studio": "Studio 工具",
  "ad-studio": "Studio 工具",

  // 付费 / 订阅 / 升级
  pricing: "付费 / 订阅",
  "pricing-plan": "付费 / 订阅",
  "credits-topup": "付费 / 订阅",
  "tier-badges": "付费 / 订阅",
  "upgrade-model-guidance": "付费 / 订阅",
  "generation-queue-upsell": "付费 / 订阅",
  "promo-campaigns": "付费 / 订阅",
  "credit-request": "付费 / 订阅",

  // 团队 / 企业 / 后台
  "team-workspace": "团队 / 企业 / 后台",
  "team-review": "团队 / 企业 / 后台",
  "admin-portal": "团队 / 企业 / 后台",
  "org-members": "团队 / 企业 / 后台",
  "admin-cost-console": "团队 / 企业 / 后台",

  // 素材与资产
  "asset-library": "素材与资产",
  "brand-kits": "素材与资产",
  "material-library": "素材与资产",

  // 新手引导
  onboarding: "新手引导",
  "starter-guide": "新手引导",

  // 反馈修复
  "feedback-fixes": "反馈修复",

  // 邮件
  "launch-emails": "邮件",
  "email-templates": "邮件",

  // 文档
  "product-handbook": "文档",

  // APP
  "buzzvideo-app-sticker": "APP 贴纸风(在做)",
  "buzzvideo-app-sticker-kit": "APP 贴纸风(在做)",
  "buzzvideo-app-sticker-review": "APP 贴纸风(在做)",
  "buzzvideo-app-v2": "APP 第二版",
  "buzzvideo-app-v2-kit": "APP 第二版",
  "buzzvideo-app-v2-social": "APP 第二版",
  "buzzvideo-app-v2-videos": "APP 第二版",
  "buzzvideo-app-v2-review": "APP 第二版",
  "buzzvideo-app": "APP 第一版",
  "buzzvideo-app-review": "APP 第一版",
};

export const featureOf = (slug: string): string => FEATURE_OF[slug] ?? "其他";
