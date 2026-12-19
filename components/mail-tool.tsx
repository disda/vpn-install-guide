"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Copy,
  Download,
  Eye,
  FileUp,
  Inbox,
  Mail,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type Account = {
  email: string;
  password: string;
  clientId: string;
  refreshToken: string;
  importedAt: number;
};

type MailItem = {
  sender: string;
  subject: string;
  date: string;
  body: string;
  code?: string;
};

type View = {
  account: Account;
  mailbox: "INBOX" | "Junk";
  state: "loading" | "ok" | "error";
  mails: MailItem[];
  message?: string;
};

const STORE_KEY = "guide-mail-accounts";

function parseAccounts(text: string, sep: string): Account[] {
  const out: Account[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split(sep).map((s) => s.trim());
    if (parts.length >= 4 && parts[0].includes("@")) {
      out.push({
        email: parts[0],
        password: parts[1],
        clientId: parts[2],
        refreshToken: parts.slice(3).join(sep),
        importedAt: Date.now(),
      });
    }
  }
  return out;
}

function extractCode(text: string): string | undefined {
  return text.match(/(?<!\d)(\d{6})(?!\d)/)?.[1];
}

function normalizeMails(data: unknown): MailItem[] {
  if (!data || typeof data !== "object") return [];
  const d = data as Record<string, unknown>;
  const list: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray(d.data)
      ? (d.data as unknown[])
      : Array.isArray((d.data as Record<string, unknown>)?.mails)
        ? ((d.data as Record<string, unknown>).mails as unknown[])
        : Array.isArray(d.mails)
          ? (d.mails as unknown[])
          : [d.mail ?? d.message ?? d];
  return list
    .filter((m): m is Record<string, unknown> => !!m && typeof m === "object")
    .map((m) => {
      const subject = String(m.subject ?? m.title ?? "（无主题）");
      const body = String(
        m.body ?? m.content ?? m.text ?? m.html ?? m.snippet ?? "",
      ).replace(/<[^>]+>/g, " ");
      const from = m.from as Record<string, unknown> | string | undefined;
      const sender =
        typeof from === "string"
          ? from
          : String(
              (from?.emailAddress as Record<string, unknown>)?.address ??
                m.sender ??
                m.from_address ??
                "",
            );
      return {
        sender,
        subject,
        date: String(m.date ?? m.receivedDateTime ?? m.time ?? ""),
        body: body.replace(/\s+/g, " ").trim(),
        code: extractCode(`${subject} ${body}`),
      };
    })
    .filter((m) => m.subject !== "（无主题）" || m.body);
}

