import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Heart, Sparkles, Users } from "lucide-react";
import { SignatureEventNav } from "./SignatureEventNav";
import styles from "./ReunionComingSoon.module.css";

export function ReunionComingSoon() {
  return (
    <main className={styles.page}>
      <header className={`site-container ${styles.header}`}>
        <Link href="/#about">
          <ArrowLeft size={15} /> Back to our school
        </Link>
        <Link href="/" className={styles.wordmark}>
          PGHS ALUMNI
        </Link>
      </header>
      <SignatureEventNav active="reunion" />
      <section
        className={`site-container ${styles.hero}`}
        aria-labelledby="reunion-title"
      >
        <div className={styles.intro}>
          <p className={styles.eyebrow}>
            OUR SCHOOL. OUR PEOPLE. OUR HOMECOMING.
          </p>
          <span className={styles.status}>
            <span /> Reunion · Coming soon
          </span>
          <h1 id="reunion-title" className="bodoni-moda">
            Some friendships.
            <br />
            <em>A lifetime of stories.</em>
          </h1>
          <p lang="bn" className={styles.bangla}>
            আবার দেখা হবে, চেনা সেই আঙিনায়।
          </p>
          <p className={styles.copy}>
            The same familiar faces. The laughter we never forgot. A return to
            the place where so many of our stories began.
          </p>
          <p className={styles.note}>
            Something special is taking shape for our alumni community. Until we
            meet again, keep those school memories close.
          </p>
          <Link href="/" className={styles.cta}>
            Stay close to the community <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className={styles.art} aria-hidden="true">
          <div className={styles.orbit} />
          <Sparkles className={styles.sparkle} size={30} strokeWidth={1} />
          <div className={styles.invitation}>
            <div className={styles.cardTop}>
              <span>PIROJPUR GOVT. HIGH SCHOOL</span>
              <Heart size={14} />
            </div>
            <p className={styles.cardEyebrow}>AN OPEN INVITATION TO BELONG</p>
            <p className={`bodoni-moda ${styles.cardTitle}`}>
              Back to
              <br />
              <em>our beginning.</em>
            </p>
            <svg
              className={styles.school}
              viewBox="0 0 360 180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M14 156h332M32 150V74h296v76M22 74h316M144 150V52h72v98M136 52l44-30 44 30M154 52h52M172 150v-35a8 8 0 0 1 16 0v35M144 98h72" />
              <circle cx="180" cy="70" r="10" />
              <path d="M180 63v7l5 3" />
              {[48, 79, 110, 237, 268, 299].map((x) => (
                <g key={x}>
                  <path d={`M${x} 90h13v18h-13zM${x} 123h13v18h-13z`} />
                </g>
              ))}
              <path d="M12 150v-40m0 13c-20-8-6-33 0-35 11 4 18 27 0 35M348 150v-40m0 13c-18-8-7-33 0-35 11 4 18 27 0 35M158 162h44m-52 7h60" />
            </svg>
            <div className={styles.cardBottom}>
              <span>EVERY BATCH. ONE COMMUNITY.</span>
              <span>COMING SOON</span>
            </div>
          </div>
          <div className={styles.seal}>
            <Users size={21} strokeWidth={1.2} />
            <span>
              TOGETHER
              <br />
              AGAIN
            </span>
          </div>
          <p className={styles.artCaption}>
            THE BEST REUNIONS FEEL LIKE COMING HOME.
          </p>
        </div>
      </section>
      <section
        className={`site-container ${styles.memories}`}
        aria-label="What brings us back"
      >
        {[
          {
            icon: Users,
            title: "Faces we know by heart",
            copy: "Old classmates, favourite teachers, and the people who made school feel like home.",
          },
          {
            icon: Heart,
            title: "Stories that stay with us",
            copy: "The corridors, the classroom mischief, the friendships that travelled beyond the school gates.",
          },
          {
            icon: Sparkles,
            title: "More memories to make",
            copy: "A new chapter for every batch, with the same sense of belonging that brings us together.",
          },
        ].map(({ icon: Icon, title, copy }) => (
          <div key={title}>
            <Icon size={21} strokeWidth={1.3} />
            <h2 className="bodoni-moda">{title}</h2>
            <p>{copy}</p>
          </div>
        ))}
      </section>

      <footer className={`site-container ${styles.footer}`}>
        Pirojpur Government High School Alumni · Connected by our shared
        beginning.
      </footer>
    </main>
  );
}
