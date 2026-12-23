import { Suspense } from "react";
import ProductsClient from "@/components/ProductsClient";
import ProductsSection from "@/components/ProductsSection";
import { getCategories, getPage, getProducts, getGallery } from "@/lib/queries";
import { getCategoryGroups } from "@/lib/category-groups";
import { isMenuHidden } from "@/lib/category-groups-shared";
import { sanitizeRichText } from "@/lib/sanitize";
import { seoBrandedTitle, seoDescription } from "@/lib/seo-meta";

export const dynamic = "force-static";
export const revalidate = 120;

export async function generateMetadata(){const page=await getPage("products");const c=(page?.content||{}) as Record<string,unknown>;const title=seoBrandedTitle(String(c.page_seo_title||"All LED Lighting Products"));const description=seoDescription(String(c.page_seo_description||"Browse XINSHERN decorative LED lighting products by category. Wholesale and OEM/ODM available."));const keywords=String(c.page_seo_keywords||"").split(",").map(x=>x.trim()).filter(Boolean);return{title:{absolute:title},description,keywords,alternates:{canonical:"/products"},openGraph:{title,description,url:"/products",type:"website",images:["/og-image.jpg"]}};}

export default async function Products(){
  const [all, categoryRows, page, catalog, groupConfig] = await Promise.all([
    getProducts(), getCategories(), getPage("products"), getGallery("catalog"), getCategoryGroups()
  ]);
  const sections = Array.isArray(page?.content?.sections) ? page.content.sections as any[] : [];
  const productCategories = [...new Set(all.map(product => product.category))];
  const l2Names = groupConfig.groups.flatMap(group => group.children);
  const categories = [...categoryRows.map(category => category.name), ...l2Names, ...productCategories.filter(name => !categoryRows.some(category => category.name === name))]
    .filter((name, index, arr) => !isMenuHidden(name) && arr.indexOf(name) === index);

  const props = {
    products: all,
    categories,
    groupConfig,
    suffixTemplate: String(page?.content?.subcategory_suffix ?? ""),
    defaultTitle: page?.heading || "All Products",
    kicker: page?.eyebrow || "Product Center",
    descriptionHtml: sanitizeRichText(page?.body || "Browse our complete product range, organized by lighting category."),
    catalogUrl: String(catalog[0]?.media_url || ""),
    searchPlaceholder: String(sections[0]?.title || "Search by product name, model or category"),
    searchHelp: String(sections[0]?.body || "Search all products"),
    emptyMessage: String(sections[1]?.title || "No matching products found."),
    countLabel: String(sections[1]?.body || "products"),
  };

  // Static HTML contains the full catalogue for SEO; after hydration the client
  // component applies ?category= filters from Header mega-menu links.
  return <Suspense fallback={<ProductsSection {...props} selected="" />}>
    <ProductsClient {...props} />
  </Suspense>;
}
