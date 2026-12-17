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
    slug: "gpt-6-3-astra",
    title: "GPT-6.3 Astra 炸裂在哪：X 用户实测、额度真相与档位选择",
    date: "2026-12-18",
    excerpt:
      "OpenAI 12 月 11 日发布旗舰模型 GPT-6.3 Astra：原生理解音视频、Persistent mode 单任务跑一整天、Plus 用量给到 3 倍。结合 X 上一周真实用户反馈，讲清能力、额度真相、档位选择与避坑。",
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
