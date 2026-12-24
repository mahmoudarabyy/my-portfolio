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

export default async function HomeSections({ lang = "ar", content }) {
  const t = (text) => ui(lang, text);
  const [allArticles, homeContent] = await Promise.all([
    getArticles(lang),
    getHomeContent(lang),
  ]);
  const articles = allArticles.slice(0, 3);
  return (
    <>
      <Reveal as="section" className="about-section" id="about">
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
        <div className="about-container">
          <div className="about-content-column">
            <div className="about-statement-text">
              <p className="about-statement-lead">{content.aboutLead}</p>
              <p className="about-statement-desc">{content.aboutBody}</p>
              <p className="about-statement-desc">{content.aboutClosing}</p>
            </div>
            <div className="about-stats-row">
              <div className="about-stat-item">
                <span className="stat-number">{"20"}</span>
                <span className="stat-label">{t("عميل سعيد")}</span>
              </div>
              <div className="about-stat-item">
                <span className="stat-number">{"25"}</span>
                <span className="stat-label">{t("مشروع مكتمل")}</span>
              </div>
              <div className="about-stat-item">
                <span className="stat-number">{"+4"}</span>
                <span className="stat-label">{t("سنوات خبرة")}</span>
              </div>
            </div>
            <div className="about-cv-wrapper">
              <Link
                href={localePath("/resume", lang)}
                className="btn-about-cv"
                aria-label={t("السيرة الذاتية")}
              >
                <span>{t("السيرة الذاتية")}</span>
                <svg
                  className="cv-arrow-icon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5"></path>
                  <path d="M12 19l-7-7 7-7"></path>
                </svg>
              </Link>
            </div>
          </div>
          <div className="about-visual-column">
            <PortraitSocials lang={lang} />
          </div>
        </div>
      </Reveal>
      <Reveal as="section" className="services-section" id="services">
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
        <div className="services-container">
          <h2 className="offer-label">{t("خدماتي")}</h2>
          <div className="offer-banner" aria-hidden="true" dir="ltr">
            <div className="offer-track">
              {[0,1].map(copy => (
                <div className="offer-run" key={copy}>
                  {[0,1,2,3].map(n => (
                    <div key={n} className="offer-word">
                      <span>{t("خدماتي")}</span>
                      <small dir={lang === "en" ? "ltr" : "rtl"}>{lang === "en" ? "What I offer" : "ما أقدّمه"}</small>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="offer-list">
            {offers.map(({image,ar,en}, i) => {
              const [promise,...tags] = lang === "en" ? en : ar;
              return (
                <details key={image} className="offer-row" name="portfolio-services" open={i === 0}>
                  <summary>
                    <span className="offer-index" dir="ltr">0{i+1}</span>
                    <span className="offer-title">{content["service"+(i+1)+"Title"]}</span>
                    <span className="offer-promise">{promise}</span>
                    <span className="offer-art"><SiteImage src={image} alt="" sizes="200px" /></span>
                    <span className="offer-toggle" aria-hidden="true" />
                  </summary>
                  <div className="offer-copy">
                    <p>{content["service"+(i+1)+"Body"]}</p>
                    <ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                  </div>
                </details>
              );
            })}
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

const offers = [
  {
    "image": "/خدماتي/Pro Display XDR6547567.png",
    "ar": [
      "رحلة أسهل",
      "بحث المستخدم",
      "تدفّقات الاستخدام",
      "مخططات أولية",
      "اختبار الاستخدام"
    ],
    "en": [
      "Simpler journeys",
      "User research",
      "User flows",
      "Wireframes",
      "Usability testing"
    ]
  },
  {
    "image": "/خدماتي/Pro Display XDR.png",
    "ar": [
      "واجهات واضحة",
      "مواقع إلكترونية",
      "تطبيقات جوال",
      "لوحات تحكم",
      "أنظمة تصميم"
    ],
    "en": [
      "Clarity on every screen",
      "Websites",
      "Mobile apps",
      "Dashboards",
      "Design systems"
    ]
  },
  {
    "image": "/خدماتي/Pro Display XDR7568.png",
    "ar": [
      "هوية تميّزك",
      "تصميم الشعار",
      "الألوان",
      "الخطوط",
      "دليل الهوية"
    ],
    "en": [
      "A distinctive identity",
      "Logo design",
      "Color palette",
      "Typography",
      "Brand guidelines"
    ]
  },
  {
    "image": "/خدماتي/90890-ب.png",
    "ar": [
      "من التصميم للإطلاق",
      "تطوير الواجهات",
      "تصميم متجاوب",
      "حركة وتفاعل",
      "تحسين الأداء"
    ],
    "en": [
      "From design to launch",
      "Front-end development",
      "Responsive layouts",
      "Motion",
      "Performance"
    ]
  }
];
