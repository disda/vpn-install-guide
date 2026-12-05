import assert from "node:assert/strict";
import test from "node:test";
import { getGuide, guides } from "../lib/catalog";
import {
  isOfficialAsset,
  isStationAsset,
  loadRelease,
  resolveAsset,
  stationUrlFor,
  type Release,
} from "../lib/release-source";

test("备用版本涵盖全部受支持的系统与芯片", async () => {
  for (const guide of guides.filter((item) => item.id !== "ios")) {
    const platform = guide.id as "windows" | "macos" | "android";
    const client = "flclash" as const;
    const result = await loadRelease(client, async () => {
      throw new Error("offline");
    });
    assert.equal(result.source, "fallback");
    for (const architecture of guide.architectures) {
      const url = resolveAsset(platform, architecture.value, result);
      assert.ok(url);
      assert.equal(isOfficialAsset(url, client), true);
    }
  }
});
test("新版发布选择对应安装包，不选 zip 或错误芯片", async () => {
  const names = [
    "FlClash-9.0.0-windows-arm64-setup.exe",
    "FlClash-9.0.0-windows-amd64.zip",
    "FlClash-9.0.0-windows-amd64-setup.exe",
    "FlClash-9.0.0-macos-arm64.dmg",
  ];
  const release: Release = {
    tag_name: "v9.0.0",
    draft: false,
    prerelease: false,
    assets: names.map((name) => ({
      name,
      browser_download_url: `https://github.com/chen08209/FlClash/releases/download/v9.0.0/${name}`,
    })),
  };
  const result = await loadRelease("flclash", async () => release);
  assert.equal(result.source, "live");
  assert.ok(
    resolveAsset("windows", "amd64", result)?.endsWith(
      "windows-amd64-setup.exe",
    ),
  );
  assert.ok(
    resolveAsset("macos", "arm64", result)?.endsWith("macos-arm64.dmg"),
  );
  assert.equal(resolveAsset("macos", "amd64", result), null);
  assert.equal(resolveAsset("windows", "universal", result), null);
});
test("拒绝非官方域名、混淆域名和错误仓库", () => {
  for (const url of [
    "https://github.com.evil.test/chen08209/FlClash/releases/download/v1/app.exe",
    "https://evil.test/app.exe",
    "http://github.com/chen08209/FlClash/releases/download/v1/app.exe",
    "https://github.com/other/repo/releases/download/v1/app.exe",
    "https://evil@github.com/chen08209/FlClash/releases/download/v1/app.exe",
    "not-a-url",
  ])
    assert.equal(isOfficialAsset(url, "flclash"), false);
});
test("异常响应、预发布、空数据与恶意资产使用备用版本", async () => {
  for (const value of [
    null,
    {},
    { tag_name: "v1", draft: false, prerelease: true, assets: [] },
    {
      tag_name: "v1",
      draft: false,
      prerelease: false,
      assets: [
        { name: "app.exe", browser_download_url: "https://evil.test/app.exe" },
      ],
    },
  ]) {
    const result = await loadRelease("flclash", async () => value);
    assert.equal(result.source, "fallback");
    assert.equal(result.release.tag_name, "v0.9.3");
  }
});
test("每个平台只保留指定客户端，macOS 默认 Apple，Android 默认 ARM64", () => {
  assert.deepEqual(
    guides.map((guide) => guide.client),
    ["FlClash", "FlClash", "Shadowrocket", "FlClash"],
  );
  assert.equal(getGuide("macos").architectures[0].value, "arm64");
  assert.equal(getGuide("android").architectures[0].value, "arm64");
});
test("Android 按芯片选 FlClash APK，不选别名与错误芯片", async () => {
  const names = [
    "FlClash-9.0.0-android-amd64.apk",
    "FlClash-9.0.0-android-x86_64.apk",
    "FlClash-9.0.0-android-arm64.apk",
    "FlClash-9.0.0-android-arm64-v8a.apk",
    "FlClash-9.0.0-android-armeabi-v7a.apk",
    "FlClash-9.0.0-android-armv7.apk",
  ];
  const release: Release = {
    tag_name: "v9.0.0",
    draft: false,
    prerelease: false,
    assets: names.map((name) => ({
      name,
      browser_download_url: `https://github.com/chen08209/FlClash/releases/download/v9.0.0/${name}`,
    })),
  };
  const result = await loadRelease("flclash", async () => release);
  assert.ok(resolveAsset("android", "arm64", result)?.endsWith("android-arm64-v8a.apk"));
  assert.ok(resolveAsset("android", "armv7", result)?.endsWith("android-armeabi-v7a.apk"));
  // 下载站 manifest 只列短名（无 -v8a / -armeabi-v7a 后缀），同样要能选到
  const shortNames = names.filter(
    (name) => !name.includes("-v8a") && !name.includes("armeabi"),
  );
  const shortRelease: Release = {
    tag_name: "v9.0.0",
    draft: false,
    prerelease: false,
    assets: shortNames.map((name) => ({
      name,
      browser_download_url: `https://github.com/chen08209/FlClash/releases/download/v9.0.0/${name}`,
    })),
  };
  const shortResult = await loadRelease("flclash", async () => shortRelease);
  assert.ok(resolveAsset("android", "arm64", shortResult)?.endsWith("android-arm64.apk"));
  assert.ok(resolveAsset("android", "armv7", shortResult)?.endsWith("android-armv7.apk"));
  assert.ok(resolveAsset("android", "amd64", result)?.endsWith("android-amd64.apk"));
  assert.equal(resolveAsset("android", "universal", result), null);
});
test("下载站地址只接受合法版本与 FlClash 安装包名", () => {
  assert.equal(
    stationUrlFor("v0.9.4", "FlClash-0.9.4-macos-arm64.dmg"),
    "https://download.only-my-railgun.com/FlClash/v0.9.4/FlClash-0.9.4-macos-arm64.dmg",
  );
  assert.equal(
    stationUrlFor("v0.9.4", "FlClash-0.9.4-android-arm64-v8a.apk"),
    "https://download.only-my-railgun.com/FlClash/v0.9.4/FlClash-0.9.4-android-arm64-v8a.apk",
  );
  assert.equal(stationUrlFor("0.9.4", "FlClash-0.9.4-macos-arm64.dmg"), null);
  assert.equal(stationUrlFor("v0.9.4", "../secret.dmg"), null);
  assert.equal(
    isStationAsset("https://download.only-my-railgun.com/FlClash/v0.9.4/FlClash-0.9.4-macos-arm64.dmg"),
    true,
  );
  assert.equal(isStationAsset("https://download.only-my-railgun.com.evil.test/FlClash/v0.9.4/x.dmg"), false);
  assert.equal(isStationAsset("https://github.com/chen08209/FlClash/releases/download/v0.9.4/x.dmg"), false);
});

test("备用快照里的 Android 文件名是 v0.9.3 真实存在的包", async () => {
  const result = await loadRelease("flclash", async () => {
    throw new Error("offline");
  });
  assert.equal(result.release.tag_name, "v0.9.3");
  assert.ok(resolveAsset("android", "amd64", result)?.endsWith("android-x86_64.apk"));
});
