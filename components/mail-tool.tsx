"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Inbox, Mail, RefreshCw, Trash2 } from "lucide-react";

type Account = {
  email: string;
  password: string;
  clientId: string;
  refreshToken: string;
};

type Result = {
  state: "idle" | "loading" | "ok" | "error";
  subject?: string;
  code?: string;
  snippet?: string;
  message?: string;
  at?: string;
};

const STORE_KEY = "guide-mail-accounts";

function parseAccounts(text: string): Account[] {
  const out: Account[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split("----").map((s) => s.trim());
    if (parts.length >= 4 && parts[0].includes("@")) {
      out.push({
        email: parts[0],
        password: parts[1],
        clientId: parts[2],
        refreshToken: parts.slice(3).join("----"),
      });
    }
  }
  return out;
}

function extractCode(text: string): string | undefined {
  const m = text.match(/(?<!\d)(\d{6})(?!\d)/);
  return m?.[1];
}

function pickMail(data: unknown): { subject: string; body: string } | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const candidates: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray(d.data)
      ? (d.data as unknown[])
      : Array.isArray(d.mails)
        ? (d.mails as unknown[])
        : [d.mail ?? d.message ?? d];
  const first = candidates[0] as Record<string, unknown> | undefined;
  if (!first || typeof first !== "object") return null;
  const subject = String(first.subject ?? first.title ?? "");
  const body = String(
    first.body ?? first.content ?? first.text ?? first.html ?? first.snippet ?? "",
  ).replace(/<[^>]+>/g, " ");
  if (!subject && !body) return null;
  return { subject, body };
}

export function MailTool() {
  const [input, setInput] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [mailbox, setMailbox] = useState<"INBOX" | "Junk">("INBOX");
  const [copied, setCopied] = useState("");
  const loaded = useRef(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) setAccounts(JSON.parse(raw) as Account[]);
      } catch {
        /* ignore */
      }
      loaded.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(accounts));
    } catch {
      /* ignore */
    }
  }, [accounts]);

  const importAccounts = () => {
    const parsed = parseAccounts(input);
    if (!parsed.length) return;
    setAccounts((prev) => {
      const map = new Map(prev.map((a) => [a.email, a]));
      for (const a of parsed) map.set(a.email, a);
      return [...map.values()];
    });
    setInput("");
  };

  const fetchOne = useCallback(
    async (acc: Account) => {
      setResults((r) => ({ ...r, [acc.email]: { state: "loading" } }));
      try {
        const res = await fetch("/api/mail-fetch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: acc.email,
            client_id: acc.clientId,
            refresh_token: acc.refreshToken,
            mailbox,
            mode: "new",
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
          error?: string;
        };
        const mail = pickMail(json.data);
        if (!json.ok || !mail) {
          const msg =
            typeof (json.data as Record<string, unknown>)?.message === "string"
              ? String((json.data as Record<string, unknown>).message)
              : json.error === "upstream_unreachable"
                ? "取件服务暂时连不上，稍后重试"
                : "没取到邮件，令牌可能已失效";
          setResults((r) => ({
            ...r,
            [acc.email]: { state: "error", message: msg },
          }));
          return;
        }
        const code = extractCode(`${mail.subject} ${mail.body}`);
        setResults((r) => ({
          ...r,
          [acc.email]: {
            state: "ok",
            subject: mail.subject || "（无主题）",
            code,
            snippet: mail.body.replace(/\s+/g, " ").trim().slice(0, 160),
            at: new Date().toLocaleTimeString("zh-CN", { hour12: false }),
          },
        }));
      } catch {
        setResults((r) => ({
          ...r,
          [acc.email]: { state: "error", message: "请求失败，稍后重试" },
        }));
      }
    },
    [mailbox],
  );

  const fetchAll = () => {
    for (const acc of accounts) void fetchOne(acc);
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <section className="mail-tool">
      <div className="mail-import">
        <label htmlFor="mail-input">
          粘贴令牌号（一行一个，格式：邮箱----密码----client_id----refresh_token）
        </label>
        <textarea
          id="mail-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={"example@outlook.com----password----client_id----refresh_token"}
          rows={4}
          spellCheck={false}
        />
        <div className="mail-actions">
          <button type="button" onClick={importAccounts} disabled={!input.trim()}>
            导入邮箱
          </button>
          <span className="mail-note">
            账号只存在你浏览器本地；取件时令牌经本站转发到取件服务，不落库。
          </span>
        </div>
      </div>

      {accounts.length > 0 && (
        <>
          <div className="mail-toolbar">
            <div className="mail-tabs" role="tablist" aria-label="邮箱文件夹">
              <button
                type="button"
                className={mailbox === "INBOX" ? "active" : ""}
                onClick={() => setMailbox("INBOX")}
              >
                <Inbox size={14} aria-hidden="true" /> 收件箱
              </button>
              <button
                type="button"
                className={mailbox === "Junk" ? "active" : ""}
                onClick={() => setMailbox("Junk")}
              >
                <Mail size={14} aria-hidden="true" /> 垃圾箱
              </button>
            </div>
            <button type="button" className="mail-fetch-all" onClick={fetchAll}>
              <RefreshCw size={14} aria-hidden="true" /> 全部取最新邮件
            </button>
            <button
              type="button"
              className="mail-clear"
              onClick={() => {
                setAccounts([]);
                setResults({});
              }}
            >
              <Trash2 size={14} aria-hidden="true" /> 清空列表
            </button>
          </div>

          <div className="mail-list">
            {accounts.map((acc) => {
              const r = results[acc.email] ?? { state: "idle" as const };
              return (
                <div className="mail-row" key={acc.email}>
                  <div className="mail-row-main">
                    <button
                      type="button"
                      className="mail-email"
                      title="复制邮箱"
                      onClick={() => void copy(acc.email, `email:${acc.email}`)}
                    >
                      {acc.email}
                      {copied === `email:${acc.email}` ? "（已复制）" : ""}
                    </button>
                    {r.state === "ok" && (
                      <p className="mail-subject">
                        {r.subject}
                        {r.at ? <span className="mail-at"> · {r.at} 取件</span> : null}
                      </p>
                    )}
                    {r.state === "ok" && r.snippet && (
                      <p className="mail-snippet">{r.snippet}</p>
                    )}
                    {r.state === "error" && <p className="mail-error">{r.message}</p>}
                    {r.state === "idle" && <p className="mail-idle">还没取件</p>}
                  </div>
                  {r.state === "ok" && r.code && (
                    <button
                      type="button"
                      className="mail-code"
                      title="复制验证码"
                      onClick={() => void copy(r.code!, `code:${acc.email}`)}
                    >
                      {copied === `code:${acc.email}` ? "已复制" : r.code}
                      <Copy size={14} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="mail-fetch"
                    disabled={r.state === "loading"}
                    onClick={() => void fetchOne(acc)}
                  >
                    {r.state === "loading" ? "取件中…" : "取件"}
                  </button>
                  <button
                    type="button"
                    className="mail-remove"
                    title="移除"
                    aria-label={`移除 ${acc.email}`}
                    onClick={() =>
                      setAccounts((prev) => prev.filter((a) => a.email !== acc.email))
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
