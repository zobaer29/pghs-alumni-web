import Link from "next/link";
import {
  signatureEvents,
  type SignatureEventSlug,
} from "@/lib/signature-events";
import styles from "./SignatureEventNav.module.css";

export function SignatureEventNav({ active }: { active: SignatureEventSlug }) {
  return (
    <div className={styles.bar}>
      <nav
        className={`site-container ${styles.nav}`}
        aria-label="Signature events"
      >
        {Object.entries(signatureEvents).map(([slug, event]) => (
          <Link
            key={slug}
            href={`/signature-events/${slug}`}
            aria-current={slug === active ? "page" : undefined}
          >
            {event.title}
          </Link>
        ))}
      </nav>
    </div>
  );
}
