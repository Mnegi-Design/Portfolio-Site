"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Confetti } from "./hue-hunt";
import { Eye, Mark, PixelIntro } from "./pixel-ui";
import { ShareChallenge, pointsLabel, subscribeToBest } from "./share-challenge";
import game from "./hue-hunt.module.css";
import pixel from "./pixel-perfect.module.css";
import styles from "./snap-to-perfect.module.css";

type Point = { x: number; y: number };
type Result = { points: number; pixels: number; drop: Point };
const rounds = [
  { shape: "flower", color: "#6252cb", size: 17, cols: 3, rows: 3, dx: 26, dy: 22, slope: 0, gaps: [4] },
  { shape: "arch", color: "#008775", size: 18, cols: 4, rows: 1, dx: 23, dy: 0, slope: 13, gaps: [1, 2] },
  { shape: "sun", color: "#ba467d", size: 15, cols: 4, rows: 2, dx: 22, dy: 29, slope: 0, gaps: [1, 2, 5, 6] },
  { shape: "leaf", color: "#306ccd", size: 14, cols: 3, rows: 3, dx: 23, dy: 17, slope: 5, gaps: [1, 3, 5, 7] },
  { shape: "ring", color: "#784bb2", size: 11, cols: 4, rows: 3, dx: 21, dy: 16, slope: 4, gaps: [1, 2, 5, 6, 9, 10] },
] as const;
const dock = { x: 50, y: 85 };
const bestKey = "snap-to-perfect.best-score";
const maxScore = 200 * rounds.length;
const accent = "#ee542c";

// All positions and penalties use percentages of the square, independent of device size.
function pattern(index: number, variant: number) {
  const round = rounds[index];
  const { cols, rows, dx, dy, slope, gaps } = round;
  const direction = variant % 2 ? -1 : 1;
  const gap = gaps[Math.floor(variant / 2) % gaps.length];
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols - (cols - 1) / 2;
    const row = Math.floor(i / cols) - (rows - 1) / 2;
    return {
      x: 50 + (variant % 3 - 1) * 2 + col * dx - row * slope * direction,
      y: 36 + (variant % 4 - 1.5) + row * dy + col * slope * direction,
    };
  });
  return { ...round, cells, gap, target: cells[gap] };
}

function measure(drop: Point, target: Point, width: number): Result {
  const distance = Math.hypot(drop.x - target.x, drop.y - target.y);
  return { drop, pixels: distance * width / 100, points: Math.max(0, 200 - Math.round(10 * distance)) };
}

function parseChallenge(search: string) {
  const params = new URLSearchParams(search);
  const layout = params.get("snap");
  const score = params.get("score");
  if (!layout || layout.length !== rounds.length || !/^[A-L]+$/.test(layout) ||
      !score || !/^\d{1,4}$/.test(score) || Number(score) > maxScore) return null;
  return { layout, goal: Number(score) };
}

function readBest() {
  try {
    const best = Number(localStorage.getItem(bestKey));
    return Number.isInteger(best) && best >= 0 && best <= maxScore ? best : 0;
  } catch { return 0; }
}

const randomVariant = () => String.fromCharCode(65 + Math.floor(Math.random() * 12));
const position = ({ x, y }: Point) => ({ left: x + "%", top: y + "%" });

