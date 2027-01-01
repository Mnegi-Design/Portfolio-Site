"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { designerProfile, readScores, subscribeToScores, type Profile } from "./designer-profile";
import { drawCard } from "./designer-art";
import styles from "./designer-card.module.css";

function Deck() {
  return (
    <svg className={styles.deck} viewBox="0 0 140 110" aria-hidden="true">
      <g stroke="#fffaf0" strokeWidth="3">
        <rect x="13" y="14" width="65" height="84" rx="8" fill="#ff8469" transform="rotate(-16 46 56)" />
        <rect x="61" y="12" width="65" height="84" rx="8" fill="#ad9cf1" transform="rotate(15 94 54)" />
        <rect x="36" y="8" width="68" height="90" rx="8" fill="#ffcf55" />
      </g>
      <path d="m70 21 6 13 13-5-5 13 13 6-13 6 5 13-13-5-6 13-6-13-13 5 5-13-13-6 13-6-5-13 13 5Z" fill="#203d32" />
      <path d="M51 48q19-22 38 0-19 22-38 0" fill="#fffaf0" />
      <circle cx="70" cy="48" r="8" fill="#203d32" />
      <circle cx="73" cy="45" r="2.5" fill="white" />
      <path d="M53 84h34" stroke="#203d32" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function ActionIcon({ share = false }: { share?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={share ? "M12 15V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2" : "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"} />
    </svg>
  );
}

type Asset = { url: string; file: File; name: string; canSend: boolean };

function CardEditor({ profile, close }: { profile: Profile; close: () => void }) {
  const [input, setInput] = useState("");
  const name = input.trim().replace(/\s+/g, " ");
  const [asset, setAsset] = useState<Asset | null>(null);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const ready = asset && asset.name === name && !failed;
  const highlights = profile.results.slice(0, 3).map(r => r.label + " · " + r.value + " " + r.unit);
  const text = [(name ? name + " is" : "I’m") + " the " + profile.title + " in M.Design’s Design Playground!",
    ...highlights, "What’s your designer type?"].join("\n");
  const link = new URL(location.pathname + "#design-playground", location.origin).href;

  // Prepare the file before the tap. Mobile share sheets require a live user gesture.
  useEffect(() => {
    let canceled = false;
    let url: string | undefined;
    async function prepare() {
      await document.fonts.ready;
      if (canceled) return;
      const canvas = document.createElement("canvas");
      drawCard(canvas, profile, name);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (canceled) return;
      if (!blob) throw new Error("Image export failed");
      const file = new File([blob], profile.title.toLowerCase().replaceAll(" ", "-") + ".png", { type: "image/png" });
      url = URL.createObjectURL(file);
      const canSend = typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] });
      setAsset({ url, file, name, canSend });
    }
    prepare().catch(() => { if (!canceled) setFailed(true); });
    return () => {
      canceled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [profile, name]);

  async function share() {
    if (!ready || busy) return;
    setBusy(true);
    setManual(false);
    setStatus("");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share(asset.canSend
          ? { files: [asset.file], title: "My designer card", text, url: link }
          : { title: "My designer card", text, url: link });
      } else {
        await navigator.clipboard.writeText(text + "\n" + link);
        setStatus("Result and playground link copied. Download the PNG to include your card.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setManual(true);
      setStatus("Download the image and copy the message below to share it.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.editor}>
      <header>
        <h3 id="card-title">Your designer card</h3>
        <button type="button" className={styles.close} onClick={close} aria-label="Close designer card">×</button>
      </header>
      <div className={styles.preview}>
        {asset && <Image unoptimized width={1080} height={1350} src={asset.url}
          alt={(name ? name + " · " : "") + "The " + profile.title + ". " + profile.line} />}
      </div>
      <div className={styles.options}>
        <p className={styles.reason}>{profile.reason}</p>
        <label className={styles.name}>
          Name on card <span>(optional)</span>
          <input type="text" maxLength={22} autoComplete="off" value={input} placeholder="Your name"
            onChange={event => {
              setInput(event.target.value);
              setStatus("");
              setManual(false);
              setFailed(false);
            }} />
        </label>
        <div className={styles.actions}>
          <a href={ready ? asset.url : undefined} download={asset?.file.name} aria-disabled={!ready}>
            <ActionIcon /> Download
          </a>
          <button type="button" disabled={!ready || busy} onClick={share}>
            <ActionIcon share /> {asset?.canSend ? "Share card" : typeof navigator.share === "function" ? "Share result" : "Copy result"}
          </button>
        </div>
        <p className={styles.hint} role="status">{failed ? "Couldn’t create the PNG. Close the card and try again." :
          status || (asset && !asset.canSend ? "Download the PNG for the image. The text result includes your title, scores and a link to play." :
            "1080 × 1350 PNG · Made on this device")}</p>
        {manual && <textarea readOnly aria-label="Your result and playground link" onFocus={event => event.target.select()} value={text + "\n" + link} />}
        <details className={styles.details}>
          <summary>How you earned it</summary>
          <p>We compare your personal bests on this browser. The card shows up to three highlights.</p>
          <ul>
            {profile.results.map(result => (
              <li key={result.id}>{result.label} <b>{result.value} {result.unit}</b></li>
            ))}
          </ul>
          <p>Points count towards each mode’s maximum. For Blitz the benchmark is 2,000 points. Gradient Shuffle rewards fewer moves, with 12 as the perfect run.</p>
          <p>Reach 90% in each of colour, detail and rotation to earn The Perfectionist.</p>
        </details>
      </div>
    </div>
  );
}

export function DesignerCard({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const scores = useSyncExternalStore(subscribeToScores, readScores, () => "{}");
  const profile = designerProfile(JSON.parse(scores));
  const [revealed, setRevealed] = useState<Profile | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!revealed || !dialog.current) return;
    const modal = dialog.current;
    modal.showModal();
    modal.scrollTop = 0;
  }, [revealed]);

  return (
    <div className={styles.banner}>
      <Deck />
      <div className={styles.caption}>
        <h3>Your designer <em>card.</em></h3>
        <p>{profile ? "Based on your best " + (profile.results.length === 1 ? "result so far." : "results across " + profile.results.length + " modes.") :
          "Finish a solo game to discover your designer type."}</p>
      </div>
      {profile ? (
        <button className={styles.reveal} type="button" aria-haspopup="dialog" onClick={() => {
          onOpenChange(true);
          setRevealed(profile);
        }}>
          Reveal my card <span aria-hidden="true">↗</span>
        </button>
      ) : <span className={styles.locked}>8 modes · 10 titles</span>}
      <dialog className={styles.dialog} ref={dialog} aria-labelledby="card-title" onClose={() => {
        setRevealed(null);
        onOpenChange(false);
      }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        {revealed && <CardEditor profile={revealed} close={() => dialog.current?.close()} />}
      </dialog>
    </div>
  );
}
