"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { BlitzGame } from "./blitz-game";
import { Journey } from "./daily-journey";
import { DailyCard } from "./daily-card";
import { stages } from "./daily-stages";
import { canSpend, charges, dailyResult, maxDailyScore, type Power, dailyChallenge, dailyPuzzles, dailyStreak, dayMs, finishDaily, parseRecord, shuffleOrder, shufflePoints, utcDay } from "./daily-rules";
import { scenes, Strips } from "./gradient-shuffle";
import { Confetti, HueBoard, hueRounds } from "./hue-hunt";
import { Dial, MemoryRound, rotationRounds, type RotationResult } from "./perfect-rotation";
import { Puzzle, pixelRounds } from "./pixel-perfect";
import { pointsLabel, subscribeToChallenge } from "./share-challenge";
import { SnapBoard, type SnapResult } from "./snap-to-perfect";
import game from "./hue-hunt.module.css";
import styles from "./daily-challenge.module.css";

const recordKey = "design-playground.daily.v2";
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
  try {
    const current = parseRecord(localStorage.getItem(recordKey));
    if (current) return current;
    // Keep consecutive days from the original uncapped scoring system.
    const prior = parseRecord(localStorage.getItem("design-playground.daily"));
    return prior && { ...prior, best: -1 };
  } catch { return null; }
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

function Stage({ active, step, puzzles, next, scores, used, spend }: {
  scores: number[]; used: Power[]; spend: (power: Power) => void;
  active: boolean; step: number; puzzles: ReturnType<typeof dailyPuzzles>; next: (points: number) => void;
}) {
  const [answer, setAnswer] = useState<Answer>();
  const [assist, setAssist] = useState<Power>();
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

  function resolve(value: Answer) {
    setAnswer(value);
    if (value.points === 200 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigator.vibrate?.(scores.at(-1) === 200 ? [12, 35, 12] : 12);
    }
  }

  function swap(a: number, b: number) {
    if (answer) return;
    const sorted = [...order];
    [sorted[a], sorted[b]] = [sorted[b], sorted[a]];
    setAssist(undefined);
    setOrder(sorted);
    setMoves(moves + 1);
    if (sorted.every((value, i) => value === i + 1)) {
      resolve({ points: shufflePoints(order.length, moves + 1), note: moves + 1 + " moves" });
    }
  }

  function choose(picked: number) {
    if (answer) return;
    const correct = picked === (step === 0 ? puzzles.hueTile : puzzles.pixelTile);
    const clue = step === 0 ? "Same shade" : pixelRounds[puzzles.pixel].clue;
    resolve({ picked, points: correct ? 200 : 0, note: correct ? "Sharp eye!" : clue });
  }

  function rotate(turn: RotationResult) {
    resolve({ turn, points: turn.points, note: turn.points === 200 ? "Perfect!" : turn.error + "° off" });
  }

  const result = dailyResult(answer ? [...scores, answer.points] : scores);
  const award = result.awards[step];
  const common = { active, magnetic: assist === "magnet", streak: answer ? result.chain : 0 };
  const first = order.findIndex((value, i) => value !== i + 1);
  const hint = assist === "eye" && first >= 0 ? [first, order.indexOf(first + 1)] : null;
  const row = 1 + (step === 0 ? Math.floor(puzzles.hueTile / hueRounds[puzzles.hue].size)
    : Math.floor(puzzles.pixelTile / pixelRounds[puzzles.pixel].size));
  const power = step <= 2 ? "eye" : step <= 5 ? "magnet" : undefined;
  function activate(power: Power) {
    if (!canSpend(used, power)) return;
    spend(power);
    setAssist(power);
  }
  const hintText = assist === "eye" ? (step === 1 ? "Swap the two outlined shades." : "Look in row " + row + " from the top.") :
    assist === "magnet" ? (step === 3 ? "Drop close to the gap to snap into place." : "Drag slowly within 3° to snap to the angle.") : null;
  const rotation = { ...common, result: answer?.turn, submit: rotate };
  const right = answer?.points === 200;
  const upcoming = step === 4 ? "Show angle · 3s" : step === 6 ? "Start Blitz · 30s" : "Next";

  return (
    <div ref={surface} className={styles.stage}>
      <h4>{stages[step].name}</h4>
      <p id="daily-help" aria-live="polite">{!answer && hintText ? hintText : stages[step].help}</p>
      {step === 0 && <HueBoard board={board} help="daily-help" round={hueRounds[puzzles.hue]} variant={puzzles.variant}
        targets={[puzzles.hueTile]} misses={answer?.picked !== undefined && !right ? [answer.picked] : []}
        found={right ? [puzzles.hueTile] : []} solved={right} timedOut={!!answer && !right} showValues={values} pick={choose} />}
      {step === 1 && <Strips colors={colors} order={order} solved={!!answer} swap={swap} hint={hint} help="daily-help" />}
      {step === 2 && <Puzzle index={puzzles.pixel} target={puzzles.pixelTile} picked={answer?.picked ?? null}
        phase={!answer ? "playing" : right ? "right" : "wrong"} choose={choose} />}
      {step === 3 && <SnapBoard {...common} {...puzzles.snap} mode="snap-to-perfect" result={answer?.snap}
        submit={snap => resolve({ snap, points: snap.points, note: snap.pixels.toFixed(1) + " px off" })} />}
      {step === 4 && <Dial {...rotation} {...puzzles.classic} mode="perfect-rotation" />}
      {step === 5 && <MemoryRound {...rotation} {...puzzles.memory} mode="memory-rotation" autoStart />}
      {step === 6 && <Dial {...rotation} {...puzzles.moving} mode="moving-target" />}
      {step === 7 && <BlitzGame active={active} search="" rounds={rotationRounds} Board={Dial}
        daily={{ seed: puzzles.blitz, onFinish: next, freeze: canSpend(used, "freeze") ? () => spend("freeze") : undefined }} />}
      {step < 7 && (answer ? <div className={styles.response}>
        <span role="status" className={styles.feedback} data-perfect={right}>
          {right ? "★ Perfect" : answer.note} · <b>+{award} pts</b>
          {result.chain > 1 && <strong>🔥 {result.chain} perfect · {award / 200}×</strong>}
        </span>
        <div className={styles.actions}>
          {!right && canSpend(used, "retry") &&
            <button type="button" className={styles.power} onClick={() => spend("retry")}>↻ Second Chance</button>}
          <button ref={advance} type="button" className={game.action} onClick={() => next(answer.points)}>{upcoming} →</button>
        </div>
      </div> : <div className={styles.actions}>
        {step === 0 && <button type="button" className={game.action} aria-pressed={values}
          onClick={() => setValues(!values)}>Lightness</button>}
        {step === 1 && <span role="status">{moves} moves · Aim for {order.length - 1}</span>}
        {power && canSpend(used, power) && <button type="button" className={styles.power}
          onClick={() => activate(power)}>{power === "eye" ? "◉ Eagle Eye" : "∩ Magnetic Touch"}</button>}
        {assist && <span role="status">{assist === "eye" ? "◉ Hint active" : "∩ Magnet on"}</span>}
        {step === 6 && <span>Lock within 2° for a perfect hit.</span>}
      </div>)}
    </div>
  );
}

