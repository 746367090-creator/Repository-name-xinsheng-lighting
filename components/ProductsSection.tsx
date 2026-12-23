import Link from "next/link";
import AllProductsBrowser from "@/components/AllProductsBrowser";
import type { Product } from "@/lib/types";
import type { CategoryGroupsConfig } from "@/lib/category-groups-shared";
import { childrenForGroup } from "@/lib/category-groups-shared";

export type ProductsSectionProps = {
  products: Product[];
  categories: string[];
  groupConfig: CategoryGroupsConfig;
  suffixTemplate: string;
  selected: string;
  defaultTitle: string;
  kicker: string;
  descriptionHtml: string;
  catalogUrl?: string;
  searchPlaceholder: string;
  searchHelp: string;
  emptyMessage: string;
  countLabel: string;
};

// Pure render of the /products section given a category selection. No hooks or
// server-only imports, so it can be pre-rendered into the static HTML (fallback
// with selected="") and reused by the client component after hydration.
export default function ProductsSection({
  products, categories, groupConfig, suffixTemplate, selected, defaultTitle, kicker,
  descriptionHtml, catalogUrl, searchPlaceholder, searchHelp, emptyMessage, countLabel
}: ProductsSectionProps) {
  // Prefer an exact category match: if any product actually uses this name as
  // its category, show exactly those products. Only fall back to expanding a
  // level-1 group when no product uses the name directly. This prevents a
  // level-2 name that collides with a (stale) level-1 slug from expanding the
  // wrong group and hiding its products.
  const exactMatch = selected ? products.some(product => product.category === selected) : false;
  const groupChildren = selected && !exactMatch ? childrenForGroup(groupConfig, selected) : [];
  const selectedSet = groupChildren.length ? new Set([selected, ...groupChildren]) : null;
  const productsInScope = selectedSet ? products.filter(product => selectedSet.has(product.category)) : products;
  const browserCategory = selectedSet ? undefined : (selected || undefined);
  const suffix = suffixTemplate.replace(/\{count\}/g, String(groupChildren.length)).trim();
  const title = selectedSet
    ? `${selected}${suffix ? ` ${suffix}` : ""}`
    : selected || defaultTitle;

  return <section className="section"><div className="container">
    <div className="section-head">
      {kicker && <div className="kicker">{kicker}</div>}
      <h1>{title}</h1>
      {descriptionHtml && <div className="section-description-rich" dangerouslySetInnerHTML={{ __html: descriptionHtml.replace(/\n/g, "<br/>") }} />}
    </div>

    {catalogUrl && <a href={catalogUrl} className="btn-primary product-catalog-download" target="_blank" rel="noreferrer" download>Download Product Catalog</a>}

    <AllProductsBrowser
      products={productsInScope}
      categories={categories}
      selectedCategory={browserCategory}
      searchPlaceholder={searchPlaceholder}
      searchHelp={searchHelp}
      emptyMessage={emptyMessage}
      countLabel={countLabel}
    />

    <div className="home-section-actions"><Link href="/red-light-therapy-oem" className="text-link">Looking for a private-label therapy device? Explore red light therapy OEM →</Link></div>
  </div></section>;
}
