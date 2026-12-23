import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";
import { parseSubscriptionUserinfo } from "./sub-pool";

// sub_links = 账号池（上游订阅账号）；sub_grants = 发给用户的带有效期链接，
// 每条 grant 绑定一个池账号，过期或停用后代理入口直接拦截。
export type SubLink = {
  key: string;
  label: string;
  mihomoUrl: string;
  shadowrocketUrl: string;
  trafficTotal: number | null;
  trafficDownload: number | null;
  trafficExpire: number | null;
  trafficCheckedAt: number | null;
  trafficPrevDownload: number | null;
  trafficPrevCheckedAt: number | null;
  activeGrants: number;
  createdAt: number;
  updatedAt: number;
};

export type SubGrant = {
  key: string;
  label: string;
  note: string;
  accountKey: string;
  accountLabel: string;
  months: number;
  expiresAt: number;
  disabled: number;
  createdAt: number;
  updatedAt: number;
};

type SubBindings = {
  TEXT_SHARE_DB: D1Database;
  SUB_ADMIN_TOKEN?: string;
};

async function bindings(): Promise<SubBindings> {
  const { env } = await getCloudflareContext({ async: true });
  return env as typeof env & SubBindings;
}

export async function subDb(): Promise<D1Database> {
  const { TEXT_SHARE_DB: db } = await bindings();
  if (!db) throw new Error("sub links db unavailable");
  return db;
}

const LINK_COLUMNS = `l.key, l.label, l.mihomo_url AS mihomoUrl,
  l.shadowrocket_url AS shadowrocketUrl,
  l.traffic_total AS trafficTotal, l.traffic_download AS trafficDownload,
  l.traffic_expire AS trafficExpire, l.traffic_checked_at AS trafficCheckedAt,
  l.traffic_prev_download AS trafficPrevDownload,
  l.traffic_prev_checked_at AS trafficPrevCheckedAt,
  l.created_at AS createdAt, l.updated_at AS updatedAt,
  (SELECT COUNT(*) FROM sub_grants g
    WHERE g.account_key = l.key AND g.disabled = 0 AND g.expires_at > ?) AS activeGrants`;

export async function getSubLink(key: string): Promise<SubLink | null> {
  const db = await subDb();
  return db
    .prepare(`SELECT ${LINK_COLUMNS} FROM sub_links l WHERE l.key = ?`)
    .bind(Date.now(), key)
    .first<SubLink>();
}

export async function listSubLinks(): Promise<SubLink[]> {
  const db = await subDb();
  const { results } = await db
    .prepare(
      `SELECT ${LINK_COLUMNS} FROM sub_links l ORDER BY l.created_at ASC`,
    )
    .bind(Date.now())
    .all<SubLink>();
  return results;
}

