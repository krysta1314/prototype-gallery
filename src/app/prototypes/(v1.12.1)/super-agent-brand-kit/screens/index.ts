/* Brand Kit 原型的菜单(按用户旅程分三个模块)和每一屏的注册表 */
import type { ScreenModule } from "../../../(v1.12.2)/feedback-fixes/types";
import { detail, list, lock, setup } from "./brands-review";
import { video } from "./create";
import { pick, using, ask, refuse } from "./agent";
import { spaces } from "./space";

export const MODULES = [
  { key: "manage", label: "管理 Brand Kit", color: "#2f6fed" },
  { key: "create", label: "新建 Brand Kit", color: "#16a34a" },
  { key: "agent", label: "在 Super Agent 里使用", color: "#8b5cf6" },
] as const;

export type Item = { id: string; title: string; module: (typeof MODULES)[number]["key"]; notion: string; screen: ScreenModule };

export const ITEMS: Item[] = [
  { id: "list", title: "Kit 列表与空状态", module: "manage", notion: "12-14 照 Higgsfield 改版", screen: list },
  { id: "kit", title: "一页品牌名片：原地编辑 + 「⋯」菜单", module: "manage", notion: "#54 #11 #97 #111", screen: detail },
  { id: "lock", title: "锁定给客户与权限(Enterprise)", module: "manage", notion: "#62 · Ryan v23", screen: lock },
  { id: "spaces", title: "个人 / 团队空间与权限", module: "manage", notion: "Ryan v23 · 12-14 定", screen: spaces },
  { id: "web", title: "整页新建：网址 → 读取 → 在名片上审阅 / 手动", module: "create", notion: "#97 · onboarding", screen: setup },
  { id: "video", title: "从参考视频读风格(6 积分)", module: "create", notion: "Ryan v23", screen: video },
  { id: "pick", title: "输入框选 Brand Kit", module: "agent", notion: "#54 #101", screen: pick },
  { id: "using", title: "对话里显示正在用的 Kit", module: "agent", notion: "#54", screen: using },
  { id: "ask", title: "没有 Logo 时先追问", module: "agent", notion: "#20", screen: ask },
  { id: "refuse", title: "锁定时拒绝改品牌 / 冲突先问", module: "agent", notion: "#62", screen: refuse },
];

export const ITEM_BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
