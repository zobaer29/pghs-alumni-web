"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  ChevronDown,
  Compass,
  GraduationCap,
  Heart,
  HeartHandshake,
  Laptop,
  Scale,
  Stethoscope,
  Trophy,
} from "lucide-react";

interface Props {
  onExplore: (tab: string) => void;
  onJoin: () => void;
}

const alumniPillars = [
  {
    icon: Compass,
    title: "Mentorship & Careers",
    text: "1-on-1 guidance for civil service, tech, medicine, and foreign scholarships.",
    tag: "GROWTH",
    color: "text-emerald-400",
  },
  {
    icon: GraduationCap,
    title: "Student Scholarships",
    text: "Full SSC exam fees, books, and coaching aid for deserving PGHS students.",
    tag: "STUDENT AID",
    color: "text-amber-400",
  },
  {
    icon: Heart,
    title: "Teacher & Alumni Care",
    text: "Healthcare support and emergency aid for retired teachers and alumni.",
    tag: "WELFARE",
    color: "text-rose-400",
  },
  {
    icon: Laptop,
    title: "Campus Modernization",
    text: "Funding modern PCs, smart classroom displays, and science lab apparatus.",
    tag: "CAMPUS",
    color: "text-teal-400",
  },
  {
    icon: Trophy,
    title: "Reunions & Sports",
    text: "Biennial grand gatherings, commemorative magazines, and cricket leagues.",
    tag: "TRADITION",
    color: "text-amber-300",
  },
  {
    icon: HeartHandshake,
    title: "Disaster & Civic Relief",
    text: "Volunteer rapid-response during southern coastal cyclones and floods.",
    tag: "COMMUNITY",
    color: "text-emerald-300",
  },
];

const luminaryFields = [
  { id: "all", label: "All" },
  { id: "judiciary", label: "Civil Service & Law" },
  { id: "medicine", label: "Medicine & Health" },
  { id: "tech", label: "Engineering & Tech" },
  { id: "academia", label: "Academia" },
  { id: "industry", label: "Business" },
];

const luminaryItems = [
  {
    id: "judiciary",
    icon: Scale,
    field: "Civil Service & Law",
    highlights:
      "Supreme Court Advocates, District Judges, and BCS Cadre Officers.",
    stats: "240+ Officers",
  },
  {
    id: "medicine",
    icon: Stethoscope,
    field: "Medicine & Health",
    highlights:
      "Surgeons, specialists, and professors across premier medical colleges.",
    stats: "450+ Physicians",
  },
  {
    id: "tech",
    icon: Laptop,
    field: "Engineering & Tech",
    highlights: "Engineers in Silicon Valley, tech founders, and BUET faculty.",
    stats: "600+ Leads",
  },
  {
    id: "academia",
    icon: BookOpen,
    field: "Academia & Research",
    highlights:
      "University deans, scientists, award-winning authors, and scholars.",
    stats: "180+ Faculty",
  },
  {
    id: "industry",
    icon: Briefcase,
    field: "Business & Social Impact",
    highlights:
      "Commercial banking leaders, industrial executives, and social pioneers.",
    stats: "320+ Directors",
  },
];

const alumniStories = [
  {
    quote:
      "Walking past the red-brick building onto the green field taught me humility and ambition. The moral foundation received at PGHS guided my entire career.",
    author: "Dr. Masudul Karim",
    batch: "Batch '84",
    role: "Senior Consultant Cardiologist",
  },
  {
    quote:
      "The academic rigor and encouragement of our teachers allowed me to compete globally in technology. Giving back to this school is our greatest joy.",
    author: "Engr. K. M. Ahsanullah",
    batch: "Batch '02",
    role: "Cloud Architect, Toronto",
  },
];

export function AlumniCommunitySection({ onExplore, onJoin }: Props) {
  const [selectedField, setSelectedField] = useState("all");

  const filteredLuminaries =
    selectedField === "all"
      ? luminaryItems
      : luminaryItems.filter((item) => item.id === selectedField);

  return (
    <>
      {/* 2. THE 6 PILLARS - CLEAN & MINIMAL */}
      <section className="site-container py-12 sm:py-16">
        <div className="max-w-xl mb-8">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 block mb-1">
            ASSOCIATION PILLARS
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            What We Build Together.
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Beyond socializing, we actively support students, retired teachers,
            and each other.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {alumniPillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <Icon size={18} className={p.color} />
                    </div>
                    <span className="text-[9px] font-extrabold text-slate-400 bg-white/5 px-2 py-0.5 rounded">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {p.text}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5">
                  <button
                    onClick={() => onExplore("feed")}
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    View Updates <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. LUMINARIES - MINIMAL & CLEAN */}
      <section className="site-container py-12 sm:py-16">
        <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Award size={14} />
                <span>EXCELLENCE</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
                Where PGHS Alumni Lead
              </h2>
            </div>

            {/* Quick Filter */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
              {luminaryFields.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedField(f.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    selectedField === f.id
                      ? "bg-amber-400 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-white bg-slate-950/60"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {filteredLuminaries.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.field}
                  className="bg-slate-950/60 border border-white/5 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon size={16} className="text-amber-400" />
                        <h4 className="text-xs font-bold text-white">
                          {item.field}
                        </h4>
                      </div>
                      <span className="text-[10px] text-amber-300/90 font-bold">
                        {item.stats}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.highlights}
                    </p>
                  </div>
                </div>
              );
            })}

            <div className="bg-emerald-950/40 border border-emerald-500/25 rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-white">PGHS Graduate?</p>
                <p className="text-[11px] text-slate-300">
                  Add your profile to the network.
                </p>
              </div>
              <button
                onClick={onJoin}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shrink-0 cursor-pointer"
              >
                Register
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALUMNI VOICES - COMPACT & CLEAN */}
      <section className="site-container py-12 sm:py-16">
        <div className="max-w-xl mb-6">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 block mb-1">
            TESTIMONIALS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Memories That Stay.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {alumniStories.map((story) => (
            <div
              key={story.author}
              className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
            >
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-serif italic mb-4">
                &ldquo;{story.quote}&rdquo;
              </p>
              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-white block">{story.author}</strong>
                  <span className="text-slate-400 text-[11px]">
                    {story.role}
                  </span>
                </div>
                <span className="text-emerald-400 font-bold">
                  {story.batch}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 3-STEP MEMBERSHIP - MINIMAL */}
      <section className="site-container py-12 sm:py-16">
        <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Join in 3 Steps
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Free and verified for all former PGHS students.
              </p>
            </div>
            <button
              onClick={onJoin}
              className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shrink-0 shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              Register Now <ArrowRight size={13} className="inline ml-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                num: "01",
                title: "Submit Batch",
                text: "Sign up with your SSC batch year and contact.",
              },
              {
                num: "02",
                title: "Add Profile",
                text: "List your occupation, organization, and city.",
              },
              {
                num: "03",
                title: "Connect",
                text: "Find classmates, join discussions, and mentor.",
              },
            ].map((st) => (
              <div
                key={st.num}
                className="bg-slate-950/60 border border-white/5 rounded-xl p-4"
              >
                <span className="font-serif text-lg font-bold text-emerald-400 block mb-1">
                  {st.num}
                </span>
                <strong className="text-xs font-bold text-white block mb-0.5">
                  {st.title}
                </strong>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {st.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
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
