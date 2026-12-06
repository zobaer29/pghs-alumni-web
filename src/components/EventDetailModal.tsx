"use client";

import { RemoteImage } from "@/components/RemoteImage";

import type { User } from "@/lib/models";

import { apiFetch as fetch, apiUrl, parseJsonResponse } from "@/lib/api";
import { safeHtml } from "@/lib/safe-html";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  Download,
  Edit3,
  ExternalLink,
  Globe,
  Heart,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Maximize2,
  MessageCircle,
  PhoneCall,
  QrCode,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { confirmAction, showError, showSuccess } from "@/lib/alerts";
import { ImageUploader } from "./ImageUploader";
import { RichTextEditor } from "./RichTextEditor";

export interface EventDetailItem {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  images?: string[];
  youtubeUrl?: string;
  startsAt?: string | Date;
  endsAt?: string | Date;
  location?: string;
  raisedAmount?: number;
  goalAmount?: number;
  createdById?: string;
  createdAt?: string | Date;
  isActive?: boolean;
}

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: EventDetailItem | null;
  type: "event" | "campaign";
  currentUser?: User | null;
  onUpdate?: (
    id: string,
    updatedData: Record<string, unknown>,
  ) => Promise<unknown>;
  onDelete?: (id: string) => Promise<unknown>;
  initialEditMode?: boolean;
}

const getYouTubeEmbedUrl = (url?: string) => {
  if (!url) return null;
  const match = url.match(
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/,
  );
  return match && match[2].length === 11
    ? `https://www.youtube.com/embed/${match[2]}`
    : null;
};

const toDatetimeLocalString = (dateVal?: string | Date | null) => {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => n.toString().padStart(2, "0");
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return "";
  }
};

