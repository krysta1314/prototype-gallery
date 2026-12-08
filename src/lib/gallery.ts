import {
  APP_VERSIONS,
  SHIPPED_VERSIONS,
  TAB_OF_VERSION,
  TOP_VERSIONS,
  type Platform,
  type Prototype,
  type Version,
} from "./prototypes";
import MTIMES from "./prototype-mtimes.json";
import { featureOf } from "./features";

/** "shipped" 是二级分组的「全部」:v1.2–v1.6 一起看 */
export type VersionFilter = "all" | "shipped" | Version;

export const platformOf = (p: Prototype): Platform => p.platform ?? TAB_OF_VERSION[p.version] ?? "web";

/** 一级筛选栏:网页版保留原有版本 + 已上线;APP 只有自己的版本线;文档类 / Skill 库没有版本 */
export function versionChips(platform: Platform): VersionFilter[] {
  if (platform === "docs" || platform === "skills" || platform === "videos") return [];
  // APP 也有自己的「归档」(2026-11-11:第一版、第二版收进去，在做的是贴纸风)
  return platform === "app" ? ["all", ...APP_VERSIONS, "归档"] : ["all", ...TOP_VERSIONS, "shipped"];
}

function matchesVersion(p: Prototype, version: VersionFilter): boolean {
  if (version === "all") return true;
  if (version === "shipped") return SHIPPED_VERSIONS.includes(p.version);
  return p.version === version;
}

export function countFor(list: Prototype[], platform: Platform, version: VersionFilter): number {
  return list.filter((p) => platformOf(p) === platform && matchesVersion(p, version)).length;
}

export function filterPrototypes(
  list: Prototype[],
  { platform, version, query }: { platform: Platform; version: VersionFilter; query: string },
): Prototype[] {
  // pinned 在任何筛选下都排最前;其余按最后修改时间从新到旧,同一天保持数组里的顺序
  const ordered = [...list].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || modifiedAt(b).localeCompare(modifiedAt(a)),
  );
  const q = query.trim().toLowerCase();
  return ordered.filter(
    (p) =>
      platformOf(p) === platform &&
      matchesVersion(p, version) &&
      (!q || [p.title, p.desc, p.slug].some((f) => f.toLowerCase().includes(q))),
  );
}

/** 最后修改时间:原型文件夹最后一次 git 提交的日期(scripts/gallery/mtimes.mjs 生成);外链等算不出的退回添加日期 */
export function modifiedAt(p: Prototype): string {
  return (MTIMES as Record<string, string>)[p.slug] ?? p.date;
}

/**
 * 首页按功能分组(分类见 features.ts):置顶的单独一组放最前;
 * 其余组按组里最近一次修改排先后，组内按最后修改时间从新到旧(items 已排好序)。
 */
export function groupByFeature(items: Prototype[]): { key: string; label: string; items: Prototype[] }[] {
  const map = new Map<string, Prototype[]>();
  for (const p of items) {
    const key = p.pinned ? "置顶" : featureOf(p.slug);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(p);
  }
  // Map 保持首次出现的顺序;items 已按修改时间倒序，所以组的先后就是「最近修改」的先后
  return [...map.entries()].map(([key, list]) => ({ key, label: key, items: list }));
}
