export const dynamic = "force-static";
export const revalidate = 3600;
import { Suspense } from "react";
import { getContentEntries, getGallery, getPage } from "@/lib/queries";
import ApplicationsView from "@/components/ApplicationsView";
import ApplicationsClient from "@/components/ApplicationsClient";
import sanitizeHtml from "sanitize-html";
import { seoTitle } from "@/lib/seo-meta";

export const metadata = {
  title: seoTitle("Lighting Applications & OEM/ODM Solutions", 40),
  description: "Explore LED lighting application scenarios, project cases and OEM/ODM customization for retail, hospitality, outdoor and residential markets.",
  alternates: { canonical: "/applications" }
};

export default async function Applications() {
  const [page, caseEntries, guideEntries, scenes] = await Promise.all([
    getPage("applications"),
    getContentEntries("case"),
    getContentEntries("solution"),
    getGallery("scene")
  ]);

  const applicationSummary = sanitizeHtml(page?.body || "Helping global brands, importers and retailers develop reliable LED lighting products through OEM/ODM manufacturing, customization and quality-controlled production.", {
    allowedTags: [],
    allowedAttributes: {}
  }).replace(/\s+/g, " ").trim();

  const props = { page, applicationSummary, caseEntries, guideEntries, scenes };

  // Static HTML contains the full default view for SEO; after hydration the
  // client component applies ?category= filters from "View All" links.
  return (
    <Suspense fallback={<ApplicationsView {...props} category="" />}>
      <ApplicationsClient {...props} />
    </Suspense>
  );
}
