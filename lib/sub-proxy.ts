// 订阅统一拉取：guide 域名下用稳定别名代理上游订阅链接。
// 别名与上游地址的对应关系存在 D1（后台 /sub-admin 管理），上游变更只改后台，
// 发给用户的稳定链接 /sub/<别名>/mihomo 不变。别名带随机后缀，猜不到。
export type SubClient = "mihomo" | "shadowrocket";

export function normalizeSubClient(value: string): SubClient | null {
  if (value === "mihomo" || value === "clash") return "mihomo";
  if (value === "shadowrocket" || value === "sr") return "shadowrocket";
  return null;
}

export function isValidSubKey(key: string): boolean {
  return /^[a-z0-9][a-z0-9-]{2,63}$/.test(key);
}

// 上游只允许 https 公网地址，避免后台误填或被当内网跳板。
export function isValidUpstreamUrl(value: string): boolean {
  if (!value) return true; // 允许只配一种客户端，另一项留空
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local")) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const [a, b] = host.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 169 && b === 254) return false;
  }
  return true;
}

// 透传给客户端的响应头：流量/到期信息与更新间隔都在这里，漏了客户端就显示不出用量。
const PASSTHROUGH_HEADERS = [
  "content-type",
  "subscription-userinfo",
  "profile-update-interval",
  "content-disposition",
] as const;

export function subResponseHeaders(
  upstream: Headers,
  expireOverrideMs?: number,
): Headers {
  const headers = new Headers();
  for (const name of PASSTHROUGH_HEADERS) {
    const value = upstream.get(name);
    if (value) headers.set(name, value);
  }
  // 用户链接把客户端显示的到期时间换成链接自身的到期时间，而不是上游账号的。
  // 永不过期链接（9999 年）不覆盖，避免客户端显示离谱日期。
  if (expireOverrideMs && expireOverrideMs < 4102444800000) {
    const expireSeconds = Math.floor(expireOverrideMs / 1000);
    const userinfo = headers.get("subscription-userinfo");
    headers.set(
      "subscription-userinfo",
      userinfo
        ? userinfo.replace(/expire=\d+/, `expire=${expireSeconds}`)
        : `upload=0; download=0; total=0; expire=${expireSeconds}`,
    );
  }
  if (!headers.has("content-type"))
    headers.set("content-type", "text/plain; charset=utf-8");
  // 订阅内容含节点凭证，禁止任何中间缓存与搜索引擎收录。
  headers.set("cache-control", "no-store");
  headers.set("x-robots-tag", "noindex, nofollow");
  return headers;
}
