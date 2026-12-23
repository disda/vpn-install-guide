import assert from "node:assert/strict";
import test from "node:test";
import {
  accountLoadScore,
  addMonths,
  dailyUsageBytes,
  isValidGrantMonths,
  parseSubscriptionUserinfo,
  pickAccount,
} from "../lib/sub-pool";
import { subResponseHeaders } from "../lib/sub-proxy";

const GB = 1024 ** 3;
function account(
  key: string,
  downloadGb: number,
  activeGrants: number,
  totalGb = 500,
) {
  return {
    key,
    trafficTotal: totalGb * GB,
    trafficDownload: downloadGb * GB,
    activeGrants,
  };
}

test("挑账号：负载权重最低优先（已用比例 + 连接数）", () => {
  const pool = [account("gmail", 0.3, 0), account("qq", 70, 0), account("163", 0, 0)];
  assert.equal(pickAccount(pool)?.key, "163");
  pool[2].activeGrants = 1;
  assert.equal(pickAccount(pool)?.key, "gmail");
  pool[0].activeGrants = 1;
  // qq 已用 14%，权重高于各挂 1 条的 gmail/163，不再因为条数少被选中
  assert.equal(pickAccount(pool)?.key, "163");
});

test("挑账号：条数相同、用得多的靠后（qq 120GB 场景）", () => {
  const pool = [
    account("gmail", 8.6, 4),
    account("qq", 120, 4),
    account("163", 10.3, 4),
  ];
  assert.equal(pickAccount(pool)?.key, "gmail");
  assert.ok(accountLoadScore(pool[1]) > accountLoadScore(pool[0]) + 0.2);
});

test("日均消耗进权重：跑得快的账号靠后", () => {
  const now = Date.now();
  const fast = {
    ...account("fast", 20, 0),
    trafficCheckedAt: now,
    trafficPrevDownload: 0,
    trafficPrevCheckedAt: now - 2 * 86400000,
  };
  const slow = account("slow", 20, 0);
  assert.equal(dailyUsageBytes(fast), 10 * GB);
  assert.equal(pickAccount([fast, slow])?.key, "slow");
  // 间隔太短或流量重置时不算速度
  assert.equal(
    dailyUsageBytes({ ...fast, trafficPrevCheckedAt: now - 3600000 }),
    null,
  );
  assert.equal(
    dailyUsageBytes({ ...fast, trafficPrevDownload: 30 * GB }),
    null,
  );
});

test("挑账号：剩余流量不足 10% 的先排除", () => {
  const pool = [account("almost-full", 470, 0), account("busy", 10, 5)];
  assert.equal(pickAccount(pool)?.key, "busy");
  // 全部不足时不排除，仍按权重挑
  const allLow = [account("a", 470, 2), account("b", 480, 1)];
  assert.equal(pickAccount(allLow)?.key, "b");
  assert.equal(pickAccount([]), null);
});

test("解析 subscription-userinfo", () => {
  assert.deepEqual(
    parseSubscriptionUserinfo(
      "upload=1; download=310599692; total=536870912000; expire=1806624030",
    ),
    { total: 536870912000, download: 310599693, expire: 1806624030 },
  );
  assert.equal(parseSubscriptionUserinfo(null), null);
  assert.equal(parseSubscriptionUserinfo("garbage"), null);
});

test("有效期月数与日历月加法", () => {
  assert.equal(isValidGrantMonths(1), true);
  assert.equal(isValidGrantMonths(6), true);
  assert.equal(isValidGrantMonths(2), false);
  const jan31 = new Date(2026, 0, 31, 12).getTime();
  const feb = new Date(addMonths(jan31, 1));
  assert.equal(feb.getMonth(), 1);
  assert.equal(feb.getDate(), 28);
  const nextYear = new Date(addMonths(jan31, 12));
  assert.equal(nextYear.getFullYear(), 2027);
  assert.equal(nextYear.getDate(), 31);
});

test("用户链接把客户端到期时间换成链接到期时间", () => {
  const upstream = new Headers({
    "subscription-userinfo":
      "upload=1; download=2; total=3; expire=1806624030",
  });
  const headers = subResponseHeaders(upstream, 1798000000000);
  assert.match(headers.get("subscription-userinfo") ?? "", /expire=1798000000/);
  assert.match(headers.get("subscription-userinfo") ?? "", /total=3/);
});

test("永不过期链接不覆盖客户端到期显示", async () => {
  const { isPermanentGrant, PERMANENT_EXPIRES_AT } = await import(
    "../lib/sub-pool"
  );
  assert.equal(isPermanentGrant(PERMANENT_EXPIRES_AT), true);
  assert.equal(isPermanentGrant(Date.now()), false);
  const upstream = new Headers({
    "subscription-userinfo": "upload=1; download=2; total=3; expire=1806624030",
  });
  const headers = subResponseHeaders(upstream, PERMANENT_EXPIRES_AT);
  assert.match(headers.get("subscription-userinfo") ?? "", /expire=1806624030/);
});
