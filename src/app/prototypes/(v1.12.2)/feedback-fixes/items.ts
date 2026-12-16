/**
 * v1.12.2 反馈修复 · 53 条需求的菜单数据(#122 从 #33 拆出)。
 * 一条需求 = Notion「Web端需求列表」里的一页,id 就是编号,title 与 Notion 需求名称一致(去掉「#NN 【类型】」前缀),Notion 改名时这里同步改。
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
  { id: "03", title: "Marketing Agent：分步骤生成，不要把配音、字幕、音效一次塞进一条视频", module: "agent" },
  { id: "21", title: "Regenerate：已有按钮但找不到（悬停无文字图标），重出前要显示积分、可先改 prompt", module: "agent" },
  { id: "22", title: "Marketing Agent 会话管理：标题重复 / New Session、不能按客户分组、看不出当前工作区", module: "agent" },
  { id: "48", title: "生成过程显示已用时间和累计积分，整段重出前先提醒", module: "agent" },

  { id: "12", title: "Canvas 时间轴：合并片段、叠加配音、转场、字幕、配乐一处完成（现有合并节点不能加配音、时长对不齐）", module: "canvas" },
  { id: "24", title: "Canvas 基础可用性：项目默认 Untitled、节点标题是 18 位 ID、工具栏只有图标、看不到本项目积分、两个加节点菜单不一致", module: "canvas" },
  { id: "25", title: "Canvas 模型设置：时长 29 个选项只露出 7 个，比例和模型类型也要横向滚动", module: "canvas" },
  { id: "26", title: "Canvas：新建节点都叠在同一个位置，要逐个拖开", module: "canvas" },
  { id: "28", title: "撤销和版本历史：改完不满意可以回到上一版，不用再花积分", module: "canvas" },
  { id: "49", title: "Canvas：删除等操作改到右键菜单", module: "canvas" },
  { id: "51", title: "Canvas：Prompt 面板太大，遮住节点输出的「+」连接点", module: "canvas" },
  { id: "52", title: "Canvas 连线：太细难点中，选中后没有断开入口", module: "canvas" },

  { id: "06", title: "Canvas：每个生成节点内置 AI 帮写 / 优化 prompt", module: "node" },
  { id: "07", title: "模板使用流程：Try 后直接给整段 prompt 和模板原图，用户换不掉模板元素", module: "node" },
  { id: "08", title: "Canvas 模板：Image Generator 节点不能上传图片替换", module: "node" },
  { id: "23", title: "Marketing Agent 产出一键转 Canvas、对话存成 Skill（「/」调用）", module: "node" },
  { id: "34", title: "视频生成：运镜和表情预设（不用自己写英文 prompt）", module: "node" },

  { id: "10", title: "生成：视频和图片里的中文字、Logo 变形乱码，需要文字和 Logo 保真方案", module: "quality" },
  { id: "11", title: "跨镜头一致性：人物 / 宠物 / 产品锁定为可复用元素，同一项目共享声音和色调", module: "quality" },
  { id: "30", title: "视频生成：参考图要能标明「首帧」还是「产品参考」（Kling 片尾变回白底产品图）", module: "quality" },
  { id: "32", title: "视频局部修改：框选不满意的位置加修改指令，不用整段重出", module: "quality" },
  { id: "33", title: "新手引导视频：画布顶栏加 Tutorial 入口，2 分钟分步教程", module: "quality" },
  { id: "122", title: "模型选择指引：标明每个模型适合什么，显示每秒积分", module: "quality" },
  { id: "35", title: "真人肖像防护：prompt 写名人名字 + 上传人像，Wan 3.0 Prime 照常出片（后台已核实）", module: "quality" },

  { id: "14", title: "配音：逐字读音修正、单句重新生成、语速 / 重音 / 停顿控制", module: "audio" },
  { id: "15", title: "粤语配音：声调不准读错字、声线偏老派、需要接入专门的音频模型（MiniMax / ElevenLabs）", module: "audio" },
  { id: "36", title: "克隆声音支持在浏览器里直接录音", module: "audio" },
  { id: "37", title: "声音选择：搜索「粵」找不到粤语声线，需要语言筛选", module: "audio" },
  { id: "40", title: "内置免版权配乐库", module: "audio" },

  { id: "17", title: "MCP：授权时连到 0 积分的个人空间，看不清也切换不了 Workspace", module: "workspace" },
  { id: "27", title: "Canvas：从 Assets 一次只能选一个素材加入画布，需要多选", module: "workspace" },
  { id: "41", title: "Project：可共享的项目工作区（参考资料、对话、项目记忆、权限）", module: "workspace" },
  { id: "42", title: "Memory：Agent 有跨会话的记忆（类似 ChatGPT / Claude）", module: "workspace" },
  { id: "43", title: "素材库文件夹：按客户 / 品牌 / Campaign 分类管理素材", module: "workspace" },
  { id: "44", title: "MCP 与 Canvas 打通：生成的素材能放进指定 Canvas，Agent 能指定创作模式", module: "workspace" },
  { id: "46", title: "Avatar：做成独立模块并有明显入口，创建时支持同一人多张照片和多角度", module: "workspace" },
  { id: "47", title: "3D Studio：对普通用户太复杂、没有新手引导，首页项目和模板在首屏以下没有提示", module: "workspace" },
];

export const ITEM_BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const MODULE_BY_KEY = new Map(MODULES.map((m) => [m.key, m]));
