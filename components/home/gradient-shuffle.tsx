"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { Confetti } from "./hue-hunt";
import { ShareChallenge, subscribeToChallenge } from "./share-challenge";
import { recordResult } from "./designer-profile";
import game from "./hue-hunt.module.css";
import styles from "./gradient-shuffle.module.css";

export const scenes = [
  { name: "Apricot dusk", colors: ["#543779", "#9A488D", "#D7567F", "#F78163", "#FFAC57", "#FFDD80"] },
  { name: "Glacier lake", colors: ["#163361", "#195581", "#1D7C99", "#229DA6", "#4DBEB1", "#8DD8B6", "#D7EFC4"] },
  { name: "Lilac haze", colors: ["#3C3A92", "#6050AD", "#805CC2", "#A16DCE", "#BE7CD1", "#D98DCA", "#F4A6C8", "#FFCBCE"] },
];

const bestKey = "gradient-shuffle.fewest-moves";
// Each board has two fixed ends and needs one fewer swap than movable shades.
const minimumMoves = scenes.reduce((total, scene) => total + scene.colors.length - 3, 0);
type Challenge = { target: number; boards: number[][] };

function readBest() {
  try {
    const value = Number(localStorage.getItem(bestKey));
    return Number.isSafeInteger(value) && value >= minimumMoves ? value : null;
  } catch {
    return null;
  }
}

