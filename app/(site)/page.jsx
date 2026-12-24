import Link from "next/link";
import { socialMetadata } from "../../lib/site";
import { getSiteContent } from "../../lib/site-content";
import { ui } from "../../lib/ui";
import { localePath } from "../../lib/localization.mjs";
import HomeHero from "../../components/HomeHero";
import HomeSections, { SectionRulers } from "../../components/HomeSections";
import FeaturedWork from "../../components/featured-work";
import ProjectIcon from "../../components/project-icon";
import SiteImage from "../../components/site-image";
import Reveal from "../../components/reveal";
import { getProjects } from "../../lib/projects";
import { getFeaturedProjects } from "../../lib/project-data.mjs";

export const revalidate = 60;
export const metadata = {
  openGraph: { ...socialMetadata("ar").openGraph, url: "/" },
  alternates: { canonical: "/", languages: { ar: "/", en: "/en" } },
};
export default async function HomePage({ lang = "ar" }) {
  const t = (text) => ui(lang, text);
  const [content, projects] = await Promise.all([
    getSiteContent(lang),
    getProjects(lang),
  ]);
  const featured = getFeaturedProjects(projects);
  return (
    <main id="main-content">
      <HomeHero lang={lang} content={content} />
      <section className="programs-section" id="projects">
        <SectionRulers />
        <div className="programs-container-border">
          <FeaturedWork lang={lang} heading={
              <Reveal className="programs-header">
                <h2 className="programs-title">{t("اهم مشاريعي")}</h2>
                <p className="programs-subtitle">
                  {t(
                    "مجموعة مختارة من المشاريع وتجارب المنتجات الرقمية التي عملت عليها.",
                  )}
                </p>
              </Reveal>
          }>
            {featured.map((project, index) => {
              const variant = ["standard", "wide", "compact"][index % 3];
              return (
                <Link
                  key={project.id}
                  className={`work-entry work-${variant}`}
                  href={localePath("/projects/" + project.id, lang)}
                  prefetch={false}
                >
                  <div className="work-cover">
                    <SiteImage
                      src={project.featuredCover || project.cardImage}
                      alt=""
                      sizes={variant === "wide"
                        ? "(max-width: 700px) 88vw, (max-width: 1400px) 50vw, 680px"
                        : "(max-width: 700px) 85vw, (max-width: 1400px) 34vw, 440px"}
                    />
                  </div>
                  <div className="work-caption">
                    {variant === "wide" && <ProjectIcon project={project} />}
                    <div className="work-copy">
                      <p>{[project.projectType || project.field, project.year].filter(Boolean).join(" · ")}</p>
                      <div className="work-summary">
                        <h3><bdi>{project.cardTitle}</bdi></h3>
                        {variant === "wide" && project.cardDescription && (
                          <span> {project.cardDescription}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </FeaturedWork>
          {!featured.length && lang === "en" && (
            <p className="writing-empty">
              Case studies in English are coming soon.
            </p>
          )}
        </div>
      </section>
      <HomeSections lang={lang} content={content} />
    </main>
  );
}
