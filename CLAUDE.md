# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 工作约定

- **始终用中文沟通**,所有回复都用中文。
- **产品 UI 文案用英文,演示/解说类辅助文案可用中文**。
  - **属于「真实产品界面」的用户可见文案**(标题、按钮、提示、状态、徽章等)一律英文——产品面向海外。无论 Monica 用中文还是英文描述需求,中文文案都要翻译成英文再落地,不要直接把中文写进产品 UI。
  - **纯粹给演示/解说用的辅助文案**(演示控制标签、页面底部「切换上方套餐查看各状态」这类说明)**可以用中文**,因为它们不属于真实产品的一部分。
  - 沟通(回复)始终用中文。
- **不要自动提交代码**。除非 Monica 明确要求,否则不要执行 `git commit` 或 `git push`。

## 这是什么

Monica(PressLogic PM)的个人原型管理系统。一个 demo 画廊:首页列出所有需求原型卡片,点开进入单个 demo。推到 GitHub 后由 Vercel 自动部署。

> 历史:2026-06 之前是零构建纯静态站(`index.html` + `prototypes.js` + `prototypes/<slug>/index.html`)。现已迁移到 **Next.js**,以便原型能直接复刻进真实生产代码。旧静态版本仍保留在 `main` 分支。

## 技术栈

**Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + lucide-react**,字体 Inter(正文) + Plus Jakarta Sans(标题)。

- 开发:`pnpm dev`(端口 3000)。构建:`pnpm build`。包管理用 **pnpm**。
- 部署:`git push`,Vercel 自动识别 Next.js,无需额外配置(旧 `vercel.json` 已移除)。
- 注意:本仓库用的是 **Next 16**,有 breaking changes(见根目录 `AGENTS.md`),写代码前留意。

## 架构

- **`src/lib/prototypes.ts`** — 唯一数据源,导出 `PROTOTYPES` 数组:`{ slug, title, desc, date, href, version, legacy?, external? }`,以及分类列表 `VERSIONS`。首页据此渲染卡片。
  > `version` 是画廊的筛选分类:`v1.2`–`v1.5` 是产品版本,`邮件` 是与版本并列的专题分类,`归档` 收旧需求。**它是纯数据,和文件夹位置相互独立**——改分类只改这个字段。
  > `platform?: "web" | "app"` 决定原型出现在画廊顶部 **Web / APP** 切换的哪一边,不填视为 `web`。APP 原型用自己的版本线(`APP MVP` → `APP P1` → `APP P2`,见 `APP_VERSIONS`),路由组对应 `(app-mvp)` 这类 ASCII 名。APP 原型的手机屏幕内用 **React Native 组件**编写(`react-native-web` 渲染,`next.config.ts` 里配了别名和 `.web.*` 扩展名),外壳才用 Tailwind —— 见 `buzzvideo-app`。
- **`src/app/page.tsx`** — 画廊首页(client component),读取 `PROTOTYPES`,按 `date` 倒序、支持搜索与按 `version` 筛选。
- **`src/app/prototypes/(<版本>)/<slug>/page.tsx`** — 用 React + Tailwind + shadcn/ui + lucide 实现的原型页(旗舰:`2026-06-09-affiliate`)。原型按版本分装在 **Next.js 路由组**里:`(v1.3)` `(v1.4)` `(v1.5)` `(v1.6)` `(v1.7)` `(archive)`。与版本并列的专题分类也各占一个组,如邮件专题的 `(emails)` —— 组名对应 `prototypes.ts` 的 `version` 字段,不要塞进某个版本组里。
  > **路由组不进 URL**——`(v1.5)/about/page.tsx` 的访问地址仍是 `/prototypes/about`。所以改版本归类只需挪文件夹,链接不会失效。
