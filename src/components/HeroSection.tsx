"use client";

import { CampusImage } from "./CampusImage";
import { ArrowDown, ArrowUpRight, Camera } from "lucide-react";

interface HeroSectionProps {
  onExplore: (tab: string) => void;
  onOpenRegister: () => void;
}

export function HeroSection({ onExplore, onOpenRegister }: HeroSectionProps) {
  return (
    <section className="campus-hero" aria-labelledby="campus-hero-title">
      <CampusImage
        photo="aerial"
        alt="An aerial view of Pirojpur Government High School and its green playing field beneath a cloudy sky"
        fill
        priority
        sizes="(max-width: 640px) 95vw, (max-width: 900px) 65vw, 52vw"
        className="campus-hero-photo"
      />
      <div className="campus-hero-overlay" aria-hidden="true" />
      <div className="site-container campus-hero-content">
        <p className="campus-hero-eyebrow">
          Pirojpur Govt. High School <span>Since 1909</span>
        </p>
        <h1 id="campus-hero-title" className="bodoni-moda">
          Always a part.
          <br />
          Always home.
        </h1>
        <p className="campus-hero-description">
          Beyond the school gates. Across the years.
          <br className="hidden sm:block" /> The PGHS bond brings us back
          together.
        </p>
        <div className="campus-hero-actions">
          <button className="campus-hero-join" onClick={onOpenRegister}>
            Join the alumni network{" "}
            <ArrowUpRight size={19} aria-hidden="true" />
          </button>
          <button
            className="campus-hero-story"
            onClick={() =>
              document
                .getElementById("school-albums")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore the photo album{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="hero-photo-note">
          <Camera size={15} />
          <span>OUR CAMPUS. OUR COMMON GROUND.</span>
          <span>PIROJPUR, BANGLADESH</span>
        </div>
        <div className="campus-hero-footer">
          <p>
            Different generations. <span>One shared beginning.</span>
          </p>
          <button onClick={() => onExplore("directory")}>
            Find your people <ArrowDown size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
