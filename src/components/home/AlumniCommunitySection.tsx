"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface Props {
  onExplore: (tab: string) => void;
  onJoin: () => void;
}

export function AlumniClosingSection({ onJoin, onExplore }: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "Who can register?",
      a: "All former students and teachers of Pirojpur Govt. High School are eligible for verified membership.",
    },
    {
      q: "How does verification work?",
      a: "Our alumni admin team cross-references batch records to maintain directory privacy and prevent spam.",
    },
    {
      q: "How can I volunteer as a Batch Coordinator?",
      a: "Send us a message below to represent your graduating cohort and help organize batch reunions.",
    },
    {
      q: "Are scholarship donations tracked?",
      a: "Yes. All campaign collections and student fund disbursements are fully audited and documented.",
    },
  ];

  return (
    <>
      {/* FAQ SECTION */}
      <section className="site-container py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-8">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 block mb-1">
              HELP
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
              Common Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4">
              Quick answers about membership, batches, and campaigns.
            </p>
            <a
              href="#contact"
              className="text-xs font-bold text-emerald-400 hover:underline"
            >
              Contact Admin Team &rarr;
            </a>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={faq.q}
                  className="bg-slate-900/60 border border-white/5 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform ${isOpen ? "rotate-180 text-emerald-400" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-300 border-t border-white/5 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL JOIN BANNER */}
      <section className="site-container pb-14">
        <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/25 rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white mb-1.5">
              You’ll Always Belong Here.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg">
              Come for the memories. Stay for the brotherhood and future PGHS
              students.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onJoin}
              className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-md shadow-emerald-500/25 cursor-pointer"
            >
              Join Network
            </button>
            <button
              onClick={() => onExplore("about")}
              className="px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-bold text-xs cursor-pointer"
            >
              School Story
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
