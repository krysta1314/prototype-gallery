// YouTube 频道素材(2026-12-01 Monica:视频库里新增 YouTube 分类，放做 YouTube 视频用的素材——主持人、样子、衣服等)。
// 图片压缩后放 public/video-library/youtube/;原图在 ~/Desktop/BuzzVideo教程工程/01-形象/。
// 出镜片段、封面用 BuzzVideo / AIGC 链接直接播。新一期做完，把新的出镜场景、封面、片段加到这里。

const Y = "/video-library/youtube";

export type KitItem = { src: string; label: string; note?: string; kind?: "image" | "cutout" | "video" | "audio"; ratio?: string };
export type KitGroup = { title: string; desc: string; items: KitItem[]; cols?: string };

export const HOST = {
  name: "Chloe",
  summary: "BuzzVideo YouTube 教程的固定出镜主持人(真人写实，2026-11-30 定稿;3D 卡通 Ava 已弃用)。",
  facts: [
    ["长相", "年轻亚裔女生，广告 / 营销行业创意人气质"],
    ["眼镜", "细黑框长方形眼镜"],
    ["发型", "黑棕色及肩层次发 + 空气刘海"],
    ["上衣", "oversized 浅灰细条纹衬衫，袖子挽起"],
    ["下装", "黑色高腰阔腿西裤 + 黑色乐福鞋(全身镜头)"],
    ["首饰", "金色小圈耳环 + 左耳小金钉"],
    ["声音", "Seed Audio 设计的音色(明亮、语速快、有活力，像真人对镜头聊天)，第 2 期起用;第 1 期是克隆 ElevenLabs Jessica 的旧声音"],
  ] as [string, string][],
};

export const KIT: KitGroup[] = [
  {
    title: "主持人定稿 · 5 视图",
    desc: "所有出镜镜头都拿这组图当参考，保持同一张脸、同一身衣服。底图是生成其余视图的源图。",
    cols: "grid-cols-3 sm:grid-cols-6",
    items: [
      { src: `${Y}/host-base.jpg`, label: "底图", note: "其余视图的参考", ratio: "3/4" },
      { src: `${Y}/host-front.jpg`, label: "正脸", ratio: "3/4" },
      { src: `${Y}/host-right.jpg`, label: "右侧", ratio: "3/4" },
      { src: `${Y}/host-left.jpg`, label: "左侧", ratio: "3/4" },
      { src: `${Y}/host-upper.jpg`, label: "上半身 · 说话手势", ratio: "3/4" },
      { src: `${Y}/host-full.jpg`, label: "全身 · 服装", ratio: "3/4" },
    ],
  },
  {
    title: "BuzzVideo 工作室 · 四个机位(第 2 期起)",
    desc: "2026-12-01 定稿，照 Higgsfield 的工作室做：灰墙上顶天立地的深灰 B 标壁画、窗外真实城市。出镜片段拿这几张当参考图;广角讲解那张左边留白，用来叠卡片和成片。",
    cols: "grid-cols-1 sm:grid-cols-2",
    items: [
      { src: `${Y}/studio-wide-present.jpg`, label: "W 广角 3/4 · 讲解", note: "主力，左侧留白叠卡片", ratio: "16/9" },
      { src: `${Y}/studio-wide-think.jpg`, label: "W 广角 3/4 · 思考", ratio: "16/9" },
      { src: `${Y}/studio-front.jpg`, label: "F 正面中景", note: "开场、总结", ratio: "16/9" },
      { src: `${Y}/studio-close.jpg`, label: "C 中近景", note: "强调、反应", ratio: "16/9" },
    ],
  },
  {
    title: "第 1 期场景(已停用)",
    desc: "第 1 期口播用的白天书桌，第 2 期起换成上面的工作室。",
    cols: "grid-cols-1 sm:grid-cols-2",
    items: [
      { src: `${Y}/set-1.jpg`, label: "白天书桌", note: "第 1 期用过", ratio: "16/9" },
      { src: `${Y}/set-2.jpg`, label: "傍晚工作室", note: "没用过", ratio: "16/9" },
    ],
  },
  {
    title: "封面姿势(抠好的透明底)",
    desc: "YouTube 封面「满屏品牌橙」里 Chloe 的贴纸人像，按每期主题选表情。",
    cols: "grid-cols-3",
    items: [
      { src: `${Y}/pose-wow.png`, label: "惊喜 · 双手捧脸", kind: "cutout", ratio: "3/4" },
      { src: `${Y}/pose-point.png`, label: "指向 · 看这里", kind: "cutout", ratio: "3/4" },
      { src: `${Y}/pose-smile.png`, label: "微笑 · 自信", kind: "cutout", ratio: "3/4" },
    ],
  },
  {
    title: "封面 · 每期单独设计",
    desc: "2026-12-01 起不再固定模板：每期照 Higgsfield 对标视频的封面和 Pinterest 参考单独设计，风格要变;Chloe 一律用人物形象定稿图当参考。不放 logo,右下角留给时长。",
    cols: "grid-cols-1 sm:grid-cols-2",
    items: [
      {
        src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/385985581462642688.jpg",
        label: "第 1 期封面 · Make Photos MOVE",
        ratio: "16/9",
      },
      {
        src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-01/386120466059812864.jpg",
        label: "第 2 期封面 · AI UGC LOOKS REAL",
        note: "照 Higgsfield 对标做的实景自拍风，不再用橙底模板",
        ratio: "16/9",
      },
    ],
  },
  {
    title: "出镜片段",
    desc: "Chloe 需要出镜说话时才生成对应片段(Seedance 2.5 + 克隆配音)。第 1 期是通用小手势;第 2 期起每段按秒设计手势、表情和语气。",
    cols: "grid-cols-1 sm:grid-cols-2",
    items: [
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-30/5243887e-0751-4d9e-b703-b684df066608.mp4", label: "第 1 期 · 开场自我介绍", kind: "video", ratio: "16/9" },
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-30/67744d7f-8752-48e7-914c-391ee65b7b1b.mp4", label: "第 1 期 · 结尾预告下一期", kind: "video", ratio: "16/9" },
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/758fa9cb-9b2b-439f-9ab7-5730ad0db8e7.mp4", label: "第 2 期 · 正面 · 自我介绍比 1-2-3", kind: "video", ratio: "16/9" },
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/40d35262-8aea-45b2-a9a0-4f2c0a2f38ee.mp4", label: "第 2 期 · 广角 · 摇手指推眼镜", kind: "video", ratio: "16/9" },
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/e6d81e5f-b1f0-480f-b536-ab98e3c34b85.mp4", label: "第 2 期 · 中近景 · 模仿博主念钩子", kind: "video", ratio: "16/9" },
      { src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-01/f2b33a51-8176-4d2a-b75f-fa93a86246fe.mp4", label: "第 2 期 · 中近景 · 学推销腔", kind: "video", ratio: "16/9" },
    ],
  },
  {
    title: "声音",
    desc: "Chloe 的声音参考音(2026-12-01 换新，第 2 期起所有台词都克隆它)。",
    cols: "grid-cols-1",
    items: [{ src: `${Y}/chloe-voice.mp3`, label: "Chloe 声音 · 参考音 v2", kind: "audio" }],
  },
];
