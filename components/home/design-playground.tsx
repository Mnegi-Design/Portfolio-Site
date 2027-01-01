"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { HueHunt } from "./hue-hunt";
import { GradientShuffle } from "./gradient-shuffle";
import { PixelPerfect } from "./pixel-perfect";
import { DailyChallenge } from "./daily-challenge";
import { DesignerCard } from "./designer-card";
import { pixelModes, switchMode } from "./pixel-ui";
import styles from "./design-playground.module.css";

// Measure pulls in button widths so the same gesture works on narrow screens.
function useHorizontalPull(onRelease: (distance: number) => void, onTap: () => void) {
  const drag = useRef<{ id: number; start: number; width: number } | null>(null);
  const skipClick = useRef(false);
  const [pull, setPull] = useState(0);

  function distance(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active) return 0;
    return Math.max(-1, Math.min(1, (event.clientX - active.start) / active.width));
  }

  function reset() {
    drag.current = null;
    setPull(0);
  }

  return {
    style: { "--pull": pull } as CSSProperties,
    "data-pulling": pull !== 0,
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (!event.isPrimary || event.button !== 0 || drag.current) return;
      skipClick.current = false;
      drag.current = { id: event.pointerId, start: event.clientX, width: event.currentTarget.offsetWidth };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id === event.pointerId) setPull(distance(event));
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id !== event.pointerId) return;
      const offset = distance(event);
      reset();
      skipClick.current = Math.abs(offset) > .035;
      if (skipClick.current) onRelease(offset);
    },
    onPointerCancel(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id === event.pointerId) reset();
    },
    onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id === event.pointerId) reset();
    },
    onClick(event: MouseEvent<HTMLButtonElement>) {
      if (!skipClick.current || event.detail === 0) onTap();
    },
  };
}

function Caption({ title, hint }: { title: string; hint: string }) {
  return <figcaption className={styles.caption}><strong>{title}</strong><span>{hint}</span></figcaption>;
}

function ElasticButton() {
  const [pulse, setPulse] = useState(0);
  const gesture = useHorizontalPull(() => setPulse(0), () => setPulse(count => count + 1));

  return (
    <figure>
      <div className={`${styles.stage} ${styles.elastic}`}>
        <button type="button" className={styles.pull} {...gesture} aria-label="Pull me to stretch the button">
          <span className={styles.band}>
            <span key={pulse} className={pulse ? styles.pulse : undefined}>
              Pull me
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5" />
              </svg>
            </span>
          </span>
        </button>
      </div>
      <Caption title="Elastic button" hint="Pull sideways or tap" />
    </figure>
  );
}

function LiquidSwitch() {
  const [night, setNight] = useState(false);
  return (
    <figure>
      <div className={`${styles.stage} ${styles.sky}`} data-night={night}>
        <button type="button" className={styles.switch} role="switch" aria-label="Night sky" aria-checked={night} onClick={() => setNight(!night)}>
          <span className={styles.stars} />
          <span className={styles.clouds} />
          <span className={styles.orb} />
        </button>
      </div>
      <Caption title="Liquid switch" hint={night ? "Tap for day" : "Tap for night"} />
    </figure>
  );
}

function VariableType() {
  const [weight, setWeight] = useState(680);
  return (
    <figure>
      <div className={`${styles.stage} ${styles.type}`}>
        <span className={styles.specimen} style={{ fontWeight: weight }}>Play</span>
        <label className={styles.weight}>
          <span aria-hidden="true">A</span>
          <input type="range" aria-label="Type weight" min="100" max="900" value={weight}
            onChange={event => setWeight(event.currentTarget.valueAsNumber)} />
          <span aria-hidden="true">A</span>
        </label>
      </div>
      <Caption title="Variable type" hint={`Weight ${weight}`} />
    </figure>
  );
}

const prints = [
  { src: "/images/about/manohar-mountain-village.jpg", caption: "In the hills" },
  { src: "/images/about/manohar-hiking.jpg", caption: "On the trail" },
  { src: "/images/about/tehri-uttarakhand.webp", caption: "Back home" },
];

