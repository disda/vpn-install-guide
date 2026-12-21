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
    "text": "ChatGPT 有个功能叫 **dot**，9 月底上线时只有 Pro 能用，**12 月 2 日起 Plus 也能用了，不用额外付费**。普通 ChatGPT 是你问它答，dot 是**主动干活的私人助理**：有自己的云电脑，关掉电脑它也在后台工作，连上邮箱日历后还会主动提醒你没注意到的事。"
  },
  {
    "t": "p",
    "text": "这篇是最详细版教程：创建、连接、授权、派活、调教、额度、避坑，一篇讲完，照着做就行。"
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
      "**自动报销**：提取发票、抓打车收据、打包 PDF、发邮件给 HR，一整套自己跑完。",
      "**长期盯梢**：盯价格、盯岗位、盯竞品变化，定期汇报——普通聊天问完就走，dot 香在反复跟进。"
    ]
  },
  {
    "t": "h2",
    "text": "二、谁能用，找不到入口怎么办"
  },
  {
    "t": "ul",
    "items": [
      "**Plus / Pro / Business 都包含**，不用单独订阅；Free 和 Go 没有。需要 18 岁以上。",
      "Plus 是**分批推送**，没看到入口就是还没轮到你的账号，过几天再看，客服也开不了。",
      "入口：电脑访问 **chatgpt.com/dots**；手机 App 更新最新版，底部有 dot 标签页（侧边栏也有 Dots）。手机网页版不支持创建。",
      "找不到某个设置时有个土办法：直接问 dot，让它截图指路。"
    ]
  },
  {
    "t": "h2",
    "text": "三、创建你的 dot（5 分钟）"
  },
  {
    "t": "ol",
    "items": [
      "**打开入口**，跟着引导走：给 dot 起名字（它的代号默认是 @你的名字-dot，起名后变成 @你的名字-名字），选形象（可以选宠物当头像）。",
      "**它会先读你的 ChatGPT 记忆**，所以一上来就知道你的偏好，不用从零交代。",
      "**连接应用先跳过也没关系**，创建完再按下面顺序连，更稳妥。",
      "创建完进入 dot 的专属对话，以后派活、看汇报都在这里。"
    ]
  },
  {
    "t": "h2",
    "text": "四、连接应用：顺序和授权（最重要）"
  },
  {
    "t": "p",
    "text": "dot 能干多少活，取决于你连了什么。连接路径：打开 dot 的资料页 → **Customize → Plugins**，逐个看权限再连。三类连接互相独立，连一个不等于全开："
  },
  {
    "t": "ul",
    "items": [
      "**应用（Plugins）**：邮箱、日历、Drive 等，让它读信息干活。注意它会**主动翻看连接的信息并形成记忆**；断开连接不会删掉它已经学到的，删掉 dot 才会清掉它的记忆。",
      "**消息入口**：Slack 等，让你在那边跟它说话（Slack 需在电脑端连接）。把 dot 拉进群等于让它读群上下文，敏感频道慎入。",
      "**你自己的电脑**：可选、默认关。在那台电脑的 ChatGPT 桌面版里开启 Allow access 它才能操作。网站要登录时，它可以经你批准填充 1Password 或 ChatGPT 密码管理器里存的登录。"
    ]
  },
  {
    "t": "p",
    "text": "**推荐连接顺序**：先连邮箱+日历（只读/草稿档）→ 跑通晨间简报 → 再开 Drive/Slack → 最后才放开发送类动作。"
  },
  {
    "t": "p",
    "text": "**授权四档**（每类动作分别设，这是防翻车的核心）："
  },
  {
    "t": "ol",
    "items": [
      "**直接做**：读、分类、摘要这类无害动作。",
      "**被要求才做**：写草稿、生成文件。",
      "**先问我**：发邮件、对外发送、付款。",
      "**永不**：你明确禁止的，比如删文件、未经确认投递简历。"
    ]
  },
  {
    "t": "h2",
    "text": "五、给它写一份「长期职责」"
  },
  {
    "t": "p",
    "text": "高手和新手的区别：新手泛聊，高手给 dot 一个明确的长期职责（standing job）。模板四行，复制改一改发给它："
  },
  {
    "t": "ul",
    "items": [
      "**目标**：你负责盯我的邮箱和日程，帮我不错过重要事项。",
      "**标准**：只关心金额 100 元以上、3 天内截止、行程冲突这三类。",
      "**汇报**：每天早上 8 点汇总一次，结论先行，附待我确认清单。",
      "**禁止**：未经我确认不发邮件、不付款、不删任何东西。"
    ]
  },
  {
    "t": "p",
    "text": "求职、盯价、跟进供应商都是这个套路：目标+筛选标准+汇报格式+禁止事项，写死在职责里，它就长期照办。"
  },
  {
    "t": "h2",
    "text": "六、第一天让它干这 5 件事"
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
    "text": "它干活不用守着：点 dot 头像看 **Activity** 能看到正在处理什么、后台在留意什么；定时任务在资料页 Recent activity 或 ChatGPT 的 Scheduled 区管理，不想让它做的随时停。"
  },
  {
    "t": "h2",
    "text": "七、主动提醒太吵/太少，怎么调教"
  },
  {
    "t": "p",
    "text": "没有官方的提醒频率开关，靠在职责里写死规则（经验做法）："
  },
  {
    "t": "ul",
    "items": [
      "**太吵**：写明只在固定时间汇总一次；只有满足阈值（金额/截止/冲突）才即时提醒，其余进日报；加静默时段。",
      "**太少**：写明检查频率，比如每小时查一次邮箱；没事也要发一句「无异常」，让你知道它活着。",
      "把「提醒」和「执行」分开授权：提醒可以勤，执行必须先问。"
    ]
  },
  {
    "t": "h2",
    "text": "八、三个隐藏入口：专属邮箱、语音、操作按钮"
  },
  {
    "t": "ul",
    "items": [
      "**dotmail 专属邮箱**：12 月 16 日起 Plus 也能领取，让 dot 帮你设置。它能代发邮件、接收别人发给它的邮件；安全机制是只在你许可或既有指令下发送、表明 AI 身份、默认抄送你。把邮件抄送给它，它就跟进处理。",
      "**语音通话**：可以直接跟 dot 通话派活（它暂时不能主动打给你）。长通话比较耗额度。",
      "**Slack**：在电脑端连接后，可以在 Slack 里 @ 它派活、收汇报。"
    ]
  },
  {
    "t": "img",
    "src": "/blog/dot/action-button.jpg",
    "alt": "iPhone 操作按钮绑定 dot",
    "caption": "iPhone 操作按钮绑 dot：长按语音派活（图源 @Leo_zhang2018）"
  },
  {
    "t": "p",
    "text": "iPhone 用户还有个官方玩法：把 dot 绑到**操作按钮（Action Button）**，长按直接语音派活，不用第三方软件、不用配 API。更新 ChatGPT App 后在设置里绑定即可。"
  },
  {
    "t": "h2",
    "text": "九、额度：最不透明的一块"
  },
  {
    "t": "ul",
    "items": [
      "dot 有**每日工作上限，官方不公布数字**（目前临时调高）；调用 Codex 或高级任务时计入套餐额度池，有用户反馈它会吃 Codex 周额度。",
      "耗额度大户：长语音通话、多路并行编码/浏览器任务、高频主动检查。晨报、摘要这类轻量任务相对省。",
      "Plus 同时受 5 小时窗+周窗约束；Pro 档用户普遍反馈额度用不完。",
      "以账号内 Settings → Usage 的用量页为准，别把关键任务全押在它身上。"
    ]
  },
  {
    "t": "h2",
    "text": "十、翻车与避坑清单"
  },
  {
    "t": "ul",
    "items": [
      "**执行过头**：有人让它清理关注列表，结果被过度取关。删除类操作先让它列清单、你确认了再执行。",
      "**审批卡死**：有用户报浏览器任务在审批处卡住、审批弹窗不显示文件名。遇到就去 Activity 里手动处理，别干等。",
      "**偶尔失联**：无响应、入口消失都有人报。重要事项留备份，别只靠它。",
      "**隐私**：连邮箱前先设好授权四档；对外发送一律先问；敏感群聊别拉它进去。",
      "**先草稿后发送**：邮件类任务默认让它写草稿，你点头再发，配上金额/收件人白名单更稳。"
    ]
  },
  {
    "t": "h2",
    "text": "十一、常见问题"
  },
  {
    "t": "ul",
    "items": [
      "**Plus 没看到 dot？** 分批推送中，更新 App、过几天再看 chatgpt.com/dots。",
      "**要单独付费吗？** 不用，包含在 Plus/Pro/Business 里；额外 dot 的价格官方未公布。",
      "**它会主动打电话给我吗？** 目前不会，只能你打给它。",
      "**断开应用能清除它学到的吗？** 不能，断开只是不再读新的；要清记忆得删掉 dot。",
      "**能连多少应用？** 官方称 10000+，但只连你真正需要的，权限越小越安全。"
    ]
  },
  {
    "t": "p",
    "text": "一句话：dot 是 ChatGPT 从「聊天工具」变成「私人助理」的那一步。花 5 分钟创建，按顺序连邮箱日历，写好长期职责和授权四档，先让它帮你盯行程和账单。"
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
