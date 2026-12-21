import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "ChatGPT dot 教程：会主动干活的 AI 助理，Plus 已能用 · 连接指南",
  description: "dot 有自己的云电脑，关机也在后台工作。3 分钟创建、连接邮箱日历、第一天 5 个任务直接复制用，附真实案例和翻车提醒。Plus 已包含。",
  alternates: { canonical: "/blog/chatgpt-dot" },
  openGraph: {
    type: "article",
    url: "/blog/chatgpt-dot",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/dot/cover.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/dot/cover.jpg"],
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
    "text": "ChatGPT 有个功能叫 **dot**，9 月底上线时只有 Pro 能用，**12 月 2 日起 Plus 也能用了，不用额外付费**。它和普通 ChatGPT 最大的区别：普通 ChatGPT 是你问它答，dot 是**主动干活**——有自己的云电脑，关掉电脑它也在后台工作，还会主动提醒你没注意到的事。"
  },
  {
    "t": "p",
    "text": "这篇是教程版：怎么创建、怎么连接、第一天让它干什么，照着做就行。"
  },
  {
    "t": "h2",
    "text": "一、先看它能干什么（真实案例）"
  },
  {
    "t": "img",
    "src": "/blog/dot/evan.jpg",
    "alt": "dot 主动提醒截图",
    "caption": "旅游时被 dot 主动提醒缆车免费时段（图源网友 @EvanCloudRiver）"
  },
  {
    "t": "ul",
    "items": [
      "**主动提醒**：有用户在圣淘沙旅游，dot 突然提醒边上缆车 8:30–11:30 免费，还提醒了信用卡优惠。",
      "**发现行程错误**：有用户记错妻子航班、连接机都改错了，dot 从邮件发现正确时间主动提醒，险些接错人。",
      "**追回退款**：有用户让 dot 审查邮箱，帮追回约 1400 美元。",
      "**自动报销**：提取发票、抓打车收据、打包 PDF、发邮件给 HR，一整套自己跑完。"
    ]
  },
  {
    "t": "h2",
    "text": "二、谁能用"
  },
  {
    "t": "ul",
    "items": [
      "**Plus / Pro / Business 都包含**，不用单独订阅；Free 和 Go 没有。",
      "Plus 是**分批推送**，没看到入口就是还没轮到你的账号，过几天再看，客服也开不了。",
      "dot 有每日工作上限（官方未公布数字，目前临时调高）；它调用 Codex 或高级任务时，计入你的套餐额度池。"
    ]
  },
  {
    "t": "h2",
    "text": "三、创建你的 dot（3 分钟）"
  },
  {
    "t": "ol",
    "items": [
      "**打开入口**：电脑网页版或桌面版访问 chatgpt.com/dots；手机 App 更新到最新版，底部有 dot 标签页。",
      "**创建 dot**：按提示给它起名字、选形象。它会先读取你 ChatGPT 的记忆，了解你的偏好。",
      "**连接应用**：优先连**邮箱和日历**（Gmail / Outlook / iCloud 都行），这是它主动提醒的眼睛；再按需连 Google Drive、Slack 等，一共支持 10000+ 应用。",
      "**设好边界**：重要操作（付款、发邮件）让它先经你批准。连接时仔细看授权范围，不用的别连。"
    ]
  },
  {
    "t": "h2",
    "text": "四、第一天让它干这 5 件事"
  },
  {
    "t": "p",
    "text": "创建完别闲着，直接把下面几句发给它（复制改一改就能用）："
  },
  {
    "t": "ol",
    "items": [
      "「审查我最近一个月的邮件，找出订阅涨价、重复扣费和没处理的退款，列个清单。」",
      "「盯着我的日历和邮件，行程有冲突或航班有变动，提前提醒我。」",
      "「每天早上给我一份简报：今天的日程、重要邮件、需要我处理的事。」",
      "「帮我盯这件商品的价格，降价了提醒我。」（把商品链接发给它）",
      "「把我这周的发票和收据整理成一个 PDF，附汇总表。」"
    ]
  },
  {
    "t": "p",
    "text": "它干活时不用守着：点 dot 的头像能看到它正在处理什么、后台在留意什么，不想让它做的任务随时能停。也可以把邮件抄送给 dot 的专属邮箱，让它跟进处理。"
  },
  {
    "t": "h2",
    "text": "五、翻车提醒"
  },
  {
    "t": "ul",
    "items": [
      "**主动提醒不稳定**：有人一周收到两三次无关消息，也有人觉得很准。提醒太吵就直接告诉它少提醒什么，它会学。",
      "**偶尔失联/前后不一致**：重要事项别只靠它，自己留个备份。",
      "**执行过头**：有人让它清理关注列表，结果被过度取关。删除类操作先让它列清单、你确认了再执行。",
      "**额度不透明**：每日上限说到就到，重度自动化消耗不可预测，别把关键任务全押在它身上。"
    ]
  },
  {
    "t": "p",
    "text": "一句话：dot 是 ChatGPT 从「聊天工具」变成「私人助理」的那一步。Plus 已经包含在套餐里，花 3 分钟创建，先连邮箱日历，让它帮你盯行程和账单。"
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

export default function ChatgptDot() {
  return (
    <article className="blog-article">
      <h1>{"ChatGPT dot 教程：会主动干活的 AI 助理，Plus 已能用"}</h1>
      <p className="blog-lead">
3 分钟创建，连接邮箱日历，第一天 5 个任务直接复制用。Plus 已包含，不用额外付费。
      </p>
      <time dateTime="2026-12-20">2026-12-20</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/dot/cover.jpg"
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
