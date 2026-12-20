import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "Outlook 令牌号怎么收验证码？取件+避坑一次讲清 · 连接指南",
  description: "买了令牌号收不到验证码？搞懂四段格式、垃圾箱取件、失效排查，附免费在线取件页，1 分钟收到验证码。",
  alternates: { canonical: "/blog/youxiang-qujian" },
  openGraph: {
    type: "article",
    url: "/blog/youxiang-qujian",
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
    "text": "买了 Outlook 令牌号，注册 ChatGPT 时卡在收验证码这一步，是新手最常见的问题。邮箱明明是自己的，为什么验证码就是收不到？"
  },
  {
    "t": "p",
    "text": "这篇把令牌号怎么取件、验证码收不到怎么排查，一次讲清。"
  },
  {
    "t": "h2",
    "text": "一、先搞懂：令牌号是什么"
  },
  {
    "t": "p",
    "text": "你买到的那一长串，一般是这个格式：**邮箱----密码----client_id----refresh_token**，一行一个。它不是让你去 outlook.com 网页登录的，而是给取件工具用的凭证——工具拿 refresh_token 去微软服务器把邮件拉出来，你就能看到验证码。"
  },
  {
    "t": "ul",
    "items": [
      "**别拿它去网页登录**：这类邮箱大多没绑辅助邮箱，网页登录容易触发验证甚至锁号。",
      "**整行保存好**：四段缺一不可，少一段就取不了件。建议存到备忘录或密码管理器里。",
      "**令牌会过期**：refresh_token 有有效期，长期不用可能失效，买了尽快用、尽快换绑自己的邮箱。"
    ]
  },
  {
    "t": "h2",
    "text": "二、怎么取验证码（1 分钟）"
  },
  {
    "t": "ol",
    "items": [
      "打开取件页：https://guide.wepic.top/mail",
      "把整行令牌号粘贴到输入框，点「取最新邮件」。",
      "邮件列表里验证码会大字号标出来，点复制就能用。",
      "没看到验证码？切到「垃圾箱」再取一次——微软经常把验证码邮件扔进垃圾箱，这是最常见的坑。"
    ]
  },
  {
    "t": "p",
    "text": "取过的邮箱会自动存在「我的邮箱」里，下次打开直接点就能取，不用再粘贴。账号只存在你自己浏览器本地，不上传服务器。"
  },
  {
    "t": "h2",
    "text": "三、验证码收不到，按这个顺序排查"
  },
  {
    "t": "ol",
    "items": [
      "**先看垃圾箱**：八成的问题在这。",
      "**等 1–2 分钟再取**：验证码邮件有时延迟，别连点重发，重发太多次会被限流。",
      "**确认令牌号完整**：粘贴时有没有少复制、多了空格，四段分隔符对不对。",
      "**换个网络**：注册和取件尽量用同一个稳定节点，频繁换 IP 容易触发风控。",
      "**令牌失效**：取件直接报错、提示邮箱不对，大概率是令牌过期或邮箱被回收，找卖家售后。"
    ]
  },
  {
    "t": "h2",
    "text": "四、成品号避坑三条"
  },
  {
    "t": "ul",
    "items": [
      "**到手先换绑**：能换成自己邮箱的立刻换，换不了的至少改密码、开两步验证。",
      "**别多人共用**：一个号多台设备异地登录，是封号的头号原因。",
      "**低价离谱的别碰**：价格远低于行情的，多半是黑卡开通或批量注册机号，掉订阅、封号概率高得多。"
    ]
  },
  {
    "t": "p",
    "text": "取件页收藏一下：https://guide.wepic.top/mail ，下次收验证码直接打开就能用。"
  },
  {
    "t": "p",
    "text": "我是小卡，长期分享 AI 工具实测和避坑技巧。"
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

export default function YouxiangQujian() {
  return (
    <article className="blog-article">
      <h1>{"Outlook 令牌号怎么收验证码？取件+避坑一次讲清"}</h1>
      <p className="blog-lead">
令牌号收不到验证码？八成在垃圾箱。取件方法+排查顺序+成品号避坑，一次讲清。
      </p>
      <time dateTime="2026-12-20">2026-12-20</time>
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
