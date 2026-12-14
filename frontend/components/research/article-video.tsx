"use client";

import { useEffect, useRef } from "react";
import styles from "./research-article.module.css";

type Props = {
  src: string;
  poster: string;
  width: number;
  height: number;
  caption: string;
  autoplay?: boolean;
  subtitles?: string;
};

export function ArticleVideo({ src, poster, width, height, caption, autoplay, subtitles }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = ref.current;
    if (!autoplay || !player) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden || motion.matches) {
        player.pause();
      } else {
        void player.play().catch(() => {
          // Native controls remain available when the browser blocks autoplay.
        });
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.01 });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      player.pause();
    };
  }, [src, autoplay]);

  return (
    <figure className="paper-figure">
      <video className={styles.articleVideo} ref={ref} src={src} poster={poster}
        width={width} height={height} controls playsInline muted={autoplay} loop={autoplay}
        preload="none" aria-label={caption}>
        {subtitles && <track kind="captions" srcLang="en" label="English" src={subtitles} />}
      </video>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
