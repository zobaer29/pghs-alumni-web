"use client";

import type { User, AuthResponse } from "@/lib/models";
import type {
  EventListItem,
  CampaignListItem,
} from "@/components/home/AllEventsSection";
import type { EventDetailItem } from "@/components/EventDetailModal";
import { useEffect, useState, useRef } from "react";
import { confirmAction, showError, showSuccess } from "@/lib/alerts";
import { apiFetch as fetch, apiUrl, parseJsonResponse } from "@/lib/api";

export type DetailType = "event" | "campaign";
export type CurrentUser = User;

const validTabs = [
  "home",
  "about",
  "feed",
  "directory",
  "moderation",
  "events",
];

export function useHomePage() {
  const [activeTab, setActiveTab] = useState("home");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const [dbEvents, setDbEvents] = useState<EventListItem[]>([]);
  const [dbCampaigns, setDbCampaigns] = useState<CampaignListItem[]>([]);

  const [listingPage, setListingPage] = useState(1);
  const [hasMoreListings, setHasMoreListings] = useState(false);
  const [loadingListings, setLoadingListings] = useState(false);
  const detailRequest = useRef<AbortController | null>(null);
  const authRevision = useRef(0);
  const loadMoreListings = async () => {
    if (loadingListings) return;
    setLoadingListings(true);
    try {
      const page = listingPage + 1;
      const [events, campaigns] = await Promise.all([
        fetch(apiUrl(`/api/events?page=${page}&limit=6`)).then((res) => {
          if (!res.ok) throw new Error("Events unavailable");
          return parseJsonResponse<EventListItem[]>(res);
        }),
        fetch(apiUrl(`/api/campaigns?page=${page}&limit=6`)).then((res) => {
          if (!res.ok) throw new Error("Campaigns unavailable");
          return parseJsonResponse<CampaignListItem[]>(res);
        }),
      ]);
      setDbEvents((prev) => [
        ...prev,
        ...events.filter(
          (item) => !prev.some((existing) => existing.id === item.id),
        ),
      ]);
      setDbCampaigns((prev) => [
        ...prev,
        ...campaigns.filter(
          (item) => !prev.some((existing) => existing.id === item.id),
        ),
      ]);
      setListingPage(page);
      setHasMoreListings(events.length === 6 || campaigns.length === 6);
    } catch {
      showError("Could not load more events", "Please try again.");
    } finally {
      setLoadingListings(false);
    }
  };
  const loadDetail = (item: EventDetailItem, type: DetailType) => {
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;
    fetch(
      apiUrl(`/api/${type === "event" ? "events" : "campaigns"}/${item.id}`),
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) throw new Error("Detail unavailable");
        return parseJsonResponse<
          EventDetailItem & { error?: string; message?: string }
        >(res);
      })
      .then((data) => {
        if (!controller.signal.aborted && data) setSelectedDetailItem(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDetailModalOpen(false);
          showError("Could not load details", "Please try again.");
        }
      });
  };

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDetailItem, setSelectedDetailItem] =
    useState<EventDetailItem | null>(null);
  const [selectedDetailType, setSelectedDetailType] =
    useState<DetailType>("event");
  const [detailInitialEditMode, setDetailInitialEditMode] = useState(false);

  const handleOpenDetail = (item: EventDetailItem, type: DetailType) => {
    setSelectedDetailItem(null);
    loadDetail(item, type);
    setSelectedDetailType(type);
    setDetailInitialEditMode(false);
    setDetailModalOpen(true);
    if (typeof window !== "undefined" && item?.id) {
      const url = new URL(window.location.href);
      url.searchParams.set(type, item.id);
      window.history.pushState(
        { modalOpen: true, type, id: item.id },
        "",
        url.toString(),
      );
    }
  };

  const handleOpenEdit = (item: EventDetailItem, type: DetailType) => {
    setSelectedDetailItem(null);
    loadDetail(item, type);
    setSelectedDetailType(type);
    setDetailInitialEditMode(true);
    setDetailModalOpen(true);
    if (typeof window !== "undefined" && item?.id) {
      const url = new URL(window.location.href);
      url.searchParams.set(type, item.id);
      window.history.pushState(
        { modalOpen: true, type, id: item.id },
        "",
        url.toString(),
      );
    }
  };

  const handleCloseDetail = () => {
    detailRequest.current?.abort();
    setDetailModalOpen(false);
    setDetailInitialEditMode(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("event");
      url.searchParams.delete("campaign");
      window.history.replaceState({}, "", url.toString());
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Remove legacy cached identities and tokens; restore only from the server session.
    try {
      localStorage.removeItem("alumni_user");
    } catch {}
    const controller = new AbortController();
    const revision = authRevision.current;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const restoreSession = async () => {
      try {
        const response = await fetch(apiUrl("/api/auth/me"), {
          signal: controller.signal,
          cache: "no-store",
        });
        if (controller.signal.aborted || revision !== authRevision.current)
          return;
        if (response.status === 401) {
          setCurrentUser(null);
          return;
        }
        if (!response.ok) throw new Error("Could not restore session.");
        const data = await parseJsonResponse<AuthResponse>(response);
        if (!data.user?.id) throw new Error("Invalid session response.");
        if (!controller.signal.aborted && revision === authRevision.current)
          setCurrentUser(data.user);
      } catch {
        // Retry temporary outages, and never overwrite a newer login or logout.
        if (!controller.signal.aborted && revision === authRevision.current)
          retryTimer = setTimeout(() => void restoreSession(), 5000);
      }
    };
    void restoreSession();
    const hashTab = window.location.hash.replace("#", "");
    let savedTab = hashTab;
    try {
      savedTab ||= localStorage.getItem("alumni_active_tab") || "";
    } catch {}
    const timer = setTimeout(() => {
      if (savedTab && validTabs.includes(savedTab)) setActiveTab(savedTab);
    }, 0);

    // Check for deep-linked event or campaign in URL query params
    const searchParams = new URLSearchParams(window.location.search);
    const eventParam = searchParams.get("event");
    const campaignParam = searchParams.get("campaign");

    if (eventParam) {
      fetch(apiUrl(`/api/events/${eventParam}`))
        .then((res) =>
          res.ok
            ? parseJsonResponse<
                EventDetailItem & { error?: string; message?: string }
              >(res)
            : null,
        )
        .then((data) => {
          if (data && data.id) {
            setSelectedDetailItem(data);
            setSelectedDetailType("event");
            setDetailInitialEditMode(false);
            setDetailModalOpen(true);
          }
        })
        .catch(() => {});
    } else if (campaignParam) {
      fetch(apiUrl(`/api/campaigns/${campaignParam}`))
        .then((res) =>
          res.ok
            ? parseJsonResponse<
                EventDetailItem & { error?: string; message?: string }
              >(res)
            : null,
        )
        .then((data) => {
          if (data && data.id) {
            setSelectedDetailItem(data);
            setSelectedDetailType("campaign");
            setDetailInitialEditMode(false);
            setDetailModalOpen(true);
          }
        })
        .catch(() => {});
    }

    const handlePopState = () => {
      const sp = new URLSearchParams(window.location.search);
      if (!sp.get("event") && !sp.get("campaign")) {
        setDetailModalOpen(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
      clearTimeout(timer);
      detailRequest.current?.abort();
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    fetch(apiUrl("/api/events?limit=6"))
      .then((res) => parseJsonResponse<EventListItem[]>(res))
      .then((data) => {
        if (Array.isArray(data)) {
          setDbEvents(data);
          if (data.length === 6) setHasMoreListings(true);
        }
      })
      .catch(() => {});

    fetch(apiUrl("/api/campaigns?limit=6"))
      .then((res) => parseJsonResponse<CampaignListItem[]>(res))
      .then((data) => {
        if (Array.isArray(data)) {
          setDbCampaigns(data);
          if (data.length === 6) setHasMoreListings(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleDeleteEvent = async (id: string) => {
    if (!currentUser?.id) return;
    if (
      !(await confirmAction(
        "Delete this event?",
        "This event will be permanently removed.",
      ))
    )
      return;

    try {
      const res = await fetch(apiUrl(`/api/events/${id}`), {
        method: "DELETE",
      });

      if (res.ok) {
        setDbEvents((prev) => prev.filter((event) => event.id !== id));
        if (selectedDetailItem?.id === id) {
          handleCloseDetail();
        }
        showSuccess("Event deleted");
      } else {
        showError("Could not delete event", "Please try again.");
      }
    } catch (error) {
      console.error("Delete event error:", error);
      showError("Could not delete event", "The server could not be reached.");
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!currentUser?.id) return;
    if (
      !(await confirmAction(
        "Delete this campaign?",
        "This campaign will be permanently removed.",
      ))
    )
      return;

    try {
      const res = await fetch(apiUrl(`/api/campaigns/${id}`), {
        method: "DELETE",
      });

      if (res.ok) {
        setDbCampaigns((prev) => prev.filter((campaign) => campaign.id !== id));
        if (selectedDetailItem?.id === id) {
          handleCloseDetail();
        }
        showSuccess("Campaign deleted");
      } else {
        showError("Could not delete campaign", "Please try again.");
      }
    } catch (error) {
      console.error("Delete campaign error:", error);
      showError(
        "Could not delete campaign",
        "The server could not be reached.",
      );
    }
  };

  const handleUpdateEvent = async (
    id: string,
    updatedData: Record<string, unknown>,
  ) => {
    if (!currentUser?.id) {
      showError(
        "Unauthorized",
        "You must be logged in as an admin to update events.",
      );
      return null;
    }

    try {
      const res = await fetch(apiUrl(`/api/events/${id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });

      const data = await parseJsonResponse<
        EventDetailItem & { error?: string; message?: string }
      >(res);
      if (res.ok && data?.id) {
        setDbEvents((prev) =>
          prev.map((ev) => (ev.id === id ? { ...ev, ...data } : ev)),
        );
        setSelectedDetailItem((prev) =>
          prev?.id === id ? { ...prev, ...data } : prev,
        );
        showSuccess("Event updated successfully!");
        return data;
      } else {
        showError(
          "Update Failed",
          data?.error || data?.message || "Could not update event.",
        );
        return null;
      }
    } catch (error) {
      console.error("Update event error:", error);
      showError("Update Error", "Unable to connect to the server.");
      return null;
    }
  };

  const handleUpdateCampaign = async (
    id: string,
    updatedData: Record<string, unknown>,
  ) => {
    if (!currentUser?.id) {
      showError(
        "Unauthorized",
        "You must be logged in as an admin to update campaigns.",
      );
      return null;
    }

    try {
      const res = await fetch(apiUrl(`/api/campaigns/${id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });

      const data = await parseJsonResponse<
        EventDetailItem & { error?: string; message?: string }
      >(res);
      if (res.ok && data?.id) {
        setDbCampaigns((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...data } : c)),
        );
        setSelectedDetailItem((prev) =>
          prev?.id === id ? { ...prev, ...data } : prev,
        );
        showSuccess("Campaign updated successfully!");
        return data;
      } else {
        showError(
          "Update Failed",
          data?.error || data?.message || "Could not update campaign.",
        );
        return null;
      }
    } catch (error) {
      console.error("Update campaign error:", error);
      showError("Update Error", "Unable to connect to the server.");
      return null;
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("alumni_active_tab", tab);
      } catch {}
      window.history.replaceState(null, "", `#${tab}`);
    }
  };

  const handleOpenAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenOwnProfile = () => {
    setProfileUser(null);
    setProfileModalOpen(true);
  };

  const handleAuthSuccess = (response: AuthResponse) => {
    if (response.user) {
      authRevision.current++;
      setCurrentUser(response.user);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(apiUrl("/api/auth/logout"), {
        method: "POST",
      });
      if (!response.ok) throw new Error("Logout failed");
      authRevision.current++;
      setCurrentUser(null);
      setProfileUser(null);
      setProfileModalOpen(false);
      setActiveTab("home");
      try {
        localStorage.removeItem("alumni_user");
      } catch {}
    } catch {
      showError("Could not log out", "Please try again.");
    }
  };

  return {
    loadMoreListings,
    hasMoreListings,
    loadingListings,
    activeTab,
    authModalOpen,
    profileModalOpen,
    profileUser,
    authMode,
    currentUser,
    dbEvents,
    dbCampaigns,
    detailModalOpen,
    selectedDetailItem,
    selectedDetailType,
    setProfileUser,
    setProfileModalOpen,
    setAuthModalOpen,
    setAuthMode,
    setCurrentUser,
    setDetailModalOpen,
    setSelectedDetailItem,
    detailInitialEditMode,
    setDetailInitialEditMode,
    handleOpenDetail,
    handleOpenEdit,
    handleCloseDetail,
    handleDeleteEvent,
    handleDeleteCampaign,
    handleUpdateEvent,
    handleUpdateCampaign,
    handleTabChange,
    handleOpenAuth,
    handleOpenOwnProfile,
    handleAuthSuccess,
    handleLogout,
  };
}
