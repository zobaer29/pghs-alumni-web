"use client";

import { CampusImage } from "./CampusImage";
import { ArrowDown, ArrowUpRight, BookOpen, MapPin, Trees } from "lucide-react";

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

export function AboutHistorySection() {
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
          <a href="#school-history">Our history</a>
          <a href="#school-campus">The campus</a>
          <a href="#school-details">School details</a>
          <a href="#school-visit">
            Find us <ArrowUpRight size={13} />
          </a>
        </div>
      </nav>

      <section
        id="school-history"
        className="site-container school-history-section"
      >
        <div className="school-section-heading">
          <div>
            <p className="school-kicker">01 / OUR HERITAGE</p>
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
              <p className="school-kicker">02 / AROUND THE CAMPUS</p>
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
          <p className="school-kicker">03 / AT A GLANCE</p>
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
            <p className="school-kicker">04 / FIND YOUR WAY BACK</p>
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
