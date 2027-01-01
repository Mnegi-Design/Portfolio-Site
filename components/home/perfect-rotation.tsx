"use client";

import { useId, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { attract, coast, delta, targetCourse, velocity, type Sample } from "./rotation-motion";
import { Eye, Mark, type Shape } from "./pixel-ui";
import { PrecisionGame, usePageVisible, type BoardProps } from "./precision-game";
import { BlitzGame } from "./blitz-game";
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
  x: number; y: number; last: number | null; angle: number; horizontal: boolean;
  samples: Sample[]; fine: boolean; timer?: number; moved: boolean; travel: number;
};

function angles(index: number, variant: number) {
  const { angle, period } = rounds[index];
  const target = (angle + variant * 37 + 360) % 360;
  const offset = 18 + (index * 7 + variant * 13) % (Math.min(90, period / 2) - 18);
  return { target, start: target + (variant % 2 ? -offset : offset) };
}

function measure(angle: number, target: number, period: number, tolerance = 0): Result {
  const correction = delta(target - angle, period);
  const error = Math.abs(correction);
  return { correction, error, points: Math.max(0, 200 - Math.max(0, error - tolerance) * 5) };
}

function References({ shape, color, turn }: { shape: Shape; color: string; turn: string }) {
  return (
    <div className={styles.pattern} style={{ color }} aria-hidden="true">
      {[0, 1, 2, 3].map(i => <Mark key={i} shape={shape} change={turn} />)}
    </div>
  );
}

export { rounds as rotationRounds, type Result as RotationResult, Dial };

