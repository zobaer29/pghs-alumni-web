"use client";

import { SignatureEventCards } from "./SignatureEventCards";

import { RemoteImage } from "@/components/RemoteImage";

import type { User } from "@/lib/models";

import { safeHtml } from "@/lib/safe-html";

import { useMemo, useState } from "react";
import {
  Calendar,
  Edit3,
  ExternalLink,
  Heart,
  MapPin,
  Plus,
  Search,
  Target,
  Trash2,
} from "lucide-react";

export interface EventListItem {
  id: string;
  title: string;
  description?: string;
  startsAt: string | Date;
  location?: string;
  coverUrl?: string;
  images?: string[];
  youtubeUrl?: string;
  [key: string]: unknown;
}

export interface CampaignListItem {
  id: string;
  title: string;
  description?: string;
  raisedAmount?: number;
  goalAmount?: number;
  coverUrl?: string;
  images?: string[];
  youtubeUrl?: string;
  [key: string]: unknown;
}

interface AllEventsSectionProps {
  currentUser: User | null;
  dbEvents: EventListItem[];
  dbCampaigns: CampaignListItem[];
  onOpenDetail: (
    item: EventListItem | CampaignListItem,
    type: "event" | "campaign",
  ) => void;
  onEditItem?: (
    item: EventListItem | CampaignListItem,
    type: "event" | "campaign",
  ) => void;
  onDeleteEvent: (id: string) => void;
  onDeleteCampaign: (id: string) => void;
  onOpenModeration: () => void;
}

