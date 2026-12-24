import Link from "next/link";
import { socialMetadata } from "../../lib/site";
import { getSiteContent } from "../../lib/site-content";
import { ui } from "../../lib/ui";
import { localePath } from "../../lib/localization.mjs";
import HomeHero from "../../components/HomeHero";
import HomeSections, { SectionRulers } from "../../components/HomeSections";
import FeaturedWork from "../../components/featured-work";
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
          <Reveal className="programs-header">
            <h2 className="programs-title">{t("اهم مشاريعي")}</h2>
            <p className="programs-subtitle">
              {t(
                "مجموعة مختارة من المشاريع وتجارب المنتجات الرقمية التي عملت عليها.",
              )}
            </p>
          </Reveal>
          {featured.length > 0 && (
            <FeaturedWork>
              {Array.from({ length: Math.ceil(featured.length / 2) }, (_, i) => (
                <div className="work-pair" key={featured[i * 2].id}>
                  {featured.slice(i * 2, i * 2 + 2).map(project => (
                    <Link
                      key={project.id}
                      className="work-entry"
                      href={localePath("/projects/" + project.id, lang)}
                      prefetch={false}
                    >
                      <div className="work-cover">
                        <SiteImage
                          src={project.featuredCover || project.cardImage}
                          alt=""
                          sizes="(max-width: 680px) 100vw, (max-width: 1400px) 48vw, 640px"
                        />
                      </div>
                      <h3>{project.cardTitle}</h3>
                      <p>{[project.projectType || project.field, project.year].filter(Boolean).join(" · ")}</p>
                    </Link>
                  ))}
                </div>
              ))}
            </FeaturedWork>
          )}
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
