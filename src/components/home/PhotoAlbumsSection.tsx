"use client";

import { CampusImage } from "../CampusImage";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";

const photos = [
  {
    photo: "flag" as const,
    title: "Under the same flag",
    category: "Campus",
    caption:
      "The Bangladesh flag beside flowering trees on the school grounds.",
  },
  {
    photo: "aerial" as const,
    title: "A place we call our own",
    category: "Campus",
    caption: "The school grounds, seen from above.",
  },
  {
    photo: "heritage" as const,
    title: "If these walls could talk",
    category: "Heritage",
    caption: "A closer look at our school's architecture.",
  },
  {
    photo: "panorama" as const,
    title: "One more game before home",
    category: "Campus",
    caption: "The playing field at the heart of school life.",
  },
  {
    photo: "courtyard" as const,
    title: "The familiar way back",
    category: "Heritage",
    caption: "A glimpse of the campus and its surroundings.",
  },
];

export function PhotoAlbumsSection({ onShare }: { onShare: () => void }) {
  const [filter, setFilter] = useState("All photos");
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = photos.filter(
    (photo) => filter === "All photos" || photo.category === filter,
  );
  useEffect(() => {
    if (selected !== null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [selected]);
  function move(direction: number) {
    setSelected((index) =>
      index === null
        ? null
        : (index + direction + photos.length) % photos.length,
    );
  }
  return (
    <section
      id="school-albums"
      className="memory-section"
      aria-labelledby="memory-title"
    >
      <div className="site-container">
        <div className="memory-heading">
          <div>
            <p className="home-kicker">THE PGHS PHOTO ALBUM</p>
            <h2 id="memory-title" className="bodoni-moda">
              A little nostalgia.
              <br />
              <em>A lot of belonging.</em>
            </h2>
          </div>
          <p>
            A walk through the places that made us.
            <br />
            Rediscover a familiar corner, a favourite field,
            <br className="hidden sm:block" /> or a memory you thought
            you&apos;d forgotten.
          </p>
        </div>
        <div className="memory-toolbar">
          <div
            className="memory-filters"
            role="group"
            aria-label="Filter school photos"
          >
            {["All photos", "Campus", "Heritage"].map((item) => (
              <button
                key={item}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span>{String(visible.length).padStart(2, "0")} photographs</span>
        </div>
        <div className="memory-grid">
          {visible.map((photo) => (
            <button
              className="memory-card"
              key={photo.photo}
              onClick={() => setSelected(photos.indexOf(photo))}
              aria-label={`Open photo: ${photo.title}`}
            >
              <div className="memory-card-image">
                <CampusImage
                  photo={photo.photo}
                  alt={photo.caption}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                />
                <span className="memory-card-category">{photo.category}</span>
                <span className="memory-card-open">
                  <ArrowUpRight size={20} />
                </span>
              </div>
              <div className="memory-card-caption">
                <h3>{photo.title}</h3>
                <span>
                  PGHS / {String(photos.indexOf(photo) + 1).padStart(2, "0")}
                </span>
              </div>
            </button>
          ))}
        </div>
        <div className="memory-share">
          <div>
            <span className="home-kicker">YOUR MEMORIES BELONG HERE, TOO</span>
            <p>Found an old photograph?</p>
          </div>
          <button onClick={onShare}>
            Share it with the community <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="memory-dialog"
        onCancel={() => setSelected(null)}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
        aria-label="School photo viewer"
      >
        {selected !== null && (
          <div className="memory-viewer">
            <div className="memory-viewer-top">
              <span>
                {selected + 1} / {photos.length}
              </span>
              <button
                aria-label="Close photo viewer"
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>
            <div className="memory-viewer-image">
              <CampusImage
                photo={photos[selected].photo}
                alt={photos[selected].caption}
                fill
                sizes="90vw"
              />
            </div>
            <div className="memory-viewer-bottom">
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <div>
                <h3>{photos[selected].title}</h3>
                <p>{photos[selected].caption}</p>
              </div>
              <button aria-label="Next photo" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
