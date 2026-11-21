import { NextRequest } from "next/server";
import { mirrorKeyFor, parseRangeHeader } from "@/lib/mirror";
import { mirrorBucket } from "@/lib/mirror-store";

// 从本站 R2 镜像分发 FlClash 官方安装包（哈希校验后上架），支持断点续传。
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return serve(request, context, false);
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return serve(request, context, true);
}

async function serve(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
  headOnly: boolean,
) {
  const { path } = await context.params;
  if (path.length !== 3 || path[0] !== "flclash") {
    return new Response("Not Found", { status: 404 });
  }
  const key = mirrorKeyFor(path[1], path[2]);
  if (!key) return new Response("Not Found", { status: 404 });
  const bucket = await mirrorBucket();
  if (!bucket) return new Response("Download unavailable", { status: 503 });

  const head = await bucket.head(key);
  if (!head || head.size < 1) return new Response("Not Found", { status: 404 });

  const headers = new Headers();
  headers.set("Content-Type", "application/octet-stream");
  headers.set("Content-Disposition", `attachment; filename="${path[2]}"`);
  headers.set("Accept-Ranges", "bytes");
  headers.set("ETag", head.httpEtag);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");

  const range = parseRangeHeader(request.headers.get("range"), head.size);
  if (range === "invalid") {
    headers.set("Content-Range", `bytes */${head.size}`);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }
  if (headOnly) {
    headers.set("Content-Length", String(range ? range.length : head.size));
    if (range) {
      headers.set(
        "Content-Range",
        `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`,
      );
    }
    return new Response(null, { status: range ? 206 : 200, headers });
  }
  const object = await bucket.get(key, range ? { range } : undefined);
  if (!object) return new Response("Not Found", { status: 404 });
  headers.set("Content-Length", String(range ? range.length : object.size));
  if (range) {
    headers.set(
      "Content-Range",
      `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`,
    );
  }
  return new Response(object.body as unknown as BodyInit, { status: range ? 206 : 200, headers });
}
