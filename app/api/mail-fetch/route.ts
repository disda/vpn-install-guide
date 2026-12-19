import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { RateLimit } from "@cloudflare/workers-types";

// 服务端转发小苹果取件 API（apple.882263.xyz）。
// 上游接口无 CORS 头，浏览器无法直连，故经本站转发；
// refresh_token 只在请求中透传，不落库、不写日志。
// 页面面向 ToC 用户公开，转发接口必须防滥用：同源校验 +
// 复用本站限流绑定按 IP 限流（10 次/分钟，与长文本分享同一绑定、
// 不同 key 前缀），避免被当成开放代理刷上游、连累本站出口被封。
const UPSTREAM = "https://apple.882263.xyz/api";

async function rateLimited(req: Request): Promise<boolean> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = (env as typeof env & { TEXT_SHARE_RATE_LIMITER?: RateLimit })
      .TEXT_SHARE_RATE_LIMITER;
    if (!limiter) return false;
    const key = `mail-fetch:${req.headers.get("cf-connecting-ip") ?? "local"}`;
    return !(await limiter.limit({ key })).success;
  } catch {
    // 本地开发无 Cloudflare 上下文时放行，线上绑定存在时正常限流。
    return false;
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(req.url).host) {
        return NextResponse.json({ error: "forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
  }
  if (await rateLimited(req)) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const email = String(body.email ?? "").trim();
  const clientId = String(body.client_id ?? "").trim();
  const refreshToken = String(body.refresh_token ?? "").trim();
  const mailbox = body.mailbox === "Junk" ? "Junk" : "INBOX";
  const mode = body.mode === "all" ? "mail-all" : "mail-new";
  if (!email || !clientId || !refreshToken) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  try {
    const res = await fetch(`${UPSTREAM}/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refresh_token: refreshToken,
        client_id: clientId,
        email,
        mailbox,
        response_type: "json",
      }),
      signal: AbortSignal.timeout(45000),
    });
    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text.slice(0, 2000) };
    }
    return NextResponse.json(
      { ok: res.ok, status: res.status, data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "upstream_unreachable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
