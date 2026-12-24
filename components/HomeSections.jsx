import { getResumeContent } from "../lib/resume-content";
import { resumeIcons } from "../lib/resume-icons";
import { ui } from "../lib/ui";
import { localePath } from "../lib/localization.mjs";
import Link from "next/link";
import ArticleCard from "./article-card";
import { getArticles } from "../lib/articles";
import { getHomeContent } from "../lib/home-content";
import HomeFeedback from "./home-feedback";
import ClientTestimonials from "./client-testimonials";
import Reveal from "./reveal";
import SiteImage from "./site-image";
import PortraitSocials from "./portrait-socials";

export function SectionRulers() {
  return (
    <div className="services-frame-container" aria-hidden="true">
      <div className="services-stripe services-stripe-right">
        <SiteImage
          src="/خدماتي/شريط جانبي rightt.svg"
          alt=""
          className="stripe-svg"
        />
      </div>
      <div className="services-stripe services-stripe-left">
        <SiteImage
          src="/خدماتي/شريط جانبي laft.svg"
          alt=""
          className="stripe-svg"
        />
      </div>
    </div>
  );
}

export default async function HomeSections({ lang = "ar", content }) {
  const t = (text) => ui(lang, text);
  const [allArticles, homeContent, { experiences }] = await Promise.all([
    getArticles(lang),
    getHomeContent(lang),
    getResumeContent(lang).catch(() => ({ experiences: [] })),
  ]);
  const articles = allArticles.slice(0, 3);
  return (
    <>
      <section className="about-section" id="about">
        <div className="about-frame-container" aria-hidden="true">
          <div className="about-stripe about-stripe-right">
            <SiteImage
              src="/Hero/شريط جانبي rightt.svg"
              alt=""
              className="stripe-svg"
            />
          </div>
          <div className="about-stripe about-stripe-left">
            <SiteImage
              src="/Hero/شريط جانبي laft.svg"
              alt=""
              className="stripe-svg"
            />
          </div>
        </div>
        <div className="bio-layout">
          <div className="bio-center">
            <div className="bio-pin">
              <h2>{lang === "en" ? "About me" : "معلومات عني"}</h2>
              <p className="bio-lead">{content.aboutLead}</p>
              <p>{content.aboutBody}</p>
              <p>{content.aboutClosing}</p>
              <PortraitSocials lang={lang} />
              <Link href={localePath("/resume", lang)} className="btn-about-cv">
                {t("السيرة الذاتية")}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M19 12H5m7 7-7-7 7-7" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="bio-facts">
            {[[25, "مشروع مكتمل"], [20, "عميل سعيد"], [4, "سنوات خبرة"]].map(([value, label]) => (
              <Reveal className="bio-stat" key={label}>
                <strong dir="ltr">{value}{value === 4 && "+"}</strong>
                <span>{t(label)}</span>
              </Reveal>
            ))}
            <h3>{lang === "en" ? "My tools" : "أدواتي"}</h3>
            {bioTools.map(([icon, name]) => (
              <Reveal className="bio-tool" key={icon}>
                <SiteImage src={`/tool-icons/${icon}.svg`} alt="" width={32} height={32} sizes="32px" />
                <span dir="ltr">{name}</span>
              </Reveal>
            ))}
          </div>
          {experiences.length > 0 && (
            <div className="bio-work">
              <h3>{lang === "en" ? "My experience" : "خبراتي"}</h3>
              {experiences.slice(0, 4).map(item => {
                const icon = item.iconUrl || resumeIcons[item.company?.trim()];
                return (
                  <Reveal className="bio-job" key={item._key}>
                    {icon && <SiteImage src={icon} alt="" width={40} height={40} sizes="40px" />}
                    <h4>{item.company}</h4>
                    <p>{item.role}</p>
                    <small>{item.period}</small>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <Reveal as="section" className="services-section" id="services">
        <SectionRulers />
        <div className="services-container">
          <div className="services-header">
            <h2 className="services-title">{t("خدماتي")}</h2>
            <p className="services-subtitle">{content.servicesIntro}</p>
          </div>
          <div className="offer-list">
            {serviceScreens.map((image, i) => (
              <article key={image} className="offer-item">
                <SiteImage className="offer-screen" src={image} alt="" sizes="180px" />
                <span className="offer-index">
                  {lang === "en" ? "Service" : "الخدمة"} <bdi dir="ltr">0{i + 1}</bdi>
                </span>
                <h3>{content[`service${i + 1}Title`]}</h3>
                <p>{content[`service${i + 1}Body`]}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>
      <ClientTestimonials lang={lang} testimonials={homeContent.testimonials} />
      <HomeFeedback lang={lang} {...homeContent} />
      <Reveal as="section" className="articles-section" id="articles">
        <div className="articles-frame-container" aria-hidden="true">
          <div className="articles-stripe articles-stripe-right">
            <SiteImage
              src="/Hero/شريط جانبي rightt.svg"
              alt=""
              className="stripe-svg"
            />
          </div>
          <div className="articles-stripe articles-stripe-left">
            <SiteImage
              src="/Hero/شريط جانبي laft.svg"
              alt=""
              className="stripe-svg"
            />
          </div>
        </div>
        <div className="articles-container">
          <div className="articles-header">
            <h2 className="articles-title">{t("كتاباتي")}</h2>
            <p className="articles-description">
              {t(
                "أفكار وتجارب عن تصميم المنتجات الرقمية وتجربة المستخدم، من فهم المشكلة إلى تفاصيل الواجهة.",
              )}
            </p>
          </div>
          <div className="articles-grid">
            {articles.map((article) => (
              <ArticleCard lang={lang} key={article.id} article={article} />
            ))}
          </div>
          {!articles.length && (
            <p className="writing-empty">{t("كتابات جديدة قريبًا.")}</p>
          )}
          <div className="programs-footer">
            <Link href={localePath("/articles", lang)} className="btn-view-all">
              {t("جميع كتاباتي")}
            </Link>
          </div>
        </div>
      </Reveal>
    </>
  );
}

const bioTools = [
  ["figma", "Figma"],
  ["adobe-photoshop", "Photoshop"],
  ["adobe-illustrator", "Illustrator"],
  ["adobe-after-effects", "After Effects"],
];

const serviceScreens = [
  "/خدماتي/Pro Display XDR6547567.png",
  "/خدماتي/Pro Display XDR.png",
  "/خدماتي/Pro Display XDR7568.png",
  "/خدماتي/90890-ب.png"
];
