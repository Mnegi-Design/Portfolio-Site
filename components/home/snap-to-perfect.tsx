"use client";

import { useId, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Mark } from "./pixel-ui";
import { PrecisionGame, type BoardProps } from "./precision-game";
import shared from "./precision-game.module.css";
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

const position = ({ x, y }: Point) => ({ left: x + "%", top: y + "%" });

export { Board as SnapBoard, type Result as SnapResult };

function Board({ active, index, variant, result, submit, magnetic }: BoardProps<Result>) {
  const keysId = useId();
  const { cells, gap, target, color, shape, size } = pattern(index, variant);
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

  function placeAnswer(width: number) {
    if (magnetic && Math.hypot(point.current.x - target.x, point.current.y - target.y) <= 4) place(target);
    submit(measure(point.current, target, width));
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < 4) return cancel();
    move(event);
    if (point.current.y > 69) return cancel();
    drag.current = null;
    event.currentTarget.removeAttribute("data-held");
    placeAnswer(hold.width);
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
    <div ref={board} className={shared.canvas + " " + styles.board} data-reveal={Boolean(result)}
      style={{ "--size": size + "%", "--target-x": target.x + "cqw", "--target-y": target.y + "cqw", color } as CSSProperties}
      onClick={event => {
        if (result || drag.current || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * 100 / bounds.width;
        const y = (event.clientY - bounds.top) * 100 / bounds.width;
        if (y > 69) return;
        place({ x, y });
        placeAnswer(bounds.width);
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
      <button type="button" className={styles.piece} data-primary ref={piece} style={{ color: accent }}
        aria-label="Move the orange shape" aria-describedby={keysId} disabled={Boolean(result)}
        onPointerDown={grab} onPointerMove={move} onPointerUp={drop}
        onLostPointerCapture={cancel} onPointerCancel={cancel} onContextMenu={e => e.preventDefault()}
        onKeyDown={nudge} onClick={event => {
          if (event.detail === 0 && adjusted && board.current && !drag.current) {
            placeAnswer(board.current.getBoundingClientRect().width);
          }
        }}>
        <Mark shape={shape} />
        <svg className={styles.handle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3" />
        </svg>
      </button>
      <span id={keysId} className="sr-only">Use arrow keys to move, Shift for larger steps, Enter to place or Escape to reset.</span>
    </div>
  );
}

export function SnapToPerfect({ active, search }: { active: boolean; search: string }) {
  return <PrecisionGame<Result> active={active} search={search} mode="snap-to-perfect" rounds={rounds}
    Board={Board} describe={result => result.pixels.toFixed(1) + " px off"} />;
}
