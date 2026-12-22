<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 部署纪律

guide.wepic.top 只能从 main 分支部署。2026-12-22 曾从旧分支 tmp-deploy 部署博客文章，覆盖线上 Worker，导致订阅后台 /sub-admin 与全部用户链接 /sub/* 404。部署前先确认当前分支是 main 且包含最新提交；临时分支写完先合回 main 再部署。
