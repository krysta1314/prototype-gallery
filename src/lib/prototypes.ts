/** 画廊分类:产品版本 + 与版本并列的专题分类(邮件、文档类) */
export type Version =
  | "v1.2"
  | "v1.3"
  | "v1.4"
  | "v1.5"
  | "v1.6"
  | "v1.7"
  | "v1.8"
  | "v1.9"
  | "v1.10"
  | "v1.11"
  | "v1.12"
  | "v1.13"
  | "v1.14"
  | "v1.14.1"
  | "v1.14.4"
  | "v1.14.8"
  | "v1.15"
  | "v1.16"
  | "邮件"
  | "文档类"
  | "MCP Skill 库"
  | "素材库"
  | "APP MVP"
  | "归档";
export const VERSIONS: Version[] = [
  "v1.2",
  "v1.3",
  "v1.4",
  "v1.5",
  "v1.6",
  "v1.7",
  "v1.8",
  "v1.9",
  "v1.10",
  "v1.11",
  "v1.12",
  "v1.13",
  "v1.14",
  "v1.14.1",
  "v1.14.4",
  "v1.14.8",
  "v1.15",
  "v1.16",
  "邮件",
  "文档类",
  "MCP Skill 库",
  "素材库",
  "APP MVP",
  "归档",
];

/**
 * 已上线:v1.2–v1.12 这几版已经发布(v1.7–v1.9 于 2026-10-21、v1.11 于 2026-11-24、v1.12 于 2026-12-15 收进来),收进一个二级分组,
 * 一级筛选栏只留在做的版本(v1.13+)、专题与归档,不然横排会越来越长。
 * 注意这里不改各原型的 `version` 字段 —— 版本号本身还要用来定位需求,
 * 只是在画廊上多加一层归拢。
 * 2026-12-16 版本号随 Notion「Web端需求列表」整体顺移(v1.12.1→v1.13、v1.13→v1.14、v1.13.x→v1.14.x)。
 * 路由组文件夹名没有跟着改:(v1.12.1)(v1.12.2)(v1.13)(v1.13.1) 等仍是旧编号,以这里的 `version` 为准。
 */
export const SHIPPED_VERSIONS: Version[] = ["v1.2", "v1.3", "v1.4", "v1.5", "v1.6", "v1.7", "v1.8", "v1.9", "v1.10", "v1.11", "v1.12"];

/** APP 平台自己的版本线(不跟网页版 v1.x 走):MVP → P1 → P2 */
export const APP_VERSIONS: Version[] = ["APP MVP"];

/** 画廊顶部的切换:网页版原型 / 手机 APP 原型 / 文档类 / MCP Skill 库 / 素材库 */
export type Platform = "web" | "app" | "docs" | "skills" | "videos";

/** 这两个分类不进版本筛选栏,而是在顶部切换里单独占一格 */
export const TAB_OF_VERSION: Partial<Record<Version, Platform>> = {
  文档类: "docs",
  "MCP Skill 库": "skills",
  素材库: "videos",
};

/** 一级筛选栏显示的分类:已上线的那几版收起来,由「已上线」这一颗代表;APP 版本只在 APP 平台下出现 */
export const TOP_VERSIONS: Version[] = VERSIONS.filter(
  (v) => !SHIPPED_VERSIONS.includes(v) && !APP_VERSIONS.includes(v) && !TAB_OF_VERSION[v],
);

export type Prototype = {
  slug: string;
  title: string;
  desc: string;
  date: string;
  /** Route to open the prototype */
  href: string;
  /** 所属产品版本 */
  version: Version;
  /** true if it's a migrated static (legacy) demo served from /public/legacy */
  legacy?: boolean;
  /** true if href is an external URL (opens in a new tab) */
  external?: boolean;
  /** 置顶 —— 在任何筛选下都排到最前,给「当前主线索引」那张卡用 */
  pinned?: boolean;
  /** 封面配色。默认橙;violet 用来把索引类卡片从一片橙里拎出来 */
  accent?: "violet";
  /** 评审原型:卡片左上角标「评审」(配 accent: "violet" 用紫色卡) */
  review?: boolean;
  /** 所属平台,不填视为 web —— 现有网页版原型都不用改 */
  platform?: Platform;
  /** 已不生效(被新方案取代但还留着参考):写一句原因,卡片置灰并标「不生效」 */
  inactive?: string;
};

