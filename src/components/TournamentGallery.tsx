"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Edit3,
  Medal,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { RemoteImage } from "./RemoteImage";
import { type TournamentPhoto, photoKinds } from "@/lib/tournament";
import styles from "./TournamentGallery.module.css";

export function TournamentHero() {
  return (
    <div className={styles.hero}>
      <div>
        <p className={styles.kicker}>PGHS ALUMNI / NIGHT FOOTBALL</p>
        <h1 className={`bodoni-moda ${styles.heroTitle}`}>
          Under the lights.
          <br />
          <em>United by the game.</em>
        </h1>
        <p className={styles.heroCopy}>
          The PGHS Alumni Night Tournament. Batch against batch on the field.
          One community beyond it. Relive the nights, celebrate the teams, and
          remember every finish.
        </p>
        <a href="#tournament-archive" className={styles.heroLink}>
          Explore the tournament archive <ArrowDown size={16} />
        </a>
      </div>
      <div
        className={styles.heroVisual}
        role="img"
        aria-label="Illustration of a soccer pitch and football"
      >
        <div className={styles.soccerPitch} aria-hidden="true">
          <span className={styles.pitchHalf} />
          <span className={styles.pitchCircle} />
          <span className={styles.pitchGoalLeft} />
          <span className={styles.pitchGoalRight} />
        </div>
        <div className={styles.footballBadge} aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none">
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="#f2edda"
              stroke="#173b30"
              strokeWidth="2"
            />
            <path d="M50 30 69 44 62 66H38L31 44Z" fill="#173b30" />
            <path
              d="m50 4 12 10-12 10-12-10ZM94 36 80 33l-2 17 17 5ZM78 86l-1-17-17 6 4 18ZM22 86l1-17 17 6-4 18ZM6 36l14-3 2 17-17 5Z"
              fill="#173b30"
            />
            <path
              d="M50 24v6m28 20-9-6M60 75l2-9m-22 9-2-9M22 50l9-6"
              stroke="#173b30"
              strokeWidth="2"
            />
          </svg>
        </div>
        <div className={styles.visualLabel}>
          <span className={styles.liveDot} />
          FOOTBALL · UNDER THE LIGHTS · PGHS ALUMNI
        </div>
      </div>
    </div>
  );
}

