"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Confetti } from "./hue-hunt";
import { ShareChallenge, pointsLabel, subscribeToBest, subscribeToChallenge } from "./share-challenge";
import game from "./hue-hunt.module.css";
import styles from "./pixel-perfect.module.css";

const shapes = {
  flower: "M50 18C64 -12 112 14 82 50C112 81 69 112 50 82C30 112 -12 81 18 50C-12 16 34 -12 50 18Z",
  arch: "M5 95V50a45 45 0 0 1 90 0v45H65V50a15 15 0 0 0-30 0v45Z",
  spark: "M50 0Q56 44 100 50Q56 56 50 100Q44 56 0 50Q44 44 50 0",
  ring: "M50 3a47 47 0 1 1 0 94a47 47 0 1 1 0-94M50 31a19 19 0 1 0 0 38a19 19 0 1 0 0-38",
  steps: "M4 96V65H35V35H65V4H96V96Z",
  sun: "M37 0H63V23L82 5L98 23L79 38H100V62H79L98 78L82 95L63 77V100H37V77L18 95L2 78L21 62H0V38H21L2 23L18 5L37 23Z",
  leaf: "M4 96V70Q4 4 70 4H96V30Q96 96 30 96Z",
  cross: "M34 3H66V34H97V66H66V97H34V66H3V34H34Z",
};
type Shape = keyof typeof shapes;
const rounds = [
  { size: 3, shape: "flower", color: "#e8593d", change: "translateX(11px)", clue: "Shifted right" },
  { size: 3, shape: "arch", color: "#6155d3", change: "translateY(-9px)", clue: "Shifted up" },
  { size: 3, shape: "ring", color: "#018875", change: "translateX(-7px)", clue: "Shifted left" },
  { size: 4, shape: "spark", color: "#c53f81", change: "scale(.8)", clue: "Too small" },
  { size: 4, shape: "cross", color: "#2871d0", change: "translateY(6px)", clue: "Shifted down" },
  { size: 4, shape: "sun", color: "#dc7620", change: "scale(1.14)", clue: "Too big" },
  { size: 4, shape: "steps", color: "#9552c4", change: "rotate(-10deg)", clue: "Tilted left" },
  { size: 5, shape: "leaf", color: "#008368", change: "rotate(7deg)", clue: "Tilted right" },
  { size: 5, shape: "arch", color: "#e25732", change: "translateX(-3px)", clue: "Shifted left" },
  { size: 5, shape: "cross", color: "#4b5ed3", change: "translateY(-2px)", clue: "2 px too high" },
] as const;
const colors = rounds.map(round => round.color);
const duration = 10000;
const bestKey = "pixel-perfect.best-score";
const multiplier = (streak: number) => streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
const maxScore = rounds.reduce((sum, _, i) => sum + 100 * multiplier(i + 1) + 50, 0);
type Phase = "ready" | "playing" | "right" | "wrong" | "timeout" | "complete";

// Each square fits in one letter (A–Y). Preserve the exact ten boards on replay.
function parseChallenge(search: string) {
  const params = new URLSearchParams(search);
  const score = params.get("points");
  const layout = params.get("pixels");
  if (!score || !/^\d{1,4}$/.test(score) || +score > maxScore || !layout || layout.length !== rounds.length) return null;
  const targets = Array.from(layout, letter => letter.charCodeAt(0) - 65);
  return rounds.every(({ size }, i) => targets[i] >= 0 && targets[i] < size ** 2) ? { layout, goal: Number(score) } : null;
}

function bestScore() {
  try {
    const score = Number(localStorage.getItem(bestKey));
    return Number.isInteger(score) && score >= 0 && score <= maxScore ? score : 0;
  } catch { return 0; }
}

function Mark({ shape, change }: { shape: Shape; change?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" style={{ transform: change }}>
      <path fill="currentColor" fillRule="evenodd" d={shapes[shape]} />
    </svg>
  );
}

