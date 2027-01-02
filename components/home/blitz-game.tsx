"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { BLITZ_MS, blitzChallenge, blitzTurn, scoreBlitz, startBlitz, type BlitzRun } from "./blitz-rules";
import { Confetti } from "./hue-hunt";
import { recordResult } from "./designer-profile";
import { Eye, PixelIntro } from "./pixel-ui";
import { usePageVisible, type BoardProps } from "./precision-game";
import { ShareChallenge, pointsLabel, subscribeToBest } from "./share-challenge";
import game from "./hue-hunt.module.css";
import pixel from "./pixel-perfect.module.css";
import shared from "./precision-game.module.css";
import rotation from "./perfect-rotation.module.css";
import styles from "./blitz-game.module.css";

const bestKey = "blitz.best-score";

function readBest() {
  try {
    const best = Number(localStorage.getItem(bestKey));
    return Number.isSafeInteger(best) && best > 0 ? best : 0;
  } catch { return 0; }
}

function BlitzIntro({ start }: { start: () => void }) {
  return (
    <div className={shared.canvas}>
      <div className={rotation.ready}>
        <svg className={styles.bolt} viewBox="0 0 120 100" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
            <circle cx="62" cy="52" r="38" fill="#ffde83" stroke="#fff" />
            <circle cx="62" cy="52" r="32" />
            <path d="M62 19V9M55 7H69M87 30l7-7m-3-3 6 6M12 37h12M4 51h16M12 65h12" />
          </g>
          <path d="M72 13 39 57h20l-9 35 35-47H65Z" stroke="#203d32" strokeLinejoin="round" strokeWidth="3" fill="#ff6332" />
        </svg>
        <strong>Blitz</strong>
        <span>30 seconds · Unlimited rounds</span>
      </div>
      <div className={rotation.prompt}>
        <button type="button" className={game.action} onClick={start}>Start Blitz →</button>
      </div>
    </div>
  );
}

function BlitzResults({ run, goal, replay }: { run: BlitzRun; goal?: number; replay: () => void }) {
  const text = [
    "⚡ Pixel Perfect · Blitz",
    run.score + " pts · " + run.perfect + " perfect · Best streak " + run.longest,
    "Can you beat my score on the same angles? Start with 30 seconds and earn an extra second per perfect match.",
  ].join("\n");
  return (
    <div className={pixel.summary}>
      <div className={pixel.card + " " + shared.resultCard} role="status">
        <Eye happy={run.perfect > 0} />
        <h4>{goal === undefined ? "Time’s up!" : pointsLabel(goal, run.score, true, Infinity)}</h4>
        <strong>{run.score} pts</strong>
        <dl className={styles.totals}>
          <div><dt>Rounds</dt><dd>{run.turns}</dd></div>
          <div><dt>Perfect</dt><dd>{run.perfect}</dd></div>
          <div><dt>Best streak</dt><dd>{run.longest}</dd></div>
        </dl>
        <p>{run.perfect ? "+" + run.perfect + "s earned" : "Get within 2° for extra time"}</p>
      </div>
      <ShareChallenge title="Blitz" text={text} href={"?blitz=" + run.seed + "&score=" + run.score + "#perfect-rotation"} />
      <button type="button" data-primary className={game.action} onClick={replay}>Play again ↻</button>
    </div>
  );
}

