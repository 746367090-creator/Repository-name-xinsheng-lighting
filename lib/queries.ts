import { createClient } from "./supabase/server";
import { createPublicClient } from "./supabase/public";
import { fallbackGallery, fallbackNews, fallbackPages, fallbackProducts } from "./fallback";
import type { ContentEntry, GalleryItem, NewsPost, Product, ProductCategory, SitePage, SiteSetting } from "./types";

// Public pages use a cookie-free anon client so they can be ISR-cached.
// Admin/draft reads keep the cookie-based client for auth + RLS.
const readClient = (includeDrafts = false) => includeDrafts ? createClient() : createPublicClient();

export const defaultCategories = ["Gift Lights","Festival Lights","Stage Lights","Table & Floor Lamps","Outdoor Lights","Tape & String Lights","Commercial Lighting","Track Lighting"];

export async function getCategories(includeDrafts=false) {
  const supabase=readClient(includeDrafts);
  if(!supabase) return defaultCategories.map((name,index)=>({id:`default-${index}`,name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),description:"",sort_order:index,published:true}));
  let query=supabase.from("product_categories").select("*").order("sort_order").order("name");
  if(!includeDrafts) query=query.eq("published",true);
  const {data,error}=await query;
  if(error||!data?.length) return defaultCategories.map((name,index)=>({id:`default-${index}`,name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),description:"",sort_order:index,published:true}));
  return data as ProductCategory[];
}

// Level-1 categories with their level-2 children, for admin product category dropdowns.
export async function getCategoryTree(includeDrafts = true): Promise<{ id: string; name: string; children: string[] }[]> {
  const rows = await getCategories(includeDrafts);
  const { getCategoryChildren } = await import("./category-groups");
  const childrenMap = await getCategoryChildren();
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    children: (childrenMap[row.id] || []).filter(c => c.published !== false).map(c => c.name),
  }));
}

export async function getProducts(options?: { featured?: boolean; category?: string; includeDrafts?: boolean }) {
  const supabase = readClient(Boolean(options?.includeDrafts)); if (!supabase) return fallbackProducts;
  let query = supabase.from("products").select("*").order("sort_order").order("created_at", { ascending:false });
  if (!options?.includeDrafts) query = query.eq("status", "published");
  if (options?.featured) query = query.eq("featured", true);
  if (options?.category) query = query.eq("category", options.category);
  const { data, error } = await query; return error || !data?.length ? fallbackProducts : data as Product[];
}
export async function getProduct(slug: string, includeDrafts=false) {
  const requested=decodeURIComponent(slug).trim();
  const supabase = readClient(includeDrafts);
  if (!supabase) return fallbackProducts.find(p=>p.slug.toLowerCase()===requested.toLowerCase()||p.model?.toLowerCase()===requested.toLowerCase()) || null;
  let query = supabase.from("products").select("*").or(`slug.ilike.${requested},model.ilike.${requested}`);
  if (!includeDrafts) query = query.eq("status", "published");
  // Prefer an exact slug match: two products can share a model number, and a
  // model-only match used to let /products/XSH-XKLQ9 render the wrong product.
  const { data } = await query.limit(10);
  const rows = (data || []) as Product[];
  return rows.find(p => p.slug.toLowerCase() === requested.toLowerCase())
    || rows[0]
    || fallbackProducts.find(p=>p.slug.toLowerCase()===requested.toLowerCase()||p.model?.toLowerCase()===requested.toLowerCase())
    || null;
}
export async function getProductById(id: string) {
  const supabase=createClient(); if(!supabase) return fallbackProducts.find(p=>p.id===id)||null;
  const {data}=await supabase.from("products").select("*").eq("id",id).maybeSingle(); return data as Product|null;
}
export async function getPage(slug: string) {
  const supabase=readClient(); if(!supabase) return fallbackPages[slug]||null;
  const {data}=await supabase.from("pages").select("*").eq("slug",slug).eq("published",true).maybeSingle(); return (data as SitePage|null)||fallbackPages[slug]||null;
}
export async function getPageForAdmin(slug:string){const supabase=createClient();if(!supabase)return fallbackPages[slug]||null;const{data}=await supabase.from("pages").select("*").eq("slug",slug).maybeSingle();return(data as SitePage|null)||fallbackPages[slug]||null}
export async function getPagesForAdmin(){ const supabase=createClient(); if(!supabase)return Object.values(fallbackPages); const {data}=await supabase.from("pages").select("*").order("slug"); const saved=(data as SitePage[])||[]; const bySlug=new Map(saved.map(page=>[page.slug,page])); return [...Object.values(fallbackPages).map(page=>bySlug.get(page.slug)||page),...saved.filter(page=>!fallbackPages[page.slug])]; }
export async function getNews(limit?:number, includeDrafts=false){ const supabase=readClient(includeDrafts); if(!supabase)return limit?fallbackNews.slice(0,limit):fallbackNews; let q=supabase.from("news").select("*").order("published_at",{ascending:false}); if(!includeDrafts)q=q.eq("status","published"); if(limit)q=q.limit(limit); const{data}=await q; return data?.length?data as NewsPost[]:(limit?fallbackNews.slice(0,limit):fallbackNews); }
export async function getNewsPost(slug:string){ const requested=decodeURIComponent(slug).trim();const supabase=readClient(); if(!supabase)return fallbackNews.find(n=>n.slug.toLowerCase()===requested.toLowerCase())||null; const{data}=await supabase.from("news").select("*").ilike("slug",requested).eq("status","published").limit(1).maybeSingle(); return (data as NewsPost|null)||fallbackNews.find(n=>n.slug.toLowerCase()===requested.toLowerCase())||null; }
export async function getGallery(collection?:GalleryItem["collection"]){ const supabase=readClient(); if(!supabase)return fallbackGallery; let q=supabase.from("site_media").select("*").eq("published",true); if(collection)q=q.eq("collection",collection); if(collection==="catalog")q=q.order("created_at",{ascending:false}).order("sort_order"); else q=q.order("sort_order"); const{data}=await q; return (data as GalleryItem[])||[]; }
export async function getContentEntries(type?:ContentEntry["type"],includeDrafts=false){const s=readClient(includeDrafts);if(!s)return[];let q=s.from("content_entries").select("*").order("published_at",{ascending:false});if(type)q=q.eq("type",type);if(!includeDrafts)q=q.eq("status","published");const{data}=await q;return(data as ContentEntry[])||[]}
export async function getContentEntry(slug:string){const s=readClient();if(!s)return null;const{data}=await s.from("content_entries").select("*").eq("slug",slug).eq("status","published").maybeSingle();return data as ContentEntry|null}
export async function getSetting(key:string){const s=readClient();if(!s)return null;const{data}=await s.from("site_settings").select("*").eq("key",key).maybeSingle();return data as SiteSetting|null}

export async function getHomepageProducts(){
 const s=readClient();if(!s)return [];
 const {data,error}=await s.from("products").select("*").eq("status","published").eq("featured",true).order("sort_order").order("created_at",{ascending:false}).limit(6);
 return error?[]:(data||[]) as Product[];
}
