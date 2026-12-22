import {
  isValidUpstreamUrl,
  normalizeSubClient,
  subResponseHeaders,
} from "@/lib/sub-proxy";
import { getSubGrant, getSubLink } from "@/lib/sub-store";

// 订阅统一拉取入口：/sub/<别名>/mihomo 与 /sub/<别名>/shadowrocket。
// 别名分两种：账号池直达链接（后台配置上游，链接不变），以及发给用户的
// 带有效期链接（绑定一个池账号，过期或停用直接拦截）。
export const dynamic = "force-dynamic";

function plain(status: number, text: string) {
  return new Response(text, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string; client: string }> },
) {
  const { key, client: clientParam } = await params;
  const client = normalizeSubClient(clientParam);
  if (!client) return plain(404, "not found");

  const grant = await getSubGrant(key).catch(() => null);
  let accountKey = key;
  let expireOverrideMs: number | undefined;
  if (grant) {
    if (grant.disabled) return plain(403, "subscription disabled");
    if (Date.now() >= grant.expiresAt)
      return plain(403, "subscription expired");
    accountKey = grant.accountKey;
    expireOverrideMs = grant.expiresAt;
  }

  const link = await getSubLink(accountKey).catch(() => null);
  const upstream = link
    ? client === "mihomo"
      ? link.mihomoUrl
      : link.shadowrocketUrl
    : "";
  if (!upstream || !isValidUpstreamUrl(upstream))
    return plain(404, "not found");

  try {
    const res = await fetch(upstream, {
      headers: {
        // 透传客户端 UA，上游可能按 UA 返回不同格式。
        "user-agent": req.headers.get("user-agent") ?? "clash.meta",
        accept: req.headers.get("accept") ?? "*/*",
      },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return plain(502, "upstream error");
    return new Response(res.body, {
      status: 200,
      headers: subResponseHeaders(res.headers, expireOverrideMs),
    });
  } catch {
    return plain(502, "upstream unreachable");
  }
}
