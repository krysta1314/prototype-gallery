// 给画廊首页算每个原型的「最后修改时间」,写进 src/lib/prototype-mtimes.json(slug → YYYY-MM-DD)。
// 取原型所在文件夹的最后一次 git 提交日期;文件夹里有没提交的改动就算今天(本机时间)。
// 在 predev / prebuild 时自动跑。Vercel 是浅克隆，算出来的日期不准，所以浅克隆时直接跳过，沿用提交进仓库的那份 json。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(root, "src/lib/prototype-mtimes.json");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

try {
  if (git("rev-parse", "--is-shallow-repository") === "true") {
    console.log("[mtimes] 浅克隆，沿用已提交的 prototype-mtimes.json");
    process.exit(0);
  }
} catch {
  console.log("[mtimes] 不是 git 仓库，跳过");
  process.exit(0);
}

const src = readFileSync(path.join(root, "src/lib/prototypes.ts"), "utf8");
// 每条记录里 slug 在 href 之前，按出现顺序配对
const entries = [...src.matchAll(/slug:\s*"([^"]+)"[\s\S]*?href:\s*"([^"]+)"/g)].map((m) => ({ slug: m[1], href: m[2] }));

const protoRoot = path.join(root, "src/app/prototypes");
const groups = readdirSync(protoRoot).filter((d) => d.startsWith("("));

/** href → 仓库里对应的文件或文件夹(相对路径);找不到返回 null */
function locate(href) {
  if (/^https?:/.test(href)) return null;
  const clean = href.split(/[?#]/)[0];
  if (clean.startsWith("/prototypes/")) {
    // 动态路由(如 site/[...slug])找不到完整路径时，逐级往上退到存在的文件夹
    const segs = clean.slice("/prototypes/".length).split("/").filter(Boolean);
    for (let n = segs.length; n > 0; n--) {
      for (const base of [protoRoot, ...groups.map((g) => path.join(protoRoot, g))]) {
        const p = path.join(base, ...segs.slice(0, n));
        if (existsSync(p)) return path.relative(root, p);
      }
    }
    return null;
  }
  const p = path.join(root, "public", clean);
  if (!existsSync(p)) return null;
  // 静态 demo 取它所在的文件夹(public/legacy/<slug>/index.html → 整个文件夹)
  return path.relative(root, clean.endsWith("index.html") ? path.dirname(p) : p);
}

const today = new Date();
const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const result = {};
for (const { slug, href } of entries) {
  const target = locate(href);
  if (!target) continue;
  const dirty = git("status", "--porcelain", "--", target);
  const last = dirty ? todayStr : git("log", "-1", "--format=%cd", "--date=format-local:%Y-%m-%d", "--", target);
  if (last) result[slug] = last;
}

writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
console.log(`[mtimes] 写入 ${Object.keys(result).length}/${entries.length} 条`);
