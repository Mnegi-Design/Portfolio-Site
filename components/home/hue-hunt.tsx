"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./hue-hunt.module.css";

// Keep the rounded lightness clues distinct even on the last board.
const rounds = [
  { size: 3, colors: ["#EA6146", "#EF856E"], swatch: "🟧" },
  { size: 3, colors: ["#299883", "#32B39A"], swatch: "🟩" },
  { size: 4, colors: ["#E5A127", "#E9AF40"], swatch: "🟨" },
  { size: 4, colors: ["#5980D2", "#6B8DD7"], swatch: "🟦" },
  { size: 5, colors: ["#CF557D", "#D36186"], swatch: "🟥" },
  { size: 5, colors: ["#805CB3", "#8663B7"], swatch: "🟪" },
];

const roundSeconds = 10;
const roundMs = roundSeconds * 1000;
const basePoints = 100;
const maxSpeedBonus = 50;
const maxScore = rounds.length * (basePoints + maxSpeedBonus);
const bestScoreKey = "hue-hunt.best-score";
const previewColors = [
  rounds[0].colors[0], rounds[2].colors[1], rounds[1].colors[1],
  rounds[4].colors[1], "var(--forest)", rounds[1].colors[0],
  rounds[5].colors[0], rounds[3].colors[0], rounds[3].colors[1],
];
type Phase = "ready" | "playing" | "solved" | "timeout" | "complete";

function readBest() {
  try {
    const value = Number(localStorage.getItem(bestScoreKey));
    return Number.isInteger(value) && value >= 0 && value <= maxScore ? value : 0;
  } catch {
    return 0;
  }
}

function subscribeToBest(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

function readChallenge() {
  const value = new URLSearchParams(window.location.search).get("beat");
  if (!value || !/^\d+$/.test(value) || Number(value) > maxScore) return null;
  return Number(value);
}

function subscribeToChallenge(update: () => void) {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
}

function challengeLabel(target: number, score: number, complete: boolean) {
  if (!complete) return `${target === maxScore ? "Match" : "Beat"} ${target} pts`;
  if (score === target) return `Tied at ${target} pts!`;
  const gap = Math.abs(score - target);
  const margin = `${gap} ${gap === 1 ? "pt" : "pts"}`;
  return score > target ? `Won by ${margin}!` : `${margin} behind`;
}

function lightness(hex: string) {
  const channels = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
  return Math.round((Math.min(...channels) + Math.max(...channels)) / 510 * 100);
}

function SwatchFan({ mood }: { mood: "happy" | "curious" | "resting" }) {
  return (
    <div className={styles.fan} data-mood={mood} aria-hidden="true">
      {rounds.map(({ colors }, index) => (
        <span key={colors[0]} className={styles.chip}
          style={{ backgroundColor: colors[0], "--angle": `${index * 25 - 62}deg` } as CSSProperties}>
          {index === rounds.length - 1 && <span className={styles.face} />}
        </span>
      ))}
    </div>
  );
}

function Confetti({ colors }: { colors: string[] }) {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: 48 }, (_, index) => {
        const fromRight = index % 2 === 1;
        const distance = 6 + (index * 23) % 53;
        return (
          <i key={index} style={{
            backgroundColor: colors[index % colors.length],
            left: fromRight ? "100%" : "0%",
            "--travel": `${fromRight ? -distance : distance}cqw`,
            "--peak": `-${30 + (index * 13) % 42}cqh`,
            "--spin": `${(fromRight ? -1 : 1) * (360 + index * 9)}deg`,
            animationDelay: `${(index * 47) % 310}ms`,
          } as CSSProperties} />
        );
      })}
    </div>
  );
}

function Palette({ colors }: { colors: string[] }) {
  const [message, setMessage] = useState("");

  async function copy(color: string) {
    try {
      await navigator.clipboard.writeText(color);
      setMessage(`Copied ${color}`);
    } catch {
      setMessage(`Select and copy ${color} manually.`);
    }
  }

  return (
    <div className={styles.palette}>
      {colors.map((color, index) => (
        <button key={color} type="button" aria-label={`Copy ${color}`} onClick={() => copy(color)}
          style={{ animationDelay: `${index * 55}ms` }}>
          <span style={{ backgroundColor: color }} />
          <code>{color}</code>
        </button>
      ))}
      <p role="status">{message}</p>
    </div>
  );
}

