"use client";

import { useRef, useState } from "react";
import type { TournamentPhoto } from "@/lib/tournament";
import { RemoteImage } from "./RemoteImage";
import styles from "./IftarExperience.module.css";

export function IftarMoments({
  photos,
  title,
}: {
  photos: TournamentPhoto[];
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const move = (step: number) =>
    setActive((index) => (index + step + photos.length) % photos.length);
  if (!photos.length) return null;
  return (
    <section className={styles.album} aria-label={`${title} moments`}>
      <div className={styles.albumHeading}>
        <h4 className="bodoni-moda">Around our table.</h4>
        <p>{photos.length} memories · Select a photo to explore</p>
      </div>
      <div className={styles.photoGrid}>
        {photos.map((photo, index) => (
          <figure key={`${photo.url}-${index}`}>
            <button
              type="button"
              aria-label={`View photo ${index + 1}: ${photo.caption || title}`}
              onClick={() => {
                setActive(index);
                dialog.current?.showModal();
              }}
            >
              <RemoteImage
                src={photo.url}
                alt={photo.caption || `${title} — moment ${index + 1}`}
                loading="lazy"
              />
            </button>
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label={`${title} photo viewer`}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            move(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            move(1);
          }
        }}
      >
        <div className={styles.lightboxBar}>
          <span>
            {active + 1} / {photos.length} · {title}
          </span>
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <RemoteImage
          src={photos[active].url}
          alt={photos[active].caption || title}
        />
        <div className={styles.lightboxBar}>
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={photos.length < 2}
          >
            Previous
          </button>
          <span>{photos[active].caption}</span>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={photos.length < 2}
          >
            Next
          </button>
        </div>
      </dialog>
    </section>
  );
}
