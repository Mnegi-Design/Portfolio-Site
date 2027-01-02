"use client";

import { useEffect, useState } from "react";
import styles from "./hue-hunt.module.css";

export function subscribeToChallenge(update: () => void) {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
}

export function subscribeToBest(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export function pointsLabel(target: number, score: number, complete: boolean, maxScore: number) {
  if (!complete) return `${target === maxScore ? "Match" : "Beat"} ${target} pts`;
  if (score === target) return `Tied at ${target} pts!`;
  const gap = Math.abs(score - target);
  const margin = `${gap} ${gap === 1 ? "pt" : "pts"}`;
  return score > target ? `Won by ${margin}!` : `${margin} behind`;
}

export function ShareChallenge({ title, text, href, file }: { title: string; text: string; href: string; file?: File }) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "manual">("idle");
  const canShare = typeof navigator.share === "function";
  const copied = status === "copied";
  // Share just this run's target, never the visitor's other query parameters.
  const url = new URL(href, window.location.href).href;
  const message = `${text}\n${url}`;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setStatus("idle"), 2600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function share(useSheet: boolean) {
    if (status === "pending") return;
    setStatus("pending");
    if (useSheet) {
      try {
        const payload = { title, text, url, ...(file ? { files: [file] } : {}) };
        await navigator.share(file && navigator.canShare?.(payload) ? payload : { title, text, url });
        setStatus("idle");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setStatus("idle");
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className={styles.share}>
      <button type="button" className={styles.challenge} onClick={() => share(canShare)}
        aria-disabled={status === "pending"} data-copied={copied}
        title={canShare ? "Share your score" : "Copy your score and challenge link"}>
        <svg key={String(copied)} width="20" height="20" viewBox="0 0 24 24" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
          <path d={copied ? "m4 13 5 5L20 6" : "M21 3 3 10l8 3 3 8 7-18Zm0 0L11 13"} />
        </svg>
        <span aria-live="polite">{copied ? "Challenge copied!" : "Challenge friends"}</span>
      </button>
      {canShare && (
        <button type="button" className={styles.copy} onClick={() => share(false)}
          aria-disabled={status === "pending"} aria-label="Copy score and challenge link" title="Copy score and challenge link">
          <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
            <rect x="8" y="8" width="13" height="13" rx="3" /><path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2" />
          </svg>
        </button>
      )}
      {status === "manual" && (
        <label className={styles.manual} role="status">
          Select and copy your challenge
          <textarea readOnly rows={5} value={message} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
