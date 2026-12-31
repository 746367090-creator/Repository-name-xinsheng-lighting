import type { Metadata } from "next";
import { getPage } from "./queries";
import { seoBrandedTitle, seoDescription } from "./seo-meta";

// Shared CMS-backed metadata for core pages, so edits in the admin SEO form
// actually affect the rendered <title> and <meta description>.
export async function pageMetadata(
  slug: string,
  fallbackTitle: string,
  fallbackDescription: string,
  canonicalPath = `/${slug}`
): Promise<Metadata> {
  const page = await getPage(slug);
  const c = (page?.content || {}) as Record<string, unknown>;
  const title = seoBrandedTitle(String(c.page_seo_title || fallbackTitle));
  const description = seoDescription(String(c.page_seo_description || fallbackDescription));
  const keywords = String(c.page_seo_keywords || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: canonicalPath },
    openGraph: { title, description, url: canonicalPath, images: ["/og-image.jpg"] },
  };
}
