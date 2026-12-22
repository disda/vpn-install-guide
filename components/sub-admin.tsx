"use client";

import { useCallback, useEffect, useState } from "react";

type SubLink = {
  key: string;
  label: string;
  mihomoUrl: string;
  shadowrocketUrl: string;
  updatedAt: number;
};

const TOKEN_STORAGE_KEY = "guide-sub-admin-token";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #d4d4d8",
  borderRadius: 10,
  fontSize: 14,
  boxSizing: "border-box",
  background: "#fff",
  color: "#18181b",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  margin: "14px 0 6px",
  color: "#3f3f46",
};

function stableUrl(key: string, client: string): string {
  return `${window.location.origin}/sub/${key}/${client}`;
}

export function SubAdmin() {
  const [token, setToken] = useState("");
  const [links, setLinks] = useState<SubLink[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [drafts, setDrafts] = useState<Record<string, SubLink>>({});
  const [newLabel, setNewLabel] = useState("");
  const [newMihomo, setNewMihomo] = useState("");
  const [newShadowrocket, setNewShadowrocket] = useState("");

  const load = useCallback(async (value: string) => {
    const res = await fetch("/api/sub-admin", {
      headers: { Authorization: `Bearer ${value}` },
    });
    if (!res.ok) {
      setLinks(null);
      setError(res.status === 401 ? "令牌不对" : "加载失败，稍后重试");
      return;
    }
    const data = (await res.json()) as { links: SubLink[] };
    setToken(value);
    setLinks(data.links);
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

  async function save(link: SubLink) {
    setError("");
    setNotice("");
    const res = await fetch("/api/sub-admin", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(link),
    });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      key?: string;
    };
    if (!res.ok) {
      setError(data.error ?? "保存失败");
      return;
    }
    setNotice(`已保存 ${link.label || data.key}，稳定链接不变，用户端下次更新订阅即生效。`);
    await load(token);
  }

  async function remove(link: SubLink) {
    if (!window.confirm(`删除「${link.label || link.key}」？发出去的稳定链接会立即失效。`))
      return;
    const res = await fetch(
      `/api/sub-admin?key=${encodeURIComponent(link.key)}`,
      { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok) {
      setError("删除失败");
      return;
    }
    setNotice("已删除。");
    await load(token);
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("链接已复制。");
    } catch {
      setNotice("复制失败，请长按链接手动复制。");
    }
  }

  if (!links) {
    return (
      <section style={{ maxWidth: 480, margin: "0 auto", padding: "48px 20px" }}>
        <h1 style={{ fontSize: 24 }}>订阅后台</h1>
        <p style={{ color: "#52525b", fontSize: 14 }}>
          输入管理令牌后，可配置稳定链接对应的上游订阅地址。
        </p>
        <label style={labelStyle} htmlFor="sub-admin-token">
          管理令牌
        </label>
        <input
          id="sub-admin-token"
          style={inputStyle}
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && void load(token)}
          autoComplete="current-password"
        />
        {error && <p style={{ color: "#dc2626", fontSize: 14 }}>{error}</p>}
        <button
          type="button"
          className="primary-button"
          style={{ marginTop: 16 }}
          onClick={() => void load(token)}
        >
          进入后台
        </button>
      </section>
    );
  }

  return (
    <section style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 64px" }}>
      <h1 style={{ fontSize: 24 }}>订阅后台</h1>
      <p style={{ color: "#52525b", fontSize: 14, lineHeight: 1.7 }}>
        把稳定链接发给用户即可。上游订阅地址变更时，在这里改完保存，
        用户端下次更新订阅自动拿到新内容，不用重新发链接。
      </p>
      {error && <p style={{ color: "#dc2626", fontSize: 14 }}>{error}</p>}
      {notice && <p style={{ color: "#16a34a", fontSize: 14 }}>{notice}</p>}

      {links.map((link) => {
        const draft = drafts[link.key] ?? link;
        return (
          <article
            key={link.key}
            style={{
              border: "1px solid #e4e4e7",
              borderRadius: 16,
              padding: "18px 18px 22px",
              marginTop: 20,
              background: "#fafafa",
            }}
          >
            <strong style={{ fontSize: 16 }}>{link.label || link.key}</strong>
            <div style={{ fontSize: 13, color: "#52525b", marginTop: 10, lineHeight: 2 }}>
              <div>
                Mihomo 稳定链接：
                <button type="button" onClick={() => void copy(stableUrl(link.key, "mihomo"))}>
                  复制
                </button>{" "}
                <code style={{ wordBreak: "break-all" }}>{stableUrl(link.key, "mihomo")}</code>
              </div>
              <div>
                小火箭稳定链接：
                <button
                  type="button"
                  onClick={() => void copy(stableUrl(link.key, "shadowrocket"))}
                >
                  复制
                </button>{" "}
                <code style={{ wordBreak: "break-all" }}>
                  {stableUrl(link.key, "shadowrocket")}
                </code>
              </div>
            </div>
            <label style={labelStyle}>备注名</label>
            <input
              style={inputStyle}
              value={draft.label}
              onChange={(event) =>
                setDrafts({ ...drafts, [link.key]: { ...draft, label: event.target.value } })
              }
            />
            <label style={labelStyle}>上游 Mihomo 地址</label>
            <input
              style={inputStyle}
              value={draft.mihomoUrl}
              onChange={(event) =>
                setDrafts({
                  ...drafts,
                  [link.key]: { ...draft, mihomoUrl: event.target.value },
                })
              }
              placeholder="https://…/mihomo"
            />
            <label style={labelStyle}>上游小火箭地址</label>
            <input
              style={inputStyle}
              value={draft.shadowrocketUrl}
              onChange={(event) =>
                setDrafts({
                  ...drafts,
                  [link.key]: { ...draft, shadowrocketUrl: event.target.value },
                })
              }
              placeholder="https://…/shadowrocket"
            />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="primary-button"
                onClick={() => void save(draft)}
              >
                保存
              </button>
              <button
                type="button"
                style={{ color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}
                onClick={() => void remove(link)}
              >
                删除
              </button>
            </div>
          </article>
        );
      })}

      <article
        style={{
          border: "1px dashed #a1a1aa",
          borderRadius: 16,
          padding: "18px 18px 22px",
          marginTop: 28,
        }}
      >
        <strong style={{ fontSize: 16 }}>新增一条</strong>
        <p style={{ fontSize: 13, color: "#52525b" }}>
          备注名建议写邮箱，方便认人。稳定链接会自动生成带随机后缀的别名。
        </p>
        <label style={labelStyle}>备注名</label>
        <input
          style={inputStyle}
          value={newLabel}
          onChange={(event) => setNewLabel(event.target.value)}
          placeholder="someone@example.com"
        />
        <label style={labelStyle}>上游 Mihomo 地址</label>
        <input
          style={inputStyle}
          value={newMihomo}
          onChange={(event) => setNewMihomo(event.target.value)}
          placeholder="https://…/mihomo"
        />
        <label style={labelStyle}>上游小火箭地址</label>
        <input
          style={inputStyle}
          value={newShadowrocket}
          onChange={(event) => setNewShadowrocket(event.target.value)}
          placeholder="https://…/shadowrocket"
        />
        <button
          type="button"
          className="primary-button"
          style={{ marginTop: 16 }}
          onClick={() => {
            void save({
              key: "",
              label: newLabel,
              mihomoUrl: newMihomo,
              shadowrocketUrl: newShadowrocket,
              updatedAt: 0,
            }).then(() => {
              setNewLabel("");
              setNewMihomo("");
              setNewShadowrocket("");
            });
          }}
        >
          新增并生成稳定链接
        </button>
      </article>
    </section>
  );
}