function Eye({ happy }: { happy: boolean }) {
  return (
    <svg className={styles.eye} viewBox="0 0 148 122" aria-hidden="true">
      <path fill="#ffbe35" stroke="#fffdf6" strokeWidth="5" strokeLinejoin="round"
        d="M9 50 32 43 20 18 50 29 55 5 75 25 96 6 99 32 130 23 118 48 143 59 116 70 132 98 99 88 96 116 74 96 51 115 48 90 18 100 30 73 5 66 23 56Z" />
      {happy ? <path d="M38 66Q74 21 110 66" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/> :
        <g><path fill="#fffdf6" d="M27 60Q74 0 121 60Q74 120 27 60" />
          <circle cx="74" cy="60" r="26" fill="currentColor" />
          <circle cx="83" cy="50" r="7" fill="#fffdf6" />
        </g>}
    </svg>
  );
}

function Puzzle({ index, target, phase, picked, choose }: {
  index: number; target: number; phase: Phase; picked: number | null; choose: (cell: number) => void;
}) {
  const { size, color, shape, change } = rounds[index];
  const board = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; timer: number; x: number; y: number; bounds: DOMRect } | null>(null);
  const inspected = useRef(false);
  const [focused, setFocused] = useState(0);
  const live = phase === "playing";

  function release() {
    if (drag.current) window.clearTimeout(drag.current.timer);
    drag.current = null;
    if (lens.current) lens.current.hidden = true;
  }
  useEffect(() => () => release(), [index, live]);
  useEffect(() => { board.current?.querySelector("button")?.focus({ preventScroll: true }); }, []);

  // Move the loupe and its 2x copy together without rendering on every pointer event.
  function inspect() {
    const hold = drag.current;
    const glass = lens.current;
    if (!glass || !hold) return;
    inspected.current = true;
    glass.hidden = false;
    const { width, top, left } = hold.bounds;
    const x = Math.min(width, Math.max(0, hold.x - left));
    const y = Math.min(width, Math.max(0, hold.y - top));
    const radius = width * .2;
    const center = Math.max(radius, Math.min(width - radius, x));
    const above = y - radius * 2 - 26;
    const lensTop = top + above < 6 ? y + 36 : above;
    glass.style.transform = "translate3d(" + (center - radius) + "px," + lensTop + "px,0)";
    glass.style.setProperty("--zoom-x", (radius - x * 2) + "px");
    glass.style.setProperty("--zoom-y", (radius - y * 2) + "px");
  }

  function hold(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !board.current) return;
    if (!live) {
      inspected.current = true;
      return;
    }
    inspected.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY,
      bounds: board.current.getBoundingClientRect(), timer: window.setTimeout(inspect, 230) };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const point = drag.current;
    if (!point || event.pointerId !== point.id) return;
    if (!inspected.current && Math.hypot(event.clientX - point.x, event.clientY - point.y) < 8) return;
    point.x = event.clientX;
    point.y = event.clientY;
    inspect();
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    board.current?.querySelectorAll("button")[cell + offsets[event.key]]?.focus({ preventScroll: true });
  }

  const cells = Array.from({ length: size ** 2 }, (_, i) => i);
  return (
    <div className={styles.puzzle} ref={board} role="group" aria-label="Find the odd shape" aria-describedby="pixel-keys"
      style={{ "--size": size, color } as CSSProperties}>
      <span className="sr-only" id="pixel-keys">Use the arrow keys to move and Enter to choose.</span>
      {cells.map(cell => {
        const found = cell === target && !live;
        const wrong = picked === cell && phase === "wrong";
        const status = wrong ? "Incorrect" : found ? "Odd shape" : "";
        return (
          <button type="button" key={cell} tabIndex={cell === focused ? 0 : -1} aria-disabled={!live}
            aria-label={("Row " + (Math.floor(cell / size) + 1) + ", column " + (cell % size + 1) + " " + status).trim()}
            data-result={wrong ? "wrong" : found ? "found" : undefined}
            onFocus={() => setFocused(cell)} onKeyDown={event => navigate(event, cell)}
            onPointerDown={hold} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
            onLostPointerCapture={release} onContextMenu={event => event.preventDefault()}
            onClick={event => { if (live && (!inspected.current || !event.detail)) choose(cell); }}>
            <Mark key={index} shape={shape} change={cell === target && phase !== "right" ? change : undefined} />
            {(found || wrong) && <i aria-hidden="true">{wrong ? "×" : "✓"}</i>}
          </button>
        );
      })}
      <div hidden ref={lens} className={styles.lens} aria-hidden="true">
        <div>{cells.map(cell => <span key={cell}><Mark shape={shape} change={cell === target ? change : undefined} /></span>)}</div>
      </div>
    </div>
  );
}