- **`public/legacy/<slug>/assets/`** — 从早期纯静态 demo 迁移而来的图片/视频等资源,仍被对应 React 页面直接引用(如 playad、affiliate-program 通过 `ASSET_BASE`/`COVER` 指向这里)。旧的独立 `index.html` 已被 React 路由取代并删除。
  > `prototypes.ts` 的 `legacy?: boolean` 字段与首页的 legacy 渲染逻辑保留,但目前**无任何实例**——所有原型都是 React 路由。若将来再塞纯静态 demo,可标 `legacy: true` 并让 `href` 指向 `/legacy/<slug>/index.html`。
- **`src/components/ui/`** — shadcn 组件;`src/app/globals.css` 含 Tailwind 主题 + Buzz 橙色品牌 tokens。

## 加一个新 demo

> **动手前先读根目录 `design.md`**——品牌色、字体、复用样式 token(`gradText`/`ctaBtn`/`kicker`)、圆角阴影间距、交互规范都在那。所有原型按它来,保证视觉统一。
>
> **先分类型(design.md §0.5)**:功能原型(产品界面)必须遵守 **§P 产品 UI 规范**(开发给的 BuzzVideo 设计规范:颜色、字号、五档控件高度、状态写法);落地页 / 营销页按 Monica 给的参考页面设计。

1. 新建 `src/app/prototypes/(<版本>)/<需求名>/page.tsx`(用 shadcn/ui + Tailwind + lucide)。**必须放进对应版本的路由组文件夹**,不要直接扔在 `prototypes/` 根下。slug 直接用需求名即可,**不带日期**;日期单独写进记录的 `date` 字段(首页据此排序)。
2. 在 `src/lib/prototypes.ts` 加一条记录,`href` 指向该路由(**不含路由组**,即 `/prototypes/<需求名>`)。
3. 静态资源放 `public/prototypes/<slug>/`。若是从旧静态 demo 迁移、复用既有图片/视频,资源仍留在 `public/legacy/<slug>/assets/`,页面直接引用即可,无需搬动。

### 路由组的三条硬规矩

2026-08-12 按版本重组目录时踩过的坑,新建或挪动原型时注意:

1. **组名只能用 ASCII**。中文组名(如 `(归档)`)会让 Next.js 直接 500 报 `InvalidCharacterError: Invalid character`——它拿目录路径生成模块标识符,非 ASCII 过不了。所以归档组叫 `(archive)` 而不是 `(归档)`、邮件组叫 `(emails)` 而不是 `(邮件)`;画廊里显示的「归档」中文标签在 `prototypes.ts` 的 `version` 字段里,与文件夹名无关。
2. **挪动原型后,检查相对路径**。页面深了一层,`localFont` 的 `src: "../../fonts/..."`、跨原型的 `from "../<别的原型>/page"` 全部会断。跨组引用要写全组名,例如 `"../../(v1.4)/asset-library/page"`。
3. **一个断掉的 import 会让整个 dev server 大面积 500**,不止那一个页面。所以挪完先跑一遍全路由验证,别只点开一两个页面就以为没事。


4. **别用 Next 的保留文件名当数据文件**。路由段目录里 `layout` / `template` / `loading` / `error` / `not-found` / `default` / `route` 都是特殊文件,Next 会当组件加载。把邮件数据命名成 `template.ts` 会让整段路由 500 报 `Element type is invalid ... got: object`——数据文件叫 `content.ts` / `data.ts` 这类中性名字。

> 挪动后的自检:`npx tsc --noEmit`,再逐个 `fetch` 所有 `href` 确认全是 200。

## 视频库（所有宣传片成片与历史版本）

