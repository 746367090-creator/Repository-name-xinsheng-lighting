export const revalidate = 3600;
import Link from "next/link";
import SectionHead from "@/components/SectionHead";
import AllProductsBrowser from "@/components/AllProductsBrowser";
import { getCategories, getPage, getProducts, getGallery } from "@/lib/queries";
import { getCategoryGroups, childrenForGroup } from "@/lib/category-groups";
import { isMenuHidden } from "@/lib/category-groups-shared";
export async function generateMetadata(){const page=await getPage("products");const c=(page?.content||{}) as Record<string,unknown>;const title=String(c.page_seo_title||"All LED Lighting Products | XINSHERN");const description=String(c.page_seo_description||"Browse XINSHERN decorative LED lighting products by category. Wholesale and OEM/ODM available.");const keywords=String(c.page_seo_keywords||"").split(",").map(x=>x.trim()).filter(Boolean);return{title:{absolute:title},description,keywords,alternates:{canonical:"/products"},openGraph:{title,description,url:"/products",type:"website"}};}
export default async function Products({searchParams}:{searchParams:{category?:string}}){const[all,categoryRows,page,catalog,groupConfig]=await Promise.all([getProducts(),getCategories(),getPage("products"),getGallery("catalog"),getCategoryGroups()]);
const latestCatalog=catalog[0];const selected=searchParams.category||"";
// Prefer an exact category match: if any product actually uses this name as its
// category, show exactly those products. Only fall back to expanding a level-1
// group when no product uses the name directly. This prevents a level-2 name
// that collides with a (stale) level-1 slug from expanding the wrong group and
// hiding its products.
const exactMatch=selected?all.some(product=>product.category===selected):false;
const groupChildren=selected&&!exactMatch?childrenForGroup(groupConfig,selected):[];
const selectedSet=groupChildren.length?new Set([selected,...groupChildren]):null;
const productsInScope=selectedSet?all.filter(product=>selectedSet.has(product.category)):all;
const browserCategory=selectedSet?undefined:(selected||undefined);
const productCategories=[...new Set(all.map(product=>product.category))],l2Names=groupConfig.groups.flatMap(group=>group.children),categories=[...categoryRows.map(category=>category.name),...l2Names,...productCategories.filter(name=>!categoryRows.some(category=>category.name===name))].filter((name,index,arr)=>!isMenuHidden(name)&&arr.indexOf(name)===index),sections=Array.isArray(page?.content?.sections)?page.content.sections as any[]:[];
const suffixTemplate=String(page?.content?.subcategory_suffix ?? "");const suffix=suffixTemplate.replace(/\{count\}/g,String(groupChildren.length)).trim();const title=selectedSet?`${selected}${suffix?` ${suffix}`:""}`:selected||page?.heading||"All Products";
return <section className="section"><div className="container"><SectionHead kicker={page?.eyebrow||"Product Center"} title={title} description={page?.body||"Browse our complete product range, organized by lighting category."}/>

{String(latestCatalog?.media_url || "") &&
<a
  href={String(latestCatalog?.media_url)}
  className="btn-primary product-catalog-download"
  target="_blank"
  rel="noreferrer"
  download
>
  Download Product Catalog
</a>
}<AllProductsBrowser products={productsInScope} categories={categories} selectedCategory={browserCategory} searchPlaceholder={String(sections[0]?.title||"Search by product name, model or category")} searchHelp={String(sections[0]?.body||"Search all products")} emptyMessage={String(sections[1]?.title||"No matching products found.")} countLabel={String(sections[1]?.body||"products")}/><div className="home-section-actions"><Link href="/red-light-therapy-oem" className="text-link">Looking for a private-label therapy device? Explore red light therapy OEM →</Link></div></div></section>}
