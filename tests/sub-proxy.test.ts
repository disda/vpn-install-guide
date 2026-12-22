import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidSubKey,
  isValidUpstreamUrl,
  normalizeSubClient,
  subResponseHeaders,
} from "../lib/sub-proxy";

test("客户端名归一化", () => {
  assert.equal(normalizeSubClient("mihomo"), "mihomo");
  assert.equal(normalizeSubClient("clash"), "mihomo");
  assert.equal(normalizeSubClient("shadowrocket"), "shadowrocket");
  assert.equal(normalizeSubClient("sr"), "shadowrocket");
  assert.equal(normalizeSubClient("v2ray"), null);
});

test("别名格式校验", () => {
  assert.equal(isValidSubKey("gmail-aa2bf6415d193d087fb16002"), true);
  assert.equal(isValidSubKey("ab"), false);
  assert.equal(isValidSubKey("Gmail_ABC"), false);
  assert.equal(isValidSubKey("../etc"), false);
});

test("上游地址只允许 https 公网，空值允许（只配一种客户端）", () => {
  assert.equal(
    isValidUpstreamUrl("https://update.glados-config.com/s/token/mihomo"),
    true,
  );
  assert.equal(isValidUpstreamUrl(""), true);
  assert.equal(isValidUpstreamUrl("http://example.com/sub"), false);
  assert.equal(isValidUpstreamUrl("https://localhost/sub"), false);
  assert.equal(isValidUpstreamUrl("https://192.168.1.1/sub"), false);
  assert.equal(isValidUpstreamUrl("https://10.0.0.1/sub"), false);
  assert.equal(isValidUpstreamUrl("not a url"), false);
});

test("响应头透传用量信息且禁止缓存", () => {
  const upstream = new Headers({
    "content-type": "text/plain; charset=utf-8",
    "subscription-userinfo": "upload=1; download=2; total=3; expire=4",
    "profile-update-interval": "12",
    "set-cookie": "should-not-pass=1",
  });
  const headers = subResponseHeaders(upstream);
  assert.equal(
    headers.get("subscription-userinfo"),
    "upload=1; download=2; total=3; expire=4",
  );
  assert.equal(headers.get("profile-update-interval"), "12");
  assert.equal(headers.get("cache-control"), "no-store");
  assert.equal(headers.get("set-cookie"), null);
});
