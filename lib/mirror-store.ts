import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { R2Bucket } from "@cloudflare/workers-types";
import {
  alternateAndroidName,
  fileNameForTag,
  mirrorKeyFor,
  mirrorPathFor,
} from "./mirror";

type MirrorBindings = { DOWNLOADS?: R2Bucket };

async function bucket(): Promise<R2Bucket | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as typeof env & MirrorBindings).DOWNLOADS ?? null;
  } catch {
    return null;
  }
}

// 镜像里有这个版本这个文件才返回键名；任何异常都回退到官方 GitHub 地址。
export async function mirroredKey(tag: string, fileName: string): Promise<string | null> {
  const key = mirrorKeyFor(tag, fileName);
  if (!key) return null;
  const store = await bucket();
  if (!store) return null;
  try {
    const head = await store.head(key);
    return head && head.size > 0 ? key : null;
  } catch {
    return null;
  }
}

export async function mirrorBucket(): Promise<R2Bucket | null> {
  return bucket();
}

export type MirrorMarker = { tag: string; fileNames: string[] };

// 读镜像标记（同步脚本在四个包全部上传后才写它，故可作镜像完整性的依据）。
export async function mirrorMarker(): Promise<MirrorMarker | null> {
  const store = await bucket();
  if (!store) return null;
  try {
    const object = await store.get("flclash/latest.json");
    if (!object) return null;
    const data = (await object.json()) as {
      tag?: unknown;
      files?: { name?: unknown }[];
    };
    if (typeof data.tag !== "string" || !Array.isArray(data.files)) return null;
    const fileNames = data.files
      .map((file) => file?.name)
      .filter((name): name is string => typeof name === "string");
    if (!mirrorKeyFor(data.tag, fileNames[0] ?? "")) return null;
    return { tag: data.tag, fileNames };
  } catch {
    return null;
  }
}

// 备用下载地址：先找当前版本（Android 长短名互为别名），再用标记里的
// 已校验版本；镜像里都没有时返回 null（调用方不悄悄回退直连）。
export async function mirrorDownloadPath(
  tag: string,
  fileName: string,
): Promise<string | null> {
  if (await mirroredKey(tag, fileName)) {
    return mirrorPathFor(tag, fileName);
  }
  const alias = alternateAndroidName(fileName);
  if (alias && (await mirroredKey(tag, alias))) {
    return mirrorPathFor(tag, alias);
  }
  const marker = await mirrorMarker();
  const names = [fileName, alias].filter(
    (name): name is string => name !== null,
  );
  for (const name of names) {
    const mirroredName = marker ? fileNameForTag(name, marker.tag) : null;
    if (marker && mirroredName && marker.fileNames.includes(mirroredName)) {
      return mirrorPathFor(marker.tag, mirroredName);
    }
  }
  return null;
}
