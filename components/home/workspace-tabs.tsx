"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { personalFilm } from "@/lib/home";
import { MountainMark } from "./mountain-mark";
import styles from "./workspace-tabs.module.css";

const tabs = [
  { id: "desk", label: "Design desk" },
  { id: "hills", label: "From the hills" },
  { id: "film", label: "Personal film" },
] as const;

const photos = [
  {
    title: "Sinjal, Tehri",
    src: "/images/about/tehri-uttarakhand.webp",
    alt: "A blue house among green hills in Sinjal, Tehri",
    note: "The hills I still call home.",
  },
  {
    title: "A wider view",
    src: "/images/about/manohar-mountain-view.jpg",
    alt: "Manohar on a rocky viewpoint overlooking the mountains",
    note: "My kind of perspective.",
  },
  {
    title: "On the trail",
    src: "/images/about/manohar-hiking.jpg",
    alt: "Manohar with a hiking backpack, giving two thumbs up on a mountain trail",
    note: "A little closer to the mountains. A little more myself.",
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

type Board = {
  slug: string;
  title: string;
  note: string;
  cover: ReactNode;
};

export function WorkspaceTabs({ boards }: { boards: Board[] }) {
  const id = useId();
  const [activeTab, setActiveTab] = useState<TabId>("desk");
  const [boardIndex, setBoardIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const video = useRef<HTMLVideoElement>(null);
  const board = boards[boardIndex];
  const photo = photos[photoIndex];

  function activateTab(tab: TabId) {
    if (tab !== "film") video.current?.pause();
    setActiveTab(tab);
  }

  function selectTabWithKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;

    switch (event.key) {
      case "ArrowLeft": nextIndex = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": nextIndex = (index + 1) % tabs.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = tabs.length - 1; break;
      default: return;
    }

    event.preventDefault();
    activateTab(tabs[nextIndex].id);
    tabButtons.current[nextIndex]?.focus();
  }

  if (!board) return null;

  return (
    <section className={`page-shell ${styles.workspace}`} id="workspace" aria-labelledby={`${id}-title`} tabIndex={-1}>
      <h2 id={`${id}-title`}>Inside my <em>workspace.</em></h2>

      <div className={styles.window}>
        <div className={styles.tabBar}>
          <div className={styles.brand}><MountainMark /><span>M.Design</span></div>
          <div className={styles.tabList} role="tablist" aria-label="Workspace views">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                ref={(element) => { tabButtons.current[index] = element; }}
                type="button"
                role="tab"
                id={`${id}-tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls={`${id}-panel-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => activateTab(tab.id)}
                onKeyDown={(event) => selectTabWithKey(event, index)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" id={`${id}-panel-desk`} aria-labelledby={`${id}-tab-desk`} hidden={activeTab !== "desk"}>
          <div className={styles.desk}>
            <div className={styles.canvas}>
              <div className={styles.canvasHeading}>
                <h3>Project boards</h3>
                <p>Select a board to see the design behind it.</p>
              </div>
              <div className={styles.boards} role="group" aria-label="Select a project board">
                {boards.map((item, index) => (
                  <div className={styles.board} key={item.slug}>
                    <div className={styles.boardArt} aria-hidden="true">{item.cover}</div>
                    <button
                      className={styles.boardButton}
                      type="button"
                      aria-pressed={boardIndex === index}
                      onClick={() => setBoardIndex(index)}
                    >
                      {item.title}
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.inspector}>
              <p className={styles.label}>Design note</p>
              <div aria-live="polite" aria-atomic="true">
                <div className={styles.boardNote} key={board.slug}>
                  <h3>{board.title}</h3>
                  <p>{board.note}</p>
                </div>
                <Link className={styles.studyLink} href={`/work/${board.slug}`}>Read the case study <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
          </div>
        </div>

        <div role="tabpanel" id={`${id}-panel-hills`} aria-labelledby={`${id}-tab-hills`} hidden={activeTab !== "hills"}>
          {activeTab === "hills" && (
            <div className={styles.hills}>
              <figure className={styles.photo}>
                <div className={styles.photoImage}>
                  <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 85vw, 640px" />
                </div>
                <figcaption aria-live="polite">{photo.note}</figcaption>
              </figure>
              <div className={styles.photoControls}>
                <h3>Places I return to.</h3>
                <div role="group" aria-label="Choose a photo" className={styles.photoList}>
                  {photos.map((item, index) => (
                    <button key={item.src} type="button" aria-pressed={photoIndex === index} onClick={() => setPhotoIndex(index)}>
                      <span className={styles.thumb}><Image src={item.src} alt="" fill sizes="56px" /></span>
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div role="tabpanel" id={`${id}-panel-film`} aria-labelledby={`${id}-tab-film`} hidden={activeTab !== "film"}>
          <div className={styles.film}>
            <video
              ref={video}
              aria-label="Manohar’s life beyond design"
              src={personalFilm.src}
              poster={personalFilm.poster}
              width={720}
              height={1280}
              preload="none"
              playsInline
              muted
              controls
            />
            <div>
              <h3>A little bit of life outside design.</h3>
              <p>Places, people, and small moments away from the desk.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
