"use client";

import { SignatureEventNav } from "./SignatureEventNav";
import { IftarMoments } from "./IftarMoments";
import { IftarHero, IftarCommunity } from "./IftarExperience";
import iftarStyles from "./IftarExperience.module.css";
import { TournamentHero, TournamentGallery } from "./TournamentGallery";
import { TournamentPhotoEditor } from "./TournamentPhotoEditor";
import type { TournamentPhoto } from "@/lib/tournament";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch, apiUrl, parseJsonResponse, apiError } from "@/lib/api";
import {
  signatureEvents,
  type SignatureEventSlug,
} from "@/lib/signature-events";
import { safeHtml } from "@/lib/safe-html";
import { confirmAction } from "@/lib/alerts";
import { ImageUploader } from "./ImageUploader";
import { RichTextEditor } from "./RichTextEditor";
import { RemoteImage } from "./RemoteImage";

interface SignaturePost {
  id: string;
  title: string;
  description: string;
  coverUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  tournamentYear?: number | null;
  photos?: TournamentPhoto[];
}

export function SignatureEventPage({ slug }: { slug: SignatureEventSlug }) {
  const event = signatureEvents[slug];
  const isTournament = slug === "night-tournament";
  const isIftar = slug === "iftar";
  const hasArchive = isTournament || isIftar;
  const [yearFilter, setYearFilter] = useState("");
  const [years, setYears] = useState<number[]>([]);
  const [tournamentYear, setTournamentYear] = useState("");
  const [photos, setPhotos] = useState<TournamentPhoto[]>([]);
  const endpoint = `/api/signature-events/${slug}/posts`;
  const [isAdmin, setIsAdmin] = useState(false);
  const [posts, setPosts] = useState<SignaturePost[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState<SignaturePost | "new" | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [editingMoments, setEditingMoments] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadPosts = useCallback(
    async (nextPage = 1, signal?: AbortSignal) => {
      try {
        const response = await apiFetch(
          apiUrl(
            `${endpoint}?page=${nextPage}&limit=10${yearFilter ? `&year=${yearFilter}` : ""}`,
          ),
          { signal, cache: "no-store" },
        );
        if (!response.ok)
          throw new Error("Could not load announcements. Please try again.");
        const data = await parseJsonResponse<{
          posts: SignaturePost[];
          hasMore: boolean;
          years: number[];
        }>(response);
        if (signal?.aborted) return;
        setPosts((previous) =>
          nextPage === 1 ? data.posts : [...previous, ...data.posts],
        );
        setLoadError("");
        setPage(nextPage);
        setHasMore(data.hasMore);
        setYears(data.years || []);
      } catch (error) {
        if (!signal?.aborted)
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load announcements.",
          );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [endpoint, yearFilter],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => void loadPosts(1, controller.signal),
      0,
    );
    apiFetch(apiUrl("/api/auth/me"), {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) =>
        response.ok
          ? parseJsonResponse<{ user?: { role: string; status: string } }>(
              response,
            )
          : null,
      )
      .then((data) => {
        if (!controller.signal.aborted)
          setIsAdmin(
            ["ADMIN", "SUPER_ADMIN"].includes(data?.user?.role || "") &&
              data?.user?.status === "APPROVED",
          );
      })
      .catch(() => {});
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadPosts]);

  const openEditor = (post: SignaturePost | "new", momentsOnly = false) => {
    setEditingMoments(momentsOnly);
    setEditing(post);
    setTitle(post === "new" ? "" : post.title);
    setDescription(post === "new" ? "" : post.description);
    setCoverUrl(post === "new" ? "" : post.coverUrl || "");
    setFormError("");
    setTournamentYear(post === "new" ? "" : String(post.tournamentYear || ""));
    setPhotos(post === "new" ? [] : post.photos || []);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || uploadingPhotos || !editing) return;
    if (
      title.trim().length < 2 ||
      !description
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim()
    ) {
      setFormError("Add a title and announcement text before publishing.");
      return;
    }
    if (photos.some((photo) => !photo.url)) {
      setFormError(
        "Upload an image for each gallery photo, or remove the empty photo.",
      );
      return;
    }
    if (hasArchive && photos.length > 0 && !tournamentYear) {
      setFormError("Add the event year to place these photos in the archive.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const response = await apiFetch(
        apiUrl(editing === "new" ? endpoint : `${endpoint}/${editing.id}`),
        {
          method: editing === "new" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description,
            coverUrl: coverUrl || null,
            ...(hasArchive
              ? {
                  tournamentYear: tournamentYear
                    ? Number(tournamentYear)
                    : null,
                  photos,
                }
              : {}),
          }),
        },
      );
      if (!response.ok) {
        const data = await parseJsonResponse<{ message?: string }>(response);
        throw new Error(apiError(data, "Could not save this post."));
      }
      setEditing(null);
      await loadPosts();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not save this post.",
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (
      deleting ||
      !(await confirmAction(
        "Delete this announcement?",
        "This post will be permanently removed.",
      ))
    )
      return;
    setDeleting(id);
    try {
      const response = await apiFetch(apiUrl(`${endpoint}/${id}`), {
        method: "DELETE",
      });
      if (!response.ok)
        throw new Error("Could not delete this post. Please try again.");
      await loadPosts();
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not delete this post.",
      );
    } finally {
      setDeleting(null);
    }
  };

  return (
    <main
      className={`min-h-screen ${isIftar ? iftarStyles.page : "bg-[#f5f3eb] text-[#203c30]"}`}
    >
      <header className="border-b border-[#d8ddcf]">
        <div className="site-container flex items-center justify-between gap-4 py-5">
          <Link
            href="/#about"
            className="inline-flex items-center gap-2 text-xs font-medium"
          >
            <ArrowLeft size={16} />
            Back to our school
          </Link>
          <Link href="/" className="text-xs font-semibold tracking-[0.15em]">
            PGHS ALUMNI
          </Link>
        </div>
      </header>
      <SignatureEventNav active={slug} />
      <section
        className={
          isIftar
            ? iftarStyles.heroSection
            : "bg-[#102b26] py-14 text-[#f9f5e9] sm:py-20"
        }
      >
        <div className="site-container">
          {isTournament ? (
            <TournamentHero />
          ) : isIftar ? (
            <IftarHero />
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9cba0]">
                Our signature events / {event.eyebrow}
              </p>
              <h1 className="bodoni-moda mt-6 text-5xl tracking-tight sm:text-7xl">
                {event.title}
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-[#bdcbb7]">
                {event.description}
              </p>
            </>
          )}
        </div>
      </section>
      {isIftar && <IftarCommunity />}
      <section
        id={isIftar ? "iftar-updates" : "tournament-archive"}
        className="site-container py-10 sm:py-16 scroll-mt-6"
        aria-label="Event announcements"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6b8069]">
              {isTournament
                ? "THE NIGHT TOURNAMENT / YEAR BY YEAR"
                : isIftar
                  ? "AROUND THE TABLE / YEAR BY YEAR"
                  : "FROM THE ORGANIZERS"}
            </p>
            <h2 className="bodoni-moda mt-2 text-3xl sm:text-4xl">
              {isTournament
                ? "The tournament archive"
                : isIftar
                  ? "An evening worth sharing."
                  : "News & announcements"}
            </h2>
          </div>
          {hasArchive && (
            <label className="flex items-center gap-3 text-xs text-[#65735f]">
              {isIftar ? "Iftar year" : "Tournament year"}
              <select
                value={yearFilter}
                onChange={(event) => {
                  setYearFilter(event.target.value);
                  setPosts([]);
                  setLoading(true);
                }}
                className="rounded-full border border-[#a7b39a] bg-transparent px-4 py-2.5"
              >
                <option value="">All editions</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
          )}
          {isAdmin && !editing && (
            <button
              onClick={() => openEditor("new")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#173b30] px-5 py-3 text-sm font-medium text-white cursor-pointer"
            >
              <Plus size={16} />
              {isTournament ? "Add tournament / post" : "New post"}
            </button>
          )}
        </div>
        {isAdmin && editing && (
          <form
            id="signature-post-editor"
            onSubmit={save}
            className="mb-10 rounded-2xl bg-slate-900 p-5 text-white sm:p-8"
          >
            <fieldset disabled={busy || uploadingPhotos} className="min-w-0">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingMoments
                    ? "Edit Moments"
                    : editing === "new"
                      ? `New ${event.title} post`
                      : "Edit announcement"}
                </h3>
                <button
                  type="button"
                  disabled={busy || uploadingPhotos}
                  onClick={() => setEditing(null)}
                  aria-label="Close editor"
                  className="cursor-pointer rounded-lg p-2 hover:bg-white/10 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>
              {!editingMoments && (
                <>
                  <label
                    className="mb-2 block text-xs text-slate-300"
                    htmlFor="signature-post-title"
                  >
                    Post title
                  </label>
                  <input
                    id="signature-post-title"
                    required
                    minLength={2}
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mb-5 w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-400"
                    placeholder="Share an announcement with the community"
                  />
                  <div className="space-y-5">
                    <RichTextEditor
                      value={description}
                      onChange={setDescription}
                      label="Announcement"
                    />
                    <ImageUploader
                      value={coverUrl}
                      onChange={setCoverUrl}
                      onUploadingChange={setUploadingPhotos}
                      canUpload
                      label="Post photo (optional)"
                    />
                  </div>
                </>
              )}
              {hasArchive && (
                <div className="mt-5">
                  <TournamentPhotoEditor
                    year={tournamentYear}
                    onYearChange={setTournamentYear}
                    photos={photos}
                    momentsOnly={editingMoments || isIftar}
                    eventName={isIftar ? "Iftar" : "Tournament"}
                    onChange={setPhotos}
                    onUploadingChange={setUploadingPhotos}
                  />
                </div>
              )}
              {formError && (
                <p role="alert" className="mt-4 text-sm text-rose-300">
                  {formError}
                </p>
              )}
              <div className="mt-6 flex gap-3">
                <button
                  disabled={busy || uploadingPhotos}
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {busy && <Loader2 size={16} className="animate-spin" />}
                  {busy
                    ? "Saving…"
                    : editing === "new"
                      ? "Publish post"
                      : editingMoments
                        ? "Save Moments"
                        : "Save changes"}
                </button>
                <button
                  type="button"
                  disabled={busy || uploadingPhotos}
                  onClick={() => setEditing(null)}
                  className="px-3 text-sm text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </fieldset>
          </form>
        )}
        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {loadError}
            <button
              onClick={() => {
                setLoading(true);
                void loadPosts();
              }}
              className="ml-3 underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}
        {loading && posts.length === 0 && (
          <p
            role="status"
            className="flex items-center gap-2 py-12 text-sm text-[#65735f]"
          >
            <Loader2 size={18} className="animate-spin" />
            Loading announcements…
          </p>
        )}
        {!loading && !loadError && posts.length === 0 && (
          <div className="rounded-2xl border border-[#d8ddcf] bg-[#e9ecdf] p-8 text-center sm:p-14">
            <CalendarDays
              size={30}
              strokeWidth={1.3}
              className="mx-auto text-[#6b8069]"
            />
            <h3 className="bodoni-moda mt-5 text-3xl">
              {slug === "reunion"
                ? "Something to look forward to."
                : isTournament
                  ? "The legends belong here."
                  : "The next chapter starts here."}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#65735f]">
              {isTournament
                ? isAdmin
                  ? "Add a tournament year, champions, runners-up, organizer batches, and batch photos to start the archive."
                  : "Team photos, champions, runners-up, organizer batches, and tournament memories will appear here as the organizers add each edition."
                : isAdmin
                  ? "Publish your first announcement to share news, photos, or event details with the community."
                  : "Announcements from the organizers will appear here. Check back for the latest news and event details."}
            </p>
          </div>
        )}
        <div
          className={`mx-auto space-y-10 ${isTournament || isIftar ? "max-w-5xl" : "max-w-3xl"}`}
        >
          {posts.map((post, postIndex) => (
            <article
              key={post.id}
              className={
                isIftar
                  ? iftarStyles.post
                  : "overflow-hidden rounded-2xl border border-[#d8ddcf] bg-[#fbfaf6]"
              }
            >
              {isIftar &&
                (postIndex === 0 ||
                  posts[postIndex - 1].tournamentYear !==
                    post.tournamentYear) && (
                  <div className={iftarStyles.yearHeading}>
                    <span className="bodoni-moda">
                      {post.tournamentYear || "Archive"}
                    </span>
                    <span>IFTAR MOMENTS</span>
                  </div>
                )}
              {isTournament && post.tournamentYear && (
                <div className="flex items-center justify-between border-b border-[#d8ddcf] bg-[#e9ecdf] px-6 py-4 sm:px-8">
                  <span className="bodoni-moda text-4xl">
                    {post.tournamentYear}
                  </span>
                  <span className="text-[9px] font-semibold tracking-[0.16em] text-[#75806e]">
                    NIGHT TOURNAMENT / EDITION
                  </span>
                </div>
              )}
              {post.coverUrl && (
                <RemoteImage
                  src={post.coverUrl}
                  alt={post.title}
                  className={
                    isTournament
                      ? "h-[220px] w-full object-cover sm:h-[320px]"
                      : "max-h-[480px] w-full object-cover"
                  }
                />
              )}
              <div
                className={
                  isIftar ? iftarStyles.postBody : "min-w-0 p-6 sm:p-8"
                }
              >
                {isIftar && (
                  <p className="mb-4 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#9a8553]">
                    <span className="h-1 w-1 rounded-full bg-[#b19a5f]" />
                    Iftar gathering · Organizer update
                  </p>
                )}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <time
                    dateTime={post.createdAt}
                    className="text-[11px] text-[#75806e]"
                  >
                    {new Date(post.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  {isAdmin && (
                    <div className="flex gap-3">
                      <button
                        disabled={busy || uploadingPhotos}
                        onClick={() => {
                          openEditor(post);
                          window.scrollTo({ top: 300, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1.5 text-xs cursor-pointer disabled:opacity-50"
                      >
                        <Edit3 size={13} />
                        Edit
                      </button>
                      <button
                        disabled={Boolean(deleting)}
                        onClick={() => void remove(post.id)}
                        className="inline-flex items-center gap-1.5 text-xs text-red-700 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        {deleting === post.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  )}
                </div>
                <h3 className="bodoni-moda break-words text-3xl leading-tight sm:text-4xl">
                  {post.title}
                </h3>
                {isIftar ? (
                  <details className={iftarStyles.story}>
                    <summary>The story of this gathering</summary>
                    <div
                      className={iftarStyles.storyCopy}
                      dangerouslySetInnerHTML={{
                        __html: safeHtml(post.description),
                      }}
                    />
                  </details>
                ) : isTournament ? (
                  <details className="mt-5 rounded-xl border border-[#d8ddcf] bg-[#f0f1e8] px-5 py-4">
                    <summary className="cursor-pointer text-xs font-medium text-[#52634f]">
                      Edition story & organizer notes
                    </summary>{" "}
                    <div
                      className="mt-5 text-sm leading-7 break-words text-[#52634f] [&_p]:mb-4 [&_h2]:my-4 [&_h2]:text-xl [&_h3]:my-3 [&_h3]:text-lg [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline"
                      dangerouslySetInnerHTML={{
                        __html: safeHtml(post.description),
                      }}
                    />
                  </details>
                ) : (
                  <div
                    className="mt-5 text-sm leading-7 break-words text-[#52634f] [&_p]:mb-4 [&_h2]:my-4 [&_h2]:text-xl [&_h3]:my-3 [&_h3]:text-lg [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline"
                    dangerouslySetInnerHTML={{
                      __html: safeHtml(post.description),
                    }}
                  />
                )}
                {isIftar && (
                  <IftarMoments photos={post.photos || []} title={post.title} />
                )}
                {isTournament && (
                  <TournamentGallery
                    photos={post.photos || []}
                    year={post.tournamentYear}
                    editDisabled={busy || uploadingPhotos}
                    onEditMoments={
                      isAdmin
                        ? () => {
                            openEditor(post, true);
                            window.setTimeout(
                              () =>
                                document
                                  .getElementById("signature-post-editor")
                                  ?.scrollIntoView({
                                    behavior: window.matchMedia(
                                      "(prefers-reduced-motion: reduce)",
                                    ).matches
                                      ? "instant"
                                      : "smooth",
                                    block: "start",
                                  }),
                              0,
                            );
                          }
                        : undefined
                    }
                  />
                )}
              </div>
            </article>
          ))}
        </div>
        {hasMore && (
          <button
            onClick={() => {
              setLoading(true);
              void loadPosts(page + 1);
            }}
            disabled={loading}
            className="mx-auto mt-8 flex items-center gap-2 rounded-xl border border-[#a7b39a] px-6 py-3 text-sm disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Loading…" : "More announcements"}
            <ArrowUpRight size={16} />
          </button>
        )}
      </section>
      <footer className="site-container border-t border-[#d8ddcf] py-8 text-xs text-[#75806e]">
        Pirojpur Government High School Alumni · Connected by our shared
        beginning.
      </footer>
    </main>
  );
}
