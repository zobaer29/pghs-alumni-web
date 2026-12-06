"use client";

import { RemoteImage } from "@/components/RemoteImage";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import type { CurrentUser } from "@/hooks/useHomePage";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode: "login" | "register") => void;
  currentUser: CurrentUser | null;
  onLogout: () => void;
  onOpenProfile?: () => void;
}

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenAuth,
  currentUser,
  onLogout,
  onOpenProfile,
}: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [, startTransition] = useTransition();

  const navItems = [
    { id: "home", label: "Home", mobileIcon: Home },
    { id: "about", label: "Our School", mobileIcon: GraduationCap },
    { id: "directory", label: "Directory", mobileIcon: Users },
    {
      id: "events",
      label: "Events & Causes",
      mobileIcon: Calendar,
      hasLiveDot: true,
    },
    { id: "feed", label: "Community Feed", mobileIcon: MessageSquareQuote },
    ...(["ADMIN", "SUPER_ADMIN"].includes(currentUser?.role || "")
      ? [
          {
            id: "moderation",
            label: "Admin Panel",
            mobileIcon: ShieldCheck,
            badge: "Admin",
          },
        ]
      : []),
  ];

  // Dynamic scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keyboard navigation & responsive listener
  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 840) setOpen(false);
    };
    window.addEventListener("keydown", handleKeydown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Body scroll lock on mobile drawer open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (tab: string) => {
    setOpen(false);
    if (activeTab !== tab) {
      startTransition(() => {
        setActiveTab(tab);
      });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const userDisplayName =
    currentUser?.profile?.fullName?.trim() ||
    currentUser?.email?.split("@")[0] ||
    "Alumni Member";

  const userInitials = (userDisplayName || "A")
    .split(" ")
    .map((n: string) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const userBatchYear = currentUser?.profile?.batchYear;

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="site-container header-inner">
        {/* Brand Crest & Monogram */}
        <button
          className="brand cursor-pointer group flex items-center gap-3 select-none text-left"
          onClick={() => go("home")}
          aria-label="Pirojpur Govt. High School Alumni Home"
        >
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full ">
              <Image
                src="/img/optimized/crest-96.webp"
                width={38}
                height={38}
                alt="PGHS Crest"
                priority
                unoptimized
                className="w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950 shadow-xs shadow-emerald-500/60" />
          </div>
          <span className="flex flex-col">
            <strong className="text-[15px] sm:text-base font-extrabold tracking-tight text-white group-hover:text-emerald-300 transition-colors leading-tight">
              PGHS<span className="brand-accent text-emerald-400"> Alumni</span>
            </strong>
            <small className="text-[8.5px] font-bold tracking-[0.14em] text-slate-400 uppercase mt-0.5 font-mono">
              PIROJPUR GOVT. HIGH SCHOOL • EST. 1909
            </small>
          </span>
        </button>

        {/* Clean, Refined Desktop Navigation */}
        <nav
          className="desktop-nav flex items-center gap-1 lg:gap-2"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                aria-current={isActive ? "page" : undefined}
                onClick={() => go(item.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer select-none ${
                  isActive
                    ? "text-white bg-emerald-500/15 border border-emerald-500/35 shadow-sm shadow-emerald-500/20 font-bold"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
              >
                <span>{item.label}</span>
                {item.hasLiveDot && (
                  <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
                )}
                {item.badge && (
                  <span className="ml-1.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase font-mono">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Header Action Buttons (Right) */}
        <div className="header-actions flex items-center gap-2 sm:gap-3">
          <div className="header-desktop-actions flex items-center gap-2">
            {currentUser ? (
              <>
                <button
                  className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-white/10 hover:border-emerald-500/40 text-xs text-slate-200 cursor-pointer shadow-sm transition-all"
                  onClick={onOpenProfile}
                  title="View your alumni profile"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-black text-[10px] overflow-hidden border border-emerald-400/40 shrink-0">
                    {currentUser.profile?.photoUrl ? (
                      <RemoteImage
                        src={currentUser.profile.photoUrl}
                        alt={userDisplayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{userInitials}</span>
                    )}
                  </div>
                  <span className="font-semibold text-slate-200 group-hover:text-white max-w-[110px] truncate">
                    {userDisplayName.split(" ")[0]}
                  </span>
                  {userBatchYear && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/50 font-mono font-bold">
                      &apos;{String(userBatchYear).slice(-2)}
                    </span>
                  )}
                </button>

                <button
                  className="p-2 rounded-full bg-slate-900/80 hover:bg-rose-950/60 border border-white/10 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-all cursor-pointer text-xs"
                  onClick={onLogout}
                  title="Sign out of account"
                  aria-label="Log Out"
                >
                  <LogOut size={14} />
                </button>
              </>
            ) : (
              <>
                <button
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5 cursor-pointer border border-transparent hover:border-white/10"
                  onClick={() => onOpenAuth("login")}
                >
                  <LogIn size={13} className="text-emerald-400" />
                  <span>Log In</span>
                </button>
                <button
                  className="px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-md shadow-emerald-500/25 transition-all flex items-center gap-1.5 hover:shadow-emerald-500/40 hover:-translate-y-0.5 cursor-pointer"
                  onClick={() => onOpenAuth("register")}
                >
                  <span>Join Network</span>
                  <ArrowUpRight size={13} />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            className="menu-toggle cursor-pointer"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            <div className="relative w-5 h-5 flex items-center justify-center">
              <span
                className={`absolute transition-all duration-300 ease-out transform ${
                  open
                    ? "rotate-90 opacity-0 scale-75"
                    : "rotate-0 opacity-100 scale-100"
                }`}
              >
                <Menu size={20} />
              </span>
              <span
                className={`absolute transition-all duration-300 ease-out transform ${
                  open
                    ? "rotate-0 opacity-100 scale-100"
                    : "-rotate-90 opacity-0 scale-75"
                }`}
              >
                <X size={20} />
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Backdrop Overlay */}
      <div
        className={`mobile-nav-backdrop ${open ? "open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Navigation Drawer with Smooth Slide & Blur */}
      <div
        className={`mobile-nav-wrapper ${open ? "open" : ""}`}
        aria-hidden={!open}
      >
        <div className="mobile-nav-inner">
          <nav
            id="mobile-navigation"
            className="mobile-nav-content"
            aria-label="Mobile navigation"
          >
            {/* If logged in, show user profile card in mobile header */}
            {currentUser ? (
              <div className="p-3 mb-2 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/25 flex items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shrink-0 border border-emerald-400/50 overflow-hidden">
                    {currentUser.profile?.photoUrl ? (
                      <RemoteImage
                        src={currentUser.profile.photoUrl}
                        alt={userDisplayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{userInitials}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {userDisplayName}
                    </p>
                    <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span>
                        {userBatchYear
                          ? `SSC Batch ${userBatchYear}`
                          : "PGHS Alumni"}
                      </span>
                      {["ADMIN", "SUPER_ADMIN"].includes(
                        currentUser.role || "",
                      ) && (
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded border border-amber-500/30 uppercase font-extrabold">
                          Admin
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setOpen(false);
                    onOpenProfile?.();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-white/10 shrink-0 cursor-pointer"
                >
                  Profile
                </button>
              </div>
            ) : (
              <div className="p-3 mb-2 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-white">
                    PGHS Alumni Network
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Pirojpur Govt. High School • Est. 1909
                  </p>
                </div>
                <button
                  onClick={() => {
                    setOpen(false);
                    onOpenAuth("register");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-md cursor-pointer shrink-0"
                >
                  Join Free
                </button>
              </div>
            )}

            {/* Mobile Nav list items */}
            {navItems.map((item, index) => {
              const Icon = item.mobileIcon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => go(item.id)}
                  className={`cursor-pointer w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    isActive
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold"
                      : "text-slate-300 hover:bg-white/5 border-transparent"
                  }`}
                  tabIndex={open ? 0 : -1}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-emerald-400 font-extrabold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      0{index + 1}
                    </span>
                    <Icon
                      size={16}
                      className={
                        isActive ? "text-emerald-400" : "text-slate-400"
                      }
                    />
                    <span className="text-sm">{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 uppercase">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    size={16}
                    className={isActive ? "text-emerald-400" : "text-slate-500"}
                  />
                </button>
              );
            })}

            {/* Mobile Auth actions footer */}
            <div className="pt-3 border-t border-white/10 mt-2 flex flex-col gap-2">
              {currentUser ? (
                <>
                  <button
                    onClick={() => {
                      setOpen(false);
                      onOpenProfile?.();
                    }}
                    className="cursor-pointer flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10 text-emerald-400 text-sm font-semibold"
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="flex items-center gap-2">
                      <User size={16} /> My Full Profile
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setOpen(false);
                      onLogout();
                    }}
                    className="cursor-pointer flex items-center justify-between p-3 rounded-xl bg-rose-950/20 border border-rose-900/30 text-rose-400 hover:text-rose-300 text-sm font-semibold"
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="flex items-center gap-2">
                      <LogOut size={16} /> Sign Out of Alumni Account
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setOpen(false);
                      onOpenAuth("login");
                    }}
                    className="cursor-pointer flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10 text-slate-200 text-sm font-semibold"
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="flex items-center gap-2">
                      <LogIn size={16} className="text-emerald-400" /> Member
                      Login
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setOpen(false);
                      onOpenAuth("register");
                    }}
                    className="cursor-pointer flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold shadow-lg shadow-emerald-600/30"
                    tabIndex={open ? 0 : -1}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles size={16} /> Join Alumni Network
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
