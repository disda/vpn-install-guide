import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "ChatGPT dot 是什么？会主动干活的 AI 助理，Plus 已能用 · 连接指南",
  description: "dot 有自己的云电脑，关机也在后台工作，还会主动提醒行程错误、免费景点、帮追回退款。Plus 已包含不用额外付费，附开启方法和翻车提醒。",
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
    "t": "h2",
    "text": "一、真实用户用它干了什么"
  },
  {
    "t": "h3",
    "text": "1. 旅游时主动提醒免费缆车"
  },
  {
    "t": "img",
    "src": "/blog/dot/evan.jpg",
    "alt": "dot 主动提醒截图",
    "caption": "在圣淘沙被 dot 主动提醒缆车免费时段（图源网友 @EvanCloudRiver）"
  },
  {
    "t": "p",
    "text": "有用户在圣淘沙旅游，dot 突然提醒：边上的缆车早上 8:30–11:30 免费，风景很好。还提醒了他常用信用卡的最新优惠。他的原话：有用的建议基本都是 Dots 主动提供的。"
  },
  {
    "t": "h3",
    "text": "2. 发现你记错了航班"
  },
  {
    "t": "img",
    "src": "/blog/dot/phillip.jpg",
    "alt": "dot 纠正航班截图",
    "caption": "dot 从邮件发现正确航班，险些接错人（图源网友 @Dr_PhillipB）"
  },
  {
    "t": "p",
    "text": "一位用户看错了妻子航班、连接机预订都改错了，dot 从邮件里发现正确航班和时间，主动提醒，险些接错人。还有人被 dot 指出打车目的地航站楼和航班对不上（T1/T2 搞反）。"
  },
  {
    "t": "h3",
    "text": "3. 帮你追回 1400 美元退款"
  },
  {
    "t": "img",
    "src": "/blog/dot/justin.jpg",
    "alt": "dot 追回退款截图",
    "caption": "dot 审查邮件后帮用户追回约 1400 美元（图源网友 @JustinBleuel）"
  },
  {
    "t": "p",
    "text": "有用户把 dot 连上邮箱让它审查，结果它找到问题，帮追回了约 **1400 美元**退款。"
  },
  {
    "t": "h3",
    "text": "4. 自动做报销"
  },
  {
    "t": "p",
    "text": "还有人的 dot 从 Gmail 提取航班发票、用浏览器抓打车收据、找酒店餐饮账单、打包 PDF、发邮件给 HR，还从 Slack 补信息——一整套报销流程自己跑完。"
  },
  {
    "t": "h2",
    "text": "二、dot 到底是什么"
  },
  {
    "t": "ul",
    "items": [
      "**独立云电脑**：有自己的浏览器和工具，你关机它继续干，多任务并行。",
      "**主动型**：连上邮箱、日历后，它会自己发现待办、行程冲突、订阅涨价，主动提醒，不用你开口。",
      "**记性好**：记得你的习惯和偏好，越用越懂你；还能通过 Slack、邮件抄送等方式联系它（它有自己的邮箱地址在陆续开放）。",
      "**能连接 10000+ 应用**：Gmail、Google Drive、Slack、订餐订座、Figma 等，重要操作（付款、发邮件）会先让你批准。"
    ]
  },
  {
    "t": "h2",
    "text": "三、谁能用、怎么开"
  },
  {
    "t": "ul",
    "items": [
      "**Plus / Pro / Business 都包含**，不用单独订阅；Free 和 Go 没有。Plus 是分批推送，没看到就是还没轮到你的账号。",
      "**开启**：网页版或桌面版打开 chatgpt.com/dots，或手机 App 里的 dot 标签页，按提示创建你的 dot，再连接邮箱、日历等应用。",
      "**额度**：dot 有每日工作上限（官方暂未公布数字，目前临时调高）；它调用 Codex 或高级任务时，仍计入你的套餐额度池。"
    ]
  },
  {
    "t": "h2",
    "text": "四、翻车提醒"
  },
  {
    "t": "ul",
    "items": [
      "**主动提醒不稳定**：有人一周收到两三次无关消息，也有人觉得提醒很准，评价分化。",
      "**偶尔失联/前后不一致**：有用户报 dot 一度无响应。",
      "**执行过头**：有人让它清理关注列表，结果被过度取关。给它权限时想清楚，重要操作让它先确认。",
      "**额度不透明**：每日上限说到就到，重度自动化消耗不可预测。"
    ]
  },
  {
    "t": "p",
    "text": "一句话：dot 是 ChatGPT 从「聊天工具」变成「私人助理」的那一步。Plus 已经包含在套餐里，有账号的赶紧去创建，连接邮箱日历，先让它帮你盯行程和账单。"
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
      <h1>{"ChatGPT dot 是什么？会主动干活的 AI 助理，Plus 已能用"}</h1>
      <p className="blog-lead">
有自己的云电脑，关机也在后台干活，还会主动提醒你没注意到的事。Plus 已包含。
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
