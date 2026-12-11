import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./blog.css";

export const metadata: Metadata = {
  title: "博客 · 连接指南",
  description: "连接指南的教程博客：客户端安装、账号登录与常见问题。",
};

export default function BlogLayout({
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
            <span className="brand-caption">BLOG</span>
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
      <main className="blog-container">{children}</main>
      <footer>
        <span>
          连接指南博客 <span className="footer-dot">·</span>{" "}
          教程与常见问题
        </span>
        <span>
          <Link href="/">返回安装指南</Link>
        </span>
      </footer>
    </>
  );
}