export function MailTool() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [input, setInput] = useState("");
  const [mailbox, setMailbox] = useState<"INBOX" | "Junk">("INBOX");
  const [sep, setSep] = useState("----");
  const [search, setSearch] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [view, setView] = useState<View | null>(null);
  const [openMail, setOpenMail] = useState<MailItem | null>(null);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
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

  const filtered = useMemo(
    () =>
      accounts.filter((a) =>
        a.email.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [accounts, search],
  );

  const saveAccounts = useCallback((parsed: Account[]) => {
    setAccounts((prev) => {
      const map = new Map(prev.map((a) => [a.email, a]));
      for (const a of parsed) {
        const old = map.get(a.email);
        map.set(a.email, old ? { ...a, importedAt: old.importedAt } : a);
      }
      return [...map.values()];
    });
  }, []);

  const importText = useCallback(
    (text: string) => {
      const parsed = parseAccounts(text, sep || "----");
      if (!parsed.length) {
        setNotice("没解析到账号，检查格式：邮箱----密码----client_id----refresh_token");
        return;
      }
      saveAccounts(parsed);
      setNotice(`已导入 ${parsed.length} 个邮箱`);
    },
    [sep, saveAccounts],
  );

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    importText(await file.text());
  };

  const exportAccounts = () => {
    const text = accounts
      .map((a) => [a.email, a.password, a.clientId, a.refreshToken].join(sep || "----"))
      .join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mail-accounts.txt";
    a.click();
    URL.revokeObjectURL(url);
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

  const openMailbox = useCallback(
    async (account: Account, box: "INBOX" | "Junk") => {
      setView({ account, mailbox: box, state: "loading", mails: [] });
      setOpenMail(null);
      try {
        const res = await fetch("/api/mail-fetch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: account.email,
            client_id: account.clientId,
            refresh_token: account.refreshToken,
            mailbox: box,
            mode: "all",
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
          error?: string;
        };
        const mails = normalizeMails(json.data);
        if (!json.ok && !mails.length) {
          const inner = (json.data as Record<string, unknown>)?.data as
            | Record<string, unknown>
            | undefined;
          const msg =
            json.error === "rate_limited"
              ? "取件太频繁了，等一分钟再试"
              : typeof inner?.error === "string"
                ? inner.error
                : typeof (json.data as Record<string, unknown>)?.message === "string"
                ? String((json.data as Record<string, unknown>).message)
                : "取件失败，令牌可能已失效，多重试几次";
          setView({ account, mailbox: box, state: "error", mails: [], message: msg });
          return;
        }
        setView({ account, mailbox: box, state: "ok", mails });
      } catch {
        setView({
          account,
          mailbox: box,
          state: "error",
          mails: [],
          message: "请求失败，稍后重试",
        });
      }
    },
    [],
  );

  const fetchFromInput = () => {
    const parsed = parseAccounts(input, sep || "----");
    if (!parsed.length) {
      setNotice("格式不对：把购买的整行粘贴进来，邮箱----密码----client_id----refresh_token");
      return;
    }
    saveAccounts(parsed);
    setNotice("");
    void openMailbox(parsed[0], mailbox);
  };

  if (view) {
    return (
      <section className="mail-tool">
        <div className="mail-view-head">
          <button type="button" className="mail-btn" onClick={() => setView(null)}>
            <ArrowLeft size={14} aria-hidden="true" /> 返回
          </button>
          <button
            type="button"
            className="mail-btn"
            disabled={view.state === "loading"}
            onClick={() => void openMailbox(view.account, view.mailbox)}
          >
            <RefreshCw size={14} aria-hidden="true" /> 刷新邮件
          </button>
          <button
            type="button"
            className="mail-btn"
            onClick={() =>
              void openMailbox(
                view.account,
                view.mailbox === "INBOX" ? "Junk" : "INBOX",
              )
            }
          >
            {view.mailbox === "INBOX" ? (
              <>
                <Mail size={14} aria-hidden="true" /> 看垃圾箱
              </>
            ) : (
              <>
                <Inbox size={14} aria-hidden="true" /> 看收件箱
              </>
            )}
          </button>
        </div>
        <div className="mail-current">
          <Mail size={18} aria-hidden="true" />
          <div>
            <span>当前查看</span>
            <strong>
              {view.account.email} - {view.mailbox === "INBOX" ? "收件箱" : "垃圾箱"}
            </strong>
          </div>
        </div>
        <p className="mail-warn">
          用于重要项目的邮箱，请马上绑定辅助邮箱。绑好才真正拥有这个微软邮箱，也能防止被盗和被人改密。
        </p>
        <div className="mail-card">
          <h2>邮件列表</h2>
          {view.state === "loading" && <p className="mail-empty">取件中，稍等几秒…</p>}
          {view.state === "error" && <p className="mail-error">{view.message}</p>}
          {view.state === "ok" && view.mails.length === 0 && (
            <p className="mail-empty">这个文件夹里没有邮件，换个文件夹看看</p>
          )}
          <div className="mail-cards">
            {view.mails.map((m, i) => (
              <div className="mail-item" key={i}>
                <div className="mail-item-main">
                  <p className="mail-item-subject">{m.subject}</p>
                  <p className="mail-item-meta">
                    {m.sender}
                    {m.date ? ` · ${m.date}` : ""}
                  </p>
                </div>
                {m.code && (
                  <button
                    type="button"
                    className="mail-code"
                    title="复制验证码"
                    onClick={() => void copy(m.code!, `code:${i}`)}
                  >
                    {copied === `code:${i}` ? "已复制" : m.code}
                  </button>
                )}
                <button
                  type="button"
                  className="mail-btn small"
                  onClick={() => setOpenMail(m)}
                >
                  <Eye size={14} aria-hidden="true" /> 查看
                </button>
              </div>
            ))}
          </div>
          {view.state === "ok" && view.mails.length > 0 && (
            <p className="mail-count">共 {view.mails.length} 条</p>
          )}
        </div>
        {openMail && (
          <div className="mail-modal-mask" onClick={() => setOpenMail(null)}>
            <div className="mail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="mail-modal-head">
                <strong>{openMail.subject}</strong>
                <button type="button" aria-label="关闭" onClick={() => setOpenMail(null)}>
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="mail-modal-meta">
                {openMail.sender} · {openMail.date}
              </p>
              {openMail.code && (
                <button
                  type="button"
                  className="mail-code big"
                  onClick={() => void copy(openMail.code!, "modal-code")}
                >
                  {copied === "modal-code" ? "已复制" : openMail.code}
                  <Copy size={14} aria-hidden="true" />
                </button>
              )}
              <p className="mail-modal-body">{openMail.body || "（无正文）"}</p>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mail-tool">
      <div className="mail-card mail-hero-card">
        <h2>粘贴邮箱信息，一键取件</h2>
        <textarea
          className="mail-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="把购买的整行粘贴到这里：邮箱----密码----client_id----refresh_token"
          rows={3}
          spellCheck={false}
        />
        <div className="mail-hero-actions">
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
          <button
            type="button"
            className="mail-btn primary mail-fetch-btn"
            disabled={!input.trim()}
            onClick={fetchFromInput}
          >
            <RefreshCw size={15} aria-hidden="true" /> 取最新邮件
          </button>
        </div>
        {notice && <p className="mail-notice">{notice}</p>}
        <p className="mail-note">
          收不到验证码先切垃圾箱再取。账号只存在你的浏览器本地，下次打开不用重新粘贴。
        </p>
      </div>

      {accounts.length > 0 && (
        <div className="mail-card">
          <h2>我的邮箱</h2>
          <div className="mail-cards">
            {filtered.map((acc) => (
              <div className="mail-item" key={acc.email}>
                <div className="mail-item-main">
                  <p className="mail-item-subject">{acc.email}</p>
                  <p className="mail-item-meta">
                    密码 {acc.password}
                    <button
                      type="button"
                      className="mail-copy"
                      title="复制密码"
                      onClick={() => void copy(acc.password, `p:${acc.email}`)}
                    >
                      <Copy size={13} aria-hidden="true" />
                    </button>
                    {copied === `p:${acc.email}` && <em>已复制</em>}
                  </p>
                </div>
                <button
                  type="button"
                  className="mail-btn small"
                  onClick={() => void openMailbox(acc, "INBOX")}
                >
                  <Inbox size={14} aria-hidden="true" /> 收件箱
                </button>
                <button
                  type="button"
                  className="mail-btn small"
                  onClick={() => void openMailbox(acc, "Junk")}
                >
                  <Mail size={14} aria-hidden="true" /> 垃圾箱
                </button>
                <button
                  type="button"
                  className="mail-btn small danger"
                  onClick={() =>
                    setAccounts((prev) => prev.filter((a) => a.email !== acc.email))
                  }
                >
                  删除
                </button>
              </div>
            ))}
          </div>
          {filtered.length === 0 && <p className="mail-empty">没有匹配的邮箱</p>}
        </div>
      )}

      <details className="mail-card mail-batch">
        <summary>批量管理（多个邮箱时用）</summary>
        <div className="mail-import-grid">
          <label>
            分隔符
            <input value={sep} onChange={(e) => setSep(e.target.value)} />
          </label>
          <label>
            搜索邮箱
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="输入邮箱地址搜索"
            />
          </label>
          <div className="mail-import-btns">
            <button type="button" className="mail-btn" onClick={() => fileRef.current?.click()}>
              <FileUp size={14} aria-hidden="true" /> 选择文件
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt"
              hidden
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
            <button type="button" className="mail-btn" onClick={exportAccounts} disabled={!accounts.length}>
              <Download size={14} aria-hidden="true" /> 导出邮箱
            </button>
            <button
              type="button"
              className="mail-btn danger"
              disabled={!selected.size}
              onClick={() => {
                setAccounts((prev) => prev.filter((a) => !selected.has(a.email)));
                setSelected(new Set());
              }}
            >
              <Trash2 size={14} aria-hidden="true" /> 批量删除
            </button>
            <button
              type="button"
              className="mail-btn danger"
              disabled={!accounts.length}
              onClick={() => {
                setAccounts([]);
                setSelected(new Set());
              }}
            >
              <Trash2 size={14} aria-hidden="true" /> 删除全部
            </button>
            <button type="button" className="mail-btn primary" onClick={() => setPasteOpen(true)}>
              <Upload size={14} aria-hidden="true" /> 粘贴导入
            </button>
          </div>
        </div>
        <div
          className="mail-drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void onFile(e.dataTransfer.files?.[0]);
          }}
        >
          或者将令牌号 txt 文本拖拽到此处上传
        </div>
        {accounts.length > 0 && (
          <div className="mail-check-list">
            {filtered.map((acc) => (
              <label key={acc.email}>
                <input
                  type="checkbox"
                  checked={selected.has(acc.email)}
                  onChange={(e) =>
                    setSelected((prev) => {
                      const next = new Set(prev);
                      if (e.target.checked) next.add(acc.email);
                      else next.delete(acc.email);
                      return next;
                    })
                  }
                />
                {acc.email}
              </label>
            ))}
          </div>
        )}
      </details>

      <p className="mail-tip">
        温馨提示：账号只存在你的浏览器本地，清除浏览器缓存会导致数据丢失。取件失败多半是令牌过期或邮箱被锁，先去微软官网手动登录看状态，内部错误可以多重试几次。
      </p>

      {pasteOpen && (
        <div className="mail-modal-mask" onClick={() => setPasteOpen(false)}>
          <div className="mail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mail-modal-head">
              <strong>粘贴导入邮箱</strong>
              <button type="button" aria-label="关闭" onClick={() => setPasteOpen(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <textarea
              className="mail-paste"
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="邮箱----密码----client_id----refresh_token，一行一个"
              rows={8}
              spellCheck={false}
            />
            <p className="mail-modal-meta">
              {pasteText.split(/\r?\n/).filter((l) => l.trim()).length} 行 · 分隔符 {sep || "----"}
            </p>
            <div className="mail-modal-btns">
              <button type="button" className="mail-btn" onClick={() => setPasteOpen(false)}>
                取消
              </button>
              <button
                type="button"
                className="mail-btn primary"
                onClick={() => {
                  importText(pasteText);
                  setPasteText("");
                  setPasteOpen(false);
                }}
              >
                确定导入
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
