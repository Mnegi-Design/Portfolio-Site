"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./home.module.css";

const photos = [
  {
    id: "portrait",
    src: "/images/about/manohar-portrait.jpg",
    alt: "Manohar looking toward the sun in a red sweater",
    caption: "A little about me",
    sizes: "(max-width: 699px) 53vw, 30vw",
  },
  {
    id: "village",
    src: "/images/about/manohar-mountain-village.jpg",
    alt: "Manohar in the sunshine above terraced fields and a mountain village",
    caption: "Among the hills",
    sizes: "(max-width: 699px) 35vw, 18vw",
  },
  {
    id: "mountains",
    src: "/images/about/manohar-mountain-view.jpg",
    alt: "Manohar at a rocky viewpoint overlooking the mountains",
    caption: "Beyond the screen",
    sizes: "(max-width: 699px) 45vw, 23vw",
  },
] as const;

export function HeroPhotos() {
  const [active, setActive] = useState<(typeof photos)[number]["id"] | null>(null);

  return (
    <div
      className={styles.photos}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
    >
      {photos.map((photo) => (
        <button
          key={photo.id}
          type="button"
          className={styles[photo.id]}
          aria-pressed={active === photo.id}
          onClick={() => setActive(active === photo.id ? null : photo.id)}
        >
          <span className={styles.photoImage}>
            <Image src={photo.src} alt={photo.alt} fill sizes={photo.sizes} preload={photo.id === "portrait"} />
          </span>
          <span className={styles.photoCaption}>{photo.caption}</span>
        </button>
      ))}
    </div>
  );
}
