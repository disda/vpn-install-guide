import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "GPT-6.3 Astra 炸裂在哪：X 用户实测、额度真相与档位选择 · 连接指南",
  description:
    "OpenAI 12 月 11 日发布旗舰模型 GPT-6.3 Astra：原生理解音视频、Persistent mode 单任务跑一整天、Plus 用量给到 3 倍。结合 X 上一周的真实用户反馈，讲清能力、额度、档位和避坑。",
  alternates: { canonical: "/blog/gpt-6-3-astra" },
  openGraph: {
    type: "article",
    url: "/blog/gpt-6-3-astra",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/gpt63-astra/creative.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/blog/gpt63-astra/creative.jpg"],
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
    t: "p",
    text: "12 月 11 日，OpenAI 发布了新旗舰模型 **GPT-6.3 Astra**，距上一代 6.2 Astra 只隔了 24 天。这一周 X 上关于它的帖子刷了屏：一边是各种「炸裂」演示——读视频、还原马赛克、一个任务跑十几个小时；一边是额度账——「三倍额度真香」和「Ultra 两句话烧光 Plus」两种说法同时存在。这篇把官方事实和 X 上一周的真实用户反馈分开讲：哪些是真的，额度到底怎么算，档位怎么选才不亏。",
  },
  {
    t: "quote",
    text: "先说结论：6.3 Astra 是目前 OpenAI 最强的干活模型，Plus 就能用，Medium 档是性价比甜点；但它不在普通 Chat 里，入口在 Work / Codex 标签页，Ultra 档 Plus 根本烧不起。只聊天的人用不上它，写代码、跑长任务的人值得专门学一下。",
  },
  { t: "h2", text: "一、GPT-6.3 Astra 是什么，在哪用" },
  {
    t: "p",
    text: "GPT-6.3 Astra 是 OpenAI 当前的旗舰模型，定位是「最难的工作」：复杂编程、视觉设计、专业长任务。12 月 11 日起在 ChatGPT 和 Codex 中分阶段推送，**Plus、Pro、Business、Edu、Enterprise 都能用，Free 和 Go 没有**。API 里模型 ID 是 `gpt-6.3-astra`，价格和 6.2 Astra 一样：输入 $8、输出 $40 每百万 token。",
  },
  {
    t: "p",
    text: "**入口是最容易搞混的地方**：它不在普通 Chat 的模型选择器里，而在桌面端/网页端的 **Work 或 Codex 标签页**。Plus 用户在 Work 的 Default 滑杆里能看到它（Light / Medium 档），在 Codex 里按名字选中后可以开到 Max 档，Pro 还有 Ultra 档。Codex CLI 需要 0.177.1 或更新版本，命令是 `/model`。推送是分阶段的，Work 和 Codex 到达时间可能不一致，一个有了不代表另一个也有。",
  },
  { t: "h2", text: "二、三大新能力" },
  { t: "h3", text: "1. 原生理解音频和视频" },
  {
    t: "p",
    text: "以前模型「看」视频靠抽帧、「听」音频靠转文字，细节全丢。6.3 Astra **直接把声音当 token 处理**，能听出语气变化和背景音；视频里能捕捉静帧看不出的细微动作，还能把声音和画面动作对齐。官方演示里，它只听击球声、看球员和球的运动，就把网球轨迹在三维空间里重建了出来。用法很简单：在 Work / Codex 里把视频或录音拖进去直接问。",
  },
  {
    t: "img",
    src: "/blog/gpt63-astra/creative.jpg",
    alt: "GPT-6.3 Astra 创意工作官方演示图",
    caption: "官方演示：用 6.3 Astra 做视频与动画创作（图源 OpenAI）",
  },
  { t: "h3", text: "2. Persistent mode：单任务跑数小时到一整天" },
  {
    t: "p",
    text: "Codex 和 API 新增 **Persistent mode（持续模式）**：给它一个目标，它自己持续工作数小时、有时超过一天，期间不断质疑自己的假设、用每次尝试的结果改进下一步。在 Codex 设置里开启。官方数据：给足 24 小时，它在一组此前未解的数学研究问题上从 Max 档的 67.3% 提升到 78.5%。这已经不是「回答问题」，是「接活干活」了。",
  },
  { t: "h3", text: "3. 用量给到 3 倍，速度还快了 25%" },
  {
    t: "p",
    text: "Plus、Pro、Business 用户的 6.3 Astra 包含用量是 6.2 Astra 的 **3 倍**；API 侧标准和快速模式的服务速度提升 25%，官方称这是他们迄今最快的旗舰模型。官方估算 Plus 在 Codex 里 5 小时窗口约 18–150 条本地消息（6.2 Astra 是 6–50 条），注意这是估算区间，实际取决于任务大小。",
  },
  {
    t: "img",
    src: "/blog/gpt63-astra/engineering.jpg",
    alt: "GPT-6.3 Astra 工程能力官方演示图",
    caption: "官方演示：把 3D 模型转成 2D 工程图纸（图源 OpenAI）",
  },
  { t: "h2", text: "三、跑分怎么看" },
  {
    t: "p",
    text: "官方公布的对比表里，6.3 Astra 在多数项目上第一，而且**单任务成本明显低于 Claude Fable 5.2**——Terminal-Bench 4.1（智能体编程）它 67.3% 对 Fable 的 65.8%，成本只要对方的约十分之一。节选几项：",
  },
  {
    t: "table",
    head: ["基准", "GPT-6.3 Astra", "Claude Fable 5.2", "Gemini 4 Neon"],
    rows: [
      ["Terminal-Bench 4.1（智能体编程）", "**67.3%**", "65.8%", "61.2%"],
      ["Vals Code Migration（代码迁移）", "**89.6%**", "85.8%", "75.8%"],
      ["Vals Index（专业工作）", "**71.7%**", "70.4%", "69.8%"],
      ["AA Intelligence Index（综合）", "64.0", "**64.8**", "61.5"],
      ["FrontierCode-AA（智能体编程）", "48.4%", "**48.8%**", "44.4%"],
    ],
  },
  {
    t: "p",
    text: "提醒一句：这是官方自家公布的跑分，项目选择和口径都对自家有利。综合指数和 FrontierCode 上 Fable 5.2 仍略领先，差距在 1 个百分点内。真实差距要看你自己的任务，跑分当参考不当圣旨。",
  },
  { t: "h2", text: "四、X 上用户这一周怎么说" },
  {
    t: "p",
    text: "我把 X 上「GPT-6.3 Astra」「6.3 Astra Codex」「GPT-6.3 额度」几组关键词的热门和最新都翻了一遍。先泼冷水：**营销号、卖号帖、病毒式演示复读占比很高，尤其中文区**，「Plus 个位数跑满血 6.3」这类是卖号广告，不是用户体验。下面只挑真实用户帖归纳。",
  },
  { t: "h3", text: "能力演示：确实能打" },
  {
    t: "p",
    text: "多模态演示最刷屏：[@Intelligence_ai](https://x.com/Intelligence_ai/status/2132995321836052915) 让它读手机解锁视频，5 次对 4 次；[@YxzRainy](https://x.com/YxzRainy/status/2133581633387421913) 做马赛克/模糊图还原测试，效果被形容为惊人。跑分帖里 [@Adam_GPT](https://x.com/Adam_GPT/status/2132559164258091224) 的数据值得看：Astra Medium 约 57.2 分、单任务约 5.56 美分，优于 Sol High 的约 54.8 分、7.59 美分——**低档位又强又省**，这和官方「Medium 档分数最高、成本最低」的说法对得上。长任务评价两极：有人晒十几小时持续干活，也有人说中途跑偏翻车。",
  },
  {
    t: "video",
    src: "/blog/gpt63-astra/password-demo-960.mp4",
    poster: "/blog/gpt63-astra/password-thumb.jpg",
    caption:
      "演示视频：手机屏幕全程熄灭，只靠手指动作视频猜出解锁密码，5 次对 4 次（视频源 X @Intelligence_ai）",
  },
  {
    t: "img",
    src: "/blog/gpt63-astra/mosaic-2.jpg",
    alt: "GPT-6.3 Astra 还原微信马赛克打码文字的测试截图",
    caption: "马赛克还原测试：微信自带马赛克打码后让 6.3 Astra 还原原文（图源 X @YxzRainy）",
  },
  {
    t: "img",
    src: "/blog/gpt63-astra/mosaic-1.jpg",
    alt: "马赛克还原测试的对话截图",
    caption: "同上测试的对话过程（图源 X @YxzRainy）",
    phone: true,
  },
  {
    t: "video",
    src: "/blog/gpt63-astra/adam-benchmark.mp4",
    poster: "/blog/gpt63-astra/creative.jpg",
    caption:
      "跑分对比：Astra Medium 约 57.2 分、单任务约 5.56 美分，优于 Sol High（视频源 X @Adam_GPT）",
  },
  { t: "h3", text: "额度：说法两极，而且随时间变了" },
  {
    t: "p",
    text: "这是中文区最热的话题。12 月 12 日前后一片「额度无限/三倍真香」，如 [@laopai123](https://x.com/laopai123/status/2131669667794342157) 称 Pro 100 档额度近乎无限；但同一天 [@StargridAI](https://x.com/StargridAI/status/2131456782820381043) 就说持续模式几秒耗尽额度。到 12 月 17 日抱怨明显变多，[@Allinxhk](https://x.com/Allinxhk/status/2133521984965452211) 称 Plus 开 Ultra 两句话烧掉 5 小时额度。我的判断：**「无限」多半是发布初期计量异常，不要当现行规则**；真实状态是官方说的 3 倍用量，Plus 能用，但 Ultra/Max 档 Plus 烧不起。档位共识很一致：**Medium 性价比最高、High 最香、Ultra 最耗**。",
  },
  { t: "h3", text: "使用技巧共识：少管它" },
  {
    t: "p",
    text: "X 上最有价值的一条经验来自 [@helei32](https://x.com/helei32/status/2133387540808052763)：体验糟多半是**旧 AGENTS.md 和冗余提示词在限制 6.3**。给上一代模型写的逐步指挥式提示词，到了 6.3 反而是枷锁。正确姿势是删掉冗余约束，只给目标和可衡量的验收标准，让它在持续模式里自己跑。简单问答用低档省额度，长任务、代码库级改造、多模态核查才上 Astra。",
  },
  {
    t: "img",
    src: "/blog/gpt63-astra/agents-md.jpg",
    alt: "旧 AGENTS.md 限制 GPT-6.3 Astra 发挥的说明图",
    caption: "旧 AGENTS.md 与冗余提示词拖累 6.3 的说明（图源 X @helei32）",
  },
  { t: "h3", text: "吐槽：降智感与路由质疑" },
  {
    t: "p",
    text: "最突出的质疑是「挂羊头卖狗肉」：[@gshota666](https://x.com/gshota666/status/2133473270418829693) 贴了模型指纹测试，称某入口测出以 6.2 Astra 为主、6.3 占比很低。这种测试方法本身可靠性存疑，但它反映了真实体感问题：**分阶段推送期间，你选的模型和实际跑的未必一致**，觉得「没变强」先确认入口和档位，别急着下结论。其次是入口混淆（Work/Codex 与 Chat 分不清）、Codex 默认切到 Astra 后不习惯。速度慢的抱怨相对少，长任务耗时长更多被当作「在干活」。",
  },
  { t: "h2", text: "五、档位怎么选" },
  {
    t: "table",
    head: ["档位", "适合场景", "额度提醒"],
    rows: [
      ["Light", "简单改代码、快速问答、批量小任务", "最省，Plus 日常主力"],
      ["**Medium**", "日常开发、文档处理、多数工作任务", "**甜点档**：官方与用户实测都说性价比最高"],
      ["High", "复杂 bug、跨文件改造、重要交付", "用户口碑「最香」，Plus 慎开长任务"],
      ["Max", "难题攻坚、长任务持续模式", "很耗，Plus 偶尔用，Pro 才适合常开"],
      ["Ultra", "多 Agent 并行（仅 Pro）", "Plus 没有；Pro 开之前先看 Usage"],
    ],
  },
  {
    t: "p",
    text: "记住额度池是 Chat、Work、Codex **共用**的：白天 Codex 开 Max 跑长任务，晚上聊天的高思考额度就没了。开大档之前先去 Settings → Usage 看一眼剩余量，这个习惯能救命。",
  },
  { t: "h2", text: "六、谁该用，谁不用" },
  {
    t: "ul",
    items: [
      "**写代码/跑长任务的 Plus 用户**：直接用，Medium 档起步，这正是 3 倍用量想让你干的事。",
      "**只聊天、写文案、查资料**：用不上，Chat 里的 GPT-6 Sol / 6.2 Sol 更顺手，Instant 还不限量。",
      "**Free / Go 用户**：没有 6.3 Astra，想体验最低门槛是 Plus（$20/月），开通避坑看本站 [ChatGPT 完全使用教程](https://guide.wepic.top/blog/chatgpt-jiaocheng)。",
      "**重度 Codex 用户**：Plus 的 Ultra 不存在、Max 烧得快，经常撞墙就考虑 Pro $100 档，先算账再升。",
      "**开发者**：API 价格没涨，音视频理解和持续模式是新增量，模型 ID `gpt-6.3-astra`，CLI 记得升到 0.177.1+。",
    ],
  },
  { t: "h2", text: "七、常见问题" },
  { t: "h3", text: "为什么我在 Chat 里找不到 6.3 Astra" },
  {
    t: "p",
    text: "它只在 Work / Codex 标签页。Chat 里的 Pro 选项是 GPT-6 Pro（基于 GPT-6 Astra），和 6.3 Astra 不是一回事，额度也分开算。",
  },
  { t: "h3", text: "Plus 额度真的有 3 倍吗" },
  {
    t: "p",
    text: "官方口径是包含用量为 6.2 Astra 的 3 倍（标准速度）。X 上「无限额度」的说法集中在发布初期，疑似计量异常，现在别指望。Plus 开 Ultra 不存在（那是 Pro 档位），开 Max 两句话烧光 5 小时窗口是真实反馈，档位纪律很重要。",
  },
  { t: "h3", text: "感觉没变强，是降智了吗" },
  {
    t: "p",
    text: "先排查三件事：入口对不对（Work/Codex 里选的才是 6.3）、档位是不是太低、旧 AGENTS.md/提示词是不是在拖后腿。分阶段推送期间也可能还没轮到你的账号。都排除再谈降智。",
  },
  { t: "hr" },
  {
    t: "p",
    text: "参考：[OpenAI 官方发布文](https://openai.com/index/introducing-gpt-6-3-astra/)、官方帮助中心模型选择说明；X 用户帖为 2026 年 12 月 18 日实搜样本，营销帖已剔除，体感类结论请结合自己的任务验证。模型和额度规则更新很快，本文口径截至 2026 年 12 月 18 日。",
  },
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

export default function Gpt63Astra() {
  return (
    <article className="blog-article">
      <h1>{"GPT-6.3 Astra 炸裂在哪：X 用户实测、额度真相与档位选择"}</h1>
      <p className="blog-lead">
        OpenAI 12 月 11 日发布旗舰模型 GPT-6.3
        Astra：原生理解音视频、单任务可跑一整天、Plus 用量给到 3
        倍。结合 X 上一周的真实用户反馈，讲清能力、额度与避坑。
      </p>
      <time dateTime="2026-12-18">2026-12-18</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/gpt63-astra/creative.jpg"
          alt="GPT-6.3 Astra 官方演示图"
        />
        <figcaption>GPT-6.3 Astra 官方演示（图源 OpenAI）</figcaption>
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
