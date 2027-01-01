"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { BlitzGame } from "./blitz-game";
import { dailyChallenge, dailyPuzzles, dailyStreak, dayMs, finishDaily, parseRecord, shuffleOrder, shufflePoints, utcDay } from "./daily-rules";
import { scenes, Strips } from "./gradient-shuffle";
import { Confetti, HueBoard, hueRounds } from "./hue-hunt";
import { Dial, MemoryRound, rotationRounds, type RotationResult } from "./perfect-rotation";
import { Puzzle, pixelRounds } from "./pixel-perfect";
import { ShareChallenge, pointsLabel, subscribeToChallenge } from "./share-challenge";
import { SnapBoard, type SnapResult } from "./snap-to-perfect";
import game from "./hue-hunt.module.css";
import styles from "./daily-challenge.module.css";

const stages = [
  { name: "Hue Hunt", color: "#f46845", help: "Pick the odd shade. One guess!" },
  { name: "Gradient Shuffle", color: "#ef9943", help: "Drag or tap two shades to swap. Blend the gradient in as few moves as possible." },
  { name: "Pixel Perfect", color: "#eab739", help: "Spot the odd shape. Hold to zoom, tap once to choose." },
  { name: "Snap to Perfect", color: "#79b765", help: "Drag the orange shape into the gap and release." },
  { name: "Perfect Rotation", color: "#219786", help: "Turn the orange shape to match the others, then lock it in." },
  { name: "Memory Rotation", color: "#488adf", help: "Study the angle for 3 seconds, then match it from memory." },
  { name: "Moving Target", color: "#8767d7", help: "Follow the moving shapes and lock in when they line up." },
  { name: "Blitz", color: "#cf5392", help: "Match as many angles as you can in 30s. Within 2° earns an extra second!" },
];
const recordKey = "design-playground.daily";
const todayUTC = () => utcDay(Date.now());

function subscribeToDay(update: () => void) {
  let timer: number;
  function sync() {
    window.clearTimeout(timer);
    timer = window.setTimeout(sync, dayMs - Date.now() % dayMs);
    update();
  }
  sync();
  document.addEventListener("visibilitychange", sync);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
  };
}

function readRecord() {
  try { return parseRecord(localStorage.getItem(recordKey)); } catch { return null; }
}

function Calendar({ day }: { day: string }) {
  return (
    <svg className={styles.calendar} viewBox="0 0 200 145" aria-hidden="true">
      <g transform="rotate(10 134 58)" fill="#ffcb45">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={"rotate(" + 30 * i + " 134 58)"} d="M125 19 134 1 143 19Z" />
        ))}
        <circle cx="134" cy="58" r="40" />
        <path d="M126 49v8m18-8v8m-19 9q10 13 20 0" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform="rotate(-9 70 85)">
        <rect x="18" y="39" width="102" height="95" rx="14" fill="#dbb7aa" />
        <rect x="18" y="33" width="102" height="95" rx="14" fill="#fffdf6" />
        <path d="M18 60V47q0-14 14-14h74q14 0 14 14v13Z" fill="#f46845" />
        <path d="M40 25v18m29-18v18m29-18v18" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        <text x="69" y="112" fontWeight="650" fontSize="54" textAnchor="middle" fill="currentColor">{day.slice(-2)}</text>
      </g>
      <path fill="#8964c9" d="M151 103q2 15 17 17-15 2-17 17-2-15-17-17 15-2 17-17" />
    </svg>
  );
}

type Answer = { points: number; note: string; picked?: number; snap?: SnapResult; turn?: RotationResult };

