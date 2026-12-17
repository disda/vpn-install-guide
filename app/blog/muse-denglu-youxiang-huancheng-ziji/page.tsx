import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Muse 成品号登录邮箱换成自己的（图文教程）· 连接指南",
  description:
    "Muse 成品号登录邮箱换成自己的：先用卡密里的微软邮箱登录，再到 Meta Account 里添加并验证自己的邮箱、设为默认，最后删掉旧邮箱。",
  alternates: { canonical: "/blog/muse-denglu-youxiang-huancheng-ziji" },
  openGraph: {
    type: "article",
    url: "/blog/muse-denglu-youxiang-huancheng-ziji",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/muse-youxiang/step-1.png"],
  },
  twitter: { card: "summary_large_image", images: ["/blog/muse-youxiang/step-1.png"] },
};

type Step = {
  n: number;
  text: string;
  img?: string;
  caption?: string;
};

const sections: { title: string; steps: Step[] }[] = [
  {
    title: "一、用成品号登录 Muse",
    steps: [
      {
        n: 1,
        text: "打开 muse.ai，在「登录或创建账户」里填卡密里的微软邮箱，点「继续」。",
        img: "/blog/muse-youxiang/step-1.png",
        caption: "图 1：填卡密里的邮箱",
      },
      {
        n: 2,
        text: "Muse 会往这个邮箱发验证码，把它填进去，点「下一步」。验证码这样查看：卡密里有接码链接的，直接打开接码链接查看；卡密里没有接码链接的（如 310 亿词元那款），用卡密里的邮箱和密码登录 outlook.com 查收。",
        img: "/blog/muse-youxiang/step-2.png",
        caption: "图 2：输入登录验证码",
      },
    ],
  },
  {
    title: "二、打开 Meta Account（账号设置）",
    steps: [
      {
        n: 3,
        text: "登录后，点页面左下角的菜单，再点「设置」。",
        img: "/blog/muse-youxiang/step-3.png",
        caption: "图 3：左下角菜单 → 设置",
      },
      {
        n: 4,
        text: "在设置的「通用」里，点「Meta 账户」。",
        img: "/blog/muse-youxiang/step-4.png",
        caption: "图 4：通用 → Meta 账户",
      },
      {
        n: 5,
        text: "打开 Meta Account 首页（Home）后，点显示邮箱的那一栏。",
        img: "/blog/muse-youxiang/step-5.png",
        caption: "图 5：Meta Account 首页，点邮箱栏",
      },
      {
        n: 6,
        text: "弹出「Your account」（你的账号）后，再点「Default contact info」（默认联系方式）下面的邮箱。",
        img: "/blog/muse-youxiang/step-6.png",
        caption: "图 6：Your account → 点邮箱",
      },
    ],
  },
  {
    title: "三、添加并验证你自己的邮箱",
    steps: [
      {
        n: 7,
        text: "进入「Default contact info」后，点底部蓝字「Add or edit contact info」（添加或编辑联系方式）。",
        img: "/blog/muse-youxiang/step-7.png",
        caption: "图 7：Add or edit contact info",
      },
      {
        n: 8,
        text: "在「Contact info」（联系方式）页面点「Add new contact info」（添加新联系方式），再在展开的选项里点「Add email」（添加邮箱）。",
        img: "/blog/muse-youxiang/step-8.png",
        caption: "图 8：Add new contact info → Add email",
      },
      {
        n: 9,
        text: "填你自己的邮箱，点「Next」（下一步）。如果提示这个邮箱不能用，换一个你自己的其他邮箱再试。",
        img: "/blog/muse-youxiang/step-9.png",
        caption: "图 9：填写你自己的邮箱",
      },
      {
        n: 10,
        text: "去你的新邮箱查收 Meta 发来的确认码，填进来，点「Next」。收不到的话，先看看垃圾箱。验证成功后，页面会自动回到 Meta Account。",
        img: "/blog/muse-youxiang/step-10.png",
        caption: "图 10：输入确认码",
      },
    ],
  },
  {
    title: "四、把新邮箱设为默认",
    steps: [
      {
        n: 11,
        text: "回到 Meta Account 后，照第 5、6 步，再打开一次「Default contact info」：先点邮箱栏，再在「Your account」里点邮箱。",
        img: "/blog/muse-youxiang/step-11.png",
        caption: "图 11：选中新邮箱设为默认",
      },
      {
        n: 12,
        text: "这时「Default」下面有两个邮箱。点新邮箱那一行右边的圆圈选中它，看到「Default contact point updated」（默认联系方式已更新）就设置好了。",
      },
    ],
  },
  {
    title: "五、最后删除旧邮箱",
    steps: [
      {
        n: 13,
        text: "还是在「Default contact info」里，点「Add or edit contact info」进入「Contact info」，然后点旧邮箱那一行，也就是卡密里的微软邮箱。",
        img: "/blog/muse-youxiang/step-12.png",
        caption: "图 12：点旧邮箱这一行",
      },
      {
        n: 14,
        text: "先确认页面顶部显示的是旧邮箱，再点红字「Delete email」（删除邮箱）。",
        img: "/blog/muse-youxiang/step-13.png",
        caption: "图 13：点 Delete email",
      },
      {
        n: 15,
        text: "弹出确认框，提示删除后这个邮箱就不能再用来登录、重置密码或接收通知了。确认新邮箱已经验证好、也设成默认了，再点蓝色的「Delete」。",
        img: "/blog/muse-youxiang/step-14.png",
        caption: "图 14：确认删除",
      },
      {
        n: 16,
        text: "看到「Email deleted」（邮箱已删除）就全部完成了。以后登录 Muse，直接用你自己的新邮箱收验证码就行。",
        img: "/blog/muse-youxiang/step-15.png",
        caption: "图 15：完成",
      },
    ],
  },
];

const faqs = [
  "提示这是唯一的联系方式、删不掉旧邮箱：说明新邮箱还没加成功。回到第三部分重新添加、验证新邮箱，设成默认后再删。",
  "新邮箱收不到确认码：先看垃圾箱，等一两分钟再试；还是收不到的话，换一个邮箱。",
  "还没换好邮箱，卡密里的邮箱就登录不上了：请带上订单号联系客服。",
];

export default function MuseDengluYouxiang() {
  return (
    <article className="blog-article">
      <h1>Muse 成品号登录邮箱换成自己的（图文教程）</h1>
      <p className="blog-lead">
        把成品号的登录邮箱换成自己的：先登录，再到 Meta Account 里加新邮箱、设默认，最后删旧邮箱。
      </p>
      <time dateTime="2026-10-12">2026-10-12</time>
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.steps.map((step) => (
            <div key={step.n}>
              <h3>
                第 {step.n} 步：{step.text}
              </h3>
              {step.img && (
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={step.img} alt={step.caption ?? `第 ${step.n} 步示意图`} />
                  {step.caption && <figcaption>{step.caption}</figcaption>}
                </figure>
              )}
            </div>
          ))}
        </section>
      ))}
      <h2>常见问题</h2>
      <ul>
        {faqs.map((faq) => (
          <li key={faq.slice(0, 12)}>{faq}</li>
        ))}
      </ul>
      <Link className="blog-back" href="/blog">
        ← 返回博客列表
      </Link>
    </article>
  );
}
