import type { Metadata } from "next";
import "./globals.css";
import "./v3.css";
import "./architecture.css";
import SiteChrome from "@/components/SiteChrome";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getCategories, getSetting } from "@/lib/queries";
import { getCategoryGroups, getCategoryMenuTree } from "@/lib/category-groups";
import type { CategoryGroup } from "@/lib/category-groups";
import { seoDescription, seoTitle } from "@/lib/seo-meta";

// Do NOT set a global canonical here: child pages without their own canonical
// would inherit "/" and be treated as duplicates of the homepage.
export async function generateMetadata():Promise<Metadata>{const row=await getSetting("global_seo"),seo:any=row?.value||{};const title=seoTitle(seo.title||"Xinshern Lighting | LED Lighting Manufacturer"),description=seoDescription(seo.description||"Shenzhen Xinshern Technology designs and manufactures festival, gift, ambient, home and custom lighting for global B2B buyers."),ogImage="/og-image.jpg";return{metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||"https://www.szxinshengtech.com"),title:{default:title,template:"%s | Xinshern Lighting"},description,keywords:String(seo.keywords||"LED lighting manufacturer, custom lighting factory, OEM lighting, gift lighting, festival lighting").split(",").map((x:string)=>x.trim()),openGraph:{title,description,type:"website",images:[{url:ogImage,width:1200,height:630,alt:title}]},twitter:{card:"summary_large_image",title,description,images:[ogImage]}}}

export default async function RootLayout({children}:{children:React.ReactNode}){
  const [categoryRows,entity,groupConfig,menuTree]=await Promise.all([getCategories(),getSetting("company_entity"),getCategoryGroups(),getCategoryMenuTree()]);
  const categories=categoryRows.map(category=>category.name),groups:CategoryGroup[]=groupConfig.groups,e:any=entity?.value||{};
  const socialProfiles=String(e.social_profiles||"").split(/[\n,]+/).map((s:string)=>s.trim()).filter((s:string)=>/^https?:\/\//i.test(s));
  const organization:Record<string,unknown>={"@context":"https://schema.org","@type":"Organization",name:e.name||"Shenzhen Xinshern Technology Co., Ltd.",alternateName:e.brand||"XINSHERN",url:process.env.NEXT_PUBLIC_SITE_URL||"https://www.szxinshengtech.com",address:{"@type":"PostalAddress",addressLocality:"Shenzhen",addressCountry:"CN"},description:e.products||"OEM and ODM LED lighting manufacturer."};
  if(socialProfiles.length)organization.sameAs=socialProfiles;
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(organization)}}/><SiteChrome categories={categories} groups={groups} menuTree={menuTree}>{children}</SiteChrome>
<WhatsAppButton /></body></html>;
}
