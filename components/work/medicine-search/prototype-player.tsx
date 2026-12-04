"use client";

import { useEffect, useRef } from "react";

const prototypeSource = "/work/medicine-search/prototype.mp4";
const minimumVisibleRatio = 0.6;

export function PrototypePlayer() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = video.current;
    if (!player || !("IntersectionObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < minimumVisibleRatio) return;

      observer.disconnect();
      if (reducedMotion.matches || !player.paused || player.currentTime > 0) return;

      player.muted = true;
      // Manual playback stays available if the browser blocks autoplay.
      void player.play().catch(() => {});
    }, { threshold: minimumVisibleRatio });

    const stopAutoplay = () => observer.disconnect();
    player.addEventListener("play", stopAutoplay, { once: true });
    observer.observe(player);

    return () => {
      observer.disconnect();
      player.removeEventListener("play", stopAutoplay);
    };
  }, []);

  return (
    <video
      ref={video}
      controls
      muted
      playsInline
      preload="none"
      width={1152}
      height={648}
      poster="/work/medicine-search/prototype-poster.jpg"
      aria-labelledby="search-prototype-title"
      aria-describedby="search-prototype-description search-prototype-caption"
    >
      <source src={prototypeSource} type="video/mp4" />
      <a href={prototypeSource}>Open the prototype video</a>
    </video>
  );
}
