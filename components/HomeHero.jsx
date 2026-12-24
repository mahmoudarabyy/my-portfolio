import SiteImage from "./site-image";
import HeroTitle from "./hero-title";
import Reveal from "./reveal";
export default function HomeHero({ lang = "ar", content }) {
  return (
    <>
      <div className="ambient-glow purple-glow"></div>
      <div className="ambient-glow top-glow"></div>
      <div className="grid-overlay" aria-hidden="true">
        <div className="grid-line"></div>
        <div className="grid-line"></div>
        <div className="grid-line"></div>
        <div className="grid-line"></div>
        <div className="grid-line"></div>
      </div>
      <section className="hero-section hero-section-simple">
        <div className="hero-frame-container">
          <div className="hero-stripe hero-stripe-right" aria-hidden="true">
            <SiteImage
              src="/Hero/شريط جانبي rightt.svg"
              alt=""
              className="stripe-svg"
            />
          </div>
          <div className="hero-stripe hero-stripe-left" aria-hidden="true">
            <SiteImage
              src="/Hero/شريط جانبي laft.svg"
              alt=""
              className="stripe-svg"
            />
          </div>


        </div>
        <div className="hero-container">
          <SiteImage
            src="/Hero/صورتي.png"
            alt={lang === "en" ? "Mahmoud Araby" : "محمود عربي"}
            className="intro-portrait"
            sizes="(max-width: 768px) 150px, 180px"
            preload
          />
          <HeroTitle title={content.heroTitle} />
          <Reveal as="p" delay={160} className="hero-description">
            {content.heroDescription}
          </Reveal>
          <Reveal delay={230}>
            <a
              className="hero-booking"
              href="https://cal.com/araby.ux/intro"
              target="_blank"
              rel="noopener noreferrer"
            >
              {lang === "en" ? "Schedule a call" : "احجز مكالمة"}
              <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              focusable="false"
            >
              <path fill="#00832D" d="m16 9 6-4v14l-6-4z" />
              <path fill="#0066DA" d="M2 7h5v10H2z" />
              <path fill="#E94235" d="m2 7 5-5v5z" />
              <path fill="#2684FC" d="M2 17h5v5H4a2 2 0 0 1-2-2z" />
              <path fill="#00AC47" d="M7 17h9v5H7z" />
              <path fill="#FFBA00" d="M7 2h7a2 2 0 0 1 2 2v5h-4V7H7z" />
              <path fill="#00AC47" d="M12 9h4v8h-4z" />
            </svg>
            </a>
          </Reveal>
        </div>
        <SiteImage src="/Hero/duck.png" alt="" className="intro-duck" sizes="48px" />
      </section>
    </>
  );
}
