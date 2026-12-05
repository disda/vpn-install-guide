// FlClash 官方安装包在本站 R2 的镜像布局：flclash/<tag>/<文件名>。
// 只镜像校验过哈希的官方包；这里的纯函数负责键名与 Range 解析，便于单测。

const TAG_PATTERN = /^v\d+\.\d+\.\d+$/;
const FILE_PATTERN = /^FlClash-[A-Za-z0-9._-]+\.(?:dmg|exe|apk)$/;

export function mirrorKeyFor(tag: string, fileName: string): string | null {
  if (!TAG_PATTERN.test(tag) || !FILE_PATTERN.test(fileName)) return null;
  return `flclash/${tag}/${fileName}`;
}

export function mirrorPathFor(tag: string, fileName: string): string | null {
  const key = mirrorKeyFor(tag, fileName);
  return key ? `/packages/${key}` : null;
}

export function fileNameFromAssetUrl(url: string): string | null {
  try {
    const name = new URL(url).pathname.split("/").pop() ?? "";
    return FILE_PATTERN.test(name) ? name : null;
  } catch {
    return null;
  }
}

export type ByteRange = { offset: number; length: number };

// 返回 null 表示无 Range 头；"invalid" 表示无法满足，调用方应回 416。
export function parseRangeHeader(
  header: string | null,
  size: number,
): ByteRange | "invalid" | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return "invalid";
  let start: number;
  let end: number;
  if (match[1]) {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  } else {
    const suffix = Number(match[2]);
    if (suffix <= 0) return "invalid";
    start = Math.max(0, size - suffix);
    end = size - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start || start >= size) {
    return "invalid";
  }
  return { offset: start, length: end - start + 1 };
}

// 把文件名里的版本号换成另一个版本（文件名格式 FlClash-<版本>-<其余>）。
export function fileNameForTag(fileName: string, tag: string): string | null {
  if (!TAG_PATTERN.test(tag)) return null;
  const match = /^FlClash-\d+\.\d+\.\d+-(.+)$/.exec(fileName);
  return match ? `FlClash-${tag.slice(1)}-${match[1]}` : null;
}

// Android 同一架构有长短两种文件名（arm64-v8a/arm64、armeabi-v7a/armv7、
// amd64/x86_64），不同版本用的命名可能不同；同版本内互为别名。
const ANDROID_ALIASES: [RegExp, string][] = [
  [/-android-arm64-v8a\.apk$/, "-android-arm64.apk"],
  [/-android-arm64\.apk$/, "-android-arm64-v8a.apk"],
  [/-android-armeabi-v7a\.apk$/, "-android-armv7.apk"],
  [/-android-armv7\.apk$/, "-android-armeabi-v7a.apk"],
  [/-android-amd64\.apk$/, "-android-x86_64.apk"],
  [/-android-x86_64\.apk$/, "-android-amd64.apk"],
];

export function alternateAndroidName(fileName: string): string | null {
  for (const [pattern, replacement] of ANDROID_ALIASES) {
    if (pattern.test(fileName)) return fileName.replace(pattern, replacement);
  }
  return null;
}
