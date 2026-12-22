import { NextResponse } from "next/server";
import { isValidSubKey, isValidUpstreamUrl } from "@/lib/sub-proxy";
import {
  addMonths,
  isValidGrantMonths,
  PERMANENT_EXPIRES_AT,
  pickAccount,
} from "@/lib/sub-pool";
import {
  createSubGrant,
  deleteSubGrant,
  deleteSubLink,
  getSubGrant,
  isSubAdmin,
  listSubGrants,
  listSubLinks,
  refreshTraffic,
  updateSubGrant,
  upsertSubLink,
} from "@/lib/sub-store";

// 订阅后台接口：账号池（上游地址）+ 用户链接（带有效期，自动挑账号）。
// 全部操作要求 Authorization: Bearer <SUB_ADMIN_TOKEN>。
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function unauthorized() {
  return json({ error: "unauthorized" }, 401);
}

export async function GET(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  const refresh = new URL(req.url).searchParams.get("refresh") === "1";
  await refreshTraffic(refresh).catch(() => undefined);
  const [links, grants] = await Promise.all([listSubLinks(), listSubGrants()]);
  return json({ links, grants });
}

function randomSuffix(): string {
  return [...crypto.getRandomValues(new Uint8Array(12))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function slugify(label: string): string {
  return (
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 20) || "sub"
  );
}

export async function POST(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const action = String(body.action ?? "upsert-account");

  if (action === "create-grant") {
    const label = String(body.label ?? "").trim().slice(0, 100);
    // 有效期三选一：预设月数（1/3/6/12）、自定义到期时间戳 expiresAt、永不过期 permanent。
    const permanent = body.permanent === true;
    const customExpiresAt = Number(body.expiresAt);
    const months = Number(body.months);
    const useCustom = Number.isFinite(customExpiresAt) && customExpiresAt > 0;
    if (permanent) {
      // 永不过期，不校验月数与自定义日期
    } else if (useCustom) {
      const maxExpiresAt = addMonths(Date.now(), 60);
      if (customExpiresAt <= Date.now() || customExpiresAt > maxExpiresAt)
        return json({ error: "到期时间须在未来 5 年内" }, 400);
    } else if (!isValidGrantMonths(months)) {
      return json({ error: "有效期只能选 1、3、6、12 个月或自定义到期" }, 400);
    }
    // 生成前先刷新各账号剩余流量，再按连接数最少、剩余流量最多挑账号。
    await refreshTraffic(true).catch(() => undefined);
    const accounts = (await listSubLinks()).filter(
      (link) => link.mihomoUrl || link.shadowrocketUrl,
    );
    const account = pickAccount(accounts);
    if (!account) return json({ error: "账号池是空的，先添加上游账号" }, 400);
    const key = `${slugify(label)}-${randomSuffix()}`;
    const expiresAt = permanent
      ? PERMANENT_EXPIRES_AT
      : useCustom
        ? customExpiresAt
        : addMonths(Date.now(), months);
    await createSubGrant({
      key,
      label,
      note: String(body.note ?? "").trim().slice(0, 500),
      accountKey: account.key,
      months: permanent || useCustom ? 0 : months,
      expiresAt,
    });
    return json({
      ok: true,
      grant: {
        key,
        label,
        note: String(body.note ?? "").trim().slice(0, 500),
        accountKey: account.key,
        accountLabel: account.label,
        months: permanent || useCustom ? 0 : months,
        expiresAt,
      },
    });
  }

  if (action === "update-grant-note") {
    const key = String(body.key ?? "");
    const grant = await getSubGrant(key);
    if (!grant) return json({ error: "链接不存在" }, 404);
    await updateSubGrant(key, {
      label: String(body.label ?? grant.label).trim().slice(0, 100),
      note: String(body.note ?? "").trim().slice(0, 500),
    });
    return json({ ok: true, key });
  }

  if (action === "extend-grant") {
    const key = String(body.key ?? "");
    const months = Number(body.months);
    if (!isValidGrantMonths(months))
      return json({ error: "延期只能选 1、3、6、12 个月" }, 400);
    const grant = await getSubGrant(key);
    if (!grant) return json({ error: "链接不存在" }, 404);
    // 从到期日往后延；已过期的从今天起算。
    const base = Math.max(Date.now(), grant.expiresAt);
    const expiresAt = addMonths(base, months);
    await updateSubGrant(key, {
      expiresAt,
      months: grant.months + months,
      disabled: false,
    });
    return json({ ok: true, key, expiresAt });
  }

  if (action === "toggle-grant") {
    const key = String(body.key ?? "");
    const grant = await getSubGrant(key);
    if (!grant) return json({ error: "链接不存在" }, 404);
    await updateSubGrant(key, { disabled: !grant.disabled });
    return json({ ok: true, key, disabled: !grant.disabled });
  }

  // 默认：新增/更新账号池上游地址。
  const label = String(body.label ?? "").trim().slice(0, 100);
  const mihomoUrl = String(body.mihomoUrl ?? "").trim();
  const shadowrocketUrl = String(body.shadowrocketUrl ?? "").trim();
  let key = String(body.key ?? "").trim().toLowerCase();
  if (!key) key = `${slugify(label)}-${randomSuffix()}`;
  if (!isValidSubKey(key))
    return json({ error: "别名只能用小写字母、数字和连字符，3-64 位" }, 400);
  if (!mihomoUrl && !shadowrocketUrl)
    return json({ error: "至少填一个上游地址" }, 400);
  if (!isValidUpstreamUrl(mihomoUrl) || !isValidUpstreamUrl(shadowrocketUrl))
    return json({ error: "上游地址必须是 https 公网链接" }, 400);
  await upsertSubLink({ key, label, mihomoUrl, shadowrocketUrl });
  await refreshTraffic(true).catch(() => undefined);
  return json({ ok: true, key });
}

export async function DELETE(req: Request) {
  if (!(await isSubAdmin(req))) return unauthorized();
  const params = new URL(req.url).searchParams;
  const grantKey = params.get("grant");
  if (grantKey) {
    if (!isValidSubKey(grantKey)) return json({ error: "bad_key" }, 400);
    await deleteSubGrant(grantKey);
    return json({ ok: true });
  }
  const key = params.get("key") ?? "";
  if (!isValidSubKey(key)) return json({ error: "bad_key" }, 400);
  await deleteSubLink(key);
  return json({ ok: true });
}
