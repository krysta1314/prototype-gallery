# 指定封面:技能 id → 素材库 id。卡片是 3:2 横图，优先选横图;没写的沿用 skills.json 里已有的封面。
COVER = {
    "drama-dubbing": "4946e105d6",  # 12-18 改成通用视频配音，换掉即梦的短剧配音封面
    "idea-to-reference": "78999bdaf0",  # 12-18 Monica 划掉原来的人像，换成「草图变实拍」
    "3d-cartoon": "8c10343765", "micro-expression": "6eecf9359e", "home-video-realism": "71406080cd", "selfie-cam-reel": "e713a4f569", "quick-cut-ad": "ee76235f5a", "poster-design": "7b7a925380",
    "bundle-promo-post": "d49dea48c3", "stat-hook-carousel": "f912b8a376", "brand-carousel-rules": "34db967680",
    "packshot": "22159254da", "amazon-listing": "f1c4ce08b2", "image-to-film": "43f8e1fd54", "talking-head-reel": "558688bc7d", "15s-style-engine": "172f638d4d",
}
# 竖图裁成横图时对准哪里(CSS object-position)，默认居中
POS = {
    "tryon-video": "50% 24%", "tiktok-creator-ad": "50% 24%", "street-interview": "50% 16%", "long-to-shorts": "50% 16%", "idea-to-reference": "50% 35%",
    "stat-hook-carousel": "50% 4%", "brand-carousel-rules": "50% 22%", "mascot-social": "50% 30%", "ig-shooting-plan": "50% 0%", "poster-design": "50% 0%",
    "blacklist-carousel": "50% 25%", "amazon-listing": "50% 60%", "explainer-carousel": "0% 50%", "age-tier-carousel": "50% 35%", "micro-expression": "50% 30%",
}

# 2026-12-18 Monica:即梦来的技能直接用即梦卡片上的封面(视频传到 BuzzVideo assets,图片和视频首帧放 public/prototypes/super-agent-skills/jimeng/)
# 原件在桌面 SuperAgent-Skill实测/即梦封面/。优先级高于 COVER。
JM = "/prototypes/super-agent-skills/jimeng/"
JIMENG = {
    "3d-cartoon": {"type": "video", "id": "jm-3d-cartoon", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194946335039488.mp4", "poster": JM + "3d-cartoon.jpg"},
    "fan-blade-outfit": {"type": "video", "id": "jm-fan-blade-outfit", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194952278368256.mp4", "poster": JM + "fan-blade-outfit.jpg"},
    "home-video-realism": {"type": "video", "id": "jm-home-video-realism", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194957907124224.mp4", "poster": JM + "home-video-realism.jpg"},
    "image-to-film": {"type": "video", "id": "jm-image-to-film", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194963305193472.mp4", "poster": JM + "image-to-film.jpg"},
    "pop-art-ad": {"type": "video", "id": "jm-pop-art-ad", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194967835041792.mp4", "poster": JM + "pop-art-ad.jpg"},
    "runway-short": {"type": "video", "id": "jm-runway-short", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392194973333774336.mp4", "poster": JM + "runway-short.jpg"},
    "science-explainer": {"type": "video", "id": "jm-science-explainer", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392195137922457600.mp4", "poster": JM + "science-explainer.jpg"},
    "story-short-director": {"type": "video", "id": "jm-story-short-director", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392195142871736320.mp4", "poster": JM + "story-short-director.jpg"},
    "tech-product-ad": {"type": "video", "id": "jm-tech-product-ad", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392195148823453696.mp4", "poster": JM + "tech-product-ad.jpg"},
    "tryon-video": {"type": "video", "id": "jm-tryon-video", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392195154045362176.mp4", "poster": JM + "tryon-video.jpg"},
    "viral-remake": {"type": "video", "id": "jm-viral-remake", "url": "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-18/392195158629736448.mp4", "poster": JM + "viral-remake.jpg"},
    "image-series": {"type": "image", "id": "jm-image-series", "url": JM + "image-series.jpg"},
    "viral-product-short": {"type": "image", "id": "jm-viral-product-short", "url": JM + "viral-product-short.jpg"},
    "realistic-person": {"type": "image", "id": "jm-realistic-person", "url": JM + "realistic-person.jpg"},
    "twist-hook-ad": {"type": "image", "id": "jm-twist-hook-ad", "url": JM + "twist-hook-ad.jpg"},
    "micro-expression": {"type": "image", "id": "jm-micro-expression", "url": JM + "micro-expression.jpg"},
    "ecom-video-ideas": {"type": "image", "id": "jm-ecom-video-ideas", "url": JM + "ecom-video-ideas.jpg"},
    "script-to-film": {"type": "image", "id": "jm-script-to-film", "url": JM + "script-to-film.jpg"},
    "character-design": {"type": "image", "id": "jm-character-design", "url": JM + "character-design.jpg"},
    "character-voice": {"type": "image", "id": "jm-character-voice", "url": JM + "character-voice.jpg"},
    "article-podcast": {"type": "image", "id": "jm-article-podcast", "url": JM + "article-podcast.jpg"},
    "3d-drama-series": {"type": "image", "id": "jm-3d-drama-series", "url": JM + "3d-drama-series.jpg"},
}
