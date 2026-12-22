import assert from "node:assert/strict";
import test from "node:test";
import {
  extractSharedEmail,
  sharePathWithEmail,
} from "../lib/text-share-insights";

test("从 ChatGPT Session JSON 里提取 user.email", () => {
  const text = JSON.stringify({
    WARNING_BANNER: "DO NOT SHARE",
    accessToken: "eyJhbGciOiJIUzI1NiJ9.payload.signature",
    user: { email: "someone@example.com", name: "Someone" },
    account: { planType: "plus" },
  });
  assert.equal(extractSharedEmail(text), "someone@example.com");
});

test("兼容被 session 包一层与顶层 email 字段", () => {
  assert.equal(
    extractSharedEmail(
      JSON.stringify({ session: { user: { email: "wrap@example.com" } } }),
    ),
    "wrap@example.com",
  );
  assert.equal(
    extractSharedEmail(JSON.stringify({ email: "top@example.com" })),
    "top@example.com",
  );
});

test("非 JSON、无邮箱或邮箱格式不对时返回 null", () => {
  assert.equal(extractSharedEmail("just some plain text"), null);
  assert.equal(extractSharedEmail(JSON.stringify({ hello: "world" })), null);
  assert.equal(
    extractSharedEmail(JSON.stringify({ user: { email: "not-an-email" } })),
    null,
  );
  assert.equal(extractSharedEmail("[1,2,3]"), null);
});

test("纯文本里的邮箱也能识别，结构化邮箱优先于正文其他邮箱", () => {
  assert.equal(
    extractSharedEmail("someone+tag@example.com----password----client"),
    "someone+tag@example.com",
  );
  assert.equal(
    extractSharedEmail(
      JSON.stringify({
        note: "联系 support@example.com",
        user: { email: "account@example.com" },
      }),
    ),
    "account@example.com",
  );
});

test("分享链接末尾带明文邮箱，方便聊天里搜索；无邮箱不带", () => {
  const session = JSON.stringify({ user: { email: "a+b@example.com" } });
  assert.equal(
    sharePathWithEmail("/text/abc123", session),
    "/text/abc123#a+b@example.com",
  );
  // 经 URL 规范化后 @ 和 + 仍保持原样，聊天里按完整邮箱能搜到
  assert.equal(
    new URL(sharePathWithEmail("/text/abc123", session), "https://guide.wepic.top")
      .href,
    "https://guide.wepic.top/text/abc123#a+b@example.com",
  );
  assert.equal(sharePathWithEmail("/text/abc123", "没有邮箱"), "/text/abc123");
});
