import { ArrowDown, Heart, Moon, Sparkles, Users } from "lucide-react";
import styles from "./IftarExperience.module.css";

export function IftarHero() {
  return (
    <div className={styles.hero}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <span />
          PGHS ALUMNI / THE IFTAR GATHERING
        </p>
        <h1 className="bodoni-moda">
          A shared table.
          <br />
          <em>A closer community.</em>
        </h1>
        <p className={styles.bangla} lang="bn">
          একসাথে ইফতার, একসাথে আপনজন।
        </p>
        <p className={styles.copy}>
          As the sun sets, we come together. An evening of gratitude, familiar
          faces, and the friendships that began at school — with a place for
          every batch.
        </p>
        <a href="#iftar-updates" className={styles.cta}>
          Explore the gathering <ArrowDown size={16} />
        </a>
        <div className={styles.heroNote}>
          <Moon size={14} />
          <span>Our Ramadan tradition · Pirojpur Govt. High School alumni</span>
        </div>
      </div>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.arch}>
          <div className={styles.innerArch} />
          <Sparkles className={styles.starOne} size={21} strokeWidth={1} />
          <Sparkles className={styles.starTwo} size={13} strokeWidth={1} />
          <div className={styles.moon} />
          <div className={styles.lantern}>
            <span />
            <div>
              <i />
              <i />
              <i />
            </div>
            <span />
          </div>
          <p className={`bodoni-moda ${styles.artWord}`}>
            Iftar<span>TOGETHER, AGAIN.</span>
          </p>
          <div className={styles.horizon} />
        </div>
        <span className={styles.artCaption}>
          FAITH. FRIENDSHIP. A SHARED BEGINNING.
        </span>
      </div>
    </div>
  );
}

export function IftarCommunity() {
  return (
    <section
      className={`site-container ${styles.community}`}
      aria-label="Our iftar tradition"
    >
      {[
        {
          icon: Moon,
          number: "01",
          title: "An evening of gratitude",
          text: "A pause in the everyday, a shared iftar, and time to reflect together.",
        },
        {
          icon: Users,
          number: "02",
          title: "Every batch belongs",
          text: "Old classmates and new connections, gathered around the same table.",
        },
        {
          icon: Heart,
          number: "03",
          title: "More than a gathering",
          text: "Keeping our school friendships close, long after the evening ends.",
        },
      ].map(({ icon: Icon, number, title, text }) => (
        <div key={number}>
          <div className={styles.communityTop}>
            <Icon size={22} strokeWidth={1.3} />
            <span>{number}</span>
          </div>
          <h2 className="bodoni-moda">{title}</h2>
          <p>{text}</p>
        </div>
      ))}
    </section>
  );
}
