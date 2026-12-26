"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/lib/types";

const STORAGE_KEY = "mendez_live_chat_session_v1";

interface StoredSession {
  threadId: string;
  secretToken: string;
  visitorName?: string;
  visitorContact?: string;
}

function playSoftPing() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  } catch {
    // Ignore audio errors on muted/locked browsers
  }
}

export default function LiveChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);

  const [session, setSession] = useState<StoredSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [visitorContact, setVisitorContact] = useState("");
  const [showProfileRow, setShowProfileRow] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string>("");
  const [vvStyle, setVvStyle] = useState<React.CSSProperties | undefined>(undefined);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Keep mobile chat drawer locked tightly above the on-screen keyboard + prevent background scroll scatter
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const isMobile = window.matchMedia("(max-width: 640px)").matches;
    if (!isMobile) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const updateViewport = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      setVvStyle({
        height: `${vv.height}px`,
        top: `${vv.offsetTop}px`,
        bottom: "auto",
      });
    };

    updateViewport();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateViewport);
    vv?.addEventListener("scroll", updateViewport);

    return () => {
      document.body.style.overflow = prevOverflow;
      setVvStyle(undefined);
      vv?.removeEventListener("resize", updateViewport);
      vv?.removeEventListener("scroll", updateViewport);
    };
  }, [open]);

  const isHiddenRoute = pathname.startsWith("/studio") || pathname.startsWith("/admin");

  const appendUniqueMessage = useCallback((msg: ChatMessage, notifyIfClosed: boolean) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      if (msg.sender === "mendez") {
        playSoftPing();
        if (notifyIfClosed && !openRef.current) {
          setUnread((u) => u + 1);
        }
      }
      return [...prev, msg];
    });
  }, []);

  const syncSession = useCallback(async (existing?: StoredSession | null) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/chat/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: existing?.threadId || "",
          secretToken: existing?.secretToken || "",
          sourcePage: pathname,
          visitorName: existing?.visitorName || "",
          visitorContact: existing?.visitorContact || "",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        threadId?: string;
        secretToken?: string;
        messages?: ChatMessage[];
        thread?: { visitorName?: string; visitorContact?: string; unreadForVisitor?: number };
      };
      if (!res.ok || !json.threadId || !json.secretToken) {
        throw new Error(json.error || "Live chat is temporarily unavailable.");
      }
      const next: StoredSession = {
        threadId: json.threadId,
        secretToken: json.secretToken,
        visitorName: json.thread?.visitorName || existing?.visitorName || "",
        visitorContact: json.thread?.visitorContact || existing?.visitorContact || "",
      };
      setSession(next);
      setVisitorName(next.visitorName || "");
      setVisitorContact(next.visitorContact || "");
      setMessages(json.messages || []);
      if (!openRef.current && json.thread?.unreadForVisitor) {
        setUnread(json.thread.unreadForVisitor);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect to live chat.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [pathname]);

  // Restore existing thread quietly on mount (does NOT create empty DB threads until user opens/sends)
  useEffect(() => {
    if (isHiddenRoute) return;
    let cancelled = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredSession;
      if (!parsed.threadId || !parsed.secretToken) return;
      void (async () => {
        if (cancelled) return;
        await syncSession(parsed);
      })();
    } catch {
      // Ignore corrupt local storage
    }
    return () => {
      cancelled = true;
    };
  }, [isHiddenRoute, syncSession]);

  // Listen for custom open trigger (e.g., "Book your build" button on /services or /contact)
  useEffect(() => {
    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ prefill?: string }>).detail;
      setOpen(true);
      setUnread(0);
      if (detail?.prefill) {
        setDraft((prev) => (prev.trim() ? prev : detail.prefill || ""));
      }
      if (!session) {
        void syncSession(null);
      }
    };
    window.addEventListener("mendez:open-chat", onOpen);
    return () => window.removeEventListener("mendez:open-chat", onOpen);
  }, [session, syncSession]);

  // Subscribe to real-time WebSocket Broadcast channel for instant <1s replies
  useEffect(() => {
    if (isHiddenRoute || !isSupabaseConfigured || !supabase || !session?.threadId || !session?.secretToken) {
      return;
    }
    const topic = `chat:${session.threadId}:${session.secretToken}`;
    const channel = supabase
      .channel(topic)
      .on("broadcast", { event: "message" }, ({ payload }) => {
        const incoming = (payload as { message?: ChatMessage })?.message;
        if (incoming) appendUniqueMessage(incoming, true);
      })
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [isHiddenRoute, session?.threadId, session?.secretToken, appendUniqueMessage]);

  // Lightweight fallback sync while drawer is open (covers strict corporate networks/WS drops)
  useEffect(() => {
    if (!open || !session?.threadId || !session?.secretToken) return;
    const id = setInterval(() => {
      void (async () => {
        try {
          const res = await fetch("/api/chat/init", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              threadId: session.threadId,
              secretToken: session.secretToken,
              sourcePage: pathname,
            }),
          });
          if (!res.ok) return;
          const json = (await res.json()) as { messages?: ChatMessage[] };
          if (Array.isArray(json.messages)) {
            setMessages((prev) => (json.messages && json.messages.length >= prev.length ? json.messages : prev));
          }
        } catch {
          // Non-fatal
        }
      })();
    }, 10000);
    return () => clearInterval(id);
  }, [open, session?.threadId, session?.secretToken, pathname]);

  // Auto-scroll to latest bubble when drawer opens or message arrives
  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [open, messages.length]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setUnread(0);
      if (!session) void syncSession(null);
    }
  };

  const handleFilePick = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError("Max file size is 5 MB.");
      return;
    }
    setError("");
    setPendingFile(file);
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPendingPreview(url);
    } else {
      setPendingPreview("");
    }
  };

  const clearPendingFile = () => {
    if (pendingPreview) URL.revokeObjectURL(pendingPreview);
    setPendingFile(null);
    setPendingPreview("");
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text && !pendingFile) return;

    setSending(true);
    setError("");
    try {
      const activeSession = session || (await syncSession(null));
      if (!activeSession) return;

      const fd = new FormData();
      fd.set("threadId", activeSession.threadId);
      fd.set("secretToken", activeSession.secretToken);
      fd.set("body", text);
      fd.set("visitorName", visitorName.trim());
      fd.set("visitorContact", visitorContact.trim());
      fd.set("sourcePage", pathname);
      if (pendingFile) fd.set("file", pendingFile);

      const res = await fetch("/api/chat/send", { method: "POST", body: fd });
      const json = (await res.json()) as {
        error?: string;
        message?: ChatMessage;
      };
      if (!res.ok || !json.message) {
        throw new Error(json.error || "Could not send message.");
      }

      appendUniqueMessage(json.message, false);
      setDraft("");
      clearPendingFile();

      const updatedSession: StoredSession = {
        ...activeSession,
        visitorName: visitorName.trim(),
        visitorContact: visitorContact.trim(),
      };
      setSession(updatedSession);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSession));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed.");
    } finally {
      setSending(false);
    }
  };

  if (isHiddenRoute) return null;

  return (
    <div
      className={`live-chat-dock${open ? " is-open" : ""}`}
      style={open && vvStyle ? vvStyle : undefined}
    >
      {/* Live Chat Drawer */}
      {open && (
        <section
          role="dialog"
          aria-label="Live chat with Mendez"
          className="live-chat-drawer"
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
              if (items[i].type.startsWith("image/")) {
                const file = items[i].getAsFile();
                if (file) {
                  e.preventDefault();
                  handleFilePick(file);
                  return;
                }
              }
            }
          }}
        >
          {/* Header */}
          <header
            style={{
              background: "var(--obsidian)",
              color: "var(--obsidian-ink)",
              padding: "0.95rem 1.1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.75rem",
              borderBottom: "1px solid var(--obsidian-rule)",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: "#34d399",
                    display: "inline-block",
                  }}
                />
                <span className="inst-label" style={{ color: "var(--obsidian-ink)", fontSize: "0.68rem" }}>
                  MENDEZ · LIVE
                </span>
              </div>
              <p style={{ fontSize: "0.72rem", color: "var(--obsidian-muted)", marginTop: "0.2rem" }}>
                Direct message · Attach screenshots or PDFs
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <button
                type="button"
                onClick={() => setShowProfileRow((s) => !s)}
                className="inst-label"
                style={{
                  background: "transparent",
                  border: "1px solid var(--obsidian-rule)",
                  color: "var(--obsidian-ink)",
                  padding: "0.28rem 0.5rem",
                  fontSize: "0.56rem",
                  cursor: "pointer",
                }}
              >
                {showProfileRow ? "Hide Info" : "Your Info"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close live chat"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--obsidian-ink)",
                  fontSize: "1.2rem",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "0.1rem 0.25rem",
                }}
              >
                ×
              </button>
            </div>
          </header>

          {/* Optional Contact Info Strip */}
          {showProfileRow && (
            <div
              style={{
                padding: "0.65rem 0.85rem",
                background: "var(--bg)",
                borderBottom: "1px solid var(--rule)",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
              }}
            >
              <input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Your name"
                className="studio-input"
                style={{ padding: "0.42rem 0.55rem" }}
              />
              <input
                value={visitorContact}
                onChange={(e) => setVisitorContact(e.target.value)}
                placeholder="X / Email / TG"
                className="studio-input"
                style={{ padding: "0.42rem 0.55rem" }}
              />
            </div>
          )}

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
              background: "var(--bg)",
            }}
          >
            {loading && messages.length === 0 && (
              <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                Connecting live channel...
              </p>
            )}

            {messages.length === 0 && !loading && (
              <div
                style={{
                  alignSelf: "flex-start",
                  maxWidth: "86%",
                  padding: "0.75rem 0.9rem",
                  background: "var(--canvas)",
                  border: "1px solid var(--rule)",
                  fontSize: "0.84rem",
                  lineHeight: 1.5,
                  color: "var(--ink)",
                }}
              >
                Yo — send what you&apos;re trying to build, timeline, or drop a screenshot/brief below. It hits my phone immediately.
              </div>
            )}

            {messages.map((m) => {
              const isVisitor = m.sender === "visitor";
              const isImg = Boolean(m.attachmentUrl && m.attachmentType?.startsWith("image/"));
              return (
                <div
                  key={m.id}
                  style={{
                    alignSelf: isVisitor ? "flex-end" : "flex-start",
                    maxWidth: "84%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isVisitor ? "flex-end" : "flex-start",
                    gap: "0.2rem",
                  }}
                >
                  <div
                    style={{
                      padding: "0.62rem 0.85rem",
                      background: isVisitor ? "var(--obsidian)" : "var(--canvas)",
                      color: isVisitor ? "var(--obsidian-ink)" : "var(--ink)",
                      border: isVisitor ? "1px solid var(--obsidian)" : "1px solid var(--rule)",
                      fontSize: "0.86rem",
                      lineHeight: 1.48,
                      wordBreak: "break-word",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {m.attachmentUrl && isImg && (
                      <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginBottom: m.body ? "0.45rem" : 0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.attachmentUrl}
                          alt={m.attachmentName || "Attachment"}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "180px",
                            objectFit: "cover",
                            border: "1px solid rgba(255,255,255,0.16)",
                          }}
                        />
                      </a>
                    )}
                    {m.attachmentUrl && !isImg && (
                      <a
                        href={m.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inst-label"
                        style={{
                          display: "inline-block",
                          marginBottom: m.body ? "0.4rem" : 0,
                          textDecoration: "underline",
                          fontSize: "0.62rem",
                          color: isVisitor ? "var(--obsidian-ink)" : "var(--ink)",
                        }}
                      >
                        📎 {m.attachmentName || "Open file"} ↗
                      </a>
                    )}
                    {m.body && <span>{m.body}</span>}
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.56rem",
                      color: "var(--muted)",
                    }}
                  >
                    {isVisitor ? "You · " : "Mendez · "}
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    {isVisitor ? " ✓" : ""}
                  </span>
                </div>
              );
            })}
            <div ref={listEndRef} />
          </div>

          {error && (
            <div
              style={{
                padding: "0.45rem 0.85rem",
                background: "#2a1215",
                color: "#fca5a5",
                fontSize: "0.72rem",
                borderTop: "1px solid #4c1d24",
              }}
            >
              {error}
            </div>
          )}

          {pendingFile && (
            <div
              style={{
                padding: "0.45rem 0.85rem",
                borderTop: "1px solid var(--rule)",
                background: "var(--canvas)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                {pendingPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pendingPreview}
                    alt="Preview"
                    style={{ width: "30px", height: "30px", objectFit: "cover", border: "1px solid var(--rule)" }}
                  />
                )}
                <span style={{ fontSize: "0.74rem", color: "var(--ink-soft)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {pendingFile.name}
                </span>
              </div>
              <button
                type="button"
                onClick={clearPendingFile}
                style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: "0.95rem" }}
              >
                ×
              </button>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => void handleSend(e)}
            style={{
              padding: "0.65rem 0.7rem",
              background: "var(--canvas)",
              borderTop: "1px solid var(--rule-strong)",
              display: "flex",
              alignItems: "flex-end",
              gap: "0.45rem",
            }}
          >
            <label
              title="Attach image or PDF (max 5 MB)"
              style={{
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid var(--rule)",
                cursor: "pointer",
                flexShrink: 0,
                color: "var(--ink)",
                fontSize: "0.95rem",
              }}
            >
              +
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFilePick(f);
                  e.target.value = "";
                }}
              />
            </label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Write a message..."
              rows={1}
              className="studio-input"
              style={{
                flex: 1,
                minHeight: "40px",
                maxHeight: "96px",
                padding: "0.52rem 0.65rem",
                resize: "none",
              }}
            />
            <button
              type="submit"
              disabled={sending || (!draft.trim() && !pendingFile)}
              className="btn-primary"
              style={{
                height: "36px",
                padding: "0 0.9rem",
                fontSize: "0.62rem",
                flexShrink: 0,
              }}
            >
              {sending ? "..." : "Send"}
            </button>
          </form>
        </section>
      )}

      {/* Floating Monochrome Message Icon Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="live-chat-launcher"
        aria-label={open ? "Close live chat" : "Open live chat with Mendez"}
        style={{
          position: "relative",
          height: "52px",
          padding: open ? "0 1rem" : "0 1.1rem",
          background: "var(--obsidian)",
          color: "var(--obsidian-ink)",
          border: "1px solid var(--obsidian-rule)",
          boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
          display: "flex",
          alignItems: "center",
          gap: "0.55rem",
          cursor: "pointer",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true">
          {open ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          )}
        </svg>
        <span className="inst-label" style={{ fontSize: "0.62rem", color: "var(--obsidian-ink)" }}>
          {open ? "Close" : "Message"}
        </span>
        {!open && (
          <span
            aria-hidden="true"
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: "#34d399",
              display: "inline-block",
            }}
          />
        )}
        {!open && unread > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-6px",
              right: "-6px",
              minWidth: "19px",
              height: "19px",
              padding: "0 4px",
              background: "#f6f5f2",
              color: "#0b0b0c",
              border: "1px solid #0b0b0c",
              fontFamily: "var(--font-mono)",
              fontSize: "0.62rem",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {unread}
          </span>
        )}
      </button>
    </div>
  );
}