export function PixelPerfect({ active }: { active: boolean }) {
  const search = useSyncExternalStore(subscribeToChallenge, () => window.location.search, () => "");
  return <Run key={search} active={active} challenge={parseChallenge(search)} />;
}

function Run({ active, challenge }: { active: boolean; challenge: ReturnType<typeof parseChallenge> }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [boards, setBoards] = useState("");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [awards, setAwards] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [record, setRecord] = useState(false);
  const [sessionBest, setSessionBest] = useState(0);
  const stored = useSyncExternalStore(subscribeToBest, bestScore, () => 0);
  const [seconds, setSeconds] = useState(duration / 1000);
  const remaining = useRef(duration);
  const deadline = useRef(0);
  const track = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const score = awards.reduce((sum, value) => sum + value, 0);
  const hits = awards.filter(Boolean).length;
  const title = hits === rounds.length ? "Eagle eye" : hits >= 8 ? "Pixel pro" : hits >= 5 ? "Detail detective" : "Curious eye";
  const ready = phase === "ready";
  const complete = phase === "complete";
  const live = phase === "playing";
  const target = boards.charCodeAt(index) - 65;
  const round = rounds[index];
  const last = index === rounds.length - 1;

  function play() {
    const bounds = area.current?.getBoundingClientRect();
    if (bounds && (bounds.bottom > innerHeight || bounds.top < 0)) {
      area.current?.scrollIntoView({ block: "center", behavior: "instant" });
    }
    setBoards(challenge?.layout ?? rounds.map(({ size }) => String.fromCharCode(65 + Math.floor(Math.random() * size ** 2))).join(""));
    setIndex(0);
    setPicked(null);
    setAwards([]);
    setStreak(0);
    setRecord(false);
    remaining.current = duration;
    setSeconds(duration / 1000);
    setPhase("playing");
  }

  function choose(cell: number) {
    const left = deadline.current - performance.now();
    if (!live || !active || left <= 0) return;
    const hit = cell === target;
    const points = hit ? 100 * multiplier(streak + 1) + Math.ceil(50 * left / duration) : 0;
    setPicked(cell);
    setAwards([...awards, points]);
    setStreak(hit ? streak + 1 : 0);
    setPhase(hit ? "right" : "wrong");
  }

  // Pause on a mode switch, but count time spent in a background browser tab.
  useEffect(() => {
    if (!active || !live) return;
    deadline.current = performance.now() + remaining.current;
    if (track.current) track.current.style.animationDelay = (remaining.current - duration) + "ms";
    const timer = window.setInterval(() => {
      const left = Math.max(0, deadline.current - performance.now());
      setSeconds(Math.ceil(left / 1000));
      if (left === 0) {
        window.clearInterval(timer);
        setAwards(values => [...values, 0]);
        setStreak(0);
        setPhase("timeout");
      }
    }, 80);
    return () => {
      remaining.current = Math.max(0, deadline.current - performance.now());
      window.clearInterval(timer);
    };
  }, [live, active]);

  useEffect(() => {
    if (!active || live || ready || complete) return;
    const timer = window.setTimeout(() => {
      if (last) {
        if (score > Math.max(sessionBest, bestScore())) {
          setSessionBest(score);
          setRecord(true);
          try { localStorage.setItem(bestKey, String(score)); } catch { /* Session record remains available. */ }
        }
        setPhase("complete");
      } else {
        remaining.current = duration;
        setSeconds(duration / 1000);
        setPicked(null);
        setIndex(index + 1);
        setPhase("playing");
      }
    }, phase === "right" ? 850 : 1300);
    return () => window.clearTimeout(timer);
  }, [active, live, ready, complete, phase, last, score, sessionBest, index]);

  useEffect(() => {
    if (complete) replay.current?.focus({ preventScroll: true });
  }, [complete]);

  let prompt = last ? "Final round · Find the 2 px shift" : round.change.startsWith("rotate") ? "Find the tilted shape"
    : round.change.startsWith("scale") ? "Find the odd size" : "Find the shifted shape";
  let feedback = "10 seconds per round · One tap to choose";
  if (live) feedback = "Hold and slide to zoom. Tap to choose.";
  if (phase === "right") {
    prompt = "That’s it! +" + awards[index] + " pts";
    feedback = round.clue + (multiplier(streak) > 1 ? " · ×" + multiplier(streak) + " streak" : "");
  }
  if (phase === "wrong" || phase === "timeout") {
    prompt = (phase === "timeout" ? "Time’s up! " : "Almost! ") + round.clue + ".";
    feedback = "Row " + (Math.floor(target / round.size) + 1) + ", column " + (target % round.size + 1);
  }
  const shareText = [
    "🎯 Pixel Perfect · " + score + " pts",
    title + " · " + hits + "/" + rounds.length + " spotted",
    "Can you " + (score === maxScore ? "match" : "beat") + " my score on the same shapes?",
  ].join("\n");

  return (
    <section className={game.game + " " + styles.game} aria-labelledby="pixel-title">
      <div className={game.intro}>
        <Eye happy={phase === "right" || (complete && hits > 0)} />
        <div>
          <h3 id="pixel-title">Pixel <em>perfect.</em></h3>
          <p>Spot the one shape that’s out of place, tilted or the wrong size.</p>
          {challenge && <span role="status" className={game.target}>
            🏁 {pointsLabel(challenge.goal, score, complete, maxScore)}
          </span>}
        </div>
        <div className={game.controls}>
          <span className={game.best}>🏆 Best {Math.max(sessionBest, stored)} pts</span>
          <span className={styles.streak}>{ready ? "3 in a row → ×1.5" : complete ? (record ? "New best!" : hits + "/10 spotted") : streak + " in a row · ×" + multiplier(streak)}</span>
        </div>
      </div>
      <div ref={area} className={game.play}>
        {complete ? (
          <div className={styles.summary}>
            <div className={styles.card} role="status">
              <Eye happy={hits === rounds.length} />
              <h4>{title}</h4>
              <strong>{score} pts</strong>
              <div className={styles.trail} aria-hidden="true">
                {awards.map((points, i) => <span key={i} style={{ color: points ? colors[i] : undefined }}>
                  {points ? <Mark shape={rounds[i].shape} /> : "×"}
                </span>)}
              </div>
              <p>{hits}/10 spotted{awards.at(-1) ? " · 2 px shift found!" : ""}</p>
            </div>
            <ShareChallenge title="Pixel Perfect" text={shareText} href={"?points=" + score + "&pixels=" + boards + "#pixel-perfect"} />
            <button className={game.action} type="button" ref={replay} onClick={play}>Play again ↻</button>
          </div>
        ) : (
          <>
            <div className={game.stats}>
              <span>Round {index + 1} / {rounds.length}</span>
              <span className={game.timer} role="timer" data-urgent={seconds <= 3}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="13.5" r="8.5" /><path d="M10 2h4m-2 7v5l3 1.5M19 6l1.5-1.5" />
                </svg>
                {seconds}s
              </span>
              <span className={phase === "right" ? game.award : undefined}><span aria-hidden="true">★</span> {score} pts</span>
            </div>
            <div className={game.track} aria-hidden="true">
              <div key={index} ref={track} data-phase={live ? "playing" : ready ? "ready" : "solved"} data-urgent={seconds <= 3}
                style={{ animationDuration: duration + "ms", transform: "scaleX(" + seconds * 1000 / duration + ")" }} />
            </div>
            {ready ? (
              <button type="button" className={styles.start} onClick={play} aria-label="Play Pixel Perfect">
                {rounds.slice(0, 9).map(({ shape, color }, i) => (
                  <span key={i} style={{ color }}>{i === 4 ? <b>▶ Play</b> : <Mark shape={i === 8 ? "cross" : shape} />}</span>
                ))}
              </button>
            ) : (
              <Puzzle index={index} target={target} phase={phase} picked={picked} choose={choose} />
            )}
            <div className={styles.message} role="status" aria-atomic="true">
              <span className="sr-only">Round {index + 1}. </span>
              <strong>{ready ? "10 rounds · Down to 2 pixels" : prompt}</strong>
              <p>{feedback}</p>
            </div>
          </>
        )}
      </div>
      {complete && hits > 0 && <Confetti colors={colors} />}
    </section>
  );
}