const getCountdownText = (dateInput?: string | Date) => {
  if (!dateInput) return null;
  const target = new Date(dateInput).getTime();
  if (isNaN(target)) return null;
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    if (diff > -24 * 60 * 60 * 1000) return "Happening Today";
    return "Past Event";
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `In ${Math.max(1, hours)} hour${hours > 1 ? "s" : ""}`;
  }
  return `In ${days} day${days > 1 ? "s" : ""}`;
};

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  isOpen,
  onClose,
  item,
  type,
  currentUser,
  onUpdate,
  onDelete,
  initialEditMode = false,
}) => {
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [prevItemId, setPrevItemId] = useState(item?.id);
  const [rsvpStatus, setRsvpStatus] = useState(false);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  useEffect(() => {
    if (!isOpen || !item?.id || type !== "event" || !currentUser?.id) return;
    const controller = new AbortController();
    fetch(apiUrl(`/api/events/${item.id}/rsvp`), { signal: controller.signal })
      .then((response) =>
        response.ok
          ? parseJsonResponse<{ registered: boolean }>(response)
          : null,
      )
      .then((data) => {
        if (data && !controller.signal.aborted) setRsvpStatus(data.registered);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [isOpen, item?.id, type, currentUser?.id]);

  const [copied, setCopied] = useState(false);
  const paymentMethods = [
    { label: "bKash", details: process.env.NEXT_PUBLIC_BKASH_NUMBER },
    { label: "Nagad", details: process.env.NEXT_PUBLIC_NAGAD_NUMBER },
    { label: "Bank transfer", details: process.env.NEXT_PUBLIC_BANK_DETAILS },
  ].filter((method) => method.details?.trim());
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Admin edit form state
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [editTitle, setEditTitle] = useState(item?.title || "");
  const [editDescription, setEditDescription] = useState(
    item?.description || "",
  );
  const [editLocation, setEditLocation] = useState(item?.location || "");
  const [editStartsAt, setEditStartsAt] = useState(
    toDatetimeLocalString(item?.startsAt),
  );
  const [editEndsAt, setEditEndsAt] = useState(
    toDatetimeLocalString(item?.endsAt),
  );
  const [editCoverUrl, setEditCoverUrl] = useState(item?.coverUrl || "");
  const [editImages, setEditImages] = useState<string[]>(item?.images || []);
  const [tempGalleryImg, setTempGalleryImg] = useState("");
  const [editYoutubeUrl, setEditYoutubeUrl] = useState(item?.youtubeUrl || "");
  const [editGoalAmount, setEditGoalAmount] = useState<number | "">(
    item?.goalAmount !== undefined && item?.goalAmount !== null
      ? item.goalAmount
      : "",
  );
  const [editRaisedAmount, setEditRaisedAmount] = useState<number | "">(
    item?.raisedAmount !== undefined && item?.raisedAmount !== null
      ? item.raisedAmount
      : "",
  );
  const [editIsActive, setEditIsActive] = useState(item?.isActive !== false);

  const populateEditFields = useCallback((target: EventDetailItem | null) => {
    if (!target) return;
    setEditTitle(target.title || "");
    setEditDescription(target.description || "");
    setEditLocation(target.location || "");
    setEditStartsAt(toDatetimeLocalString(target.startsAt));
    setEditEndsAt(toDatetimeLocalString(target.endsAt));
    setEditCoverUrl(target.coverUrl || "");
    setEditImages(Array.isArray(target.images) ? [...target.images] : []);
    setEditYoutubeUrl(target.youtubeUrl || "");
    setEditGoalAmount(
      target.goalAmount !== undefined && target.goalAmount !== null
        ? target.goalAmount
        : "",
    );
    setEditRaisedAmount(
      target.raisedAmount !== undefined && target.raisedAmount !== null
        ? target.raisedAmount
        : "",
    );
    setEditIsActive(target.isActive !== false);
    setEditError(null);
  }, []);

  // Sync state if item changes
  if (item?.id !== prevItemId) {
    setPrevItemId(item?.id);
    setActivePhoto(0);
    setSelectedPhoto(null);
    setIsEditing(initialEditMode);
    setEditTitle(item?.title || "");
    setEditDescription(item?.description || "");
    setEditLocation(item?.location || "");
    setEditStartsAt(toDatetimeLocalString(item?.startsAt));
    setEditEndsAt(toDatetimeLocalString(item?.endsAt));
    setEditCoverUrl(item?.coverUrl || "");
    setEditImages(Array.isArray(item?.images) ? [...item.images] : []);
    setEditYoutubeUrl(item?.youtubeUrl || "");
    setEditGoalAmount(
      item?.goalAmount !== undefined && item?.goalAmount !== null
        ? item.goalAmount
        : "",
    );
    setEditRaisedAmount(
      item?.raisedAmount !== undefined && item?.raisedAmount !== null
        ? item.raisedAmount
        : "",
    );
    setEditIsActive(item?.isActive !== false);
    setEditError(null);
    setRsvpStatus(false);
  }

  // Collect all photos uniquely
  const photos = useMemo(() => {
    if (!item) return [];
    const list = [item.coverUrl, ...(item.images || [])].filter(
      Boolean,
    ) as string[];
    return [...new Set(list)];
  }, [item]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleToggleRsvp = async () => {
    if (!item?.id || rsvpBusy) return;
    if (!currentUser?.id) {
      showError(
        "Please log in",
        "An approved alumni account is required to register.",
      );
      return;
    }
    setRsvpBusy(true);
    try {
      const response = await fetch(apiUrl(`/api/events/${item.id}/rsvp`), {
        method: rsvpStatus ? "DELETE" : "POST",
      });
      if (!response.ok) throw new Error("Registration could not be updated.");
      const data = await parseJsonResponse<{ registered: boolean }>(response);
      setRsvpStatus(data.registered);
      showSuccess(
        data.registered ? "Registration confirmed" : "Registration cancelled",
      );
    } catch {
      showError("Could not update registration", "Please try again.");
    } finally {
      setRsvpBusy(false);
    }
  };

  const nextPhoto = useCallback(() => {
    if (photos.length === 0) return;
    setActivePhoto((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const previousPhoto = useCallback(() => {
    if (photos.length === 0) return;
    setActivePhoto((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  // Keyboard navigation for carousel & Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedPhoto) {
          setSelectedPhoto(null);
        } else if (qrModalOpen) {
          setQrModalOpen(false);
        } else if (donationModalOpen) {
          setDonationModalOpen(false);
        } else {
          onClose();
        }
      } else if (e.key === "ArrowRight") {
        nextPhoto();
      } else if (e.key === "ArrowLeft") {
        previousPhoto();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    selectedPhoto,
    qrModalOpen,
    donationModalOpen,
    onClose,
    nextPhoto,
    previousPhoto,
  ]);

  const handleSaveEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!item?.id || !onUpdate) return;

    if (!editTitle.trim()) {
      setEditError("Title is required.");
      return;
    }
    if (!editStartsAt) {
      setEditError("Start date and time is required.");
      return;
    }

    setIsSaving(true);
    setEditError(null);

    const payload: Record<string, unknown> = {
      title: editTitle.trim(),
      description: editDescription,
      ...(type === "event" ? { location: editLocation.trim() || null } : {}),
      startsAt: new Date(editStartsAt).toISOString(),
      endsAt: editEndsAt ? new Date(editEndsAt).toISOString() : null,
      coverUrl: editCoverUrl.trim() || undefined,
      images: editImages,
      youtubeUrl: editYoutubeUrl.trim() || undefined,
    };

    if (type === "campaign") {
      payload.goalAmount =
        editGoalAmount !== "" ? Number(editGoalAmount) : undefined;
      payload.raisedAmount =
        editRaisedAmount !== "" ? Number(editRaisedAmount) : undefined;
      payload.isActive = editIsActive;
    }

    try {
      const updated = await onUpdate(item.id, payload);
      if (updated) {
        setIsEditing(false);
      }
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Failed to update item.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!item?.id || !onDelete) return;
    if (
      !(await confirmAction(
        `Delete this ${type}?`,
        `This ${type} will be permanently removed.`,
      ))
    )
      return;

    setIsDeleting(true);
    try {
      await onDelete(item.id);
      onClose();
    } catch (err: unknown) {
      showError(
        "Delete Failed",
        err instanceof Error ? err.message : "Could not delete.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Dynamic Canonical Deep Link for Realtime Sharing
  const shareUrl =
    typeof window !== "undefined" && item?.id
      ? `${window.location.origin}/?${type}=${item.id}`
      : "";

  if (!isOpen || !item) return null;

  const currentPhoto = photos[activePhoto] || item.coverUrl;
  const youtubeEmbedUrl = getYouTubeEmbedUrl(item.youtubeUrl);
  const shareTitle = encodeURIComponent(item.title || "PGHS Alumni Event");
  const encodedUrl = encodeURIComponent(shareUrl);

  const percent = Math.min(
    100,
    Math.round(((item.raisedAmount || 0) / (item.goalAmount || 1)) * 100),
  );

  const countdownText = getCountdownText(item.startsAt);

  // Formatted date string
  const startDate = item.startsAt ? new Date(item.startsAt) : null;
  const formattedFullDate = startDate
    ? startDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Date to be announced";

  const formattedTime = startDate
    ? startDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : null;

  const dateMonth = startDate
    ? startDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase()
    : "DATE";
  const dateDay = startDate ? startDate.getDate() : "--";

  // Google Calendar URL generator
  const getGoogleCalendarUrl = () => {
    if (!startDate) return "#";
    const formatGCalDate = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const endDate = item.endsAt
      ? new Date(item.endsAt)
      : new Date(startDate.getTime() + 3 * 60 * 60 * 1000);

    const details = (item.description || "")
      .replace(/<[^>]*>?/gm, " ")
      .slice(0, 400)
      .trim();

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      item.title,
    )}&dates=${formatGCalDate(startDate)}/${formatGCalDate(endDate)}&details=${encodeURIComponent(
      details,
    )}&location=${encodeURIComponent(item.location || "Pirojpur Govt. High School")}`;
  };

  // iCal file export generator
  const downloadIcsFile = () => {
    if (!startDate) return;
    const formatIcsDate = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const endDate = item.endsAt
      ? new Date(item.endsAt)
      : new Date(startDate.getTime() + 3 * 60 * 60 * 1000);

    const cleanDesc = (item.description || "")
      .replace(/<[^>]*>?/gm, " ")
      .slice(0, 300)
      .replace(/[\r\n]+/g, " ");

    const eventUid = item.id || `event-${startDate.getTime()}`;
    const dtStamp = formatIcsDate(startDate);

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//PGHS Alumni Association//Event//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${eventUid}@pghsalumni.org`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(endDate)}`,
      `SUMMARY:${item.title.replace(/[\r\n]+/g, " ")}`,
      `DESCRIPTION:${cleanDesc}`,
      `LOCATION:${(item.location || "Pirojpur Govt. High School").replace(/[\r\n]+/g, " ")}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(item.title || "event").toLowerCase().replace(/[^a-z0-9]/g, "-")}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showSuccess("Calendar Downloaded", "Event saved to your calendar (.ics)");
  };

  const copyLink = async () => {
    if (!navigator.clipboard) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    showSuccess("Link Copied!", "Event link copied to clipboard.");
    window.setTimeout(() => setCopied(false), 2200);
  };

  const copyTextValue = async (field: string, text: string) => {
    if (!navigator.clipboard) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    showSuccess("Copied!", `${field} copied to clipboard.`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const shareNative = async () => {
    const formattedShareMessage = `🎓 ${item.title || "PGHS Alumni Event"}\n📅 ${formattedFullDate}${
      formattedTime ? ` at ${formattedTime}` : ""
    }\n📍 ${item.location || "Pirojpur Govt. High School"}\n\n👉 View details & RSVP:\n${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: formattedShareMessage,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      await copyLink();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-2 sm:p-4 md:p-6 select-none animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="relative w-full max-w-4xl bg-slate-900 border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Sticky Top Navigation Bar inside Modal */}
        <div className="sticky top-0 z-30 px-4 sm:px-6 py-3 bg-slate-900/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-4">
          <button
            onClick={() => {
              if (isEditing) {
                populateEditFields(item);
                setIsEditing(false);
              } else {
                onClose();
              }
            }}
            className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEditing ? "Exit Edit Mode" : "Back to events"}</span>
          </button>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <Edit3 className="w-3 h-3" />
                <span>Admin Editing</span>
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                  type === "event"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    type === "event" ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span>
                  {type === "event" ? "Upcoming Event" : "Active Campaign"}
                </span>
              </span>
            )}

            {!isEditing && currentUser?.role === "ADMIN" && (
              <button
                onClick={() => {
                  populateEditFields(item);
                  setIsEditing(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer shadow-sm hover:scale-105"
                title="Edit this event as Admin"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}

            {!isEditing && (
              <button
                onClick={shareNative}
                className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-white/10"
                title="Share event"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800/80 hover:bg-rose-950/80 hover:text-rose-300 text-slate-400 transition-all cursor-pointer border border-white/10"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {isEditing ? (
            <div className="p-6 sm:p-8 space-y-6">
              {/* Edit Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">
                      Edit{" "}
                      {type === "event" ? "Event Details" : "Campaign Details"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Update schedule, venue, photos, and descriptions in real
                      time.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase">
                    Admin Access
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      populateEditFields(item);
                      setIsEditing(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel / Exit
                  </button>
                </div>
              </div>

              {editError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEdit} className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {type === "event" ? "Event Title" : "Campaign Title"} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="e.g. Annual Grand Reunion 2026"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {/* Location & Dates Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Location / Venue</span>
                    </label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="e.g. PGHS Main Ground / Auditorium"
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Start Date & Time *</span>
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={editStartsAt}
                      onChange={(e) => setEditStartsAt(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>End Date & Time (Optional)</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={editEndsAt}
                      onChange={(e) => setEditEndsAt(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {type === "campaign" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                          <span>Goal Target (BDT)</span>
                        </label>
                        <input
                          type="number"
                          value={editGoalAmount}
                          onChange={(e) =>
                            setEditGoalAmount(
                              e.target.value === ""
                                ? ""
                                : Number(e.target.value),
                            )
                          }
                          placeholder="e.g. 500000"
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Already Raised (BDT)</span>
                        </label>
                        <input
                          type="number"
                          value={editRaisedAmount}
                          onChange={(e) =>
                            setEditRaisedAmount(
                              e.target.value === ""
                                ? ""
                                : Number(e.target.value),
                            )
                          }
                          placeholder="e.g. 150000"
                          className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-6">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editIsActive}
                            onChange={(e) => setEditIsActive(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                          <span className="ml-3 text-xs font-bold text-slate-300">
                            Campaign is Active & Accepting Donations
                          </span>
                        </label>
                      </div>
                    </>
                  )}
                </div>

                {/* YouTube Video URL */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-rose-400" />
                    <span>YouTube Video URL (Optional)</span>
                  </label>
                  <input
                    type="url"
                    value={editYoutubeUrl}
                    onChange={(e) => setEditYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  {getYouTubeEmbedUrl(editYoutubeUrl) && (
                    <div className="mt-2.5 rounded-xl overflow-hidden aspect-video max-w-sm border border-white/10 shadow-lg">
                      <iframe
                        src={getYouTubeEmbedUrl(editYoutubeUrl)!}
                        title="YouTube Preview"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>

                {/* Cover Banner Uploader */}
                <div>
                  <ImageUploader
                    value={editCoverUrl}
                    onChange={setEditCoverUrl}
                    canUpload={Boolean(currentUser?.id)}
                    label="Main Cover Banner (Upload or Paste URL)"
                  />
                </div>

                {/* Photo Gallery Uploader & List */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Photo Gallery ({editImages.length} images)</span>
                    </label>
                  </div>

                  <ImageUploader
                    value={tempGalleryImg}
                    onChange={(url) => {
                      if (url) {
                        setEditImages((prev) => [...prev, url]);
                        setTempGalleryImg("");
                      }
                    }}
                    canUpload={Boolean(currentUser?.id)}
                    label="Upload Additional Gallery Photo"
                  />

                  {editImages.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-2">
                      {editImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative aspect-video rounded-xl overflow-hidden border border-white/15 group bg-slate-900"
                        >
                          <RemoteImage
                            src={img}
                            alt={`Gallery ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditImages((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            className="absolute top-1 right-1 p-1 rounded-lg bg-rose-950/90 text-rose-300 opacity-90 hover:opacity-100 hover:bg-rose-900 transition-all cursor-pointer shadow"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Description Rich Text Editor */}
                <div>
                  <RichTextEditor
                    value={editDescription}
                    onChange={setEditDescription}
                    placeholder="Enter comprehensive event schedule, highlights, rules, and notes..."
                    label="Event Description & Program Schedule"
                    required
                  />
                </div>

                {/* Form Actions Footer */}
                <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleDeleteItem}
                    disabled={isDeleting}
                    className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>
                      {isDeleting
                        ? "Deleting..."
                        : `Delete ${type === "event" ? "Event" : "Campaign"}`}
                    </span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        populateEditFields(item);
                        setIsEditing(false);
                      }}
                      className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 hover:scale-105"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            <>
              {/* Admin Privileges Quick Actions Bar */}
              {currentUser?.role === "ADMIN" && (
                <div className="mx-4 sm:mx-6 md:mx-8 mt-5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
                  <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-[10px] font-extrabold uppercase">
                      Admin Privileges
                    </span>
                    <span>
                      You can edit details, update photos, or remove this {type}
                      .
                    </span>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        populateEditFields(item);
                        setIsEditing(true);
                      }}
                      className="flex-1 sm:flex-none px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>
                        Edit {type === "event" ? "Event" : "Campaign"}
                      </span>
                    </button>
                    <button
                      onClick={handleDeleteItem}
                      disabled={isDeleting}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Hero Media Showcase */}
              <div className="relative w-full bg-slate-950">
                <div className="relative h-60 sm:h-80 md:h-[420px] w-full overflow-hidden bg-slate-950 flex items-center justify-center">
                  {currentPhoto ? (
                    <RemoteImage
                      src={currentPhoto}
                      alt={item.title}
                      className="w-full h-full object-cover transition-all duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-emerald-950/40 to-slate-950 p-6 text-center">
                      <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 shadow-xl shadow-emerald-500/10">
                        {type === "event" ? (
                          <Calendar className="w-10 h-10" />
                        ) : (
                          <DollarSign className="w-10 h-10" />
                        )}
                      </div>
                      <h4 className="text-white font-bold text-lg">
                        Pirojpur Govt. High School
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        {type === "event"
                          ? "Official alumni reunion, seminar, and batch gathering"
                          : "Official alumni fundraising initiative for school development"}
                      </p>
                    </div>
                  )}

                  {/* Gradient Shading */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-950/40 pointer-events-none" />

                  {/* Floating Date Leaf Badge (if event) */}
                  {type === "event" && startDate && (
                    <div className="absolute top-4 left-4 z-10 flex flex-col items-center rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-2xl">
                      <span className="text-[10px] font-extrabold text-emerald-400 tracking-widest font-mono uppercase">
                        {dateMonth}
                      </span>
                      <span className="text-xl sm:text-2xl font-black text-white leading-none my-0.5">
                        {dateDay}
                      </span>
                      {formattedTime && (
                        <span className="text-[9px] font-semibold text-slate-400">
                          {formattedTime}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Fullscreen Zoom Trigger */}
                  {currentPhoto && (
                    <button
                      onClick={() => setSelectedPhoto(currentPhoto)}
                      className="absolute bottom-4 right-4 z-10 p-2.5 rounded-full bg-slate-950/80 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg hover:scale-105"
                      title="View full-resolution photo"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Photo Carousel Navigation Arrows */}
                  {photos.length > 1 && (
                    <>
                      <button
                        onClick={previousPhoto}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-2.5 rounded-full bg-slate-950/70 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 transition-all cursor-pointer hover:scale-110 shadow-lg"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={nextPhoto}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-2.5 rounded-full bg-slate-950/70 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 transition-all cursor-pointer hover:scale-110 shadow-lg"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute bottom-4 left-4 z-10 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 text-white text-[11px] font-mono font-bold shadow-lg">
                        {activePhoto + 1} / {photos.length} photos
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {photos.length > 1 && (
                  <div className="flex gap-2 p-3 bg-slate-950/90 border-t border-white/5 overflow-x-auto custom-scrollbar">
                    {photos.map((photo, idx) => (
                      <button
                        key={photo}
                        onClick={() => setActivePhoto(idx)}
                        className={`relative shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          idx === activePhoto
                            ? "border-emerald-400 scale-105 shadow-md shadow-emerald-500/30 opacity-100"
                            : "border-transparent opacity-60 hover:opacity-100 hover:border-slate-500"
                        }`}
                      >
                        <RemoteImage
                          src={photo}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details & Copy Area */}
              <div className="p-5 sm:p-8 md:p-10 space-y-8">
                {/* Title & Eyebrow */}
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-extrabold uppercase tracking-wider mb-2 font-mono">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Pirojpur Govt. High School Alumni Network</span>
                  </div>
                  <h1
                    id="event-modal-title"
                    className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight"
                  >
                    {item.title}
                  </h1>
                </div>

                {/* Quick Meta Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {/* Date Card */}
                  {type === "event" && (
                    <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Date & Time
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-white mt-0.5 leading-snug">
                          {formattedFullDate}
                        </p>
                        {formattedTime && (
                          <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                            {formattedTime} BST
                          </p>
                        )}
                        {countdownText && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold font-mono">
                            {countdownText}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Location Card */}
                  {item.location && (
                    <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Venue Location
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-white mt-0.5 break-words">
                          {item.location}
                        </p>
                        <a
                          href={`https://maps.google.com/?q=${encodeURIComponent(item.location)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-teal-400 hover:text-teal-300 font-semibold mt-1 hover:underline"
                        >
                          <span>Open in Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Calendar Sync Card (for Events) */}
                  {type === "event" && startDate && (
                    <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Add to Calendar
                        </span>
                        <div className="flex flex-col gap-1.5 mt-1.5">
                          <a
                            href={getGoogleCalendarUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-bold hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5" />
                            <span>Google Calendar</span>
                          </a>
                          <button
                            onClick={downloadIcsFile}
                            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-bold cursor-pointer hover:underline text-left"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Download iCal (.ics)</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Campaign Progress & Metrics (If Campaign) */}
                {type === "campaign" && (
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-950 to-slate-900 border border-amber-500/30 shadow-xl space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase text-amber-400 tracking-wider font-mono">
                          Funding Progress
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-3xl sm:text-4xl font-black text-white">
                            ৳{(item.raisedAmount || 0).toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400">
                            raised of ৳{(item.goalAmount || 0).toLocaleString()}{" "}
                            goal
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl sm:text-3xl font-black text-amber-400">
                          {percent}%
                        </span>
                        <span className="text-xs text-slate-400 uppercase font-bold font-mono">
                          Funded
                        </span>
                      </div>
                    </div>

                    {/* Animated Progress Bar */}
                    <div className="w-full bg-slate-950 rounded-full h-4 border border-white/10 p-0.5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-1000 shadow-md shadow-amber-500/20"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                      <p className="text-xs text-slate-400">
                        Target goal supports development and educational
                        programs at Pirojpur Govt. High School.
                      </p>
                      <button
                        onClick={() => setDonationModalOpen(true)}
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-500/25 cursor-pointer flex items-center justify-center gap-2 shrink-0 hover:scale-105"
                      >
                        <Heart className="w-4 h-4 fill-slate-950" />
                        <span>Donate to Cause</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Event RSVP Action Bar (If Event) */}
                {type === "event" && (
                  <div className="p-5 sm:p-6 rounded-3xl bg-slate-950/70 border border-emerald-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span>Are you attending this alumni event?</span>
                      </h4>
                      <p className="text-xs text-slate-400">
                        Let batchmates and organizers know you will be joining
                        in Pirojpur.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                      <button
                        onClick={handleToggleRsvp}
                        disabled={rsvpBusy}
                        className={`w-full sm:w-auto px-6 py-3 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                          rsvpStatus
                            ? "bg-slate-800 text-emerald-300 border border-emerald-500/40 shadow-emerald-500/10"
                            : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-500/30 hover:scale-105"
                        }`}
                      >
                        {rsvpStatus ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>Registered (Click to change)</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>RSVP — I&apos;m Attending</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Description Section */}
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 font-mono">
                    About this {type}
                  </h3>
                  <div
                    className="prose prose-invert prose-emerald max-w-none text-sm text-slate-200 leading-relaxed break-words [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-emerald-300 [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1.5 [&_strong]:text-white [&_b]:text-white [&_a]:text-emerald-400 [&_a]:underline"
                    dangerouslySetInnerHTML={{
                      __html: safeHtml(
                        item.description || "<p>No description provided.</p>",
                      ),
                    }}
                  />
                </div>

                {/* YouTube Video Theater Frame */}
                {youtubeEmbedUrl && (
                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider font-mono">
                      <Video className="w-4 h-4 text-emerald-400" />
                      <span>Official Event Video & Teaser</span>
                    </div>
                    <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/15 bg-slate-950 shadow-2xl">
                      <iframe
                        src={youtubeEmbedUrl}
                        title={item.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                  </div>
                )}

                {/* Realtime Social Sharing Hub */}
                <div className="pt-6 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
                      <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Real-time Event Sharing</span>
                    </span>
                    <span className="text-[11px] text-emerald-400 font-mono font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Live Deep Link</span>
                    </span>
                  </div>

                  {/* Direct Deep Link Display with 1-click Copy & QR */}
                  <div className="p-2 sm:p-2.5 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-2 shadow-inner">
                    <div className="min-w-0 flex items-center gap-2 pl-2">
                      <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="text-xs text-slate-300 font-mono truncate select-all">
                        {shareUrl}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={copyLink}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setQrModalOpen(true)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 border border-white/10 transition-all cursor-pointer"
                        title="Generate Scannable QR Code"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Real-time One-Click Sharing Channels */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {/* WhatsApp */}
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `🎓 *${item.title || "PGHS Alumni Event"}*\n📅 ${formattedFullDate}${
                          formattedTime ? ` at ${formattedTime}` : ""
                        }\n📍 ${item.location || "Pirojpur Govt. High School"}\n\n👉 View event details & RSVP:\n${shareUrl}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Telegram */}
                    <a
                      href={`https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(
                        `🎓 ${item.title || "PGHS Alumni Event"}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Telegram</span>
                    </a>

                    {/* Facebook */}
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <span className="font-serif font-black">f</span>
                      <span>Facebook</span>
                    </a>

                    {/* LinkedIn */}
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-sky-700/20 hover:bg-sky-700 text-sky-300 hover:text-white border border-sky-600/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <span className="font-mono font-bold text-[10px]">
                        in
                      </span>
                      <span>LinkedIn</span>
                    </a>

                    {/* X (Twitter) */}
                    <a
                      href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-black text-slate-300 hover:text-white border border-white/10 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <span className="font-black text-xs">𝕏</span>
                      <span>Post</span>
                    </a>

                    {/* Instant QR Code Button */}
                    <button
                      onClick={() => setQrModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10 shadow-sm"
                    >
                      <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Show QR</span>
                    </button>

                    {/* Native Device Share Sheet */}
                    <button
                      onClick={shareNative}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600 hover:to-teal-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ml-auto"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Device Share</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Bottom Sticky Bar */}
        {!isEditing && (
          <div className="px-5 py-3.5 bg-slate-900 border-t border-white/10 flex items-center justify-between gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Close
            </button>

            <div className="flex items-center gap-2">
              {currentUser?.role === "ADMIN" && (
                <button
                  onClick={() => {
                    populateEditFields(item);
                    setIsEditing(true);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-all cursor-pointer flex items-center gap-1.5"
                  title="Edit this event"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit Event</span>
                </button>
              )}

              {type === "event" ? (
                <button
                  onClick={handleToggleRsvp}
                  disabled={rsvpBusy}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    rsvpStatus
                      ? "bg-slate-800 text-emerald-300 border border-emerald-500/40"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30"
                  }`}
                >
                  {rsvpStatus ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Registered ✓</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>RSVP Now</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={() => setDonationModalOpen(true)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-amber-500/30"
                >
                  <Heart className="w-4 h-4 fill-slate-950" />
                  <span>Support Cause</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Photo Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-5 right-5 z-70 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/20 transition-all cursor-pointer"
            aria-label="Close photo"
          >
            <X className="w-6 h-6" />
          </button>
          <RemoteImage
            src={selectedPhoto}
            alt="Event memory"
            className="max-h-[90vh] max-w-[94vw] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}

      {/* Donation Details Modal for Campaigns */}
      {donationModalOpen && (
        <div
          className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDonationModalOpen(false);
          }}
        >
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl space-y-6">
            <button
              onClick={() => setDonationModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2">
                <Heart className="w-6 h-6 fill-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white">
                Alumni Contribution Details
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Contribution details provided by the alumni organizers
              </p>
            </div>

            <div className="space-y-3">
              {paymentMethods.length === 0 ? (
                <p className="text-sm text-slate-300">
                  Contribution details are not available yet. Please contact the
                  campaign organizers.
                </p>
              ) : (
                paymentMethods.map((method) => (
                  <div
                    key={method.label}
                    className="p-4 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">
                        {method.label}
                      </p>
                      <p className="text-sm text-slate-300 whitespace-pre-wrap">
                        {method.details}
                      </p>
                    </div>
                    <button
                      aria-label={`Copy ${method.label} details`}
                      onClick={() =>
                        copyTextValue(method.label, method.details || "")
                      }
                      className="p-2 text-slate-300"
                    >
                      {copiedField === method.label ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-2">
              <PhoneCall className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Please include your <strong>SSC Batch Year</strong> and{" "}
                <strong>Name</strong> as reference when donating. For
                assistance, contact the Alumni Treasurer.
              </span>
            </div>

            <button
              onClick={() => setDonationModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>
      )}

      {/* Live QR Code Dialog Modal */}
      {qrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-slate-900 border border-white/15 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Instant Event QR
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Scan on phone to open directly
                  </p>
                </div>
              </div>
              <button
                onClick={() => setQrModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white shadow-inner">
              <RemoteImage
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
                  shareUrl,
                )}`}
                alt="Event QR Code"
                className="w-48 h-48 rounded-lg"
              />
              <span className="text-[10px] font-mono text-slate-700 mt-2 text-center truncate max-w-[200px]">
                {shareUrl}
              </span>
            </div>

            <div className="space-y-2">
              <button
                onClick={copyLink}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? "Link Copied!" : "Copy Realtime Link"}</span>
              </button>
              <button
                onClick={() => setQrModalOpen(false)}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