function Rules() {
  return <details className={styles.rules}>
    <summary>Powers &amp; scoring</summary>
    <p>Spend three charges per run. Each power works once.</p>
    <ul>
      <li><b>Eagle Eye</b> hints at a row or a gradient swap.</li>
      <li><b>Magnetic Touch</b> helps with a drop or a slow turn before Moving Target.</li>
      <li><b>Second Chance</b> retries one imperfect stage before Blitz. Only the retry counts.</li>
      <li><b>Time Freeze</b> stops the Blitz clock for 5 seconds.</li>
    </ul>
    <p>Each stage is worth up to 200. Score 200 twice in a row for 1.1×, then 1.2× for each perfect stage after that. A miss resets the streak. Maximum {maxDailyScore} points.</p>
  </details>;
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
  const mapButton = useRef<HTMLButtonElement>(null);
  const [used, setUsed] = useState<Power[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [record, setRecord] = useState(readRecord);
  const [run, setRun] = useState<{ day: string; scores: number[] }>();
  const summary = useRef<HTMLHeadingElement>(null);
  const day = run?.day ?? challenge?.day ?? today;
  const date = new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
  const scores = run?.scores ?? [];
  const step = scores.length;
  const complete = step === stages.length;
  const playing = !!run && !complete;
  const { total: score, chain, title, awards } = dailyResult(scores);
  const streak = dailyStreak(record, today);
  const legacy = challenge?.goal !== undefined && !challenge.current;
  const goal = legacy ? undefined : challenge?.goal;
  const best = record?.day === day && record.best >= 0 ? record.best : undefined;
  const archive = day !== today;

  useLayoutEffect(() => {
    if (complete) {
      summary.current?.focus({ preventScroll: true });
      summary.current?.parentElement?.scrollIntoView({ block: "nearest" });
    }
  }, [complete]);

  function start() {
    setUsed([]);
    setMapOpen(false);
    setRun({ day, scores: [] });
  }

  function spend(power: Power) {
    setUsed(previous => canSpend(previous, power) ? [...previous, power] : previous);
  }

  function next(points: number) {
    const completed = [...scores, points];
    setRun({ day, scores: completed });
    if (step + 1 !== stages.length || day !== todayUTC()) return;
    const updated = finishDaily(readRecord() ?? record, day, dailyResult(completed).total, day);
    if (!updated || updated.day !== day) return;
    setRecord(updated);
    try { localStorage.setItem(recordKey, JSON.stringify(updated)); } catch { /* Keep it for this visit. */ }
  }

  function playToday() {
    const url = new URL(location.href);
    url.searchParams.delete("daily");
    url.searchParams.delete("score");
    url.searchParams.delete("v");
    history.replaceState(history.state, "", url);
    setRun(undefined);
    window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
  }

  return (
    <section className={game.game + " " + styles.daily} aria-labelledby="daily-title" data-playing={playing}>
      <div className={styles.intro}>
        {!playing && <Calendar day={day} />}
        <div>
          <span className={styles.date}>{date} · {archive ? "Replay" : "Daily challenge"}</span>
          <h3 id="daily-title">Designer’s <em>daily.</em></h3>
        </div>
        {playing ? <Journey scores={scores} /> : <p>{complete ? "You unlocked " + title + "! Save your card or challenge a friend on the same trail." :
          "Eight games. Four powers. Three charges. Tap a stop to preview your climb."}</p>}
        <div className={styles.badges}>
          {streak > 0 && !archive && <span>🔥 {streak}-day streak</span>}
          {best !== undefined && <span>🏆 Best {best} pts</span>}
          {!complete && goal !== undefined && <span>{pointsLabel(goal, score, false, maxDailyScore)}</span>}
        </div>
      </div>
      <div className={game.play}>
        {playing ? <>
          <div className={styles.count}>
            <button ref={mapButton} type="button" aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)}>
              {mapOpen ? "← Resume" : "Map · " + (step + 1) + "/8"}
            </button>
            <span aria-label={(charges - used.length) + " charges left"}>⚡ {charges - used.length}</span>
            {chain > 0 && <span aria-label={chain + " perfect in a row"}>🔥 {chain}</span>}
            <span aria-live="polite"><span className="sr-only">{stages[step].name} · </span>{score} pts</span>
          </div>
          <div className={styles.progress} aria-hidden="true">
            {stages.map(({ name, color }, i) => <i key={name} style={{ background: i <= step ? color : undefined }} />)}
            <b style={{ left: (step + .5) * 12.5 + "%" }}>☀</b>
          </div>
          {mapOpen && <div className={styles.ticket + " " + styles.paused}>
            <h4>Trail paused</h4>
            <Journey scores={scores} />
            <ol>
              {stages.map(({ name, color }, i) => <li key={name}>
                <i style={{ background: color }} />{name}<b>{i < step ? "+" + awards[i] : i === step ? "You’re here" : "—"}</b>
              </li>)}
            </ol>
            <Rules />
            <button type="button" className={game.action} onClick={() => { setMapOpen(false); mapButton.current?.focus({ preventScroll: true }); }}>Resume game →</button>
          </div>}
          <div hidden={mapOpen}>
            <Stage key={step + "-" + used.includes("retry")} active={active && !mapOpen} step={step}
              puzzles={dailyPuzzles(day)} next={next} scores={scores} used={used} spend={spend} />
          </div>
        </> : <div className={styles.ticket} data-complete={complete}>
          <h4 tabIndex={-1} ref={summary}>
            {complete ? score + " pts" : archive ? "Challenge trail" : "Today’s trail"}
            {complete && goal !== undefined && <span>{pointsLabel(goal, score, true, maxDailyScore)}</span>}
          </h4>
          {complete ? <DailyCard scores={scores} day={day} date={date} streak={archive ? 0 : streak} /> : <>
            <Journey scores={scores} />
            {legacy && <small>This link uses earlier scoring. Play the same puzzles with the new rules.</small>}
            <Rules />
          </>}
          <button type="button" className={game.action} onClick={start}>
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
