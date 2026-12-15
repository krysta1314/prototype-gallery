/* 评审场景：每个场景 = 同一个原型的一组初始状态 + 交互说明。左侧菜单按用户旅程排 */

import type { State } from "./store";
import { EXAMPLES, PLANS } from "./data";

export type Scene = { id: string; label: string; init: Partial<State> };
export type Item = { id: string; title: string; scenes: Scene[]; feature: string[]; edge: string[]; refs: string[] };
export type Module = { id: string; name: string; color: string; req: string; items: Item[] };

export const MODULES: Module[] = [
  {
    id: "entry", name: "从首页进入", color: "#2563EB", req: "#104",
    items: [
      {
        id: "home", title: "首页 Studios 与导航",
        scenes: [{ id: "home", label: "首页", init: { route: "home" } }, { id: "home-free", label: "Free 套餐", init: { route: "home", plan: "Free" } }],
        feature: ["外壳、顶栏、首页内容沿用最新的站点导航原型（v1.13 site-nav），只在入口卡片下面加一块 Studios。", "Studios 共 6 个入口：Marketing Studio、Motion Studio、Hybrid Reel Studio、Clone a viral video、3D Studio、Video editor。前两个是新工作室，占大卡。", "顶栏 Studios 菜单同步加上 Marketing Studio、Motion Studio；Hybrid Reel Studio 去掉 Coming soon，可点。", "Clone a viral video 没有独立页面：点击展开底部输入框，并选中这个模式。"],
        edge: ["窗口窄于 1280px 时 Studios 变两列，手机上一列。", "系统开了「减少动态效果」时，卡片只显示封面图，不自动播放。"],
        refs: ["需求 #104「首页 Studios」", "Ryan 原型的首页 Studios 一排"],
      },
      {
        id: "nav", title: "侧边栏与 AI Tools",
        scenes: [
          { id: "nav-tools", label: "AI Tools", init: { route: "tools" } },
          { id: "nav-tool", label: "打开一个工具", init: { route: "aitool", aiTool: "Upscale Video" } },
          { id: "nav-super", label: "Super Agent", init: { route: "super" } },
          { id: "nav-min", label: "收起侧边栏", init: { route: "marketing", navOpen: false } },
        ],
        feature: ["首页以外的所有页面都带侧边栏，内容放在右侧白色面板里，账号条在面板顶部。", "侧边栏照即梦归位：Image、Video、Voiceover、Music、Sound Effects、Avatar 六个带二级菜单的入口收进一个 AI Tools。", "分五组，用分隔线隔开：Home、Super Agent、Canvas、AI Tools；Marketing Studio、Motion Studio、Hybrid Reel Studio、3D Studio；Projects、Assets；Brand Kit、Avatars、Voiceover、Styles & effects；Skills、Connectors、Memory。图标沿用线上产品的。", "AI Tools 一页放下全部工具，分五类：营销与商品、视频、图片、数字人、声音与音乐。分类按钮往下滚时吸顶。", "卡片封面能对比的用前后对比，鼠标移上去扫到「之后」；视频类悬停播放。", "Super Agent 页沿用原来 Marketing Agent 的页面和输入框，只换名字和标题；点 Create 后自动判断做什么，进对应的方案页或工作室。", "点工具进现有的生成页或工具页，提示词照旧预填，侧边栏停在 AI Tools。"],
        edge: ["Product Photography、Video Resize 和 Marketing Studio 里的同名能力重复，只留一张卡。", "营销类工具从 AI Tools 进就亮 AI Tools，从 Marketing Studio 进就亮 Marketing Studio；关闭时回到来处。", "窗口 768–1023px 时侧边栏只剩图标；更窄时藏起来，用左上角菜单按钮打开。"],
        refs: ["Monica 2026-12-15 批注", "即梦网页版：侧边栏与「AI 工具」页"],
      },
      {
        id: "route", title: "输入框自动判断做什么",
        scenes: [
          { id: "route-empty", label: "展开，还没写", init: { route: "home", homeOpen: true } },
          { id: "route-motion", label: "判断成 Motion", init: { route: "home", homeOpen: true, text: EXAMPLES[1] } },
          { id: "route-market", label: "判断成 Marketing", init: { route: "home", homeOpen: true, text: EXAMPLES[2] } },
          { id: "route-clone", label: "贴了链接", init: { route: "home", homeOpen: true, text: EXAMPLES[3] } },
          { id: "route-forced", label: "用户自己改", init: { route: "home", homeOpen: true, text: EXAMPLES[1], forced: "ad" } },
        ],
        feature: ["8 种做法都列出来：创意广告、复制爆款、混合剪辑、长视频剪精华、主题解说、Marketing Studio、Motion Studio、自己剪。", "边写边判断，下面一行说明「按什么做 + 为什么」，对应的按钮同步选中。", "判断顺序：动效词（motion / animation / intro / opener / kinetic）→ 电商词（listing / image set / white background / amazon…）→ 长视频 → 链接 → 用户上传的素材 → 自己剪 → 讲解类 → 其余按创意广告。", "点别的按钮就是手动改，说明变成「you picked it」；点 Choose for me 回到自动判断。", "点 Create 进入对应页面，写好的话和素材一起带过去，这一步不扣积分。"],
        edge: ["既有动效词又有电商词时按动效走，因为动效词更明确。", "什么都没写也没传文件时，Create 置灰，不给判断。", "写了内容之后点输入框外面不收起，避免误以为内容丢了。"],
        refs: ["需求 #104「自动分流」，判断词照 Ryan 原型的规则", "每次都显示理由，是为了判断错时用户知道怎么改"],
      },
      {
        id: "plan", title: "先看方案，再进 Canvas",
        scenes: [
          { id: "plan-ad", label: "创意广告方案", init: { route: "agent", agentMode: "ad", text: EXAMPLES[0] } },
          { id: "plan-clone", label: "复制爆款方案", init: { route: "agent", agentMode: "clone", text: EXAMPLES[3] } },
          { id: "plan-canvas", label: "打开成 Canvas", init: { route: "canvas", cFrom: { title: "Sunlit serum, 15s", back: "agent", nodes: PLANS.ad.beats } } },
        ],
        feature: ["没有独立工作室的 4 种做法共用这一页：先给分镜、每一镜的积分和总价。", "每一镜的描述可以直接改；Change 可以换成别的做法。", "Approve & make 才扣积分；Open in Canvas 把每一镜变成一个节点，未生成的节点不扣费，可以单独生成、删除或一次全做。"],
        edge: ["积分不够时弹窗写明需要多少、现有多少，方案保留。", "Free 能看完整方案，点批准时提示升级。", "制作中可以离开页面，结果会在素材库里。"],
        refs: ["需求 #104「任何方案一键进 Canvas 变节点，未生成不扣费」"],
      },
    ],
  },
  {
    id: "marketing", name: "Marketing Studio", color: "#C2410C", req: "#107",
    items: [
      {
        id: "m-home", title: "输入框和三张卡",
        scenes: [
          { id: "m-home", label: "视频模式", init: { route: "marketing" } },
          { id: "m-image", label: "图片模式", init: { route: "marketing", mMode: "image", mRatio: "1:1", mRes: "2K" } },
          { id: "m-style", label: "选风格", init: { route: "marketing", mDialog: "style" } },
          { id: "m-product", label: "选商品", init: { route: "marketing", mDialog: "product", mProducts: ["serum", "sun"] } },
          { id: "m-avatar", label: "选人物", init: { route: "marketing", mDialog: "avatar" } },
        ],
        feature: ["左边三张卡：Style（14 种）、Product（最多 3 个）、Avatar（可不选）。有商品就能生成，提示词可以留空。", "商品来源三处：Brand Kit、Shopify、自己上传。", "人物分 Avatars / Subjects；Avatars 再分 Official / Mine / Favourites。自己的人物显示授权到期日。", "价格随设置实时变：视频约 8.4 积分/秒，1080p ×1.5，480p ×0.6，带人物 +6；图片一组 4 张 16 积分，4K 为 32。"],
        edge: ["选第 4 个商品时提示最多 3 个，不替换已选的。", "授权过期的人物置灰，点击提示需要续期，不能用于生成。", "商品和提示词都空时 Generate 置灰。"],
        refs: ["需求 #107；版式依据 Ryan 原型（参照即梦营销工作室）"],
      },
      {
        id: "m-make", title: "看方案 → 制作 → 结果",
        scenes: [
          { id: "m-plan", label: "方案待批准", init: { route: "marketing", mJob: "plan" } },
          { id: "m-making", label: "制作中", init: { route: "marketing", mJob: "making" } },
          { id: "m-done", label: "结果", init: { route: "marketing", mJob: "done" } },
          { id: "m-free", label: "Free 点批准", init: { route: "marketing", mJob: "plan", plan: "Free" } },
          { id: "m-low", label: "积分不够", init: { route: "marketing", mJob: "plan", credits: 40 } },
        ],
        feature: ["视频点 Generate 先出 3 镜方案，批准才扣；图片便宜，直接做。", "结果带三项评分（开头、商品露出、品牌一致）。", "后续操作：下载、进编辑器、进 Canvas、保存、再做 3 个开头（126 积分）、换语言（40 积分）。"],
        edge: ["方案里改描述不加价；加镜头或加时长才重新算价。", "制作失败自动重试一次，仍失败则退回积分。", "关掉方案弹窗，设置和已改的描述都保留在输入框。"],
        refs: ["需求 #107「先审批后扣费」"],
      },
      {
        id: "m-agent", title: "Agent 模式",
        scenes: [{ id: "m-agent", label: "Agent 模式", init: { route: "marketing", mMode: "agent" } }, { id: "m-agent-plan", label: "Deep create 方案", init: { route: "marketing", mMode: "agent", mDeep: true, mSkill: "viral", mText: "Make a hook-led 15s ad for my product. Open on something unexpected in the first two seconds.", mJob: "plan" } }],
        feature: ["参数收进一个 Creation settings，模型由 Agent 按镜头挑。", "5 个 Skill：Viral ad video、Ad remake、Element swap、Localize video、Batch ads；点击会填入对应的提示词，可以改。", "Deep create 打开后先比较 3 个创意，再给出选中的那个和理由。", "Plan it 免费，批准制作才扣积分。"],
        edge: ["再点一次已选的 Skill 只取消选中，不清空已改的文字。", "Deep create 会慢一些，方案里说明选择理由。"],
        refs: ["需求 #107「Agent mode / Skills / Deep create」"],
      },
      {
        id: "m-tools", title: "10 个单项工具",
        scenes: [
          { id: "t-set", label: "商品图套装", init: { route: "mtool", tool: "set" } },
          { id: "t-set-done", label: "套装结果", init: { route: "mtool", tool: "set", toolJob: "done" } },
          { id: "t-swap", label: "换商品", init: { route: "mtool", tool: "swap", toolJob: "done" } },
          { id: "t-remake", label: "视频复刻", init: { route: "mtool", tool: "remake" } },
          { id: "t-itrans", label: "图片翻译", init: { route: "mtool", tool: "itrans", toolJob: "done" } },
        ],
        feature: ["10 个工具共用一个页面：左边设置，右边素材库（History / Products / Avatars / Templates）。标题旁的 ⇆ 直接换工具。", "商品图套装可选 9 种图，按张计价（4 积分/张）；选平台后显示该平台的图片要求。", "右边素材库点商品直接用上，点模板进入复刻弹窗。"],
        edge: ["Before / after 必须用用户自己上传的两张照片，我们不编造效果。", "至少保留一种图 / 一种语言，最后一个取消不掉。", "平台图片要求由配置下发，平台规则变了不用发版。"],
        refs: ["需求 #107 的 10 个工具和价格", "平台列表保留 Shopee / Tmall / Taobao / HKTVmall，默认按欧美平台在前"],
      },
      {
        id: "m-wall", title: "作品墙：换成我的商品",
        scenes: [{ id: "m-tpl", label: "视频模板", init: { route: "marketing", mTpl: "dune" } }, { id: "m-tpl2", label: "带人物的模板", init: { route: "marketing", mTpl: "sunsafe" } }],
        feature: ["20 个模板，按 Social / Product showcase / Creative ads / Posters 筛选；悬停播放。", "弹窗左边换商品、换人物、改比例，右边是预览；Switch template 换同类模板。", "Open as canvas 把模板和自己的版本拆成两个节点。"],
        edge: ["模板要商品但没选时 Generate 置灰。", "改了比例后构图会重排，预览显示原比例，提示以成片为准。", "原型没有真的生成：完成后画面仍是原模板，角标示意已换上的商品。"],
        refs: ["需求 #107「作品墙 / Template remake」", "模板名按我们现有素材重新起，保证名字和画面一致"],
      },
    ],
  },
  {
    id: "motion", name: "Motion Studio", color: "#7C3AED", req: "#108",
    items: [
      {
        id: "o-home", title: "挑风格、写内容",
        scenes: [{ id: "o-home", label: "首页", init: { route: "motion" } }, { id: "o-style", label: "已选风格", init: { route: "motion", oStyle: "geo" } }, { id: "o-detail", label: "风格详情", init: { route: "motion", oDetail: "cards" } }],
        feature: ["20 个动效风格，按 Brand marketing / Explainers / Visual effects / Story animation / Other 筛选。", "输入框空着时按 Tab 直接填入示例；选了风格后示例换成该风格的提示词。", "6 条建议点一下就同时填好文字和风格。", "详情里有用法、要准备什么、可复制的提示词、Pro / Standard 两档价格；左右方向键切换。", "Use with Brand Kit 会带上品牌颜色和 logo。"],
        edge: ["没选风格也能做，由系统挑，方案里写明挑了哪个。", "没写内容时 Make it move 置灰。"],
        refs: ["需求 #108；20 个风格的时长和两档价格照需求", "风格预览：11 个用素材库真实成片，9 个用代码绘制，没有花积分；成片结果里除 Geometric opener 外都拿风格样片示意"],
      },
      {
        id: "o-upload", title: "上传自己的风格",
        scenes: [{ id: "o-up1", label: "选视频", init: { route: "motion", oUpload: "pick" } }, { id: "o-up2", label: "读取中", init: { route: "motion", oUpload: "reading" } }, { id: "o-up3", label: "读出结果", init: { route: "motion", oUpload: "ready" } }, { id: "o-up4", label: "已存进 My styles", init: { route: "motion", oMine: true, oStyle: "mine" } }],
        feature: ["上传一条参考视频，读出颜色、字体、动作和节奏，收 6 积分，只收一次。", "可以存进 My styles，同时加进 Brand Kit，之后重复用不再收费。"],
        edge: ["只学风格，不复制画面里的人物、文字和 logo。", "视频短于 5 秒或长于 60 秒时，上传前就提示，不扣积分。"],
        refs: ["需求 #108「Upload a style」"],
      },
      {
        id: "o-make", title: "节拍方案 → 结果",
        scenes: [{ id: "o-plan", label: "方案待批准", init: { route: "motion", oJob: "plan", oStyle: "geo", oText: "Introduce LUMEA Glow Serum in 15 seconds: one drop, 15% vitamin C, visible glow. End on the logo." } }, { id: "o-making", label: "制作中", init: { route: "motion", oJob: "making", oStyle: "geo", oText: "Introduce LUMEA Glow Serum in 15 seconds." } }, { id: "o-done", label: "结果", init: { route: "motion", oJob: "done", oStyle: "geo", oText: "Introduce LUMEA Glow Serum in 15 seconds." } }],
        feature: ["批准前能改每个节拍的内容，也能整套打开成 Canvas。", "结果里每个节拍可以单独重做，8 积分，其余不动。", "还能做成 9:16 和 1:1（6 积分）、存成我的风格、用作 Hybrid Reel Studio 片尾。"],
        edge: ["Free 可以看风格、写内容、看方案，制作从 Starter 开始。", "重做某个节拍时其他按钮锁住，避免重复扣费。"],
        refs: ["需求 #108「Motion plan · approve before spend」"],
      },
    ],
  },
  {
    id: "hybrid", name: "Hybrid Reel Studio", color: "#0B7A2B", req: "#109",
    items: [
      {
        id: "h-clips", title: "上传素材和权限",
        scenes: [{ id: "h-empty", label: "还没上传", init: { route: "hybrid" } }, { id: "h-clips", label: "已上传", init: { route: "hybrid", hClips: true } }, { id: "h-free", label: "Free", init: { route: "hybrid", hClips: true, plan: "Free" } }, { id: "h-expired", label: "套餐过期", init: { route: "hybrid", hClips: true, plan: "Starter", expired: true } }, { id: "h-demo", label: "方案 B：预约演示", init: { route: "hybrid", hClips: true, hSelfServe: false } }],
        feature: ["先报价再分析：读素材 12 积分，点了才扣。", "下面放一条样片，标出哪几镜是真实素材、哪几镜是 AI。", "权限有两种口径，地址加 ?demo=1 可以切：方案 A 从 Starter 起自助使用；方案 B 只给 Enterprise，其余显示 Book a demo。"],
        edge: ["Free 能上传和看样片，按钮写 Upgrade to use my footage。", "套餐过期写 Renew to use my footage，素材保留 30 天。", "素材糊、太暗或看不到商品时，分析后指出是哪一条，不进入分镜。"],
        refs: ["需求 #109 的 v38 提案，方案 A / B 待 Ryan 拍板"],
      },
      {
        id: "h-ask", title: "7 个问题和音色",
        scenes: [{ id: "h-ask", label: "提问", init: { route: "hybrid", hClips: true, hStep: "questions" } }, { id: "h-voice", label: "选音色", init: { route: "hybrid", hClips: true, hStep: "voice" } }],
        feature: ["一次问一题，推荐项排第一，都可以跳过，跳过按推荐来。", "缺的镜头可以多选，勾哪个 AI 才做哪个。", "音色在分镜前就定，能试听，也能上传自己的声音。"],
        edge: ["效果类说法旁边提醒：有依据才用。", "上传的声音只在自己的工作区可用，上传前要确认有使用权。"],
        refs: ["提问卡复用 v1.12 Hybrid Reel Studio Agent 的同一个组件"],
      },
      {
        id: "h-board", title: "三个分镜和价格",
        scenes: [{ id: "h-board", label: "Pro", init: { route: "hybrid", hClips: true, hStep: "boards" } }, { id: "h-board-s", label: "Starter", init: { route: "hybrid", hClips: true, hStep: "boards", plan: "Starter" } }],
        feature: ["三个方案的开头思路不同，每一镜标明是用户的（免费）还是 AI 的（多少积分）。", "Starter 用 Kling 3.0，140 积分一镜；Pro 及以上用 Seedance 2.5，460 积分一镜；配音 5 积分。", "只为 AI 镜头付费，批准时扣一次。"],
        edge: ["用的 AI 镜头越少越便宜，方案卡直接显示总价方便比较。", "积分不够时保留方案，充值回来继续。"],
        refs: ["需求 #109 的模型和单价"],
      },
      {
        id: "h-reel", title: "成片和五种修改",
        scenes: [{ id: "h-making", label: "制作中", init: { route: "hybrid", hClips: true, hStep: "making" } }, { id: "h-done", label: "成片", init: { route: "hybrid", hClips: true, hStep: "done" } }, { id: "h-fix", label: "换一个 AI 镜头", init: { route: "hybrid", hClips: true, hStep: "done", hFix: "shot" } }],
        feature: ["五种修改：换开头、换 AI 镜头、换声音、改字幕、改片尾。每种先写清要不要花积分。", "只重做改到的部分，其余镜头保持不变。", "可以下载，也能进编辑器或 Canvas 继续改。"],
        edge: ["AI 镜头失败自动重试一次，仍失败就退回那一镜的积分，其余照常出片。"],
        refs: ["需求 #109「成片后五种修改」", "成片预览按分镜顺序连播，角标标明 AI / 真实素材"],
      },
    ],
  },
];

export const SCENES: Record<string, Partial<State>> = Object.fromEntries(MODULES.flatMap((m) => m.items.flatMap((i) => i.scenes.map((s) => [s.id, s.init]))));
