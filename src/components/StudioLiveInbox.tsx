"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { ChatMessage, ChatThread } from "@/lib/types";

export default function StudioLiveInbox({ flash }: { flash: (msg: string) => void }) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [setupError, setSetupError] = useState("");
  const selectedRef = useRef<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  const getToken = useCallback(async () => {
    if (!supabase) return "";
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || "";
  }, []);

  const loadThreads = useCallback(async () => {
    setLoading(true);
    setSetupError("");
    try {
      const token = await getToken();
      const res = await fetch("/api/chat/admin", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = (await res.json()) as { error?: string; threads?: ChatThread[] };
      if (!res.ok) throw new Error(json.error || "Could not load chat inbox.");
      setThreads(json.threads || []);
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : "Could not load inbox.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const loadMessages = useCallback(
    async (threadId: string) => {
      const token = await getToken();
      const res = await fetch(`/api/chat/admin?threadId=${encodeURIComponent(threadId)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const json = (await res.json()) as { messages?: ChatMessage[] };
      setMessages(json.messages || []);
      setThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, unreadForAdmin: 0 } : t)));
    },
    [getToken]
  );

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const token = await getToken();
        const res = await fetch("/api/chat/admin", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const json = (await res.json()) as { error?: string; threads?: ChatThread[] };
        if (!active) return;
        if (!res.ok) throw new Error(json.error || "Could not load chat inbox.");
        setThreads(json.threads || []);
      } catch (err) {
        if (active) setSetupError(err instanceof Error ? err.message : "Could not load inbox.");
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken]);

  // Real-time inbox updates over Supabase Broadcast
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel("chat:admin-inbox")
      .on("broadcast", { event: "message" }, ({ payload }) => {
        const data = payload as { thread?: ChatThread; message?: ChatMessage };
        if (data.thread) {
          setThreads((prev) => {
            const rest = prev.filter((t) => t.id !== data.thread!.id);
            return [data.thread!, ...rest];
          });
        }
        if (data.message && data.message.threadId === selectedRef.current) {
          setMessages((prev) =>
            prev.some((m) => m.id === data.message!.id) ? prev : [...prev, data.message!]
          );
        }
      })
      .subscribe();
    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const selectedThread = threads.find((t) => t.id === selectedId) || null;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || (!replyText.trim() && !replyFile)) return;
    setSending(true);
    try {
      const token = await getToken();
      const fd = new FormData();
      fd.set("threadId", selectedId);
      fd.set("body", replyText.trim());
      if (replyFile) fd.set("file", replyFile);
      const res = await fetch("/api/chat/reply", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = (await res.json()) as { error?: string; message?: ChatMessage; thread?: ChatThread };
      if (!res.ok || !json.message) throw new Error(json.error || "Reply failed.");
      setMessages((prev) => (prev.some((m) => m.id === json.message!.id) ? prev : [...prev, json.message!]));
      if (json.thread) {
        setThreads((prev) => [json.thread!, ...prev.filter((t) => t.id !== json.thread!.id)]);
      }
      setReplyText("");
      setReplyFile(null);
      flash("Reply delivered live.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "1.75rem" }}>
        <div>
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            Real-Time 2-Way Messages · Syncs w/ Telegram
          </p>
          <h1 className="section-display" style={{ marginTop: "0.5rem" }}>
            Live Inbox.
          </h1>
        </div>
        <button type="button" onClick={() => void loadThreads()} className="btn-outline">
          {loading ? "Refreshing..." : "Refresh ↻"}
        </button>
      </div>

      {setupError && (
        <div
          style={{
            border: "1px solid var(--rule-strong)",
            background: "var(--canvas)",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
            fontSize: "0.86rem",
            color: "var(--ink-soft)",
          }}
        >
          <strong>Setup note:</strong> {setupError}
        </div>
      )}

      <div className="split-dossier" style={{ gap: "1.5rem", alignItems: "stretch" }}>
        {/* Thread List */}
        <div
          style={{
            border: "1px solid var(--rule-strong)",
            background: "var(--canvas)",
            minHeight: "420px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ padding: "0.85rem 1rem", borderBottom: "1px solid var(--rule)" }}>
            <span className="inst-label" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
              Threads ({threads.length})
            </span>
          </div>
          {threads.length === 0 ? (
            <p style={{ padding: "1.25rem", fontSize: "0.86rem", color: "var(--muted)" }}>
              No live chats yet. When a visitor clicks the floating Message icon or &ldquo;Book your build&rdquo;, it appears here instantly.
            </p>
          ) : (
            <div style={{ overflowY: "auto", maxHeight: "480px" }}>
              {threads.map((t) => {
                const active = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(t.id);
                      void loadMessages(t.id);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "0.95rem 1rem",
                      border: "none",
                      borderBottom: "1px solid var(--rule)",
                      background: active ? "var(--obsidian)" : "transparent",
                      color: active ? "var(--obsidian-ink)" : "var(--ink)",
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.5rem",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: "0.88rem" }}>
                        {t.visitorName || "Visitor"} · {t.id.slice(-6).toUpperCase()}
                      </p>
                      <p
                        style={{
                          fontSize: "0.78rem",
                          opacity: 0.72,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          marginTop: "0.2rem",
                        }}
                      >
                        {t.lastMessagePreview || "No messages yet"}
                      </p>
                    </div>
                    {t.unreadForAdmin > 0 && (
                      <span
                        className="inst-label"
                        style={{
                          background: active ? "#f6f5f2" : "#0b0b0c",
                          color: active ? "#0b0b0c" : "#f6f5f2",
                          padding: "0.18rem 0.45rem",
                          fontSize: "0.58rem",
                        }}
                      >
                        {t.unreadForAdmin}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Thread */}
        <div
          style={{
            border: "1px solid var(--rule-strong)",
            background: "var(--canvas)",
            minHeight: "420px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {!selectedThread ? (
            <div style={{ padding: "2rem", color: "var(--muted)", fontSize: "0.9rem" }}>
              Select a thread on the left to read messages, view attached screenshots/PDFs, and reply live.
            </div>
          ) : (
            <>
              <div
                style={{
                  padding: "0.9rem 1.1rem",
                  borderBottom: "1px solid var(--rule)",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <div>
                  <p style={{ fontWeight: 600 }}>
                    {selectedThread.visitorName || "Visitor"}{" "}
                    {selectedThread.visitorContact ? `· ${selectedThread.visitorContact}` : ""}
                  </p>
                  <p className="inst-label" style={{ fontSize: "0.6rem", color: "var(--muted)" }}>
                    Started on {selectedThread.sourcePage} · {selectedThread.status.toUpperCase()}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "0.35rem 0.7rem", fontSize: "0.62rem" }}
                    onClick={async () => {
                      const nextStatus = selectedThread.status === "open" ? "closed" : "open";
                      const token = await getToken();
                      const res = await fetch("/api/chat/admin", {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        },
                        body: JSON.stringify({ threadId: selectedThread.id, status: nextStatus }),
                      });
                      if (res.ok) {
                        setThreads((prev) =>
                          prev.map((t) => (t.id === selectedThread.id ? { ...t, status: nextStatus } : t))
                        );
                        flash(`Thread marked ${nextStatus.toUpperCase()}.`);
                      }
                    }}
                  >
                    {selectedThread.status === "open" ? "Close" : "Reopen"}
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "0.35rem 0.7rem", fontSize: "0.62rem" }}
                    onClick={async () => {
                      const token = await getToken();
                      const res = await fetch(`/api/chat/admin?threadId=${encodeURIComponent(selectedThread.id)}`, {
                        method: "DELETE",
                        headers: token ? { Authorization: `Bearer ${token}` } : {},
                      });
                      if (res.ok) {
                        setThreads((prev) => prev.filter((t) => t.id !== selectedThread.id));
                        setSelectedId(null);
                        setMessages([]);
                        flash("Deleted chat thread.");
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  maxHeight: "360px",
                  padding: "1rem",
                  background: "var(--bg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.65rem",
                }}
              >
                {messages.map((m) => {
                  const isMe = m.sender === "mendez";
                  const isImg = Boolean(m.attachmentUrl && m.attachmentType?.startsWith("image/"));
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: isMe ? "flex-end" : "flex-start",
                        maxWidth: "82%",
                      }}
                    >
                      <div
                        style={{
                          padding: "0.65rem 0.9rem",
                          background: isMe ? "var(--obsidian)" : "var(--canvas)",
                          color: isMe ? "var(--obsidian-ink)" : "var(--ink)",
                          border: "1px solid var(--rule)",
                          fontSize: "0.86rem",
                          lineHeight: 1.5,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {m.attachmentUrl && isImg && (
                          <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginBottom: m.body ? "0.45rem" : 0 }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={m.attachmentUrl} alt={m.attachmentName || "Attachment"} style={{ maxWidth: "100%", maxHeight: "200px", objectFit: "cover" }} />
                          </a>
                        )}
                        {m.attachmentUrl && !isImg && (
                          <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inst-label" style={{ display: "inline-block", textDecoration: "underline", fontSize: "0.62rem", color: isMe ? "var(--obsidian-ink)" : "var(--ink)" }}>
                            📎 {m.attachmentName || "File"} ↗
                          </a>
                        )}
                        {m.body && <div>{m.body}</div>}
                      </div>
                      <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.56rem", color: "var(--muted)", marginTop: "0.2rem", textAlign: isMe ? "right" : "left" }}>
                        {isMe ? "You · " : `${selectedThread.visitorName || "Visitor"} · `}
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={(e) => void handleReply(e)}
                style={{
                  padding: "0.85rem",
                  borderTop: "1px solid var(--rule)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.55rem",
                  alignItems: "center",
                }}
              >
                <label className="btn-outline" style={{ padding: "0.48rem 0.75rem", cursor: "pointer", fontSize: "0.62rem" }}>
                  {replyFile ? "File Ready ✓" : "Attach ↑"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setReplyFile(f);
                      e.target.value = "";
                    }}
                  />
                </label>
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type a live reply..."
                  className="studio-input"
                  style={{ flex: 1, minWidth: "180px" }}
                />
                <button type="submit" className="btn-primary" disabled={sending || (!replyText.trim() && !replyFile)}>
                  {sending ? "Sending..." : "Send Live"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
