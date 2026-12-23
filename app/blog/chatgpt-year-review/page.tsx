import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "ChatGPT 也出年终总结了：让它回顾你这一年，还能写封信 · 连接指南",
  description: "OpenAI 灰度上线 Your Year with ChatGPT，像 Spotify Wrapped 一样回顾你一年的聊天。官方入口怎么触发、没入口怎么办，再加年终信和总结卡片两个玩法，复制就能用。",
  alternates: { canonical: "/blog/chatgpt-year-review" },
  openGraph: {
    type: "article",
    url: "/blog/chatgpt-year-review",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/year-review/cover.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/year-review/cover.jpg"],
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
    "text": "网易云有年度听歌报告，Spotify 有 Wrapped，现在 ChatGPT 也来凑热闹了。12 月 21 日前后，OpenAI 开始灰度推出 **Your Year with ChatGPT**——让它翻你这一年的聊天记录，给你做一份专属年终总结。"
  },
  {
    "t": "p",
    "text": "先说清：官方版是**交互式回顾卡片**，不是视频。网上流传的「年终总结视频」大多是第三方工具推广，或者用户自己用提示词让 GPT 生成的。官方卡片里有什么、怎么打开、没入口怎么办，下面一次说清，最后再送两个复制就能用的玩法。"
  },
  {
    "t": "h2",
    "text": "一、官方版长什么样"
  },
  {
    "t": "ul",
    "items": [
      "封面写着 **Your Year with ChatGPT / Let's begin**，点开一页页翻，像 Wrapped 那样",
      "**全年聊天使用情况**：聊了多少、什么主题聊得最多",
      "**聊得最活跃的一天**：哪天你跟它聊到停不下来",
      "**定制像素画**：按你的使用习惯生成一张专属图",
      "**年度奖项**：根据你的用法颁奖，图一乐但很懂你"
    ]
  },
  {
    "t": "p",
    "text": "目前还在灰度，官方账号还没发公告，消息主要来自已经刷到的用户实测。资格、地区、套餐门槛没有确切说明，有人反馈没开记忆就生成不了——这也合理，它靠的就是你的聊天记忆。"
  },
  {
    "t": "img",
    "src": "/blog/year-review/stats.jpg",
    "alt": "Your 2025 chat stats 统计卡",
    "caption": "真实用户晒的统计卡：一年 4.987 万条消息，排进全球前 1%（图 @ChiaraCervetta）",
    "phone": true
  },
  {
    "t": "img",
    "src": "/blog/year-review/award.jpg",
    "alt": "年度奖项卡",
    "caption": "年度奖项卡：The Algorithmic Social Butterfly（图 @ChiaraCervetta）",
    "phone": true
  },
  {
    "t": "video",
    "src": "/blog/year-review/recap.mp4",
    "poster": "/blog/year-review/stats.jpg",
    "caption": "真实用户录屏：51 秒翻完整个年度回顾（视频 @ChiaraCervetta）"
  },
  {
    "t": "h2",
    "text": "二、怎么打开（3 步）"
  },
  {
    "t": "ol",
    "items": [
      "**看首页横幅**：打开 ChatGPT，首页如果有 **Your year with ChatGPT / Open your recap** 入口，直接点",
      "**没入口先开记忆**：设置 → 个性化，打开**记忆**和**引用聊天记录**（Memory + Chat History）",
      "**直接喊它**：新建对话，输入 **Your Year with ChatGPT** 触发"
    ]
  },
  {
    "t": "p",
    "text": "三步都试了还没有，大概率是账号还没轮到灰度，等几天再试。平时不开记忆、聊完就删的人，总结会很单薄甚至生成不了——它没东西可回顾。"
  },
  {
    "t": "h2",
    "text": "三、玩法一：让它给你写封年终信"
  },
  {
    "t": "p",
    "text": "官方卡片没轮到也没关系，中文圈现在最火的是「年终信」玩法：复制一段提示词发给 ChatGPT，它靠长期记忆给你写一封信。效果取决于你平时跟它聊得多深——聊工作、聊烦恼、聊计划的人，收到的信会准得有点吓人。"
  },
  {
    "t": "quote",
    "text": "2026 年快要结束了，请给我写一封信吧。回顾我们这一年聊过的事：我纠结过什么、做成了什么、有什么一直没放下。不要客套话，像一个了解我的朋友那样写，最后给我一句对 2027 年的提醒。"
  },
  {
    "t": "p",
    "text": "这段可以直接复制用。想更扎心一点，可以再加一句「指出我今年重复犯的一个错误」；想温柔一点，就加「多写我做得好的地方」。"
  },
  {
    "t": "h2",
    "text": "四、玩法二：生成你的 Wrapped 总结卡片"
  },
  {
    "t": "p",
    "text": "想要能发朋友圈的图，用这段（英文效果更稳，中文也能用）："
  },
  {
    "t": "quote",
    "text": "像 Spotify Wrapped 那样，给我做一份 ChatGPT 年度总结：今年聊得最多的 5 个主题、我的年度关键词、最有代表性的一次对话、你对我的一个观察。最后根据这些生成一张竖版总结卡片图，配色高级一点。"
  },
  {
    "t": "p",
    "text": "可以附上自己的一张照片，让它把人像融进卡片。提醒一句：它只能看到记忆和聊天记录里留下的部分，总结是「它眼中的你」，不是完整档案，图个乐就好。"
  },
  {
    "t": "img",
    "src": "/blog/year-review/chinese.jpg",
    "alt": "中文用户生成的年度贴纸图",
    "caption": "中文用户让 ChatGPT 生成的年度贴纸图：吃喝玩乐、数字牛马（图 @fang883688）",
    "phone": true
  },
  {
    "t": "h2",
    "text": "五、想做成视频怎么办"
  },
  {
    "t": "p",
    "text": "官方没有视频版。想要视频形态，两条路：一是把上面生成的卡片图和年终信文字，用剪映的年度回顾模板拼成竖版视频，十分钟的事；二是让 ChatGPT 直接生成一个月一页的竖版 MP4（它能用代码生成简单动画视频），提示词写清 12 个月各一句话、每页停 2 秒。效果是幻灯片式的，别期待大片感。"
  },
  {
    "t": "h2",
    "text": "写在最后"
  },
  {
    "t": "p",
    "text": "这一年你跟 AI 聊的话，可能比跟很多人都多。让它回头总结你，某种程度上也是在看自己：今年到底在忙什么、纠结什么、长进了什么。花五分钟试试，生成的信值得存下来，明年这时候再对比。"
  },
  {
    "t": "p",
    "text": "ChatGPT 还没开好、额度不够用、不知道选哪个套餐的，可以看本站的 [ChatGPT 完全使用教程](https://guide.wepic.top/blog/chatgpt-jiaocheng)。"
  },
  {
    "t": "hr"
  },
  {
    "t": "p",
    "text": "我是小卡，持续分享 AI 工具的真实用法。"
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

export default function ChatgptYearReviewPage() {
  return (
    <article className="blog-article">
      <h1>{"ChatGPT 也出年终总结了：让它回顾你这一年，还能写封信"}</h1>
      <p className="blog-lead">
OpenAI 灰度上线 Your Year with ChatGPT，像 Spotify Wrapped 一样回顾你一年的聊天。官方入口怎么触发、没入口怎么办，再加年终信和总结卡片两个玩法，复制就能用。
      </p>
      <time dateTime="2026-12-23">2026-12-23</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/year-review/cover.jpg"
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
