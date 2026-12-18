# 2026-12-16 Monica 定:技能广场只留非常热门的、常用的和同事的，不要多;分类照即梦「探索 › 技能」那一排。
# 同事的(catalog_team.py)全部保留;市场的(catalog_market.py)只留下面这些，其余原文还在 catalog 里，加回 id 再跑 build.py 就能恢复。
HOT = {  # 热门:即梦使用量 5000 次以上(2026-12-16 重新读取)
    "one-take": 84000, "story-short-director": 62000, "image-to-film": 30000, "viral-remake": 28000, "image-series": 26000,
    "viral-product-short": 21000, "character-design": 20000, "ecom-video-ideas": 16000, "15s-style-engine": 15000, "script-to-film": 14000,
    "product-detail-page": 7968, "tiktok-creator-ad": 5554,
    # 2026-12-18 Monica 要补「最热门的」:即梦热门推荐前列、还没收的 6 个，也进 Trending(科普视频是官方技能，没有使用数据)
    "tech-product-ad": 3590, "realistic-person": 3427, "pop-art-ad": 3198, "runway-short": 3125, "twist-hook-ad": 1995, "science-explainer": 0,
}
COMMON = {  # 12-18 加即梦官方 5 个(不进 Trending)
    "character-voice": 1333, "article-podcast": 16, "drama-dubbing": 9, "fan-blade-outfit": 960, "3d-drama-series": 1078,
  # 常用:营销日常要用;后 4 个是娱乐 / 动漫 / 运镜几类里的热门，0 = 没有使用数据
    "tryon-video": 3677, "amazon-listing": 871, "packshot": 0, "poster-design": 0, "brand-identity": 0, "quick-cut-ad": 1195, "long-to-shorts": 0,
    "3d-cartoon": 1709, "street-interview": 772, "camera-moves": 0,
}
USES = {**HOT, **COMMON}
KEEP = set(USES)
# 分类照即梦，一个技能可以在几类里同时出现(即梦也是这样);第一个是主分类，详情里显示它
CATS = {
    "film": "3d-drama-series runway-short story-short-director one-take image-to-film 15s-style-engine script-to-film idea-to-reference",
    "ecom": "runway-short twist-hook-ad product-detail-page amazon-listing packshot tryon-video viral-product-short ecom-video-ideas viral-remake split-screen-compare bundle-promo-post",
    "ads": "tech-product-ad pop-art-ad twist-hook-ad quick-cut-ad split-screen-compare image-to-film bundle-promo-post hotel-festive-carousel packshot",
    "general": "character-voice drama-dubbing science-explainer realistic-person image-series viral-remake long-to-shorts camera-moves",
    "design": "realistic-person poster-design brand-identity image-series brand-carousel-rules stat-hook-carousel age-tier-carousel blacklist-carousel self-check-carousel explainer-carousel tech-breakdown-carousel hotel-festive-carousel bundle-promo-post product-detail-page",
    "social": "science-explainer article-podcast fan-blade-outfit twist-hook-ad science-explainer tiktok-creator-ad viral-remake ecom-video-ideas viral-product-short long-to-shorts seasonal-pain-reel selfie-cam-reel talking-head-reel ig-shooting-plan beauty-launch-caption mascot-social street-interview",
    "fun": "fan-blade-outfit street-interview 3d-cartoon",
    "anime": "3d-drama-series character-voice character-design 3d-cartoon mascot-social",
    "master": "15s-style-engine image-to-film 3d-cartoon",
}
CATS = {k: v.split() for k, v in CATS.items()}
MAIN = {"image-to-film": "film", "viral-remake": "social", "viral-product-short": "social", "ecom-video-ideas": "social", "split-screen-compare": "ads",
        "bundle-promo-post": "ads", "image-series": "general", "street-interview": "fun", "3d-cartoon": "anime", "mascot-social": "social",
        "runway-short": "ecom", "realistic-person": "design", "twist-hook-ad": "social", "science-explainer": "social",
        "fan-blade-outfit": "fun", "3d-drama-series": "anime", "character-voice": "general", "article-podcast": "social", "drama-dubbing": "general"}
def cats_of(i):
    c = [k for k, v in CATS.items() if i in v]
    assert c, i
    m = MAIN.get(i, c[0]); assert m in c, i
    return [m] + [x for x in c if x != m]

# 置顶：排在最前(Monica 2026-12-18:爆款视频复刻放第一个),不改使用次数
PIN = ["viral-remake", "science-explainer", "story-short-director", "one-take"]  # 12-18 Monica 标的前四个顺序

# 12-18 Monica 第二次划掉「演员微表情导演」(两版封面都不要)，整个技能撤下;加回 HOT 和 CATS 就能恢复
# 12-18 Monica 第二次划掉「真实生活感家庭录像」，整个撤下

# 12-18 Monica:去掉 General Creation，原来里面的技能按她标注重新归类
for _i, _c in {"image-series": "ecom", "character-voice": "social", "drama-dubbing": "social",
               "camera-moves": "social", "long-to-shorts": "social"}.items():
    MAIN[_i] = _c
    if _i not in CATS[_c]: CATS[_c].append(_i)
CATS["general"] = []

# 12-18 Monica:Entertainment 也去掉，两个技能都归社媒
for _i in ("fan-blade-outfit", "street-interview"):
    MAIN[_i] = "social"
    if _i not in CATS["social"]: CATS["social"].append(_i)
CATS["fun"] = []

# 12-18 Monica:吊扇遮挡换装、运镜预设去掉
for _i in ("fan-blade-outfit", "camera-moves"):
    for _v in CATS.values():
        if _i in _v: _v.remove(_i)
    MAIN.pop(_i, None); HOT.pop(_i, None); USES.pop(_i, None)
KEEP = set(USES)
