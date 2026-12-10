import SectionHead from "@/components/SectionHead";
import AllProductsBrowser from "@/components/AllProductsBrowser";
import { getCategories, getPage, getProducts, getGallery } from "@/lib/queries";
import { getCategoryGroups, childrenForGroup } from "@/lib/category-groups";
import { isMenuHidden } from "@/lib/category-groups-shared";
export const metadata={title:"All Products",description:"Search and browse all Xinshern lighting products by category."};
export default async function Products({searchParams}:{searchParams:{category?:string}}){const[all,categoryRows,page,catalog,groupConfig]=await Promise.all([getProducts(),getCategories(),getPage("products"),getGallery("catalog"),getCategoryGroups()]);
const latestCatalog=catalog[0];const selected=searchParams.category,groupChildren=selected?childrenForGroup(groupConfig,selected):[],selectedSet=groupChildren.length?new Set([selected,...groupChildren]):null;
const productsInScope=selectedSet?all.filter(product=>selectedSet.has(product.category)):all;
const productCategories=[...new Set(all.map(product=>product.category))],l2Names=groupConfig.groups.flatMap(group=>group.children),categories=[...categoryRows.map(category=>category.name),...l2Names,...productCategories.filter(name=>!categoryRows.some(category=>category.name===name))].filter((name,index,arr)=>!isMenuHidden(name)&&arr.indexOf(name)===index),sections=Array.isArray(page?.content?.sections)?page.content.sections as any[]:[];
const title=selectedSet?`${selected} — ${groupChildren.length} sub-categories`:selected||page?.heading||"All Products";return <section className="section"><div className="container"><SectionHead kicker={page?.eyebrow||"Product Center"} title={title} description={page?.body||"Browse our complete product range, organized by lighting category."}/>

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
}<AllProductsBrowser products={productsInScope} categories={categories} selectedCategory={selectedSet?undefined:selected} searchPlaceholder={String(sections[0]?.title||"Search by product name, model or category")} searchHelp={String(sections[0]?.body||"Search all products")} emptyMessage={String(sections[1]?.title||"No matching products found.")} countLabel={String(sections[1]?.body||"products")}/></div></section>}