export function BlitzGame<Result extends { error: number }>({ active, search, rounds, difficulty, Board, daily }: {
  active: boolean;
  search: string;
  rounds: readonly { color: string }[];
  difficulty?: ReactNode;
  daily?: { seed: string; freeze?: () => void; onFinish: (points: number) => void };
  Board: ComponentType<BoardProps<Result>>;
}) {
  const challenge = blitzChallenge(search);
  const stored = useSyncExternalStore(subscribeToBest, readBest, () => 0);
  const visible = usePageVisible();
  const [run, setRun] = useState<BlitzRun | null>(() => daily ? startBlitz(daily.seed) : null);
  const [finished, setFinished] = useState(false);
  const [priorBest, setPriorBest] = useState(0);
  const [seconds, setSeconds] = useState(BLITZ_MS / 1000);
  const area = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const remaining = useRef(BLITZ_MS);
  const deadline = useRef(0);
  const frozenUntil = useRef(0);
  const frozenRemaining = useRef(0);
  const [frozen, setFrozen] = useState(0);

  function freeze() {
    const now = performance.now();
    if (!playing || !daily?.freeze || now >= deadline.current || frozenUntil.current > now) return;
    frozenUntil.current = now + 5000;
    deadline.current += 5000;
    setFrozen(5);
    daily.freeze();
  }

  const playing = active && visible && !!run && !finished;
  const best = Math.max(priorBest, stored, finished && run ? run.score : 0);

  function start() {
    const seed = challenge?.seed ?? Math.floor(Math.random() * 36 ** 6).toString(36).padStart(6, "0");
    remaining.current = BLITZ_MS;
    setPriorBest(best);
    setSeconds(BLITZ_MS / 1000);
    setFinished(false);
    setRun(startBlitz(seed));
  }

  // A single deadline spans all turns. Redrawing a shape never resets the clock.
  useLayoutEffect(() => {
    if (!playing) return;
    const start = performance.now();
    deadline.current = start + remaining.current;
    frozenUntil.current = start + frozenRemaining.current;
    let lastFreeze = -1;
    let frame: number;
    let lastSecond = -1;
    function tick() {
      const now = performance.now();
      const pause = Math.ceil(Math.max(0, frozenUntil.current - now) / 1000);
      if (pause !== lastFreeze) {
        lastFreeze = pause;
        setFrozen(pause);
      }
      const left = Math.max(0, deadline.current - Math.max(now, frozenUntil.current));
      const nextSecond = Math.ceil(left / 1000);
      if (nextSecond !== lastSecond) {
        lastSecond = nextSecond;
        setSeconds(nextSecond);
      }
      if (track.current) track.current.style.transform = "scaleX(" + Math.min(1, left / BLITZ_MS) + ")";
      if (left > 0) frame = requestAnimationFrame(tick);
      else setFinished(true);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      const now = performance.now();
      frozenRemaining.current = Math.max(0, frozenUntil.current - now);
      remaining.current = Math.max(0, deadline.current - now);
    };
  }, [playing]);

  useEffect(() => {
    if (!finished || !run) return;
    if (daily) {
      daily.onFinish(run.score);
      return;
    }
    recordResult("blitz", run.score);
    if (run.score <= readBest()) return;
    try { localStorage.setItem(bestKey, String(run.score)); } catch { /* Keep the session best. */ }
  }, [daily, finished, run]);

  useLayoutEffect(() => {
    if (!active || !run) return;
    const board = area.current;
    board?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
    // Starting a run adds the timer and feedback row. Keep both visible on short screens.
    if (board && run.turns === 0 && !finished && board.offsetHeight < window.innerHeight) {
      board.scrollIntoView({ block: "nearest" });
    }
  }, [active, run, finished]);

  function submit(answer: Result) {
    if (!playing || !run) return;
    // A tap can arrive after the deadline but before the next animation frame.
    if (performance.now() >= deadline.current) {
      setFinished(true);
      return;
    }
    const next = scoreBlitz(run, answer.error, !!daily);
    if (daily && next.score === 200) setFinished(true);
    if (next.streak) deadline.current += 1000;
    setRun(next);
  }

  const arena = run && (
    <div className={styles.live} data-urgent={seconds <= 5} data-hot={run.streak >= 2}>
      <div className={game.stats}>
        <span className={game.timer} role="timer" data-urgent={seconds <= 5}>{seconds}s</span>
        <span key={run.streak} className={styles.combo}>{run.streak ? "🔥 " + run.streak + (daily ? " in a row" : " · " + run.multiplier + "×") : "Round " + (run.turns + 1)}</span>
        <span><span aria-hidden="true">★</span> {run.score}{daily ? " / 200" : " pts"}</span>
      </div>
      <div className={game.track} aria-hidden="true"><div ref={track} data-urgent={seconds <= 5} /></div>
      <Board key={run.turns} {...blitzTurn(run, rounds.length)} mode="blitz" magnetic={false}
        active={playing} streak={run.streak} submit={submit} />
      <div className={styles.feedback} role="status">
        <span key={run.turns}>{run.turns === 0 ? "Lock in to get the next angle" :
          run.streak ? "Perfect! +" + run.award + " pts · +1s" : run.error + "° off · +" + run.award + " pts"}</span>
      </div>
      {daily && (daily.freeze || frozen > 0) && (
        <button type="button" disabled={frozen > 0} onClick={freeze} className={game.action + " " + styles.freeze}>
          {frozen ? "❄ Frozen · " + frozen + "s" : "❄ Time Freeze · 5s"}
        </button>
      )}
    </div>
  );

  if (daily) return <div ref={area}>{arena}</div>;

  const record = finished && run && run.score > priorBest;
  return (
    <section className={game.game + " " + pixel.game} aria-labelledby="blitz-title">
      <PixelIntro mode="perfect-rotation" variant="blitz" happy={!!run?.streak || !!record}
        target={challenge && (finished ? "Target " : "Beat ") + challenge.goal + " pts"}>
        {difficulty}
        <div className={game.controls}>
          <span className={game.best}>🏆 Best {best} pts</span>
          <span className={pixel.streak}>{record ? "New best!" : "Streaks up to 3×"}</span>
        </div>
      </PixelIntro>
      <div ref={area} className={game.play}>
        {!run ? <BlitzIntro start={start} /> : finished ? (
          <BlitzResults run={run} goal={challenge?.goal} replay={start} />
        ) : arena}
      </div>
      {finished && !!run?.score && <Confetti colors={rounds.map(round => round.color)} />}
    </section>
  );
}