export const PROTOTYPES: Prototype[] = [
  {
    slug: "super-agent-studios",
    title: "Super Agent Studios · 营销 / 动效 / 混合剪辑",
    desc: "四条需求合成一个原型：首页 Studios 和自动分流（#104）、Marketing Studio（#107）、Motion Studio（#108）、Hybrid Reel 剪辑模板（#109）。都是先看方案和价格，批准后才扣积分，任何方案可以打开成 Canvas。",
    date: "2026-12-15",
    href: "/prototypes/super-agent-studios",
    version: "v1.14.1",
    review: true,
  },
  {
    slug: "canvas-composer",
    title: "画布输入框改版",
    desc: "以 UAT 现有输入框为底，照即梦改参数区：去掉 Model Settings 大弹层，模型、模式、比例和清晰度、时长、声音各一个按钮，各开各的小弹层；输入框固定在节点下方，放不下时画布自动上移。视频、图片、音频节点共用一套，模型和参数用 UAT 现有的 51 个。含参考超限、积分不够、换模型自动调整等异常，附 UAT 与即梦对照。整屏可操作版在 /prototypes/canvas-composer/app。",
    date: "2026-12-15",
    href: "/prototypes/canvas-composer",
    version: "v1.14",
    review: true,
  },
  {
    slug: "super-agent-skills",
    title: "Super Agent · Skills 技能广场",
    desc: "照即梦「探索 › 技能」做的技能广场：分类按 Ryan 的销售优先和市场调研排成 7 个(Trending、社媒、电商、广告、短片、平面设计、动漫游戏;一个技能只放一个分类)、卡片、详情弹窗(需要提供什么 / 怎么做 / 规则 / 检查项)。12-18 起只收即梦的热门和官方技能、营销常用技能，共 31 个，同事的技能不放;即梦来的技能直接用即梦卡片封面。前四个按 Monica 指定置顶：爆款视频复刻、科普视频制作、叙事短片导演、电影级长镜头。29 个技能卡片附 GitHub 上对应的 Skill 链接。",
    date: "2026-12-15",
    href: "/prototypes/super-agent-skills",
    version: "v1.13",
  },
  {
    slug: "super-agent-skills-dev",
    title: "Super Agent · Skills 技能广场(给开发的单文件 HTML)",
    desc: "技能广场的开发交付版：一个 HTML 文件，数据和视频封面小图都内嵌，双击就能打开。只有 Skills 内容区(导航和顶栏沿用产品外壳),去掉了评审用的演示面板和来源说明;卡片名称和介绍先用中文，英文名在详情副标题。文件开头注释写了每个字段。由 scripts/super-agent-skills/export_html.py 生成，数据改了重跑。",
    date: "2026-12-18",
    href: "/prototypes/super-agent-skills/dev.html",
    version: "v1.13",
    legacy: true, // 静态 HTML,新标签页打开
  },
  {
    slug: "super-agent-brand-kit",
    title: "Super Agent · Brand Kit 品牌资产",
    desc: "一套 Kit = 一个品牌 / 客户：品牌身份、品牌知识与受众、产品与人物(锁定参考图)、声音、视频风格与模板、版本。从网站导入(复用 onboarding Brand DNA)/ 参考视频 / 空白新建；Enterprise 可锁定给客户，锁定后只有 Admin 能改。Super Agent 输入框选 Kit、对话里显示正在用的 Kit、没 Logo 先追问(#20)、锁定时拒绝改品牌(#62)。附 Higgsfield、即梦、HeyGen、Canva 竞品依据。",
    date: "2026-12-14",
    href: "/prototypes/super-agent-brand-kit",
    version: "v1.13",
    review: true,
  },
  {
    slug: "feedback-fixes",
    title: "反馈修复 · 53 条需求的改后方案",
    desc: "Notion「Web端需求列表」的 53 条反馈(最多的在 v1.14.4，其余分在各版本)(Ryan、销售、Academy 培训、设计评审)逐条做成改后的产品界面，按模块分组:Marketing Agent、Canvas 基础操作、Canvas 节点与模板、生成质量与模型、声音与配音、工作区 · MCP · 其他。每条有演示状态和 PM 式功能说明 / 异常情况，网址 ?j=编号 直接打开某一条，&bare=1 只看界面。",
    date: "2026-12-03",
    href: "/prototypes/feedback-fixes",
    version: "v1.14.4",
    review: true,
    accent: "violet",
  },
  {
    slug: "model-guide",
    title: "#122 模型选择指引 · 全部模型配置表",
    desc: "后台启用的 51 个生成模型（视频 20、图片 18、音频 13）全部字段做成一张表：示例素材（视频 / 图片 / 音频可直接看和播）、下拉里的一句话、积分、能做什么、最佳使用场景、标签、模式、时长、清晰度、比例、参考素材上限。默认显示模型卡，可切换成表格。和画布模型下拉同一份数据，开发和运营照这页配置。",
    date: "2026-12-11",
    href: "/prototypes/model-guide",
    version: "v1.13",
  },
  {
    slug: "material-library",
    title: "素材库 · 视频 / 图片 / 宣传片·成片 / 音频",
    desc: "所有素材集中在一个页面，分三大类:图片和视频是用 BuzzVideo 生成的单个素材(带 assets.presslogic.com 链接，可按工程 / 模型筛选、搜 prompt，复制链接和 prompt);宣传片 / 成片是 Claude 剪辑过的完整片子(宣讲片、模型宣传片、产品 Demo、YouTube 教程、博客视频等，带版本列表和各种格式，可播放、下载)。做页面、教程、视频前先来搜，能复用就不再生成。另有音频分类。清单由 `scripts/material-library/build.py` 和 `scripts/video-library/build.py` 生成。",
    date: "2026-12-02",
    href: "/prototypes/material-library",
    version: "素材库",
  },
  {
    slug: "model-seedance-3-0",
    title: "模型落地页 · Seedance 3.0",
    desc: "字节长视频模型 Seedance 3.0 的官网落地页(/seedance-3-0),按已发布写，等官方发布后再上线。内容照微信百科词条:10 分钟以上、导演级运镜、叙事记忆链、四语对白、内置调色、多模态输入;四个用途、提示词写法、和 2.6 / 2.5 对比、参数表、FAQ。参数官方还没公布，上线前逐条核对;片子是早期 Seedance 做的，页面写明了。",
    date: "2026-12-16",
    href: "/prototypes/site/seedance-3-0",
    version: "v1.13",
  },
  {
    slug: "model-seedance-2-6",
    title: "模型落地页 · Seedance 2.6",
    desc: "字节 12 月 16 日发布的 Seedance 2.6 官网落地页(/seedance-2-6),参考 Dreamina 的 2.6 页，按已上线写。首屏、示例提示词、三步用法、五条能力(30 秒一镜到底 / 50 个参考 / 高速动作 / 局部编辑 / 续写)、四个用途、和 2.5 / Kling 4.5 对比、参数表、FAQ。时长、分辨率、参考数量来自第三方，上线前按后台再核;片子是早期 Seedance 做的，页面写明了。",
    date: "2026-12-16",
    href: "/prototypes/site/seedance-2-6",
    version: "v1.13",
  },
  {
    slug: "model-kling-4-5",
    title: "模型落地页 · Kling 4.5",
    desc: "快手新视频模型 Kling 4.5 的官网落地页(/kling-4-5),接在官网模型页模板里。照 Higgsfield 的 Kling 4.5 页做全动画方向，再加一组照真实在投广告写的 Gen Z 广告。首屏、示例、三步用法、五条能力(45 秒完整故事 / 首尾帧 / 480p 草稿转 1080p / 一镜到底运镜 / 角色对白带声音)、四种动画用途、参数表、FAQ 和 SEO / GEO 结构化数据。19 条视频都用 Kling 4.5 生成，直接放 1080p 原片。参数按 fal 的 Kling 4.5 Preview 接口写，上线后按 dev 后台再核一次。",
    date: "2026-12-15",
    href: "/prototypes/site/kling-4-5",
    version: "v1.14",
  },
  {
    slug: "model-nano-banana-3",
    title: "模型落地页 · Nano Banana 3",
    desc: "Google 12 月新图片模型 Nano Banana 3 的官网落地页(/nano-banana-3),接在官网模型页模板里：首屏、示例、三步用法、七条能力(局部编辑 / 拆层 / 分层 SVG / 品牌色和字体 / 清晰文字和多语言 / 14 张参考图主体一致 / 最高 8K)、四个用途、参数表、FAQ 和 SEO / GEO 结构化数据。能力照 Google DeepMind 模型页排，参数按官方 API 文档(1K–8K、14 张参考图、14 种比例、透明背景)。23 条素材全部用 Nano Banana 3(AIGC UAT 接口)生成：首屏 5 张、示例 6 张、步骤 1 张，功能行和用途行 11 张是生成底图 + 代码合成的对比图 / 拆层图 / 多联图。",
    date: "2026-12-09",
    href: "/prototypes/site/nano-banana-3",
    version: "v1.12",
  },
  {
    slug: "homepage-happywan",
    title: "首页 · HappyWan 大屏区 + 作品集页",
    desc: "HappyWan / HappyWan Prime 上线:在产品首页入口卡片区和 MCP 区块之间新增一块 **HappyWan 大屏区**(参考 higgsfield.ai 首页 Happy Wan 区)——上面是可切换的横屏主片大屏(4 条轮播，播完自动下一条，可开声音，Try HappyWan 进生成页),下面是一面视频墙(点横屏片在大屏播，点竖屏片进作品集),墙底按钮进 **HappyWan 作品集页** `/prototypes/homepage-happywan/gallery`(对应线上 /gallery/seedance-2-5 的 HappyWan 版，点卡片弹出带声音的播放器，`?v=` 直接打开某一条)。素材先用 12-07 落地页那 18 条 HappyWan 成片，新的首页主片生成后替换。字标艺术字后期再做，目前是文字占位。",
    date: "2026-12-08",
    href: "/prototypes/homepage-happywan",
    version: "v1.12",
  },
  {
    slug: "site-landing",
    title: "官网落地页 · 模型 / 工具 / Enterprise 等约 180 页",
    desc: "官网所有落地页(/prototypes/site/<网址>,和 buzzvideo.ai 一一对应),从页面顶部导航和页脚都点得到：57 个 AI 模型页 + 视频 / 图片 / 音频分类页(模型清单和参数以 dev 后台为准)、AI 工具页 + 工具总页、Enterprise 页，以及指南、对比、模板、方案、教程、免费工具、公司页。每页都按 SEO / GEO 做：H2 和 FAQ 用真实搜索说法，答案只用核实过的数据;服务端输出 title / description / canonical / 分享图和 JSON-LD。成片都是 BuzzVideo 真实产出，没有成片的放真实参数卡，不放假图。(原来分三张卡片登记：模型页、工具页、最早的模型页模板 /prototypes/model-page,2026-11-24 合并成这一张，页面都还在。)",
    date: "2026-11-23",
    href: "/prototypes/site/models",
    version: "v1.12",
  },
  {
    slug: "tutorials",
    title: "官网教程中心 · YouTube 视频库 + 16 篇分步教程",
    desc: "官网的教程中心(buzzvideo.ai/tutorials),SEO / GEO 效果导向(2026-11-30 Monica:这里出现的视频都是 YouTube 会出现的，发布后替换链接)。首页是 YouTube 频道在官网上的镜像，结构参考 openart.ai/tutorials:标题 + 首段直答 + 搜索 + 分类标签 → 置顶预告片和「新手从这三条开始」→ 按目的分行的视频卡片(H2 用真实搜索说法)→ 每条教程里有什么 + 主持人 → FAQ。卡片点进去是站内教程页(YouTube 播放器 + 章节 + 分步文字 + FAQ),不直接跳走。结构化数据:ItemList + FAQPage,视频发布后自动输出 VideoObject(时长 / 发布日期 / 章节)。视频清单只有一份:`tutorials/videos.ts`,发布后把 youtubeId、发布日期、时长、章节填进去，首页卡片、教程页播放器、结构化数据一起生效;没填的显示 Coming soon。视觉：深色底、Space Grotesk 全大写标题、品牌橙(照 higgsfield.ai/academy 实测)。主持人是 UAT 画布定稿的 3D 卡通形象。第一期视频方案见 `docs/research/2026-11-30-youtube-phase1-plan.md`。",
    date: "2026-11-26",
    href: "/prototypes/site/tutorials",
    version: "v1.14.8",
  },
  {
    slug: "landing-pages-list",
    title: "落地页清单 · 第一批(模型页 + 工具页)",
    desc: "v1.12 上线的第一批落地页:模型落地页和工具落地页(2026-11-26 Monica:一次上新太多，分两个版本)。每页列出主关键词、美国月搜索量(估算)、竞品覆盖、对应的 AI 搜索问题、状态和链接。第二批见 v1.14.8 的清单。纯静态页面，源文件在 `public/landing-pages.html`。",
    date: "2026-11-25",
    href: "/landing-pages.html",
    version: "v1.12",
    external: true,
  },  {
    slug: "landing-pages-list-v114",
    title: "落地页清单 · 第二批(方案 / 榜单 / 问答 / 教程)",
    desc: "v1.14.8 上线的第二批落地页(2026-11-26 Monica:一次上新太多，分两个版本):方案 / 行业 / 平台页、提示词指南、价格页、榜单，以及竞品对比、GEO 问答、原创数据、信任与政策、教程中心。原型都已做好。纯静态页面，源文件在 `public/landing-pages-v1.14.html`。",
    date: "2026-11-26",
    href: "/landing-pages-v1.14.html",
    version: "v1.14.8",
    external: true,
  },
  {
    slug: "site-footer-v114",
    title: "官网 Footer · 第二批汇总页",
    desc: "第二批落地页不是每页都进 Footer,只放各类汇总页:AI Video Solutions(/solutions)、AI Video Answers、Tutorials、AI Ad Research(/research)、Trust & Safety;竞品对比和榜单走第一批已有的 AI Video Tool Comparisons,模型指南 / 定价走顶栏的 /models。在 v1.13 Footer 基础上新增的链接用白字标出。任意官网原型页网址加 ?v=1.14 即可切到这一版。",
    date: "2026-11-27",
    href: "/prototypes/site/solutions?v=1.14#footer-sitemap",
    version: "v1.14.8",
  },

  {
    slug: "site-nav",
    title: "官网 Header / Footer 样式 · SEO + GEO 改版",
    desc: "按 13 个竞品(Jupitrr、VEED、invideo、CapCut、Canva、Opus、Higgsfield、Pippit、Creatify、HeyGen、Krea、fal、Hailuo)的导航做法，把官网顶栏和页脚从 SEO / GEO 角度重做，并补上竞品有、我们缺的页面类型。现状问题:Footer 的 12 个工具链接全部指回首页、模型链接是 /?mode= 查询串，搜不到也收录不了。**Header** 8 个顶级(Marketing Agent / AI Tools / AI Models / Templates / Solutions / MCP / Resources / Pricing),锚文本即搜索词、大菜单内容始终在 HTML 里;AI Tools 按产品侧边栏分 Video / Image / Audio & Avatar / Design & Studios,外加免费小工具(/free-tools/,不登录可用);AI Models 含模型对比;Solutions 按团队 / 广告类型 / 平台 / 行业;Resources 含 Academy、FAQ、术语表、Research 原创数据、竞品替代页、客户案例、集成。登录后 app 顶栏用同一套菜单。**Footer** 23 列约 150 个链接，顶部「BuzzVideo is …」实体定义 + Ask ChatGPT / Claude / Perplexity / Gemini / Grok。竞品页沿用 UAT 已上线的 /compare/topview 格式。演示条有 Header / Footer tab、访客 / 登录后切换，「标出页面状态」给每个链接标线上已有 / UAT 已有 / 待建;下方附设计依据、llms.txt / robots / JSON-LD 上线清单和按网址分组的待建页面清单。",
    date: "2026-11-18",
    href: "/prototypes/site-nav",
    version: "v1.12",
  },
  {
    slug: "design-studio",
    accent: "violet",
    review: true,
    title: "Design Studio · 类 Canva 设计套件 + Brand Kit + 权益",
    desc: "以 Notion 需求里的 HTML 示意原型为底：5 个分页 **Image Builder / Brand Kit / Decks / Sites / Projects** 的版式、面板和文案一比一搬过来，视觉换成 BuzzVideo 浅色 + 品牌橙，并嵌进产品侧边栏(3D Studio 下面的一级入口 Design Studio;首页 Brand 选择器、Image Gen 结果卡「Edit in Studio」)。顶栏切品牌(BusinessFocus / GirlStyle / Client)全部画面换色。在此基础上按市场调研(Canva / Pomelli / Gamma / 稿定 / 创客贴 / Jasper 等 30+ 款)新增 / 修改:Magic Layers 改名 Split to Layers、AI 卡标积分、Generate on brand 先确认总价 + 按卖点批量(Ultra)、Brand Kit 从官网抽取与额度、Deck 先出大纲(免费)、站点托管改独立根域名 *.buzzsite.io + 发布前扫描 + Google Sites 整页嵌入;**商业化**:编辑器全套餐开放，品牌数 / 导出格式 / 去标识 / 自定义域名 / 浏览分析按 Free → Ultra 解锁，模板锁、审批(绑定版本)、Brand Check、模型白名单、个人额度在 Enterprise。评审原型顶部可切套餐(7 档)、角色、审批、余额，下方交互说明分「HTML 原有」和「新增」;开发原型在 /prototypes/design-studio/home。spec `2026-11-17-design-studio-design.md`。生成为演示样片，不真调模型。",
    date: "2026-11-17",
    href: "/prototypes/design-studio",
    version: "v1.16",
  },
  {
    slug: "model-map",
    title: "v1.12 模型思维导图",
    desc: "所有在用模型的思维导图：根 → 类型(视频 / 图片 / 配音 TTS / 音色克隆 / 音效·音乐)→ 模型 → 支持的模式 → 接口和参数，每个模型另有「Limits & specs」(时长、比例、分辨率、文件上限)。v1.12 新上的模型和模式标 NEW,星标是该模式的默认模型。视频 17 个模型的数据由 Marketing Agent 的模型 skill 生成;图片 / 音频新模型来自 Notion「v1.13 上新模型清单与定价」(成本价)。支持搜索、只看 NEW、按类型筛选、一键展开 / 收起、拖动平移。FLUX 3 Video 在上新清单里由 FLUX 3 Max Video 替代，已在节点上备注。",
    date: "2026-11-05",
    href: "/prototypes/model-map",
    version: "v1.12",
  },
  {
    slug: "mcp-skill-showcase",
    title: "BuzzVideo MCP Skills 介绍页",
    desc: "给用户看的 Skill 介绍页，版式 1:1 复刻 higgsfield.ai/zh/skills(Space Grotesk 大写标题、三栏接入卡、左分类右两列卡片、模型墙、FAQ),品牌色换成 Buzz 橙;顶栏 MCP 悬停出 MCP Skills 入口。「How does MCP work?」演示区 6 个标签(Marketing / 3D Studio / Video Editing / Faceless Video / E-commerce / UGC),用户消息带附件，结果套 TikTok 播放页蒙版,Faceless 两条可左右滑。技能库卡片进入视口自动播放，点卡片进 26 个独立详情页;Recreate 打开 claude.ai / chatgpt.com 并带好提示词。素材全部不含真实品牌：产品用例库、画布模板、宣讲片、Pexels 实拍，以及 dev 环境新生成的理财 / 心理学 faceless 片和会说话的 OASYS 饮料;模型墙 Seedance 四张用官网 /mcp 的素材。ChatGPT 插件地址为推测，待核对。",
    date: "2026-11-02",
    href: "/prototypes/mcp/skills",
    version: "v1.12",
  },
  {
    slug: "mcp-skill-library",
    title: "MCP Skill 库",
    desc: "BuzzVideo MCP 要配哪些 Skill 的调研与选品页。汇总三路调研(Skill 市场与开源仓库约 47 条、竞品平台预设工作流 55 条、爆款玩法与港台需求 41 条)和已跑通的 demo 流程，整理出 60 个候选 Skill,分第一 / 二 / 三批和新增方向(接 MediaLens 数据、面向代理商、需要 MCP 新能力)。每张卡写清做什么、流程、要用的能力、对标来源和商业价值，可按批次、分类、高价值筛选，勾选「要做」并一键复制清单;2026-10-29 已选定 25 个要做(页面默认勾选)。顶部附首条 Skill `video-editor` 的测试记录和成片(2026-10-29 在 dev-admin 配置并测通)、写法规则(不点名 AI 产品、花积分前确认、逐帧审核必做、卖点向用户确认)、产品建议(照片生成 3D 模型、直接输出透明视频、粤语预设声音)和调研来源链接。",
    date: "2026-10-29",
    href: "/prototypes/mcp-skill-library",
    version: "MCP Skill 库",
  },
  {
    slug: "product-handbook",
    title: "BuzzVideo Product Handbook",
    desc: "产品团队写的英文产品介绍，给销售作参考。内嵌 7 支演示视频(开头 30 秒产品 Demo;第 01 章 Marketing Agent / MCP / Canvas Agent / Hybrid Reels / 3D Studio;第 05 章 Enterprise),封面用宣讲片正式封面。左侧固定目录 00 Introduction + 8 章:BuzzVideo 是什么(功能、全部模型、官网与产品链接,UAT 标明仅限内部)、为谁设计(目标团队、客户内部角色、按需求对应方案)、竞品对比(Creatify / HeyGen / Synthesia / Arcads / Higgsfield / Canva)、产品差异与 Demo 视频、Enterprise(对比同等数量的 Ultra 账号)、方案与价格(按 Token PRD 定价:自助套餐 = 模型成本 2×,Enterprise = 3×、首月 2×;每张套餐卡标出价格是成本的几倍,月付 / 年付切换 + 每月能做多少的计算器 + Enterprise 按月 credits + 定价政策)、产品 FAQ、账号开通与负责人(附 Rate Card、Admin 开户指南、Token PRD 内部链接)。模型清单含图片 12 / 视频 13 / LLM 32 个;「能做多少」按 Admin › Model Pricing 实际扣费算(2026-10-28 核对),成本与毛利只在财务表格里。纯静态页面,源文件在 `public/legacy/product-handbook/index.html`。",
    date: "2026-10-28",
    href: "/legacy/product-handbook/index.html",
    version: "文档类",
    external: true,
  },
  {
    slug: "3d-studio",
    title: "3D Studio · Hero",
    desc: "3D Studio 首页 hero 的创意稿。标题「3D Studio: Build the scene, generate the exact shot」,背景是 low-poly 暖橙色街区片场(广告牌、饮料罐展台、柔光箱、跳台、路锥),元素开场时逐个「搭」起来。**鼠标就是导演**:踩滑板的小人跟着鼠标滑，转弯压弯，滑上跳台会起跳，鼠标停下时做一个 ollie,身后拖出一条橙色运镜轨迹。一台带视锥的摄像机自动跟拍，右侧取景窗实时显示这台机位拍到的画面和机位参数(角度 / 焦距 / 距离 / 速度)。鼠标闲置 5 秒后，小人自己滑 8 字。用 three.js 实现，没有外部模型文件。",
    date: "2026-10-27",
    href: "/prototypes/3d-studio",
    version: "v1.11",
  },
  {
    slug: "buzzvideo-app-sticker-review",
    review: true,
    title: "BuzzVideo APP 新版设计 · 评审原型",
    desc: "新版设计的评审原型。左栏最上面是**完整用户旅程图**(一页看完 9 组旅程：首次打开 → 刷视频 → 做同款 → 创作 → 剪辑器 → 付费 → 签到与激励 → 社交与消息 → 我的与设置，像 Figma 原型连线，点截图进入那一步);下面是旅程菜单 · 中间真机 · 右侧演示状态 · 下方交互说明。流程同第二版(刷视频、做同款、社交、激励、我的),Create 走第一版的创作流程;剪辑器(时间线 / AI B-roll / 自动字幕 / 导出分享)是 2026-11-16 新加的;样式是新版设计。",
    date: "2026-11-11",
    href: "/prototypes/buzzvideo-app-sticker/review",
    version: "APP MVP",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-sticker",
    title: "BuzzVideo APP 新版设计 · 开发原型",
    desc: "新版设计的纯 APP 页面(用浏览器手机模式预览)，和评审原型、旅程图是同一份源码。网址加 `?skip` 直接以已登录状态进首页。",
    date: "2026-11-11",
    href: "/prototypes/buzzvideo-app-sticker",
    version: "APP MVP",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-sticker-kit",
    title: "BuzzVideo APP 新版设计 · 设计组件",
    desc: "新版设计的设计规范和组件库(第二版 UI 去 AI 味后的新方向，Gen-Z 风格、以贴纸元素为特色)。底子仍是黑色视频 APP,个性来自「贴纸」:实色 + 白色模切边 + 微微歪斜，贴纸上一律黑字;大标题和数字用粗展示字 Bricolage Grotesque;不用渐变和光晕，6 种贴纸色各表达一件事。含四屏组合效果(视频流、做同款、成品发布、我的)和逐类组件，确认后再铺到所有屏幕。",
    date: "2026-11-11",
    href: "/prototypes/buzzvideo-app-sticker/kit",
    version: "APP MVP",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-v2-videos",
    title: "BuzzVideo APP 第二版 · For You 视频清单",
    desc: "第二版 APP 首页 For You 里的全部示例视频，按播放顺序列出：Instagram @buzzvideo.global 发过的视频全部在前(带原帖链接)，后面是往期项目和产品里生成的素材。每条显示来源、比例、时长、作者和文案，鼠标移上去播放。",
    date: "2026-11-11",
    href: "/prototypes/buzzvideo-app-v2/videos",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-v2-social",
    title: "BuzzVideo APP 第二版 · 社交 APP 设计视角",
    desc: "探索稿:如果由社交 APP 的资深设计师来做。视觉沿用组件库(TikTok 风格),加的是社交回路:视频上的趋势标签和「朋友也做了」、同款页(一个梗的所有版本，第一格留给你)、像选滤镜一样的主角轮盘、成品带原版小窗和水印拿出去炫、发完实时反应和火苗连续天数、消息页的故事圈和里程碑、主页的「被同款次数」。7 屏。",
    date: "2026-11-11",
    href: "/prototypes/buzzvideo-app-v2/social",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-v2-kit",
    title: "BuzzVideo APP 第二版 · 设计组件",
    desc: "第二版 APP 的设计规范和组件库:结构按网页版 Figma 规范的分法(**Logo / Typography / Color / Buttons / Icons / Tooltip / Tag / Input**),组件形态参照 TikTok APP 深色模式,品牌色、品牌渐变和图标沿用网页版。按钮 7 种样式 × 4 个状态 × 3 个尺寸;另有 APP 专用组件(视频流操作列、底部栏、底部面板、评论、分享、主页网格、签到 / 任务 / 等级、提醒条)和用这些组件拼出的四屏效果。只是组件,现有原型页面还没换用,确认后再逐页替换。token 在 `v2/kit/tokens.ts`,组件在 `v2/kit/components.tsx`。",
    date: "2026-11-10",
    href: "/prototypes/buzzvideo-app-v2/kit",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-v2-review",
    review: true,
    accent: "violet",
    title: "BuzzVideo APP 第二版 · 评审原型",
    desc: "第一版评审反馈「太工具型」后的第二版:**人人可玩的 AI 视频社区**，按**社交 APP 资深设计师**的视角设计(2026-11-11 定稿)，视觉全部用第二版组件库。刷到好玩的(趋势标签 +「朋友也做了」) → 同款页看所有人的版本 → 主角轮盘一键做同款 → 成品带原版小窗和水印，@朋友、同步 TikTok / Instagram 拿积分 → 发完看第一批反应和火苗连续天数。签到打开即到账(顶部横幅)，消息页有朋友故事圈和里程碑。左栏按旅程分组，右侧演示状态(签到、火苗、分身、关注、积分)，下方每屏的功能说明和异常。",
    date: "2026-11-10",
    href: "/prototypes/buzzvideo-app-v2/review",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-v2",
    title: "BuzzVideo APP 第二版 · 开发原型",
    desc: "第二版的纯 APP 页面(没有真机外壳,用浏览器手机模式预览),和评审原型是同一份源码。手机屏内用 React Native 编写,基础组件、登录、付费墙、设置直接复用第一版(`buzzvideo-app`),只新写了首页视频流、做同款、玩法页、我的、社交和激励。网址加 `?skip` 可跳过桌面和登录直接进首页。示例视频 24 条,来自 @buzzvideo.global 的 Reels、产品里生成过的素材和历次宣传片素材;生成为演示,不真调模型。",
    date: "2026-11-10",
    href: "/prototypes/buzzvideo-app-v2",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzzvideo-app-review",
    review: true,
    accent: "violet",
    title: "BuzzVideo APP · 评审原型",
    desc: "需求评审用,本身就是需求文档:iPhone 17 Pro 真机外壳(iOS 桌面、启动动画、灵动岛)+ 左栏 60 条用户旅程(首次打开、从广告安装、账号类型、付费墙触发、订阅状态、运营活动、生成与留存、裂变、异常与边界、MVP 既有功能,点一条真机直接跳到该状态)+ 右栏「当前场景」(前置条件 + 预期结果)与「本屏需求」(功能说明 / 状态与分支 / 边界情况 / 异常处理 / 埋点)+ 状态控制(演示账号与组织角色、地区、订阅来源 / 已取消 / 扣款失败、积分、网络与加载、App Store 返回结果、系统权限、挽留、运营活动、营销推送)和模拟事件。APP 本身与开发原型同一份源码。",
    date: "2026-10-14",
    href: "/prototypes/buzzvideo-app/review",
    version: "归档",
    platform: "app",
  },
  {
    slug: "video-gen-modes",
    accent: "violet",
    title: "视频生成模式 + AI 工具(首尾帧 / 编辑 / 延长 / 对口型 / 换人…)",
    desc: "补齐各视频模型 API 支持的输入模式，覆盖首页 **Video Gen**、**Marketing Agent** 和**画布视频节点**;**ai-tools 已并入**:侧边栏 Image / Video / Audio / Avatar 的工具页都在这里打开，和视频模式共用外壳与积分。17 个模型按系列排(新增 Kling 3.0 Omni、Kling 3.0 Motion Control、Wan 3.0 Prime、MiniMax H3 Max Turbo、Vidu Q3 Pro、Grok Imagine Video 1.5、FLUX 3 Video)。输入框顶部是模式分段控件，只列该模型 API 支持的模式，模式多时横向滑动:除 Omni Reference / First & Last Frame / Keyframes / Edit / Extend / Motion Control 外，H3 Max、Kling 4.0 还有 Talking Avatar、Lip Sync、Camera Control、Reframe、Relight、Recast、3D to Video;侧边栏对应工具点了直接切到这个模型的模式。另有 Wan 3.0 网页 / 文档生成视频。Marketing Agent 由 agent 定模式和模型。生成为演示样片，不真调模型。",
    date: "2026-11-04",
    href: "/prototypes/video-gen-modes",
    version: "v1.12",
  },
  {
    slug: "ai-tools",
    accent: "violet",
    title: "Image/Video/Audio/Avatar工具栏",
    desc: "**2026-11-05 起和「视频生成模式」是同一个产品**:首页 / Marketing Agent 是带编辑模式(Omni / 首尾帧 / Edit / Extend…)的新版，侧边栏工具页、积分共用;两个地址进来产品完全一样，本页下方交互说明侧重工具页。侧边栏新增 Image / Video / Audio / Avatar 四个工具模块(菜单按市场调研定,已有工具换新模型也重新给入口);首个上线的工具是 Upscale Image——模型换成 SeedVR,两个入口:侧边栏 Image › Upscale Image 进独立工具页、画布里给图片节点加 Upscale(其余工具原型里显示 Coming soon)。顶部切换「主页 / 画布」,产品可直接点;下方白底区是 PM 式交互说明(功能说明 + 异常)。参数:放大倍数 1–10(可小数)或按目标分辨率(720p–2160p),噪声、seed、输出格式(默认 png)。**按输出像素计费**:credits = ceil(ceil(输出百万像素) × 0.1),最低 1;输出长边 ≥ 10,000px 标 Print-ready。放大结果还能再放大(链式)。第一阶段用 fixture 数据演示,不真调模型(fal key 待接)。",
    date: "2026-11-03",
    href: "/prototypes/ai-tools",
    version: "v1.12",
  },
  {
    slug: "hybrid-reel-agent-review",
    review: true,
    accent: "violet",
    title: "Hybrid Reel Agent · 评审原型",
    desc: "需求评审用:左栏是用户旅程(落地页 → 分析 → 提问卡 → 分镜表 → 改稿 → 生成 → 成片,用回旧版分镜、停止生成(按进度退积分),以及上传超限、分析失败、积分不足、单镜生成失败(退积分 + Retry shot)、视频加载失败、未答题先发消息、空态,Agent 20 步 + 剪辑器 25 步(左栏两部分各自从 1 编号;剪辑器第 1 步是首次进画布弹的剪辑器引导,之后是画布、补拍、多版本切换、全屏剪辑、字卡、字幕、替换素材、配音、音乐、音效、封面、导出,以及补拍失败、节点失败态、积分不足、配音失败、旁白超长、字幕识别失败、封面无画面等异常)共 45 步,点一步产品直接跳到该状态;落地页可切创作类型,标题跟着换);**评审原型即需求文档**:产品下方面板(可拖高)按 需求说明 / 交互规则 / 边界情况 / 异常处理 / 待定 写清每一屏,另有状态开关(创作类型、回复语言、旁白、AI 补拍镜头数、积分不足、各类出错含 Agent 单镜生成失败)和模拟事件(重放、生成中发一句话)。数据是录好的 RELLET 真实模型结果,秒开、不耗 token。剪辑器与开发版画布是同一个 Workspace 组件,评审里补拍 / 配音 / 自动字幕用录好的数据。**产品界面与开发原型同一份源码**,每一步都是用产品自己的状态机回放出来的真实状态。",
    date: "2026-10-14",
    href: "/prototypes/hybrid-reel-agent/review",
    version: "v1.12",
  },
  {
    slug: "hybrid-reel-agent",
    title: "Hybrid Reel Agent · 开发原型",
    desc: "给研发复刻用:没有任何演示控件,真调模型。产品界面与流程和评审原型同一份源码(`hybrid-reel-agent/app/`)。Hybrid Reel 拆成两块后的 **Agent** 一侧(画布剪辑器沿用 v1.12)。参照 Claude + `/hybrid-reel` skill 的体验:上传素材 + prompt → 真调模型分析素材(折叠成一行 Read N files,点开是 Footage breakdown)→ **只问缺项的提问卡**(平台 / 字幕语言 / 时长 / AI 补拍哪些镜头,最多 4 题)→ **一版分镜表**(时间 / 内容 / 来源 + 旁白 + 预估积分,对话里说改哪就出新一版)→ 点 **Generate**:先查积分余额(不足弹 Not enough credits)并扣分镜预估,Claude 式折叠工具调用行逐条走完(Step i of n,可 Stop 按进度退积分;单镜失败退积分 + Retry shot;演示,不真生成)→ **成片视频卡**(收藏 / 下载 / 重新生成(先确认)/ 剪辑 / 删除(可 Undo),可播放、可真下载)+ 最终分镜表 + 模型积分 + 需确认事项。上传前校验数量 / 大小 / 时长 / 类型,分析可取消、单个文件失败跳过,失败可无限次 Retry。剪辑图标或 Edit in canvas 带着分镜和积分余额进 v1.12 画布。**成片固定是 RELLET 颐莲 HA 喷雾那条演示片,用 RELLET 素材演示才前后一致。** 真实产品需要带沙盒(ffmpeg)的 Agent,架构见 spec §5。",
    date: "2026-10-14",
    href: "/prototypes/hybrid-reel-agent",
    version: "v1.12",
  },
  {
    slug: "buzzvideo-app",
    title: "BuzzVideo APP · 开发原型",
    desc: "给研发复刻用的 BuzzVideo 手机 APP:没有真机外壳,全屏就是 APP 本身(用浏览器手机模式预览);顶部只有一条演示账号切换(新用户 / Free / Starter / Pro / Ultra / Enterprise),新用户从引导页开始,其余直接以该账号登录。手机屏幕内用 React Native 编写(react-native-web 渲染),和评审原型是同一份源码,一处改两边同步。覆盖 MVP 主流程与 2026-10 增长体系:和网页一模一样的三档订阅付费墙(含 Ultra 1× / 2× / 4×)、关闭付费墙时的 24 小时挽留(Starter 首月半价)、订阅升级 / 降级 / 取消、iOS ATT 说明页、Free 不能生成视频、按账号区分的同时生成数与技术支持、会员积分包、Enterprise 组织空间、首页运营弹窗与活动推送、营销推送轻问、评分弹窗、Free 成片水印、邀请好友、广告深度链接、美区网页付款外链,以及内购失败、断网、拉价失败等异常态。依据 spec 2026-10-14-buzzvideo-app-growth-design。",
    date: "2026-10-14",
    href: "/prototypes/buzzvideo-app",
    version: "归档",
    platform: "app",
  },
  {
    slug: "buzz-loader",
    title: "Buzz loading 动画 · Agent 状态",
    desc: "参照 Claude 对话里的 Thinking,用 logo 里那颗四角星(原路径,形状不改)+ 一行带高光扫过的状态字做 Agent 状态指示。只有一颗星,靠速度和动法区分状态:**思考中**(边转边缩放,1.8s 一圈)/ **运行中**(调工具、跑步骤,0.8s 快转)/ **等待中**(等用户回复,不转只慢呼吸)/ **完成**(弹一下停住)/ **已停止**(变灰静止)。下方对话示例自动播一遍,可切深浅背景和倍速。组件 `buzz-loader/BuzzThinking.tsx`,Hybrid Reel Agent 的思考行和工具步骤运行中已在用。",
    date: "2026-10-15",
    href: "/prototypes/buzz-loader",
    version: "归档",
  },
  {
    slug: "text-styles",
    title: "字卡样式",
    desc: "Hybrid Reel 剪辑器里现有的 16 套字卡(屏幕文字,和字幕分开)样式:一张卡一套,直接用剪辑器的渲染画,和剪辑器里一模一样。示例文案默认 English,可切粤语(繁体),预览统一深灰底,每张卡的开发参数(字号、颜色、CSS)默认收起。",
    date: "2026-09-29",
    href: "/prototypes/text-styles",
    version: "归档",
  },
  {
    slug: "subtitle-styles",
    title: "字幕样式",
    desc: "Hybrid Reel 剪辑器里现在的全部字幕样式:18 套静态样式 + 2026-10-16 加的 5 种逐词动态样式(Karaoke highlight、Pop by word、Word box、Ali、Beast pop,页面上循环演示)。一张大卡片一套,可切中文 / 英文示例台词,开发参数(字体、描边、CSS)默认收起。**样式数据和剪辑器是同一份**(`hybrid-reel/canvas/subtitles.tsx` 的 `SUBTITLE_PRESETS`),剪辑器预览区弹窗、全屏编辑的字幕面板、这个页面三处一致。",
    date: "2026-09-28",
    href: "/prototypes/subtitle-styles",
    version: "v1.12",
  },
  {
    slug: "hybrid-reel",
    title: "Hybrid Reel · 真实素材 + AI 补拍成片",
    desc: "用户把自己真拍的零散片段(视频**和**图片)丢进来,AI 读完素材、收完 brief,给出一份分镜方案,缺的镜头由 AI 补上,再带进画布微调成片。**不是分步向导,是三个页面的真实产品动线**:`/hybrid-reel` 首页(复刻 homepage-tvc,片墙换成占位)→ `/hybrid-reel/agent` Marketing Agent 落地页,**入口在 Creation type 下拉里、排在 Video Gen 下面**(带 ENTERPRISE 徽章;下拉是两栏的,hover 哪条右栏讲哪条)。页面最顶一条「账号状态预览」演示条切换企业 / 非企业:非企业点它弹功能锁弹窗(顶部一条「零散素材 → 成片」的视觉带 + Unlock Hybrid Reel + 三条价值点 + Request a demo,点进去是复刻真实产品的 Request a demo 表单,校验 / 在途 / 成功态齐全),企业账号则直接选中。**素材在「+」→ Local Upload 走系统选择器挂进 composer**,写完 prompt 点 Create,素材 + prompt 一起带进 `/hybrid-reel/agent/chat` 对话页(版式对齐真实产品的 super-agent),**对话页不再出上传卡**:进来即并行跑素材理解与 brief 抽取,prompt 里已说清的项不再问、只追问缺项(PRD F2.3),再出分镜方案 → `/hybrid-reel/canvas` 画布 + 剪辑器节点。**模型是真调的,不是假响应。** 服务端 `/api/hybrid-reel/analyze` 与 `/outline` 走 BytePlus ARK,凭证复用产品的 `BYTEPLUS_ARK_API_KEY`,只在服务端读、不进仓库。素材理解用 `seed-2-0-lite-260428` —— 实测 ARK 模型表(58 个)发现它 input 同时吃 video 与 audio、task_type 含 SpeechToText,一次 call 就满足 PRD F1.3「内容概述 + 有无人声」,返回的 usage 里确有 `audio_tokens`,声轨真被读了。**这推翻了工程设计 §3.1「只有 Gemini 系做得到」那条结论**(那是基于 OpenRouter 清单得出的,而 ARK 的 seed-2-0 系没在 OpenRouter 上架),连带 whisper-1 那条外部依赖也可能省掉。补拍模型对应 `dreamina-seedance-2-5-260628`。**核心仍是 EDL 里每格挂的叙事角色**(hook / pain / proof / usage / cta):缺口不是「节奏不好看」,而是「这条广告需要的某个环节没素材能填」;补拍 prompt 按受众和卖点写;**缺口一律 AI 补拍**,没有红线、不让用户自己拍(2026-09-29 起,取消 `Shoot this one yourself`)。credits 照 Ryan 提案 §8.2 的口径「成片基础费 + Σ 补拍段」算(40 + 50/段),**不按生成时长** —— 此前一版填的 240+180 会算出比纯 AI 还贵,把这个产品最硬的毛利论据演反了。数字真实计算但不落账,系数待实测校准。**用户选定方案后,剪辑器里要用的东西全部由 AI 一次 plan 好**(spec `2026-09-29-hybrid-reel-edit-plan`):素材按内容标七类身份(可剪素材 / 参考 / 品牌资产 / 产品展示 / 证明材料 / 音频 / 不使用,用户可改,参考素材只借调性不进成片),brief 加产品类型(实体 / SaaS / 服务);方案里每镜定好画面处理(变速、图片动效、局部放大、设备外壳…)、原声保留 / 压低 / 静音、字卡、音效,整片定好旁白(AI 判断要不要)、音乐(上传 / AI 生成,剪辑点踩拍)、封面;补拍参考图每镜由 AI 挑,尾帧是一个 AI 补拍镜头、logo 图设为最后一帧。剪辑器是六条固定轨:**字卡(新增,独立样式库)**/ 字幕 / 视频 / 配音 / 音乐 / 音效,音效绑在字卡或镜头上跟着走;**没有加轨道的按钮**。转场、调色、降噪、双语字幕本期不做。注意:Vercel serverless 请求体上限 4.5MB,大素材要本地 `pnpm dev` 跑,或上线前改成直传对象存储。待定:Brand Kit(本期不做)、C2PA 与平台 AI 标识、埋点、渲染完成推送、导出到剪映/Premiere。",
    date: "2026-09-21",
    href: "/prototypes/hybrid-reel/agent",
    version: "归档",
    inactive: "已由 Hybrid Reel Agent 取代(2026-10-14);画布剪辑器仍在用",
  },
  {
    slug: "homepage-tvc",
    title: "Homepage · TVC showcase 卡片",
    desc: "在首页 `Discover ChatGPT Image 2.0` 卡片下方新增一张 **TVC showcase 卡**,陈列 to-B 的视频广告作品 —— 首页原本全是 C 端创作向的瀑布流与模型墙,B 端品牌主进来看不到「我的广告片长什么样」。**版式对齐 Higgsfield 的 Film Studio 模块**:左侧品牌竖栏(`TVC` / `SHOWCASE` 叠标题 + 副标 `Built for creating broadcast-ready brand ads` + 中间 RGB 色散字标 + 底部 CTA `Explore` → `/prototypes/workflow-canvas#workflows`),右侧是纯 16:9 tile 网格 —— **片名不出图**(只留给读屏器),片子自己说话;网格纵向可滚、末行露头暗示还有更多。**竖栏标题用首页同一套 Bricolage Grotesque ExtraBold**(仓库只有 ExtraBold 一个字重,所以 `SHOWCASE` 仍走系统字体细体,保住参考图的粗细对比);**中间的艺术字标另用 Anton**(`next/font/google`,重量级压缩体、海报/片头字的语汇),和页面标题体拉开区别,配 RGB 串色更有戏。CTA 直接复用页面上 `Explore Seedance 2.5` 那颗按钮的样式(竖向渐变 + `shadow-[0_4px_0_#b65a42]` 硬底投影 + 按下沉底去影),不另造一套。**配色全 light,跟页面主题一致**:卡片白底 + `#ececf1` 描边 + 柔阴影,和同级 section 同款;左栏取页面既有的暖白家族 `oklch(0.972 0.016 62)` + 一圈暖描边,靠暖度与描边拉层次而不是压深;**画面井反过来保持中性偏冷 `oklch(0.928 0.004 280)`** —— 媒体表面不该给素材染色。色散字标在浅底上相应收敛(偏移 1.5px、透明度降一档),读起来像胶印套色没对准。强调色只出现在 CTA 与 tile hover 上。**tile 没有播放按钮,hover 即播** —— 鼠标进来 `play()`、移开 `pause()` 并把 `currentTime` 归零,再叠一颗播放键既多余又挡画面;视频 `muted + loop + playsInline`,`preload` 只取 metadata,20 支同时挂着也不拖首屏;tile hover 上浮 + 阴影 + 描边转橙(浅底上「提亮」会糊成一片,所以不用亮度做 hover)。**素材已接真实视频**,当前 20 格统一指向同一支样片,片单在 `TVC_LIBRARY` 里,每条换成自己的 `src` 即可。页面其余部分是 `(v1.4)/homepage` 的复刻,含三态切换;**开屏两个弹窗与「Best AI models all in one place」模型墙已按需求移除**(模型墙组件定义保留,需要时挂回来即可)。",
    date: "2026-09-18",
    href: "/prototypes/homepage-tvc",
    version: "归档",
  },
  {
    slug: "plan-edit-in-canvas",
    title: "Generation plan · Edit in canvas 入口",
    desc: "Agent 给出生成计划(Phase 1/2/3)后,用户常常只想手动调其中一条,而不是整份丢给 agent 跑。这一版给 **每条 Phase 各挂一个 Edit in canvas 入口**,点击后带着这条 phase 的 prompt / 模型 / 比例 / 参考图跳进 canvas 手动编排。入口**常驻不靠 hover**,默认摆在参数行(`GPT-image-2 | 4:5` + 参考图那一行)的最右端 —— 那一行本来就是「这条 phase 会怎么生成」的参数区,语义连贯;放标题行右上角会和积分数字挤在一起,原型里做了两种摆位切换可直接对比。**本轮只覆盖入口本身**:不改底部积分合计、不把该 phase 从计划里移除、不画 canvas 那一侧的落地页,点击只弹 toast 示意跳转。待定:移走后这条 phase 还算不算在 549 credits 里、要不要给 Undo、生成中与已完成状态下要不要也给这个入口。",
    date: "2026-09-18",
    href: "/prototypes/plan-edit-in-canvas",
    version: "v1.13",
  },
  {
    slug: "edit-text",
    title: "Edit Text · 删除文字与文字属性",
    desc: "给图片编辑里的 Edit Text 补两个能力：删除文字、改字号，顺带把文字属性（字体 / 颜色 / 字重 / 对齐）做全。**不动原有的轻量交互** —— 不开右侧属性面板，就在点选文字后弹出的那颗气泡上加一行工具条：第一行是字体 ▾ / 字号 ▾ / 颜色 / Aa（字重 + 对齐）/ 删除，第二行还是原来的输入框 + 确认键。靠画面顶部的文字气泡自动翻到下方，不会飘出画布。前提是这些改动全走后端处理、**没有实时预览**，所以设计重心不是「编辑得爽」，而是让用户清楚知道自己改了什么、且随时能改回去：画布上每个文字区域三态一眼可辨 —— 蓝框未改动 / 橙框 + 数字角标已改几项 / 红虚线 + 删除线待删除；选中只是同色描边加深，不另起白色选中态（白环在照片上很跳，也会和状态色打架）。因为没有右栏，**改动计数挪到顶部常驻工具条**（Edit Text | N changes ▾ | Cancel | Apply），点开是清单，可跳转、单条撤销与一键清空。**Apply 之后不做任何交互** —— 生成、结果、前后对比那一段真实环境里已经有了，原型只覆盖编辑阶段。字体与字号两个下拉都是自绘弹层（不用原生 select，否则弹的是系统菜单），顶部各带一个 **Custom 自由输入**：字号 8–400、字体可直接敲名字，因为这两个值最终是要交给 AI 重新生图的参数，不该被预设档位限死；自填值不在预设表里时会在列表顶部单独回显并打勾。取色器用 **React Aria ColorPicker**（react-aria-components），版式对齐官方示例：方形 ColorArea + Hue 色相条（带实时角度值）+ Hex 输入，它自带本地化的无障碍标签（屏幕阅读器会报「生机勃勃 红橙色」这种描述）。画布是真实广告图（5 个文字区域的包围盒与原始字号都是从图上逐个量出来的，包围盒是独立字段而不是根据字号推算，改字号不会连带框跑掉），换图只需重量那一张坐标表。边界态：压在产品包装上的文字选中时挂红色提示「改动可能重画包装」。待补（评审时提出、尚未做）：未提交改动关窗拦截、生成失败后保留改动清单、结果只对一部分时按区域重跑、积分消耗前置提示、多选批量改、OCR 漏检的手动框选入口。",
    date: "2026-09-17",
    href: "/prototypes/edit-text",
    version: "归档",
  },
  {
    slug: "launch-emails",
    title: "功能发布邮件",
    desc: "功能上线时群发的 4 封营销邮件，从邮件模板管理里拆出来单独成一个原型 —— 它们和团队通知不是一回事：通知是系统按事件自动发的，这四封是运营选定人群手动群发的，审核链路、发送时机、退订规则全不同，放在一起评审容易把规则弄混。四封分别是 Seedance 2.5 的「上线预热」与「正式上线」（这两封已实际发出，带「已上线」徐章）、Asset Library 上线、Seed-Audio 1.0 上线。版式对齐 BytePlus 的发布邮件：顶部主视觉（预热 COMING SOON / 上线 NOW LIVE）、高亮标题 + 品牌色小标、三条带橙色条的卖点、Try it free 信息框、主 CTA + 次级链接、What Creators Are Building 四宫格、落款与 P.S.，标题全部落在「一条 prompt 出一支视频广告」的广告向表达上。Asset Library 与 Seed-Audio 两封没有现成字标素材，主视觉改用纯文字字标 + tagline：Asset Library 讲「跨 session 自动归档 + 自主上传 + 批量下载 + 回溯模型参数」，Seed-Audio 1.0 讲「脚本转配音 + 音色库与语速语调控制 + Agent 与 Canvas 双入口 + 字幕导出」。**每封一个独立路由**(`/launch-emails/<id>`)，单封链接可直接发给开发或市场；支持「示例数据 / 显示变量」切换与一键复制纯文本文案，与团队通知那边共用同一个渲染组件，改版式两边同步生效。",
    date: "2026-09-17",
    href: "/prototypes/launch-emails",
    version: "邮件",
  },
  {
    slug: "agent-llm-picker",
    title: "Agent 输入框 · LLM 模型选择",
    desc: "在 Marketing Agent 的输入框里，把驱动 Agent 思考的大语言模型开放给用户自己挑。复刻的是真实的 agent composer：左下角 ＋、Marketing Agent（创作类型）、Auto（图像/视频模型设置）、Web Explore 四个控件一字未动，右下角字数计数 0 / 4000 也在。新增的只是 Create 按钮左边那枚 LLM 模型切换器 —— 无边框、无底色的淡灰字，存在感刻意压在左下角那排带描边的控件之下。列表版式对齐 Claude 产品里的模型切换器：每行带厂商 logo，每行只有模型名 + 一行短描述（For your toughest challenges / Fastest for quick answers 这种一眼看懂的句式）+ 右侧橙色选中勾，右对齐弹出。列表是 10 个模型，从 OpenRouter 上当前在跑的商用模型里逐条挑出来的，不是把 API 文档搬进来，也不放会被弃用的 preview 版 —— Google（Gemini 3.8 Flash 默认 / 3.5 Flash-Lite 最快 / 3.1 Flash-Lite 轻任务最省 / 2.5 Flash-Lite 批量最便宜）、OpenAI（GPT-6 Astra 最强 agent / GPT-5.6 Luna 稳妥跑量）、Anthropic（Claude Fable 5.1 最强文案 / Claude Opus 5 复杂策略）、xAI（Grok 4.6 追热点，实时社媒语料别家替代不了）、Qwen（Qwen3.8 Max 智能分并列第一但价格只要 GPT-6 Astra 五分之一）。三条规则：① 只有 Marketing Agent 背后才有在思考的 Agent，创作类型换成 Image Gen / Video Gen 时切换器整个消失；② 没有 Claude 那种 High / Medium 推理强度档位，选完模型就结束；③ 不显示任何价格或积分倍率，成本差异留在后台消化。生图、生视频模型仍归 Auto 面板管 —— LLM 决定 Agent 怎么想，Model Settings 决定最后用什么画。",
    date: "2026-09-17",
    href: "/prototypes/agent-llm-picker",
    version: "v1.10",
  },
  {
    slug: "blog",
    title: "Blog 管理 · Admin CMS + 前台",
    desc: "把 blog 变成配置化的一整套:运营在后台写完、配好、点发布,前台立刻多一篇文章页,不需要为每篇 blog 单独开发。对标 Sanity / Storyblok / Payload 那条 headless CMS 路线 —— 正文用 block 数组建模,前端一个 renderBlock 分发渲染,连 CTA 卡、引用、代码块这些「以前必须开发介入」的富组件也变成可配 block。入口在共享组件 site-header 的 Resources 下拉(原本是一张写着 Coming soon 的空卡,现已填成 Blog / Help Center / Affiliate),改一处,homepage、MCP、seedance-2-5 三个原型同时有了 Blog 入口。页面顶部常驻一条演示切换(「Blog 落地页」/「Blog 发布后台」),两边互跳。① 落地页 /prototypes/blog —— 深色影院底(与仓库里 seedance-2-5 同一张底色),首屏是整幅 Buzz 橙 banner「BuzzVideo Resources」,右半铺自绘的几何纹样(方格骨架 + 格内四枚内缩三角 + 交点菱形)并向左渐隐;下面是 16px 粗体胶囊分类条(选中反白填充、带条目计数)+ 搜索;正文区刻意用四种不同版式避免一排等宽卡片:一条橙色规则线起头的 5/7 非对称头条(标题最大 50px)、中缝竖线分隔的两栏次条、编号 + 细线的紧凑存档行;卡片图即文章的封面图,滚到底自动加载下一批。② 详情页 /prototypes/blog/[slug] —— 一套模板服务所有文章:分类标签 → 标题 → 摘要 → 日期起头(封面图只上卡片和分享预览,不进正文头部)、左侧 sticky 目录(由 heading block 自动生成,点击平滑滚动)、720px 阅读栏宽的区块化正文、标签行、同分类相关文章;未发布的文章从后台预览时顶部挂深色 Preview 状态条。③ Admin /prototypes/blog/admin —— 4 个 KPI(累计发布 / 本月发布 / 草稿 / 归档)、All / Published / Drafts / Archived 四个状态 Tab、分类与作者下拉、标题 slug 搜索、逐行 Edit / Publish / Unpublish / Duplicate / Archive / Delete(破坏性操作走确认弹窗);另有 Blog Categories 一页管分类。新建文章三条路:粘贴 Google Docs、上传 .docx、从空白开始 —— 前两条走 mammoth 解析成 block,导入前弹审阅窗,列出解析出的块数与类型分布,并明说哪些东西没带过来(无 Title 样式、Callout/CTA 在 Docs 无对应物、图片已压缩或跳过);导入是单向的,导完不再与 Docs 同步。编辑器左侧常驻一条区块工具栏,十二种类型(段落 / 标题 / 图 / 列表 / 引用 / Callout / 视频 / CTA 卡 / 分隔线 / 表格 / 参考资料 / 代码)按使用频率排,点一下插到当前选中块之后、没选中则追加到末尾,块与块之间的缝隙 hover 出 + Insert 精确插入;每块带序号与类型标签、选中态用品牌橙描边、可上下移 / 复制 / 删除,按住六点手柄可拖拽重排。图片与封面图支持点选和拖拽上传,canvas 在浏览器端压到长边 1600px;视频块可贴 YouTube / Vimeo 链接(转 nocookie embed)或直传文件(存 IndexedDB,localStorage 放不下)。Write / Preview 双视图即时切换,Preview 的版式与前台文章页逐行对齐。右侧配置面板三段折叠且可独立滚动 —— Publish(状态与发布日只读,发布时间就是点 Publish 的那一刻)、Content(封面图、slug、分类、作者、标签)、SEO(meta title/description 带字数计,外加仿 Google 搜索结果与社交分享卡片两个实时预览,卡片图即封面图)。保存与发布都带按钮 loading 和统一的顶部 toast(成功绿 / 失败红)。后台与前台读同一个 store(localStorage 持久化 + useSyncExternalStore 订阅),所以在后台改标题、加一个 block、点发布,前台立刻跟着变 —— 这就是「配置即上新」要在评审里演示的闭环。演示数据可在控制台敲 __resetBlogDemo() 还原。纯前端 mock,不落库;SEO 标签由客户端写入,真实实现需改服务端渲染,见 docs/superpowers/specs/2026-09-15-blog-seo-交接.md。",
    date: "2026-09-14",
    href: "/prototypes/blog",
    version: "v1.7",
  },
  {
    slug: "tier-badges",
    title: "订阅标签 · 渐变规范",
    desc: "七档订阅标签(Free / Starter / Pro / Ultra / Team / Scale / Enterprise)的视觉规范页:135° 线性渐变、圆角 5px、11px/600、padding 2px 7px。上半部分是色板——每档给标签实物、档位 id、渐变色条与两端 hex(Free 是浅色档,额外加一圈 6% 黑内描边免得贴在白底上没边界);下半部分是「实际场景」,把同一枚标签放进七张账号菜单卡片里,看它挂在用户名后面的真实观感。标签由 team-workspace 的 _shared/plan-badge.tsx 统一提供,身份菜单与这张规范页复用同一个组件,改色值两边同步生效。",
    date: "2026-08-18",
    href: "/prototypes/tier-badges",
    version: "v1.6",
  },
  {
    slug: "team-review",
    pinned: true,
    accent: "violet",
    title: "Team 需求功能列表 · 评审索引",
    desc: "整个团队 / 组织需求的索引 —— 把它摊成一张可逐条走查的清单,给开发、测试、评审共用一个口径。**左侧按用户旅程排,不按功能分类**:起点只有个人账户 → 建团队要去订阅、付款、带着一个已付费团队回来 → 把人拉进来 → 然后是团队设置的全部七个 tab(General / Members 与席位 / Permissions & roles / Credits & usage / Top-up / Billing / Activity log,与产品里设置面板的顺序一一对应)→ 配完之后的日常使用(撞墙与申请回路)→ 通知与邮件 → 最后是客户看不到的我们这一侧(sales 开户、内部用量管控)。共 13 个阶段、34 条功能,列表项带实现状态图标(已打通 / 部分实现 / 尚未实现)与缺口计数徽章,支持按功能名或边界状态文案搜索,以及「只看有缺口 / 待决策的」一键过滤。右侧是单条功能的评审面板:一句话讲清它解决谁的什么问题,下面是编号的「边界状态与规则」逐条清单(测试可以直接当用例走),再下面是「在原型里打开」——每个链接都通过 URL 参数把演示状态一次带进去(团队 / 角色 / 额度档位 / 席位 / 自动充值),比如「席位用尽 · Member」直接落到 per-seat 团队下 Member 视角额度耗尽的首页,「分配额度满 · Enterprise」落到共享池那套模型,不用再去底部演示条上手动切几个下拉;最后是琥珀色的「缺口 / 待决策」区块,诚实列出还没做或还没定的事(降档没有「待生效变更」状态所以无从取消、月付↔年付切换、付款失败的 dunning 链路、税号与账单地址、org-members 与 team-workspace 仍是两套数据等)。清单本身即需求文档,状态徽章不美化。",
    date: "2026-08-17",
    href: "/prototypes/team-review",
    version: "v1.6",
  },
  {
    slug: "admin-portal",
    title: "Admin Portal · Enterprise 開戶",
    desc: "sales 给企业客户开户的内部后台 —— 补上原型里一直空着的那一步:Enterprise 不走自助购买(定价页只有 Contact Sales),所以「一个 Enterprise 组织是怎么诞生的」此前没有落地页面。左侧是开户表单:公司名与 owner 邮箱(owner 收发票)→ 三档选择(E1 Team 5 席 / E2 Growth 15 席 / E3 Studio 25 席起,数值取自 rate card v1.6 第 8 节校正版:月度池额度 84,500 / 253,500 / 422,500,年付月价 $799 / $2,399 / $3,999 起),每档卡片直接把「同席位数的 Scale 要多少钱、给多少额度」和溢价百分比印在下面 → 席位加购(单价 $59 / $49 / $39,加购上限 +5 / +10 / 不设限,也就是升档斜坡)→ 池额度可在档位基准上谈(合同措辞必须写 up to X credits/month,未用完部分作废)→ pour-over、SSO / SAML、审计日志开关。右侧是常驻的对客口径面板:改任何一个数,立刻重算年费总额、每席位等效额度、相对同席位 Scale 的溢价百分比与毛利率(成本按 $0.00263/credit),溢价低于 20% 或毛利低于 60% 转红。池额度若低于同席位 Scale 的额度,表单里直接弹红字警告 —— 采购拉个表就能算出「付更多钱拿更少额度」,这是 30 Jul 方案被推翻的原因,sales 在开户时就该看见。底部常驻一句对客话术:额度发到组织池、不挂在席位上,所以加购席位不带自带额度,池才是产品。纯前端 mock,不落库。",
    date: "2026-08-19",
    href: "/prototypes/admin-portal",
    version: "v1.6",
  },
  {
    slug: "org-members",
    title: "組織成員用量管理 · Org Admin",
    desc: "Enterprise 组织的成员管理视图 —— 不是内部专用后台:PressLogic 只是其中一个组织(用自己的产品管自己人),客户组织用同一套界面。唯一分内外的是成本换算率:顶部组织切换器切到 internal 组织时 $ 列走我们的 COGS($0.00263/credit,徽章标 Internal · shows our cost),切到客户组织时自动换成该组织的有效单价(合同月费 ÷ 月度池额度,KPI 名从 Real cost 变 Spend),我们的成本结构不会漏给客户;换算口径以一句话常驻在标题下,免得看的人不知道这个数是成本还是售价。审计能力(看某人具体生成了什么)按 Enterprise 档位开放,自 E2 起。域名自动加入弹窗带「入组织必须同时拿到组织默认额度」这条约束 —— 没有它,自动加入等于给每个新人开一个无上限钱包。以下为原有能力:一张表看完所有有权限的成员,重点是 credits 之外多一列真实现金成本。Members 列表顶部 6 个 KPI(席位 / 当期活跃 / credits 消耗 / 真实成本 / 产出量 / 单条视频成本,均带环比),主表逐人给出部门角色、状态、月度额度使用进度条、当期 credits 与美元成本、视频与图片产出数、单条成本、28 格日耗迷你柱图、最后活跃时间;支持 5 档期间切换(近 7 天 / 近 30 天 / 上月 / 本月 / 全部)、7 列表头排序、部门与状态下拉筛选、姓名邮箱实时搜索,下方接「按部门支出」条形图与「Attention needed」自动告警面板(超预算 / 逼近 80% / 零使用席位 / 单条成本超中位数 1.8 倍 / 3 次以上失败)。点行进成员详情:5 个 KPI + 日耗柱图(橙=成功、琥珀=失败仍计费)+ 月度额度面板,下接 4 个 Tab——Generations 缩略图库(可按 All / Video / Image / Agent 二级筛选,每张给 prompt、模型、项目码、credits 与美元)、Canvases 会话表(渲染次数 vs 保留视频数的效率读数)、By project tag、Credit transactions 流水。Project Tags 页把成本按客户项目码归集,供财务分摊。Adjust budget 弹窗是真能改的:保存后该成员的进度条、override 徽章、超预算计数与告警面板全部实时联动;Invite / Grant credits / Export 三个弹窗保持展示态。数据为种子伪随机生成的 150 天用量,完全确定性。",
    date: "2026-08-17",
    href: "/prototypes/org-members",
    version: "v1.8",
  },
  {
    slug: "promo-campaigns",
    title: "首页弹窗管理 · 活动/上新 + 定价页",
    desc: "首页弹窗的统一管理后台。弹窗分三种类型,各有固定格式:**活动类**(限时加赠 credits,带定价页横幅与倒计时)、**模型上新**、**功能上新**(通知类,只讲上了什么,不挂促销字段)。Admin(/promo-campaigns/admin)是弹窗列表 + 详情页:列表按 Live / Scheduled / Ended / Draft 分 Tab,每行给出类型徽章、力度、优先级、起止时间、触达位与状态,并标出「当前真正会弹的是哪个」;点任一行进入详情页(不是弹窗向导),Basics / Offer 或 Content / Placement / Review 从上到下排开,右侧预览跟着滚。同时段多个弹窗 live 时一次只弹优先级最高的那个,没弹到的顺延到用户下次进首页 —— 不连着弹、不做轮播。活动类的加赠规则写死为产品原则:永久积分不过期、活动期内每人只赠一次、只有订阅参与、不退款所以不回收。素材按位置分开配:弹窗一张竖图、定价页一张横图、顶部 banner 是细条所以配底色 + 文案 + CTA(文字颜色按底色亮度自动取黑白)。Client 端两页共享同一份配置:首页按类型弹促销弹窗或通知弹窗;定价页顶部显示配图 + 横幅,套餐卡 credits 显示加赠后数值并划掉原值。顶部中文演示条切三个页面,底部演示条切活动场景。纯前端 mock,配置存 localStorage。",
    date: "2026-08-13",
    href: "/prototypes/promo-campaigns/admin",
    version: "v1.8",
  },
  {
    slug: "pricing",
    title: "Pricing · 定价页(Individual + Business)",
    desc: "从外部原型站 prototype-project-five 的 v1.5 抽出来、落进本仓库的定价页,以后改定价直接改这里。顶部 Individual / Business 分组切换 + Monthly / Annual 计费切换(年付 30% OFF)。Individual 为 Free / Starter / Pro / Ultra 四档卡片:划线原价 + 折后价、每月 credits 与「≈ 多少张图 / 多少条视频」换算、Ultra 带 1×/2×/4× 容量滑杆(40% / 50% OFF 档位)、逐档 KEY FEATURES 与 IMAGE / VIDEO MODELS 权益清单。Business 为 Team / Scale / Enterprise 三档,按席位计价(Team 2–9、Scale 5–30 席位步进器),共享积分池 6,900 / 16,900 credits 每席位每月。下方是完整对比矩阵:按模型逐行给出单价(credits/图 或 credits/视频)与各档能产出的数量,再接 FEATURES 行对比;然后是按人群分流的选购引导(Starter / Pro / Ultra / Enterprise 四张卡,各带适用人群与核心能力)与 FAQ 手风琴。右下角 Preview as 角色切换器可模拟 Free / Starter / Pro / Ultra 已登录视角。纯前端 mock。",
    date: "2026-08-12",
    href: "/prototypes/pricing",
    version: "v1.6",
  },
  {
    slug: "about",
    title: "About · 品牌介绍页",
    desc: "BuzzVideo 官网 About 页原型,排版骨架对标 higgsfield.ai/about:近黑底 #0d0d0f、全大写紧排巨标题、强调色用得极省。跳出 design.md 的居中卡片体系(同 affiliate-bold 的换皮做法),品牌只保留橙 #ff5e1a 作唯一强调色;字体换 Archivo 工业 grotesk,900 全大写做标题、400 做正文。刻意剥掉 AI 套路:无 kicker 眉标、无渐变字、无统计磁贴、无等大图标卡网格。自上而下:通栏 Hero(视频满屏 + 压角巨标题 + 单个胶囊 CTA)→ 合作模型区(一句说明 + 两行反向滚动跑马灯,彩色图标 + 品牌名,ByteDance / Google / Nano Banana / Kling / Gemini / ChatGPT / OpenAI 七家)→ What we believe(Our Values 药丸眉标 + 居中标题 + 3×2 卡片,每张卡左上角编号、背后超大淡色图标、文案压底,按 higgsfield 参考图复刻)→ 浅色带 #f2f1ee:两类使用者(药丸眉标 + 居中标题副标题 + 两张等宽卡片,媒体内嵌圆角、清单用小图标)+ 向右出血的 9:16 用例片墙 → 承诺 bento(7/5 + 4/4/4 不等分,无图标)→ Affiliate 段(三步 + 4:5 视频,Apply 跳旗舰 affiliate 原型)→ FAQ 左标题右手风琴 → 橙色通栏收尾。素材复用真实 BuzzVideo CDN 视频(10 支,离屏暂停 + ffmpeg 抽的首帧 poster)。",
    date: "2026-08-12",
    href: "/prototypes/about",
    version: "v1.5",
  },
  {
    slug: "email-templates",
    title: "邮件模板管理 · 团队通知",
    desc: "团队功能会触发的 16 封通知邮件 + 1 封客服人工回信的模板管理台。功能发布的营销邮件已拆到另一个原型（launch-emails）—— 这边全是系统自动发的事务通知，那边是运营手动群发的营销邮件，发件时机、审核链路、退订规则都不一样，混在一起评审容易认错。**每封邮件一个独立路由**(`/emails/<id>`),可以把单封链接直接发给开发;进 `/emails` 直接落到第一封。单封页面左侧是按「成员与权限 / 额度与用量 / 自动充值 / 企业与合同 / 客服与支持」五类分组的导航（带级别色点）,右侧给出该邮件的触发时机、收件人、邮件主题与完整正文渲染。支持「示例数据 / 显示变量」两种模式切换,变量模式高亮所有占位符,一键复制纯文本文案便于交给开发或做本地化。覆盖邀请加入团队、邀请账单联系人、角色变更、被移出团队、Owner 转移(新旧 Owner 各一封)、团队解散、积分池 80%/100% 阈值告警、成员额度 80%/100% 告警、自动充值扣款失败 / 已暂停 / 达月度封顶、企业开户已激活、合同到期提醒。客服类含一封「生成失败道歉 + 补偿」——用户反馈视频生成被误判为敏感内容后 PM 的人工回信:定位到第 4 张参考图触发下游 API 审核、说明生成失败的积分会自动即时退回、两条编号 workaround(换图 / 裁图)、2,000 补偿积分、模型持续升级的承诺、可直接回信的落款。**刻意不用任何高亮块 / 色条 / 信息框**,通篇纯段落,读起来就是一封手打的私人回信,和其余系统通知邮件的版式区分开。",
    date: "2026-08-07",
    href: "/prototypes/emails",
    version: "邮件",
  },
  {
    slug: "team-workspace",
    title: "组织 / 团队 · Client 端",
    desc: "在 Home / Marketing Agent / Canvas / Assets 四个页面上叠加团队(Team)租户层的完整原型。**额度模型分两套,按套餐分叉**:Team / Scale 是 per-seat —— 每席位每月固定 8,900 / 16,900 credits、归该席位本人、不汇成池,同事没用完的借不到、管理员也不能在人之间分配,额度不够只能给这个席位单独买 top-up 或升档;Enterprise 才是 pool —— 整个组织一个共享池,管理员按人分配额度(soft / hard cap),未分配额度可开 pour-over 回流,并独占 SSO / 审计日志 / 池级自动充值。价格与额度对齐 (v1.6)/pricing 的 business.ts。演示团队四个:个人账户(Free)、PressLogic Growth(Scale)、Beauty Squad(Team,当前用户是 Member 且席位快用满)、Atlas Media Group(Enterprise,共享池 + 按人分配)。顶栏 credits 胶囊与下拉面板按模型换读数与文案(「Your seat」vs「shared pool」);撞墙横幅四态,per-seat 明说「同事的额度不能转给你」。Team Settings 全屏弹窗分 General / Members / Permissions & roles / Credits & usage / Top-up / Billing / Activity log:权限矩阵可编辑(结构性权限上锁、防提权),Members 页 per-seat 显示「席位额度 · 已用 · Top up」、Enterprise 显示可编辑的分配额度,Top-up 弹窗 per-seat 必须选给哪个席位、Enterprise 可选充池或充人。**移除成员必须在同一步指定画布继承人** —— 画布仅创建者可编辑、成员只读,人一走作品就无人能改,所以移除走独立弹窗选继承人(默认 Owner,Billing Admin 不可当继承人),继承后卡片作者换成继承人并标 (inherited),支持连环继承。Canvas 分 My Projects / Team Projects 双区,资产库分 My Assets / Team Assets 双区,都支持 private→team 发布。Marketing Agent 会话保持全 private 不共享。另含邮件邀请落地页(已登录/未注册/席位已满三态)。顶部中文演示控制条可切团队(含 Enterprise)、角色、席位与额度状态,档位按模型自动增减。纯前端 mock。",
    date: "2026-08-05",
    href: "/prototypes/team-workspace/home",
    version: "v1.6",
  },
  {
    slug: "seedance-2-5-waitlist",
    title: "Seedance 2.5 · Waitlist 弹窗",
    desc: "Seedance 2.5 上线前的邮件收集(waitlist)弹窗组件 demo。进页面自动浮现 modal(半透明遮罩 + 背景模糊弱化的 Seedance 2.5 落地页),弹窗顶部是电影感预告 banner(Coming soon 呼吸点 + Seedance 2.5 字标 + 播放钮),主体为一句卖点文案 + Email 输入框(实时格式校验、非法时红字提示)+「I agree to receive launch updates」同意勾选框(未勾选禁用按钮)+ 主 CTA「Notify me at launch」。提交后弹窗原地切换成「You're on the list」成功态(回显邮箱)。关闭后页面中央保留触发按钮可反复打开。刻意去 AI 味:无 sparkles/无满屏渐变字/渐变只留唯一主按钮,产品原生对话框。纯前端 mock。",
    date: "2026-08-03",
    href: "/prototypes/seedance-2-5-waitlist",
    version: "v1.3",
  },
  {
    slug: "audio-generation",
    title: "音频生成 · Agent + Canvas 双场景",
    desc: "TTS 语音配音(对齐豆包 Seed-Audio「音频生成 HTTP」接口)的双场景原型,顶部 tab 切 Agent / Canvas。Agent:对话里请求配音 → agent 回内联音频生成卡片(脚本+音色+进阶参数+波形播放器)。Canvas:点阵画布双击或点 + 弹出 Add Node 菜单,在 Generate Video 下方新增 Generate Audio,点击落一个可拖动的自包含生成节点。共享 VoicePicker(音色 popover 带 mock 试听)/ AdvancedParams(model、语速/音调/音量滑块、format、字幕开关)/ AudioPlayer(mock 波形 + 播放头动画)三组件。纯前端 mock,无真实接口/音频。",
    date: "2026-07-22",
    href: "/prototypes/audio-generation",
    version: "v1.5",
  },
  {
    slug: "workflow-canvas",
    title: "Work Flow + Canvas",
    desc: "Work Flow 与 Canvas 的新页面入口。页面内容待补充。",
    date: "2026-07-22",
    href: "/prototypes/workflow-canvas",
    version: "v1.4",
  },
  {
    slug: "canvas-billing",
    title: "Canvas Billing · 内部成本账单后台",
    desc: "公司内部 admin 成本记录后台原型,参照 BytePlus console「Bill details」,最小统计单位为 Canvas。费用只面向内部核算、不对终端用户展示。顶栏 Bill details + 双月历日期范围选择器(默认不选=全部,按 Created 过滤);Total cost 汇总卡随筛选实时重算。主体是一张平铺的生成记录表,每行一条生成记录,列为 Canvas ID / Email / Model / Status(Completed·Processing·Failed 三色徽章)/ Cost(USD)/ Credits / Created / Updated。三个独立搜索框(Email / Canvas ID / Agent ID)+ Resource·Status 两个筛选下拉。Buzz 暖橙 + 干净数据表,纯前端 mock(~52 条记录 / 9 用户 / 3 个月,已排除 storage,税额演示为 $0)。",
    date: "2026-07-20",
    href: "/prototypes/canvas-billing",
    version: "归档",
  },
  {
    slug: "consecutive-video",
    title: "连续视频生成 · Demo",
    desc: "验证 Seedance 2.0「连续视频生成」(BytePlus ModelArk)的极简 demo:上传一张产品图 + 写多段分镜 prompt,点生成后用 return_last_frame 让每段视频的最后一帧作为下一段的首帧、逐段串联,最后在页面播放器里连贯播放。用来评估这种「尾帧接首帧」串联方式的成片连贯度与产品一致性。前端调本地后端生成引擎(localhost:8899)。",
    date: "2026-07-17",
    href: "/prototypes/consecutive-video",
    version: "归档",
  },
  {
    slug: "canvas-templates",
    title: "Canvas · 空白画布 + Workflow Templates",
    desc: "复制自音频生成的 Canvas,但画布初始为空。用户进入后先看到 Workflow Templates 选择器(Video / Image / Text / Audio 四类卡片 + 「Click to quick-create」),点任一卡片快速新建节点进入画布。保留左侧工具栏、双击空白/「+」弹出 Add Node、节点拖动、右侧设置抽屉、「Generate from this node」等原有交互。纯前端 mock。",
    date: "2026-07-29",
    href: "/prototypes/canvas-templates",
    version: "归档",
  },
  {
    slug: "credit-request",
    title: "Credit Request · 积分申请工单",
    desc: "复制自 Homepage,在顶栏 credits 旁加「Request Credits」按钮,点击弹出内部积分申请工单弹窗。字段沿用内部流程:Project ID(Clockify 合约编号)、完整 Project Name、申请 credits 数量、预计产出条数、用途类型(新制作/修改/重跑/超支追加)、超支原因(仅超支追加时出现)、申请人、所属团队(Production/Sales/PM)、BuzzVideo 登入 Email、目前余额。纯前端 mock,提交后 toast 提示、无真实接口。",
    date: "2026-07-29",
    href: "/prototypes/credit-request",
    version: "归档",
  },
  {
    slug: "homepage",
    title: "Homepage · 产品首页",
    desc: "BuzzVideo 产品首页原型：包含模型与功能入口、会员促销、ChatGPT Image 2.0、Seedance 2.0、MCP、Canvas、灵感瀑布流及响应式手机和平板布局。",
    date: "2026-07-14",
    href: "/prototypes/homepage",
    version: "v1.4",
  },
  {
    slug: "marketing-agent-v14",
    title: "Marketing Agent · 页面更新",
    desc: "Marketing Agent V1.4 独立入口：全新的浅色网格与品牌光晕背景、项目管理侧栏、可筛选的创作内容卡片，以及与 Homepage 同步的收起/展开式营销对话框。旧版 Web Search Mission Gallery 继续保留在 V1.3，便于独立查看和对比。",
    date: "2026-07-22",
    href: "/prototypes/marketing-agent-v14",
    version: "v1.4",
  },
  {
    slug: "ad-studio",
    title: "Ad Studio · 功能首页(创作库)",
    desc: "Ad Studio 的产品功能首页(不是落地页):从 Buzz 左侧导航 Canvas 下的「Ad Studio」入口跳脱进入,是一个 light mode 的独立全屏页(与 Buzz 产品体系一致),页面结构为「两张卡片」:左卡是侧边栏(Projects/搜索/项目列表 + 返回 Buzz),右卡是影院墙(顶栏 All team creations / Contact Sales / Upgrade -50% / 账户 + 内容),两卡圆角悬浮在暖白画布上、留间隙,右卡内部滚动。定稿方向 A 影院墙(参考 Sora/Runway 创作库):内嵌 featured showcase 大 banner + Your projects 续作行(带进度) + Trending/Drama/Thriller/Action/Horror/Sci-Fi 分类片墙,海报 hover 放大浮出 播放/加入/logline,点开弹影片详情浮层(Play/Remix into project/Save,Esc 关)。暖白 chrome + 墨色文字 + Buzz 橙作唯一强调色;海报为彩色影像内容,底部 scrim 保证白色片名可读。刻意避 AI 味:无渐变字/无 emoji/单一强调色/主题不翻转。点 Create Project 后右卡内切换成会话页(不跳路由):底部 composer(传产品图 + brief + Image/Video/模型/时长)→ Generate 走生成骨架 → 进入分镜看板 Storyboard:顶部「产品参考 + Consistency locked + Cinematic/16:9/Seed」一致性锁定条,按 Scene 分组的关键帧卡(编号/时长/景别/旁白,hover 可重生/编辑),底部「N shots · 时长 + Generate clips」。演示长视频广告的一致性链路,四阶段贯通(面包屑 Brief›Storyboard›Clips›Export):① composer 传产品图+brief → ② Storyboard 分镜看板(锁参考/风格 + 按场关键帧)→ ③ Clip timeline 渲染队列(逐镜 queued/rendering %/ready 交错动画 + 单镜重生 + 全部就绪才可合成)→ ④ Assembly 时间线编辑器(预览播放器 + Video/Audio/Text 三轨按时长对齐 + 播放头 + Export)。另有第二条生成路径:composer 顶部「Storyboard / Consecutive」模式切换,Consecutive 锁 Seedance 2.0(专属),写一句概念 → AI 拆成 5s beat 列表(可增删改)→ 首尾帧链式续拍(顺序渲染,每段「last frame becomes the next first frame」)→ 同一 Assembly 合成。全程暗色单一橙色强调、无渐变字/无 emoji。",
    date: "2026-07-10",
    href: "/prototypes/ad-studio",
    version: "归档",
  },
  {
    slug: "mcp",
    title: "BuzzVideo MCP · 落地页(对标 ImagineArt)",
    desc: "2026-12-08 整页照 imagine.art/mcp 重做，全深色：首屏是客户端切换(Claude / ChatGPT / Grok Bot)+ 标题 + Connect / How to connect 按钮 + 连接地址，背景是代码画的星球地平线光晕，颜色跟着选中的客户端变(暖橙 / 冷青 / 银白);原来的三栏接入步骤收进「How to connect?」弹窗。往下是功能轮播(中间大卡播成片、左右露半张，带 Try in Claude 和 Copy prompt)、Use Cases(读 MCP Skills 的 26 条，分类 + 搜索，点进 Skill 详情页)、模型拼图、深色 FAQ 和页脚。Grok Bot 的插件 ID 待开发提供。",
    date: "2026-07-08",
    href: "/prototypes/mcp",
    version: "v1.12",
  },
  {
    slug: "admin-cost-console",
    title: "Admin 成本后台 · Cost Console",
    desc: "PressLogic 内部 admin 原型:按用户名/邮箱/日期搜索账户,下钻「用户 → 项目 → task」三层,看每个 image/video/canvas/agent 的真实美元成本($)。顶部汇总条显示总成本/用户数/task 数/Top3 最烧钱用户;用户详情按项目分组、展开看单个 task 的模型/参数/单价,类型筛选贯穿两层。纯前端 mock,同页切换列表/详情。",
    date: "2026-07-06",
    href: "/prototypes/admin-cost-console",
    version: "归档",
  },
  {
    slug: "upgrade-model-guidance",
    title: "升级引导 · 生成结果 Upsell",
    desc: "Marketing Agent 生成结果后的升级 upsell 引导。用户在对话里确认 route → agent 用免费模型(Seedream 5.0 lite)生成 4 张 1:1 图 → 图片下方一句克制的灰色提示引导升级换更高质量模型:「Upgrade to generate higher quality and more accurate text rendering image.」+ 品牌橙色 Upgrade 文本链接。刻意去掉 sparkles / 渐变按钮 / 药丸卡等 AI 模板感,做成产品原生的安静 nudge。",
    date: "2026-07-03",
    href: "/prototypes/upgrade-model-guidance",
    version: "v1.14.8",
  },
  {
    slug: "seedance-2-5",
    title: "Seedance 2.5 · SEO 落地页",
    desc: "复刻 Dreamina Seedance 2.5 AI 视频生成器 SEO 落地页:结构与文案 1:1 还原(Hero/四大功能/收益/用例/三步上手/创作者证言/FAQ/更多工具/更多模型/结尾视频墙),换上 Buzz 橙高级感视觉——招牌渐变、圆润卡片、视频自动播放展示、影院级首屏。整页统一暖橙体系,避免 AI 模板感。",
    date: "2026-06-25",
    href: "/prototypes/seedance-2-5",
    version: "v1.3",
  },
  {
    slug: "pricing-plan",
    title: "Pricing Plan",
    desc: "定价方案原型(外部链接,点击在新标签页打开)。",
    date: "2026-06-23",
    href: "https://prototype-project-five.vercel.app/v1.2",
    version: "v1.2",
    external: true,
  },
  {
    slug: "affiliate-bold",
    title: "Affiliate 落地页 · 重新设计",
    desc: "旗舰 affiliate 页的重新设计 B 版:跳出 design.md 品牌体系,深色影院级编辑风——Bricolage 编辑体巨型字、视频跑马灯主导首屏、橙色作唯一强调色、编号大列表 How it works、深色玻璃计算器、横向滚动证言。与 rebuild 版对比挑选。",
    date: "2026-06-23",
    href: "/prototypes/affiliate-bold",
    version: "v1.3",
  },
  {
    slug: "asset-library",
    title: "Asset Library · 历史记录",
    desc: "Gemini 式的独立资产模组(左侧导航入口之一)。把跨 session 生成 + 用户上传的素材聚成等大网格,按日期分组,一级 Tab 分 All/Images/Videos/Audio/PDF。管理工具条含 Upload 入口、排序(Newest/Oldest)、批量多选(下载/取消)、筛选(来源:全部/AI 生成/用户上传)。图片直接展示、视频 hover 自动播放、点卡弹详情(大图/播放器 + Model config 键值块 + 下载/回到 session/重新生成)。空状态有扇形预览卡 + Generate。",
    date: "2026-06-15",
    href: "/prototypes/asset-library",
    version: "v1.5",
  },
  {
    slug: "brand-kits",
    title: "Brand Kits · 品牌资产",
    desc: "品牌资产模组(与 Asset Library 同壳、左侧导航另一入口)。卡片网格列出多个品牌(logo 首字母块 + 网站 + voice 描述 + 色板预览)外加「New Brand Kit」。点进编辑态含六字段:Brand logo(上传区)、Brand name、Brand description、Website、Brand color(色块+HEX,可加色)、Brand fonts(标题/正文)。生成时由 marketing agent 自动调用,保证产出统一在品牌调性内。",
    date: "2026-06-15",
    href: "/prototypes/brand-kits",
    version: "归档",
  },
  {
    slug: "starter-guide",
    title: "Starter Guide · 新手引导",
    desc: "Buzz Agent 首页的 6 步新手引导(Web & Mobile):复刻产品外壳(左侧导航 + composer + hero),进页面弹欢迎卡,点「Start the tour」后用聚光灯遮罩 + 气泡逐步高亮 6 个关键操作——① Marketing Agent 选择器 ② Auto 模式 ③ Agent ④ Chat ⑤ Workflows ⑥ Canvas。气泡含步骤计数、进度点、Back/Next/Finish、Skip,支持方向键/Esc。桌面高亮左侧栏,移动端无侧栏改高亮底部 tab bar,聚光灯随目标自动定位。结束弹完成卡,底部有「重新开始」演示按钮。",
    date: "2026-07-03",
    href: "/prototypes/starter-guide",
    version: "归档",
  },
  {
    slug: "marketing-agent-missions",
    title: "Marketing Agent · Web Search Mission Gallery",
    desc: "为 marketing agent 接入 web read/search 能力的 use case 卡库:复刻竞品「Ask anything + 分类 tab + 卡片网格」骨架,套 Buzz 品牌色。37 个 mission 分 Research/Creatives/Ad Launch/Analysis/Automation 五类,需联网的卡片右上角打 🌐 Web Read / 🔍 Web Search 标签,点卡把预设 prompt 填进输入框。",
    date: "2026-06-12",
    href: "/prototypes/marketing-agent-missions",
    version: "v1.3",
  },
  {
    slug: "generation-queue-upsell",
    title: "生成排队 · 升级加速引导",
    desc: "图片/视频生成等待态的升级引导:4 张卡片跑生成动画,非 Ultra 档约 8s 后网格中央浮现升级卡(Fast Lane processing + up to 12 并发),Ultra 纯动画不打扰。含 Free/Starter/Pro/Ultra 套餐切换演示。",
    date: "2026-06-11",
    href: "/prototypes/generation-queue-upsell",
    version: "v1.14.8",
  },
  {
    slug: "credits-topup",
    title: "Credits Top-up(充值)",
    desc: "充值功能嵌进账户设置弹窗(Account / Billing / Usage / Top-up 四 tab),仅对付费用户开放:Free 用户 Top-up tab 仍可见但内容上锁,充值包虚化置后、中央盖一层升级 gate(Need more credits?)把好奇心转成升级转化。身份模型复刻真实订阅页的三个维度——Tier(Free/Starter/Pro/Ultra)× 计费(Monthly/Yearly)× Ultra 容量(×1/×2/×4),演示控制器同样三件套切换,共 11 个身份。主体是一次性 top-up 包(不过期、单价固定 $0.01/credit、故意高于订阅);升级助推按真实定价走价值阶梯:月付档主推「转年付」(单价掉到 ~$0.007 真低于 top-up),年付档主推升一档/扩容(Starter→Pro→Ultra×1→×2→×4),Ultra×4 年付封顶不引导。点 Upgrade 弹 toast 模拟订阅弹窗。Buzz 橙单一口径 + 划线价 + 单价对比让升级明显更划算。",
    date: "2026-06-10",
    href: "/prototypes/credits-topup",
    version: "v1.3",
  },
  {
    slug: "2026-06-09-affiliate",
    title: "Affiliate Program 落地页",
    desc: "完整 affiliate 落地页:50% 佣金 hero、收益计算器、How it works、真实证言、FAQ、结尾 CTA 视频墙。用 Next.js + Tailwind + shadcn/ui 重构。",
    date: "2026-06-09",
    href: "/prototypes/2026-06-09-affiliate",
    version: "v1.3",
  },
  {
    slug: "onboarding",
    title: "Onboarding",
    desc: "PlayAd 广告生成产品的 onboarding 引导流程原型:登录 → 加载 → 多步生成广告。",
    date: "2026-06-04",
    href: "/prototypes/onboarding",
    version: "归档",
  },
];
