import { ui } from "../../../../lib/ui";
import { localePath } from "../../../../lib/localization.mjs";
import { notFound } from "next/navigation";
import DetailClose from "../../../../components/detail-close";
import {
  getProject,
  getProjects,
  isSanityConfigured,
} from "../../../../lib/projects";
import SiteImage from "../../../../components/site-image";
import CaseGallery from "../../../../components/case-gallery";
import { getCaseStudy } from "../../../../lib/case-study.mjs";
import { contactEmail } from "../../../../lib/site";
import "./case-study.css";

import ProjectIcon from "../../../../components/project-icon";
import ProjectLinks from "../../../../components/project-links";
import ProjectCard from "../../../../components/project-card";
import Reveal from "../../../../components/reveal";

export const revalidate = 60;
export async function generateStaticParams() {
  return isSanityConfigured
    ? []
    : (await getProjects()).map((project) => ({ slug: project.id }));
}
export async function generateMetadata({ params, lang = "ar" }) {
  const { slug } = await params;
  const project = await getProject(slug, lang);
  if (!project) notFound();
  const shareImage =
    [project.coverImage, project.cardImage].find(
      (src) => src && !/\.(mp4|webm)(?:[?#]|$)/i.test(src),
    ) || "/project-placeholder.svg";
  return {
    title: project.mainTitle,
    description: project.summary,
    alternates: {
      canonical: localePath(`/projects/${project.id}`, lang),
      languages: {
        ar: `/projects/${project.id}`,
        en: `/en/projects/${project.id}`,
      },
    },
    openGraph: {
      title: project.mainTitle,
      description: project.summary,
      images: [{ url: shareImage, alt: project.mainTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: project.mainTitle,
      description: project.summary,
      images: [shareImage],
    },
  };
}
function ReadMore({ text, lang = "ar" }) {
  const t = (text) => ui(lang, text);
  if (!text) return null;
  return (
    <details className="study-more">
      <summary>
        <span className="more-open">{t("اقرأ المزيد")}</span>
        <span className="more-close">{t("عرض أقل")}</span>
        <span aria-hidden="true">＋</span>
      </summary>
      <p>{text}</p>
    </details>
  );
}
function Media({ src, title, cover = false }) {
  if (!src) return null;
  const Wrapper = cover ? "div" : Reveal;
  return (
    <Wrapper className={`study-media ${cover ? "study-cover" : ""}`}>
      <SiteImage
        src={src}
        alt={title}
        sizes="(max-width: 1200px) calc(100vw - 40px), 1200px"
        preload={cover}
      />
    </Wrapper>
  );
}
function MediaPair({ first, second, title, layout }) {
  if (!first && !second) return null;
  return (
    <div
      className={
        "study-inline-media study-image-pair" +
        (layout === "stacked" || !first || !second ? " study-image-pair-single" : "")
      }
    >
      <Media src={first} title={title + " — 1"} />
      <Media src={second} title={title + " — 2"} />
    </div>
  );
}
function Editorial({ label, title, children, id, className = "" }) {
  return (
    <section id={id} className={`study-editorial ${className}`}>
      {label && <p className="study-label">{label}</p>}
      <Reveal className="study-editorial-body">
        {title && <h2>{title}</h2>}
        {children}
      </Reveal>
    </section>
  );
}
export default async function ProjectPage({ params, lang = "ar" }) {
  const t = (text) => ui(lang, text);
  const { slug } = await params;
  const project = await getProject(slug, lang);
  if (!project) notFound();
  const projects = await getProjects(lang);
  const study = getCaseStudy(project, lang);
  const related = projects.filter((item) => item.id !== project.id).slice(0, 3);
  return (
    <main id="main-content" className="project-study">
      <DetailClose
        href={localePath("/projects", lang)}
        label={t("إغلاق المشروع والعودة إلى جميع المشاريع")}
      />
      <header className="study-hero study-shell">
        <Reveal className="study-heading">
          <ProjectIcon project={project} large />
          <h1>{project.mainTitle}</h1>
          <ProjectLinks lang={lang} project={project} />
        </Reveal>
        <dl className="study-hero-meta">
          {[
            [lang === 'en' ? 'Year' : 'السنة', project.year],
            [lang === 'en' ? 'Industry' : 'المجال', project.field],
            [lang === 'en' ? 'Role' : 'الدور', project.role],
            [lang === 'en' ? 'Timeline' : 'المدة', project.timeline],
            [lang === 'en' ? 'Type' : 'نوع المشروع', project.projectType || project.categories.map(category=>t({mobile:'تطبيق جوال',web:'موقع إلكتروني',dashboard:'لوحة تحكم',gov:'خدمات حكومية'}[category] || category)).join(' · ')],
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      </header>

      <div className="study-shell">
        <Media
          src={project.coverImage}
          title={`${project.mainTitle} — ${lang === "en" ? "Project cover" : "غلاف المشروع"}`}
          cover
        />
      </div>

      <div className="study-shell">
        {study.awards.length > 0 && (
          <Editorial label={t("الجوائز والتقدير")} className="study-awards">
            {study.awards.map((award, i) => (
              <div key={i}>
                <h3>{award.title}</h3>
                {award.description && <p>{award.description}</p>}
              </div>
            ))}
          </Editorial>
        )}

        <Editorial
          title={t("عن المشروع")}
          id="overview"
          className="study-about"
        >
          <p className="study-summary">{project.summary}</p>
        </Editorial>
        <MediaPair
          layout={project.aboutMediaLayout}
          first={project.aboutImg || study.images[0]}
          second={project.aboutSecondImg}
          title={`${project.mainTitle} — ${t("عن المشروع")}`}
        />
        {(project.problemLead || project.problemExtra) && (
          <>
            <Editorial
              label={t("التحدي")}
              title={t("المشكلة التي يعالجها المشروع")}
            >
              <div className="study-prose">
                <p>{project.problemLead}</p>
                <ReadMore lang={lang} text={project.problemExtra} />
              </div>
            </Editorial>
            <Media
              src={project.problemImg || study.images[1] || study.images[0]}
              title={`${project.mainTitle} — ${lang === "en" ? "Interface details" : "تفاصيل الواجهة"}`}
            />
          </>
        )}

        <Editorial
          label={t("الحل")}
          title={t("كيف تعاملت مع المشروع")}
          id="approach"
        >
          <div className="study-prose">
            <p>{project.researchLead || project.solutionLead}</p>
            <ReadMore lang={lang} text={project.researchExtra} />
          </div>
          <div className={`study-inline-media study-image-pair${project.solutionMediaLayout === "stacked" ? " study-image-pair-single" : ""}`}>
            <Media
              src={project.researchImg || study.images[0]}
              title={`${project.mainTitle} — ${t("تجربة المستخدم")}`}
            />
            <Media
              src={
                project.researchSecondImg ||
                study.images.find(
                  (src) => src !== (project.researchImg || study.images[0]),
                ) ||
                project.coverImage
              }
              title={`${project.mainTitle} — ${lang === "en" ? "Solution details" : "تفاصيل الحل"}`}
            />
          </div>
          <Media
            src={project.solutionMediaLayout === "stacked" ? null : project.solutionFullImg}
            title={project.mainTitle + " — " + t("الحل")}
          />
        </Editorial>
        {(study.requirements || project.requirementsExtra) && (
          <>
            <Editorial title={t("ما الذي احتاجته التجربة؟")} id="requirements">
              <div className="study-prose">
                {study.requirements && <p>{study.requirements}</p>}
                <ReadMore lang={lang} text={project.requirementsExtra} />
              </div>
            </Editorial>
            <Media
              src={
                project.requirementsImg ||
                project.aboutImg ||
                project.coverImage
              }
              title={`${project.mainTitle} — ${lang === "en" ? "Experience requirements" : "متطلبات التجربة"}`}
            />
          </>
        )}
        <Editorial id="process">
          {study.workingModel && (
            <div className="study-prose study-text-block">
              <h2>{t("طريقة العمل")}</h2>
              <p>{study.workingModel}</p>
            </div>
          )}
          <MediaPair
            layout={project.workingMediaLayout}
          first={project.workingImg}
            second={project.workingSecondImg}
            title={project.mainTitle + " — " + t("طريقة العمل")}
          />
        </Editorial>

        <Editorial
          label={t("نتيجة المشروع")}
          title={study.resultTitle}
          id="result"
        >
          <div className="study-prose">
            <p>{study.resultBody}</p>
          </div>
        </Editorial>
        <MediaPair
          layout={project.resultMediaLayout}
          first={project.resultImg || project.coverImage}
          second={project.resultSecondImg}
          title={`${project.mainTitle} — ${t("نتيجة المشروع")}`}
        />
        <Media
          src={project.resultMediaLayout === "stacked" ? null : project.resultFullImg}
          title={project.mainTitle + " — " + t("نتيجة المشروع")}
        />
        {study.awards.length > 0 && (
          <Editorial label={t("الجوائز والتقدير")} title={t("تقدير العمل")}>
            {study.awards.map((award, i) => (
              <div className="study-award" key={i}>
                <h3>{award.title}</h3>
                <p>{award.description}</p>
              </div>
            ))}
          </Editorial>
        )}

        <section className="study-contact" id="project-contact">
          <div>
            <p className="study-label">{t("تواصل معي")}</p>
            <h2>{t("نبدأ مشروعك القادم؟")}</h2>
            <p>{t("اختار الطريقة المناسبة وشاركني تفاصيل فكرتك.")}</p>
          </div>
          <div className="study-contact-options">
            <a
              href="https://cal.com/araby.ux/intro"
              className="study-contact-button"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("حجز استشارة")}{" "}
              <span className="study-arrow-icon" aria-hidden="true" />
            </a>
            <a href={`mailto:${contactEmail}`}>
              {t("تواصل عبر البريد")}{" "}
              <span className="study-arrow-icon" aria-hidden="true" />
            </a>
            <p>
              {lang === "en"
                ? "Choose a time for a call, or send me your project details by email."
                : "اختار موعد مكالمة أو ابعت تفاصيل مشروعك عبر البريد."}
            </p>
          </div>
        </section>

        <section
          className="study-all-screens"
          aria-labelledby="all-screens-heading"
        >
          <h2 id="all-screens-heading">{t("اكتشف جميع الشاشات")}</h2>
          <CaseGallery
            lang={lang}
            images={study.images}
            title={project.mainTitle}
          />
        </section>

        {related.length > 0 && (
          <section className="study-related">
            <h2>{t("مشاريع أخرى")}</h2>
            <div className="portfolio-project-grid">
              {related.map((item, index) => (
                <ProjectCard
                  lang={lang}
                  key={item.id}
                  project={item}
                  slot={index + 1}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
