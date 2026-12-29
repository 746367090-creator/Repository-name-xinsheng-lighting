import Link from "next/link";
import ContentGrid from "@/components/ContentGrid";
import SmartVideo from "@/components/SmartVideo";
import SectionHead from "@/components/SectionHead";
import ProjectCTA from "@/components/ProjectCTA";
import type { ContentEntry, GalleryItem, SitePage } from "@/lib/types";

export type ApplicationsViewProps = {
  page: SitePage | null;
  applicationSummary: string;
  caseEntries: ContentEntry[];
  guideEntries: ContentEntry[];
  scenes: GalleryItem[];
  category: string;
};

export default function ApplicationsView({
  page,
  applicationSummary,
  caseEntries,
  guideEntries,
  scenes,
  category,
}: ApplicationsViewProps) {
  const entries =
    category === "case"
      ? caseEntries
      : category === "guides"
      ? guideEntries
      : [];

  return (
    <>
      <section className="application-hero section">
        <div className="container">
          <div className="application-page-head">
            <SectionHead
              as="h1"
              kicker={page?.eyebrow || "Applications & OEM/ODM Solutions"}
              title={page?.heading || "Lighting Applications & Solutions"}
              description={applicationSummary}
            />
          </div>
        </div>
      </section>

      <section className="section application-capabilities">
        <div className="container">
          <div className="capability-grid">
            <div className="capability-card">
              <h3>{String((page?.content as any)?.application_title_1 || "OEM / ODM Development")}</h3>
              <p>{String((page?.content as any)?.application_body_1 || "From concept development to mass production, we support customized lighting projects.")}</p>
            </div>
            <div className="capability-card">
              <h3>{String((page?.content as any)?.application_title_2 || "Custom Lighting Solutions")}</h3>
              <p>{String((page?.content as any)?.application_body_2 || "Product design, packaging and private label solutions for global brands.")}</p>
            </div>
            <div className="capability-card">
              <h3>{String((page?.content as any)?.application_title_3 || "Quality Control")}</h3>
              <p>{String((page?.content as any)?.application_body_3 || "Inspection and production management throughout the manufacturing process.")}</p>
            </div>
            <div className="capability-card">
              <h3>{String((page?.content as any)?.application_title_4 || "Global Supply Support")}</h3>
              <p>{String((page?.content as any)?.application_body_4 || "Reliable export support for distributors, retailers and international buyers.")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {category ? (
            category === "scenes" ? (
              <div className="scene-page-grid">
                {scenes.map(scene => (
                  <article className="scene-card scene-card-large" key={scene.id}>
                    {scene.media_type === "video" ? (
                      <SmartVideo src={scene.media_url} title={scene.title} />
                    ) : (
                      <img src={scene.media_url} alt={scene.title} />
                    )}
                    <div className="scene-overlay">
                      <h2>{scene.title}</h2>
                      <p>{scene.caption}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : entries.length ? (
              <ContentGrid
                items={entries}
                base={category === "case" ? "/applications/cases" : "/solutions"}
              />
            ) : (
              <div className="empty-detail">Content will be published soon.</div>
            )
          ) : (
            <>
              <section id="case" className="section">
                <div className="application-section-head">
                  <h2>OEM/ODM Lighting Project Cases</h2>
                  <p>Explore lighting applications, product development projects and customization examples for different markets. Discover how XINSHERN supports customers with product solutions and manufacturing cooperation—from silicone night lights and rechargeable table lamps to IP65 outdoor projectors, with flexible private-label packaging, molding and certification support.</p>
                </div>
                <ContentGrid
                  items={caseEntries.slice(0, 3)}
                  base="/applications/cases"
                />
                <Link className="application-view-all" href="/applications?category=case">
                  View All Cases →
                </Link>
              </section>

              <section id="guides" className="section">
                <div className="application-section-head">
                  <h2>Solution</h2>
                  <p>Insights for lighting buyers, importers and sourcing teams.</p>
                </div>
                <ContentGrid
                  items={guideEntries.slice(0, 3)}
                  base="/solutions"
                />
                <Link className="application-view-all" href="/applications?category=guides">
                  View All Solutions →
                </Link>
              </section>

              <section id="scenes" className="section">
                <div className="application-section-head">
                  <h2>Lighting Scenes</h2>
                  <p>Explore LED lighting solutions across different applications and markets.</p>
                </div>
                <div className="scene-page-grid">
                  {scenes.slice(0, 3).map(scene => (
                    <article className="scene-card scene-card-large" key={scene.id}>
                      <img src={scene.media_url} alt={scene.title} />
                      <div className="scene-overlay">
                        <h2>{scene.title}</h2>
                        <p>{scene.caption}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <Link className="application-view-all" href="/applications?category=scenes">
                  View All Scenes →
                </Link>
              </section>
            </>
          )}
        </div>
      </section>

      <ProjectCTA
        title="Need a custom lighting solution?"
        description="From product development to mass production, XINSHERN supports global brands with OEM/ODM services, customization and reliable manufacturing solutions."
        button="Request OEM Quote"
        href="/contact?application=OEM%20%2F%20ODM%20Request"
      />
    </>
  );
}
