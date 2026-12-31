"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { Confetti } from "./hue-hunt";
import { Eye, Mark, PixelIntro, type Shape } from "./pixel-ui";
import { ShareChallenge, pointsLabel, subscribeToBest } from "./share-challenge";
import { targetSpeed } from "./rotation-motion";
import { recordResult } from "./designer-profile";
import game from "./hue-hunt.module.css";
import pixel from "./pixel-perfect.module.css";
import styles from "./precision-game.module.css";

const variants = {
  "snap-to-perfect": { title: "Snap to Perfect", param: "snap", subject: "patterns", finish: "Five snaps!" },
  "perfect-rotation": { title: "Perfect Rotation", param: "turn", subject: "rotations", finish: "Five turns!" },
  "memory-rotation": { title: "Memory Rotation", param: "memory", subject: "rotations from memory", finish: "From memory!" },
  "moving-target": { title: "Moving Target", param: "moving", subject: "moving targets", finish: "Five targets!" },
};

export type BoardProps<Result> = {
  active: boolean;
  magnetic: boolean;
  mode: keyof typeof variants | "blitz";
  streak: number;
  index: number;
  variant: number;
  result?: Result;
  submit: (answer: Result) => void;
};

function subscribeToVisibility(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

export function usePageVisible() {
  return useSyncExternalStore(subscribeToVisibility, () => !document.hidden, () => false);
}

function parseChallenge(search: string, param: string, count: number) {
  const params = new URLSearchParams(search);
  const layout = params.get(param);
  const score = params.get("score");
  if (!layout || layout.length !== count || !/^[A-L]+$/.test(layout) ||
      !score || !/^\d{1,4}$/.test(score) || Number(score) > count * 200) return null;
  return { layout, goal: Number(score) };
}

function readBest(bestKey: string, maxScore: number) {
  try {
    const best = Number(localStorage.getItem(bestKey));
    return Number.isInteger(best) && best >= 0 && best <= maxScore ? best : 0;
  } catch { return 0; }
}

const randomVariant = () => String.fromCharCode(65 + Math.floor(Math.random() * 12));

export function PrecisionGame<Result extends { points: number }>({ active, search, mode, rounds, Board, describe, difficulty }: {
  active: boolean;
  search: string;
  mode: keyof typeof variants;
  rounds: readonly { shape: Shape; color: string }[];
  Board: ComponentType<BoardProps<Result>>;
  describe: (result: Result) => string;
  difficulty?: ReactNode;
}) {
  const { title, param, subject, finish } = variants[mode];
  const variant = mode === "memory-rotation" || mode === "moving-target" ? mode : undefined;
  const parent = mode === "snap-to-perfect" ? mode : "perfect-rotation";
  const challenge = parseChallenge(search, param, rounds.length);
  const bestKey = mode + ".best-score";
  const maxScore = 200 * rounds.length;
  // Modes with a ready screen can vary their first angle without changing server markup.
  const [layout, setLayout] = useState(() => challenge?.layout ?? (variant ? randomVariant() : "A"));
  const [answers, setAnswers] = useState<Result[]>([]);
  const [index, setIndex] = useState(0);
  const [record, setRecord] = useState(false);
  const [sessionBest, setSessionBest] = useState(0);
  const [magnetic, setMagnetic] = useState(true);
  const rotation = parent === "perfect-rotation";
  let streak = 0;
  let longest = 0;
  if (rotation) {
    for (const answer of answers) {
      streak = answer.points === 200 ? streak + 1 : 0;
      longest = Math.max(longest, streak);
    }
  }
  const stored = useSyncExternalStore(subscribeToBest, () => readBest(bestKey, maxScore), () => 0);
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
    if (last) recordResult(mode, total);
    if (last && total > Math.max(readBest(bestKey, maxScore), sessionBest)) {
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
    const control = result || complete ? next.current : play.current?.querySelector<HTMLElement>('[data-primary]');
    control?.focus({ preventScroll: true });
  }, [active, result, complete, index]);

  const accuracy = (score / maxScore * 100).toFixed(1);
  const streakLabel = longest > 1 ? " · " + longest + " perfect in a row" : "";
  const text = [
    "🎯 Pixel Perfect · " + title,
    score + "/" + maxScore + " pts · " + accuracy + "% accuracy" + streakLabel,
    "Can you " + (score === maxScore ? "match" : "beat") + " my score on the same five " + subject + "?",
  ].join("\n");

  return (
    <section className={game.game + " " + pixel.game} aria-labelledby={mode + "-title"}>
      <PixelIntro mode={parent} variant={variant} happy={complete || Boolean(result && result.points >= 170)}
        target={challenge && (complete ? "Target " + challenge.goal + " pts" : pointsLabel(challenge.goal, score, false, maxScore))}>
        {difficulty}
        <div className={game.controls}>
          <span className={game.best}>🏆 Best {Math.max(sessionBest, stored)} pts</span>
          {mode === "perfect-rotation" && !complete ? (
            <button type="button" className={styles.magnet} role="switch" aria-checked={magnetic}
              title="Snap within 3° on slow drags" onClick={() => setMagnetic(!magnetic)}>
              Magnet <i aria-hidden="true" />
            </button>
          ) : <span className={pixel.streak}>
            {record ? "New best!" : mode === "memory-rotation" ? "3s · No magnet" :
              mode === "moving-target" && !complete ? targetSpeed(index) + "°/s · No magnet" : "200 pts per round"}
          </span>}
        </div>
      </PixelIntro>
      <div className={game.play} ref={play}>
        {complete ? (
          <div className={pixel.summary}>
            <div className={pixel.card + " " + styles.resultCard} role="status">
              <Eye happy={score >= 850} />
              <h4>{challenge ? pointsLabel(challenge.goal, score, true, maxScore) :
                score === maxScore ? "Pixel perfect!" : score >= 900 ? "Sharp eye!" : finish}</h4>
              <strong>{score} / {maxScore} pts</strong>
              <div className={styles.recap}>
                {answers.map((answer, i) => (
                  <span key={i} style={{ color: rounds[i].color }} aria-label={"Round " + (i + 1) + ", " + answer.points + " points"}>
                    <Mark shape={rounds[i].shape} /><b>{answer.points}</b>
                  </span>
                ))}
              </div>
              <p>{accuracy}% accuracy{streakLabel}</p>
            </div>
            <ShareChallenge title={title} text={text} href={"?" + param + "=" + layout + "&score=" + score + "#" + parent} />
            <button type="button" ref={next} className={game.action} onClick={advance}>Play again ↻</button>
          </div>
        ) : (
          <>
            <div className={game.stats}>
              <span>Round {index + 1} / {rounds.length}</span>
              {streak > 0 && <span className={styles.streak} data-gold={streak >= 4}>
                <span aria-hidden="true">🔥</span> {streak} <span className="sr-only">perfect rotations</span> in a row
              </span>}
              <span className={result ? game.award : undefined}><span aria-hidden="true">★</span> {score} pts</span>
            </div>
            <div className={styles.progress} aria-hidden="true">
              {rounds.map((round, i) => <i key={i} style={{ background: i < answers.length ? round.color : undefined }} />)}
            </div>
            <div className={styles.surface}>
              <Board key={index} active={active} index={index} variant={layout.charCodeAt(index) - 65}
                magnetic={mode === "perfect-rotation" && magnetic} mode={mode} streak={streak} result={result} submit={submit} />
              {result && (
                <div className={styles.feedback}>
                  <div role="status">
                    <strong>{result.points === 200 ? "Perfect!" : describe(result)}</strong>
                    {streak > 1 && <span className="sr-only"> {streak} perfect rotations in a row.</span>}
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