function Stage({ active, step, puzzles, next }: {
  active: boolean; step: number; puzzles: ReturnType<typeof dailyPuzzles>; next: (points: number) => void;
}) {
  const [answer, setAnswer] = useState<Answer>();
  const [values, setValues] = useState(false);
  const [moves, setMoves] = useState(0);
  const { colors } = scenes[puzzles.scene];
  const [order, setOrder] = useState(() => shuffleOrder(colors.length - 2, puzzles.shuffleSeed));
  const board = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const advance = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const area = surface.current;
    if (!area) return;
    const control = advance.current ?? area.querySelector<HTMLElement>("[data-primary], button");
    control?.focus({ preventScroll: true });
    if (area.offsetHeight <= window.innerHeight) area.scrollIntoView({ block: "nearest" });
  }, [answer]);

  function swap(a: number, b: number) {
    if (answer) return;
    const sorted = [...order];
    [sorted[a], sorted[b]] = [sorted[b], sorted[a]];
    setOrder(sorted);
    setMoves(moves + 1);
    if (sorted.every((value, i) => value === i + 1)) {
      setAnswer({ points: shufflePoints(order.length, moves + 1), note: moves + 1 + " moves" });
    }
  }

  function choose(picked: number) {
    if (answer) return;
    const correct = picked === (step === 0 ? puzzles.hueTile : puzzles.pixelTile);
    const clue = step === 0 ? "Same shade" : pixelRounds[puzzles.pixel].clue;
    setAnswer({ picked, points: correct ? 200 : 0, note: correct ? "Sharp eye!" : clue });
  }

  function rotate(turn: RotationResult) {
    setAnswer({ turn, points: turn.points, note: turn.points === 200 ? "Perfect!" : turn.error + "° off" });
  }

  const common = { active, magnetic: false, streak: answer?.points === 200 ? 1 : 0 };
  const rotation = { ...common, result: answer?.turn, submit: rotate };
  const right = answer?.points === 200;
  const upcoming = step === 4 ? "Show angle · 3s" : step === 6 ? "Start Blitz · 30s" : "Next";

  return (
    <div ref={surface} className={styles.stage}>
      <h4>{stages[step].name}</h4>
      <p id="daily-help">{stages[step].help}</p>
      {step === 0 && <HueBoard board={board} help="daily-help" round={hueRounds[puzzles.hue]} variant={puzzles.variant}
        targets={[puzzles.hueTile]} misses={answer?.picked !== undefined && !right ? [answer.picked] : []}
        found={right ? [puzzles.hueTile] : []} solved={right} timedOut={!!answer && !right} showValues={values} pick={choose} />}
      {step === 1 && <Strips colors={colors} order={order} solved={!!answer} swap={swap} hint={null} help="daily-help" />}
      {step === 2 && <Puzzle index={puzzles.pixel} target={puzzles.pixelTile} picked={answer?.picked ?? null}
        phase={!answer ? "playing" : right ? "right" : "wrong"} choose={choose} />}
      {step === 3 && <SnapBoard {...common} {...puzzles.snap} mode="snap-to-perfect" result={answer?.snap}
        submit={snap => setAnswer({ snap, points: snap.points, note: snap.pixels.toFixed(1) + " px off" })} />}
      {step === 4 && <Dial {...rotation} {...puzzles.classic} mode="perfect-rotation" />}
      {step === 5 && <MemoryRound {...rotation} {...puzzles.memory} mode="memory-rotation" autoStart />}
      {step === 6 && <Dial {...rotation} {...puzzles.moving} mode="moving-target" />}
      {step === 7 && <BlitzGame active={active} search="" rounds={rotationRounds} Board={Dial}
        daily={{ seed: puzzles.blitz, onFinish: next }} />}
      {step < 7 && <div className={styles.response}>
        {answer ? <>
          <span role="status">{answer.note} · <b>+{answer.points} pts</b></span>
          <button ref={advance} type="button" className={game.action} onClick={() => next(answer.points)}>{upcoming} →</button>
        </> : step === 0 ? (
          <button type="button" className={game.action} aria-pressed={values} onClick={() => setValues(!values)}>Show lightness</button>
        ) : step === 1 ? (
          <span role="status">{moves} moves · Aim for {order.length - 1}</span>
        ) : null}
      </div>}
    </div>
  );
}

export function DailyChallenge({ active }: { active: boolean }) {
  const today = useSyncExternalStore(subscribeToDay, todayUTC, () => "");
  const search = useSyncExternalStore(subscribeToChallenge, () => location.search, () => "");
  if (!today) return null;
  const challenge = dailyChallenge(search, today);
  return <DailyRun key={challenge?.day + "/" + challenge?.goal} today={today} active={active} challenge={challenge} />;
}

