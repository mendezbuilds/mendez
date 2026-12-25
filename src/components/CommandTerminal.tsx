"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const PUBLIC_ROUTES: Record<string, string> = {
  home: "/",
  about: "/about",
  principal: "/about",
  ventures: "/ventures",
  holdings: "/ventures",
  hafnir: "/ventures/hafnir",
  work: "/work",
  archive: "/work",
  projects: "/work",
  journal: "/journal",
  trading: "/trading",
  trades: "/trading",
  now: "/now",
  media: "/media",
  contact: "/contact",
  enquiries: "/contact",
  maintenance: "/maintenance",
};

interface LogLine {
  id: number;
  text: string;
  dim?: boolean;
}

export default function CommandTerminal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<LogLine[]>([
    {
      id: 1,
      dim: true,
      text: "SEC · M online. Type help for commands. (Try: open hafnir, summon, or open admin)",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const pushLine = (text: string, dim = false) => {
    setLines((prev) => [...prev, { id: Date.now() + Math.random(), text, dim }]);
  };

  useEffect(() => {
    const onToggle = () => setOpen((v) => !v);
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "`" && !inField) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("mendez:terminal-toggle", onToggle);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mendez:terminal-toggle", onToggle);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  const dispatchSentinel = (detail: { action: string; zone?: string; msg?: string }) => {
    window.dispatchEvent(new CustomEvent("mendez:sentinel", { detail }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    setInput("");
    pushLine(`mendez> ${raw}`, true);

    const cmd = raw.toLowerCase();

    // Strict security Easter egg: admin / studio cannot be opened via public terminal
    if (/(admin|studio|dashboard|sudo|root|cms)/.test(cmd)) {
      pushLine("ACCESS DENIED — SEC · M: Nice try. Restricted clearance.");
      pushLine("The private vault cannot be opened from the public terminal.");
      dispatchSentinel({
        action: "scan",
        msg: "ACCESS DENIED. Admin vault is restricted.",
      });
      return;
    }

    if (cmd === "help") {
      pushLine("open <page> | summon | patrol | hold | hide | scan | goto <upper-left|upper-right|top|center|bottom|left|right> | clear");
      pushLine("Pages: home, about, ventures, hafnir, work, journal, now, media, contact, maintenance");
      return;
    }

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    if (cmd === "summon") {
      dispatchSentinel({ action: "summon" });
      pushLine("SEC · M deployed to your current sector.");
      return;
    }

    if (cmd === "patrol") {
      dispatchSentinel({ action: "patrol" });
      pushLine("SEC · M free-roam patrol engaged.");
      return;
    }

    if (cmd === "hold" || cmd === "post") {
      dispatchSentinel({ action: "hold" });
      pushLine("SEC · M holding current position.");
      return;
    }

    if (cmd === "hide" || cmd === "dismiss") {
      dispatchSentinel({ action: "hide" });
      pushLine("SEC · M returned to standby.");
      return;
    }

    if (cmd === "scan" || cmd === "salute") {
      dispatchSentinel({ action: "scan" });
      pushLine("SEC · M: Sector scan complete. All systems nominal.");
      return;
    }

    if (cmd.startsWith("goto ")) {
      const zone = cmd.replace("goto ", "").trim();
      const validZones = [
        "upper-left",
        "top-left",
        "upper-right",
        "top-right",
        "top",
        "center",
        "bottom",
        "left",
        "right",
      ];
      if (validZones.includes(zone)) {
        dispatchSentinel({ action: "goto", zone });
        pushLine(`SEC · M moving to ${zone}.`);
      } else {
        pushLine("Unknown zone. Try: upper-left, upper-right, top, center, bottom, left, right.");
      }
      return;
    }

    const pageKey = cmd.startsWith("open ") ? cmd.replace("open ", "").trim() : cmd;
    if (PUBLIC_ROUTES[pageKey]) {
      const dest = PUBLIC_ROUTES[pageKey];
      pushLine(`SEC · M: Opening ${dest} ...`);
      router.push(dest);
      return;
    }

    pushLine(`Command not recognized: "${raw}". Type help for options.`);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Mendez Command Terminal"
      style={{
        position: "fixed",
        bottom: "1.25rem",
        right: "1.25rem",
        width: "min(460px, calc(100vw - 2.5rem))",
        background: "var(--obsidian)",
        color: "var(--obsidian-ink)",
        border: "1px solid rgba(244, 243, 239, 0.28)",
        boxShadow: "0 24px 64px rgba(0, 0, 0, 0.48)",
        zIndex: 85,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          padding: "0.7rem 1rem",
          borderBottom: "1px solid var(--obsidian-rule)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        className="inst-label"
      >
        <span>SEC · M // Command</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            background: "none",
            border: 0,
            color: "var(--obsidian-muted)",
            cursor: "pointer",
            fontSize: "0.85rem",
          }}
          aria-label="Close terminal"
        >
          ✕
        </button>
      </div>

      <div
        ref={logRef}
        style={{
          padding: "0.9rem 1rem",
          maxHeight: "230px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "0.45rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.76rem",
          lineHeight: 1.5,
        }}
      >
        {lines.map((line) => (
          <div
            key={line.id}
            style={{ color: line.dim ? "var(--obsidian-muted)" : "var(--obsidian-ink)" }}
          >
            {line.text}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          borderTop: "1px solid var(--obsidian-rule)",
          padding: "0.7rem 1rem",
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
        }}
      >
        <span style={{ color: "var(--obsidian-muted)" }}>mendez&gt;</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="open hafnir | summon | help"
          autoComplete="off"
          style={{
            flex: 1,
            background: "transparent",
            border: 0,
            outline: "none",
            color: "var(--obsidian-ink)",
          }}
        />
        <button
          type="submit"
          style={{
            background: "transparent",
            border: "1px solid rgba(244,243,239,0.28)",
            color: "var(--obsidian-ink)",
            padding: "0.25rem 0.65rem",
            cursor: "pointer",
            fontSize: "0.7rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          Run
        </button>
      </form>
    </div>
  );
}