export async function upsertSubLink(link: {
  key: string;
  label: string;
  mihomoUrl: string;
  shadowrocketUrl: string;
}): Promise<void> {
  const db = await subDb();
  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO sub_links (key, label, mihomo_url, shadowrocket_url, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         label = excluded.label,
         mihomo_url = excluded.mihomo_url,
         shadowrocket_url = excluded.shadowrocket_url,
         traffic_checked_at = NULL,
         updated_at = excluded.updated_at`,
    )
    .bind(link.key, link.label, link.mihomoUrl, link.shadowrocketUrl, now, now)
    .run();
}

export async function deleteSubLink(key: string): Promise<void> {
  const db = await subDb();
  await db.batch([
    db.prepare("DELETE FROM sub_grants WHERE account_key = ?").bind(key),
    db.prepare("DELETE FROM sub_links WHERE key = ?").bind(key),
  ]);
}

// 刷新账号池流量：抓上游响应头的 subscription-userinfo 落库，
// 后台展示剩余流量与挑选账号都以此为准。单个账号失败不影响其他。
export async function refreshTraffic(force = false): Promise<void> {
  const links = await listSubLinks();
  const db = await subDb();
  const staleBefore = Date.now() - 10 * 60 * 1000;
  await Promise.all(
    links.map(async (link) => {
      if (!force && link.trafficCheckedAt && link.trafficCheckedAt > staleBefore)
        return;
      const url = link.mihomoUrl || link.shadowrocketUrl;
      if (!url) return;
      try {
        const res = await fetch(url, {
          headers: { "user-agent": "clash.meta" },
          signal: AbortSignal.timeout(20000),
        });
        const info = parseSubscriptionUserinfo(
          res.headers.get("subscription-userinfo"),
        );
        await res.body?.cancel().catch(() => undefined);
        if (!info) return;
        // 历史快照至少隔 6 小时才滚动，日均消耗才不被频繁刷新冲没。
        const rollPrev =
          link.trafficCheckedAt !== null &&
          link.trafficDownload !== null &&
          Date.now() - link.trafficCheckedAt >= 6 * 3600 * 1000;
        await db
          .prepare(
            `UPDATE sub_links SET traffic_total = ?, traffic_download = ?,
             traffic_expire = ?, traffic_checked_at = ?,
             traffic_prev_download = CASE WHEN ? THEN ? ELSE traffic_prev_download END,
             traffic_prev_checked_at = CASE WHEN ? THEN ? ELSE traffic_prev_checked_at END
             WHERE key = ?`,
          )
          .bind(
            info.total,
            info.download,
            info.expire,
            Date.now(),
            rollPrev ? 1 : 0,
            link.trafficDownload,
            rollPrev ? 1 : 0,
            link.trafficCheckedAt,
            link.key,
          )
          .run();
      } catch {
        // 上游暂时抓不到就保留旧数据。
      }
    }),
  );
}

const GRANT_COLUMNS = `g.key, g.label, g.note, g.account_key AS accountKey,
  COALESCE(l.label, g.account_key) AS accountLabel, g.months,
  g.expires_at AS expiresAt, g.disabled,
  g.created_at AS createdAt, g.updated_at AS updatedAt`;

export async function getSubGrant(key: string): Promise<SubGrant | null> {
  const db = await subDb();
  return db
    .prepare(
      `SELECT ${GRANT_COLUMNS} FROM sub_grants g
       LEFT JOIN sub_links l ON l.key = g.account_key WHERE g.key = ?`,
    )
    .bind(key)
    .first<SubGrant>();
}

export async function listSubGrants(): Promise<SubGrant[]> {
  const db = await subDb();
  const { results } = await db
    .prepare(
      `SELECT ${GRANT_COLUMNS} FROM sub_grants g
       LEFT JOIN sub_links l ON l.key = g.account_key
       ORDER BY g.created_at DESC`,
    )
    .all<SubGrant>();
  return results;
}

export async function createSubGrant(grant: {
  key: string;
  label: string;
  note?: string;
  accountKey: string;
  months: number;
  expiresAt: number;
}): Promise<void> {
  const db = await subDb();
  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO sub_grants (key, label, note, account_key, months, expires_at, disabled, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .bind(
      grant.key,
      grant.label,
      grant.note ?? "",
      grant.accountKey,
      grant.months,
      grant.expiresAt,
      now,
      now,
    )
    .run();
}

export async function updateSubGrant(
  key: string,
  patch: {
    expiresAt?: number;
    months?: number;
    disabled?: boolean;
    label?: string;
    note?: string;
  },
): Promise<void> {
  const db = await subDb();
  const grant = await getSubGrant(key);
  if (!grant) return;
  await db
    .prepare(
      `UPDATE sub_grants SET expires_at = ?, months = ?, disabled = ?,
       label = ?, note = ?, updated_at = ?
       WHERE key = ?`,
    )
    .bind(
      patch.expiresAt ?? grant.expiresAt,
      patch.months ?? grant.months,
      patch.disabled === undefined ? grant.disabled : patch.disabled ? 1 : 0,
      patch.label ?? grant.label,
      patch.note ?? grant.note,
      Date.now(),
      key,
    )
    .run();
}

export async function deleteSubGrant(key: string): Promise<void> {
  const db = await subDb();
  await db.prepare("DELETE FROM sub_grants WHERE key = ?").bind(key).run();
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// 后台鉴权：Authorization: Bearer <SUB_ADMIN_TOKEN>，哈希后定长比较。
export async function isSubAdmin(req: Request): Promise<boolean> {
  const { SUB_ADMIN_TOKEN } = await bindings().catch(
    () => ({}) as SubBindings,
  );
  const expected = SUB_ADMIN_TOKEN ?? process.env.SUB_ADMIN_TOKEN;
  if (!expected) return false;
  const header = req.headers.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!provided) return false;
  const [a, b] = await Promise.all([sha256Hex(provided), sha256Hex(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