function DailyRun({ today, active, challenge }: {
  today: string; active: boolean; challenge: ReturnType<typeof dailyChallenge>;
}) {
  const [record, setRecord] = useState(readRecord);
  const [run, setRun] = useState<{ day: string; scores: number[] }>();
  const summary = useRef<HTMLHeadingElement>(null);
  const day = run?.day ?? challenge?.day ?? today;
  const date = new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
  const scores = run?.scores ?? [];
  const step = scores.length;
  const complete = step === stages.length;
  const playing = !!run && !complete;
  const score = scores.reduce((sum, points) => sum + points, 0);
  const streak = dailyStreak(record, today);
  const goal = challenge?.goal;
  const best = record?.day === day ? record.best : undefined;
  const archive = day !== today;

  useLayoutEffect(() => {
    if (complete) {
      summary.current?.focus({ preventScroll: true });
      summary.current?.parentElement?.scrollIntoView({ block: "nearest" });
    }
  }, [complete]);

  function next(points: number) {
    setRun({ day, scores: [...scores, points] });
    if (step + 1 !== stages.length) return;
    const updated = finishDaily(readRecord() ?? record, day, score + points, todayUTC());
    if (!updated || updated.day !== day) return;
    setRecord(updated);
    try { localStorage.setItem(recordKey, JSON.stringify(updated)); } catch { /* Keep it for this visit. */ }
  }

  function playToday() {
    const url = new URL(location.href);
    url.searchParams.delete("daily");
    url.searchParams.delete("score");
    history.replaceState(history.state, "", url);
    setRun(undefined);
    window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
  }

  const text = [
    "☀️ Designer’s Daily · " + date,
    score + " pts across 8 games" + (archive || !streak ? "" : " · 🔥 " + streak + "-day streak"),
    "Can you beat my score on the same puzzles?",
  ].join("\n");

  return (
    <section className={game.game + " " + styles.daily} aria-labelledby="daily-title" data-playing={playing}>
      <div className={styles.intro}>
        <Calendar day={day} />
        <div>
          <span className={styles.date}>{date} · {archive ? "Replay" : "Daily challenge"}</span>
          <h3 id="daily-title">Designer’s <em>daily.</em></h3>
        </div>
        <p>{complete ? "All eight down! Challenge a friend to beat your score on the same puzzles." :
          "Eight games, one score. Earn up to 200 points per stage, then add every point from Blitz."}</p>
        <div className={styles.badges}>
          {streak > 0 && !archive && <span>🔥 {streak}-day streak</span>}
          {best !== undefined && <span>🏆 Best {best} pts</span>}
          {!complete && goal !== undefined && <span>{pointsLabel(goal, score, false, Infinity)}</span>}
        </div>
      </div>
      <div className={game.play}>
        {playing ? <>
          <div className={styles.count} aria-live="polite">
            <span>Stage {step + 1} / {stages.length}<span className="sr-only"> · {stages[step].name}</span></span>
            <span>{step === 7 && "Banked · "}{score} pts</span>
          </div>
          <div className={styles.progress} aria-hidden="true">
            {stages.map(({ name, color }, i) => <i key={name} style={{ background: i <= step ? color : undefined }} />)}
          </div>
          <Stage key={step} active={active} step={step} puzzles={dailyPuzzles(day)} next={next} />
        </> : <div className={styles.ticket} data-complete={complete}>
          <h4 tabIndex={-1} ref={summary}>
            {complete ? score + " pts" : "Your lineup"}
            {complete && goal !== undefined && <span>{pointsLabel(goal, score, true, Infinity)}</span>}
          </h4>
          <ol>
            {stages.map(({ name, color }, i) => (
              <li key={name}><i style={{ background: color }} />{name}<b>{complete ? "+" + scores[i] : i === 7 ? "30s" : "0" + (i + 1)}</b></li>
            ))}
          </ol>
          {complete && <ShareChallenge title="Designer’s Daily Challenge" text={text}
            href={"?daily=" + day + "&score=" + score + "#daily-challenge"} />}
          <button type="button" className={game.action} onClick={() => setRun({ day, scores: [] })}>
            {complete || best !== undefined ? "Play again ↻" : "Start daily →"}
          </button>
          {archive ? <button type="button" className={styles.today} onClick={playToday}>Play today’s challenge →</button> :
            <small>New puzzles every day at 00:00 UTC</small>}
        </div>}
      </div>
      {complete && <Confetti colors={stages.map(stage => stage.color)} />}
    </section>
  );
}
