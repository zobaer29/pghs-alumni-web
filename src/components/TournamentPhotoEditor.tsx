"use client";

import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { RemoteImage } from "./RemoteImage";
import { photoKinds, type TournamentPhoto } from "@/lib/tournament";

export function TournamentPhotoEditor({
  year,
  onYearChange,
  photos,
  onChange,
  onUploadingChange,
  momentsOnly = false,
  eventName = "Tournament",
}: {
  year: string;
  onYearChange: (value: string) => void;
  photos: TournamentPhoto[];
  onChange: (photos: TournamentPhoto[]) => void;
  onUploadingChange: (busy: boolean) => void;
  momentsOnly?: boolean;
  eventName?: "Tournament" | "Iftar";
}) {
  const update = (index: number, value: Partial<TournamentPhoto>) =>
    onChange(
      photos.map((photo, i) => (i === index ? { ...photo, ...value } : photo)),
    );
  const inputStyle =
    "w-full rounded-lg border border-white/15 bg-slate-950 p-2.5 text-xs text-white outline-none focus:border-emerald-400";
  return (
    <div className="space-y-5 rounded-xl border border-white/10 p-4 sm:p-5">
      <div>
        <h4 className="font-semibold">
          {momentsOnly ? "Edit Moments album" : "Tournament archive"}
        </h4>
        <p className="mt-1 text-xs leading-6 text-slate-400">
          {momentsOnly
            ? "Add or remove moment photos, replace images, and update captions or batch years. Save your changes when you're done."
            : "Add the edition year, champions, runners-up, organizer batches, individual batch teams, and match memories. Up to 40 photos per post."}
        </p>
      </div>
      <label className="block text-xs text-slate-300">
        {eventName} year
        <input
          type="number"
          min={1950}
          max={2100}
          value={year}
          onChange={(event) => onYearChange(event.target.value)}
          placeholder="e.g. 2026"
          className={`${inputStyle} mt-2 max-w-48 block`}
        />
      </label>
      <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4 sm:p-5">
        <h5 className="text-sm font-semibold text-emerald-200">
          Moments · upload an album
        </h5>
        <p className="mt-1 mb-4 text-xs leading-6 text-slate-400">
          Choose several gathering, crowd, and celebration photos at once. Each
          photo can have its own caption and batch year below.
        </p>
        <ImageUploader
          value=""
          onChange={() => {}}
          canUpload
          label={`${photos.filter((photo) => photo.kind === "moment").length} moment photos · ${40 - photos.length} spaces left`}
          maxFiles={40 - photos.length}
          onUploadingChange={onUploadingChange}
          onUploadBatch={(urls) =>
            onChange([
              ...photos,
              ...urls.map((url) => ({
                url,
                kind: "moment" as const,
                batchYear: null,
                caption: "",
              })),
            ])
          }
        />
      </div>
      <div className="space-y-4">
        {photos
          .map((photo, index) => ({ photo, index }))
          .filter(({ photo }) => !momentsOnly || photo.kind === "moment")
          .map(({ photo, index }) => (
            <div
              key={index}
              className="rounded-xl border border-white/10 bg-slate-950/50 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Photo {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((_, i) => i !== index))}
                  aria-label={`Remove photo ${index + 1}`}
                  className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-[130px_1fr]">
                {photo.url ? (
                  <RemoteImage
                    src={photo.url}
                    alt={photo.caption || "Uploaded team photo"}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-white/10 text-xs text-slate-500">
                    Choose a photo below
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  {!momentsOnly && (
                    <label className="text-xs text-slate-400">
                      Photo category
                      <select
                        value={photo.kind}
                        onChange={(e) =>
                          update(index, {
                            kind: e.target.value as TournamentPhoto["kind"],
                          })
                        }
                        className={`${inputStyle} mt-1.5`}
                      >
                        {Object.entries(photoKinds).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="text-xs text-slate-400">
                    SSC batch year
                    <input
                      type="number"
                      min={1950}
                      max={2100}
                      value={photo.batchYear ?? ""}
                      onChange={(e) =>
                        update(index, {
                          batchYear: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      placeholder="e.g. 2018"
                      className={`${inputStyle} mt-1.5`}
                    />
                  </label>
                  <label className="text-xs text-slate-400 sm:col-span-2">
                    Caption
                    <input
                      maxLength={200}
                      value={photo.caption}
                      onChange={(e) =>
                        update(index, { caption: e.target.value })
                      }
                      placeholder="A caption or a memory from the gathering"
                      className={`${inputStyle} mt-1.5`}
                    />
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <ImageUploader
                  value={photo.url}
                  onChange={(url) => update(index, { url })}
                  onUploadingChange={onUploadingChange}
                  canUpload
                  label={
                    photo.url
                      ? "Replace photo"
                      : "Upload team / tournament photo"
                  }
                />
              </div>
            </div>
          ))}
      </div>
      <button
        type="button"
        disabled={photos.length >= 40}
        onClick={() =>
          onChange([
            ...photos,
            { url: "", kind: "moment", batchYear: null, caption: "" },
          ])
        }
        className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs hover:bg-white/5 disabled:opacity-40 cursor-pointer"
      >
        <Plus size={15} />
        Add another photo
      </button>
    </div>
  );
}
