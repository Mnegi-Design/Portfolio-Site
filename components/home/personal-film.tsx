"use client";

import { useEffect, useRef } from "react";
import { personalFilm } from "@/lib/home";
import styles from "./personal-home.module.css";

export function PersonalVideo({ loop = false }: { loop?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visibleThreshold = 0.5;
    const observer = new IntersectionObserver(([entry]) => {
      if (motion.matches || entry.intersectionRatio < visibleThreshold) {
        player.pause();
      } else if (player.paused && !player.ended) {
        void player.play().catch(() => {});
      }
    }, { threshold: visibleThreshold });

    const watchVisibility = () => {
      observer.disconnect();
      if (motion.matches) player.pause();
      else observer.observe(player);
    };

    watchVisibility();
    motion.addEventListener("change", watchVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", watchVisibility);
    };
  }, []);

  return (
    <video
      ref={video}
      className={styles.personalVideo}
      src={personalFilm.src}
      poster={personalFilm.poster}
      playsInline
      muted
      loop={loop}
      disablePictureInPicture
      disableRemotePlayback
      preload="none"
      width={720}
      height={1280}
      aria-label="Manohar’s life beyond design"
      onVolumeChange={(event) => {
        const player = event.currentTarget;
        if (!player.muted) player.muted = true;
      }}
    >
      <a href={personalFilm.src}>Download the personal film</a>.
    </video>
  );
}

export function PersonalFilm() {
  return (
    <figure className={styles.film}>
      <PersonalVideo />
      <figcaption>The places, people, and little things I carry into my work.</figcaption>
    </figure>
  );
}