function ShareChallenge({ score, hits }: { score: number; hits: { round: number }[] }) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "manual">("idle");
  const canShare = typeof navigator.share === "function";
  const copied = status === "copied";
  const swatches = rounds.map(({ swatch }, index) => hits.some(hit => hit.round === index) ? swatch : "⬜");
  const text = [
    `🎨 Hue Hunt · ${score}/${maxScore} pts`,
    `${swatches.join("")} ${hits.length}/${rounds.length} shades`,
    `Can you ${score === maxScore ? "match" : "beat"} my score?`,
  ].join("\n");
  // Share just this run's target, never the visitor's other query parameters.
  const url = new URL(`?beat=${score}#hue-hunt`, window.location.href).href;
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
        await navigator.share({ title: "Hue Hunt", text, url });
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

export function HueHunt() {
  const [palette, setPalette] = useState<string[]>([]);
  const [target, setTarget] = useState(0);
  const [variant, setVariant] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [hits, setHits] = useState<{ round: number; points: number; bonus: number }[]>([]);
  const speedTotal = hits.reduce((sum, hit) => sum + hit.bonus, 0);
  const score = hits.reduce((sum, hit) => sum + hit.points, speedTotal);
  const storedBest = useSyncExternalStore(subscribeToBest, readBest, () => 0);
  const challenge = useSyncExternalStore(subscribeToChallenge, readChallenge, () => null);
  const [sessionBest, setSessionBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const best = Math.max(sessionBest, storedBest);
  const [phase, setPhase] = useState<Phase>("ready");
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(roundSeconds);
  const [showValues, setShowValues] = useState(false);
  const [focusedTile, setFocusedTile] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const complete = phase === "complete";
  const solved = phase === "solved";
  const timedOut = phase === "timeout";
  const round = rounds[palette.length];
  const points = Math.max(20, basePoints - misses.length * 20);

  function startRound(index: number) {
    const size = rounds[index].size;
    setTarget(Math.floor(Math.random() * size * size));
    setVariant(Math.random() < .5 ? 0 : 1);
    setMisses([]);
    setSeconds(roundSeconds);
    setDeadline(performance.now() + roundMs);
    setPhase("playing");
  }

  useEffect(() => {
    if (phase !== "playing") return;
    // Use a deadline so a delayed timer or background tab can't extend a round.
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) setPhase("timeout");
    }, 100);
    return () => window.clearInterval(timer);
  }, [deadline, phase]);

  useEffect(() => {
    if (!solved && !timedOut) return;
    const timer = window.setTimeout(() => {
      const next = palette.length + 1;
      setPalette([...palette, round.colors[variant]]);
      if (next === rounds.length) {
        moveFocus.current = Boolean(board.current?.contains(document.activeElement));
        const previous = Math.max(sessionBest, readBest());
        if (score > previous) {
          setNewBest(true);
          setSessionBest(score);
          try {
            localStorage.setItem(bestScoreKey, String(score));
          } catch {
            // Keep the session record when browser storage is unavailable.
          }
        }
        setPhase("complete");
      } else {
        startRound(next);
      }
    }, timedOut ? 1600 : 800);
    return () => window.clearTimeout(timer);
  }, [solved, timedOut, palette, round, variant, score, sessionBest]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const control = complete ? replay.current : board.current?.querySelector("button");
    control?.focus({ preventScroll: true });
  }, [phase, complete]);

  function play() {
    moveFocus.current = true;
    setPalette([]);
    setHits([]);
    setNewBest(false);
    setFocusedTile(0);
    startRound(0);
  }

  function pick(index: number, pickedAt: number) {
    if (phase !== "playing" || pickedAt >= deadline || misses.includes(index)) return;
    if (index === target) {
      // Use the click time so even picks in the same countdown second can differ.
      const remainingMs = Math.min(roundMs, deadline - pickedAt);
      const bonus = Math.ceil(remainingMs * maxSpeedBonus / roundMs);
      setHits([...hits, { round: palette.length, points, bonus }]);
      setPhase("solved");
    } else {
      setMisses([...misses, index]);
    }
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -round.size, ArrowDown: round.size,
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const buttons = board.current?.querySelectorAll("button");
    buttons?.[index + offset]?.focus();
  }

  let feedback = `${basePoints} pts + up to ${maxSpeedBonus} for speed.`;
  if (phase === "ready") feedback = `${roundSeconds}s per round · Up to +${maxSpeedBonus} for speed`;
  if (misses.length) feedback = `Try again! ${points} pts + speed bonus.`;
  if (solved) feedback = `+${points} pts · +${hits.at(-1)?.bonus} for speed!`;
  if (timedOut) feedback = "Time’s up! The ring marks the odd tile.";
  if (complete) {
    const result = score === maxScore ? "Perfect score!" : `${score} / ${maxScore} pts`;
    feedback = `${result} · ${speedTotal} for speed`;
  }

  return (
    <section className={styles.game} id="hue-hunt" aria-labelledby="hunt-title">
      <div className={styles.intro}>
        <SwatchFan mood={solved || complete ? "happy" : misses.length || timedOut ? "curious" : "resting"} />
        <div>
          <h3 id="hunt-title">{complete ? <>Your <em>palette.</em></> : <>Hue <em>hunt.</em></>}</h3>
          <p>{complete ? "Tap a shade to copy its hex code." : "Find the one tile that’s a different shade."}</p>
          {challenge !== null && (
            <span className={styles.target} role="status">
              <span aria-hidden="true">🏁</span> {challengeLabel(challenge, score, complete)}
            </span>
          )}
        </div>
        <div className={styles.controls}>
          {complete ? (
            <button className={styles.action} type="button" ref={replay} onClick={play}>Play again ↻</button>
          ) : (
            <button className={styles.action} type="button" aria-pressed={showValues} onClick={() => setShowValues(!showValues)}>
              {showValues ? "Hide lightness" : "Show lightness"}
            </button>
          )}
          <span className={styles.best}>
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
              <path d="M6 3h12v5c0 4-2 7-6 7s-6-3-6-7V3ZM6 5H2c0 5 2 7 5 7m11-7h4c0 5-2 7-5 7m-5 3v5m-4 1h8" />
            </svg>
            Best {best}
          </span>
        </div>
      </div>
      <div className={styles.play}>
        <div className={styles.stats}>
          <span>{complete ? newBest ? "New personal best!" : "Palette unlocked!" : `Round ${palette.length + 1} / ${rounds.length}`}</span>
          {!complete && <span className={styles.timer} role="timer" data-urgent={seconds <= 3}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="13.5" r="8.5" /><path d="M10 2h4m-2 7v5l3 1.5M19 6l1.5-1.5" />
            </svg>
            {seconds}s
          </span>}
          <span className={solved ? styles.award : undefined}><span aria-hidden="true">★</span> {score} pts</span>
        </div>
        <div className={styles.track} aria-hidden="true">
          <div key={palette.length} data-phase={phase} data-urgent={seconds <= 3}
            style={{ animationDuration: `${roundSeconds}s`, transform: `scaleX(${seconds / roundSeconds})` }} />
        </div>
        {phase === "ready" ? (
          <button type="button" className={styles.start} onClick={play} aria-label="Play Hue Hunt" aria-describedby="hunt-feedback">
            {previewColors.map((color, index) => (
              <span key={color} style={{ backgroundColor: color }}>{index === 4 && "▶ Play"}</span>
            ))}
          </button>
        ) : complete ? (
          <div className={styles.results}>
            <Palette colors={palette} />
            <ShareChallenge score={score} hits={hits} />
          </div>
        ) : (
          <div className={styles.board} ref={board} role="group" aria-label="Color tiles" aria-describedby="hunt-keys"
            style={{ gridTemplateColumns: `repeat(${round.size}, 1fr)` }}>
            {Array.from({ length: round.size ** 2 }, (_, index) => {
              const color = round.colors[index === target ? variant : 1 - variant];
              const wrong = misses.includes(index);
              const right = solved && index === target;
              const revealed = timedOut && index === target;
              const value = showValues ? `${lightness(color)}%` : "";
              const label = wrong ? "Same shade" : right ? "Correct" : revealed ? "Odd tile" : value;
              return (
                <button type="button" key={index} className={styles.tile} style={{ backgroundColor: color }}
                  aria-label={`Tile ${index + 1} ${label}`.trim()} aria-disabled={wrong || solved || timedOut}
                  data-revealed={revealed}
                  tabIndex={focusedTile === index ? 0 : -1} data-correct={right} data-miss={wrong}
                  onFocus={() => setFocusedTile(index)} onKeyDown={event => navigate(event, index)}
                  onClick={event => pick(index, event.timeStamp)}>
                  {(wrong || right || showValues) && <span>{wrong ? "×" : right ? "✓" : value}</span>}
                  {right && <i className={styles.burst} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
        <p id="hunt-keys" className="sr-only">Use arrow keys to move and Enter to choose. Show lightness to compare percentages.</p>
        <p id="hunt-feedback" className={styles.feedback} role="status" aria-atomic="true">
          {!complete && <span className="sr-only">Round {palette.length + 1}. </span>}{feedback}
        </p>
      </div>
      {complete && <Confetti colors={palette} />}
    </section>
  );
}
