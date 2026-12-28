"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./hue-hunt.module.css";

// Keep the rounded lightness clues distinct even on the last board.
const rounds = [
  { size: 3, colors: ["#EA6146", "#EF856E"] },
  { size: 3, colors: ["#299883", "#32B39A"] },
  { size: 4, colors: ["#E5A127", "#E9AF40"] },
  { size: 4, colors: ["#5980D2", "#6B8DD7"] },
  { size: 5, colors: ["#CF557D", "#D36186"] },
  { size: 5, colors: ["#805CB3", "#8663B7"] },
];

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

export function HueHunt() {
  const [palette, setPalette] = useState<string[]>([]);
  const [target, setTarget] = useState(5);
  const [variant, setVariant] = useState(1);
  const [misses, setMisses] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showValues, setShowValues] = useState(false);
  const [focusedTile, setFocusedTile] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const complete = palette.length === rounds.length;
  const round = rounds[palette.length];
  const points = Math.max(20, 100 - misses.length * 20);

  function startRound(index: number) {
    const size = rounds[index].size;
    setTarget(Math.floor(Math.random() * size * size));
    setVariant(Math.random() < .5 ? 0 : 1);
    setMisses([]);
    setSolved(false);
  }

  useEffect(() => {
    if (!solved) return;
    const timer = window.setTimeout(() => {
      const next = palette.length + 1;
      setPalette([...palette, round.colors[variant]]);
      if (next === rounds.length) {
        moveFocus.current = Boolean(board.current?.contains(document.activeElement));
        setSolved(false);
      } else {
        startRound(next);
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [solved, palette, round, variant]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const control = complete ? replay.current : board.current?.querySelector("button");
    control?.focus({ preventScroll: true });
  }, [complete]);

  function playAgain() {
    moveFocus.current = true;
    setPalette([]);
    setScore(0);
    setFocusedTile(0);
    startRound(0);
  }

  function pick(index: number) {
    if (solved || misses.includes(index)) return;
    if (index === target) {
      setScore(score + points);
      setSolved(true);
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

  let feedback = "100 points for a first try.";
  if (misses.length) feedback = `Same shade. Try again for ${points} pts.`;
  if (solved) feedback = `You found it! +${points} pts`;
  if (complete) feedback = score === rounds.length * 100 ? `Perfect score! ${score} points.` : `You scored ${score} out of ${rounds.length * 100}.`;

  return (
    <section className={styles.game} id="hue-hunt" aria-labelledby="hunt-title">
      <div className={styles.intro}>
        <SwatchFan mood={solved || complete ? "happy" : misses.length ? "curious" : "resting"} />
        <div>
          <h3 id="hunt-title">{complete ? <>Your <em>palette.</em></> : <>Hue <em>hunt.</em></>}</h3>
          <p>{complete ? "Tap a shade to copy its hex code." : "Find the one tile that’s a different shade."}</p>
        </div>
        {complete ? (
          <button className={styles.action} type="button" ref={replay} onClick={playAgain}>Play again ↻</button>
        ) : (
          <button className={styles.action} type="button" aria-pressed={showValues} onClick={() => setShowValues(!showValues)}>
            {showValues ? "Hide lightness" : "Show lightness"}
          </button>
        )}
      </div>
      <div className={styles.play}>
        <div className={styles.stats}>
          <span>{complete ? "Palette unlocked!" : `Round ${palette.length + 1} / ${rounds.length}`}</span>
          <span className={solved ? styles.award : undefined}><span aria-hidden="true">★</span> {score} pts</span>
        </div>
        {complete ? <Palette colors={palette} /> : (
          <div className={styles.board} ref={board} role="group" aria-label="Color tiles" aria-describedby="hunt-keys"
            style={{ gridTemplateColumns: `repeat(${round.size}, 1fr)` }}>
            {Array.from({ length: round.size ** 2 }, (_, index) => {
              const color = round.colors[index === target ? variant : 1 - variant];
              const wrong = misses.includes(index);
              const right = solved && index === target;
              const value = showValues ? `${lightness(color)}%` : "";
              const label = wrong ? "Same shade" : right ? "Correct" : value;
              return (
                <button type="button" key={index} className={styles.tile} style={{ backgroundColor: color }}
                  aria-label={`Tile ${index + 1} ${label}`.trim()} aria-disabled={wrong || solved}
                  tabIndex={focusedTile === index ? 0 : -1} data-correct={right} data-miss={wrong}
                  onFocus={() => setFocusedTile(index)} onKeyDown={event => navigate(event, index)}
                  onClick={() => pick(index)}>
                  {(wrong || right || showValues) && <span>{wrong ? "×" : right ? "✓" : value}</span>}
                  {right && <i className={styles.burst} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
        <p id="hunt-keys" className="sr-only">Use arrow keys to move and Enter to choose. Show lightness to compare percentages.</p>
        <p className={styles.feedback} role="status" aria-atomic="true">
          {!complete && <span className="sr-only">Round {palette.length + 1}. </span>}{feedback}
        </p>
      </div>
      {complete && <Confetti colors={palette} />}
    </section>
  );
}
