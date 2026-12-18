import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "Muse 教程：Meta 的 AI 管家有多能干？新手一次看懂 · 连接指南",
  description:
    "GPT-6.3 Astra 能直接看视频、听声音，上线一周网友玩出花：笔迹识字、眼睛读密码、马赛克破解、圆明园复原、碎纸还原、听骰子、动作提示词……12 个最炸案例一次看齐，附怎么用上 6.3 的步骤。",
  alternates: { canonical: "/blog/muse-jiaocheng" },
  openGraph: {
    type: "article",
    url: "/blog/muse-jiaocheng",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/muse/app-1.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/muse/app-1.jpg"],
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
    "text": "最近中文圈被一个叫 **Muse** 的东西刷屏了：邀请码、成品号、送额度，各种说法满天飞。"
  },
  {
    "t": "p",
    "text": "先说清它是什么：Muse 是 Meta 做的**个人 AI 智能体**，2026 年 9 月发布。它和陪你聊天的 AI 不一样——它有一台自己的云电脑，能打开浏览器帮你订票、比价、下单、回邮件、打电话，你关掉 App 它还在后台继续干，干完回来汇报，遇到要付钱、发邮件这种事会先问你。"
  },
  {
    "t": "p",
    "text": "这篇把 X 上真实用户的演示和踩坑收集齐了：它到底能干什么、怎么注册、套餐怎么选、哪些坑别踩。"
  },
  {
    "t": "h2",
    "text": "一、它能干什么：先看演示"
  },
  {
    "t": "h2",
    "text": "1、打电话问车"
  },
  {
    "t": "video",
    "src": "/blog/muse/tesla.mp4",
    "poster": "/blog/muse/tesla-thumb.jpg",
    "caption": "让 Muse 打电话给 Tesla 门店问现车（视频源网友 @MattPRD）"
  },
  {
    "t": "p",
    "text": "有人让它同时打电话给 5 家 Tesla 门店，问 Model YL 有没有现车展示。它真就一家一家打过去问。"
  },
  {
    "t": "p",
    "text": "以后打客服电话排队这种事，可以外包了。。。"
  },
  {
    "t": "h2",
    "text": "2、查日历管日程"
  },
  {
    "t": "video",
    "src": "/blog/muse/calendar.mp4",
    "poster": "/blog/muse/calendar-thumb.jpg",
    "caption": "让 Muse 查日历安排（视频源网友 @0xgaut）"
  },
  {
    "t": "p",
    "text": "连接日历之后，一句话让它查安排、排日程、到点提醒。"
  },
  {
    "t": "p",
    "text": "秘书的活儿，正在被一句话替代。"
  },
  {
    "t": "h2",
    "text": "3、比价买东西"
  },
  {
    "t": "img",
    "src": "/blog/muse/macbook.jpg",
    "alt": "Muse 帮忙比价查 MacBook 库存的截图",
    "caption": "买 MacBook 前让 Muse 比价查库存（图源网友 @championswimmer）"
  },
  {
    "t": "p",
    "text": "下单前让它全网比价、查库存、看评价，选好了再让你确认付款。"
  },
  {
    "t": "p",
    "text": "冲动消费之前，先让它泼一盆冷水。"
  },
  {
    "t": "h2",
    "text": "4、订票选座、填表回邮件"
  },
  {
    "t": "img",
    "src": "/blog/muse/app-3.jpg",
    "alt": "Muse 盯票价订电影票选座的官方演示",
    "caption": "盯着电影票开售，帮你订票选座（图源 Muse 官方应用商店截图）",
    "phone": true
  },
  {
    "t": "img",
    "src": "/blog/muse/app-1.jpg",
    "alt": "Muse 从邮箱找到表格并填好的官方演示",
    "caption": "从邮箱里翻出今天到期的表格，填好还问你要不要顺手报名（图源官方截图）",
    "phone": true
  },
  {
    "t": "p",
    "text": "盯票价、订餐厅、填表格、回邮件、设提醒，这些琐事就是它的主场。"
  },
  {
    "t": "h2",
    "text": "二、怎么注册：地区是第一道坎"
  },
  {
    "t": "p",
    "text": "入口是 [muse.ai](https://muse.ai)，也有 iOS / Android App 和 Mac 版，还能在 WhatsApp 里跟它对话。账号用 Meta 账号登录，邮箱、Facebook、Instagram 都行，要年满 18 岁。"
  },
  {
    "t": "p",
    "text": "麻烦在地区：Muse 目前只在美国、新加坡、日本、澳大利亚、英国、欧盟、韩国等地区开放，中国大陆不在名单里。最近有教程说香港已开放、挂香港节点邮箱注册即可，但也有用户反馈邀请码卡着进不去、等待时间很长——**地区和开通规则变得很快，以注册时页面提示为准**。"
  },
  {
    "t": "p",
    "text": "本站之前写过两篇成品号的实操：[Muse成品号登录教程](https://guide.wepic.top/blog/muse-chengpinhao-denglu)、[把登录邮箱换成自己的](https://guide.wepic.top/blog/muse-denglu-youxiang-huancheng-ziji)，买了成品号的可以照着走。"
  },
  {
    "t": "h2",
    "text": "三、套餐：免费够不够用"
  },
  {
    "t": "table",
    "head": [
      "套餐",
      "月费",
      "每周额度",
      "适合谁"
    ],
    "rows": [
      [
        "Free",
        "$0",
        "有上限，官方未公布",
        "先试水，日常轻任务"
      ],
      [
        "Power",
        "$20",
        "5 亿 token，每天可打 10 通电话",
        "经常让它办事"
      ],
      [
        "Maximum",
        "$100",
        "30 亿 token，每天可打 20 通电话",
        "重度自动化"
      ]
    ]
  },
  {
    "t": "p",
    "text": "官方说法是大部分需求免费就够。但 X 上中文用户的真实反馈是：**免费额度消耗很快**，有人做完一个视频就被限流，有人说送的额度撑不到一个月。付费档的真实体验帖目前还很少，升级前先把免费额度用明白。"
  },
  {
    "t": "p",
    "text": "最近刷屏的「邀请码送 10 亿 / 30 亿 / 310 亿 token」口径互相矛盾，那是活动和卖家的说法，不是官方规则，别按这个做决策。"
  },
  {
    "t": "h2",
    "text": "四、高手玩法"
  },
  {
    "t": "ul",
    "items": [
      "**连接邮箱和日历**：这是它从聊天变成管家的关键一步，读取和发送权限可以分开给。",
      "**专属邮箱**：每个 Muse 有自己的邮箱地址，把任务邮件转发过去，它就开始干活，进度在电脑和 WhatsApp 都能看。",
      "**技能包**：社区已经有人整理出上百个 skill 和插件（金融、电商、社交等），装上就能扩展能力——来源不明的技能包先看权限再装。",
      "**桌面配对**：官方上了 Computer Use 后，有开源工具能把 Muse 连到你的 Windows / Mac 本机，指挥本机的编程工具。方便是真方便，但等于把本机权限交给云端智能体，**只在你清楚风险时用**。",
      "**定时与主动提醒**：让它每天早上汇总邮件、盯价格、到点提醒，是目前最稳的用法。"
    ]
  },
  {
    "t": "h2",
    "text": "五、避坑清单"
  },
  {
    "t": "ul",
    "items": [
      "**成品号有封号风险**：卖家宣称「稳定抗封」，买家反馈买的号被封、额度撑不到一个月。几块钱的号，丢了不心疼再买，重要资料别放里面。",
      "**别为免绑卡买来路不明的号**：是否绑卡随地区和活动变化，教程说法不一，以官方页面为准。",
      "**连接器授权要克制**：有人提醒，授权广告账户这类连接器后，它可能自主改设置。原则：先只读分析，涉及改动和花钱必须让你确认。",
      "**多号薅额度会触发限流**：一口气注册 10 个号这种操作，本身就是限流原因。",
      "**认准官方入口**：应用商店里同名山寨 App 很多，只下 Meta 官方上架的「Muse from Meta」，或直接用 muse.ai。"
    ]
  },
  {
    "t": "p",
    "text": "一句话总结：Muse 是目前最像「真管家」的 AI，免费先玩起来，额度不够再考虑 Power。注册和成品号的问题，扫码加我微信。"
  },
  {
    "t": "p",
    "text": "以上，我是小卡，欢迎交流学习。"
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

export default function MuseJiaocheng() {
  return (
    <article className="blog-article">
      <h1>{"Muse 教程：Meta 的 AI 管家有多能干？新手一次看懂"}</h1>
      <p className="blog-lead">
有云电脑、能打电话订票比价的 AI 管家。注册、套餐、玩法、避坑，一次看懂。
      </p>
      <time dateTime="2026-12-18">2026-12-18</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/muse/app-1.jpg"
          alt="Muse 官方演示图"
        />
        <figcaption>Muse 官方演示（图源 Meta 应用商店截图）</figcaption>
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
