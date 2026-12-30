"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Mark } from "./pixel-ui";
import { PrecisionGame, type BoardProps } from "./precision-game";
import game from "./hue-hunt.module.css";
import shared from "./precision-game.module.css";
import styles from "./perfect-rotation.module.css";

const rounds = [
  { shape: "arch", color: "#6354ca", period: 360, angle: -30 },
  { shape: "steps", color: "#018875", period: 360, angle: 57 },
  { shape: "leaf", color: "#2868bd", period: 180, angle: 121 },
  { shape: "cross", color: "#b63d77", period: 90, angle: 23 },
  { shape: "spark", color: "#7247bc", period: 90, angle: 73 },
] as const;

type Result = { points: number; error: number; correction: number };
type Drag = {
  id: number; cx: number; cy: number; radius: number;
  start: number; last: number | null; angle: number; horizontal: boolean;
};

// Take the shortest turn, including across 0° and for rotationally symmetric marks.
function delta(turn: number, period = 360) {
  return turn - period * Math.round(turn / period);
}

function angles(index: number, variant: number) {
  const { angle, period } = rounds[index];
  const target = (angle + variant * 37 + 360) % 360;
  const offset = 18 + (index * 7 + variant * 13) % (Math.min(90, period / 2) - 18);
  return { target, start: target + (variant % 2 ? -offset : offset) };
}

function measure(angle: number, target: number, period: number): Result {
  const correction = delta(target - angle, period);
  const error = Math.abs(correction);
  return { correction, error, points: Math.max(0, 200 - error * 5) };
}

function Dial({ active, index, variant, result, submit }: BoardProps<Result>) {
  const { shape, color, period } = rounds[index];
  const { target, start } = angles(index, variant);
  const [angle, setAngle] = useState(start);
  const drag = useRef<Drag | null>(null);
  const rotor = useRef<HTMLSpanElement>(null);

  function cancel() {
    drag.current = null;
    rotor.current?.style.removeProperty("--drag");
    rotor.current?.removeAttribute("data-held");
  }
  useEffect(() => () => cancel(), [active]);

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (result || !active || drag.current || !event.isPrimary || event.button !== 0) return;
    const { left, top, width } = event.currentTarget.getBoundingClientRect();
    const radius = width / 2;
    const cx = left + radius;
    const cy = top + radius;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    // A swipe starting near the center has no reliable polar angle.
    const horizontal = Math.hypot(dx, dy) < radius * .32;
    drag.current = { id: event.pointerId, cx, cy, radius, start: event.clientX,
      last: horizontal ? null : Math.atan2(dy, dx) * 180 / Math.PI, angle, horizontal };
    event.currentTarget.setPointerCapture(event.pointerId);
    rotor.current?.setAttribute("data-held", "");
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return;
    if (hold.horizontal) {
      hold.angle = angle + (event.clientX - hold.start) * 90 / hold.radius;
    } else {
      const x = event.clientX - hold.cx;
      const y = event.clientY - hold.cy;
      if (Math.hypot(x, y) < hold.radius * .18) {
        hold.last = null;
        return;
      }
      const bearing = Math.atan2(y, x) * 180 / Math.PI;
      if (hold.last !== null) hold.angle += delta(bearing - hold.last);
      hold.last = bearing;
    }
    // Update a single transform during a drag. Commit only on release.
    rotor.current?.style.setProperty("--drag", hold.angle + "deg");
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    move(event);
    setAngle(Math.round(drag.current.angle));
    cancel();
  }

  function lock() {
    if (active && !result && !drag.current) submit(measure(angle, target, period));
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (result) return;
    if (event.key === "Escape") return cancel();
    if (drag.current) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) lock();
      return;
    }
    const step = event.shiftKey ? 10 : 1;
    const keys: Record<string, number> = {
      ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step,
      PageUp: 10, PageDown: -10, Home: delta(-angle), End: delta(359 - angle),
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    setAngle(angle + keys[event.key]);
  }

  const value = ((angle % 360) + 360) % 360;
  return (
    <div className={shared.canvas}>
      <div className={styles.pattern} style={{ color }} aria-hidden="true">
        {[0, 1, 2, 3].map(i => <Mark key={i} shape={shape} change={"rotate(" + target + "deg)"} />)}
      </div>
      <div className={styles.dial} role="slider" data-primary tabIndex={result ? -1 : 0}
        aria-label="Rotate the orange shape" aria-describedby="turn-keys" aria-disabled={Boolean(result)}
        aria-valuemin={0} aria-valuemax={359} aria-valuenow={value} aria-valuetext={value + " degrees"}
        onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={cancel}
        onLostPointerCapture={cancel} onKeyDown={keyDown} onContextMenu={event => event.preventDefault()}>
        {result && <span className={styles.ghost}><Mark shape={shape} change={"rotate(" + angle + "deg)"} /></span>}
        <span ref={rotor} className={styles.rotor} data-reveal={Boolean(result)}
          style={{ rotate: "var(--drag, " + (angle + (result?.correction ?? 0)) + "deg)" }}>
          <Mark shape={shape} />
          <i aria-hidden="true" />
        </span>
      </div>
      <span className="sr-only" id="turn-keys">Drag around the dial or swipe across its center. Use arrow keys for one degree, Shift for ten. Press Enter to lock in.</span>
      {!result && (
        <div className={styles.controls}>
          <button type="button" aria-label="Rotate left one degree" onClick={() => setAngle(angle - 1)}>−1°</button>
          <button type="button" className={game.action} onClick={lock}>Lock in ✓</button>
          <button type="button" aria-label="Rotate right one degree" onClick={() => setAngle(angle + 1)}>+1°</button>
        </div>
      )}
    </div>
  );
}

export function PerfectRotation({ active, search }: { active: boolean; search: string }) {
  return <PrecisionGame<Result> active={active} search={search} mode="perfect-rotation" rounds={rounds}
    Board={Dial} describe={result => result.error + "° off"} />;
}
