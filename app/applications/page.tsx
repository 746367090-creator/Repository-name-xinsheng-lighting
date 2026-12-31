export const dynamic = "force-static";
export const revalidate = 3600;
import { Suspense } from "react";
import { getContentEntries, getGallery, getPage } from "@/lib/queries";
import ApplicationsView from "@/components/ApplicationsView";
import ApplicationsClient from "@/components/ApplicationsClient";
import sanitizeHtml from "sanitize-html";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata() {
  return pageMetadata(
    "applications",
    "LED Lighting Applications & Cases",
    "Explore LED lighting application scenarios, project cases and OEM/ODM customization for retail, hospitality, outdoor and residential markets."
  );
}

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
