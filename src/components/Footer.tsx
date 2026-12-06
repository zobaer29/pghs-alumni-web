"use client";

import Image from "next/image";

interface Props {
  onExplore?: (tab: string) => void;
  onJoin?: () => void;
}

export function Footer({ onExplore, onJoin }: Props) {
  const navLinks = [
    { label: "Home", tab: "home" },
    { label: "Directory", tab: "directory" },
    { label: "Feed", tab: "feed" },
    { label: "Events", tab: "events" },
    { label: "About School", tab: "about" },
  ];

  return (
    <footer className="border-t border-white/10 bg-slate-950/90 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/5">
          {/* Brand */}
          <button
            onClick={() => onExplore?.("home")}
            className="flex items-center gap-3 text-left group cursor-pointer"
            aria-label="PGHS Alumni Home"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 p-1 flex items-center justify-center group-hover:border-emerald-500/40 transition-colors">
              <Image
                src="/img/optimized/crest-96.webp"
                width={36}
                height={36}
                alt="PGHS Crest"
                className="object-contain"
                unoptimized
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white tracking-tight group-hover:text-emerald-400 transition-colors">
                  PGHS Alumni
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Est. 1909
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Pirojpur Govt. High School Alumni Association
              </p>
            </div>
          </button>

          {/* Quick Nav Links */}
          <nav className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-xs">
            {navLinks.map((item) => (
              <button
                key={item.tab}
                onClick={() => onExplore?.(item.tab)}
                className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer font-medium"
              >
                {item.label}
              </button>
            ))}
            {onJoin && (
              <button
                onClick={onJoin}
                className="px-3 py-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-all cursor-pointer font-semibold"
              >
                Join Network
              </button>
            )}
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} PGHS Alumni Association. All rights
            reserved.
          </p>

          {/* zobaer */}
        </div>
      </div>
    </footer>
  );
}
