"use client";

import Image from "next/image";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { PersonalVideo } from "./personal-film";
import styles from "./personal-home.module.css";

const photos = [
  {
    id: "rootsPhoto",
    src: "/images/about/tehri-uttarakhand.webp",
    alt: "A blue house nestled among green hills",
    caption: "Where I belong",
    location: "Tehri, Uttarakhand",
    memory: "The hills I still call home.",
    sizes: "(max-width: 760px) min(48vw, 287px), min(24vw, 345px)",
  },
  {
    id: "portrait",
    src: "/images/about/manohar-portrait.jpg",
    alt: "Manohar looking toward the sun in a red sweater",
    caption: "Hello, I’m Manohar",
    memory: "A face to go with the work. Hello!",
    sizes: "(max-width: 760px) 36vw, min(20vw, 280px)",
  },
  {
    id: "workPhoto",
    src: "/images/about/manohar-at-work.webp",
    alt: "Manohar at his desk with a design system open on his monitor",
    caption: "At my desk",
    memory: "Where the small details come together.",
    sizes: "(max-width: 760px) 47vw, min(25vw, 360px)",
  },
] as const;

type PhotoId = (typeof photos)[number]["id"];
type FrameId = PhotoId | "heroFilm";
type Point = { x: number; y: number };
type Bounds = { left: number; right: number; top: number; bottom: number };
type Drag = { frame: FrameId; pointer: number; start: Point; origin: Point; width: number; bounds: Bounds; moved: boolean };

const origin = { x: 0, y: 0 };
const arrows: Record<string, Point | undefined> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

function frameBounds(area: DOMRect, frame: DOMRect): Bounds {
  const margin = 4;
  return {
    left: Math.min(0, area.left - frame.left + margin),
    right: Math.max(0, area.right - frame.right - margin),
    top: Math.min(0, area.top - frame.top + margin),
    bottom: Math.max(0, area.bottom - frame.bottom - margin),
  };
}

function offsetFrame(position: Point, delta: Point, bounds: Bounds, width: number): Point {
  return {
    x: position.x + Math.max(bounds.left, Math.min(delta.x, bounds.right)) / width * 100,
    y: position.y + Math.max(bounds.top, Math.min(delta.y, bounds.bottom)) / width * 100,
  };
}

export function HeroPhotos() {
  const [active, setActive] = useState<PhotoId | null>(null);
  const [front, setFront] = useState<FrameId | null>(null);
  const [dragging, setDragging] = useState<FrameId | null>(null);
  const [positions, setPositions] = useState<Partial<Record<FrameId, Point>>>({});
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const skipClick = useRef<FrameId | null>(null);
  const instructionsId = useId();

  function moveFrame(frame: FrameId, position: Point) {
    setPositions((current) => ({ ...current, [frame]: position }));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current || !(event.target instanceof Element)) return;

    const card = event.target.closest<HTMLElement>("[data-frame]");
    const frame = card?.dataset.frame as FrameId | undefined;
    const area = event.currentTarget.getBoundingClientRect();
    if (!card || !frame || !area.width) return;

    skipClick.current = null;
    drag.current = {
      frame,
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: positions[frame] ?? origin,
      width: area.width,
      bounds: frameBounds(area, card.getBoundingClientRect()),
      moved: false,
    };
    const captureTarget = event.target.closest("button") ?? card;
    captureTarget.setPointerCapture(event.pointerId);
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;

    const delta = { x: event.clientX - current.start.x, y: event.clientY - current.start.y };
    if (!current.moved) {
      if (Math.hypot(delta.x, delta.y) < 5) return;

      current.moved = true;
      setDragging(current.frame);
      setFront(current.frame);
    }

    moveFrame(current.frame, offsetFrame(current.origin, delta, current.bounds, current.width));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;

    if (current.moved) skipClick.current = current.frame;
    drag.current = null;
    setDragging(null);
  }

  function moveWithKeys(frame: FrameId, event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Home") {
      event.preventDefault();
      moveFrame(frame, origin);
      return;
    }

    const direction = arrows[event.key];
    const card = event.currentTarget.closest("[data-frame]");
    if (!direction || !card || !stage.current) return;

    event.preventDefault();
    const area = stage.current.getBoundingClientRect();
    const distance = event.shiftKey ? 24 : 8;
    const delta = { x: direction.x * distance, y: direction.y * distance };
    setFront(frame);
    moveFrame(frame, offsetFrame(positions[frame] ?? origin, delta, frameBounds(area, card.getBoundingClientRect()), area.width));
  }

  function frameProps(frame: FrameId) {
    const position = positions[frame] ?? origin;
    return {
      "data-frame": frame,
      "data-front": (dragging ?? front) === frame,
      "data-dragging": dragging === frame,
      className: `${styles.photoFrame} ${styles[frame]}`,
      style: { "--frame-x": `${position.x}cqi`, "--frame-y": `${position.y}cqi` } as CSSProperties,
    };
  }

  const moved = Object.values(positions).some(({ x, y }) => x !== 0 || y !== 0);

  return (
    <div
      className={styles.photos}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
    >
      <div
        className={styles.photoStage}
        ref={stage}
        onPointerDown={startDrag}
        onPointerMove={updateDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        {photos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            {...frameProps(photo.id)}
            aria-describedby={instructionsId}
            aria-pressed={active === photo.id}
            onKeyDown={(event) => moveWithKeys(photo.id, event)}
            onClick={(event) => {
              if (event.detail && skipClick.current === photo.id) return;

              setFront(photo.id);
              setActive(active === photo.id ? null : photo.id);
            }}
          >
            <span className={styles.photoImage}>
              <Image src={photo.src} alt={photo.alt} fill sizes={photo.sizes} preload={photo.id === "portrait"} draggable={false} />
            </span>
            <span className={styles.photoCaption}>
              {photo.caption}
              {"location" in photo && <span className={styles.photoLocation}>{photo.location}</span>}
            </span>
          </button>
        ))}
        <figure {...frameProps("heroFilm")}>
          <PersonalVideo loop />
          <figcaption>
            <button
              type="button"
              className={styles.filmHandle}
              aria-label="Move the video frame"
              aria-describedby={instructionsId}
              onKeyDown={(event) => moveWithKeys("heroFilm", event)}
              onClick={() => setFront("heroFilm")}
            >
              <span className={styles.photoCaption}>A little bit of everything about me</span>
              <svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18" fill="currentColor">
                <circle cx="3" cy="3" r="1.3" /><circle cx="9" cy="3" r="1.3" />
                <circle cx="3" cy="9" r="1.3" /><circle cx="9" cy="9" r="1.3" />
                <circle cx="3" cy="15" r="1.3" /><circle cx="9" cy="15" r="1.3" />
              </svg>
            </button>
          </figcaption>
        </figure>
      </div>
      <p id={instructionsId} className="sr-only">Use arrow keys to move this frame, or Home to put it back.</p>
      <div className={styles.photoActions}>
        <p aria-live="polite">{photos.find(photo => photo.id === active)?.memory}</p>
        {moved && (
          <button type="button" onClick={() => {
            setPositions({});
            setFront(null);
            stage.current?.querySelector("button")?.focus({ preventScroll: true });
          }}>Reset frames</button>
        )}
      </div>
    </div>
  );
}
