import { useState } from "react";
import { dailyResult } from "./daily-rules";
import { stages } from "./daily-stages";
import styles from "./daily-challenge.module.css";

const stops = [[40, 177], [143, 174], [262, 173], [231, 107], [90, 112], [48, 43], [153, 45], [271, 42]];
const path = "M40 177 Q90 152 143 174 T262 173 C298 152 287 97 231 107 S147 126 90 112 S6 59 48 43 S102 38 153 45 S229 24 271 42";

export function Journey({ scores }: { scores: number[] }) {
  const [peek, setPeek] = useState<{ step: number; index: number }>();
  const step = Math.min(scores.length, stages.length - 1);
  const selected = peek?.step === step ? peek.index : step;
  const awards = dailyResult(scores).awards;

  return <div className={styles.journey}>
    <div className={styles.trail} role="group" aria-label="Preview the eight checkpoints">
      <svg viewBox="0 0 320 215" aria-hidden="true">
        <rect width="320" height="215" fill="#c7e9fa" />
        <g fill="#fffdf5">
          <path d="M-8 63q0-17 16-13 12-30 30 0 19-3 19 13M175 28q0-12 14-10 10-26 28 0 17-1 17 10" />
        </g>
        <path fill="#9cc6ac" d="M0 86Q63 7 123 90Q154 131 205 68Q266 3 320 66V215H0" />
        <path fill="#c3de92" d="M0 59Q50 56 106 89T220 105T320 76V215H0" />
        <path fill="#87ba88" d="M0 163Q112 94 200 146T320 112V215H0" />
        <path fill="#609b78" d="M0 179Q59 180 116 201T228 192T320 179V215H0" />
        <path d={path} stroke="#ffefc5" strokeWidth="17" fill="none" strokeLinecap="round" />
        <path d={path} stroke="#b88b56" strokeWidth="2" strokeDasharray="3 6" fill="none" strokeLinecap="round" />
        {[ [20,119], [34,126], [180,87], [202,82], [302,162], [95,198] ].map(([x,y], i) =>
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <path d="M0 0v-12" stroke="#6c5032" strokeWidth="3" />
            <path d="M-11-5 0-33 11-5Z" fill={i % 2 ? "#39745a" : "#24503e"} />
          </g>)}
        <path d="M271 41V9" stroke="#293f34" strokeWidth="3" />
        <path d="M272 8h24l-7 7 7 7h-24Z" fill="#ec6346" />
        <g fill="#fff8b6">
          <path d="M63 134l2 5 5 2-5 2-2 6-2-6-5-2 5-2ZM205 142l3 6 6 2-6 2-3 7-2-7-6-2 6-2Z" />
        </g>
      </svg>
      {stops.map(([x, y], i) => (
        <button key={i} type="button" aria-label={"Preview " + stages[i].name} aria-pressed={selected === i}
          aria-current={i === step ? "step" : undefined} onClick={() => setPeek(i === selected ? undefined : { step, index: i })}
          style={{ left: x / 3.2 + "%", top: y / 2.15 + "%" }}>
          <span style={{ background: i < scores.length ? stages[i].color : undefined }}>
            {i < scores.length ? "✓" : i + 1}
          </span>
        </button>
      ))}
      <svg className={styles.traveler} viewBox="0 0 60 60" aria-hidden="true"
        style={{ left: stops[step][0] / 3.2 + "%", top: stops[step][1] / 2.15 + "%" }}>
        <path d="m30 2 7 10 12-2-1 12 10 8-10 7 2 13-13-2-7 10-7-10-13 2 2-13-10-7 10-8-2-12 13 2Z"
          stroke="#fffdf5" strokeWidth="3" strokeLinejoin="round" fill="#ffc035" />
        <path d="M23 24v5m14-5v5m-14 6q7 9 14 0" fill="none" stroke="#203d32" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </div>
    <div className={styles.preview} aria-live="polite">
      <strong>{selected + 1}. {stages[selected].name}</strong>
      <p>{selected < scores.length ? "+" + awards[selected] + " points · " + (scores[selected] === 200 ? "Perfect!" : "Complete") : stages[selected].help}</p>
    </div>
  </div>;
}
