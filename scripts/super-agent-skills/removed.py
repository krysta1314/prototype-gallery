# 2026-12-16 Monica 定:技能广场只留非常热门的、常用的和同事的，不要多;分类照即梦「探索 › 技能」那一排。
# 同事的(catalog_team.py)全部保留;市场的(catalog_market.py)只留下面这些，其余原文还在 catalog 里，加回 id 再跑 build.py 就能恢复。
HOT = {  # 热门:即梦使用量 5000 次以上(2026-12-16 重新读取)
    "one-take": 84000, "story-short-director": 62000, "image-to-film": 30000, "viral-remake": 28000, "image-series": 26000,
    "viral-product-short": 21000, "character-design": 20000, "ecom-video-ideas": 16000, "15s-style-engine": 15000, "script-to-film": 14000,
    "micro-expression": 12000, "product-detail-page": 7968, "tiktok-creator-ad": 5554,
}
COMMON = {  # 常用:营销日常要用;后 4 个是娱乐 / 动漫 / 运镜几类里的热门，0 = 没有使用数据
    "tryon-video": 3677, "amazon-listing": 871, "packshot": 0, "poster-design": 0, "brand-identity": 0, "quick-cut-ad": 1195, "long-to-shorts": 0,
    "home-video-realism": 2836, "3d-cartoon": 1709, "street-interview": 772, "camera-moves": 0,
}
USES = {**HOT, **COMMON}
KEEP = set(USES)
# 分类照即梦，一个技能可以在几类里同时出现(即梦也是这样);第一个是主分类，详情里显示它
CATS = {
    "film": "story-short-director one-take image-to-film 15s-style-engine script-to-film micro-expression idea-to-reference home-video-realism",
    "ecom": "product-detail-page amazon-listing packshot tryon-video viral-product-short ecom-video-ideas viral-remake split-screen-compare bundle-promo-post",
    "ads": "quick-cut-ad split-screen-compare image-to-film bundle-promo-post hotel-festive-carousel packshot",
    "general": "image-series viral-remake micro-expression long-to-shorts camera-moves",
    "design": "poster-design brand-identity image-series brand-carousel-rules stat-hook-carousel age-tier-carousel blacklist-carousel self-check-carousel explainer-carousel tech-breakdown-carousel hotel-festive-carousel bundle-promo-post product-detail-page",
    "social": "tiktok-creator-ad viral-remake ecom-video-ideas viral-product-short long-to-shorts seasonal-pain-reel selfie-cam-reel talking-head-reel ig-shooting-plan beauty-launch-caption mascot-social street-interview",
    "fun": "street-interview home-video-realism 3d-cartoon",
    "anime": "character-design 3d-cartoon mascot-social",
    "master": "15s-style-engine image-to-film 3d-cartoon",
    "camera": "camera-moves one-take",
}
CATS = {k: v.split() for k, v in CATS.items()}
MAIN = {"image-to-film": "film", "viral-remake": "social", "viral-product-short": "social", "ecom-video-ideas": "social", "split-screen-compare": "ads", "micro-expression": "film",
        "bundle-promo-post": "ads", "image-series": "general", "street-interview": "fun", "3d-cartoon": "anime", "mascot-social": "social"}
def cats_of(i):
    c = [k for k, v in CATS.items() if i in v]
    assert c, i
    m = MAIN.get(i, c[0]); assert m in c, i
    return [m] + [x for x in c if x != m]
