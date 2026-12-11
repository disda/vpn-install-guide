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
