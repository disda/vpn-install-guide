import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "Skydive 来了：说话就能让 ChatGPT 操作你的电脑，Plus 免费试 · 连接指南",
  description: "OpenAI Skydive 实测：语音指挥电脑剪视频、处理表格邮件，速度像真人。Plus 每周免费试 1 小时到 1 月 2 日，附开启方法和额度真相。",
  alternates: { canonical: "/blog/skydive" },
  openGraph: {
    type: "article",
    url: "/blog/skydive",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/skydive/cover.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/skydive/cover.jpg"],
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
    "text": "OpenAI 12 月 14 日上线了 **Skydive**：在 ChatGPT 桌面版里，你说话或打字，它直接操作你的电脑——看屏幕、点鼠标、打字、切应用，实时完成。官方一句话：「你说话，Skydive 干活。」"
  },
  {
    "t": "video",
    "src": "/blog/skydive/official.mp4",
    "poster": "/blog/skydive/official.jpg",
    "caption": "官方演示：语音指挥电脑干活（视频源 @OpenAI）"
  },
  {
    "t": "h2",
    "text": "一、它能干什么？真实演示"
  },
  {
    "t": "h3",
    "text": "1. 自动剪视频"
  },
  {
    "t": "video",
    "src": "/blog/skydive/fcp.mp4",
    "poster": "/blog/skydive/fcp.jpg",
    "caption": "让 Skydive 挑素材、导入 Final Cut Pro、剪辑导出（视频源 @Ishansharma7390）"
  },
  {
    "t": "p",
    "text": "有用户让它从下载文件夹挑 B-roll 素材，导入 Final Cut Pro 剪辑并导出，全程不用碰鼠标，评价就两个字：**超快**。"
  },
  {
    "t": "h3",
    "text": "2. 网页、表格、邮件、游戏全包"
  },
  {
    "t": "video",
    "src": "/blog/skydive/dan.mp4",
    "poster": "/blog/skydive/dan.jpg",
    "caption": "提前体验数周的用户演示：浏览网页、处理表格邮件、玩游戏（视频源 @danshipper）"
  },
  {
    "t": "p",
    "text": "提前用了几周的用户说：浏览网页、处理表格、回邮件、甚至玩游戏都行，速度比人还快。以前的电脑操控点一次要等好几秒，Skydive 是实时点击，这才是质变。"
  },
  {
    "t": "h2",
    "text": "二、谁能用？Plus 现在能免费试"
  },
  {
    "t": "ul",
    "items": [
      "**首发**：Mac 版 ChatGPT，Pro 用户（欧洲经济区/英国/瑞士暂未开放）+ Business Premium 全球可用。",
      "**12 月 19 日更新**：Windows 版上线了！而且 **Plus 和 Business Standard 每周可免费试用 1 小时，到 1 月 2 日**。Plus 用户现在就能白嫖体验，别错过窗口。",
      "**开启方法**：更新 ChatGPT 桌面版到最新，侧边栏底部头像旁边点 Skydive 图标，按提示给屏幕录制和辅助功能权限。之后按 Control+Space 随时唤出，说话或打字下指令，Command+D 切换语音/打字。"
    ]
  },
  {
    "t": "h2",
    "text": "三、额度真相：快是真快，烧也是真烧"
  },
  {
    "t": "ul",
    "items": [
      "Pro 100：每周 5 小时",
      "Pro 200：每周 10 小时",
      "Pro 500：每周 25 小时；开最快档只剩 2.7 小时",
      "Business Premium：每周 5 小时"
    ]
  },
  {
    "t": "p",
    "text": "也就是说，$100 的 Pro 一周只能让它干 5 小时活。日常全天候托管不现实，适合把重复的、耗时的操作甩给它。Plus 免费试用的 1 小时，省着点试关键场景。"
  },
  {
    "t": "h2",
    "text": "四、翻车提醒"
  },
  {
    "t": "ul",
    "items": [
      "**Windows 版 bug 还多**：有用户报关闭进程死机、任务中途停止、语音无声、打字发不出。Windows 用户降低预期。",
      "**误点风险**：它能点删除、能点发送。重要文件先备份，发送类操作自己盯着。",
      "**权限要给全**：屏幕录制+辅助功能都得开，不想给权限就别用。"
    ]
  },
  {
    "t": "p",
    "text": "一句话总结：Skydive 是 AI 操作电脑从「能用」到「好用」的分水岭，速度已经像真人。Plus 免费试用到 1 月 2 日，有 Mac 或 Windows 的赶紧试，过了这村就得 Pro 了。"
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

export default function Skydive() {
  return (
    <article className="blog-article">
      <h1>{"Skydive 来了：说话就能让 ChatGPT 操作你的电脑，Plus 免费试"}</h1>
      <p className="blog-lead">
你说话，它操作电脑。剪视频、处理表格邮件速度像真人，Plus 每周免费试 1 小时。
      </p>
      <time dateTime="2026-12-20">2026-12-20</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/skydive/cover.jpg"
          alt="Skydive 官方演示"
        />
        <figcaption>Skydive 官方演示（图源 OpenAI）</figcaption>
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
