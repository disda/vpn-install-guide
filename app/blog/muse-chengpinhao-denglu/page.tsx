import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Muse成品号登录教程 · 连接指南",
  description:
    "Muse成品号登录教程：打开收到的卡密，到 Muse 官网输入账号发送验证码，再复制接码链接到浏览器打开，1 分钟上手。",
  alternates: { canonical: "/blog/muse-chengpinhao-denglu" },
  openGraph: {
    type: "article",
    url: "/blog/muse-chengpinhao-denglu",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/muse-chengpinhao-cover.jpg"],
  },
  twitter: { card: "summary_large_image", images: ["/blog/muse-chengpinhao-cover.jpg"] },
};

export default function MuseChengpinhaoDenglu() {
  return (
    <article className="blog-article">
      <h1>Muse成品号登录教程</h1>
      <p className="blog-lead">成品号看这里，手搓号不要看这个。</p>
      <time dateTime="2026-10-30">2026-10-30</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/muse-chengpinhao-cover.jpg"
          alt="成品号账号登录教程，1 分钟上手"
        />
      </figure>
      <h2>三步上手</h2>
      <ol>
        <li>打开收到的卡密</li>
        <li>打开Muse官网输入账号发送验证码</li>
        <li>复制接码链接，打开浏览器粘贴。回车！</li>
      </ol>
      <h3>1. 打开收到的卡密</h3>
      <div className="blog-shot">
        <p>*stock_secret_20261030_131557.txt - 记事本</p>
        <p>文件(F) 编辑(E) 格式(O) 查看(V) 帮助(H)</p>
        <p>E5ceS6eeti@quicksend17.click</p>
        <p>
          复制此链接打开邮箱获取登录验证码：
          https://generator.email/E5ceS6eeti@quicksend17.click
        </p>
        <p className="blog-shot-note">Muse账号 → 上面的邮箱；验证码获取链接 → 上面的链接。</p>
      </div>
      <h3>2. 打开Muse官网输入账号发送验证码</h3>
      <div className="blog-shot">
        <p>浏览器地址栏：muse.ai</p>
        <p>页面左上角：Meta；右上角按钮：登录</p>
        <p>大标题：Muse 🐶，智能 AI 为你畅享</p>
        <p>登录框：登录或创建账户</p>
        <p>邮箱输入框：E5ceS6eeti@quicksend17.click</p>
        <p>提示：你可能会通过你的手机号码收到我们的短信通知。详细了解</p>
        <p>蓝色按钮：继续</p>
        <p className="blog-shot-note">输入账户 → 在邮箱输入框里填上面卡密里的邮箱。</p>
      </div>
      <h3>3. 复制接码链接，打开浏览器粘贴。回车！</h3>
      <div className="blog-shot">
        <p>把卡密里的链接选中（红框标出），复制后粘贴到浏览器地址栏。</p>
        <p>浏览器地址栏：https://generator.email/E5ceS6eeti@quicksend17.click</p>
        <p className="blog-shot-note">输入网址 → 把链接粘贴到地址栏后回车。</p>
      </div>
      <h2>这里看验证码？</h2>
      <p>进入网站后获取登录Muse的验证码。</p>
      <pre>
        <code>{`{"code":1,"msg":"ok","data":{"code":"124577 is your Meta confirmation code.","code_time":"2026 11 16 17:43:57","expired_date":"2027 02 09 00:00:00"}}`}</code>
      </pre>
      <p>上面返回结果里的 124577 就是登录验证码。</p>
      <div className="blog-shot">
        <p>邮箱验证码页面</p>
        <p>邮箱：qfvapch6042d@hotmail.com</p>
        <p>最新验证码：570 441</p>
        <p>按钮：校验验证码；刷新；等待新邮件</p>
        <p>自动更新中 · 上次查询 11/16 01:09:27 UTC+8</p>
        <p>使用说明：收到新邮件时会自动刷新页面验证码。</p>
        <p>近期验证码：notification@email.meta.com 11/16 01:06:18 UTC+8</p>
        <p>
          注意：这里的邮箱和验证码与上面 JSON 里的不是同一组示例，按原文照录。
        </p>
      </div>
      <Link className="blog-back" href="/blog">
        ← 返回博客列表
      </Link>
    </article>
  );
}
