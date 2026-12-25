"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "hidden" | "post" | "patrol";

function getStageBounds() {
  const canvas = document.getElementById("site-canvas");
  const w = canvas ? canvas.clientWidth : window.innerWidth;
  const h = canvas ? Math.max(canvas.scrollHeight, 640) : 1200;
  return {
    minX: 36,
    maxX: Math.max(120, w - 108),
    minY: 112,
    maxY: Math.max(240, h - 160),
    w,
    h,
  };
}

export default function SentinelAgent() {
  const [mode, setMode] = useState<Mode>("hidden");
  const [pos, setPos] = useState({ x: 80, y: 220 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [walking, setWalking] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);

  const posRef = useRef({ x: 80, y: 220 });
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef<Mode>("hidden");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const showBubble = (text: string, ms = 3200) => {
    setBubble(text);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => setBubble(null), ms);
  };

  useEffect(() => {
    const walkTo = (tx: number, ty: number, onArrive?: () => void) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);

      const b = getStageBounds();
      const targetX = Math.max(b.minX, Math.min(b.maxX, tx));
      const targetY = Math.max(b.minY, Math.min(b.maxY, ty));

      setFacingLeft(targetX < posRef.current.x);
      setWalking(true);

      const speed = 130;
      let last = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const dx = targetX - posRef.current.x;
        const dy = targetY - posRef.current.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 6) {
          posRef.current = { x: targetX, y: targetY };
          setPos({ x: targetX, y: targetY });
          setWalking(false);
          onArrive?.();
          return;
        }

        const next = {
          x: posRef.current.x + (dx / dist) * speed * dt,
          y: posRef.current.y + (dy / dist) * speed * dt,
        };
        posRef.current = next;
        setPos(next);
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    };

    const schedulePatrol = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (modeRef.current !== "patrol") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const b = getStageBounds();
      const zones: [number, number][] = [
        [b.minX + 20, b.minY + 12],
        [b.maxX - 20, b.minY + 12],
        [b.minX + Math.random() * (b.maxX - b.minX), b.minY + Math.random() * (b.maxY - b.minY)],
      ];
      const [tx, ty] = zones[Math.floor(Math.random() * zones.length)];
      walkTo(tx, ty, () => {
        timerRef.current = setTimeout(schedulePatrol, 2400 + Math.random() * 2400);
      });
    };

    const onCommand = (ev: Event) => {
      const detail = (ev as CustomEvent<{ action: string; zone?: string; msg?: string }>).detail;
      if (!detail) return;
      const b = getStageBounds();

      if (detail.action === "summon") {
        setMode("post");
        modeRef.current = "post";
        const y = Math.max(b.minY, Math.min(b.maxY, window.scrollY + 190));
        walkTo(b.w * 0.5, y, () => showBubble("Reporting to your sector."));
      } else if (detail.action === "patrol") {
        setMode("patrol");
        modeRef.current = "patrol";
        showBubble("Free-roam patrol engaged.");
        schedulePatrol();
      } else if (detail.action === "hold") {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (timerRef.current) clearTimeout(timerRef.current);
        setMode("post");
        modeRef.current = "post";
        setWalking(false);
        showBubble("Holding position.");
      } else if (detail.action === "hide") {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (timerRef.current) clearTimeout(timerRef.current);
        setMode("hidden");
        modeRef.current = "hidden";
      } else if (detail.action === "scan") {
        setScanning(true);
        showBubble(detail.msg || "Sector scan complete. Perimeter clear.");
        setTimeout(() => setScanning(false), 1000);
      } else if (detail.action === "goto" && detail.zone) {
        if (modeRef.current === "hidden") {
          setMode("post");
          modeRef.current = "post";
        }
        const map: Record<string, [number, number]> = {
          "upper-left": [b.minX + 16, b.minY + 10],
          "top-left": [b.minX + 16, b.minY + 10],
          "upper-right": [b.maxX - 16, b.minY + 10],
          "top-right": [b.maxX - 16, b.minY + 10],
          top: [b.w * 0.5, b.minY + 10],
          center: [b.w * 0.5, b.h * 0.45],
          bottom: [b.w * 0.5, b.maxY - 12],
          left: [b.minX + 16, posRef.current.y],
          right: [b.maxX - 16, posRef.current.y],
        };
        const target = map[detail.zone];
        if (target) {
          walkTo(target[0], target[1], () => showBubble(`Stationed at ${detail.zone}.`));
        }
      }
    };

    window.addEventListener("mendez:sentinel", onCommand);
    return () => {
      window.removeEventListener("mendez:sentinel", onCommand);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  if (mode === "hidden") return null;

  return (
    <div
      className={`sentinel-actor ${walking ? "walking" : ""} ${facingLeft ? "facing-left" : ""} ${scanning ? "scanning" : ""}`}
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      role="button"
      tabIndex={0}
      aria-label="SEC M Security Operative"
      onClick={() => {
        setScanning(true);
        showBubble("SEC · M active. Use >_ Cmd to issue orders.");
        setTimeout(() => setScanning(false), 950);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showBubble("SEC · M active.");
        }
      }}
    >
      {bubble && (
        <div
          style={{
            marginBottom: "6px",
            maxWidth: "230px",
            padding: "8px 11px",
            background: "var(--obsidian)",
            color: "var(--obsidian-ink)",
            border: "1px solid var(--obsidian-rule)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.72rem",
            lineHeight: 1.35,
            textAlign: "center",
          }}
        >
          {bubble}
        </div>
      )}
      <div className="sen-radar" />
      <div className="sen-wrap" style={{ filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.22))" }}>
        <svg width="58" height="80" viewBox="0 0 60 82" fill="none" aria-hidden="true">
          <ellipse cx="30" cy="79" rx="15" ry="3" fill="rgba(0,0,0,0.2)" />
          <g className="sen-leg-l">
            <rect x="21" y="54" width="8" height="22" rx="1" fill="#0b0b0c" />
            <rect x="21" y="74" width="11" height="4" rx="1" fill="#0b0b0c" />
          </g>
          <g className="sen-leg-r">
            <rect x="31" y="54" width="8" height="22" rx="1" fill="#18181b" />
            <rect x="31" y="74" width="11" height="4" rx="1" fill="#0b0b0c" />
          </g>
          <g className="sen-torso">
            <path d="M16 30 L44 30 L46 58 L14 58 Z" fill="#0b0b0c" stroke="#f6f5f2" strokeWidth="0.9" />
            <path d="M25 30 L30 43 L35 30 Z" fill="#f6f5f2" />
            <path d="M29 31 L31 31 L31.6 40 L30 43 L28.4 40 Z" fill="#0b0b0c" />
            <rect x="12" y="31" width="6" height="21" rx="1" fill="#0b0b0c" stroke="#f6f5f2" strokeWidth="0.7" />
            <rect x="42" y="31" width="6" height="21" rx="1" fill="#0b0b0c" stroke="#f6f5f2" strokeWidth="0.7" />
            <polygon points="36,36 39,34 42,36 42,39 39,41 36,39" fill="none" stroke="#f6f5f2" strokeWidth="0.8" />
            <rect x="21" y="10" width="18" height="19" rx="4" fill="#f6f5f2" stroke="#0b0b0c" strokeWidth="1.3" />
            <rect x="20" y="9" width="20" height="5" rx="1.5" fill="#0b0b0c" />
            <line x1="19" y1="18" x2="21" y2="21" stroke="#0b0b0c" strokeWidth="1.4" />
            <circle cx="19" cy="18" r="1.4" fill="#0b0b0c" />
            <clipPath id="live-visor">
              <rect x="23" y="16" width="16" height="5" rx="1" />
            </clipPath>
            <rect x="23" y="16" width="16" height="5" rx="1" fill="#0b0b0c" />
            <rect
              className="sen-visor-glint"
              x="28"
              y="16"
              width="4"
              height="5"
              fill="rgba(255,255,255,0.78)"
              clipPath="url(#live-visor)"
            />
          </g>
        </svg>
      </div>
      <span
        className="inst-label"
        style={{
          marginTop: "2px",
          padding: "2px 6px",
          background: "var(--obsidian)",
          color: "var(--obsidian-ink)",
          fontSize: "0.62rem",
        }}
      >
        SEC · M
      </span>
    </div>
  );
}
