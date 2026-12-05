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
import { fileNameForTag, fileNameFromAssetUrl, mirrorPathFor } from "@/lib/mirror";
import { mirrorMarker, mirroredKey } from "@/lib/mirror-store";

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
  // 首选 GLaDOS 下载站（与官方包逐包核对过哈希）：站上有这个包就直接跳
  // 过去；站上没有（新版刚发布还没同步）再走本站 R2 镜像，最后回退 GitHub。
  if (url) {
    const stationFile = new URL(url).pathname.split("/").pop() ?? "";
    const station = stationUrlFor(release.release.tag_name, stationFile);
    if (station && (await stationAvailable(station))) {
      return NextResponse.redirect(station, { status: 307, headers });
    }
  }
  // FlClash 已镜像到本站 R2 的版本优先走本站 CDN，镜像缺失时回退官方地址。
  if (url && platform !== "android") {
    const fileName = fileNameFromAssetUrl(url);
    if (fileName && (await mirroredKey(release.release.tag_name, fileName))) {
      const mirrorPath = mirrorPathFor(release.release.tag_name, fileName);
      if (mirrorPath) return NextResponse.redirect(new URL(mirrorPath, request.url), { status: 307, headers });
    }
    // GitHub API 不可用时版本解析会回退到旧快照，此时改用镜像标记里的
    // 已校验版本出包，保证下载既快又不比镜像旧。API 正常且官方更新时不走
    // 这里，仍直达官方新版，等每日同步把新版镜像补上。
    if (fileName && release.source === "fallback") {
      const marker = await mirrorMarker();
      const mirroredName = marker ? fileNameForTag(fileName, marker.tag) : null;
      if (marker && mirroredName && marker.fileNames.includes(mirroredName)) {
        const mirrorPath = mirrorPathFor(marker.tag, mirroredName);
        if (mirrorPath) return NextResponse.redirect(new URL(mirrorPath, request.url), { status: 307, headers });
      }
    }
  }
  if (!url) {
    // 不将错误页伪装成安装包下载；用户可直接查看官方发布页。
    return NextResponse.json(
      { error: "官方当前版本未提供该安装包，请前往官方发布页查看。" },
      { status: 503, headers },
    );
  }
  return NextResponse.redirect(url, { status: 307, headers });
}
