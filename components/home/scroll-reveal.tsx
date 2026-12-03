"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

function between(progress: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

export function WorkEntrance({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | undefined;
    let previous = -1;

    function schedule() {
      if (frame !== undefined) return;
      frame = window.requestAnimationFrame(() => {
        frame = undefined;
        if (!section || !stage || motion.matches) return;

        const { top, height } = section.getBoundingClientRect();
        const progress = between(-top, 0, height - stage.clientHeight);
        if (progress === previous) return;
        previous = progress;

        stage.style.setProperty("--intro-exit", String(between(progress, 0.09, 0.24)));
        stage.style.setProperty("--phone-in", String(between(progress, 0.24, 0.51)));
        stage.style.setProperty("--consultation-progress", String(between(progress, 0.5, 0.73)));
        stage.style.setProperty("--wash", String(between(progress, 0.67, 0.93)));
        stage.style.setProperty("--phone-out", String(between(progress, 0.89, 1)));
      });
    }

    function syncMotion() {
      if (!section) return;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      section.toggleAttribute("data-enabled", !motion.matches);
      if (motion.matches) return;

      previous = -1;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    }

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.entrance} aria-label="Introduction to the featured project">
      <div ref={stageRef} className={styles.entranceStage}>
        <div className={styles.entranceWash} aria-hidden="true" />
        <div className={styles.entranceIntro}>
          <p className={styles.kicker}>120 by 80</p>
          <p>What happens when a doctor needs to look something up <em>mid-call?</em></p>
        </div>
        <div className={styles.entranceDevice} aria-hidden="true">{children}</div>
        <p className={styles.entranceCaption} aria-hidden="true">The call makes room. The patient stays in view.</p>
        <a className={styles.entranceSkip} href="#selected-work">Skip to work <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}