export function AllEventsSection({
  currentUser,
  dbEvents,
  dbCampaigns,
  onOpenDetail,
  onEditItem,
  onDeleteEvent,
  onDeleteCampaign,
  onOpenModeration,
}: AllEventsSectionProps) {
  const [filterType, setFilterType] = useState<"all" | "event" | "campaign">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEvents = useMemo(() => {
    return dbEvents.filter((ev) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        ev.title?.toLowerCase().includes(q) ||
        ev.location?.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q)
      );
    });
  }, [dbEvents, searchQuery]);

  const filteredCampaigns = useMemo(() => {
    return dbCampaigns.filter((camp) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        camp.title?.toLowerCase().includes(q) ||
        camp.description?.toLowerCase().includes(q)
      );
    });
  }, [dbCampaigns, searchQuery]);

  const showEvents = filterType === "all" || filterType === "event";
  const showCampaigns = filterType === "all" || filterType === "campaign";

  const totalResults =
    (showEvents ? filteredEvents.length : 0) +
    (showCampaigns ? filteredCampaigns.length : 0);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10 pb-8 border-b border-white/10">
        <div>
          <div className="eyebrow mb-2">
            <span className="status-dot" />
            <span>ALUMNI GATHERINGS & CAUSES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Events & Fundraising Campaigns
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Stay connected with Pirojpur Govt. High School reunions, academic
            summits, batch get-togethers, and charitable initiatives.
          </p>
        </div>

        {currentUser &&
          ["ADMIN", "SUPER_ADMIN"].includes(currentUser.role || "") && (
            <button
              onClick={onOpenModeration}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all cursor-pointer hover:scale-105 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Event / Cause</span>
            </button>
          )}
      </div>

      <SignatureEventCards />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
        {/* Type Filter Pills */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-white/10 w-fit">
          <button
            onClick={() => setFilterType("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === "all"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Items ({dbEvents.length + dbCampaigns.length})
          </button>
          <button
            onClick={() => setFilterType("event")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterType === "event"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Events ({dbEvents.length})</span>
          </button>
          <button
            onClick={() => setFilterType("campaign")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterType === "campaign"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Campaigns ({dbCampaigns.length})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search events by title, venue, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Grid of Results */}
      {totalResults === 0 ? (
        <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-12 text-center text-slate-400 text-sm max-w-xl mx-auto my-8">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h4 className="text-white font-bold text-base mb-1">
            No items match your criteria
          </h4>
          <p className="text-xs text-slate-500 mb-6">
            {searchQuery
              ? `No events or campaigns found matching "${searchQuery}". Try refining your search.`
              : "No events or campaigns published yet. Check back soon!"}
          </p>
          {currentUser &&
          ["ADMIN", "SUPER_ADMIN"].includes(currentUser.role || "") ? (
            <button
              onClick={onOpenModeration}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event from Admin Panel</span>
            </button>
          ) : (
            searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Clear Search Filter
              </button>
            )
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Events Cards */}
          {showEvents &&
            filteredEvents.map((ev) => {
              const startDate = ev.startsAt ? new Date(ev.startsAt) : null;
              const dateMonth = startDate
                ? startDate
                    .toLocaleDateString("en-US", { month: "short" })
                    .toUpperCase()
                : "DATE";
              const dateDay = startDate ? startDate.getDate() : "--";
              const timeString = startDate
                ? startDate.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })
                : null;

              return (
                <div
                  key={ev.id}
                  className="bg-slate-900/80 border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl hover:border-emerald-500/40 transition-all hover:-translate-y-1 group"
                >
                  <div>
                    {/* Media Cover */}
                    {ev.coverUrl ? (
                      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                        <RemoteImage
                          src={ev.coverUrl}
                          alt={ev.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-950/20" />

                        {startDate && (
                          <div className="absolute top-3 left-3 z-10 flex flex-col items-center rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 px-2.5 py-1 shadow-md">
                            <span className="text-[9px] font-extrabold text-emerald-400 font-mono uppercase">
                              {dateMonth}
                            </span>
                            <span className="text-base font-black text-white leading-none my-0.5">
                              {dateDay}
                            </span>
                          </div>
                        )}

                        <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                            Event
                          </span>
                          {["ADMIN", "SUPER_ADMIN"].includes(
                            currentUser?.role || "",
                          ) && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onEditItem) onEditItem(ev, "event");
                                  else onOpenDetail(ev, "event");
                                }}
                                className="p-1 rounded-lg bg-amber-950/80 border border-amber-800/60 text-amber-300 hover:bg-amber-900 transition-all cursor-pointer"
                                title="Edit Event"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteEvent(ev.id);
                                }}
                                className="p-1 rounded-lg bg-rose-950/80 border border-rose-800/60 text-rose-300 hover:bg-rose-900 transition-all cursor-pointer"
                                title="Delete Event"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 pb-0 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 text-[10px] font-bold uppercase">
                          Upcoming Event
                        </span>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                if (onEditItem) onEditItem(ev, "event");
                                else onOpenDetail(ev, "event");
                              }}
                              className="p-1.5 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300 hover:text-amber-200 hover:bg-amber-900/60 transition-all cursor-pointer"
                              title="Edit Event"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteEvent(ev.id)}
                              className="p-1.5 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-400 hover:text-rose-200 hover:bg-rose-900/60 transition-all cursor-pointer"
                              title="Delete Event"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="p-5">
                      <h3
                        onClick={() => onOpenDetail(ev, "event")}
                        className="text-base sm:text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        {ev.title}
                      </h3>
                      <div
                        className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: safeHtml(ev.description || ""),
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 border-t border-white/10 pt-3 mb-4">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        <span>
                          {startDate
                            ? startDate.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "TBA"}
                        </span>
                        {timeString && (
                          <span className="text-[11px] text-slate-400">
                            ({timeString})
                          </span>
                        )}
                      </div>
                      {ev.location && (
                        <div className="flex items-center gap-1.5 min-w-0 truncate">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => onOpenDetail(ev, "event")}
                      className="w-full py-2.5 rounded-xl bg-slate-800/90 hover:bg-emerald-600 hover:text-white text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Details & RSVP</span>
                    </button>
                  </div>
                </div>
              );
            })}

          {/* Campaigns Cards */}
          {showCampaigns &&
            filteredCampaigns.map((camp) => {
              const percent = Math.min(
                100,
                Math.round(
                  ((camp.raisedAmount || 0) / (camp.goalAmount || 1)) * 100,
                ),
              );
              return (
                <div
                  key={camp.id}
                  className="bg-slate-900/80 border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl hover:border-amber-400/40 transition-all hover:-translate-y-1 group"
                >
                  <div>
                    {camp.coverUrl ? (
                      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                        <RemoteImage
                          src={camp.coverUrl}
                          alt={camp.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-950/20" />
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                            Campaign
                          </span>
                        </div>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <div className="absolute top-3 right-3 flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onEditItem) onEditItem(camp, "campaign");
                                else onOpenDetail(camp, "campaign");
                              }}
                              className="p-1 rounded-lg bg-amber-950/80 border border-amber-800/60 text-amber-300 hover:bg-amber-900 transition-all cursor-pointer"
                              title="Edit Campaign"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCampaign(camp.id);
                              }}
                              className="p-1 rounded-lg bg-rose-950/80 border border-rose-800/60 text-rose-300 hover:bg-rose-900 transition-all cursor-pointer"
                              title="Delete Campaign"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-5 pb-0 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/50 text-[10px] font-bold uppercase">
                          Fundraising Campaign
                        </span>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                if (onEditItem) onEditItem(camp, "campaign");
                                else onOpenDetail(camp, "campaign");
                              }}
                              className="p-1.5 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300 hover:text-amber-200 hover:bg-amber-900/60 transition-all cursor-pointer"
                              title="Edit Campaign"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteCampaign(camp.id)}
                              className="p-1.5 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-400 hover:text-rose-200 hover:bg-rose-900/60 transition-all cursor-pointer"
                              title="Delete Campaign"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="p-5">
                      <h3
                        onClick={() => onOpenDetail(camp, "campaign")}
                        className="text-base sm:text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        {camp.title}
                      </h3>
                      <div
                        className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: safeHtml(camp.description || ""),
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <div className="w-full bg-slate-950 rounded-full h-3 border border-white/10 mb-2 overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full rounded-full transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-300 font-semibold mb-3">
                      <span>
                        Raised: ৳{(camp.raisedAmount || 0).toLocaleString()}
                      </span>
                      <span className="text-amber-400 font-bold">
                        {percent}%
                      </span>
                      <span>
                        Goal: ৳
                        {camp.goalAmount
                          ? camp.goalAmount.toLocaleString()
                          : "Open"}
                      </span>
                    </div>

                    <button
                      onClick={() => onOpenDetail(camp, "campaign")}
                      className="w-full py-2.5 rounded-xl bg-slate-800/90 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-amber-400" />
                      <span>Contribute & Details</span>
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </section>
  );
}