export function MemoryRound(props: BoardProps<Result> & { autoStart?: boolean }) {
  const { active, index, variant } = props;
  const { shape, color } = rounds[index];
  const { target } = angles(index, variant);
  // Wait for an explicit start on arrival. Next round is itself the start gesture.
  const [seconds, setSeconds] = useState<number | null>(index === 0 && !props.autoStart ? null : 3);
  const visible = usePageVisible();
  const running = active && visible;
  const remaining = useRef(3000);
  const board = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const ready = seconds === null;
  const recall = seconds === 0;

  useEffect(() => {
    if (ready || recall || !running) return;
    const until = performance.now() + remaining.current;
    const sweep = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? ring.current?.animate(
        [{ strokeDashoffset: 1 - remaining.current / 3000 }, { strokeDashoffset: 1 }],
        { duration: remaining.current, fill: "forwards" },
      ) : null;
    let timer: number;
    function tick() {
      const left = Math.max(0, until - performance.now());
      const count = Math.ceil(left / 1000);
      setSeconds(count);
      if (count) timer = window.setTimeout(tick, left - (count - 1) * 1000);
    }
    tick();
    return () => {
      window.clearTimeout(timer);
      sweep?.cancel();
      remaining.current = Math.max(0, until - performance.now());
    };
  }, [ready, recall, running]);

  useEffect(() => {
    if (!ready && running && !props.result && document.activeElement === document.body) {
      board.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
    }
  }, [ready, recall, running, props.result]);

  return (
    <div ref={board}>
      <span className="sr-only" role="status">
        {ready ? "Start when ready." : recall ? "Your turn. Rotate from memory." :
          "Remember the " + shape + " at " + target + " degrees."}
      </span>
      {recall ? <Dial {...props} /> : (
        <div className={shared.canvas}>
          {ready ? (
            <>
              <div className={styles.ready}>
                <Eye happy={false} />
                <strong>Memory Rotation</strong>
                <span>5 rounds · 3 seconds to look</span>
              </div>
              <div className={styles.prompt}>
                <button className={game.action} data-primary type="button" onClick={() => setSeconds(3)}>
                  Show angle →
                </button>
              </div>
            </>
          ) : (
            <div data-primary tabIndex={-1} className={styles.preview}>
              <References shape={shape} color={color} turn={"rotate(" + target + "deg)"} />
              <div className={styles.watch} style={{ color }} aria-hidden="true">
                <Mark shape={shape} change={"rotate(" + target + "deg)"} />
                <svg viewBox="0 0 100 100"><circle ref={ring} cx="50" cy="50" r="48" pathLength="1" /></svg>
              </div>
              <div className={styles.prompt}>Remember this angle <b role="timer">{seconds}s</b></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MovingRound(props: BoardProps<Result>) {
  const [started, setStarted] = useState(props.index !== 0);
  if (started) return <Dial {...props} />;
  return (
    <div className={shared.canvas}>
      <div className={styles.ready}>
        <svg className={styles.targetArt} viewBox="0 0 120 100" aria-hidden="true">
          <circle cx="60" cy="50" r="43" fill="#f8e9ce" stroke="#fff" strokeWidth="4" />
          <circle cx="60" cy="50" r="32" fill="none" stroke="#ee542c" strokeWidth="11" />
          <circle cx="60" cy="50" r="13" fill="#ee542c" />
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
            <path d="M12 38a50 50 0 0 1 34-35M5 26l6 14 14-7M108 62a50 50 0 0 1-34 35m41-23-6-14-14 7" />
          </g>
          <path d="M61 50 94 7l1 11 12 2Z" fill="#ffbe35" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <strong>Moving Target</strong>
        <span>5 rounds · Faster every round</span>
      </div>
      <div className={styles.prompt}>
        <button type="button" data-primary className={game.action} onClick={() => setStarted(true)}>Start tracking →</button>
      </div>
    </div>
  );
}

function useMovingTarget(running: boolean, index: number, variant: number, target: number) {
  const canvas = useRef<HTMLDivElement>(null);
  const shown = useRef(target);
  const elapsed = useRef(0);

  useLayoutEffect(() => {
    const node = canvas.current;
    if (!running || !node) return;
    const course = targetCourse(index, variant);
    let frame = 0;
    let previous: number | undefined;
    let onscreen = false;
    const draw = (now: number) => {
      if (previous !== undefined) elapsed.current += now - previous;
      previous = now;
      const angle = target + course(elapsed.current);
      // The four marks and the precision lens share this frame. Score what was painted.
      shown.current = angle;
      node.style.setProperty("--moving-angle", angle + "deg");
      frame = requestAnimationFrame(draw);
    };
    function sync() {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (onscreen && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [running, index, variant, target]);

  return { canvas, shown, elapsed };
}

function Dial({ active, index, variant, result, submit, magnetic, streak, mode }: BoardProps<Result>) {
  const memory = mode === "memory-rotation";
  const moving = mode === "moving-target";
  const timed = moving || mode === "blitz";
  const { shape, color, period } = rounds[index];
  const { target, start } = angles(index, variant);
  const { canvas, shown, elapsed } = useMovingTarget(moving && active && !result, index, variant, target);
  const turn = moving ? "rotate(var(--moving-angle, " + target + "deg))" : "rotate(" + target + "deg)";
  const [angle, setAngle] = useState(start);
  const drag = useRef<Drag | null>(null);
  const dial = useRef<HTMLDivElement>(null);
  const spin = useRef<{ frame: number; angle: number } | null>(null);

  useEffect(() => {
    if (timed && active && !result && document.activeElement === document.body) {
      dial.current?.focus({ preventScroll: true });
    }
  }, [timed, active, result]);

  const clearDrag = useCallback(() => {
    window.clearTimeout(drag.current?.timer);
    drag.current = null;
    dial.current?.removeAttribute("data-held");
    dial.current?.removeAttribute("data-fine");
  }, []);

  const cancel = useCallback(() => {
    clearDrag();
    if (spin.current) cancelAnimationFrame(spin.current.frame);
    spin.current = null;
    dial.current?.style.removeProperty("--drag");
    dial.current?.removeAttribute("data-caught");
  }, [clearDrag]);

  useEffect(() => {
    if (!active) return;
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancel();
    };
  }, [active, magnetic, cancel]);

  // Keep pointer and animation frames off React's render path.
  function paint(turn: number, assist: boolean) {
    const shown = magnetic && assist ? attract(turn, target, period) : turn;
    const node = dial.current;
    if (!node) return shown;
    const caught = magnetic && assist && Math.abs(delta(target - turn, period)) <= 3;
    node.style.setProperty("--drag", shown + "deg");
    if (caught !== node.hasAttribute("data-caught")) {
      node.toggleAttribute("data-caught", caught);
      if (caught) navigator.vibrate?.(8);
    }
    return shown;
  }

  function stop() {
    const current = Math.round(spin.current?.angle ?? angle);
    cancel();
    setAngle(current);
    return current;
  }

  function armLens(hold: Drag) {
    window.clearTimeout(hold.timer);
    hold.travel = 0;
    const { x, y, radius, cx, cy } = hold;
    hold.timer = window.setTimeout(() => {
      const node = dial.current;
      if (!node || drag.current !== hold) return;
      hold.fine = true;
      const size = radius * 2;
      // Keep the lens inside the board horizontally and clear of the fingertip.
      const lift = size * .52 + 32;
      const offset = y > lift + size * .52 || y > window.innerHeight / 2 ? -lift : lift;
      node.style.setProperty("--lens-x", Math.max(-.58, Math.min(.58, (x - cx) / radius)) * 50 + "%");
      node.style.setProperty("--lens-y", (y - cy + offset) + "px");
      node.setAttribute("data-fine", "");
    }, 350);
  }

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (result || !active || drag.current || !event.isPrimary || event.button !== 0) return;
    const { left, top, width } = event.currentTarget.getBoundingClientRect();
    const radius = width / 2;
    const cx = left + radius;
    const cy = top + radius;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const initial = stop();
    const horizontal = Math.hypot(dx, dy) < radius * .32;
    const hold: Drag = { id: event.pointerId, cx, cy, radius, x: event.clientX, y: event.clientY,
      last: horizontal ? null : Math.atan2(dy, dx) * 180 / Math.PI, angle: initial, horizontal,
      fine: false, moved: false, travel: 0, samples: [{ angle: initial, time: event.timeStamp }] };
    drag.current = hold;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-held", "");
    armLens(hold);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return 0;
    const dx = event.clientX - hold.x;
    const dy = event.clientY - hold.y;
    if (dx || dy) {
      hold.x = event.clientX;
      hold.y = event.clientY;
      // Ignore tiny finger tremors while waiting for a long press.
      hold.travel += Math.hypot(dx, dy);
      if (!hold.fine && hold.travel > 4) armLens(hold);
    }
    if (hold.fine || hold.horizontal) {
      // The lens turns a sideways drag into one degree per five CSS pixels.
      hold.angle += dx * (hold.fine ? .2 : 90 / hold.radius);
    } else {
      const x = event.clientX - hold.cx;
      const y = event.clientY - hold.cy;
      if (Math.hypot(x, y) < hold.radius * .18) {
        hold.last = null;
        hold.samples.length = 0;
        return 0;
      }
      const bearing = Math.atan2(y, x) * 180 / Math.PI;
      if (hold.last !== null) hold.angle += delta(bearing - hold.last);
      hold.last = bearing;
    }
    const speed = velocity(hold.samples, hold.angle, event.timeStamp);
    hold.moved ||= Math.abs(hold.angle - angle) > .5;
    if (hold.moved) paint(hold.angle, hold.fine || Math.abs(speed) < .32);
    return speed;
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const hold = drag.current;
    if (hold?.id !== event.pointerId) return;
    const speed = move(event);
    clearDrag();
    if (!hold.moved) return;
    const glide = hold.fine || window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? null : coast(speed);
    if (!glide) {
      const settled = paint(hold.angle, true);
      cancel();
      setAngle(Math.round(settled));
      return;
    }

    const started = performance.now();
    const motion = { frame: 0, angle: hold.angle };
    spin.current = motion;
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - started);
      motion.angle = paint(hold.angle + glide.travel(elapsed), elapsed >= glide.duration * .75);
      if (elapsed >= glide.duration) stop();
      else motion.frame = requestAnimationFrame(tick);
    };
    motion.frame = requestAnimationFrame(tick);
  }

  function abandon(event: PointerEvent<HTMLDivElement>) {
    // Pointer capture also ends after a normal release, when momentum should continue.
    if (drag.current?.id === event.pointerId) cancel();
  }

  function nudge(step: number) {
    if (!drag.current) setAngle(stop() + step);
  }

  function lock() {
    if (!active || result || (drag.current && !timed)) return;
    const held = drag.current;
    const answer = held ? Math.round(held.angle) : stop();
    if (held) {
      cancel();
      setAngle(answer);
    }
    const score = measure(answer, Math.round(shown.current), period, moving ? 2 : 0);
    if (moving && score.points === 200) {
      // Replay the last quarter-second in slow motion into the captured orientation.
      const before = target + targetCourse(index, variant)(Math.max(0, elapsed.current - 250));
      canvas.current?.style.setProperty("--approach", before - shown.current + "deg");
    }
    submit(score);
  }

  function lockWhileTurning(event: PointerEvent<HTMLButtonElement>) {
    // A second touch doesn't generate a click while the first finger holds the dial.
    if (timed && drag.current && event.pointerType === "touch" && !event.isPrimary) {
      event.preventDefault();
      lock();
    }
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (result) return;
    if (event.key === "Escape") return void stop();
    if (drag.current) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) lock();
      return;
    }
    const current = Math.round(spin.current?.angle ?? angle);
    const step = event.shiftKey ? 10 : 1;
    const keys: Record<string, number> = {
      ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step,
      PageUp: 10, PageDown: -10, Home: delta(-current), End: delta(359 - current),
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    nudge(keys[event.key]);
  }

  const aligned = magnetic && !result && delta(target - angle, period) === 0;
  const reward = result ? streak : 0;
  const keysId = useId();
  const value = ((angle % 360) + 360) % 360;
  return (
    <div ref={canvas} className={shared.canvas} data-recall={memory} data-hit={moving && reward > 0}>
      {(!memory || result) && <References shape={shape} color={color} turn={turn} />}
      <div ref={dial} className={styles.dial} data-streak={reward} data-aligned={aligned} role="slider" data-primary tabIndex={result ? -1 : 0}
        aria-label="Rotate the orange shape" aria-describedby={keysId} aria-disabled={Boolean(result)}
        aria-valuemin={0} aria-valuemax={359} aria-valuenow={value} aria-valuetext={value + " degrees" + (aligned ? ", aligned" : "")}
        onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={abandon}
        onLostPointerCapture={abandon} onKeyDown={keyDown} onContextMenu={event => event.preventDefault()}>
        {result && <span className={styles.ghost}><Mark shape={shape} change={"rotate(" + angle + "deg)"} /></span>}
        <span className={styles.rotor} data-reveal={Boolean(result)}
          style={{ rotate: "var(--drag, var(--angle))", "--angle": (angle + (result?.correction ?? 0)) + "deg" } as React.CSSProperties}>
          <Mark shape={shape} />
          <i aria-hidden="true" />
        </span>
        <span className={styles.lens} aria-hidden="true">
          <Mark shape={shape} change={"rotate(var(--drag, " + angle + "deg))"} />
          {!memory && <Mark shape={shape} change={turn} />}
          <b>← Fine tune →</b>
        </span>
        {reward > 0 && <span className={styles.ripple} aria-hidden="true" />}
        {reward >= 3 && <span className={styles.burst} aria-hidden="true">
          {Array.from({ length: reward === 5 ? 24 : 12 }, (_, i) => (
            <i key={i} style={{ rotate: i * (reward === 5 ? 15 : 30) + "deg" }} />
          ))}
        </span>}
      </div>
      <span className="sr-only" id={keysId}>Drag around the dial or swipe across its center. Hold and slide sideways for fine control. Flick to spin and tap to stop. Use arrow keys for one degree, Shift for ten. Press Enter to lock in.</span>
      {!result && (
        <div className={styles.controls}>
          <button type="button" aria-label="Rotate left one degree" onClick={() => nudge(-1)}>−1°</button>
          <button type="button" className={game.action} onPointerDown={lockWhileTurning} onClick={lock}>Lock in ✓</button>
          <button type="button" aria-label="Rotate right one degree" onClick={() => nudge(1)}>+1°</button>
        </div>
      )}
    </div>
  );
}

const difficulties = [
  { mode: "perfect-rotation", title: "Classic", Board: Dial },
  { mode: "memory-rotation", title: "Memory Rotation", Board: MemoryRound },
  { mode: "moving-target", title: "Moving Target", Board: MovingRound },
  { mode: "blitz", title: "Blitz", Board: Dial },
] as const;
type Difficulty = typeof difficulties[number]["mode"];

export function PerfectRotation({ active, search }: { active: boolean; search: string }) {
  const [selected, setSelected] = useState<Difficulty>(() => {
    const params = new URLSearchParams(search);
    if (params.has("blitz")) return "blitz";
    return params.has("moving") ? "moving-target" : params.has("memory") ? "memory-rotation" : "perfect-rotation";
  });
  const group = useRef<HTMLDivElement>(null);
  const focusDifficulty = useRef(false);
  function choose(next: Difficulty) {
    if (next === selected) return;
    focusDifficulty.current = true;
    setSelected(next);
  }
  useLayoutEffect(() => {
    if (!focusDifficulty.current) return;
    focusDifficulty.current = false;
    group.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }, [selected]);
  const difficulty = (
    <div className={styles.difficulty} role="group" aria-label="Rotation difficulty">
      {difficulties.map(({ mode, title }) => (
        <button key={mode} type="button" aria-pressed={selected === mode} onClick={() => choose(mode)}>{title}</button>
      ))}
    </div>
  );
  return (
    <>
      {difficulties.map(({ mode, Board }) => (
        <div ref={selected === mode ? group : null} key={mode} hidden={selected !== mode}>
          {mode === "blitz" ? (
            <BlitzGame<Result> active={active && selected === mode} search={search}
              rounds={rounds} difficulty={difficulty} Board={Board} />
          ) : (
            <PrecisionGame<Result> active={active && selected === mode} search={search}
              mode={mode} rounds={rounds} difficulty={difficulty}
              Board={Board} describe={result => result.error + "° off"} />
          )}
        </div>
      ))}
    </>
  );
}
