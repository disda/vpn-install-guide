// 用户链接的账号挑选与有效期计算（纯函数，可测）。
// 挑选规则：先排除剩余流量不足 10% 的账号（全都不足时不排除），
// 再按负载权重从低到高排序，选中第一个。权重 = 已用流量比例
// + 有效链接数 × 4% + 近期日均消耗折算（每 10GB/天 +10%，封顶 50%）。
// 只看链接条数会把新用户继续塞给跑得最快的账号，所以流量实际用量占大头。

export type PoolAccount = {
  key: string;
  trafficTotal: number | null;
  trafficDownload: number | null;
  trafficCheckedAt?: number | null;
  trafficPrevDownload?: number | null;
  trafficPrevCheckedAt?: number | null;
  activeGrants: number;
};

/** 近期日均消耗（字节/天）；没有足够间隔的历史快照时为 null。 */
export function dailyUsageBytes(account: PoolAccount): number | null {
  const { trafficDownload, trafficCheckedAt, trafficPrevDownload, trafficPrevCheckedAt } =
    account;
  if (
    trafficDownload === null ||
    !trafficCheckedAt ||
    trafficPrevDownload === null ||
    trafficPrevDownload === undefined ||
    !trafficPrevCheckedAt
  )
    return null;
  const days = (trafficCheckedAt - trafficPrevCheckedAt) / 86400000;
  const delta = trafficDownload - trafficPrevDownload;
  if (days < 0.25 || delta < 0) return null; // 间隔太短或上游重置过流量
  return delta / days;
}

/** 负载权重，越低越优先。流量未知按已用 50% 中性计。 */
export function accountLoadScore(account: PoolAccount): number {
  const usedRatio =
    account.trafficTotal && account.trafficDownload !== null
      ? Math.min(1, account.trafficDownload / account.trafficTotal)
      : 0.5;
  const dailyGb = (dailyUsageBytes(account) ?? 0) / 1024 ** 3;
  const velocity = Math.min(0.5, dailyGb / 100);
  return usedRatio + account.activeGrants * 0.04 + velocity;
}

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
    const diff = accountLoadScore(a) - accountLoadScore(b);
    if (Math.abs(diff) > 1e-9) return diff;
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