function watchBest(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

// A single cycle leaves no shade in place and gives every replay the same minimum swap count.
function mix(colors: string[]) {
  const order = colors.slice(1, -1).map((_, i) => i + 1);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function moves(count: number) {
  return `${count} ${count === 1 ? "move" : "moves"}`;
}

// A shared board must be one cycle, just like mix(). Reject duplicate, missing
// or pre-solved shades so a custom link can't lower the minimum score.
function validBoard(order: number[], size: number) {
  if (order.length !== size) return false;
  const seen = new Set<number>();
  let position = 1;
  while (position >= 1 && position <= size && !seen.has(position)) {
    seen.add(position);
    position = order[position - 1];
  }
  return position === 1 && seen.size === size;
}

function parseChallenge(search: string): Challenge | null {
  const params = new URLSearchParams(search);
  const raw = params.get("moves");
  const target = Number(raw);
  if (!raw || !/^\d+$/.test(raw) || !Number.isSafeInteger(target) || target < minimumMoves) return null;
  const parts = params.get("shuffle")?.split("-");
  if (!parts || parts.length !== scenes.length) return null;
  const boards = parts.map(part => Array.from(part, Number));
  return boards.every((board, i) => validBoard(board, scenes[i].colors.length - 2)) ? { target, boards } : null;
}

function challengeLabel(target: number, total: number, finished: boolean) {
  if (!finished) return `${target === minimumMoves ? "Match" : "Beat"} ${moves(target)}`;
  if (total === target) return `Tied at ${moves(total)}!`;
  return total < target ? `Won by ${moves(target - total)}!` : `${moves(total - target)} over target`;
}

function GradientChallenge({ total, boards }: { total: number; boards: number[][] }) {
  const shuffle = boards.map(board => board.join("")).join("-");
  const prompt = total === minimumMoves
    ? "Can you match my perfect run?"
    : "Can you solve the same gradients in fewer moves?";
  const text = `🏔️ Gradient Shuffle · ${scenes.length} gradients in ${moves(total)}\n${prompt}`;
  return <ShareChallenge title="Gradient Shuffle" text={text} href={`?moves=${total}&shuffle=${shuffle}#gradient-shuffle`} />;
}

function Mountains() {
  return (
    <svg viewBox="0 0 320 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 130 48 67 82 109 120 46 180 116 196 96 241 138 320 70V220H0Z" fill="#392947" opacity=".36" />
      <path d="m88 99 32-53 37 43-30-22-7 13-5-12z" fill="#fff6df" opacity=".75" />
      <path d="M0 82 75 148 110 123 174 171 262 103 277 113 320 76V220H0Z" fill="#312440" opacity=".54" />
      <path d="M0 143Q52 139 117 183T320 124V220H0Z" fill="#201e37" opacity=".8" />
    </svg>
  );
}

function Lock() {
  return (
    <svg width="15" height="17" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="8" width="12" height="10" rx="2.5" />
      <path d="M5.5 8V5.5a3.5 3.5 0 0 1 7 0V8M9 12v2.5" />
    </svg>
  );
}

type Drag = {
  id: number;
  start: number;
  from: number;
  to: number;
  width: number;
  moved: boolean;
  tile: HTMLButtonElement;
};

export function Strips({ colors, order, solved, hint, swap, help = "shuffle-help" }: {
  help?: string;
  colors: string[];
  order: number[];
  solved: boolean;
  hint: number[] | null;
  swap: (a: number, b: number) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ from: number; to: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);

  function cancel() {
    const current = drag.current;
    if (!current) return;
    current.tile.style.removeProperty("--pull");
    drag.current = null;
    setPreview(null);
  }

  useEffect(() => {
    window.addEventListener("resize", cancel);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("resize", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, []);

  function begin(event: PointerEvent<HTMLButtonElement>, from: number) {
    if (solved || !event.isPrimary || event.button !== 0 || drag.current) return;
    const tile = event.currentTarget;
    tile.setPointerCapture(event.pointerId);
    ignoreClick.current = false;
    drag.current = {
      id: event.pointerId, from, to: from, start: event.clientX,
      width: tile.getBoundingClientRect().width, moved: false, tile,
    };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.id) return;
    const { from, width, start, tile } = current;
    const dx = event.clientX - start;
    if (!current.moved && Math.abs(dx) < 5) return;
    const last = order.length - 1;
    const to = Math.max(0, Math.min(last, from + Math.round(dx / width)));
    // Only update React when crossing slots. The lifted strip tracks the pointer directly.
    const offset = Math.min((last - from) * width, Math.max(-from * width, dx));
    tile.style.setProperty("--pull", `${offset}px`);
    if (!current.moved || to !== current.to) {
      setSelected(null);
      setPreview({ from, to });
      current.to = to;
    }
    current.moved = true;
    ignoreClick.current = true;
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    move(event);
    cancel();
    if (current.moved && current.from !== current.to) swap(current.from, current.to);
  }

  function tap(index: number) {
    if (solved || drag.current) return;
    if (selected !== null && selected !== index) swap(selected, index);
    setSelected(selected === null ? index : null);
  }

  return (
    <div className={styles.board} data-solved={solved} role="group" aria-label="Gradient colors" aria-describedby={help}>
      <span className={styles.lock} style={{ background: colors[0] }}><Lock /></span>
      <div className={styles.middle} style={{ "--count": order.length } as CSSProperties}>
        {order.map((color, index) => {
          const held = preview?.from === index;
          const slot = preview?.to === index ? preview.from : index;
          return (
            <button key={color} type="button" className={styles.strip} disabled={solved}
              style={{ "--slot": slot, "--color": colors[color] } as CSSProperties}
              aria-label={`Shade ${index + 1} of ${order.length}, ${colors[color]}`}
              aria-pressed={selected === index}
              data-held={held} data-hint={hint?.includes(index) && !preview}
              onPointerDown={event => begin(event, index)}
              onPointerMove={move} onPointerUp={drop}
              onPointerCancel={cancel} onLostPointerCapture={cancel}
              onKeyDown={event => {
                if (event.key === "Escape") { cancel(); setSelected(null); }
              }}
              onClick={event => {
                if (!ignoreClick.current || event.detail === 0) tap(index);
              }}>
              <span aria-hidden="true"><i /></span>
            </button>
          );
        })}
      </div>
      <span className={styles.lock} style={{ background: colors.at(-1) }}><Lock /></span>
      {solved && <div className={styles.scene} style={{ background: `linear-gradient(110deg, ${colors.join(",")})` }}><Mountains /></div>}
    </div>
  );
}

export function GradientShuffle({ active }: { active: boolean }) {
  const search = useSyncExternalStore(subscribeToChallenge, () => window.location.search, () => "");
  return <ShuffleRun key={search} active={active} challenge={parseChallenge(search)} />;
}

function ShuffleRun({ active, challenge }: { active: boolean; challenge: Challenge | null }) {
  const [previousBoards, setPreviousBoards] = useState<number[][]>([]);
  const round = previousBoards.length;
  const [history, setHistory] = useState([challenge?.boards[0] ?? [3, 1, 4, 2]]);
  const [previousMoves, setPreviousMoves] = useState(0);
  const [hint, setHint] = useState<number[] | null>(null);
  const [sessionBest, setSessionBest] = useState<number | null>(null);
  const stored = useSyncExternalStore(watchBest, readBest, () => null);
  const best = sessionBest === null ? stored : Math.min(sessionBest, stored ?? Infinity);
  const [record, setRecord] = useState(false);
  const action = useRef<HTMLButtonElement>(null);
  const { name, colors } = scenes[round];
  const order = history[history.length - 1];
  const total = previousMoves + history.length - 1;
  const solved = order.every((value, i) => value === i + 1);
  const finished = solved && round === scenes.length - 1;

  useEffect(() => {
    if (solved) action.current?.focus({ preventScroll: true });
  }, [solved]);

  function swap(a: number, b: number) {
    const next = [...order];
    [next[a], next[b]] = [next[b], next[a]];
    setHistory([...history, next]);
    setHint(null);
    if (round !== scenes.length - 1 || !next.every((value, i) => value === i + 1)) return;
    const score = total + 1;
    recordResult("gradient-shuffle", score);
    if (best !== null && score >= best) return;
    setSessionBest(score);
    setRecord(true);
    try {
      localStorage.setItem(bestKey, String(score));
    } catch {
      // Keep the record for this session when storage is unavailable.
    }
  }

  function nextScene() {
    const next = finished ? 0 : round + 1;
    setPreviousMoves(finished ? 0 : total);
    setPreviousBoards(finished ? [] : [...previousBoards, history[0]]);
    setRecord(false);
    setHistory([challenge?.boards[next] ?? mix(scenes[next].colors)]);
  }

  function revealPair() {
    const first = order.findIndex((value, i) => value !== i + 1);
    setHint([first, order.indexOf(first + 1)]);
  }

  let feedback = "Drag a shade or tap two to swap.";
  if (hint) feedback = `Swap shades ${hint[0] + 1} and ${hint[1] + 1}.`;
  if (solved) feedback = finished ? (record ? "New best!" : "All three solved!") : "Perfect blend!";
  return (
    <section className={`${game.game} ${styles.shuffle}`} aria-labelledby="shuffle-title">
      <div className={game.intro}>
        <div className={styles.postcards} aria-hidden="true">
          {scenes.map((scene, index) => (
            <span key={scene.name} style={{
              background: `linear-gradient(110deg, ${scene.colors.join(",")})`,
              "--offset": (index - round + scenes.length) % scenes.length,
            } as CSSProperties}><Mountains /></span>
          ))}
        </div>
        <div>
          <h3 id="shuffle-title">Gradient <em>shuffle.</em></h3>
          <p id="shuffle-help">{finished ? `All ${scenes.length} gradients in ${moves(total)}.` : "Make a smooth gradient in as few swaps as you can."}</p>
          {challenge && (
            <span className={game.target} role="status">
              <span aria-hidden="true">🏁</span> {challengeLabel(challenge.target, total, finished)}
            </span>
          )}
        </div>
        {finished ? (
          <div className={styles.share}>
            <GradientChallenge total={total} boards={[...previousBoards, history[0]]} />
          </div>
        ) : (
          <div className={game.controls}>
            <button type="button" className={`${game.action} ${styles.undo}`} disabled={solved || history.length === 1}
              onClick={() => { setHistory(history.slice(0, -1)); setHint(null); }}>
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true">
                <path d="M7 3 3 7l4 4M3 7h9a5 5 0 0 1 0 10H9" />
              </svg>
              Undo
            </button>
            <button type="button" className={game.action} disabled={solved} onClick={revealPair}>Show hint</button>
          </div>
        )}
      </div>
      <div className={styles.puzzle}>
        <div className={game.stats}>
          <span>Round {round + 1} / {scenes.length}</span>
          <span>{moves(total)}</span>
        </div>
        <div className={styles.progress} aria-hidden="true">
          {scenes.map((scene, i) => <i key={scene.name} data-filled={i < round || (solved && round === i)} />)}
        </div>
        <Strips key={round} colors={colors} order={order} solved={solved} hint={hint} swap={swap} />
        <div className={styles.caption}>
          <span>{name}</span>
          {best !== null && <small>Best · {moves(best)}</small>}
        </div>
        <div className={styles.status} role="status">
          <span>{feedback}</span>
          {solved && <button className={game.action} type="button" ref={action} onClick={nextScene}>
            {finished ? "Play again ↻" : "Next gradient →"}
          </button>}
        </div>
      </div>
      {finished && active && <Confetti colors={colors} />}
    </section>
  );
}
