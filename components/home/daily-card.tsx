"use client";

import { useEffect, useRef, useState } from "react";
import { dailyResult, maxDailyScore } from "./daily-rules";
import { stages } from "./daily-stages";
import { ShareChallenge } from "./share-challenge";
import styles from "./daily-challenge.module.css";

type CardProps = { scores: number[]; day: string; date: string; streak: number };

function draw(canvas: HTMLCanvasElement, scores: number[], date: string, streak: number) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  const result = dailyResult(scores);
  const ink = "#193c31", paper = "#fffaec", gold = "#ffcf50";
  function box(x: number, y: number, width: number, height: number, radius: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }
  function text(label: string, x: number, y: number, size: number, color = ink, weight = 570, max = 980) {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + 'px "Work Sans Variable", Arial, sans-serif';
    ctx.fillText(label, x, y, max);
  }
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textAlign = "center";
  stages.forEach(({ color }, i) => box(135 * i, 0, 135, 26, 0, color));
  text("Designer’s Daily", 540, 152, 90, paper, 630);
  text(date.toUpperCase() + "    /    DESIGN PLAYGROUND", 540, 220, 34, "#cbe9cd");
  box(52, 277, 976, 950, 56, paper);
  // A scalloped sun medal echoes the little traveler on the map.
  ctx.save();
  ctx.translate(540, 389);
  ctx.rotate(-.13);
  ctx.fillStyle = gold;
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const r = i % 2 ? 105 : 137;
    ctx.lineTo(r * Math.cos(i * Math.PI / 16), r * Math.sin(i * Math.PI / 16));
  }
  ctx.closePath();
  ctx.fill();
  box(-40, -34, 17, 38, 9, ink);
  box(23, -34, 17, 38, 9, ink);
  ctx.beginPath();
  ctx.arc(0, 5, 42, .5, Math.PI - .5);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
  text(result.title, 540, 584, 59, "#843951");
  text(result.total + " pts", 540, 717, 142, ink, 660);
  text(result.perfect + " perfect   ·   " + result.longest + " best streak", 540, 785, 43);
  result.awards.forEach((points, i) => {
    const x = 207 + i % 4 * 222;
    const y = 842 + Math.floor(i / 4) * 174;
    box(x - 99, y, 198, 150, 28, scores[i] === 200 ? "#ccebc6" : scores[i] ? "#ffe5a4" : "#ede5de");
    box(x - 76, y + 17, 152, 11, 6, stages[i].color);
    text("+" + points, x, y + 86, 55);
    text(["Hue", "Gradient", "Pixel", "Snap", "Rotation", "Memory", "Moving", "Blitz"][i], x, y + 127, 33);
  });
  text(streak ? streak + "-day streak    /    Can you beat me?" : "Eight games. Can you beat me?", 540, 1307, 43, paper);
}

export function DailyCard({ scores, day, date, streak }: CardProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File>();
  const [failed, setFailed] = useState(false);
  const result = dailyResult(scores);
  const squares = scores.map(base => base === 200 ? "🟩" : base ? "🟨" : "⬜");
  const text = [
    "☀️ Designer’s Daily · " + date,
    squares.slice(0, 4).join("") + "\n" + squares.slice(4).join(""),
    result.title + " · " + result.total + " pts · " + result.perfect + " perfect" + (streak ? " · 🔥 " + streak + "-day streak" : ""),
    result.total === maxDailyScore ? "Can you match my perfect run?" : "Can you beat my score on the same puzzles?",
  ].join("\n");

  // Render once, before the user gesture required for mobile file sharing.
  useEffect(() => {
    let canceled = false;
    async function prepare() {
      await document.fonts.ready;
      const node = canvas.current;
      if (canceled || !node) return;
      draw(node, scores, date, streak);
      node.toBlob(blob => {
        if (canceled) return;
        if (blob) setFile(new File([blob], "design-daily-" + day + ".png", { type: "image/png" }));
        else setFailed(true);
      }, "image/png");
    }
    prepare().catch(() => { if (!canceled) setFailed(true); });
    return () => { canceled = true; };
  }, [scores, date, day, streak]);

  function download() {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return <>
    <canvas ref={canvas} className={styles.card} width="1080" height="1350" hidden={failed}
      role="img" aria-label={result.title + ". " + result.perfect + " perfect stages. Best streak " + result.longest + "."} />
    <div className={styles.download}>
      {failed ? "Card unavailable. You can still share your score." :
        <button type="button" onClick={download} disabled={!file}>{file ? "↓ Download card" : "Making your card…"}</button>}
      <details>
        <summary>Score details</summary>
        <ol>
          {result.awards.map((award, i) => <li key={i}>
            <i style={{ background: stages[i].color }} />{stages[i].name}
            <b>{award > 200 && (award / 200) + "× · "}+{award}</b>
          </li>)}
        </ol>
      </details>
    </div>
    {file || failed ? <ShareChallenge title="Designer’s Daily Challenge" text={text} file={file}
      href={"?daily=" + day + "&score=" + result.total + "&v=2#daily-challenge"} /> :
      <span role="status">Preparing challenge…</span>}
  </>;
}
