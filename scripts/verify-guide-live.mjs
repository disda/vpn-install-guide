// 部署后回读：确认订阅后台还在，没被旧版覆盖。
// /sub-admin 应 200；/api/sub-admin 无令牌应 401（404 说明后台代码被覆盖没了）。
// 用 curl 而不是 fetch：本机出网走环境代理，Node fetch 不读代理变量会误报。
import { execFileSync } from "node:child_process";

const checks = [
  { url: "https://guide.wepic.top/sub-admin", expect: 200 },
  { url: "https://guide.wepic.top/api/sub-admin", expect: 401 },
];

function checkOnce() {
  return checks.map(({ url, expect }) => {
    let got;
    try {
      got = Number(
        execFileSync(
          "curl",
          ["-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "15", url],
          { encoding: "utf8" },
        ).trim(),
      );
    } catch {
      got = 0;
    }
    return { url, expect, got, ok: got === expect };
  });
}

// Cloudflare 部署有传播延迟，最多重试约 1 分钟。
let results = checkOnce();
for (let i = 0; i < 6 && results.some((r) => !r.ok); i++) {
  await new Promise((r) => setTimeout(r, 10_000));
  results = checkOnce();
}

for (const r of results) {
  console.log(`${r.ok ? "OK " : "FAIL"} ${r.url} 期望 ${r.expect}，实际 ${r.got || "请求失败"}`);
}
if (results.some((r) => !r.ok)) {
  console.error(
    "\n线上回读异常：订阅后台可能被覆盖。请确认刚才是从 main 部署的，必要时切回 main 重新部署。",
  );
  process.exit(1);
}
console.log("线上回读通过：订阅后台正常。");
