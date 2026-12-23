"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  accountLoadScore,
  dailyUsageBytes,
  isPermanentGrant,
  pickAccount,
  remainingTraffic,
} from "@/lib/sub-pool";

type SubLink = {
  key: string;
  label: string;
  mihomoUrl: string;
  shadowrocketUrl: string;
  trafficTotal: number | null;
  trafficDownload: number | null;
  trafficExpire: number | null;
  trafficCheckedAt: number | null;
  trafficPrevDownload: number | null;
  trafficPrevCheckedAt: number | null;
  activeGrants: number;
};

type SubGrant = {
  key: string;
  label: string;
  note: string;
  accountKey: string;
  accountLabel: string;
  months: number;
  expiresAt: number;
  disabled: number;
  createdAt: number;
};

const TOKEN_STORAGE_KEY = "guide-sub-admin-token";
const MONTH_OPTIONS = [
  { months: 1, label: "1 个月" },
  { months: 3, label: "3 个月" },
  { months: 6, label: "半年" },
  { months: 12, label: "一年" },
];

const CSS = `
.sa-wrap{max-width:880px;margin:0 auto;padding:36px 20px 80px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:#1c1c1a;font-variant-numeric:tabular-nums}
.sa-hero{padding:0 0 20px;border-bottom:1px solid #e3e3df}
.sa-hero h1{margin:0;font-size:22px;font-weight:650;letter-spacing:-.01em}
.sa-hero p{margin:7px 0 0;font-size:13.5px;line-height:1.65;color:#6f6f6a;max-width:640px}
.sa-stats{display:flex;gap:28px;flex-wrap:wrap;margin-top:18px}
.sa-stat b{font-size:20px;font-weight:650;line-height:1.1;margin-right:7px}
.sa-stat span{font-size:13px;color:#6f6f6a}
.sa-tabs{display:flex;gap:26px;margin-top:4px;border-bottom:1px solid #e3e3df;position:sticky;top:0;background:#fff;z-index:5}
.sa-tabs button{border:0;background:none;padding:13px 1px 11px;font-size:14.5px;color:#6f6f6a;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.sa-tabs button:hover{color:#1c1c1a}
.sa-tabs button.on{color:#1c1c1a;font-weight:650;border-bottom-color:#1c1c1a}
.sa-tabs .sa-count{font-size:12.5px;color:#9a9a94;margin-left:6px;font-weight:400}
.sa-card{background:#fff;border:1px solid #e3e3df;border-radius:8px;padding:22px;margin-top:22px}
.sa-card h2{margin:0 0 5px;font-size:16px;font-weight:650}
.sa-sub{margin:0;font-size:13px;color:#6f6f6a;line-height:1.65}
.sa-label{display:block;font-size:13px;font-weight:550;color:#3d3d39;margin:18px 0 7px}
.sa-input{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #d8d8d3;border-radius:6px;font-size:14px;background:#fff;color:#1c1c1a;outline:none}
.sa-input:focus{border-color:#1c1c1a;box-shadow:0 0 0 2px #ececea}
.sa-seg{display:flex;gap:3px;flex-wrap:wrap;background:#f1f1ee;border-radius:7px;padding:3px}
.sa-seg button{flex:1;min-width:92px;padding:8px;border-radius:5px;border:1px solid transparent;background:transparent;font-size:13.5px;cursor:pointer;color:#55554f}
.sa-seg button:hover{color:#1c1c1a}
.sa-seg button.on{background:#fff;border-color:#dededa;color:#1c1c1a;font-weight:650;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.sa-btn{background:#1c1c1a;color:#fff;border:1px solid #1c1c1a;border-radius:6px;padding:10px 20px;font-size:14px;font-weight:600;cursor:pointer}
.sa-btn:hover{background:#333331}
.sa-btn:disabled{opacity:.5;cursor:default}
.sa-ghost{background:#fff;color:#1c1c1a;border:1px solid #d8d8d3;border-radius:6px;padding:6px 12px;font-size:13px;cursor:pointer;white-space:nowrap}
.sa-ghost:hover{border-color:#1c1c1a}
.sa-danger{background:none;border:none;color:#b3382e;font-size:13px;cursor:pointer;padding:6px 4px}
.sa-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.sa-link{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#55554f;word-break:break-all;line-height:1.6}
.sa-badge{display:inline-block;padding:1px 8px;border-radius:4px;font-size:12px;font-weight:600}
.sa-ok{background:#e7f0e7;color:#2f6b3a}
.sa-warn{background:#f7ecd4;color:#8a5a12}
.sa-bad{background:#f8e3e0;color:#a33327}
.sa-grey{background:#eeeeea;color:#55554f}
.sa-rec{background:#eeeeea;color:#3d3d39;font-weight:500}
.sa-bar{height:6px;border-radius:3px;background:#ececea;overflow:hidden;margin-top:9px}
.sa-bar i{display:block;height:100%;background:#4a7d55}
.sa-poolrow{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 12px;border:1px solid #e7e7e3;border-radius:6px;margin-top:8px;background:#fff;font-size:13px}
.sa-grant{border:1px solid #e3e3df;border-radius:8px;padding:13px 16px;margin-top:10px;background:#fff}
.sa-notice{background:#f4f8f4;border:1px solid #d4e2d4;color:#2f5c38;border-radius:6px;padding:12px 15px;font-size:13.5px;margin-top:16px;line-height:1.75}
.sa-error{background:#faf1f0;border:1px solid #ecc9c4;color:#a33327;border-radius:6px;padding:12px 15px;font-size:13.5px;margin-top:16px}
.sa-details{margin-top:14px}
.sa-details summary{cursor:pointer;font-size:13px;color:#3d3d39}
.sa-overlay{position:fixed;inset:0;background:rgba(28,28,26,.45);display:flex;align-items:center;justify-content:center;padding:18px;z-index:50}
.sa-modal{background:#fff;border-radius:10px;max-width:560px;width:100%;padding:24px;box-shadow:0 18px 50px rgba(0,0,0,.22);max-height:88vh;overflow:auto}
.sa-modal h3{margin:0 0 6px;font-size:17px;font-weight:650}
.sa-modal .sa-linkbox{border:1px solid #e3e3df;border-radius:6px;padding:10px 12px;margin-top:10px;background:#fbfbfa}
.sa-modal .sa-linkbox b{display:block;font-size:12.5px;color:#6f6f6a;margin-bottom:4px;font-weight:600}
.sa-login{max-width:420px;margin:9vh auto 0;padding:0 18px}
@media(max-width:640px){.sa-wrap{padding:24px 14px 64px}.sa-card{padding:17px 15px}.sa-btn{width:100%}.sa-tabs{gap:18px}}
`;

