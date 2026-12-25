"use client";

import { useEffect, useState } from "react";
import CrestMark from "./CrestMark";

export default function BrandPreloader() {
  const [phase, setPhase] = useState<"visible" | "lifting" | "done">("visible");

  useEffect(() => {
    try {
      if (
        sessionStorage.getItem("mendez_intro_seen") === "1" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        const id = requestAnimationFrame(() => setPhase("done"));
        return () => cancelAnimationFrame(id);
      }
      sessionStorage.setItem("mendez_intro_seen", "1");
    } catch {
      // continue animation gracefully
    }

    const liftTimer = setTimeout(() => setPhase("lifting"), 680);
    const doneTimer = setTimeout(() => setPhase("done"), 1380);
    return () => {
      clearTimeout(liftTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`brand-preloader ${phase === "lifting" ? "is-lifting" : ""}`}
    >
      <div className="brand-preloader-inner">
        <div className="brand-preloader-crest">
          <CrestMark size={48} />
        </div>
        <p className="brand-preloader-word">MENDEZ</p>
        <div className="brand-preloader-bar">
          <span />
        </div>
      </div>
    </div>
  );
}
