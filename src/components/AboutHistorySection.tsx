"use client";

import Link from "next/link";
import styles from "./AboutCommunity.module.css";

import { CampusImage } from "./CampusImage";
import {
  GraduationCap,
  Users,
  Trophy,
  Moon,
  CalendarDays,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  MapPin,
  Trees,
} from "lucide-react";

const history = [
  {
    year: "1866–67",
    title: "The early beginnings",
    text: "Historical accounts trace the school's roots to the National School.",
  },
  {
    year: "1882",
    title: "A growing institution",
    text: "The school expanded to serve students beyond its initial junior level.",
  },
  {
    year: "1909",
    title: "A new chapter",
    text: "Government status was declared on 19 April; operations began on 1 July.",
  },
  {
    year: "2021",
    title: "Coming together again",
    text: "Alumni held the One Century and One Decade reunion on 3 December.",
  },
];
const facts = [
  ["Institution", "Pirojpur Government High School"],
  ["বাংলা নাম", "পিরোজপুর সরকারি উচ্চ বিদ্যালয়"],
  ["EIIN", "102901"],
  ["Management", "Government"],
  ["Education board", "Board of Intermediate and Secondary Education, Barisal"],
  ["Medium", "Bengali"],
  ["Location", "Post Office Road, Pirojpur 8500, Bangladesh"],
];

interface AboutHistorySectionProps {
  onExploreDirectory: () => void;
  onJoin: () => void;
}

const signatureEvents = [
  {
    slug: "night-tournament",
    title: "Night Tournament",
    label: "UNDER THE LIGHTS",
    icon: Trophy,
    text: "Batch pride, friendly rivalry, and the energy of a game under the lights. A chance to cheer for your friends and connect across generations.",
  },
  {
    slug: "reunion",
    title: "Reunion",
    label: "COMING SOON",
    icon: Users,
    text: "Familiar faces. Stories picked up right where they left off. Our next reunion is coming soon — a reason to come home and make more memories together.",
  },
  {
    slug: "iftar",
    title: "Iftar",
    label: "AT THE SAME TABLE",
    icon: Moon,
    text: "A shared table during Ramadan, bringing alumni together for iftar, conversation, and the friendships that keep our community close.",
  },
];