- 2026-12-02 起并进素材库，是它的第三大类「宣传片 / 成片」：`/prototypes/material-library?tab=films`（旧地址 `/prototypes/video-library` 会跳过去）。组件在 `(video-library)/video-library/Library.tsx`。
- 清单 `library.json` 由 `scripts/video-library/build.py` 扫桌面各工程文件夹生成（来源列表写在 build.py 里），封面存 `public/video-library/posters/`。
- 视频文件放在 **BuzzVideo assets（`assets.presslogic.com`）**，链接记在 `urls.json`（key → url），build.py 据此写进 library.json。
  > 2026-12-03 起不再用 Vercel Blob：免费套餐超额（1.27GB > 1GB）后整个 store 被封，下载和播放全挂（返回 403 `Your store is blocked`）。`upload.mjs` 已废弃，别再跑。
- **上传新成片**：用 BuzzVideo MCP（dev）`create_file_upload` 拿上传地址 → `curl -X PUT` 传文件 → `confirm_file_upload` 拿 `assets.presslogic.com` 链接 → 写进 `urls.json`。注意：上传地址 15 分钟内要确认，否则作废；同时未确认的上传超过 8 个左右会被限流，每批不超过 6 个，传完立即确认；单个文件上限约 100MB，超过的只能先压缩。
- 下载按钮用 GCS 的 `response-content-disposition` 参数强制下载并保留原文件名（`Library.tsx` 的 `dlUrl`）。
- **新成片交付后**：在 build.py 加来源（或放进已扫描的文件夹）→ `python3 scripts/video-library/build.py` → 按上面传文件、填 urls.json → 再跑一次 build.py → 提交 library.json、posters 和 urls.json。

## 素材库（BuzzVideo 生成的图片 / 视频 / 音频）

- 页面 `/prototypes/material-library`（路由组 `(video-library)`，画廊顶部「素材库」切换）。顶部四个分类按这个顺序，地址带 `?tab=`：`video` 视频（默认）、`image` 图片（都是 BuzzVideo 生成的单条素材）、`films` 宣传片 / 成片（Claude 剪辑过的片子，原视频库）、`audio` 音频。和 v1.4 的产品原型 `asset-library` 不是一回事。
- **做页面、教程、视频前先来这里搜能复用的素材，没有再生成**（省 token 和积分）。
- 素材全部用 BuzzVideo 链接（`assets.presslogic.com`）直接渲染，不走 Vercel Blob；图片缩略图走 CDN 缩放。
- 清单 `assets.json` 由 `python3 scripts/material-library/build.py` 生成：扫桌面各工程文件夹和本仓库里出现过的链接（来源列表在脚本的 `ROOTS`）。AIGC 接口生成的素材，链接文件名就是任务 ID，带上 `AIGC_TOKEN=<dev token>` 环境变量跑会反查 prompt / 模型 / 比例 / 时长并缓存到 `tasks-cache.json`（token 不落盘）。
- **生成完素材当场入库（Monica 2026-12-01 要求，别等事后补）**：每次用 BuzzVideo 生成图片 / 视频 / 音频、或上传到 BuzzVideo 拿到链接后，同一轮里就入库：
  - 用 AIGC 接口生成、链接已写进工程文件（state json 等）的：跑 `python3 scripts/material-library/add.py --build`。
  - 用 MCP、画布、上传拿到的链接（不会写进本机文件）：逐个登记 `python3 scripts/material-library/add.py <链接> "<prompt 或说明>" [工程名]`，它会追加到 `imports/added.tsv` 并重建清单。
  - 交付时告诉 Monica 这次入库了几个。账号里的历史素材靠 MCP `list_assets` 整批拉到 `imports/mcp-dev.tsv` / `mcp-uat.tsv`（2026-11-30 拉过一次）。

## 设计文档

- **`design.md`(根目录)** — 视觉/交互设计基线:品牌色、字体、复用样式 token、圆角阴影间距、组件与动效规范。做任何原型前先读它,旗舰页 `2026-06-09-affiliate` 是活样板。
- 需求的 spec 与 plan 存放在 `docs/superpowers/specs/` 和 `docs/superpowers/plans/`,按 `YYYY-MM-DD-<需求名>` 命名,与对应 demo 关联。
