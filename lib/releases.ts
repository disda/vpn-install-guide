import "server-only";
import {
  clientFor,
  downloadStationBase,
  loadRelease,
  parseRelease,
  repositories,
  appStoreUrl,
  type Client,
  type Downloads,
  type ReleaseResult,
} from "./release-source";
import { platformIds } from "./catalog";

function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

// 首选版本来源：GLaDOS 下载站。索引页列出全部版本目录，取最新版的
// manifest.json 得到文件清单（附 sha256）；资产地址仍按官方 GitHub 规则
// 构造并校验，下载时再由下载接口按下载站 → R2 镜像 → GitHub 的顺序出包。
// 下载站不可用时回退 GitHub API（Worker 出口常被 GitHub 限流，故只作备用）。
async function getStationRelease(): Promise<ReleaseResult | null> {
  try {
    const index = await fetch(`${downloadStationBase}/`, {
      cache: "force-cache",
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!index.ok) return null;
    const versions = [
      ...new Set(
        [...(await index.text()).matchAll(/href="v(\d+\.\d+\.\d+)\//g)].map(
          (match) => match[1],
        ),
      ),
    ].sort((a, b) => compareSemver(b, a));
    for (const version of versions) {
      const manifest = await fetch(
        `${downloadStationBase}/v${version}/manifest.json`,
        {
          cache: "force-cache",
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!manifest.ok) continue;
      const data = (await manifest.json()) as {
        artifacts?: { name?: unknown }[];
      };
      if (!Array.isArray(data.artifacts)) continue;
      const names = data.artifacts
        .map((artifact) => artifact?.name)
        .filter((name): name is string => typeof name === "string");
      if (!names.length) continue;
      return {
        release: parseRelease(
          {
            tag_name: `v${version}`,
            draft: false,
            prerelease: false,
            assets: names.map((name) => ({
              name,
              browser_download_url: `https://github.com/${repositories.flclash}/releases/download/v${version}/${name}`,
            })),
          },
          "flclash",
        ),
        source: "live",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getRelease(client: Client) {
  if (client === "flclash") {
    const station = await getStationRelease();
    if (station) return station;
  }
  return loadRelease(client, async () => {
    const response = await fetch(
      `https://api.github.com/repos/${repositories[client]}/releases/latest`,
      {
        headers: {
          "User-Agent": "vpn-install-guide",
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          ...(process.env.GITHUB_TOKEN
            ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
            : {}),
        },
        cache: "force-cache",
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok)
      throw new Error(`GitHub release status ${response.status}`);
    return response.json();
  });
}

export async function getDownloads(): Promise<Downloads> {
  const flclash = await getRelease("flclash");
  return Object.fromEntries(
    platformIds.map((platform) => {
      if (platform === "ios")
        return [
          platform,
          { version: "App Store", source: "store", sourceUrl: appStoreUrl },
        ];
      const result = flclash;
      return [
        platform,
        {
          version: result.release.tag_name,
          source: result.source,
          sourceUrl: `https://github.com/${repositories[clientFor(platform)]}/releases/latest`,
        },
      ];
    }),
  ) as Downloads;
}