function stableUrl(key: string, client: string): string {
  return `${window.location.origin}/sub/${key}/${client}`;
}

function formatGb(bytes: number | null): string {
  if (bytes === null) return "未知";
  const gb = bytes / 1024 ** 3;
  return gb >= 100 ? `${gb.toFixed(0)} GB` : `${gb.toFixed(1)} GB`;
}

function formatDate(ms: number): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ms);
}

function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(ms);
}

function grantStatus(
  grant: SubGrant,
  now: number,
): { text: string; cls: string } {
  if (grant.disabled) return { text: "已停用", cls: "sa-grey" };
  const left = grant.expiresAt - now;
  if (left <= 0) return { text: "已过期", cls: "sa-bad" };
  if (left < 7 * 24 * 3600 * 1000) return { text: "即将过期", cls: "sa-warn" };
  return { text: "有效", cls: "sa-ok" };
}

export function SubAdmin() {
  const [token, setToken] = useState("");
  const [links, setLinks] = useState<SubLink[] | null>(null);
  const [grants, setGrants] = useState<SubGrant[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const [tab, setTab] = useState<"generate" | "grants" | "pool">("generate");
  const [drafts, setDrafts] = useState<Record<string, SubLink>>({});
  const [grantLabel, setGrantLabel] = useState("");
  const [grantNote, setGrantNote] = useState("");
  const [grantSearch, setGrantSearch] = useState("");
  const [grantDrafts, setGrantDrafts] = useState<
    Record<string, { label: string; note: string }>
  >({});
  const [grantMonths, setGrantMonths] = useState(1);
  const [customExpiry, setCustomExpiry] = useState(false);
  const [permanent, setPermanent] = useState(false);
  const [customDate, setCustomDate] = useState("");
  const [created, setCreated] = useState<SubGrant | null>(null);
  const [copied, setCopied] = useState("");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [newMihomo, setNewMihomo] = useState("");
  const [newShadowrocket, setNewShadowrocket] = useState("");

  const load = useCallback(async (value: string, refresh = false) => {
    const res = await fetch(`/api/sub-admin${refresh ? "?refresh=1" : ""}`, {
      headers: { Authorization: `Bearer ${value}` },
    });
    if (!res.ok) {
      setLinks(null);
      setError(res.status === 401 ? "令牌不对" : "加载失败，稍后重试");
      return;
    }
    const data = (await res.json()) as { links: SubLink[]; grants: SubGrant[] };
    setToken(value);
    setNow(Date.now());
    setLinks(data.links);
    setGrants(data.grants);
    setGrantDrafts(
      Object.fromEntries(
        data.grants.map((grant) => [
          grant.key,
          { label: grant.label, note: grant.note ?? "" },
        ]),
      ),
    );
    setDrafts(Object.fromEntries(data.links.map((link) => [link.key, link])));
    sessionStorage.setItem(TOKEN_STORAGE_KEY, value);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const saved = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (saved) void load(saved);
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const recommended = useMemo(
    () => (links ? pickAccount(links) : null),
    [links],
  );
  const activeGrants = grants.filter(
    (grant) => !grant.disabled && grant.expiresAt > now,
  );
  const expiringSoon = activeGrants.filter(
    (grant) => grant.expiresAt - now < 7 * 24 * 3600 * 1000,
  );

  async function post(body: Record<string, unknown>) {
    const res = await fetch("/api/sub-admin", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) throw new Error(String(data.error ?? "操作失败"));
    return data;
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setBusy(false);
    }
  }

  function resetGenerateForm() {
    setGrantLabel("");
    setGrantNote("");
    setCustomExpiry(false);
    setPermanent(false);
    setCustomDate("");
    setGrantMonths(1);
    setCopied("");
  }

  async function copy(text: string, which = "") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setNotice("链接已复制。");
    } catch {
      setNotice("复制失败，请长按链接手动复制。");
    }
  }

  if (!links) {
    return (
      <div className="sa-wrap">
        <style>{CSS}</style>
        <div className="sa-login">
          <div className="sa-card" style={{ marginTop: 0 }}>
            <h2>订阅后台</h2>
            <p className="sa-sub">输入管理令牌后，配置账号池并生成用户链接。</p>
            <label className="sa-label" htmlFor="sub-admin-token">
              管理令牌
            </label>
            <input
              id="sub-admin-token"
              className="sa-input"
              type="password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && void load(token)}
              autoComplete="current-password"
            />
            {error && <div className="sa-error">{error}</div>}
            <button
              type="button"
              className="sa-btn"
              style={{ marginTop: 18, width: "100%" }}
              onClick={() => void load(token)}
            >
              进入后台
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sa-wrap">
      <style>{CSS}</style>
      <header className="sa-hero">
        <h1>订阅后台</h1>
        <p>
          给用户生成带有效期的随机链接，系统按账号负载权重（已用流量、连接数、近期消耗速度）自动挑账号；
          到期自动拦截，延期不用换链接。
        </p>
        <div className="sa-stats">
          <div className="sa-stat">
            <b>{links.length}</b>
            <span>账号池</span>
          </div>
          <div className="sa-stat">
            <b>{activeGrants.length}</b>
            <span>有效用户链接</span>
          </div>
          <div className="sa-stat">
            <b>{expiringSoon.length}</b>
            <span>7 天内到期</span>
          </div>
        </div>
      </header>

      {error && <div className="sa-error">{error}</div>}
      {notice && <div className="sa-notice">{notice}</div>}

      <nav className="sa-tabs">
        <button
          type="button"
          className={tab === "generate" ? "on" : ""}
          onClick={() => setTab("generate")}
        >
          生成链接
        </button>
        <button
          type="button"
          className={tab === "grants" ? "on" : ""}
          onClick={() => setTab("grants")}
        >
          用户链接<span className="sa-count">{grants.length}</span>
        </button>
        <button
          type="button"
          className={tab === "pool" ? "on" : ""}
          onClick={() => setTab("pool")}
        >
          账号池<span className="sa-count">{links.length}</span>
        </button>
      </nav>

      {tab === "generate" && (
      <section className="sa-card">
        <h2>生成用户链接</h2>
        <p className="sa-sub">
          填备注名、选有效期，点生成。账号自动挑选：剩余流量不足 10%
          的先排除，再选负载权重最低的（已用流量比例 + 连接数×4% + 日均消耗折算）。
        </p>
        <label className="sa-label">用户备注名</label>
        <input
          className="sa-input"
          value={grantLabel}
          onChange={(event) => setGrantLabel(event.target.value)}
          placeholder="如：张三 / someone@example.com"
        />
        <label className="sa-label">备注（可选）</label>
        <input
          className="sa-input"
          value={grantNote}
          onChange={(event) => setGrantNote(event.target.value)}
          placeholder="如：微信 xxx / 已付 3 个月 / 朋友介绍"
        />
        <label className="sa-label">有效期</label>
        <div className="sa-seg">
          {MONTH_OPTIONS.map((option) => (
            <button
              key={option.months}
              type="button"
              className={
                !customExpiry && !permanent && grantMonths === option.months
                  ? "on"
                  : ""
              }
              onClick={() => {
                setCustomExpiry(false);
                setPermanent(false);
                setGrantMonths(option.months);
              }}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            className={customExpiry ? "on" : ""}
            onClick={() => {
              setCustomExpiry(true);
              setPermanent(false);
            }}
          >
            自定义到期
          </button>
          <button
            type="button"
            className={permanent ? "on" : ""}
            onClick={() => {
              setPermanent(true);
              setCustomExpiry(false);
            }}
          >
            永不过期
          </button>
        </div>
        {customExpiry && (
          <>
            <label className="sa-label">到期日期（当天 23:59 失效）</label>
            <input
              className="sa-input"
              type="date"
              value={customDate}
              min={
                now
                  ? new Date(now + 24 * 3600 * 1000).toISOString().slice(0, 10)
                  : undefined
              }
              onChange={(event) => setCustomDate(event.target.value)}
            />
          </>
        )}
        {links.map((link) => (
          <div className="sa-poolrow" key={link.key}>
            <span>
              <b>{link.label || link.key}</b>{" "}
              {recommended?.key === link.key && (
                <span className="sa-badge sa-rec">本次将选它</span>
              )}
            </span>
            <span style={{ color: "#6b7280" }}>
              剩余 {formatGb(remainingTraffic(link))} · 已分配{" "}
              {link.activeGrants} 条 · 权重{" "}
              {Math.round(accountLoadScore(link) * 100)}%
              {dailyUsageBytes(link)
                ? ` · 日均 ${formatGb(dailyUsageBytes(link))}`
                : ""}
            </span>
          </div>
        ))}
        <button
          type="button"
          className="sa-btn"
          style={{ marginTop: 18 }}
          disabled={busy}
          onClick={() =>
            void run(async () => {
              let expiresAt: number | undefined;
              if (customExpiry) {
                if (!customDate) throw new Error("先选到期日期");
                expiresAt = new Date(`${customDate}T23:59:59`).getTime();
                if (expiresAt <= Date.now())
                  throw new Error("到期日期须在未来");
              }
              const data = await post({
                action: "create-grant",
                label: grantLabel,
                note: grantNote,
                months: grantMonths,
                ...(permanent ? { permanent: true } : {}),
                ...(!permanent && expiresAt ? { expiresAt } : {}),
              });
              setCreated(data.grant as SubGrant);
              resetGenerateForm();
              setNotice("");
              await load(token);
            })
          }
        >
          随机生成链接
        </button>
        {created && (
          <div className="sa-overlay" onClick={() => setCreated(null)}>
            <div
              className="sa-modal"
              role="dialog"
              aria-modal="true"
              onClick={(event) => event.stopPropagation()}
            >
              <h3>链接已生成</h3>
              <p className="sa-sub">
                「{created.label || created.key}」· 分配账号{" "}
                {created.accountLabel} ·{" "}
                {isPermanentGrant(created.expiresAt)
                  ? "永不过期"
                  : `${formatDateTime(created.expiresAt)} 到期`}
              </p>
              <div className="sa-linkbox">
                <b>Mihomo</b>
                <span className="sa-link">
                  {stableUrl(created.key, "mihomo")}
                </span>
              </div>
              <div className="sa-linkbox">
                <b>小火箭</b>
                <span className="sa-link">
                  {stableUrl(created.key, "shadowrocket")}
                </span>
              </div>
              <div className="sa-row" style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="sa-btn"
                  onClick={() =>
                    void copy(
                      `Mihomo：${stableUrl(created.key, "mihomo")}\n小火箭：${stableUrl(created.key, "shadowrocket")}`,
                      "both",
                    )
                  }
                >
                  {copied === "both" ? "已复制两个地址" : "一键复制两个地址"}
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() =>
                    void copy(stableUrl(created.key, "mihomo"), "mihomo")
                  }
                >
                  {copied === "mihomo" ? "已复制" : "复制 Mihomo"}
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() =>
                    void copy(
                      stableUrl(created.key, "shadowrocket"),
                      "shadowrocket",
                    )
                  }
                >
                  {copied === "shadowrocket" ? "已复制" : "复制小火箭"}
                </button>
              </div>
              <div
                className="sa-row"
                style={{ marginTop: 14, justifyContent: "space-between" }}
              >
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => {
                    setCreated(null);
                    resetGenerateForm();
                  }}
                >
                  再生成一条
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => setCreated(null)}
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
      )}

      {tab === "grants" && (
      <section className="sa-card">
        <h2>用户链接</h2>
        <p className="sa-sub">
          所有生成的链接都在这里有记录。过期或停用后，用户端更新订阅会被拦截；延期后同一条链接恢复可用。
        </p>
        <input
          className="sa-input"
          style={{ marginTop: 14 }}
          value={grantSearch}
          onChange={(event) => setGrantSearch(event.target.value)}
          placeholder="搜索备注名 / 备注 / 账号 / 链接"
        />
        {grants.length === 0 && (
          <p className="sa-sub" style={{ marginTop: 14 }}>
            还没有用户链接，在上面生成第一条。
          </p>
        )}
        {grants
          .filter((grant) => {
            const q = grantSearch.trim().toLowerCase();
            if (!q) return true;
            return [grant.label, grant.note, grant.accountLabel, grant.key]
              .join(" ")
              .toLowerCase()
              .includes(q);
          })
          .map((grant) => {
          const status = grantStatus(grant, now);
          const daysLeft = Math.ceil(
            (grant.expiresAt - now) / (24 * 3600 * 1000),
          );
          return (
            <article className="sa-grant" key={grant.key}>
              <div className="sa-row" style={{ justifyContent: "space-between" }}>
                <span className="sa-row" style={{ gap: 8 }}>
                  <b style={{ fontSize: 15 }}>{grant.label || grant.key}</b>
                  <span className={`sa-badge ${status.cls}`}>{status.text}</span>
                </span>
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 600,
                    color:
                      daysLeft <= 0
                        ? "#a33327"
                        : daysLeft <= 7
                          ? "#8a5a12"
                          : "#1c1c1a",
                  }}
                >
                  {isPermanentGrant(grant.expiresAt)
                    ? "永不过期"
                    : `${formatDate(grant.expiresAt)} 到期${
                        daysLeft > 0 ? ` · 还剩 ${daysLeft} 天` : " · 已到期"
                      }`}
                </span>
              </div>
              <p className="sa-sub" style={{ marginTop: 4 }}>
                {grant.accountLabel} · {formatDate(grant.createdAt)} 生成
                {grant.note ? ` · ${grant.note}` : ""}
              </p>
              <div className="sa-row" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() =>
                    void copy(
                      `Mihomo：${stableUrl(grant.key, "mihomo")}\n小火箭：${stableUrl(grant.key, "shadowrocket")}`,
                    )
                  }
                >
                  一键复制两个
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => void copy(stableUrl(grant.key, "mihomo"))}
                >
                  复制 Mihomo
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => void copy(stableUrl(grant.key, "shadowrocket"))}
                >
                  复制小火箭
                </button>
                <span style={{ flex: 1 }} />
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => {
                    setGrantDrafts({
                      ...grantDrafts,
                      [grant.key]: { label: grant.label, note: grant.note ?? "" },
                    });
                    setEditingKey(editingKey === grant.key ? null : grant.key);
                  }}
                >
                  {editingKey === grant.key ? "收起" : "编辑"}
                </button>
              </div>
              {editingKey === grant.key && (
                <div
                  style={{
                    borderTop: "1px solid #ececea",
                    marginTop: 13,
                    paddingTop: 13,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
                      gap: 8,
                      alignItems: "end",
                    }}
                  >
                    <div>
                      <label className="sa-label" style={{ marginTop: 0 }}>
                        备注名
                      </label>
                      <input
                        className="sa-input"
                        value={grantDrafts[grant.key]?.label ?? grant.label}
                        placeholder="给这个用户起个名"
                        onChange={(event) =>
                          setGrantDrafts({
                            ...grantDrafts,
                            [grant.key]: {
                              label: event.target.value,
                              note: grantDrafts[grant.key]?.note ?? grant.note ?? "",
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="sa-label" style={{ marginTop: 0 }}>
                        备注
                      </label>
                      <input
                        className="sa-input"
                        value={grantDrafts[grant.key]?.note ?? grant.note ?? ""}
                        placeholder="如：微信 xxx / 已付费 / 到期提醒"
                        onChange={(event) =>
                          setGrantDrafts({
                            ...grantDrafts,
                            [grant.key]: {
                              label: grantDrafts[grant.key]?.label ?? grant.label,
                              note: event.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <span className="sa-row">
                      <button
                        type="button"
                        className="sa-btn"
                        style={{ padding: "8px 16px", fontSize: 13.5 }}
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            await post({
                              action: "update-grant-note",
                              key: grant.key,
                              label: grantDrafts[grant.key]?.label ?? grant.label,
                              note: grantDrafts[grant.key]?.note ?? grant.note ?? "",
                            });
                            setEditingKey(null);
                            setNotice("备注已保存。");
                            await load(token);
                          })
                        }
                      >
                        保存
                      </button>
                      <button
                        type="button"
                        className="sa-ghost"
                        onClick={() => setEditingKey(null)}
                      >
                        取消
                      </button>
                    </span>
                  </div>
                  <p className="sa-sub" style={{ marginTop: 12 }}>
                    到期时间：
                    {isPermanentGrant(grant.expiresAt)
                      ? "永不过期"
                      : formatDateTime(grant.expiresAt)}{" "}
                    · 链接{" "}
                    <span className="sa-link">{grant.key}</span>
                  </p>
                  <div className="sa-row" style={{ marginTop: 10 }}>
                    <span style={{ fontSize: 13, color: "#6f6f6a" }}>延期：</span>
                    {MONTH_OPTIONS.map((option) => (
                      <button
                        key={option.months}
                        type="button"
                        className="sa-ghost"
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            await post({
                              action: "extend-grant",
                              key: grant.key,
                              months: option.months,
                            });
                            setNotice(`已延期 ${option.label}，链接不变。`);
                            await load(token);
                          })
                        }
                      >
                        +{option.label}
                      </button>
                    ))}
                    <span style={{ flex: 1 }} />
                    <button
                      type="button"
                      className="sa-ghost"
                      disabled={busy}
                      onClick={() =>
                        void run(async () => {
                          await post({ action: "toggle-grant", key: grant.key });
                          await load(token);
                        })
                      }
                    >
                      {grant.disabled ? "启用" : "停用"}
                    </button>
                    <button
                      type="button"
                      className="sa-danger"
                      disabled={busy}
                      onClick={() => {
                        if (!window.confirm("删除这条用户链接？用户端会立即失效。"))
                          return;
                        void run(async () => {
                          const res = await fetch(
                            `/api/sub-admin?grant=${encodeURIComponent(grant.key)}`,
                            {
                              method: "DELETE",
                              headers: { Authorization: `Bearer ${token}` },
                            },
                          );
                          if (!res.ok) throw new Error("删除失败");
                          setEditingKey(null);
                          await load(token);
                        });
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
      )}

      {tab === "pool" && (
      <section className="sa-card">
        <div className="sa-row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>账号池</h2>
          <button
            type="button"
            className="sa-ghost"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await load(token, true);
                setNotice("流量已刷新。");
              })
            }
          >
            刷新流量
          </button>
        </div>
        <p className="sa-sub">
          上游订阅账号。地址变更在这里改，用户链接和直达链接都不用换。
        </p>
        {links.map((link) => {
          const draft = drafts[link.key] ?? link;
          const remaining = remainingTraffic(link);
          const percent =
            remaining !== null && link.trafficTotal
              ? Math.round((remaining / link.trafficTotal) * 100)
              : null;
          return (
            <article className="sa-grant" key={link.key}>
              <div className="sa-row" style={{ justifyContent: "space-between" }}>
                <b>{link.label || link.key}</b>
                <span style={{ fontSize: 13, color: "#6b7280" }}>
                  已分配 {link.activeGrants} 条有效链接 · 负载权重{" "}
                  {Math.round(accountLoadScore(link) * 100)}%（越低越优先）
                  {dailyUsageBytes(link)
                    ? ` · 日均消耗 ${formatGb(dailyUsageBytes(link))}`
                    : ""}
                </span>
              </div>
              <p className="sa-sub" style={{ marginTop: 7 }}>
                剩余 {formatGb(remaining)} / 共 {formatGb(link.trafficTotal)}
                {percent !== null ? `（${percent}%）` : ""} · 已用{" "}
                {formatGb(link.trafficDownload)}
                {link.trafficExpire
                  ? ` · 上游 ${formatDate(link.trafficExpire * 1000)} 到期`
                  : ""}
              </p>
              {percent !== null && (
                <div className="sa-bar">
                  <i style={{ width: `${percent}%` }} />
                </div>
              )}
              <div className="sa-row" style={{ marginTop: 11 }}>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => void copy(stableUrl(link.key, "mihomo"))}
                >
                  复制直达 Mihomo
                </button>
                <button
                  type="button"
                  className="sa-ghost"
                  onClick={() => void copy(stableUrl(link.key, "shadowrocket"))}
                >
                  复制直达小火箭
                </button>
              </div>
              <details className="sa-details">
                <summary>编辑上游地址</summary>
                <label className="sa-label">备注名</label>
                <input
                  className="sa-input"
                  value={draft.label}
                  onChange={(event) =>
                    setDrafts({
                      ...drafts,
                      [link.key]: { ...draft, label: event.target.value },
                    })
                  }
                />
                <label className="sa-label">上游 Mihomo 地址</label>
                <input
                  className="sa-input"
                  value={draft.mihomoUrl}
                  onChange={(event) =>
                    setDrafts({
                      ...drafts,
                      [link.key]: { ...draft, mihomoUrl: event.target.value },
                    })
                  }
                />
                <label className="sa-label">上游小火箭地址</label>
                <input
                  className="sa-input"
                  value={draft.shadowrocketUrl}
                  onChange={(event) =>
                    setDrafts({
                      ...drafts,
                      [link.key]: {
                        ...draft,
                        shadowrocketUrl: event.target.value,
                      },
                    })
                  }
                />
                <div className="sa-row" style={{ marginTop: 14 }}>
                  <button
                    type="button"
                    className="sa-btn"
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        await post({ ...draft });
                        setNotice("上游地址已保存，链接不变。");
                        await load(token);
                      })
                    }
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    className="sa-danger"
                    disabled={busy}
                    onClick={() => {
                      if (
                        !window.confirm(
                          "删除这个账号？绑定它的用户链接会一并删除。",
                        )
                      )
                        return;
                      void run(async () => {
                        const res = await fetch(
                          `/api/sub-admin?key=${encodeURIComponent(link.key)}`,
                          {
                            method: "DELETE",
                            headers: { Authorization: `Bearer ${token}` },
                          },
                        );
                        if (!res.ok) throw new Error("删除失败");
                        await load(token);
                      });
                    }}
                  >
                    删除账号
                  </button>
                </div>
              </details>
            </article>
          );
        })}

        <details className="sa-details" style={{ marginTop: 22 }}>
          <summary>新增上游账号</summary>
          <label className="sa-label">备注名</label>
          <input
            className="sa-input"
            value={newLabel}
            onChange={(event) => setNewLabel(event.target.value)}
            placeholder="someone@example.com"
          />
          <label className="sa-label">上游 Mihomo 地址</label>
          <input
            className="sa-input"
            value={newMihomo}
            onChange={(event) => setNewMihomo(event.target.value)}
            placeholder="https://…/mihomo"
          />
          <label className="sa-label">上游小火箭地址</label>
          <input
            className="sa-input"
            value={newShadowrocket}
            onChange={(event) => setNewShadowrocket(event.target.value)}
            placeholder="https://…/shadowrocket"
          />
          <button
            type="button"
            className="sa-btn"
            style={{ marginTop: 16 }}
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await post({
                  key: "",
                  label: newLabel,
                  mihomoUrl: newMihomo,
                  shadowrocketUrl: newShadowrocket,
                });
                setNewLabel("");
                setNewMihomo("");
                setNewShadowrocket("");
                setNotice("账号已加入池子。");
                await load(token);
              })
            }
          >
            加入账号池
          </button>
        </details>
      </section>
      )}
    </div>
  );
}
