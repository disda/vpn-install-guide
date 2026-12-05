import { getGuide, type Architecture, type Platform } from "./catalog";

export const repositories = {
  flclash: "chen08209/FlClash",
} as const;

// GLaDOS 的 FlClash 下载站（download.only-my-railgun.com）：与 GitHub 官方
// 发布完全相同的安装包（逐包核对过 sha256），国内可直连，是本站的首选下载源。
export const downloadStationBase = "https://download.only-my-railgun.com/FlClash";

export function stationUrlFor(tag: string, fileName: string): string | null {
  if (
    !/^v\d+\.\d+\.\d+$/.test(tag) ||
    !/^FlClash-[A-Za-z0-9._-]+\.(?:dmg|exe|apk)$/.test(fileName)
  )
    return null;
  return `${downloadStationBase}/${tag}/${fileName}`;
}

export function isStationAsset(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "download.only-my-railgun.com" &&
      /^\/FlClash\/v\d+\.\d+\.\d+\/FlClash-[A-Za-z0-9._-]+\.(?:dmg|exe|apk)$/.test(
        parsed.pathname,
      )
    );
  } catch {
    return false;
  }
}

// 下载站是否已有这个包（新版刚发布、下载站还没同步时返回 false，走备用源）。
export async function stationAvailable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
export type Client = keyof typeof repositories;
export type Release = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; browser_download_url: string }[];
};
export type ReleaseResult = { release: Release; source: "live" | "fallback" };
export type DownloadInfo = {
  version: string;
  source: "live" | "fallback" | "store";
  sourceUrl: string;
};
export type Downloads = Record<Platform, DownloadInfo>;
export const appStoreUrl =
  "https://apps.apple.com/us/app/shadowrocket/id932747118";

function snapshot(client: Client): Release {
  const version = "0.9.3";
  const names = [
    "windows-amd64-setup.exe",
    "windows-arm64-setup.exe",
    "macos-arm64.dmg",
    "macos-amd64.dmg",
    "android-arm64-v8a.apk",
    "android-armeabi-v7a.apk",
    "android-x86_64.apk",
  ].map((suffix) => `FlClash-${version}-${suffix}`);
  return {
    tag_name: `v${version}`,
    draft: false,
    prerelease: false,
    assets: names.map((name) => ({
      name,
      browser_download_url: `https://github.com/${repositories[client]}/releases/download/v${version}/${name}`,
    })),
  };
}

export function isOfficialAsset(url: string, client: Client): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "github.com" &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port &&
      parsed.pathname.startsWith(`/${repositories[client]}/releases/download/`)
    );
  } catch {
    return false;
  }
}

export function parseRelease(value: unknown, client: Client): Release {
  if (!value || typeof value !== "object") throw new Error("Invalid release");
  const release = value as Partial<Release>;
  if (
    typeof release.tag_name !== "string" ||
    !release.tag_name ||
    release.draft !== false ||
    release.prerelease !== false ||
    !Array.isArray(release.assets)
  )
    throw new Error("Invalid stable release");
  if (
    !release.assets.every(
      (asset) =>
        asset &&
        typeof asset.name === "string" &&
        typeof asset.browser_download_url === "string" &&
        isOfficialAsset(asset.browser_download_url, client),
    )
  )
    throw new Error("Invalid assets");
  return release as Release;
}

export async function loadRelease(
  client: Client,
  request: () => Promise<unknown>,
): Promise<ReleaseResult> {
  try {
    return { release: parseRelease(await request(), client), source: "live" };
  } catch {
    // 官方 API 不可用时，使用 2026-11-06 核对过的已知版本，而非猜测最新链接。
    return { release: snapshot(client), source: "fallback" };
  }
}

export function clientFor(_platform: Exclude<Platform, "ios">): Client {
  return "flclash";
}

export function resolveAsset(
  platform: Exclude<Platform, "ios">,
  arch: Architecture,
  result: ReleaseResult,
): string | null {
  if (!getGuide(platform).architectures.some((option) => option.value === arch))
    return null;
  // Android 同一架构有长短两种文件名（GitHub 列 -v8a / -armeabi-v7a，
  // 下载站 manifest 列短名），按优先顺序逐个找，先找长的再找短的。
  const patterns: RegExp[] =
    platform === "windows"
      ? [new RegExp(`^FlClash-.+-windows-${arch}-setup\\.exe$`, "i")]
      : platform === "macos"
        ? [new RegExp(`^FlClash-.+-macos-${arch}\\.dmg$`, "i")]
        : arch === "arm64"
          ? [
              /^FlClash-.+-android-arm64-v8a\.apk$/i,
              /^FlClash-.+-android-arm64\.apk$/i,
            ]
          : arch === "armv7"
            ? [
                /^FlClash-.+-android-armeabi-v7a\.apk$/i,
                /^FlClash-.+-android-armv7\.apk$/i,
              ]
            : [
                /^FlClash-.+-android-amd64\.apk$/i,
                /^FlClash-.+-android-x86_64\.apk$/i,
              ];
  const asset = patterns
    .map((pattern) =>
      result.release.assets.find((item) => pattern.test(item.name)),
    )
    .find((item) => item);
  return asset &&
    isOfficialAsset(asset.browser_download_url, clientFor(platform))
    ? asset.browser_download_url
    : null;
}
