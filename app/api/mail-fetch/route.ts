import { NextResponse } from "next/server";

// 服务端转发小苹果取件 API（apple.882263.xyz）。
// 上游接口无 CORS 头，浏览器无法直连，故经本站转发；
// refresh_token 只在请求中透传，不落库、不写日志。
const UPSTREAM = "https://apple.882263.xyz/api";

export async function POST(req: Request) {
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
