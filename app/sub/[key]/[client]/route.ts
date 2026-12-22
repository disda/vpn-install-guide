import {
  isValidUpstreamUrl,
  normalizeSubClient,
  subResponseHeaders,
} from "@/lib/sub-proxy";
import { getSubLink } from "@/lib/sub-store";

// 订阅统一拉取入口：/sub/<别名>/mihomo 与 /sub/<别名>/shadowrocket。
// 别名对应的上游地址在后台 /sub-admin 配置（存 D1），上游变更只改后台，
// 这条稳定链接不变。服务端抓上游并原样返回，响应不缓存。
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string; client: string }> },
) {
  const { key, client: clientParam } = await params;
  const client = normalizeSubClient(clientParam);
  const link = client ? await getSubLink(key).catch(() => null) : null;
  const upstream = link
    ? client === "mihomo"
      ? link.mihomoUrl
      : link.shadowrocketUrl
    : "";
  if (!upstream || !isValidUpstreamUrl(upstream)) {
    return new Response("not found", {
      status: 404,
      headers: { "cache-control": "no-store" },
    });
  }
  try {
    const res = await fetch(upstream, {
      headers: {
        // 透传客户端 UA，上游可能按 UA 返回不同格式。
        "user-agent": req.headers.get("user-agent") ?? "clash.meta",
        accept: req.headers.get("accept") ?? "*/*",
      },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      return new Response("upstream error", {
        status: 502,
        headers: { "cache-control": "no-store" },
      });
    }
    return new Response(res.body, {
      status: 200,
      headers: subResponseHeaders(res.headers),
    });
  } catch {
    return new Response("upstream unreachable", {
      status: 502,
      headers: { "cache-control": "no-store" },
    });
  }
}