function PhotoStack() {
  const [front, setFront] = useState(0);
  const [release, setRelease] = useState<number | null>(null);

  function shuffle(offset: number) {
    setRelease(offset);
    setFront(index => (index + 1) % prints.length);
  }

  const gesture = useHorizontalPull(offset => {
    if (Math.abs(offset) >= .18) shuffle(offset);
  }, () => shuffle(0));

  return (
    <figure>
      <div className={`${styles.stage} ${styles.photos}`}>
        <button type="button" className={styles.stack} {...gesture} aria-label="Show next photograph">
          {prints.map((print, index) => {
            const depth = (index - front + prints.length) % prints.length;
            const exiting = depth === prints.length - 1 && release !== null;
            return (
              <span key={print.src} className={styles.print} data-depth={depth} aria-hidden="true"
                data-exiting={exiting}
                style={exiting ? { "--release": release, "--direction": release < 0 ? -1 : 1 } as CSSProperties : undefined}>
                <span className={styles.picture}>
                  <Image src={print.src} alt="" fill sizes="220px" draggable={false} />
                </span>
                {print.caption}
              </span>
            );
          })}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{prints[front].caption}, {front + 1} of {prints.length}</span>
      <Caption title="Photo stack" hint="Swipe or tap" />
    </figure>
  );
}

const plans = ["Morning hike", "Sketch the hills", "Call home"];

function MiniInterface() {
  const [dark, setDark] = useState(false);
  return (
    <figure>
      <div className={`${styles.stage} ${styles.interface}`} data-dark={dark}>
        <div className={styles.list}>
          <div className={styles.listHeader}>
            <h3>Weekend plans</h3>
            <button type="button" aria-label="Dark mode for weekend plans" aria-pressed={dark} onClick={() => setDark(!dark)}>
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
                {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> :
                  <path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z" />}
              </svg>
            </button>
          </div>
          {plans.map((plan, index) => (
            <label key={plan}>
              <input type="checkbox" defaultChecked={index === 0} />
              <span>{plan}</span>
            </label>
          ))}
        </div>
      </div>
      <Caption title="Mini checklist" hint="Switch themes or tick a task" />
    </figure>
  );
}

function subscribeToMode(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

const modes = [
  { id: "hue-hunt", label: "Hue Hunt", icon: styles.tilesIcon, Game: HueHunt },
  { id: "gradient-shuffle", label: "Gradient Shuffle", icon: styles.gradientIcon, Game: GradientShuffle },
  { id: "pixel-perfect", label: "Pixel Perfect", icon: styles.pixelIcon, Game: PixelPerfect },
  { id: "daily-challenge", label: "Daily", icon: styles.dailyIcon, Game: DailyChallenge },
];

function Games({ paused }: { paused: boolean }) {
  const hash = useSyncExternalStore(subscribeToMode, () => location.hash, () => "");
  const pixelMode = pixelModes.find(mode => hash === "#" + mode.id);
  const selectedId = pixelMode ? "pixel-perfect" : hash.slice(1);
  const selected = modes.find(mode => mode.id === selectedId) ?? modes[0];

  return (
    <div className={styles.games}>
      {modes.map(({ id }) => <span key={id} className={styles.anchor} id={id} aria-hidden="true" />)}
      {pixelModes.slice(1).map(({ id }) => <span key={id} className={styles.anchor} id={id} aria-hidden="true" />)}
      <nav className={styles.modes} aria-label="Game mode" data-mode={selected.id}>
        {modes.map(mode => (
          <a key={mode.id} href={"#" + mode.id} onClick={switchMode} aria-current={mode === selected ? "location" : undefined}>
            <i className={mode.icon} aria-hidden="true" />{mode.label}
          </a>
        ))}
      </nav>
      {modes.map(({ id, Game }) => (
        <div key={id} hidden={id !== selected.id}><Game active={!paused && id === selected.id} mode={pixelMode?.id} /></div>
      ))}
    </div>
  );
}

export function DesignPlayground() {
  const [viewingCard, setViewingCard] = useState(false);
  return (
    <section className={`page-shell ${styles.playground}`} id="design-playground" aria-labelledby="playground-title">
      <h2 id="playground-title">Design <em>playground.</em></h2>
      <Games paused={viewingCard} />
      <DesignerCard onOpenChange={setViewingCard} />
      <div className={styles.experiments}>
        <ElasticButton />
        <LiquidSwitch />
        <VariableType />
        <PhotoStack />
        <MiniInterface />
      </div>
    </section>
  );
}
