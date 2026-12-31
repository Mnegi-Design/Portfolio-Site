import type { MouseEvent, ReactNode } from "react";
import game from "./hue-hunt.module.css";
import styles from "./pixel-perfect.module.css";

const shapes = {
  flower: "M50 18C64 -12 112 14 82 50C112 81 69 112 50 82C30 112 -12 81 18 50C-12 16 34 -12 50 18Z",
  arch: "M5 95V50a45 45 0 0 1 90 0v45H65V50a15 15 0 0 0-30 0v45Z",
  spark: "M50 0Q56 44 100 50Q56 56 50 100Q44 56 0 50Q44 44 50 0",
  ring: "M50 3a47 47 0 1 1 0 94a47 47 0 1 1 0-94M50 31a19 19 0 1 0 0 38a19 19 0 1 0 0-38",
  steps: "M4 96V65H35V35H65V4H96V96Z",
  sun: "M37 0H63V23L82 5L98 23L79 38H100V62H79L98 78L82 95L63 77V100H37V77L18 95L2 78L21 62H0V38H21L2 23L18 5L37 23Z",
  leaf: "M4 96V70Q4 4 70 4H96V30Q96 96 30 96Z",
  cross: "M34 3H66V34H97V66H66V97H34V66H3V34H34Z",
};
export type Shape = keyof typeof shapes;

export function Mark({ shape, change }: { shape: Shape; change?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" style={{ transform: change }}>
      <path fill="currentColor" fillRule="evenodd" d={shapes[shape]} />
    </svg>
  );
}

export function Eye({ happy }: { happy: boolean }) {
  return (
    <svg className={styles.eye} viewBox="0 0 148 122" aria-hidden="true">
      <path fill="#ffbe35" stroke="#fffdf6" strokeWidth="5" strokeLinejoin="round"
        d="M9 50 32 43 20 18 50 29 55 5 75 25 96 6 99 32 130 23 118 48 143 59 116 70 132 98 99 88 96 116 74 96 51 115 48 90 18 100 30 73 5 66 23 56Z" />
      {happy ? <path d="M38 66Q74 21 110 66" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/> :
        <g><path fill="#fffdf6" d="M27 60Q74 0 121 60Q74 120 27 60" />
          <circle cx="74" cy="60" r="26" fill="currentColor" />
          <circle cx="83" cy="50" r="7" fill="#fffdf6" />
        </g>}
    </svg>
  );
}

// Keep a shareable URL without scrolling the controls out from under a finger.
export function switchMode(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const oldURL = location.href;
  history.replaceState(null, "", event.currentTarget.href);
  window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: location.href }));
}

export const pixelModes = [
  { id: "pixel-perfect", title: "Spot the odd one", help: "Spot the one shape that’s out of place, tilted or the wrong size." },
  { id: "snap-to-perfect", title: "Snap to Perfect", help: "Drag the orange shape into the gap. Release to see how close you got." },
  { id: "perfect-rotation", title: "Perfect Rotation", help: "Turn the orange shape to match the others. Flick to spin, tap to stop or hold to fine-tune." },
] as const;
export type PixelMode = typeof pixelModes[number]["id"];

const rotationHelp = {
  "memory-rotation": "Remember the angle for 3 seconds. Then turn the orange shape to match it from memory.",
  "moving-target": "Match the spinning shapes and lock in within 2° for a perfect hit. Watch for reversals!",
  blitz: "Match as many angles as you can in 30 seconds. Get within 2° to earn an extra second.",
};

export function PixelIntro({ mode, happy, target, children, variant }: {
  mode: PixelMode; happy: boolean; target: string | null; children: ReactNode; variant?: keyof typeof rotationHelp;
}) {
  return (
    <div className={game.intro}>
      <Eye happy={happy} />
      <div>
        <h3 id={(variant ?? mode) + "-title"}>Pixel <em>perfect.</em></h3>
        <p>{variant ? rotationHelp[variant] : pixelModes.find(item => item.id === mode)?.help}</p>
        {target && <span role="status" className={game.target}>🏁 {target}</span>}
      </div>
      <nav className={styles.variants} aria-label="Pixel Perfect mode">
        {pixelModes.map(item => (
          <a key={item.id} href={"#" + item.id} onClick={switchMode}
            aria-current={mode === item.id ? "location" : undefined}>{item.title}</a>
        ))}
      </nav>
      {children}
    </div>
  );
}
