import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

export type SubLink = {
  key: string;
  label: string;
  mihomoUrl: string;
  shadowrocketUrl: string;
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

export async function getSubLink(key: string): Promise<SubLink | null> {
  const db = await subDb();
  return db
    .prepare(
      "SELECT key, label, mihomo_url AS mihomoUrl, shadowrocket_url AS shadowrocketUrl, created_at AS createdAt, updated_at AS updatedAt FROM sub_links WHERE key = ?",
    )
    .bind(key)
    .first<SubLink>();
}

export async function listSubLinks(): Promise<SubLink[]> {
  const db = await subDb();
  const { results } = await db
    .prepare(
      "SELECT key, label, mihomo_url AS mihomoUrl, shadowrocket_url AS shadowrocketUrl, created_at AS createdAt, updated_at AS updatedAt FROM sub_links ORDER BY created_at ASC",
    )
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
         updated_at = excluded.updated_at`,
    )
    .bind(link.key, link.label, link.mihomoUrl, link.shadowrocketUrl, now, now)
    .run();
}

export async function deleteSubLink(key: string): Promise<void> {
  const db = await subDb();
  await db.prepare("DELETE FROM sub_links WHERE key = ?").bind(key).run();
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
