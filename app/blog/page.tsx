import Link from "next/link";
import { blogPosts } from "@/lib/blog-posts";

export default function BlogIndex() {
  return (
    <>
      <section className="blog-hero" aria-labelledby="blog-title">
        <h1 id="blog-title">博客</h1>
        <p>教程与常见问题，一篇一篇慢慢写。</p>
      </section>
      <ul className="blog-list">
        {blogPosts.map((post) => (
          <li key={post.slug}>
            <Link className="blog-card" href={`/blog/${post.slug}`}>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
              <time dateTime={post.date}>{post.date}</time>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
