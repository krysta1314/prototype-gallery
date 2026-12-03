/**
 * v1.12.1 反馈修复 · 52 条需求的菜单数据。
 * 一条需求 = Notion「Web端需求列表」里的一页(#01–#52),这里的 id 就是编号。
 * 菜单按产品模块分组(一级 = 模块，带模块色;叶子 = 需求)。
 * 每条需求的界面在 screens/sNN.tsx,说明文案(功能说明 / 异常情况)和演示状态也写在那个文件的 spec 里。
 */

export type ModuleKey = "agent" | "canvas" | "node" | "quality" | "audio" | "workspace";

export const MODULES: { key: ModuleKey; label: string; color: string }[] = [
  { key: "agent", label: "Marketing Agent", color: "#2f6fed" },
  { key: "canvas", label: "Canvas 基础操作", color: "#8b5cf6" },
  { key: "node", label: "Canvas 节点与模板", color: "#16a34a" },
  { key: "quality", label: "生成质量与模型", color: "#db2777" },
  { key: "audio", label: "声音与配音", color: "#0891b2" },
  { key: "workspace", label: "工作区 · MCP · 其他", color: "#64748b" },
];

export type Item = { id: string; title: string; module: ModuleKey };

export const ITEMS: Item[] = [
  { id: "01", title: "追加截图不再顶掉参考图", module: "agent" },
  { id: "02", title: "失败原因说清楚", module: "agent" },
  { id: "03", title: "Agent 分步生成", module: "agent" },
  { id: "04", title: "Manual 模式参数不被覆盖", module: "agent" },
  { id: "05", title: "Web Search 说明扣积分", module: "agent" },
  { id: "18", title: "配音方案预估积分", module: "agent" },
  { id: "19", title: "Confirm 一次就执行", module: "agent" },
  { id: "20", title: "没有品牌资料先问，不编造", module: "agent" },
  { id: "21", title: "Regenerate 入口统一", module: "agent" },
  { id: "22", title: "会话管理", module: "agent" },
  { id: "48", title: "显示耗时和累计积分", module: "agent" },

  { id: "12", title: "时间轴 / 合并成片", module: "canvas" },
  { id: "24", title: "画布基础可用性", module: "canvas" },
  { id: "25", title: "时长选项不溢出", module: "canvas" },
  { id: "26", title: "新节点不重叠", module: "canvas" },
  { id: "28", title: "撤销 / 版本历史", module: "canvas" },
  { id: "29", title: "模板空节点", module: "canvas" },
  { id: "49", title: "删除改到右键菜单", module: "canvas" },
  { id: "50", title: "节点改名可靠保存", module: "canvas" },
  { id: "51", title: "Prompt 面板不遮「+」", module: "canvas" },
  { id: "52", title: "连线加粗、好点选", module: "canvas" },

  { id: "06", title: "节点内 AI 优化 prompt", module: "node" },
  { id: "07", title: "模板 Try 流程", module: "node" },
  { id: "08", title: "Image Generator 可替换图片", module: "node" },
  { id: "09", title: "参数默认值", module: "node" },
  { id: "23", title: "Agent 转 Canvas / 存成 Skill", module: "node" },
  { id: "34", title: "运镜 / 表情预设", module: "node" },

  { id: "10", title: "中文字 / Logo 不乱码", module: "quality" },
  { id: "11", title: "跨镜头一致性", module: "quality" },
  { id: "30", title: "首帧和参考图分清角色", module: "quality" },
  { id: "31", title: "9:16 尺寸与清晰度", module: "quality" },
  { id: "32", title: "视频局部修改", module: "quality" },
  { id: "33", title: "模型选择指引", module: "quality" },
  { id: "35", title: "真人肖像防护", module: "quality" },

  { id: "13", title: "克隆声音可见可用", module: "audio" },
  { id: "14", title: "配音读音校正", module: "audio" },
  { id: "15", title: "粤语声线与试听", module: "audio" },
  { id: "36", title: "浏览器录音克隆", module: "audio" },
  { id: "37", title: "声音语言筛选与搜索", module: "audio" },
  { id: "38", title: "配音响度统一", module: "audio" },
  { id: "39", title: "配音不漏最后一句", module: "audio" },
  { id: "40", title: "免版权配乐库", module: "audio" },

  { id: "16", title: "加载提速与进度", module: "workspace" },
  { id: "17", title: "MCP 选择工作区", module: "workspace" },
  { id: "27", title: "Assets 多选", module: "workspace" },
  { id: "41", title: "Project 项目工作区", module: "workspace" },
  { id: "42", title: "Memory 记忆", module: "workspace" },
  { id: "43", title: "素材库文件夹", module: "workspace" },
  { id: "44", title: "MCP 与 Canvas 打通", module: "workspace" },
  { id: "45", title: "MCP 掉线重连", module: "workspace" },
  { id: "46", title: "Avatar 独立模块", module: "workspace" },
  { id: "47", title: "3D Studio 简化", module: "workspace" },
];

export const ITEM_BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const MODULE_BY_KEY = new Map(MODULES.map((m) => [m.key, m]));
