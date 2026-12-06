"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
} from "lucide-react";
import { RemoteImage } from "./RemoteImage";
import styles from "./EventPhotoCarousel.module.css";

interface Props {
  photos: string[];
  activeIndex: number;
  title: string;
  subtitle: string;
  onSelect: (index: number) => void;
  onExpand: (photo: string) => void;
  paused: boolean;
}

export function EventPhotoCarousel({
  photos,
  activeIndex,
  title,
  subtitle,
  onSelect,
  onExpand,
  paused,
}: Props) {
  const [interacting, setInteracting] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (photos.length < 2 || paused || interacting || !playing || reducedMotion)
      return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) onSelect((activeIndex + 1) % photos.length);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    photos.length,
    paused,
    interacting,
    playing,
    reducedMotion,
    onSelect,
  ]);

  return (
    <section
      className={styles.carousel}
      aria-label="Event photos"
      aria-roledescription="carousel"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setInteracting(false);
      }}
    >
      <div className={styles.stage}>
        {photos.map((photo, index) => {
          let offset = (index - activeIndex + photos.length) % photos.length;
          if (offset > photos.length / 2) offset -= photos.length;
          const distance = Math.abs(offset);
          const active = offset === 0;
          return (
            <button
              key={photo}
              type="button"
              className={styles.card}
              style={
                {
                  "--offset": offset,
                  "--distance": distance,
                  zIndex: 10 - distance,
                  opacity: distance > 3 ? 0 : 1,
                  visibility: distance > 3 ? "hidden" : "visible",
                } as CSSProperties
              }
              aria-label={
                active
                  ? `Expand photo ${index + 1}: ${title}`
                  : `Show photo ${index + 1}`
              }
              aria-current={active ? "true" : undefined}
              onClick={() => (active ? onExpand(photo) : onSelect(index))}
              tabIndex={distance > 3 ? -1 : 0}
            >
              <RemoteImage
                src={photo}
                alt={`${title} — photo ${index + 1}`}
                className={styles.image}
                loading={distance <= 1 ? "eager" : "lazy"}
              />
              <span className={styles.shade} />
              <span className={styles.caption}>
                <span className={styles.title}>{title}</span>
                <span className={styles.subtitle}>{subtitle}</span>
              </span>
              <span className={styles.badge}>
                {index + 1} / {photos.length}
              </span>
              {active && (
                <span className={styles.expand}>
                  <Maximize2 size={15} />
                  <span>View photo</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {photos.length > 1 && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.control}
            onClick={() =>
              onSelect((activeIndex - 1 + photos.length) % photos.length)
            }
            aria-label="Previous photo"
          >
            <ChevronLeft size={18} />
          </button>
          <div className={styles.dots}>
            {photos.map((photo, index) => (
              <button
                key={photo}
                type="button"
                className={`${styles.dot} ${index === activeIndex ? styles.activeDot : ""}`}
                onClick={() => onSelect(index)}
                aria-label={`Go to photo ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.control}
            onClick={() => onSelect((activeIndex + 1) % photos.length)}
            aria-label="Next photo"
          >
            <ChevronRight size={18} />
          </button>
          {!reducedMotion && (
            <button
              type="button"
              className={styles.control}
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
