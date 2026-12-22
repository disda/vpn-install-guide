// 从分享原文里提取可快速识别的账号邮箱（纯本地解析，不发请求）。
// 优先识别 ChatGPT Session JSON 一类结构：user.email / email / 被 session 包一层的同名字段；
// 结构里没有时，再退到正文里出现的第一个邮箱（如邮箱----密码这类纯文本）。
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_IN_TEXT_PATTERN =
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function emailFromRecord(record: Record<string, unknown>): string | null {
  const user = asRecord(record.user);
  const candidates: unknown[] = [user?.email, record.email, record.user_email];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && EMAIL_PATTERN.test(candidate.trim()))
      return candidate.trim();
  }
  return null;
}

export function extractSharedEmail(text: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  const root = asRecord(parsed);
  if (root) {
    const direct = emailFromRecord(root);
    if (direct) return direct;
    // 兼容被 { session: {...} } / { session_json: {...} } 包一层的导出格式
    for (const key of ["session", "session_json", "sessionJson"]) {
      const nested = asRecord(root[key]);
      if (nested) {
        const email = emailFromRecord(nested);
        if (email) return email;
      }
    }
  }
  return text.match(EMAIL_IN_TEXT_PATTERN)?.[0] ?? null;
}

// 把识别出的邮箱明文带在分享链接末尾（#邮箱），方便在聊天记录里直接搜邮箱定位。
// 用 fragment 而不是 query：邮箱不随请求发到服务器、不进日志；@ 和 + 保持原样不编码，
// 否则聊天里按完整邮箱搜索会搜不到。没识别出邮箱时原样返回。
export function sharePathWithEmail(path: string, text: string): string {
  const email = extractSharedEmail(text);
  if (!email) return path;
  const tag = encodeURIComponent(email)
    .replaceAll("%40", "@")
    .replaceAll("%2B", "+");
  return `${path}#${tag}`;
}
