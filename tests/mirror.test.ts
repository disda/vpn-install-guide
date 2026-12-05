import assert from "node:assert/strict";
import test from "node:test";
import {
  alternateAndroidName,
  fileNameFromAssetUrl,
  mirrorKeyFor,
  mirrorPathFor,
  parseRangeHeader,
} from "../lib/mirror";

test("镜像键只接受合法版本与 FlClash 安装包名", () => {
  assert.equal(
    mirrorKeyFor("v0.9.4", "FlClash-0.9.4-macos-arm64.dmg"),
    "flclash/v0.9.4/FlClash-0.9.4-macos-arm64.dmg",
  );
  assert.equal(
    mirrorPathFor("v0.9.4", "FlClash-0.9.4-windows-amd64-setup.exe"),
    "/packages/flclash/v0.9.4/FlClash-0.9.4-windows-amd64-setup.exe",
  );
  assert.equal(mirrorKeyFor("0.9.4", "FlClash-0.9.4-macos-arm64.dmg"), null);
  assert.equal(mirrorKeyFor("v0.9.4", "../secret.dmg"), null);
  assert.equal(mirrorKeyFor("v0.9.4", "FlClash-0.9.4-macos-arm64.zip"), null);
  assert.equal(mirrorKeyFor("v0.9.4", "Other-1.0.dmg"), null);
});

test("从官方资产地址提取文件名", () => {
  assert.equal(
    fileNameFromAssetUrl(
      "https://github.com/chen08209/FlClash/releases/download/v0.9.4/FlClash-0.9.4-macos-arm64.dmg",
    ),
    "FlClash-0.9.4-macos-arm64.dmg",
  );
  assert.equal(fileNameFromAssetUrl("not a url"), null);
});

test("Range 解析：完整、开放、后缀与越界", () => {
  assert.equal(parseRangeHeader(null, 100), null);
  assert.deepEqual(parseRangeHeader("bytes=0-9", 100), { offset: 0, length: 10 });
  assert.deepEqual(parseRangeHeader("bytes=90-", 100), { offset: 90, length: 10 });
  assert.deepEqual(parseRangeHeader("bytes=-10", 100), { offset: 90, length: 10 });
  assert.deepEqual(parseRangeHeader("bytes=0-999", 100), { offset: 0, length: 100 });
  assert.equal(parseRangeHeader("bytes=100-", 100), "invalid");
  assert.equal(parseRangeHeader("bytes=-0", 100), "invalid");
  assert.equal(parseRangeHeader("items=0-1", 100), "invalid");
});

test("文件名换版本：供 API 回退时改用镜像版本出包", async () => {
  const { fileNameForTag } = await import("../lib/mirror");
  assert.equal(
    fileNameForTag("FlClash-0.9.3-macos-arm64.dmg", "v0.9.4"),
    "FlClash-0.9.4-macos-arm64.dmg",
  );
  assert.equal(fileNameForTag("FlClash-0.9.3-macos-arm64.dmg", "0.9.4"), null);
  assert.equal(fileNameForTag("other.dmg", "v0.9.4"), null);
});

test("镜像键接受 APK", () => {
  assert.equal(
    mirrorKeyFor("v0.9.4", "FlClash-0.9.4-android-arm64-v8a.apk"),
    "flclash/v0.9.4/FlClash-0.9.4-android-arm64-v8a.apk",
  );
  assert.equal(
    fileNameFromAssetUrl(
      "https://github.com/chen08209/FlClash/releases/download/v0.9.4/FlClash-0.9.4-android-arm64-v8a.apk",
    ),
    "FlClash-0.9.4-android-arm64-v8a.apk",
  );
});

test("Android 长短名互为别名", () => {
  assert.equal(
    alternateAndroidName("FlClash-0.9.4-android-arm64.apk"),
    "FlClash-0.9.4-android-arm64-v8a.apk",
  );
  assert.equal(
    alternateAndroidName("FlClash-0.9.5-android-armv7.apk"),
    "FlClash-0.9.5-android-armeabi-v7a.apk",
  );
  assert.equal(alternateAndroidName("FlClash-0.9.4-macos-arm64.dmg"), null);
});
