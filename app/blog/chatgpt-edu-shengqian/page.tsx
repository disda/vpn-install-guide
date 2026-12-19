import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "ChatGPT 额度不够用？5 招省下来，Plus 也能用爽 · 连接指南",
  description: "额度合并后 Plus 两三天见底？搞懂什么扣额度、避开旧对话暗坑，关自动提升、默认 Instant、长对话断舍离，5 招把额度省下来。",
  alternates: { canonical: "/blog/chatgpt-edu-shengqian" },
  openGraph: {
    type: "article",
    url: "/blog/chatgpt-edu-shengqian",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/chatgpt-quota/cover.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/chatgpt-quota/cover.jpg"],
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
    "text": "12 月额度合并之后，Plus 用户最常见的感受就一个：**额度见底太快了**。以前 ChatGPT 和 Codex 各算各的，现在共用一个池子，聊着聊着就没了，重置时间还不透明。"
  },
  {
    "t": "p",
    "text": "这篇把额度到底怎么扣、怎么省，一次讲清。都是真实用户这几天实测出来的经验。"
  },
  {
    "t": "h2",
    "text": "一、先搞懂：什么扣额度，什么不扣"
  },
  {
    "t": "ul",
    "items": [
      "**不扣**：Instant 模式的文字聊天不限量，就算带联网搜索、问文件、跑 Python，也不计入共享池。这是官方承诺的安全垫。",
      "**扣共享池**：更高推理档（Medium/High/Ultra）、高级模型、语音、画图，还有 Work / Codex 的重活。",
      "**窗口**：Plus 有 5 小时窗 + 每周窗两个限制，Pro 只有每周窗。有用户实测，一次 Sol High 对话就吃掉 5 小时窗的 16%、周窗的 4%——也就是说 High 档一天用不了几次。"
    ]
  },
  {
    "t": "p",
    "text": "一句话：**日常聊天走 Instant 是免费的，烧额度的是高思考档和重活。**"
  },
  {
    "t": "h2",
    "text": "二、最大的暗坑：旧对话里切 Instant 不算数"
  },
  {
    "t": "p",
    "text": "很多人以为在旧对话里把模型切回 Instant 就不扣了，实测不是这样：在跑过 High 或重任务的旧对话里切 Instant，后台可能仍按旧的高阶路由扣费，周额度瞬间见底。还有人发现 Instant 每条消息悄悄扣约 1% 的 Codex 额度，关掉自动提升也一样，疑似 bug。"
  },
  {
    "t": "img",
    "src": "/blog/chatgpt-quota/instant-quota.jpg",
    "alt": "Instant 聊天悄悄扣 Codex 额度的实测截图",
    "caption": "号称不限量的 Instant，实测在悄悄吃 Codex 额度（图源网友 @NullNekoAI）"
  },
  {
    "t": "p",
    "text": "所以正确姿势是：**想用 Instant，先开一个空白新对话，先选好 Instant 再打字**，不要在旧的高档对话里中途切换。发消息前扫一眼顶部的模型标签，发现跳回高阶或 Work，立刻停手换新对话。"
  },
  {
    "t": "h2",
    "text": "三、省额度五招"
  },
  {
    "t": "ol",
    "items": [
      "**关掉自动提升**：设置 → 通用，关掉「自动提升智能等级」。不然简单问题也会被系统升档，白白扣费。",
      "**默认 Instant，按需升档**：日常问答、查资料、闲聊全走 Instant；深度推理、改文件、写代码才切 Medium / High。GPT-6.3 Astra 的 Medium 档智商已经够用，更高档边际收益很低，Ultra 最耗，慎开。",
      "**长对话断舍离**：一个对话超过约 10 轮，上下文越滚越长，每条消息都更贵。把结论复制出来，开新对话继续。",
      "**一次写清要求**：非 Instant 对话发出去的消息改不了，写错只能追加说明，等于重复烧额度。发之前把要求、格式、限制一次写全。",
      "**盯重置时间**：设置 → Usage 能看剩余和重置。重置前把剩余额度用掉，别浪费；5 小时窗是滚动的，重活尽量错峰，别一口气全堆在同一个窗口。"
    ]
  },
  {
    "t": "h2",
    "text": "四、Plus 还是 Pro，怎么选划算"
  },
  {
    "t": "ul",
    "items": [
      "**轻度用户**（日常聊天+偶尔深度问题）：Plus 够了，Instant 不限量是主力。",
      "**重度写代码/跑 Work**：Plus 的 5 小时窗会经常卡你，要么升 Pro（只有周窗），要么控制档位——Medium 为主，High 只给关键任务。",
      "**别被营销帖忽悠**：什么「不更新 App 就能避开合并」「Plus 已恢复独立额度」，目前都没有可靠证据，别当真。"
    ]
  },
  {
    "t": "p",
    "text": "额度合并是既成事实，省钱的核心就一句：**免费的 Instant 用足，付费的高档用在刀刃上。**"
  },
  {
    "t": "p",
    "text": "我是小卡，长期分享 AI 工具实测和省钱技巧。"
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

export default function ChatgptEduShengqian() {
  return (
    <article className="blog-article">
      <h1>{"ChatGPT 额度不够用？5 招省下来，Plus 也能用爽"}</h1>
      <p className="blog-lead">
额度合并后 Plus 两三天见底？搞懂扣费规则，避开暗坑，5 招把额度省下来。
      </p>
      <time dateTime="2026-12-19">2026-12-19</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/chatgpt-quota/cover.jpg"
          alt="ChatGPT 桌面端界面"
        />
        <figcaption>ChatGPT 桌面端（图源官方应用商店截图）</figcaption>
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
