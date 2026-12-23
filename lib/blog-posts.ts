// 博客文章索引：标题、日期、摘要与原文出处。
export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  sourceLabel: string;
  sourceUrl: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "chatgpt-year-review",
    title: "ChatGPT 也出年终总结了：让它回顾你这一年，还能写封信",
    date: "2026-12-23",
    excerpt:
      "OpenAI 灰度上线 Your Year with ChatGPT，像 Spotify Wrapped 一样回顾你一年的聊天。官方入口怎么触发、没入口怎么办，再加年终信和总结卡片两个玩法，复制就能用。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "dongzhi-ai",
    title: "最热闹的冬至：AI 圈一夜两发，最强的还不给你用",
    date: "2026-12-22",
    excerpt:
      "冬至夜 OpenAI 发 GPT-Ada、凌晨 Anthropic 发 Claude 5.6。Ada 自己设计芯片却只给伙伴，Claude 同价升级免费能用，国产 Kimi 也没闲着。一夜看懂格局。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "chatgpt-dot",
    title: "ChatGPT dot 教程：会主动干活的 AI 助理，Plus 已能用",
    date: "2026-12-20",
    excerpt:
      "dot 有自己的云电脑，关机也在后台工作。3 分钟创建、连接邮箱日历、第一天 5 个任务直接复制用，附真实案例和翻车提醒。Plus 已包含。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "skydive",
    title: "Skydive 来了：说话就能让 ChatGPT 操作你的电脑，Plus 免费试",
    date: "2026-12-20",
    excerpt:
      "OpenAI Skydive 实测：语音指挥电脑剪视频、处理表格邮件，速度像真人。Plus 每周免费试 1 小时到 1 月 2 日，附开启方法和额度真相。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "youxiang-qujian",
    title: "Outlook 令牌号怎么收验证码？取件+避坑一次讲清",
    date: "2026-12-20",
    excerpt:
      "买了令牌号收不到验证码？搞懂四段格式、垃圾箱取件、失效排查，附免费在线取件页，1 分钟收到验证码。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "chatgpt-edu-shengqian",
    title: "ChatGPT 额度不够用？5 招省下来，Plus 也能用爽",
    date: "2026-12-19",
    excerpt:
      "额度合并后 Plus 两三天见底？搞懂什么扣额度、避开旧对话暗坑，关自动提升、默认 Instant、长对话断舍离，5 招把额度省下来。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "muse-jiaocheng",
    title: "Muse 教程：Meta 的 AI 管家有多能干？新手一次看懂",
    date: "2026-12-18",
    excerpt:
      "有云电脑、能打电话订票比价的 AI 管家。注册地区、成品号风险、套餐对比、高手玩法与避坑清单，附真实用户演示。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },

  {
    slug: "gpt-6-3-astra",
    title: "GPT-6.3 Astra 有多离谱？12 个玩法看傻了",
    date: "2026-12-18",
    excerpt:
      "能直接看视频、听声音的新模型，上线一周被网友玩出花：笔迹识字、眼睛读密码、马赛克破解、圆明园复原、听骰子、动作提示词，12 个最炸案例一次看齐。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "chatgpt-jiaocheng",
    title:
      "ChatGPT 完全使用教程（2026 年 12 月版）：注册、手机端、电脑端、模型选择与套餐对比",
    date: "2026-12-18",
    excerpt:
      "从注册账号、iOS/安卓手机端安装、Windows/Mac 电脑端，到模型怎么选、Free/Go/Plus/Pro 套餐对比、订阅开通避坑，一篇万字长文讲透。内容按 2026 年 12 月官方页面核对。",
    sourceLabel: "本站原创",
    sourceUrl: "",
  },
  {
    slug: "muse-windows-an-zhuang",
    title:
      "手把手教你装 Muse Windows 版！微软商店锁区怎么办？怎么控电脑？从一键改区到桌面实测，一篇讲透！",
    date: "2026-12-16",
    excerpt:
      "微软商店锁区怎么办？国内用户怎么安装？从一键改区、下载安装、账号登录到权限设置、语音快捷键和自动办公实测，一篇带你全部搞定。",
    sourceLabel: "X @zenjiannova",
    sourceUrl: "https://x.com/zenjiannova/status/2133135636446007582",
  },
  {
    slug: "muse-chengpinhao-denglu",
    title: "Muse成品号登录教程",
    date: "2026-10-30",
    excerpt:
      "成品号看这里：打开收到的卡密，到 Muse 官网输入账号发送验证码，再复制接码链接到浏览器打开，1 分钟上手。",
    sourceLabel: "AgentWJ",
    sourceUrl: "https://www.agentwj.com/blog/musejiaocheng-2",
  },
  {
    slug: "muse-denglu-youxiang-huancheng-ziji",
    title: "Muse 成品号登录邮箱换成自己的（图文教程）",
    date: "2026-10-12",
    excerpt:
      "先用卡密里的微软邮箱登录 Muse，再到 Meta Account 里添加并验证自己的邮箱、设为默认，最后删掉旧邮箱，以后直接用自己的邮箱收验证码。",
    sourceLabel: "飞书文档",
    sourceUrl:
      "https://zcndis5qga2e.feishu.cn/docx/X5m1dhZ41oPOM8xvNrkcQKlbnrh",
  },
];
