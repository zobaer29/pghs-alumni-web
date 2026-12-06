"use client";

import { RemoteImage } from "@/components/RemoteImage";

import { safeHtml } from "@/lib/safe-html";

import {
  ArrowRight,
  Calendar,
  ExternalLink,
  Heart,
  MapPin,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";

export interface EventItem {
  id: string;
  title: string;
  description?: string;
  startsAt: string | Date;
  endsAt?: string | Date;
  location?: string;
  coverUrl?: string;
  images?: string[];
  youtubeUrl?: string;
  [key: string]: unknown;
}

export interface CampaignItem {
  id: string;
  title: string;
  description?: string;
  raisedAmount?: number;
  goalAmount?: number;
  startsAt?: string | Date;
  endsAt?: string | Date;
  coverUrl?: string;
  images?: string[];
  youtubeUrl?: string;
  [key: string]: unknown;
}

export interface CurrentUserType {
  role?: string;
}

interface EventListSectionProps {
  title: string;
  subtitle: string;
  events: EventItem[];
  campaigns: CampaignItem[];
  currentUser: CurrentUserType | null;
  onOpenDetail: (
    item: EventItem | CampaignItem,
    type: "event" | "campaign",
  ) => void;
  onDeleteEvent: (id: string) => void;
  onDeleteCampaign: (id: string) => void;
  onViewAll: () => void;
}

export function EventListSection({
  title,
  subtitle,
  events,
  campaigns,
  currentUser,
  onOpenDetail,
  onDeleteEvent,
  onDeleteCampaign,
  onViewAll,
}: EventListSectionProps) {
  return (
    <section className="site-container editorial-section">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
        <div>
          <div className="eyebrow mb-2">
            <span className="status-dot" />
            <span>GATHERINGS & CAUSES</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-xl">
            {subtitle}
          </p>
        </div>
        <button
          onClick={onViewAll}
          className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-bold hover:underline shrink-0 cursor-pointer"
        >
          View All Events & Campaigns <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Events Grid */}
      {events.length === 0 ? (
        <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-10 text-center text-slate-400 text-sm">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="font-semibold text-slate-300">
            No upcoming events scheduled at this moment.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            New reunions, seminars, and batch gatherings will be announced here
            soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => {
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
                className="bg-slate-900/80 border border-white/10 rounded-3xl overflow-hidden group hover:border-emerald-500/40 transition-all flex flex-col justify-between shadow-xl hover:-translate-y-1"
              >
                <div>
                  {/* Thumbnail Cover or Banner */}
                  {ev.coverUrl ? (
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-950">
                      <RemoteImage
                        src={ev.coverUrl}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-950/30" />

                      {/* Floating Date Badge */}
                      {startDate && (
                        <div className="absolute top-3 left-3 z-10 flex flex-col items-center rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 px-3 py-1.5 shadow-lg">
                          <span className="text-[9px] font-extrabold text-emerald-400 font-mono uppercase">
                            {dateMonth}
                          </span>
                          <span className="text-lg font-black text-white leading-none my-0.5">
                            {dateDay}
                          </span>
                        </div>
                      )}

                      {/* Tag & Delete Button */}
                      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                          School Event
                        </span>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteEvent(ev.id);
                            }}
                            className="p-1.5 rounded-lg bg-rose-950/80 border border-rose-800/60 text-rose-300 hover:bg-rose-900 transition-all cursor-pointer shadow-md"
                            title="Delete Event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 pb-0 flex items-start justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase">
                        <Sparkles size={12} />
                        <span>School Event</span>
                      </div>
                      {["ADMIN", "SUPER_ADMIN"].includes(
                        currentUser?.role || "",
                      ) && (
                        <button
                          onClick={() => onDeleteEvent(ev.id)}
                          className="p-1.5 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-400 hover:text-rose-200 hover:bg-rose-900/60 transition-all cursor-pointer"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="p-6">
                    <h3
                      onClick={() => onOpenDetail(ev, "event")}
                      className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      {ev.title}
                    </h3>
                    <div
                      className="text-xs text-slate-300 mb-4 line-clamp-2 leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: safeHtml(ev.description || ""),
                      }}
                    />
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 border-t border-white/10 pt-4 mb-4">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span className="font-semibold text-slate-300">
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
                      <div className="flex items-center gap-1.5 max-w-[200px] truncate">
                        <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onOpenDetail(ev, "event")}
                    className="w-full py-2.5 rounded-xl bg-slate-800/90 hover:bg-emerald-600 hover:text-white text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer hover:shadow-emerald-500/20"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                    <span>View Event Details & RSVP</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fundraising Campaigns Grid */}
      {campaigns.length > 0 && (
        <div className="mt-14">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-amber-400" />
            <h3 className="text-xl font-bold text-white">
              Active Alumni Fundraising Initiatives
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaigns.map((camp) => {
              const percent = Math.min(
                100,
                Math.round(
                  ((camp.raisedAmount || 0) / (camp.goalAmount || 1)) * 100,
                ),
              );
              return (
                <div
                  key={camp.id}
                  className="bg-slate-900/80 border border-white/10 rounded-3xl flex flex-col justify-between overflow-hidden shadow-xl hover:border-amber-400/40 transition-all hover:-translate-y-1 group"
                >
                  <div>
                    {camp.coverUrl ? (
                      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                        <RemoteImage
                          src={camp.coverUrl}
                          alt={camp.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-950/30" />
                        <div className="absolute top-3 left-3">
                          <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                            Fundraising Campaign
                          </span>
                        </div>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCampaign(camp.id);
                            }}
                            className="absolute top-3 right-3 p-1.5 rounded-lg bg-rose-950/80 border border-rose-800/60 text-rose-300 hover:bg-rose-900 transition-all cursor-pointer"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 pb-0 flex items-center justify-between gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25 text-[11px] font-bold uppercase tracking-wider">
                          Fundraising Campaign
                        </span>
                        {["ADMIN", "SUPER_ADMIN"].includes(
                          currentUser?.role || "",
                        ) && (
                          <button
                            onClick={() => onDeleteCampaign(camp.id)}
                            className="p-1.5 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-400 hover:text-rose-200 hover:bg-rose-900/60 transition-all cursor-pointer"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}

                    <div className="p-6">
                      <h4
                        onClick={() => onOpenDetail(camp, "campaign")}
                        className="text-lg sm:text-xl font-bold text-white mb-2 cursor-pointer group-hover:text-amber-300 transition-colors"
                      >
                        {camp.title}
                      </h4>
                      <div
                        className="text-xs text-slate-300 mb-6 line-clamp-3 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: safeHtml(camp.description || ""),
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-6 pt-0">
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-950 rounded-full h-3.5 border border-white/10 mb-2 overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full rounded-full transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap justify-between items-center text-xs text-slate-300 font-semibold mb-4">
                      <span>
                        Raised: ৳{(camp.raisedAmount || 0).toLocaleString()}
                      </span>
                      <span className="text-amber-400 font-bold">
                        {percent}% funded
                      </span>
                      <span>
                        Target: ৳
                        {camp.goalAmount
                          ? camp.goalAmount.toLocaleString()
                          : "N/A"}
                      </span>
                    </div>

                    <button
                      onClick={() => onOpenDetail(camp, "campaign")}
                      className="w-full py-2.5 rounded-xl bg-slate-800/90 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-amber-400" />
                      <span>Contribute & View Details</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
