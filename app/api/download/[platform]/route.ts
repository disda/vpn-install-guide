import { NextRequest, NextResponse } from "next/server";
import { getGuide, isPlatform } from "@/lib/catalog";
import {
  appStoreUrl,
  clientFor,
  resolveAsset,
  stationAvailable,
  stationUrlFor,
} from "@/lib/release-source";
import { getRelease } from "@/lib/releases";
import { fileNameFromAssetUrl } from "@/lib/mirror";
import { mirrorDownloadPath } from "@/lib/mirror-store";

// 出包顺序：直连（GLaDOS 下载站）→ 本站 R2 镜像 → GitHub 官方。
// 备用下载（?via=backup）跳过下载站，直接走本站 R2 镜像；镜像里没有该
// 版本时不悄悄回退 GitHub，如实报 503，让用户改用直连。
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ platform: string }> },
) {
  const { platform } = await context.params;
  if (!isPlatform(platform))
    return NextResponse.json({ error: "不支持的平台" }, { status: 404 });
  const guide = getGuide(platform);
  const arch =
    request.nextUrl.searchParams.get("arch") ?? guide.architectures[0].value;
  const option = guide.architectures.find((item) => item.value === arch);
  if (!option)
    return NextResponse.json({ error: "不支持的芯片类型" }, { status: 400 });
  const headers = { "Cache-Control": "no-store" };
  if (platform === "ios")
    return NextResponse.redirect(appStoreUrl, { status: 307, headers });
  const release = await getRelease(clientFor(platform));
  const url = resolveAsset(platform, option.value, release);
  if (!url) {
    // 不将错误页伪装成安装包下载；用户可直接查看官方发布页。
    return NextResponse.json(
      { error: "官方当前版本未提供该安装包，请前往官方发布页查看。" },
      { status: 503, headers },
    );
  }
  const fileName = fileNameFromAssetUrl(url);
  const viaBackup =
    request.nextUrl.searchParams.get("via") === "backup";
  if (viaBackup) {
    const mirrorPath = fileName
      ? await mirrorDownloadPath(release.release.tag_name, fileName)
      : null;
    if (mirrorPath) {
      return NextResponse.redirect(new URL(mirrorPath, request.url), {
        status: 307,
        headers,
      });
    }
    return NextResponse.json(
      { error: "本站镜像暂无该版本，请使用直连下载。" },
      { status: 503, headers },
    );
  }
  // 首选 GLaDOS 下载站（与官方包逐包核对过哈希）：站上有这个包就直接跳
  // 过去；站上没有（新版刚发布还没同步）再走本站 R2 镜像，最后回退 GitHub。
  const stationFile = new URL(url).pathname.split("/").pop() ?? "";
  const station = stationUrlFor(release.release.tag_name, stationFile);
  if (station && (await stationAvailable(station))) {
    return NextResponse.redirect(station, { status: 307, headers });
  }
  const mirrorPath = fileName
    ? await mirrorDownloadPath(release.release.tag_name, fileName)
    : null;
  if (mirrorPath) {
    return NextResponse.redirect(new URL(mirrorPath, request.url), {
      status: 307,
      headers,
    });
  }
  return NextResponse.redirect(url, { status: 307, headers });
}
