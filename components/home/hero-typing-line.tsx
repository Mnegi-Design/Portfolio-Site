"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./personal-home.module.css";

const words = ["care", "curiosity", "empathy", "intent", "precision"] as const;
const typingDelays = [105, 145, 85, 125, 95];
const deletingDelays = [65, 85, 55, 75];
const motionQuery = "(prefers-reduced-motion: no-preference)";

function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function allowsMotion() {
  return window.matchMedia(motionQuery).matches;
}

export function HeroTypingLine() {
  const motionAllowed = useSyncExternalStore(subscribeToMotion, allowsMotion, () => false);
  const line = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState({ index: 0, length: 0, deleting: false });
  const word = words[step.index];
  const fullWord = step.length === word.length;

  useEffect(() => {
    if (!line.current || !motionAllowed) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(line.current);
    return () => observer.disconnect();
  }, [motionAllowed]);

  useEffect(() => {
    if (!motionAllowed || !inView || paused) return;

    let delay = 230;
    if (fullWord) delay = step.index === 0 ? 3400 : 1750;
    else if (step.length && step.deleting) delay = deletingDelays[step.length % deletingDelays.length];
    else if (step.length) delay = typingDelays[step.length % typingDelays.length];

    const timer = window.setTimeout(() => {
      if (step.length === 0 && step.deleting) {
        setStep({ index: (step.index + 1) % words.length, length: 1, deleting: false });
        return;
      }

      const length = step.length + (step.deleting ? -1 : 1);
      setStep({ ...step, length, deleting: step.deleting || length === word.length });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [fullWord, inView, motionAllowed, paused, step, word]);

  const shownWord = !motionAllowed ? words[0] : paused ? word : word.slice(0, step.length);
  const wordDisplay = (
    <span className={styles.typingWord} aria-hidden="true">
      {words.map((entry) => <em key={entry} className={styles.typingMeasure}>{entry}.</em>)}
      <em className={styles.typingLetters}>
        {shownWord}{(!motionAllowed || paused || fullWord) && "."}
        {motionAllowed && inView && !paused && <span className={styles.typingCaret} data-resting={fullWord || step.length === 0} />}
      </em>
    </span>
  );

  return (
    <span className={styles.typingLine} ref={line}>
      with {motionAllowed ? (
        <button
          type="button"
          className={styles.typingControl}
          aria-label={paused ? "Resume typing animation" : "Pause typing animation"}
          title={paused ? "Resume typing animation" : "Pause typing animation"}
          onClick={() => {
            if (!paused) setStep({ ...step, length: word.length, deleting: true });
            setPaused(!paused);
          }}
        >
          {wordDisplay}
        </button>
      ) : wordDisplay}
    </span>
  );
}
