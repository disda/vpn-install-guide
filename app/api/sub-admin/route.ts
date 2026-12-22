import { NextResponse } from "next/server";
import { isValidSubKey, isValidUpstreamUrl } from "@/lib/sub-proxy";
import {
  deleteSubLink,
  isSubAdmin,
  listSubLinks,
  upsertSubLink,
} from "@/lib/sub-store";

// 订阅后台接口：管理稳定别名 -> 上游订阅地址的对应关系。
// 全部操作要求 Authorization: Bearer <SUB_ADMIN_TOKEN>。
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function unauthorized() {
  return NextResponse.json(
    { error: "unauthorized" },
    { status: 401, headers: NO_STORE },
  );
}

export async function GET(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  return NextResponse.json(
    { links: await listSubLinks() },
    { headers: NO_STORE },
  );
}

function randomSuffix(): string {
  return [...crypto.getRandomValues(new Uint8Array(12))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "bad_request" },
      { status: 400, headers: NO_STORE },
    );
  }
  const label = String(body.label ?? "").trim().slice(0, 100);
  const mihomoUrl = String(body.mihomoUrl ?? "").trim();
  const shadowrocketUrl = String(body.shadowrocketUrl ?? "").trim();
  let key = String(body.key ?? "").trim().toLowerCase();
  if (!key) {
    const slug =
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 20) || "sub";
    key = `${slug}-${randomSuffix()}`;
  }
  if (!isValidSubKey(key)) {
    return NextResponse.json(
      { error: "别名只能用小写字母、数字和连字符，3-64 位" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!mihomoUrl && !shadowrocketUrl) {
    return NextResponse.json(
      { error: "至少填一个上游地址" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!isValidUpstreamUrl(mihomoUrl) || !isValidUpstreamUrl(shadowrocketUrl)) {
    return NextResponse.json(
      { error: "上游地址必须是 https 公网链接" },
      { status: 400, headers: NO_STORE },
    );
  }
  await upsertSubLink({ key, label, mihomoUrl, shadowrocketUrl });
  return NextResponse.json({ ok: true, key }, { headers: NO_STORE });
}

export async function DELETE(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  const key = new URL(req.url).searchParams.get("key") ?? "";
  if (!isValidSubKey(key)) {
    return NextResponse.json(
      { error: "bad_key" },
      { status: 400, headers: NO_STORE },
    );
  }
  await deleteSubLink(key);
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
