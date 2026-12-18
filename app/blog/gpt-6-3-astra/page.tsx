import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "GPT-6.3 Astra 玩法大全：上线一周，网友把它玩坏了 · 连接指南",
  description:
    "GPT-6.3 Astra 能直接看视频、听声音，上线一周网友玩出花：笔迹识字、眼睛读密码、马赛克破解、圆明园复原、碎纸还原、听骰子、动作提示词……12 个最炸案例一次看齐，附怎么用上 6.3 的步骤。",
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
    "t": "p",
    "text": "GPT-6.3 Astra 上线才一周，网友已经把它玩出花了。"
  },
  {
    "t": "p",
    "text": "这一代最大的变化，是它能**直接看视频、听声音**，不用再抽帧、不用先转文字。于是各种离谱玩法冒了出来，一个比一个夸张。我把这一周最炸的案例收集齐了，看完你就知道为什么大家都在喊离谱。"
  },
  {
    "t": "h2",
    "text": "1、笔迹识字"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/handwriting.mp4",
    "poster": "/blog/gpt63-astra/handwriting-thumb.jpg",
    "caption": "笔迹识字演示（视频源网友 @Nicole_yang88）"
  },
  {
    "t": "p",
    "text": "镜头故意避开纸面，只拍手。它靠手部微动作加上笔尖的沙沙声，把整句话还原了出来，连大小写都没错。"
  },
  {
    "t": "p",
    "text": "以后考试防作弊，还得防摄像头。。。"
  },
  {
    "t": "h2",
    "text": "2、眼睛里读密码"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/eyes.mp4",
    "poster": "/blog/gpt63-astra/eyes-thumb.jpg",
    "caption": "眼睛读密码演示（视频源网友 @themianoo）"
  },
  {
    "t": "p",
    "text": "提示词里压根没提「密码」两个字，只是问它眼睛里看到了什么，它就从眼球反光里把密码读了出来。"
  },
  {
    "t": "p",
    "text": "这下真的是看我眼神行事了。"
  },
  {
    "t": "h2",
    "text": "3、熄屏猜解锁密码"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/password-demo-960.mp4",
    "poster": "/blog/gpt63-astra/password-thumb.jpg",
    "caption": "熄屏猜解锁密码演示（视频源网友 @Intelligence_ai）"
  },
  {
    "t": "p",
    "text": "手机屏幕全程熄灭，只给它看手指滑动的视频，5 次猜对 4 次。"
  },
  {
    "t": "p",
    "text": "在别人面前解锁手机，以后都得侧着身子了。。。"
  },
  {
    "t": "h2",
    "text": "4、马赛克破解"
  },
  {
    "t": "img",
    "src": "/blog/gpt63-astra/mosaic-2.jpg",
    "alt": "GPT-6.3 Astra 还原微信马赛克打码文字的测试截图",
    "caption": "马赛克还原测试（图源网友 @YxzRainy）"
  },
  {
    "t": "img",
    "src": "/blog/gpt63-astra/mosaic-1.jpg",
    "alt": "马赛克还原测试的对话截图",
    "caption": "同上测试的对话过程",
    "phone": true
  },
  {
    "t": "p",
    "text": "微信自带的马赛克打码，本来以为是假的，结果它真能把原文分析出来。"
  },
  {
    "t": "p",
    "text": "以后发敏感信息，务必厚码，不然等于没打。"
  },
  {
    "t": "h2",
    "text": "5、圆明园复原"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/yuanmingyuan.mp4",
    "poster": "/blog/gpt63-astra/yuanmingyuan-thumb.jpg",
    "caption": "圆明园复原演示（视频源网友 @Khazix0918）"
  },
  {
    "t": "p",
    "text": "网上复原圆明园、清明上河图的视频刷屏了，残垣断壁直接变回当年的样子。"
  },
  {
    "t": "p",
    "text": "以前只能靠想象的画面，现在都能试着复现一波。"
  },
  {
    "t": "h2",
    "text": "6、听演奏扒乐谱"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/music.mp4",
    "poster": "/blog/gpt63-astra/music-thumb.jpg",
    "caption": "听演奏扒乐谱演示（视频源网友 @Numbcoder）"
  },
  {
    "t": "p",
    "text": "扔给它一段吉他演奏视频，它直接把乐谱和指法谱都扒了出来。"
  },
  {
    "t": "p",
    "text": "这个我不懂，就感觉很厉害。"
  },
  {
    "t": "h2",
    "text": "7、碎纸还原"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/shredder.mp4",
    "poster": "/blog/gpt63-astra/shredder-thumb.jpg",
    "caption": "碎纸还原演示（视频源网友 @Dav338876）"
  },
  {
    "t": "p",
    "text": "被碎纸机打碎的文档，它能拼回完整内容。"
  },
  {
    "t": "p",
    "text": "机密文件以后光靠碎纸机不行了，得一把火烧了才放心。。。"
  },
  {
    "t": "h2",
    "text": "8、骨骼迁移"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/skeleton.mp4",
    "poster": "/blog/gpt63-astra/skeleton-thumb.jpg",
    "caption": "骨骼迁移演示（视频源网友 @octopusaia）"
  },
  {
    "t": "p",
    "text": "给它一段 K-pop 舞蹈视频，它自己做动作捕捉、骨骼绑定，再把动作迁移到 3D 角色身上。"
  },
  {
    "t": "p",
    "text": "动作捕捉棚的活儿，正在被一句话替代。"
  },
  {
    "t": "h2",
    "text": "9、语音指挥打游戏"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/lol.mp4",
    "poster": "/blog/gpt63-astra/lol-thumb.jpg",
    "caption": "语音指挥打英雄联盟演示（视频源网友 @Fanzzka）"
  },
  {
    "t": "p",
    "text": "纯靠嘴指挥，AI 操控鼠标代打英雄联盟。能力还一般，但已经能操作了。"
  },
  {
    "t": "p",
    "text": "手速不快没关系，嘴速够快就行。以后对线的可能不是人，也不是人机，是人机结合。。。"
  },
  {
    "t": "h2",
    "text": "10、听骰子"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/dice.mp4",
    "poster": "/blog/gpt63-astra/dice-thumb.jpg",
    "caption": "听骰子演示（视频源网友 @Lovislexus）"
  },
  {
    "t": "p",
    "text": "骰盅还没揭开，它已经把点数猜出来了，听声音识骰。"
  },
  {
    "t": "p",
    "text": "澳门赌神诚不欺我，赌场以后怕是要禁手机了。"
  },
  {
    "t": "h2",
    "text": "11、动作提示词"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/roll.mp4",
    "poster": "/blog/gpt63-astra/roll-thumb.jpg",
    "caption": "动作提示词演示（视频源网友 @bloomjpg）"
  },
  {
    "t": "p",
    "text": "想让 Codex 做游戏里的翻滚技能，又描述不出来？真人自己在地上滚两圈给它看，它真看懂了，角色的翻滚躲避就这么做出来了。"
  },
  {
    "t": "p",
    "text": "原来提示词不会写，还可以直接演给 AI 看！！！"
  },
  {
    "t": "h2",
    "text": "12、自动视频解说"
  },
  {
    "t": "video",
    "src": "/blog/gpt63-astra/commentary.mp4",
    "poster": "/blog/gpt63-astra/commentary-thumb.jpg",
    "caption": "自动视频解说演示（视频源网友 @hackapreneur）"
  },
  {
    "t": "p",
    "text": "28 分钟的网球比赛，它自己剪成短回放，解说词自己写，配音自己配。"
  },
  {
    "t": "p",
    "text": "视频解说的饭碗，也要重构了？"
  },
  {
    "t": "p",
    "text": "以上只是这一周的一小部分。想想你生活里，还有哪些事能交给它？"
  },
  {
    "t": "h2",
    "text": "怎么用上 GPT-6.3 Astra"
  },
  {
    "t": "ol",
    "items": [
      "打开 [chatgpt.com](https://chatgpt.com)，如果打不开，先把网络问题弄好。",
      "用 Gmail、QQ、163 等邮箱注册一个账号就行，注册细节看本站的 [ChatGPT 完全使用教程](https://guide.wepic.top/blog/chatgpt-jiaocheng)。",
      "免费账号能体验基本功能；6.3 Astra 在 **Plus 及以上套餐**的 Work / Codex 标签页里，Plus 用量是上一代的 3 倍。日常用 Medium 档最划算，Max 档烧额度很快，悠着点开。"
    ]
  },
  {
    "t": "p",
    "text": "升级、代充、开通遇到问题，或者想交流玩法，扫码加我微信。"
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

export default function Gpt63Astra() {
  return (
    <article className="blog-article">
      <h1>{"GPT-6.3 Astra 玩法大全：上线一周，网友把它玩坏了"}</h1>
      <p className="blog-lead">
能直接看视频、听声音的新模型，上线一周被网友玩出花。12 个最炸案例一次看齐。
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