export function TournamentGallery({
  photos,
  year,
  onEditMoments,
  editDisabled = false,
}: {
  photos: TournamentPhoto[];
  year?: number | null;
  onEditMoments?: () => void;
  editDisabled?: boolean;
}) {
  const [filter, setFilter] = useState("all");
  const [batch, setBatch] = useState("all");
  const [selected, setSelected] = useState<number | null>(null);
  const [viewerPhotos, setViewerPhotos] = useState<number[]>([]);
  const openPhoto = (index: number, indices: number[]) => {
    setViewerPhotos(indices);
    setSelected(index);
  };
  const movePhoto = (step: number) =>
    setSelected((previous) =>
      previous === null
        ? null
        : viewerPhotos[
            (viewerPhotos.indexOf(previous) + step + viewerPhotos.length) %
              viewerPhotos.length
          ],
    );
  const dialog = useRef<HTMLDialogElement>(null);
  const hasSelection = selected !== null;
  useEffect(() => {
    if (!hasSelection) return;
    const element = dialog.current;
    element?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previous;
    };
  }, [hasSelection]);

  if (!photos.length && !onEditMoments) return null;
  const winners = photos.filter((photo) => photo.kind === "winner");
  const organizers = photos.filter((photo) => photo.kind === "organizer");
  const runners = photos.filter((photo) => photo.kind === "runner-up");
  const batches = [
    ...new Set(
      photos.flatMap((photo) => (photo.batchYear ? [photo.batchYear] : [])),
    ),
  ].sort((a, b) => b - a);
  const visible = photos
    .map((photo, index) => ({ ...photo, index }))
    .filter(
      (photo) =>
        photo.kind !== "moment" &&
        (filter === "all" || photo.kind === filter) &&
        (batch === "all" || String(photo.batchYear) === batch),
    );
  const moments = photos
    .map((photo, index) => ({ ...photo, index }))
    .filter((photo) => photo.kind === "moment");
  const current = selected === null ? null : photos[selected];

  const podium = (
    items: TournamentPhoto[],
    kind: "winner" | "runner-up" | "organizer",
  ) => {
    if (!items.length) return null;
    const label = photoKinds[kind];
    const Icon =
      kind === "winner" ? Trophy : kind === "runner-up" ? Medal : Users;
    return (
      <div
        className={`${styles.podiumCard} ${kind === "runner-up" ? styles.runner : kind === "organizer" ? styles.organizer : styles.champion}`}
      >
        <div className={styles.podiumHeading}>
          <Icon size={20} />
          <span>{label.toUpperCase()}</span>
          {year && <span>{year}</span>}
        </div>
        <button
          type="button"
          className={styles.podiumPhoto}
          onClick={() =>
            openPhoto(
              photos.indexOf(items[0]),
              items.map((photo) => photos.indexOf(photo)),
            )
          }
          aria-label={`View ${label.toLowerCase()} photo`}
        >
          <RemoteImage src={items[0].url} alt={items[0].caption || label} />
          <span>
            <Images size={14} />
            {items.length > 1 ? `${items.length} photos` : "View photo"}
          </span>
        </button>
        <div className={styles.podiumCaption}>
          <h4 className="bodoni-moda">
            {items[0].batchYear ? `SSC Batch ${items[0].batchYear}` : label}
          </h4>
          <p className={styles.roleNote}>
            {kind === "winner"
              ? "The title. The pride. The champions."
              : kind === "runner-up"
                ? "A final to remember. A team to celebrate."
                : "The batch behind the tournament."}
          </p>
          {items[0].caption && <p>{items[0].caption}</p>}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.gallery}>
      {(winners.length > 0 || runners.length > 0 || organizers.length > 0) && (
        <section
          aria-label="Tournament batch highlights"
          className={styles.highlights}
        >
          <div className={styles.highlightHeading}>
            <p className={styles.kicker}>THE BATCHES BEHIND THE NIGHT</p>
            <h4 className="bodoni-moda">Honours & the hosts.</h4>
          </div>
          <div className={styles.podium}>
            {podium(winners, "winner")}
            {podium(runners, "runner-up")}
            {podium(organizers, "organizer")}
          </div>
        </section>
      )}
      {photos.length > moments.length && (
        <>
          <div className={styles.galleryHeading}>
            <div>
              <p className={styles.kicker}>THE TEAMS & THE MEMORIES</p>
              <h4 className="bodoni-moda">The teams. The batch pride.</h4>
            </div>
            <span>
              <Images size={15} />
              {photos.length - moments.length} team photos
            </span>
          </div>
          <div className={styles.filters}>
            <div
              className={styles.tabs}
              role="group"
              aria-label="Filter tournament photos"
            >
              {[
                ["all", "All teams"],
                ["batch", "Batch teams"],
                ["winner", "Champions"],
                ["runner-up", "Runners-up"],
                ["organizer", "Organizers"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className={filter === value ? styles.selectedTab : ""}
                >
                  {label}
                </button>
              ))}
            </div>
            {batches.length > 0 && (
              <label className={styles.batchFilter}>
                <Users size={14} />
                <span className="sr-only">Filter by SSC batch</span>
                <select
                  value={batch}
                  onChange={(event) => setBatch(event.target.value)}
                >
                  <option value="all">Every batch</option>
                  {batches.map((value) => (
                    <option key={value} value={value}>
                      SSC {value}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className={styles.photoGrid}>
            {visible.map((photo) => (
              <button
                type="button"
                key={photo.index}
                className={styles.photoCard}
                onClick={() =>
                  openPhoto(
                    photo.index,
                    visible.map((item) => item.index),
                  )
                }
                aria-label={`View ${photo.caption || photoKinds[photo.kind]}${photo.batchYear ? `, batch ${photo.batchYear}` : ""}`}
              >
                <div className={styles.thumbnail}>
                  <RemoteImage
                    src={photo.url}
                    alt={photo.caption || photoKinds[photo.kind]}
                  />
                  <span>{photoKinds[photo.kind]}</span>
                  <ArrowUpRight size={18} className={styles.photoArrow} />
                </div>
                <div className={styles.photoCaption}>
                  <strong>
                    {photo.batchYear
                      ? `Batch ${photo.batchYear}`
                      : photoKinds[photo.kind]}
                  </strong>
                  {photo.caption && <p>{photo.caption}</p>}
                </div>
              </button>
            ))}
          </div>
          {visible.length === 0 && (
            <p className={styles.empty}>
              No photos match this selection. Try another category or batch.
            </p>
          )}
        </>
      )}
      {(moments.length > 0 || onEditMoments) && (
        <section
          className={styles.moments}
          aria-label="Tournament moments gallery"
        >
          <div className={styles.momentsHeading}>
            <div>
              <p className={styles.kicker}>BEYOND THE SCOREBOARD</p>
              <h4 className="bodoni-moda">The moments we keep.</h4>
              <p>The cheers, the friendships, and everything in between.</p>
            </div>
            <div className={styles.momentsActions}>
              <span>
                <Images size={16} />
                {moments.length} photos
              </span>
              {onEditMoments && (
                <button
                  type="button"
                  onClick={onEditMoments}
                  disabled={editDisabled}
                  className={styles.editMoments}
                >
                  <Edit3 size={14} />
                  {moments.length ? "Edit Moments" : "Add Moments"}
                </button>
              )}
            </div>
          </div>
          <div className={styles.momentsGrid}>
            {moments.map((photo, index) => (
              <button
                type="button"
                key={photo.index}
                className={styles.momentCard}
                onClick={() =>
                  openPhoto(
                    photo.index,
                    moments.map((item) => item.index),
                  )
                }
                aria-label={`Open moment ${index + 1}: ${photo.caption || "Tournament memory"}`}
              >
                <RemoteImage
                  src={photo.url}
                  alt={photo.caption || `Tournament moment ${index + 1}`}
                />
                <span className={styles.momentNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.momentOverlay}>
                  <span>
                    {photo.batchYear
                      ? `SSC BATCH ${photo.batchYear}`
                      : "NIGHT TOURNAMENT"}
                  </span>
                  <strong>{photo.caption || "A memory from the night"}</strong>
                  <ArrowUpRight size={20} />
                </span>
              </button>
            ))}
          </div>
          <p className={styles.albumNote}>
            <Images size={13} />
            Open any photo to browse the full Moments album.
          </p>
        </section>
      )}
      {current && (
        <dialog
          ref={dialog}
          className={styles.lightbox}
          onCancel={() => setSelected(null)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              movePhoto(1);
            }
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              movePhoto(-1);
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          aria-label={current.caption || "Tournament photo"}
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            className={styles.closePhoto}
            aria-label="Close photo"
          >
            <X size={23} />
          </button>
          <div className={styles.lightboxImage}>
            <RemoteImage
              src={current.url}
              alt={current.caption || photoKinds[current.kind]}
            />
          </div>
          <div className={styles.lightboxFooter}>
            <button
              type="button"
              onClick={() => movePhoto(-1)}
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} />
            </button>
            <div>
              <strong>
                {current.batchYear ? `SSC Batch ${current.batchYear} · ` : ""}
                {photoKinds[current.kind]}
              </strong>
              <p>{current.caption}</p>
              <small>
                {viewerPhotos.indexOf(selected!) + 1} / {viewerPhotos.length}
              </small>
            </div>
            <button
              type="button"
              onClick={() => movePhoto(1)}
              aria-label="Next photo"
            >
              <ChevronRight size={22} />
            </button>
          </div>
          <div className={styles.filmstrip} aria-label="Album thumbnails">
            {viewerPhotos.map((index) => (
              <button
                type="button"
                key={index}
                aria-label={`View album photo ${viewerPhotos.indexOf(index) + 1}`}
                aria-current={selected === index ? "true" : undefined}
                onClick={() => setSelected(index)}
              >
                <RemoteImage src={photos[index].url} alt="" />
              </button>
            ))}
          </div>
        </dialog>
      )}
    </div>
  );
}
