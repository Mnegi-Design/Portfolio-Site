"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DemoScreen } from "@/components/work/120-by-80/demo-screens";
import styles from "./home.module.css";

const studyHref = "/work/120-by-80";

const steps = [
  {
    id: "call",
    label: "Video call",
    description: "The conversation gets the full screen. Patient details and the prescription are one tap away.",
  },
  {
    id: "record",
    label: "Patient record",
    description: "The call shrinks to make room for notes and vitals. The patient stays in view.",
  },
  {
    id: "search",
    label: "Medicine search",
    description: "The doctor can look up a medicine while the keyboard is open and the patient is still visible.",
  },
] as const;

export function ProjectPreview({ children }: { children: ReactNode }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[stepIndex];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const overviewRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < steps.length - 1) setStepIndex(stepIndex + 1);
      else setPlaying(false);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex]);

  function togglePlayback() {
    if (!playing && stepIndex === steps.length - 1) setStepIndex(0);
    setPlaying(!playing);
  }

  function returnFocus() {
    setPlaying(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <Link
        ref={triggerRef}
        href={studyHref}
        aria-haspopup="dialog"
        aria-labelledby="featured-title preview-project"
        aria-describedby="featured-summary"
        className={styles.projectCard}
        onNavigate={(event) => {
          const dialog = dialogRef.current;
          if (!dialog || typeof dialog.showModal !== "function") return;
          event.preventDefault();
          setStepIndex(0);
          setPlaying(false);
          dialog.showModal();
          dialog.scrollTop = 0;
          closeRef.current?.focus({ preventScroll: true });
        }}
      >
        {children}
      </Link>

      <dialog
        ref={dialogRef}
        className={styles.preview}
        aria-labelledby="preview-title"
        onClose={returnFocus}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.previewBody}>
          <header className={styles.previewBar}>
            <span>120 by 80</span>
            <button ref={closeRef} type="button" onClick={() => dialogRef.current?.close()}>
              Close <span aria-hidden="true">×</span>
            </button>
          </header>
          <div className={styles.previewGrid}>
            <div className={styles.previewCopy}>
              <h2 id="preview-title">Keeping the patient in view.</h2>
              <p>See how doctors switch between the call, patient record, and prescription.</p>
              <fieldset className={styles.previewSteps}>
                <legend>Explore the consultation</legend>
                <div className={styles.stepOptions}>
                  {steps.map((option, index) => (
                    <label key={option.id}>
                      <input
                        className="sr-only"
                        type="radio"
                        name="consultation-step"
                        checked={step.id === option.id}
                        onChange={() => {
                          setPlaying(false);
                          setStepIndex(index);
                        }}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className={styles.stepDescription} aria-live={playing ? "off" : "polite"}>{step.description}</p>
              <button type="button" className={styles.playButton} onClick={togglePlayback}>
                <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
                {playing ? "Pause walkthrough" : "Play walkthrough"}
              </button>
            </div>
            <figure className={styles.previewFigure}>
              <div className={styles.previewPhone}><DemoScreen screen={step.id} motion="interactive" /></div>
              <figcaption>Screen recreation using fictional demo data</figcaption>
            </figure>
          </div>
          <div className={styles.previewJump}>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setPlaying(false);
                overviewRef.current?.focus({ preventScroll: true });
                overviewRef.current?.scrollIntoView({ block: "start" });
              }}
            >
              Skip to overview <span aria-hidden="true">↓</span>
            </button>
          </div>
          <section ref={overviewRef} className={styles.previewOverview} aria-labelledby="preview-overview" tabIndex={-1}>
            <h3 id="preview-overview">Project overview</h3>
            <p>A doctor checking notes or searching for a medicine on a phone can lose sight of the person they’re talking to. The design gives the video call a compact state, so the doctor can work and keep the patient in view.</p>
            <dl>
              <dt>Product</dt><dd>Mobile workspace for remote consultations</dd>
              <dt>Scope</dt><dd>Consultation, patient history, prescription, and design system</dd>
            </dl>
            <Link href={studyHref} className={styles.primaryLink}>Read the full case study</Link>
          </section>
        </div>
      </dialog>
    </>
  );
}
