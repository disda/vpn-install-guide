// 用户链接的账号挑选与有效期计算（纯函数，可测）。
// 挑选规则：先排除剩余流量不足 10% 的账号（全都不足时不排除），
// 再按已分配的有效用户链接数最少、剩余流量最多排序，选中第一个。

export type PoolAccount = {
  key: string;
  trafficTotal: number | null;
  trafficDownload: number | null;
  activeGrants: number;
};

export function remainingTraffic(account: PoolAccount): number | null {
  if (account.trafficTotal === null || account.trafficDownload === null)
    return null;
  return Math.max(0, account.trafficTotal - account.trafficDownload);
}

export function pickAccount<T extends PoolAccount>(accounts: T[]): T | null {
  if (accounts.length === 0) return null;
  const withTraffic = accounts.filter((account) => {
    const remaining = remainingTraffic(account);
    return (
      remaining !== null &&
      account.trafficTotal !== null &&
      account.trafficTotal > 0 &&
      remaining / account.trafficTotal >= 0.1
    );
  });
  const pool = withTraffic.length > 0 ? withTraffic : accounts;
  return [...pool].sort((a, b) => {
    if (a.activeGrants !== b.activeGrants)
      return a.activeGrants - b.activeGrants;
    return (remainingTraffic(b) ?? -1) - (remainingTraffic(a) ?? -1);
  })[0];
}

export function parseSubscriptionUserinfo(
  value: string | null,
): { total: number; download: number; expire: number } | null {
  if (!value) return null;
  const fields = new Map<string, number>();
  for (const part of value.split(";")) {
    const [name, raw] = part.split("=").map((piece) => piece.trim());
    const num = Number(raw);
    if (name && Number.isFinite(num)) fields.set(name, num);
  }
  const total = fields.get("total");
  if (total === undefined) return null;
  return {
    total,
    download: (fields.get("download") ?? 0) + (fields.get("upload") ?? 0),
    expire: fields.get("expire") ?? 0,
  };
}

export const GRANT_MONTHS = [1, 3, 6, 12] as const;

export function isValidGrantMonths(months: number): boolean {
  return (GRANT_MONTHS as readonly number[]).includes(months);
}

// 按日历月加有效期，月末自动钳制（1 月 31 日 + 1 个月 = 2 月 28 日）。
export function addMonths(fromMs: number, months: number): number {
  const date = new Date(fromMs);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return date.getTime();
}

/** 永不过期链接的到期时间戳（9999-12-31），代理校验恒通过。 */
export const PERMANENT_EXPIRES_AT = 253402300799999;

export function isPermanentGrant(expiresAt: number): boolean {
  return expiresAt >= PERMANENT_EXPIRES_AT;
}
