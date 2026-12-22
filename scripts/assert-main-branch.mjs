// 部署前守卫：guide.wepic.top 只能从 main 部署。
// 2026-12-22 曾从旧分支部署博客文章，覆盖线上 Worker，
// 导致订阅后台 /sub-admin 与全部用户链接 /sub/* 404，客户连不上才发现。
// 文档纪律挡不住手滑，这里在 npm run deploy 入口直接拦截。
import { execFileSync } from "node:child_process";

function git(args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

const branch = git(["branch", "--show-current"]);
if (branch !== "main") {
  console.error(
    `\n部署已拦截：当前分支是「${branch || "(detached HEAD)"}」，不是 main。\n` +
      "guide.wepic.top 只能从 main 部署，否则会覆盖订阅后台和全部用户链接。\n" +
      "请先把改动合回 main，再切到 main 部署。\n",
  );
  process.exit(1);
}

// 本地 main 落后远端时也拦截：落后意味着这次部署会把别人刚上线的功能覆盖掉。
try {
  git(["fetch", "origin", "main", "--quiet"]);
  const behind = Number(git(["rev-list", "--count", "HEAD..origin/main"]));
  if (behind > 0) {
    console.error(
      `\n部署已拦截：本地 main 落后 origin/main ${behind} 个提交。\n` +
        "直接部署会覆盖远端已上线的功能。请先 git pull --ff-only 再部署。\n",
    );
    process.exit(1);
  }
} catch {
  // fetch 失败（离线等）不阻塞部署，分支检查已经通过。
  console.warn("提示：未能 fetch origin/main 跳过落后检查，仅确认了当前分支是 main。");
}

console.log("部署守卫通过：当前分支 main。");