export function AboutHistorySection({
  onExploreDirectory,
  onJoin,
}: AboutHistorySectionProps) {
  return (
    <article className="school-story">
      <section className="school-story-hero">
        <div className="site-container school-story-intro">
          <p className="school-kicker">OUR SCHOOL / OUR SHARED BEGINNING</p>
          <div className="school-title-row">
            <div>
              <h1 className="bodoni-moda">
                A school.
                <br />A thousand stories.
              </h1>
              <p lang="bn" className="school-bangla">
                পিরোজপুর সরকারি উচ্চ বিদ্যালয়
              </p>
            </div>
            <div className="school-intro-note">
              <p>Pirojpur Government High School</p>
              <span>
                The place behind the friendships, the lessons, and the memories
                we still carry.
              </span>
              <a href="#school-history">
                Explore our heritage <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="site-container">
          <div className="school-panorama">
            <CampusImage
              photo="panorama"
              alt="Pirojpur Government High School campus and its central playing field"
              fill
              priority
              sizes="100vw"
            />
            <div className="school-panorama-caption">
              <span>
                <MapPin size={14} /> Pirojpur, Bangladesh
              </span>
              <span>THE PLACE WE COME BACK TO</span>
            </div>
          </div>
        </div>
        <div className="site-container school-facts-strip">
          {[
            ["1909", "Government establishment"],
            ["102901", "Institution EIIN"],
            ["Bengali", "Medium of instruction"],
            ["Pirojpur", "Our hometown"],
          ].map(([value, label]) => (
            <div key={label}>
              <strong className="bodoni-moda">{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <nav className="school-section-nav" aria-label="Our school sections">
        <div className="site-container">
          <span>GET TO KNOW PGHS</span>
          <a href="#school-batches">Our batches</a>
          <a href="#school-signature-events">Signature events</a>
          <a href="#school-history">Our history</a>
          <a href="#school-campus">The campus</a>
          <a href="#school-details">School details</a>
          <a href="#school-visit">
            Find us <ArrowUpRight size={13} />
          </a>
        </div>
      </nav>

      <section
        id="school-batches"
        className={`site-container ${styles.batches}`}
      >
        <div className="school-section-heading">
          <div>
            <p className="school-kicker">01 / OUR BATCHES</p>
            <h2 className="bodoni-moda">
              Your batch.
              <br />
              <em>Your people.</em>
            </h2>
          </div>
          <p>
            Different SSC years, one shared beginning. Find the people who made
            school feel like home, and meet the generations who share your
            roots.
          </p>
        </div>
        <div className={styles.batchGrid}>
          <div className={styles.batchIntro}>
            <GraduationCap size={30} strokeWidth={1.3} />
            <h3 className="bodoni-moda">
              The year connects us.
              <br />
              The bond stays with us.
            </h3>
            <p>
              Your SSC passing year identifies your batch in the alumni
              community. Add it to your profile so fellow alumni can find you.
            </p>
            <button onClick={onJoin}>
              Join the alumni community <ArrowUpRight size={17} />
            </button>
          </div>
          <div className={styles.batchSteps}>
            {[
              [
                "01",
                "Add your SSC batch year",
                "Register with your name and SSC passing year to help your classmates recognise you.",
              ],
              [
                "02",
                "Find familiar faces",
                "Sign in to the alumni directory and filter by batch year to reconnect with your classmates.",
              ],
              [
                "03",
                "Keep the connection going",
                "Bring your batch together at tournaments, reunions, and iftar gatherings.",
              ],
            ].map(([number, title, text]) => (
              <div key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
            <button onClick={onExploreDirectory}>
              Explore the alumni directory <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <section id="school-signature-events" className={styles.signature}>
        <div className="site-container">
          <div className="school-section-heading">
            <div>
              <p className="school-kicker">02 / OUR SIGNATURE EVENTS</p>
              <h2 className="bodoni-moda">
                Three traditions.
                <br />
                <em>One community.</em>
              </h2>
            </div>
            <p>
              On the field, back at school, or around the iftar table — these
              are the gatherings that bring us together.
            </p>
          </div>
          <div className={styles.eventGrid}>
            {signatureEvents.map(
              ({ slug, title, label, icon: Icon, text }, index) => (
                <article
                  key={title}
                  className={`${styles.eventCard} ${index === 1 ? styles.reunion : ""}`}
                >
                  <div className={styles.eventTop}>
                    <Icon size={28} strokeWidth={1.3} />
                    <span>{label}</span>
                  </div>
                  <span className={`bodoni-moda ${styles.eventNumber}`}>
                    0{index + 1}
                  </span>
                  <h3 className="bodoni-moda">{title}</h3>
                  <p>{text}</p>
                  <div className={styles.eventNote}>
                    <CalendarDays size={14} />
                    <span>
                      {title === "Reunion"
                        ? "Date & details to be announced"
                        : "Watch for the next announcement"}
                    </span>
                  </div>
                  <Link
                    href={`/signature-events/${slug}`}
                    className={styles.eventLink}
                  >
                    Explore {title} <ArrowUpRight size={16} />
                  </Link>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section
        id="school-history"
        className="site-container school-history-section"
      >
        <div className="school-section-heading">
          <div>
            <p className="school-kicker">03 / OUR HERITAGE</p>
            <h2 className="bodoni-moda">
              Rooted in history.
              <br />
              <em>Remembered for life.</em>
            </h2>
          </div>
          <p>
            From its early beginnings to generations of school life, PGHS has a
            story that extends far beyond its classrooms.
          </p>
        </div>
        <div className="school-timeline">
          {history.map((item) => (
            <div key={item.year}>
              <span className="school-timeline-dot" />
              <span className="school-timeline-year bodoni-moda">
                {item.year}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
        <p className="school-source-note">
          Historical outline:{" "}
          <a
            href="https://en.wikipedia.org/wiki/Pirojpur_Government_High_School"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pirojpur Government High School — historical overview{" "}
            <ArrowUpRight size={12} />
          </a>
          . Some historical details in this secondary source lack archival
          citations.
        </p>
      </section>

      <section id="school-campus" className="school-campus-section">
        <div className="site-container">
          <div className="school-section-heading">
            <div>
              <p className="school-kicker">04 / AROUND THE CAMPUS</p>
              <h2 className="bodoni-moda">
                Familiar corners.
                <br />
                <em>Unforgettable days.</em>
              </h2>
            </div>
            <p>
              The field. The corridors. The way back to class. Take another look
              at the places that hold our memories.
            </p>
          </div>
          <div className="school-campus-grid">
            <figure className="school-campus-large">
              <div>
                <CampusImage
                  photo="flag"
                  alt="The Bangladesh flag beside trees and the school grounds"
                  fill
                  sizes="(max-width: 700px) 100vw, 60vw"
                />
              </div>
              <figcaption>
                <Trees size={18} />
                <span>
                  <strong>Our flag, our grounds</strong>
                  <small>A little room to run. A lifetime of memories.</small>
                </span>
              </figcaption>
            </figure>
            <figure>
              <div>
                <CampusImage
                  photo="courtyard"
                  alt="School buildings and trees on the campus"
                  fill
                  sizes="(max-width: 700px) 100vw, 40vw"
                />
              </div>
              <figcaption>
                <BookOpen size={18} />
                <span>
                  <strong>Beyond the classroom</strong>
                  <small>The everyday places that became part of us.</small>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section
        id="school-details"
        className="site-container school-details-section"
      >
        <div>
          <p className="school-kicker">05 / AT A GLANCE</p>
          <h2 className="bodoni-moda">
            Meet your school,
            <br />
            <em>all over again.</em>
          </h2>
          <p className="school-details-intro">
            A quick reference for alumni, families, and anyone getting to know
            PGHS.
          </p>
          <a
            className="school-outline-link"
            href="https://institution.bd/eiin/102901"
            target="_blank"
            rel="noopener noreferrer"
          >
            View institution profile <ArrowUpRight size={16} />
          </a>
        </div>
        <dl className="school-fact-list">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        id="school-visit"
        className="site-container school-visit-section"
      >
        <div className="school-visit-card">
          <div>
            <p className="school-kicker">06 / FIND YOUR WAY BACK</p>
            <h2 className="bodoni-moda">
              The gates are
              <br />a little closer.
            </h2>
            <p>
              Post Office Road
              <br />
              Pirojpur 8500, Bangladesh
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Pirojpur+Government+High+School"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions <ArrowUpRight size={18} />
            </a>
          </div>
          <iframe
            title="Map showing Pirojpur Government High School"
            src="https://maps.google.com/maps?q=Pirojpur+Government+High+School,+Pirojpur&z=15&output=embed"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <p className="school-source-note">
          References:{" "}
          <a
            href="https://institution.bd/eiin/102901"
            target="_blank"
            rel="noopener noreferrer"
          >
            Institution profile
          </a>{" "}
          and{" "}
          <a
            href="https://en.wikipedia.org/wiki/Pirojpur_Government_High_School"
            target="_blank"
            rel="noopener noreferrer"
          >
            school overview
          </a>
          . For current admissions, staff, and schedules, please confirm
          directly with the school.
        </p>
      </section>
    </article>
  );
}
