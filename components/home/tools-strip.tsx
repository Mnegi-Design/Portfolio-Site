"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./tools-strip.module.css";

const tools = [
  { name: "Figma", icon: "figma" },
  { name: "Claude", icon: "claude" },
  { name: "Codex", icon: "codex" },
  { name: "GitHub", icon: "github" },
  { name: "Photoshop", icon: "photoshop" },
  { name: "Illustrator", icon: "illustrator" },
  { name: "After Effects", icon: "after-effects" },
] as const;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const scrollSpeed = 34; // Pixels per second.

function wrapScroll(position: number, width: number) {
  return ((position % width) + width) % width;
}

export function ToolsStrip() {
  const viewport = useRef<HTMLDivElement>(null);
  const firstGroup = useRef<HTMLUListElement>(null);
  const pan = useRef<{ pointer: number; startX: number; startScroll: number; width: number } | null>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [panning, setPanning] = useState(false);
  const autoplay = inView && !hovered && !focused && !panning;

  useEffect(() => {
    if (!viewport.current) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const strip = viewport.current;
    const group = firstGroup.current;
    if (!strip || !group || !autoplay) return;

    const motion = window.matchMedia(reducedMotionQuery);
    let frame = 0;
    let previousTime: number | null = null;
    let position = strip.scrollLeft;

    const advance = (time: number) => {
      const elapsed = previousTime === null ? 0 : Math.min(time - previousTime, 50);
      previousTime = time;
      const width = group.getBoundingClientRect().width;
      if (width > 0) {
        position = wrapScroll(position + elapsed * scrollSpeed / 1000, width);
        strip.scrollLeft = position;
      }
      frame = window.requestAnimationFrame(advance);
    };

    const updateMotion = () => {
      window.cancelAnimationFrame(frame);
      previousTime = null;
      position = strip.scrollLeft;
      if (!motion.matches) frame = window.requestAnimationFrame(advance);
    };

    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      motion.removeEventListener("change", updateMotion);
    };
  }, [autoplay]);

  function startPan(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || window.matchMedia(reducedMotionQuery).matches) return;

    const width = firstGroup.current?.getBoundingClientRect().width;
    if (!width) return;

    const strip = event.currentTarget;
    event.preventDefault();
    pan.current = { pointer: event.pointerId, startX: event.clientX, startScroll: strip.scrollLeft, width };
    strip.setPointerCapture(event.pointerId);
    setPanning(true);
  }

  function movePan(event: PointerEvent<HTMLDivElement>) {
    const current = pan.current;
    if (current?.pointer !== event.pointerId) return;

    const distance = event.clientX - current.startX;
    event.currentTarget.scrollLeft = wrapScroll(current.startScroll - distance, current.width);
  }

  function endPan(event: PointerEvent<HTMLDivElement>) {
    if (pan.current?.pointer !== event.pointerId) return;

    pan.current = null;
    setPanning(false);
    if (event.pointerType !== "touch") {
      const { top, right, bottom, left } = event.currentTarget.getBoundingClientRect();
      setHovered(event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom);
    }
  }

  const toolCards = tools.map(({ name, icon }) => (
    <li className={styles.card} key={icon}>
      <Image src={`/tools/${icon}.svg`} alt="" width={36} height={36} draggable={false} />
      <span>{name}</span>
    </li>
  ));

  return (
    <section className={`page-shell ${styles.section}`} aria-labelledby="tools-title">
      <h2 className={styles.heading} id="tools-title">My everyday design and code <em>toolkit.</em></h2>
      <div
        className={styles.viewport}
        id="tools-strip"
        ref={viewport}
        tabIndex={0}
        role="group"
        aria-label="Tools list"
        data-panning={panning}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        onLostPointerCapture={endPan}
      >
        <div className={styles.track}>
          <ul className={styles.group} ref={firstGroup} role="list">{toolCards}</ul>
          <ul className={styles.group} aria-hidden="true">{toolCards}</ul>
        </div>
      </div>
    </section>
  );
}