function Board({ active, pattern: scene, result, submit }: {
  active: boolean; pattern: ReturnType<typeof pattern>; result?: Result; submit: (answer: Result) => void;
}) {
  const { cells, gap, target, color, shape, size } = scene;
  const board = useRef<HTMLDivElement>(null);
  const piece = useRef<HTMLButtonElement>(null);
  const point = useRef(dock);
  const drag = useRef<{ id: number; x: number; y: number; origin: Point; width: number } | null>(null);
  const [adjusted, setAdjusted] = useState(false);

  // Keep pointer movement off the React render path. The grip preserves the grab offset.
  const place = useCallback((next: Point) => {
    const bound = (v: number) => Math.max(size / 2, Math.min(100 - size / 2, v));
    point.current = { x: bound(next.x), y: bound(next.y) };
    if (piece.current) {
      piece.current.style.setProperty("--x", point.current.x + "cqw");
      piece.current.style.setProperty("--y", point.current.y + "cqw");
    }
  }, [size]);

  const cancel = useCallback(() => {
    if (!drag.current) return;
    place(drag.current.origin);
    drag.current = null;
    piece.current?.removeAttribute("data-held");
  }, [place]);
  useEffect(() => () => cancel(), [active, cancel]);

  function grab(event: PointerEvent<HTMLButtonElement>) {
    if (!active || result || !event.isPrimary || event.button !== 0 || drag.current || !board.current) return;
    const width = board.current.getBoundingClientRect().width;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: point.current, width };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.held = event.pointerType;
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return;
    place({
      x: hold.origin.x + (event.clientX - hold.x) * 100 / hold.width,
      y: hold.origin.y + (event.clientY - hold.y) * 100 / hold.width,
    });
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < 4) return cancel();
    move(event);
    if (point.current.y > 69) return cancel();
    drag.current = null;
    event.currentTarget.removeAttribute("data-held");
    submit(measure(point.current, target, hold.width));
  }

  function nudge(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      cancel();
      place(dock);
      setAdjusted(false);
      return;
    }
    if (result || drag.current || !board.current) return;
    const step = event.shiftKey ? 5 : .25;
    const offsets: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
    };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    const { x, y } = offsets[event.key];
    place({ x: point.current.x + x, y: point.current.y + y });
    setAdjusted(true);
  }

  return (
    <div ref={board} className={styles.board} data-reveal={Boolean(result)}
      style={{ "--size": size + "%", "--target-x": target.x + "cqw", "--target-y": target.y + "cqw", color } as CSSProperties}
      onClick={event => {
        if (result || drag.current || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * 100 / bounds.width;
        const y = (event.clientY - bounds.top) * 100 / bounds.width;
        if (y > 69) return;
        place({ x, y });
        submit(measure(point.current, target, bounds.width));
      }}>
      {cells.map((cell, i) => i === gap ? null : (
        <span key={i} className={styles.mark} style={position(cell)}><Mark shape={shape} /></span>
      ))}
      <div className={styles.dock} aria-hidden="true">
        <span>Drag</span>
        <svg viewBox="0 0 42 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 14Q16 -2 39 16m-4-10 5 11-12 1" />
        </svg>
        <small>or tap<br />the gap</small>
      </div>
      {result && (
        <>
          <span className={styles.horizontal} style={{ top: target.y + "%" }} />
          <span className={styles.vertical} style={{ left: target.x + "%" }} />
          <span className={styles.ghost} style={position(result.drop)}><Mark shape={shape} /></span>
        </>
      )}
      <button type="button" className={styles.piece} ref={piece} style={{ color: accent }}
        aria-label="Move the orange shape" aria-describedby="snap-keys" disabled={Boolean(result)}
        onPointerDown={grab} onPointerMove={move} onPointerUp={drop}
        onLostPointerCapture={cancel} onPointerCancel={cancel} onContextMenu={e => e.preventDefault()}
        onKeyDown={nudge} onClick={event => {
          if (event.detail === 0 && adjusted && board.current && !drag.current) {
            submit(measure(point.current, target, board.current.getBoundingClientRect().width));
          }
        }}>
        <Mark shape={shape} />
        <svg className={styles.handle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3" />
        </svg>
      </button>
      <span id="snap-keys" className="sr-only">Use arrow keys to move, Shift for larger steps, Enter to place or Escape to reset.</span>
    </div>
  );
}

export function SnapToPerfect({ active, search }: { active: boolean; search: string }) {
  const challenge = parseChallenge(search);
  // Start with a stable server-rendered board. Deal each subsequent layout on advance.
  const [layout, setLayout] = useState(challenge?.layout ?? "A");
  const [answers, setAnswers] = useState<Result[]>([]);
  const [index, setIndex] = useState(0);
  const [record, setRecord] = useState(false);
  const [sessionBest, setSessionBest] = useState(0);
  const stored = useSyncExternalStore(subscribeToBest, readBest, () => 0);
  const score = answers.reduce((total, answer) => total + answer.points, 0);
  const result = answers[index];
  const last = index === rounds.length - 1;
  const complete = index === rounds.length;
  const next = useRef<HTMLButtonElement>(null);
  const play = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);

  function submit(answer: Result) {
    if (result || !active) return;
    setAnswers([...answers, answer]);
    const total = score + answer.points;
    if (last && total > Math.max(readBest(), sessionBest)) {
      setSessionBest(total);
      setRecord(true);
      try { localStorage.setItem(bestKey, String(total)); } catch { /* Keep the session record. */ }
    }
    focusNext.current = true;
  }

  function advance() {
    focusNext.current = true;
    if (complete) {
      setLayout(challenge?.layout ?? randomVariant());
      setIndex(0);
      setAnswers([]);
      setRecord(false);
    } else {
      if (!challenge && !last) setLayout(layout + randomVariant());
      setIndex(index + 1);
    }
  }

  useEffect(() => {
    if (!active || !focusNext.current) return;
    focusNext.current = false;
    const control = result || complete ? next.current : play.current?.querySelector("button");
    control?.focus({ preventScroll: true });
  }, [active, result, complete, index]);

  const accuracy = (score / maxScore * 100).toFixed(1);
  const text = [
    "🎯 Pixel Perfect · Snap to Perfect",
    score + "/" + maxScore + " pts · " + accuracy + "% accuracy",
    "Can you " + (score === maxScore ? "match" : "beat") + " my score on the same five patterns?",
  ].join("\n");

  return (
    <section className={game.game + " " + pixel.game} aria-labelledby="snap-title">
      <PixelIntro snap happy={complete || Boolean(result && result.points >= 170)}
        target={challenge && (complete ? "Target " + challenge.goal + " pts" : pointsLabel(challenge.goal, score, false, maxScore))}>
        <div className={game.controls}>
          <span className={game.best}>🏆 Best {Math.max(sessionBest, stored)} pts</span>
          <span className={pixel.streak}>{record ? "New best!" : "200 pts per round"}</span>
        </div>
      </PixelIntro>
      <div className={game.play} ref={play}>
        {complete ? (
          <div className={pixel.summary}>
            <div className={pixel.card} role="status">
              <Eye happy={score >= 850} />
              <h4>{challenge ? pointsLabel(challenge.goal, score, true, maxScore) :
                score === maxScore ? "Pixel perfect!" : score >= 900 ? "Sharp eye!" : "Five snaps!"}</h4>
              <strong>{score} / {maxScore} pts</strong>
              <div className={styles.recap}>
                {answers.map((answer, i) => (
                  <span key={i} style={{ color: rounds[i].color }} aria-label={"Round " + (i + 1) + ", " + answer.points + " points"}>
                    <Mark shape={rounds[i].shape} /><b>{answer.points}</b>
                  </span>
                ))}
              </div>
              <p>{accuracy}% accuracy</p>
            </div>
            <ShareChallenge title="Snap to Perfect" text={text} href={"?snap=" + layout + "&score=" + score + "#snap-to-perfect"} />
            <button type="button" ref={next} className={game.action} onClick={advance}>Play again ↻</button>
          </div>
        ) : (
          <>
            <div className={game.stats}>
              <span>Round {index + 1} / {rounds.length}</span>
              <span className={result ? game.award : undefined}><span aria-hidden="true">★</span> {score} pts</span>
            </div>
            <div className={styles.progress} aria-hidden="true">
              {rounds.map((round, i) => <i key={i} style={{ background: i < answers.length ? round.color : undefined }} />)}
            </div>
            <div className={styles.surface}>
              <Board key={index} active={active} pattern={pattern(index, layout.charCodeAt(index) - 65)}
                result={result} submit={submit} />
              {result && (
                <div className={styles.feedback}>
                  <div role="status">
                    <strong>{result.points === 200 ? "Perfect!" : result.pixels.toFixed(1) + " px off"}</strong>
                    <p>+{result.points} pts · {(result.points / 2).toFixed(1)}%</p>
                  </div>
                  <button type="button" ref={next} className={game.action} onClick={advance}>
                    {last ? "See results" : "Next round"} →
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {complete && score > 0 && <Confetti colors={rounds.map(round => round.color)} />}
    </section>
  );
}
