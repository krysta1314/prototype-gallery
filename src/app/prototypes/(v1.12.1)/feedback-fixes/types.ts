import type { ComponentType } from "react";

/**
 * 每条需求一个界面文件 screens/sNN.tsx,固定导出两样东西:
 *   export const spec: ScreenSpec      —— 演示状态 + 说明文案
 *   export default function Screen(p: ScreenProps) —— 1280×800 的产品画面(真实 UI,可交互)
 */
export type ScreenSpec = {
  /** 演示状态(评审外壳下方左侧的切换按钮);第一项为默认。没有多状态就给一项 */
  states: { id: string; label: string }[];
  /** 功能说明:像 PM 写交互说明——进入时显示什么、点击 xxx → 怎样、什么情况下不一样。中文 */
  feature: string[];
  /** 异常情况(出错、边界、权限、空状态等)。中文 */
  edge: string[];
  /**
   * 竞品依据(必填，至少一条):这个方案参照的是哪家竞品的哪个做法。
   * name 竞品名(即梦 / Higgsfield / Krea / Runway / ElevenLabs …),how 它具体怎么做(中文一两句),
   * url 能看到这个做法的页面(产品页或官方帮助文档),shot 竞品截图文件名(放 public/prototypes/feedback-fixes/refs/,有了再填)
   */
  refs: { name: string; how: string; url?: string; shot?: string }[];
};

export type ScreenProps = {
  /** 当前演示状态 id(来自 spec.states) */
  state: string;
  /** 画面里点了会切状态时调用(比如点 Delete 后切到「已删除 + 撤销」) */
  setState: (id: string) => void;
};

/** Board(可选):像 Figma 一样把各种身份 / 限制 / 状态的界面变体平铺画出来，放在产品画面下方 */
export type ScreenModule = { spec: ScreenSpec; default: ComponentType<ScreenProps>; Board?: ComponentType };
