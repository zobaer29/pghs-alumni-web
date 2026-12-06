"use client";

import { RemoteImage } from "@/components/RemoteImage";
import { AdminAccess } from "@/components/AdminAccess";
import { DeveloperSupportAdmin } from "@/components/DeveloperSupportAdmin";

import type { User, Post, GuestMessage } from "@/lib/models";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  RefreshCw,
  Calendar,
  PlusCircle,
  DollarSign,
  MapPin,
  Mail,
  Edit3,
  Trash2,
  Check,
} from "lucide-react";
import { apiFetch as fetch, apiUrl, parseJsonResponse } from "@/lib/api";
import { confirmAction } from "@/lib/alerts";
import { ImageUploader } from "./ImageUploader";
import { RichTextEditor } from "./RichTextEditor";
import { EventDetailItem } from "./EventDetailModal";

interface ModerationPanelProps {
  currentUser?: User | null;
}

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

export const ModerationPanel: React.FC<ModerationPanelProps> = ({
  currentUser,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "members" | "posts" | "messages" | "create" | "coffee" | "access"
  >("members");
  const [createType, setCreateType] = useState<"event" | "campaign">("event");

  const [pendingMembers, setPendingMembers] = useState<User[]>([]);
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [moderationPage, setModerationPage] = useState(1);
  const [guestMessages, setGuestMessages] = useState<GuestMessage[]>([]);
  const [publishedEvents, setPublishedEvents] = useState<EventDetailItem[]>([]);
  const [publishedCampaigns, setPublishedCampaigns] = useState<
    EventDetailItem[]
  >([]);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingCampId, setEditingCampId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Event form state
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventStartsAt, setEventStartsAt] = useState("");
  const [eventCoverUrl, setEventCoverUrl] = useState("");
  const [eventImages, setEventImages] = useState<string[]>([]);
  const [eventYoutubeUrl, setEventYoutubeUrl] = useState("");
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);

  // Campaign form state
  const [campTitle, setCampTitle] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [campGoalAmount, setCampGoalAmount] = useState<number | "">("");
  const [campStartsAt, setCampStartsAt] = useState("");
  const [campEndsAt, setCampEndsAt] = useState("");
  const [campCoverUrl, setCampCoverUrl] = useState("");
  const [campImages, setCampImages] = useState<string[]>([]);
  const [campYoutubeUrl, setCampYoutubeUrl] = useState("");
  const [isSubmittingCamp, setIsSubmittingCamp] = useState(false);

  // Shared gallery upload temp state
  const [tempGalleryImg, setTempGalleryImg] = useState("");

  const memberId = currentUser?.id;

  const requestRef = useRef<AbortController | null>(null);
  const fetchPendingData = useCallback(
    async (requestedPage = 1) => {
      if (!memberId) return;
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      setIsLoading(true);
      setMessage(null);
      try {
        const get = async <T,>(url: string) => {
          const response = await fetch(apiUrl(url), {
            signal: controller.signal,
          });
          if (!response.ok)
            throw new Error(
              "Could not load moderation data. Please try again.",
            );
          return parseJsonResponse<T>(response);
        };
        const [users, posts, messages, events, campaigns] = await Promise.all([
          get<{ users: User[] }>(
            `/api/users?status=PENDING&page=${requestedPage}`,
          ),
          get<{ posts: Post[] }>(`/api/posts/moderation?page=${requestedPage}`),
          get<GuestMessage[]>(
            `/api/guest-messages?status=NEW&page=${requestedPage}`,
          ),
          get<EventDetailItem[]>(`/api/events?page=${requestedPage}`),
          get<EventDetailItem[]>(`/api/campaigns?page=${requestedPage}`),
        ]);
        if (controller.signal.aborted) return;
        setPendingMembers(users.users);
        setPendingPosts(posts.posts);
        setGuestMessages(messages);
        setPublishedEvents(events);
        setPublishedCampaigns(campaigns);
        setModerationPage(requestedPage);
      } catch {
        if (!controller.signal.aborted)
          setMessage("Could not load moderation data. Please try again.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    },
    [memberId],
  );

  const handleGuestMessageStatus = async (
    id: string,
    status: "IN_PROGRESS" | "RESOLVED",
  ) => {
    if (!memberId) return;
    try {
      const res = await fetch(apiUrl(`/api/guest-messages/${id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setGuestMessages((prev) => prev.filter((item) => item.id !== id));
        setMessage(
          `Guest message marked as ${status === "RESOLVED" ? "resolved" : "in progress"}.`,
        );
      }
    } catch (error) {
      console.error("Failed to update guest message:", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPendingData();
    }, 0);
    return () => {
      clearTimeout(timer);
      requestRef.current?.abort();
    };
  }, [fetchPendingData]);

  const handleUpdateUserStatus = async (
    userId: string,
    newStatus: "APPROVED" | "REJECTED",
  ) => {
    if (!memberId) return;
    try {
      const res = await fetch(apiUrl(`/api/users/${userId}/status`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await parseJsonResponse<{ error?: string }>(res);
      if (res.ok) {
        setMessage(`User status updated to '${newStatus}' successfully.`);
        setPendingMembers(pendingMembers.filter((m) => m.id !== userId));
      } else {
        setMessage(data.error || "Action failed.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    }
  };

  const handleReviewPost = async (
    postId: string,
    newStatus: "APPROVED" | "REJECTED",
  ) => {
    if (!memberId) return;
    try {
      const res = await fetch(apiUrl(`/api/posts/${postId}/review`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await parseJsonResponse<{ error?: string }>(res);
      if (res.ok) {
        setMessage(`Post status updated to '${newStatus}' successfully.`);
        setPendingPosts(pendingPosts.filter((p) => p.id !== postId));
      } else {
        setMessage(data.error || "Action failed.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    }
  };

  const handleStartEditEvent = async (ev: EventDetailItem) => {
    try {
      const response = await fetch(apiUrl(`/api/events/${ev.id}`));
      if (!response.ok) throw new Error("Could not load details");
      ev = await parseJsonResponse<EventDetailItem>(response);
    } catch {
      setMessage("Could not load details. Please try again.");
      return;
    }
    setEditingEventId(ev.id || null);
    setEventTitle(ev.title || "");
    setEventDesc(ev.description || "");
    setEventLocation(ev.location || "");
    setEventStartsAt(toDatetimeLocalString(ev.startsAt));
    setEventCoverUrl(ev.coverUrl || "");
    setEventImages(Array.isArray(ev.images) ? [...ev.images] : []);
    setEventYoutubeUrl(ev.youtubeUrl || "");
    setCreateType("event");
    window.scrollTo({ top: 350, behavior: "smooth" });
  };

  const handleCancelEditEvent = () => {
    setEditingEventId(null);
    setEventTitle("");
    setEventDesc("");
    setEventLocation("");
    setEventStartsAt("");
    setEventCoverUrl("");
    setEventImages([]);
    setEventYoutubeUrl("");
  };

  const handleStartEditCamp = async (camp: EventDetailItem) => {
    try {
      const response = await fetch(apiUrl(`/api/campaigns/${camp.id}`));
      if (!response.ok) throw new Error("Could not load details");
      camp = await parseJsonResponse<EventDetailItem>(response);
    } catch {
      setMessage("Could not load details. Please try again.");
      return;
    }
    setEditingCampId(camp.id || null);
    setCampTitle(camp.title || "");
    setCampDesc(camp.description || "");
    setCampGoalAmount(
      camp.goalAmount !== undefined && camp.goalAmount !== null
        ? camp.goalAmount
        : "",
    );
    setCampStartsAt(toDatetimeLocalString(camp.startsAt));
    setCampEndsAt(toDatetimeLocalString(camp.endsAt));
    setCampCoverUrl(camp.coverUrl || "");
    setCampImages(Array.isArray(camp.images) ? [...camp.images] : []);
    setCampYoutubeUrl(camp.youtubeUrl || "");
    setCreateType("campaign");
    window.scrollTo({ top: 350, behavior: "smooth" });
  };

  const handleCancelEditCamp = () => {
    setEditingCampId(null);
    setCampTitle("");
    setCampDesc("");
    setCampGoalAmount("");
    setCampStartsAt("");
    setCampEndsAt("");
    setCampCoverUrl("");
    setCampImages([]);
    setCampYoutubeUrl("");
  };

  const handleDeleteEventItem = async (id: string) => {
    if (!memberId) return;
    if (
      !(await confirmAction(
        "Delete this event?",
        "This event will be permanently deleted.",
      ))
    )
      return;
    try {
      const res = await fetch(apiUrl(`/api/events/${id}`), {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage("Event deleted successfully.");
        fetchPendingData();
      }
    } catch {
      setMessage("Failed to delete event.");
    }
  };

  const handleDeleteCampItem = async (id: string) => {
    if (!memberId) return;
    if (
      !(await confirmAction(
        "Delete this campaign?",
        "This campaign will be permanently deleted.",
      ))
    )
      return;
    try {
      const res = await fetch(apiUrl(`/api/campaigns/${id}`), {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage("Campaign deleted successfully.");
        fetchPendingData();
      }
    } catch {
      setMessage("Failed to delete campaign.");
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !eventTitle || !eventDesc || !eventStartsAt) return;

    setIsSubmittingEvent(true);
    setMessage(null);

    const isEditing = Boolean(editingEventId);
    const method = isEditing ? "PATCH" : "POST";
    const endpoint = isEditing
      ? `/api/events/${editingEventId}`
      : "/api/events";

    try {
      const res = await fetch(apiUrl(endpoint), {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDesc,
          location: eventLocation || undefined,
          startsAt: eventStartsAt,
          coverUrl: eventCoverUrl || undefined,
          images: eventImages.length > 0 ? eventImages : undefined,
          youtubeUrl: eventYoutubeUrl || undefined,
        }),
      });

      const data = await parseJsonResponse<{ error?: string }>(res);
      if (res.ok) {
        setMessage(
          isEditing
            ? "Event updated successfully!"
            : "Event published successfully!",
        );
        handleCancelEditEvent();
        fetchPendingData();
      } else {
        setMessage(data.error || "Action failed.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setIsSubmittingEvent(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !campTitle || !campDesc || !campStartsAt) return;

    setIsSubmittingCamp(true);
    setMessage(null);

    const isEditing = Boolean(editingCampId);
    const method = isEditing ? "PATCH" : "POST";
    const endpoint = isEditing
      ? `/api/campaigns/${editingCampId}`
      : "/api/campaigns";

    try {
      const res = await fetch(apiUrl(endpoint), {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: campTitle,
          description: campDesc,
          goalAmount: campGoalAmount ? Number(campGoalAmount) : undefined,
          startsAt: campStartsAt,
          endsAt: campEndsAt || undefined,
          coverUrl: campCoverUrl || undefined,
          images: campImages.length > 0 ? campImages : undefined,
          youtubeUrl: campYoutubeUrl || undefined,
        }),
      });

      const data = await parseJsonResponse<{ error?: string }>(res);
      if (res.ok) {
        setMessage(
          isEditing
            ? "Campaign updated successfully!"
            : "Fundraising campaign published successfully!",
        );
        handleCancelEditCamp();
        fetchPendingData();
      } else {
        setMessage(data.error || "Action failed.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setIsSubmittingCamp(false);
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="flex items-center justify-end gap-3 mb-4 text-sm text-slate-300">
        <button
          disabled={isLoading || moderationPage === 1}
          onClick={() => {
            const page = moderationPage - 1;
            setModerationPage(page);
            void fetchPendingData(page);
          }}
        >
          Previous page
        </button>
        <span>Page {moderationPage}</span>
        <button
          disabled={isLoading}
          onClick={() => {
            const page = moderationPage + 1;
            setModerationPage(page);
            void fetchPendingData(page);
          }}
        >
          Next page
        </button>
      </div>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/40 rounded-3xl p-6 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Moderation & Admin Panel
            </h2>
            <p className="text-xs text-slate-400">
              Manage member approvals, post moderation, and publish upcoming
              events or fundraising campaigns
            </p>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 w-full lg:w-auto">
          {currentUser?.role === "SUPER_ADMIN" && (
            <>
              <button
                onClick={() => setActiveSubTab("access")}
                className="px-4 py-2 text-xs"
              >
                Admin access
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab("coffee")}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeSubTab === "coffee" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"}`}
              >
                Developer Coffee
              </button>
            </>
          )}
          <button
            onClick={() => setActiveSubTab("members")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeSubTab === "members"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pending Members ({pendingMembers.length})
          </button>
          <button
            onClick={() => setActiveSubTab("posts")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeSubTab === "posts"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pending Posts ({pendingPosts.length})
          </button>
          <button
            onClick={() => setActiveSubTab("messages")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "messages"
                ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Guest Messages ({guestMessages.length})
          </button>
          <button
            onClick={() => setActiveSubTab("create")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "create"
                ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Publish New
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-950/90 border border-emerald-700 text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Subtab 1: Pending Members */}
      {currentUser?.role === "SUPER_ADMIN" && activeSubTab === "coffee" && (
        <DeveloperSupportAdmin />
      )}
      {currentUser?.role === "SUPER_ADMIN" && activeSubTab === "access" && (
        <AdminAccess />
      )}
      {activeSubTab === "members" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-bold text-white">
              Pending Member Applications
            </h3>
            <button
              onClick={() => fetchPendingData(moderationPage)}
              disabled={isLoading}
              aria-busy={isLoading}
              className="queue-refresh-button flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:text-white transition-all disabled:cursor-wait"
            >
              <RefreshCw
                aria-hidden="true"
                className="queue-refresh-icon w-3.5 h-3.5"
              />
              <span aria-live="polite">
                {isLoading ? "Refreshing…" : "Refresh Queue"}
              </span>
            </button>
          </div>

          {pendingMembers.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-sm">
              <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              No pending member applications. Database is up to date!
            </div>
          ) : (
            pendingMembers.map((member) => (
              <div
                key={member.id}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-base font-bold text-white">
                      {member.profile?.fullName || member.email}
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                      Batch {member.profile?.batchYear || "N/A"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p>
                      Email:{" "}
                      <span className="text-slate-200">{member.email}</span> |
                      Roll:{" "}
                      <span className="text-slate-200">
                        {member.profile?.rollNumber || "N/A"}
                      </span>
                    </p>
                    <p>
                      Phone:{" "}
                      <span className="text-slate-200">
                        {member.profile?.phone || "N/A"}
                      </span>{" "}
                      | Occupation:{" "}
                      <span className="text-emerald-300 font-medium">
                        {member.profile?.occupation || "N/A"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleUpdateUserStatus(member.id, "APPROVED")
                    }
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      handleUpdateUserStatus(member.id, "REJECTED")
                    }
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 hover:text-rose-300 text-slate-300 text-xs font-semibold transition-all border border-slate-700"
                  >
                    <XCircle className="w-4 h-4 text-rose-400" />
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Subtab 2: Pending Posts */}
      {activeSubTab === "posts" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-bold text-white">
              Pending Posts Moderation Queue
            </h3>
            <button
              onClick={() => fetchPendingData(moderationPage)}
              disabled={isLoading}
              aria-busy={isLoading}
              className="queue-refresh-button flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:text-white transition-all disabled:cursor-wait"
            >
              <RefreshCw
                aria-hidden="true"
                className="queue-refresh-icon w-3.5 h-3.5"
              />
              <span aria-live="polite">
                {isLoading ? "Refreshing…" : "Refresh Queue"}
              </span>
            </button>
          </div>

          {pendingPosts.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-sm">
              <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              Post queue is empty! No pending posts awaiting review.
            </div>
          ) : (
            pendingPosts.map((post) => (
              <div
                key={post.id}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs text-slate-300 font-medium">
                    Author:{" "}
                    <span className="text-white font-bold">
                      {post.author?.profile?.fullName || post.author?.email}
                    </span>{" "}
                    (Batch {post.author?.profile?.batchYear || "N/A"})
                  </div>
                </div>
                <p className="text-sm text-slate-200 mb-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/60">
                  {post.content}
                </p>

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleReviewPost(post.id, "APPROVED")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve & Publish
                  </button>
                  <button
                    onClick={() => handleReviewPost(post.id, "REJECTED")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 hover:text-rose-300 text-slate-300 text-xs font-semibold transition-all border border-slate-700"
                  >
                    <XCircle className="w-4 h-4 text-rose-400" />
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeSubTab === "messages" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-white">Guest Messages</h3>
              <p className="text-xs text-slate-400 mt-1">
                Questions submitted by visitors from the home page.
              </p>
            </div>
            <button
              onClick={() => fetchPendingData(moderationPage)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:text-white transition-all"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh Messages
            </button>
          </div>

          {guestMessages.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-sm">
              <Mail className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              No new guest messages.
            </div>
          ) : (
            guestMessages.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h4 className="text-base font-bold text-white">
                        {item.name}
                      </h4>
                      <span className="text-xs text-orange-300">
                        {item.email}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-3">
                      Received {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        handleGuestMessageStatus(item.id, "IN_PROGRESS")
                      }
                      className="px-3 py-2 rounded-xl bg-orange-500/10 border border-orange-400/30 text-orange-200 text-xs font-semibold hover:bg-orange-500/20 transition-all"
                    >
                      In progress
                    </button>
                    <button
                      onClick={() =>
                        handleGuestMessageStatus(item.id, "RESOLVED")
                      }
                      className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-200 text-xs font-semibold hover:bg-emerald-500/20 transition-all"
                    >
                      Resolved
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Subtab 3: Unified Creation Form */}
      {activeSubTab === "create" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto shadow-2xl">
          {/* Form Type Switcher */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">
                Publish New Content
              </h3>
              <p className="text-xs text-slate-400">
                Choose whether to publish an Event or a Fundraising Campaign
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setCreateType("event")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  createType === "event"
                    ? "bg-emerald-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Event
              </button>
              <button
                type="button"
                onClick={() => setCreateType("campaign")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  createType === "campaign"
                    ? "bg-teal-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                Campaign
              </button>
            </div>
          </div>

          {createType === "event" ? (
            /* EVENT FORM */
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="e.g. Annual Grand Reunion 2026"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Rich Text Editor for Description */}
              <RichTextEditor
                value={eventDesc}
                onChange={setEventDesc}
                placeholder="Detailed event description, program schedule, and instructions..."
                label="Description & Program Details"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Location / Venue
                  </label>
                  <input
                    type="text"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g. School Auditorium, Pirojpur"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={eventStartsAt}
                    onChange={(e) => setEventStartsAt(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* YouTube Video URL Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  YouTube Video Link / Embed URL (Optional)
                </label>
                <input
                  type="url"
                  value={eventYoutubeUrl}
                  onChange={(e) => setEventYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Cover Banner Uploader */}
              <div>
                <ImageUploader
                  value={eventCoverUrl}
                  onChange={setEventCoverUrl}
                  canUpload={Boolean(memberId)}
                  label="Event Main Cover Banner (ImgBB CDN)"
                />
              </div>

              {/* Multiple Gallery Images Uploader */}
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Attach Photo Gallery (Multiple Images)
                </label>
                <ImageUploader
                  value={tempGalleryImg}
                  onChange={(url) => {
                    if (url) {
                      setEventImages((prev) => [...prev, url]);
                      setTempGalleryImg("");
                    }
                  }}
                  canUpload={Boolean(memberId)}
                  label="Upload Gallery Photo"
                />
                {eventImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {eventImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-16 group"
                      >
                        <RemoteImage
                          src={img}
                          alt="Gallery thumb"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEventImages(
                              eventImages.filter((_, i) => i !== idx),
                            )
                          }
                          className="absolute top-1 right-1 bg-rose-950/80 text-rose-300 p-0.5 rounded-md hover:bg-rose-900"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 mt-4">
                {editingEventId && (
                  <button
                    type="button"
                    onClick={handleCancelEditEvent}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmittingEvent}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {editingEventId ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  {isSubmittingEvent
                    ? editingEventId
                      ? "Saving Changes..."
                      : "Publishing Event..."
                    : editingEventId
                      ? "Save Changes to Event"
                      : "Publish Event"}
                </button>
              </div>
            </form>
          ) : (
            /* CAMPAIGN FORM */
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={campTitle}
                  onChange={(e) => setCampTitle(e.target.value)}
                  placeholder="e.g. Science Lab Renovation Fund"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Rich Text Editor for Campaign Description */}
              <RichTextEditor
                value={campDesc}
                onChange={setCampDesc}
                placeholder="Describe the goals and purpose of this fundraising campaign..."
                label="Description & Campaign Details"
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Goal Target Amount (BDT ৳)
                </label>
                <input
                  type="number"
                  value={campGoalAmount}
                  onChange={(e) =>
                    setCampGoalAmount(
                      e.target.value === "" ? "" : Number(e.target.value),
                    )
                  }
                  placeholder="e.g. 500000"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={campStartsAt}
                    onChange={(e) => setCampStartsAt(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={campEndsAt}
                    onChange={(e) => setCampEndsAt(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* YouTube Video Link Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Campaign YouTube Video Link (Optional)
                </label>
                <input
                  type="url"
                  value={campYoutubeUrl}
                  onChange={(e) => setCampYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Campaign Cover Banner */}
              <div>
                <ImageUploader
                  value={campCoverUrl}
                  onChange={setCampCoverUrl}
                  canUpload={Boolean(memberId)}
                  label="Campaign Main Cover Banner (ImgBB CDN)"
                />
              </div>

              {/* Multiple Gallery Images Uploader */}
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Attach Photo Gallery (Multiple Images)
                </label>
                <ImageUploader
                  value={tempGalleryImg}
                  onChange={(url) => {
                    if (url) {
                      setCampImages((prev) => [...prev, url]);
                      setTempGalleryImg("");
                    }
                  }}
                  canUpload={Boolean(memberId)}
                  label="Upload Gallery Photo"
                />
                {campImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {campImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-16 group"
                      >
                        <RemoteImage
                          src={img}
                          alt="Gallery thumb"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setCampImages(
                              campImages.filter((_, i) => i !== idx),
                            )
                          }
                          className="absolute top-1 right-1 bg-rose-950/80 text-rose-300 p-0.5 rounded-md hover:bg-rose-900"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 mt-4">
                {editingCampId && (
                  <button
                    type="button"
                    onClick={handleCancelEditCamp}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmittingCamp}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {editingCampId ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  {isSubmittingCamp
                    ? editingCampId
                      ? "Saving Changes..."
                      : "Publishing Campaign..."
                    : editingCampId
                      ? "Save Changes to Campaign"
                      : "Publish Campaign"}
                </button>
              </div>
            </form>
          )}

          {/* Published Gatherings & Causes Management List */}
          <div className="mt-12 pt-8 border-t border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Published Gatherings & Causes</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold">
                    {publishedEvents.length + publishedCampaigns.length}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Quickly edit or delete active events and causes currently live
                  on the portal.
                </p>
              </div>
            </div>

            {publishedEvents.length === 0 && publishedCampaigns.length === 0 ? (
              <div className="text-center p-8 rounded-2xl bg-slate-950/40 border border-slate-800 text-slate-500 text-xs">
                No published events or campaigns yet. Use the form above to
                publish your first one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {publishedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      {ev.coverUrl ? (
                        <RemoteImage
                          src={ev.coverUrl}
                          alt={ev.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-800"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                          <Calendar className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase">
                            Event
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {new Date(
                              ev.startsAt || ev.createdAt || "",
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white truncate">
                          {ev.title}
                        </h4>
                        {ev.location && (
                          <p className="text-[11px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{ev.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => handleStartEditEvent(ev)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteEventItem(ev.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}

                {publishedCampaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      {camp.coverUrl ? (
                        <RemoteImage
                          src={camp.coverUrl}
                          alt={camp.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-800"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-amber-950/40 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                          <DollarSign className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase">
                            Campaign
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Raised: ৳{(camp.raisedAmount || 0).toLocaleString()}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white truncate">
                          {camp.title}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Goal: ৳
                          {camp.goalAmount
                            ? camp.goalAmount.toLocaleString()
                            : "Open"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => handleStartEditCamp(camp)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteCampItem(camp.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
