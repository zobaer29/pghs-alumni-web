import Link from "next/link";
import { ArrowUpRight, Moon, Trophy, Users } from "lucide-react";
import styles from "./SignatureEventCards.module.css";

const cards = [
  {
    slug: "night-tournament",
    title: "Night Tournament",
    label: "UNDER THE LIGHTS",
    copy: "Batch pride. Beautiful football. Explore the teams and memories that bring our field to life.",
    action: "Explore the tournament",
    icon: Trophy,
  },
  {
    slug: "reunion",
    title: "Reunion",
    label: "COMING SOON",
    copy: "Familiar faces and a lifetime of stories. A homecoming for every batch is taking shape.",
    action: "Discover our homecoming",
    icon: Users,
  },
  {
    slug: "iftar",
    title: "Iftar Gathering",
    label: "AROUND THE TABLE",
    copy: "An evening of gratitude and friendship. Revisit our shared tables and memories, year by year.",
    action: "Explore the gathering",
    icon: Moon,
  },
];

export function SignatureEventCards() {
  return (
    <section className={styles.section} aria-label="Our signature events">
      <p className={styles.eyebrow}>THREE TRADITIONS. ONE COMMUNITY.</p>
      <div className={styles.grid}>
        {cards.map(({ slug, title, label, copy, action, icon: Icon }) => (
          <Link
            key={slug}
            href={`/signature-events/${slug}`}
            className={styles.card}
          >
            <div className={styles.top}>
              <Icon size={27} strokeWidth={1.3} />
              <span>{label}</span>
            </div>
            <h3 className="bodoni-moda">{title}</h3>
            <p>{copy}</p>
            <div className={styles.action}>
              {action}
              <ArrowUpRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
