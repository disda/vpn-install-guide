import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "../text/text.css";
import "./mail.css";

export const metadata: Metadata = {
  title: "邮箱取件工具 · 连接指南",
  description:
    "微软邮箱令牌号在线取件：粘贴购买的整行信息，一键取最新邮件并提取验证码。",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function MailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/">
            <span className="brand-mark"><ArrowUpRight size={18} aria-hidden="true" /></span>连接指南
            <span className="brand-divider" />
            <span className="brand-caption">MAIL TOOL</span>
          </Link>
          <div className="header-actions">
            <Link className="header-help" href="/blog">
              博客 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link className="header-help" href="/">
              返回安装指南 <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>
      <main className="text-container">{children}</main>
      <footer>
        <span>
          邮箱取件工具 <span className="footer-dot">·</span>{" "}
          账号只存浏览器本地
        </span>
        <span>支持收件箱与垃圾箱</span>
      </footer>
    </>
  );
}
