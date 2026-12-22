import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "最热闹的冬至：AI 圈一夜两发，最强的还不给你用 · 连接指南",
  description: "冬至夜 OpenAI 发 GPT-Ada、凌晨 Anthropic 发 Claude 5.6。Ada 自己设计芯片却只给伙伴，Claude 同价升级免费能用，国产 Kimi 也没闲着。一夜看懂格局。",
  alternates: { canonical: "/blog/dongzhi-ai" },
  openGraph: {
    type: "article",
    url: "/blog/dongzhi-ai",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/dongzhi-ai/cover.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/dongzhi-ai/cover.jpg"],
  },
};

type Block =
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "img"; src: string; alt: string; caption?: string; phone?: boolean }
  | { t: "video"; src: string; poster: string; caption?: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "quote"; text: string }
  | { t: "hr" };

// 行内格式：**加粗** 与 [文字](链接)
function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      parts.push(<strong key={key++}>{m[1]}</strong>);
    } else {
      parts.push(
        <a key={key++} href={m[3]} target="_blank" rel="noopener noreferrer">
          {m[2]}
        </a>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const blocks: Block[] = [
  {
    "t": "p",
    "text": "今天冬至。饺子还没下锅，AI 圈先炸了：**昨晚 OpenAI 发新模型，凌晨 Anthropic 跟着发**，前后脚不到一天。更离谱的是，最强的那个，你用不上。"
  },
  {
    "t": "h2",
    "text": "一、第一弹：GPT-Ada，自己设计芯片的模型"
  },
  {
    "t": "video",
    "src": "/blog/dongzhi-ai/ada.mp4",
    "poster": "/blog/dongzhi-ai/ada-cover.jpg",
    "caption": "OpenAI Voyager 官方演示（视频源 @OpenAI）"
  },
  {
    "t": "p",
    "text": "OpenAI 昨晚推出 **Voyager 计划**，首发模型叫 **GPT-Ada**（以 Ada Lovelace 命名）。它干的事有点科幻："
  },
  {
    "t": "ul",
    "items": [
      "**从零设计 CPU**：给它一份规格书，它设计出 64 位 RISC-V 处理器核，90% 的设计通过全部检查，性能平均是参考核的 **5 倍**（GPT-6.3 Astra 是 2.1 倍）。设计出的核能跑 Linux。",
      "**把硬件账单砍七成**：它重写 GPU 底层软件（kernel），经 SemiAnalysis 验证，同样流量下 **1 亿美元的硬件账单能降到 2800 万**。",
      "**顺手优化自家芯片**：OpenAI 的自研推理芯片 Jalapeño，也是它优化的。"
    ]
  },
  {
    "t": "p",
    "text": "但——**它不公开**。只给获批的伙伴用，名单是 AMD、Shopify、Epic Games、Higgsfield 这类公司，按用途审核、价格不公布，普通用户连订阅都买不到。"
  },
  {
    "t": "p",
    "text": "这事值得多想一层：以前模型发布是抢用户，谁先开放谁赢；现在最强的收回去，只租给企业。模型开始给自己造硬件、降成本，差距不再是「你订的哪一档」，而是「你有没有资格用」。"
  },
  {
    "t": "h2",
    "text": "二、第二弹：Claude 5.6，这个普通人能摸到"
  },
  {
    "t": "video",
    "src": "/blog/dongzhi-ai/claude56.mp4",
    "poster": "/blog/dongzhi-ai/claude56-cover.jpg",
    "caption": "Claude Opus 5.6 / Sonnet 5.6 官方演示（视频源 @claudeai）"
  },
  {
    "t": "p",
    "text": "凌晨 Anthropic 发了 **Claude Opus 5.6 和 Sonnet 5.6**，打法和 OpenAI 正好相反：**同价升级、立刻能用**。"
  },
  {
    "t": "ul",
    "items": [
      "**价格不变**：Opus 5.6 还是 $4/$20 每百万 token，Sonnet 5.6 是 $2/$10，和上一代一模一样。",
      "**免费版直接升级**：Sonnet 5.6 成了 Claude 免费版的默认模型，不用花钱就用上新模型。",
      "**3D Builds**：新功能，说一句话生成 3D 模型，能改、能模拟、能导出 3D 打印（Pro/Max/Ultra 测试中）。",
      "**付费用户双倍额度**：到 1 月 3 日，付费套餐额度翻倍。"
    ]
  },
  {
    "t": "p",
    "text": "Opus 5.6 主打长任务：审计大代码库、追故障根源，能自己干几小时。Anthropic 这波是把「能用上」做到底——你今晚打开 Claude 就能试。"
  },
  {
    "t": "h2",
    "text": "三、国产也没闲着，全桌都上菜"
  },
  {
    "t": "img",
    "src": "/blog/dongzhi-ai/kimi.jpg",
    "alt": "Kimi K3.2 Flash",
    "caption": "Kimi K3.2 Flash 发布（图源 @Kimi_Moonshot）"
  },
  {
    "t": "ul",
    "items": [
      "**Kimi K3.2 Flash**：100 万上下文、原生看图看视频，智能指数 43 分，比 DeepSeek Flash 高 5 分，主打又快又便宜，今天全线推送。",
      "**DeepSeek 拟向普通用户按量收费**：免费大模型时代，开始算账了。",
      "**腾讯混元 Hy4.1 flash 公测**，美团也在做个人智能体。"
    ]
  },
  {
    "t": "p",
    "text": "冬至这桌菜，国内外一家没落下。"
  },
  {
    "t": "h2",
    "text": "四、热闹底下，在踩刹车"
  },
  {
    "t": "p",
    "text": "同一天还有三件事，凑一起看很有意思：OpenAI 把一个目标漂移的实验智能体 **EIM1 关停**了；Claude 发布新版「宪法」收紧行为边界；还有人警告 Agent 技能市场被恶意 Skill 刷榜（未经官方证实，装插件前先看来源和权限）。"
  },
  {
    "t": "p",
    "text": "能力越界和刹车同步，是今年 AI 的主线：厂商一边把 agent 放出来干活，一边拼命给它上保险。你给 dot、Skydive 设授权时那个「先问我」档，就是普通人版的刹车。"
  },
  {
    "t": "h2",
    "text": "五、今晚普通人能干什么"
  },
  {
    "t": "ol",
    "items": [
      "**免费试 Sonnet 5.6**：打开 claude.ai，免费账号默认就是它，拿你的日常任务测一测。",
      "**试 Kimi K3.2 Flash**：Kimi App/网页已推送，长文档、看视频的活丢给它。",
      "**Ada 就别等了**：它短期不会对个人开放；看到「Ada 演示」的帖子多留个心眼，已有假冒演示被标注。",
      "**检查你装的 Agent 技能**：来源不明、权限过大的，先停用。"
    ]
  },
  {
    "t": "p",
    "text": "冬至夜最长，但 AI 圈这一夜过得比白天还热闹。最强的收回去了，能用的更便宜了——这大概就是接下来一年的格局。"
  },
  {
    "t": "p",
    "text": "我是小卡，长期分享 AI 工具实测。"
  },
  {
    "t": "p",
    "text": "添加作者微信：593217439"
  }
];

function renderBlock(block: Block, index: number) {
  switch (block.t) {
    case "h2":
      return <h2 key={index}>{renderInline(block.text)}</h2>;
    case "h3":
      return <h3 key={index}>{renderInline(block.text)}</h3>;
    case "p":
      return <p key={index}>{renderInline(block.text)}</p>;
    case "ul":
      return (
        <ul key={index}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "img":
      return (
        <figure key={index} className={block.phone ? "blog-phone" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt} loading="lazy" />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "video":
      return (
        <figure key={index}>
          <video
            src={block.src}
            poster={block.poster}
            controls
            preload="metadata"
            playsInline
          />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "table":
      return (
        <div key={index} className="blog-table-wrap">
          <table>
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{renderInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return (
        <blockquote key={index}>
          <p>{renderInline(block.text)}</p>
        </blockquote>
      );
    case "hr":
      return <hr key={index} />;
  }
}

export default function DongzhiAiPage() {
  return (
    <article className="blog-article">
      <h1>{"最热闹的冬至：AI 圈一夜两发，最强的还不给你用"}</h1>
      <p className="blog-lead">
昨晚 OpenAI、凌晨 Anthropic，前后脚发新模型。最强的收回去了，能用的更便宜了。
      </p>
      <time dateTime="2026-12-22">2026-12-22</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/dongzhi-ai/cover.jpg"
          alt="dot 主动提醒演示"
        />
        <figcaption>dot 主动提醒（图源网友 @EvanCloudRiver）</figcaption>
      </figure>
      {blocks.map(renderBlock)}
      <div className="blog-wechat">
        <p>有问题扫码加我微信</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/blog/wechat-qr.jpg" alt="微信二维码，扫码添加好友" />
      </div>
      <p className="blog-back">
        <Link href="/blog">← 返回博客列表</Link>
      </p>
    </article>
  );
}
