"use server";
import{createClient}from"@/lib/supabase/server";import{revalidatePath}from"next/cache";import{redirect}from"next/navigation";import type{MediaItem,Spec,QA}from"@/lib/types";
import type{CategoryChildrenMap,L2Category}from"@/lib/category-groups-shared";
import { homepageFields } from "@/lib/homepage";
import { evaluateInquiry, type InquiryCandidate } from "@/lib/inquiry-guard";
import { notifyPublicPaths } from "@/lib/indexing";
export type ProductActionState={error?:string};

async function requiredClient(){const s=createClient();if(!s)throw new Error("Connect Supabase in .env.local first.");const {data:auth,error:authError}=await s.auth.getUser();if(authError||!auth.user)throw new Error("Please sign in again.");return s}
function lines(value:FormDataEntryValue|null){return String(value||"").split("\n").map(x=>x.trim()).filter(Boolean)}
function pairs(value:FormDataEntryValue|null):Spec[]{return lines(value).map(x=>{const[a,...b]=x.split("|");return{label:a.trim(),value:b.join("|").trim()}}).filter(x=>x.label&&x.value)}
function faqs(value:FormDataEntryValue|null):QA[]{return lines(value).map(x=>{const[q,...a]=x.split("|");return{question:q.trim(),answer:a.join("|").trim()}}).filter(x=>x.question&&x.answer)}
function slugify(s:string){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
async function uniqueProductSlug(s:ReturnType<typeof createClient>,id:string|undefined,form:FormData){
	if(!s)throw new Error("Connect Supabase in .env.local first.");
	const name=String(form.get("name")||""),model=String(form.get("model")||"");
	let original="";
	if(id){const{data,error}=await s.from("products").select("slug").eq("id",id).maybeSingle();if(error)throw error;original=String(data?.slug||"")}
	const requested=String(form.get("slug")||"").trim();
	const base=requested||original||slugify(model||name);
	const modelSlug=slugify(model);
	const candidates=[base,modelSlug&&`${base}-${modelSlug}`,id?`${base}-${id.slice(0,8)}`:`${base}-${crypto.randomUUID().slice(0,8)}`].filter(Boolean);
	for(const candidate of candidates){const query=s.from("products").select("id").eq("slug",candidate).limit(1);const{data,error}=id?await query.neq("id",id):await query;if(error)throw error;if(!data?.length)return candidate}
	return `${base}-${crypto.randomUUID().slice(0,8)}`;
}
async function uploadFiles(form:FormData,field="media"){const s=await requiredClient();const files=form.getAll(field).filter(x=>x instanceof File&&x.size>0)as File[];const out:MediaItem[]=[];for(const file of files){const ext=file.name.split(".").pop();const path=`${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;const{error}=await s.storage.from("media").upload(path,file,{contentType:file.type,cacheControl:"31536000",upsert:false});if(error)throw error;const{data}=s.storage.from("media").getPublicUrl(path);out.push({type:file.type.startsWith("video/")?"video":"image",url:data.publicUrl,alt:file.name})}return out}
function productPayload(form:FormData,media:MediaItem[],slug:string){const name=String(form.get("name")||""),model=String(form.get("model")||"");return{name,model,slug,category:String(form.get("category")||"Other"),subcategory:String(form.get("subcategory")||""),short_description:String(form.get("short_description")||""),description:String(form.get("description")||""),features:lines(form.get("features")),specifications:pairs(form.get("specifications")),packing_size:pairs(form.get("packing_size")),parts_list:lines(form.get("parts_list")),faqs:faqs(form.get("faqs")),applications:lines(form.get("applications")),customization:lines(form.get("customization")),media,youtube_url:String(form.get("youtube_url")||""),datasheet_url:String(form.get("datasheet_url")||""),seo:{title:String(form.get("seo_title")||""),description:String(form.get("seo_description")||""),keywords:String(form.get("seo_keywords")||""),canonical:String(form.get("canonical")||"")},ai_summary:String(form.get("ai_summary")||""),moq:String(form.get("moq")||""),featured:form.get("featured")==="on",status:String(form.get("status")||"draft"),sort_order:Number(form.get("sort_order")||0)}}

async function orderedProductMedia(form:FormData,existing:MediaItem[]=[]){const s=await requiredClient(),uploaded=new Map<string,MediaItem>(),order=String(form.get("media_order")||"").split(",").filter(Boolean);async function upload(token:string,file:File){if(!order.includes(token)||!file.size)return;const ext=file.name.split(".").pop(),path=`${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;const{error}=await s.storage.from("media").upload(path,file,{contentType:file.type,cacheControl:"31536000",upsert:false});if(error)throw error;const{data}=s.storage.from("media").getPublicUrl(path);uploaded.set(token,{type:file.type.startsWith("video/")?"video":"image",url:data.publicUrl,alt:file.name})}for(const[token,value]of form.entries())if(token.startsWith("media_n")&&value instanceof File)await upload(token.replace("media_",""),value);const batch=form.getAll("media_batch").filter(value=>value instanceof File&&value.size>0)as File[];for(let index=0;index<batch.length;index++)await upload(`b${index}`,batch[index]);try{const direct=JSON.parse(String(form.get("uploaded_media")||"{}"))as Record<string,MediaItem>;for(const[token,item]of Object.entries(direct))if(order.includes(token)&&item&&(item.type==="image"||item.type==="video")&&typeof item.url==="string")uploaded.set(token,item)}catch{}const media:MediaItem[]=[];for(const token of order){if(token.startsWith("e")){const index=Number(token.slice(1));if(form.get(`delete_media_${index}`)!=="on"&&existing[index])media.push(existing[index])}else if(uploaded.has(token))media.push(uploaded.get(token)!)}return media.slice(0,8)}

function storagePathFromPublicUrl(url:string){const marker="/storage/v1/object/public/media/",index=url.indexOf(marker);return index===-1?null:decodeURIComponent(url.slice(index+marker.length))}

export async function deleteProductMedia(productId:string,mediaUrl:string){const s=await requiredClient();const{data,error:readError}=await s.from("products").select("media").eq("id",productId).single();if(readError)throw readError;const media=Array.isArray(data?.media)?data.media as MediaItem[]:[];const index=media.findIndex(item=>item.url===mediaUrl);if(index===-1)return{ok:true};const next=[...media.slice(0,index),...media.slice(index+1)];const{error:updateError}=await s.from("products").update({media:next}).eq("id",productId);if(updateError)throw updateError;const path=storagePathFromPublicUrl(mediaUrl);if(path){const{error:storageError}=await s.storage.from("media").remove([path]);if(storageError)console.error("Product media storage cleanup failed",storageError)}revalidatePath("/");revalidatePath("/products");revalidatePath(`/admin/products/${productId}`);return{ok:true}}

export async function createProduct(_:ProductActionState,form:FormData):Promise<ProductActionState>{let savedSlug="";try{const s=await requiredClient();const media=await orderedProductMedia(form);const slug=await uniqueProductSlug(s,undefined,form);savedSlug=slug;const{error}=await s.from("products").insert(productPayload(form,media,slug));if(error)throw error;}catch(error){return{error:error instanceof Error?error.message:"Unable to save product. Please try again."}}revalidatePath("/");revalidatePath("/products");if(String(form.get("status")||"draft")==="published")await notifyPublicPaths([`/products/${encodeURIComponent(savedSlug)}`]);redirect("/admin/products")}
export async function updateProduct(id:string,existing:MediaItem[],_:ProductActionState,form:FormData):Promise<ProductActionState>{let savedSlug="";try{const s=await requiredClient();const media=await orderedProductMedia(form,existing);const slug=await uniqueProductSlug(s,id,form);savedSlug=slug;const{error}=await s.from("products").update(productPayload(form,media,slug)).eq("id",id);if(error)throw error;}catch(error){return{error:error instanceof Error?error.message:"Unable to save product. Please try again."}}revalidatePath("/");revalidatePath("/products");if(String(form.get("status")||"draft")==="published")await notifyPublicPaths([`/products/${encodeURIComponent(savedSlug)}`]);redirect("/admin/products")}
export async function removeProductMedia(id:string,url:string){const s=await requiredClient();const{data,error:fetchError}=await s.from("products").select("media").eq("id",id).maybeSingle();if(fetchError)throw fetchError;if(!data)throw new Error("Product not found.");const media=(Array.isArray(data.media)?data.media:[])as MediaItem[];const next=media.filter(item=>item.url!==url);if(next.length===media.length)throw new Error("Image was not found. Refresh the page and try again.");const{error}=await s.from("products").update({media:next}).eq("id",id);if(error)throw error;revalidatePath(`/admin/products/${id}`);revalidatePath("/admin/products");revalidatePath("/");revalidatePath("/products")}
export async function deleteProduct(id:string){const s=await requiredClient();await s.from("products").delete().eq("id",id);revalidatePath("/");revalidatePath("/products")}
export async function updateProductSortOrder(id:string,form:FormData){const raw=Number(form.get("sort_order"));if(!Number.isFinite(raw))throw new Error("Enter a valid sort number.");const sort_order=Math.max(0,Math.trunc(raw));const s=await requiredClient();const{error}=await s.from("products").update({sort_order}).eq("id",id);if(error)throw error;revalidatePath("/");revalidatePath("/products");revalidatePath("/admin/products")}
export async function createCategory(form:FormData){const s=await requiredClient();const name=String(form.get("name")||"").trim();if(!name)throw new Error("Category name is required.");const payload={name,slug:String(form.get("slug")||slugify(name)),description:String(form.get("description")||""),sort_order:Number(form.get("sort_order")||0),published:form.get("published")==="on"};const{error}=await s.from("product_categories").insert(payload);if(error)throw error;revalidatePath("/products");revalidatePath("/");redirect("/admin/categories")}
export async function updateCategory(id:string,form:FormData){const s=await requiredClient();const name=String(form.get("name")||"").trim();if(!name)throw new Error("Category name is required.");const payload={name,slug:String(form.get("slug")||slugify(name)),description:String(form.get("description")||""),sort_order:Number(form.get("sort_order")||0),published:form.get("published")==="on"};const{error}=await s.from("product_categories").update(payload).eq("id",id);if(error)throw error;revalidatePath("/products");revalidatePath("/");redirect("/admin/categories")}
export async function deleteCategory(id:string){const s=await requiredClient();const{error}=await s.from("product_categories").delete().eq("id",id);if(error)throw error;revalidatePath("/products");revalidatePath("/")}
export async function saveCategoryChildren(parentId:string,form:FormData){
  const s=await requiredClient();
  const raw=String(form.get("children_json")||"[]");
  let list:unknown;
  try{list=JSON.parse(raw)}catch{throw new Error("Invalid L2 category data.")}
  if(!Array.isArray(list))throw new Error("Invalid L2 category data.");
  const children:L2Category[]=(list as any[]).map(x=>{
    const name=String(x?.name||"").trim();
    if(!name)return null;
    return{
      id:String(x?.id||"").trim()||crypto.randomUUID(),
      parentId,
      name,
      slug:String(x?.slug||"").trim()||slugify(name),
      sort_order:Number(x?.sort_order||0)||0,
      published:x?.published!==false
    };
  }).filter(Boolean) as L2Category[];
  const {data:existing,error:readError}=await s.from("site_settings").select("value").eq("key","category_children").maybeSingle();
  if(readError)throw readError;
  const stored=existing?.value;
  const map:CategoryChildrenMap=stored&&typeof stored==="object"&&!Array.isArray(stored)?stored as CategoryChildrenMap:{};
  map[parentId]=children;
  const{error}=await s.from("site_settings").upsert({key:"category_children",value:map});
  if(error)throw error;
  revalidatePath("/");revalidatePath("/products");revalidatePath("/admin/categories");
}
export async function savePage(slug:string,existing:MediaItem[],form:FormData){const s=await requiredClient();const fresh=await uploadFiles(form);
const heroUpload = slug === "oem-odm"
  ? await uploadFiles(form, "oem_hero_image_file")
  : [];

const applicationImages:any = {};

for(let i=1;i<=4;i++){

  const file = form.get(`application_image_file_${i}`) as File;

  if(file && file.size > 0){

    const uploadForm = new FormData();

    uploadForm.append("media", file);

    const uploaded = await uploadFiles(uploadForm);

    if(uploaded[0]?.url){
      applicationImages[`application_image_${i}`]=uploaded[0].url;
    }

  }

}

const factoryUploads:any = {};

for (let i = 1; i <= 4; i++) {
  const file = form.get(`home_factory_image_file_${i}`) as File;

  if (file && file.size > 0) {
    const uploadForm = new FormData();
    uploadForm.append("media", file);

    const uploaded = await uploadFiles(uploadForm);

    if (uploaded[0]?.url) {
      factoryUploads[`home_factory_image_${i}`] = uploaded[0].url;
    }
  }
}

if (slug === "factory") {
  const deletedMediaIds = form.getAll("deleted_factory_media_ids").map(value=>String(value)).filter(Boolean);
  if (deletedMediaIds.length) {
    const {error} = await s.from("site_media").delete().eq("collection", "factory").in("id", deletedMediaIds);
    if (error) throw error;
  }
  for (let i = 1; i <= 20; i++) {
    const mediaId = String(form.get(`factory_media_id_${i}`) || "");
    const title = String(form.get(`section_title_${i}`) || "").trim();
    const caption = String(form.get(`section_body_${i}`) || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 1000);
    const remove = form.get(`delete_factory_media_${i}`) === "on";
    const file = form.get(`factory_section_media_${i}`);
    if (remove && mediaId) {
      const {error} = await s.from("site_media").delete().eq("id", mediaId).eq("collection", "factory");
      if (error) throw error;
      continue;
    }
    if (file instanceof File && file.size > 0) {
      const uploadForm = new FormData();
      uploadForm.append("media", file);
      const uploaded = await uploadFiles(uploadForm);
      const item = uploaded[0];
      if (!item) throw new Error(`Unable to upload Factory section ${i} media.`);
      const mediaPayload = {collection:"factory",title:title || `Factory section ${i}`,caption,media_type:item.type,media_url:item.url,sort_order:i-1,published:true};
      const {error} = mediaId
        ? await s.from("site_media").update(mediaPayload).eq("id", mediaId).eq("collection", "factory")
        : await s.from("site_media").insert(mediaPayload);
      if (error) throw error;
    } else if (mediaId) {
      const {error} = await s.from("site_media").update({title:title || `Factory section ${i}`,caption,sort_order:i-1}).eq("id", mediaId).eq("collection", "factory");
      if (error) throw error;
    }
  }
}

let direct:MediaItem[]=[];try{const parsed=JSON.parse(String(form.get("uploaded_page_media")||"[]"));if(Array.isArray(parsed))direct=parsed.filter(item=>item&&(["image","video"] as string[]).includes(item.type)&&typeof item.url==="string")}catch{}const firstImageIndex=existing.findIndex(item=>item.type==="image");
const keep=existing.filter((item,i)=>
  form.get(`delete_page_media_${i}`)!=="on" &&
  !(slug==="oem-odm" && heroUpload.length>0 && i===firstImageIndex)
);
const media=[...heroUpload,...keep,...fresh,...direct].slice(0,12);const payload={slug,title:String(form.get("title")||slug),eyebrow:String(form.get("eyebrow")||""),heading:String(form.get("heading")||""),body:String(form.get("body")||""),content:{page_seo_title:String(form.get("page_seo_title")||""),page_seo_description:String(form.get("page_seo_description")||""),page_seo_keywords:String(form.get("page_seo_keywords")||""),page_ai_summary:String(form.get("page_ai_summary")||""),...(slug === "products" ? {subcategory_suffix:String(form.get("subcategory_suffix") ?? "")} : {}),...(slug === "faq" ? {faq_intro:String(form.get("body")||""),page_faqs:faqs(form.get("page_faqs"))} : {}),...(slug === "home" ? homepageFields(form) : {}),
...(slug === "applications" ? Object.fromEntries([1,2,3,4].flatMap(i=>[
[`application_image_${i}`,String(applicationImages[`application_image_${i}`] || form.get(`application_image_${i}`)||"")],
[`application_title_${i}`,String(form.get(`application_title_${i}`)||"")],
[`application_body_${i}`,String(form.get(`application_body_${i}`)||"")]
])) : {}),...(slug === "oem-odm" ? {
oem_tags:String(form.get("oem_tags")||""),
oem_faqs:faqs(form.get("oem_faqs")),
...Object.fromEntries([
  ["workflow_existing_oem", 10],
  ["workflow_existing_odm", 10],
  ["workflow_new_oem", 12],
  ["workflow_new_odm", 13]
].flatMap(([key, count]) => [
  [`${key}_title`, String(form.get(`${key}_title`) || "")],
  ...Array.from({length:Number(count)}, (_, index) => [
    `${key}_${index + 1}`,
    String(form.get(`${key}_${index + 1}`) || "")
  ])
]))
} : {}),video_url:form.get("delete_external_video")==="on"?"":String(form.get("video_url")||""),cta_label:String(form.get("cta_label")||"Request a Quote"),cta_url:String(form.get("cta_url")||"/contact"),catalog_label:String(form.get("catalog_label")||"Download Catalog"),catalog_url:String(form.get("catalog_url")||""),...Object.fromEntries([1,2,3,4].flatMap(i=>[[`stat_value_${i}`,String(form.get(`stat_value_${i}`)||"")],[`stat_label_${i}`,String(form.get(`stat_label_${i}`)||"")]])),partner_kicker:String(form.get("partner_kicker")||"Trusted by"),partner_title:String(form.get("partner_title")||"Partner"),partner_accent:String(form.get("partner_accent")||"Brands"),partner_description:String(form.get("partner_description")||"Selected customer and partner logos."),why_title:String(form.get("why_title")||"Why Partner"),why_accent:String(form.get("why_accent")||"With Us"),why_description:String(form.get("why_description")||"From prototype to mass production, we deliver reliable support at every stage"),
...Object.fromEntries([1,2,3,4].flatMap(i=>[
[`home_factory_image_${i}`,String(factoryUploads[`home_factory_image_${i}`] || form.get(`home_factory_image_${i}`) || "")],
[`home_factory_title_${i}`,String(form.get(`home_factory_title_${i}`)||"")],
[`home_factory_body_${i}`,String(form.get(`home_factory_body_${i}`)||"")],
[`application_image_${i}`,String(applicationImages[`application_image_${i}`] || form.get(`application_image_${i}`) || "")],
[`application_title_${i}`,String(form.get(`application_title_${i}`)||"")],
[`application_body_${i}`,String(form.get(`application_body_${i}`)||"")]
])),...Object.fromEntries([1,2,3,4].flatMap(i=>[[`why_card_title_${i}`,String(form.get(`why_card_title_${i}`)||"")],[`why_card_body_${i}`,String(form.get(`why_card_body_${i}`)||"")],[`why_image_${i}`,String(form.get(`why_image_${i}`)||"")]])),sections:Array.from({length:20},(_,index)=>index+1)
.map(i=>({
 title:String(form.get(`section_title_${i}`)||""),
 body:String(form.get(`section_body_${i}`)||"")
}))
.filter(section=>section.title || section.body)},media,published:form.get("published")==="on"};const{error}=await s.from("pages").upsert(payload);if(error)throw error;revalidatePath(`/${slug==="home"?"":slug}`);if(slug==="factory")revalidatePath("/admin/media");redirect(`/admin/content?page=${encodeURIComponent(slug)}`)}
export async function addGalleryItem(form:FormData){const s=await requiredClient();const uploaded=await uploadFiles(form);const media=uploaded[0];if(!media)throw new Error("Choose an image or video.");const collection=String(form.get("collection"));const{error}=await s.from("site_media").insert({collection,title:String(form.get("title")),caption:String(form.get("caption")||""),media_type:media.type,media_url:media.url,link_url:String(form.get("link_url")||""),sort_order:Number(form.get("sort_order")||0),published:form.get("published")==="on"});if(error)throw error;revalidatePath("/");revalidatePath("/scenes");const returnTo=String(form.get("return_to")||"/admin/media");redirect(returnTo.startsWith("/admin/")?returnTo:"/admin/media")}
export async function deleteGalleryItem(id:string){const s=await requiredClient();await s.from("site_media").delete().eq("id",id);revalidatePath("/");revalidatePath("/scenes")}
export async function uploadCatalog(form:FormData){const s=await requiredClient();const file=form.get("catalog");if(!(file instanceof File)||file.size===0)throw new Error("Choose a PDF catalog.");const looksPdf=file.type==="application/pdf"||file.type==="application/octet-stream"||/\.pdf$/i.test(file.name);if(!looksPdf)throw new Error("The selected file is not a PDF. Please choose a .pdf file.");const path=`catalog/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"-")}`;const{error:uploadError}=await s.storage.from("media").upload(path,file,{contentType:"application/pdf",cacheControl:"31536000",upsert:false});if(uploadError)throw new Error(`PDF upload failed: ${uploadError.message}`);const{data}=s.storage.from("media").getPublicUrl(path);await s.from("site_media").update({published:false}).eq("collection","catalog");const{error}=await s.from("site_media").insert({collection:"catalog",title:String(form.get("title")||file.name),caption:String(form.get("version")||""),media_type:"document",media_url:data.publicUrl,sort_order:0,published:true});if(error)throw error;revalidatePath("/");revalidatePath("/admin/catalog");revalidatePath("/products");redirect("/admin/catalog")}
export async function deleteCatalog(id:string){const s=await requiredClient();const{data}=await s.from("site_media").select("media_url").eq("id",id).maybeSingle();const{error}=await s.from("site_media").delete().eq("id",id);if(error)throw error;const path=storagePathFromPublicUrl(String(data?.media_url||""));if(path){const{error:storageError}=await s.storage.from("media").remove([path]);if(storageError)console.error("Catalog PDF storage cleanup failed",storageError)}const{data:remaining}=await s.from("site_media").select("id").eq("collection","catalog").order("created_at",{ascending:false}).limit(1);if(remaining?.length)await s.from("site_media").update({published:true}).eq("id",remaining[0].id);revalidatePath("/");revalidatePath("/admin/catalog");revalidatePath("/products")}
export async function saveNews(form:FormData){const s=await requiredClient();const uploaded=await uploadFiles(form,"cover");const title=String(form.get("title")||"");const payload={title,slug:String(form.get("slug")||slugify(title)),excerpt:String(form.get("excerpt")||""),content:String(form.get("content")||""),category:String(form.get("category")||"Company"),cover_url:uploaded[0]?.url||String(form.get("existing_cover")||""),seo:{title:String(form.get("seo_title")||""),description:String(form.get("seo_description")||""),keywords:String(form.get("seo_keywords")||"")},ai_summary:String(form.get("ai_summary")||""),published_at:String(form.get("published_at")||new Date().toISOString().slice(0,10)),status:String(form.get("status")||"draft")};const id=String(form.get("id")||"");const q=id?s.from("news").update(payload).eq("id",id):s.from("news").insert(payload);const{error}=await q;if(error)throw error;revalidatePath("/news");if(payload.status==="published")await notifyPublicPaths([`/news/${encodeURIComponent(payload.slug)}`]);redirect("/admin/news")}
export async function deleteNews(id:string){const s=await requiredClient();await s.from("news").delete().eq("id",id);revalidatePath("/news")}
export async function saveQuote(form:FormData){const s=await requiredClient();const payload={quote_no:String(form.get("quote_no")),customer:String(form.get("customer")),product:String(form.get("product")),currency:String(form.get("currency")||"USD"),unit_price:Number(form.get("unit_price")||0),moq:Number(form.get("moq")||0),lead_time:String(form.get("lead_time")||""),packing_size:{product_size:String(form.get("product_size")||""),package_size:String(form.get("package_size")||""),net_weight:String(form.get("net_weight")||""),gross_weight:String(form.get("gross_weight")||""),qty_carton:String(form.get("qty_carton")||""),carton_size:String(form.get("carton_size")||""),carton_nw:String(form.get("carton_nw")||""),carton_gw:String(form.get("carton_gw")||""),cbm:String(form.get("cbm")||"")},notes:String(form.get("notes")||"")};const{error}=await s.from("quotes").insert(payload);if(error)throw error;redirect("/admin/quotes")}
export async function deleteQuote(id:string){const s=await requiredClient();const{error}=await s.from("quotes").delete().eq("id",id);if(error)throw error;revalidatePath("/admin/quotes")}
export async function saveContentEntry(form:FormData){const s=await requiredClient();const uploaded=await uploadFiles(form,"cover");const title=String(form.get("title")||"").trim();if(!title)throw new Error("Title is required.");const directCover=String(form.get("uploaded_cover_url")||"");if(directCover){const base=process.env.NEXT_PUBLIC_SUPABASE_URL;if(!base)throw new Error("Supabase is not configured.");const url=new URL(directCover),expected=new URL(base);if(url.origin!==expected.origin||!url.pathname.startsWith("/storage/v1/object/public/media/guides/"))throw new Error("Invalid uploaded cover URL.");}const entryId=String(form.get("id")||"");let previous:{slug:string;type:string;cover_url?:string}|null=null;if(entryId){const {data,error}=await s.from("content_entries").select("slug,type,cover_url").eq("id",entryId).single();if(error)throw error;previous=data;}const payload={type:String(form.get("type")||"article"),slug:String(form.get("slug")||slugify(title)),title,excerpt:String(form.get("excerpt")||""),content:String(form.get("content")||""),category:String(form.get("category")||""),cover_url:form.get("remove_cover")==="on"?"":(directCover||uploaded[0]?.url||previous?.cover_url||""),faqs:faqs(form.get("faqs")),related_products:lines(form.get("related_products")),seo:{title:String(form.get("seo_title")||""),description:String(form.get("seo_description")||""),keywords:String(form.get("seo_keywords")||"")},ai_summary:String(form.get("ai_summary")||""),status:String(form.get("status")||"draft"),published_at:String(form.get("published_at")||new Date().toISOString().slice(0,10))};const id=String(form.get("id")||"");const{error}=await(id?s.from("content_entries").update(payload).eq("id",id):s.from("content_entries").insert(payload));if(error)throw error;revalidatePath("/");revalidatePath("/solutions");revalidatePath("/resources");revalidatePath("/faq");revalidatePath("/applications");revalidatePath("/admin/guides");revalidatePath(`/resources/${payload.slug}`);revalidatePath(`/solutions/${payload.slug}`);if(previous?.slug){revalidatePath(`/resources/${previous.slug}`);revalidatePath(`/solutions/${previous.slug}`);}revalidatePath(`/applications/cases/${payload.slug}`);if(previous?.slug)revalidatePath(`/applications/cases/${previous.slug}`);revalidatePath("/admin/applications");const returnTo=String(form.get("return_to")||"");redirect(["/admin/guides","/admin/applications?category=case","/admin/applications?category=guides"].includes(returnTo)?returnTo:"/admin/library")}
export async function deleteContentEntry(id:string){const s=await requiredClient();await s.from("content_entries").delete().eq("id",id);revalidatePath("/");revalidatePath("/solutions");revalidatePath("/resources");revalidatePath("/faq")}
export async function saveSetting(key:string,form:FormData){const s=await requiredClient();const value:Record<string,string>={};for(const[name,val]of form.entries())if(typeof val==="string")value[name]=val;const{error}=await s.from("site_settings").upsert({key,value});if(error)throw error;revalidatePath("/");redirect("/admin/seo")}
export async function updateInquiryStatus(id:string,form:FormData){const status=String(form.get("status")||"new");const allowed=["new","contacted","quotation","sample","negotiation","won","lost","spam"];if(!allowed.includes(status))throw new Error("Invalid inquiry status.");const s=await requiredClient();const{error}=await s.from("inquiries").update({status,spam_marked_at:status==="spam"?new Date().toISOString():null}).eq("id",id);if(error)throw error;revalidatePath("/admin/inquiries")}

export async function cleanupSpamInquiries(){
	const s=await requiredClient();
	const {data:{user},error:authError}=await s.auth.getUser();
	if(authError||!user)throw new Error("Please sign in again.");
	const now=new Date().toISOString();
	const {data:rows,error:readError}=await s.from("inquiries").select("*").or("status.eq.new,status.is.null").limit(500);
	if(readError)throw readError;
	const spamIds=(rows||[]).filter((row)=>evaluateInquiry(row as InquiryCandidate)).map((row)=>row.id);
	if(spamIds.length){
		const {error}=await s.from("inquiries").update({status:"spam",spam_marked_at:now}).in("id",spamIds);
		if(error)throw error;
	}
	const {error:legacyError}=await s.from("inquiries").update({spam_marked_at:now}).eq("status","spam").is("spam_marked_at",null);
	if(legacyError)throw legacyError;
	revalidatePath("/admin/inquiries");
}

export async function saveApplicationScene(form:FormData){
 const client=await requiredClient();const {data:auth,error:authError}=await client.auth.getUser();if(authError||!auth.user)throw new Error("Please sign in again.");
 const id=String(form.get("id")||"");let previous:{media_url:string;media_type:string}|null=null;
 if(id){const {data,error}=await client.from("site_media").select("media_url,media_type").eq("id",id).eq("collection","scene").single();if(error)throw error;previous=data;}
 const direct=String(form.get("uploaded_cover_url")||"");if(direct){const base=process.env.NEXT_PUBLIC_SUPABASE_URL;if(!base)throw new Error("Supabase is not configured.");const url=new URL(direct);if(url.origin!==new URL(base).origin||!url.pathname.startsWith("/storage/v1/object/public/media/guides/"))throw new Error("Invalid uploaded image.");}
 const media_url=direct||previous?.media_url||"";if(!media_url||form.get("remove_cover")==="on")throw new Error("Please upload a scene image before saving.");
 const title=String(form.get("title")||"").trim();if(!title)throw new Error("Title is required.");const raw=Number(form.get("sort_order")||0);if(!Number.isFinite(raw))throw new Error("Invalid sort order.");
 const payload={collection:"scene",title,caption:String(form.get("caption")||""),sort_order:Math.trunc(raw),media_url,media_type:direct?"image":previous?.media_type||"image",published:form.get("published")==="on"};
 const {error}=await(id?client.from("site_media").update(payload).eq("id",id).eq("collection","scene"):client.from("site_media").insert(payload));if(error)throw error;
 revalidatePath("/applications");revalidatePath("/scenes");revalidatePath("/admin/applications");revalidatePath("/admin/media");redirect("/admin/applications?category=scenes");
}

export type AboutActionState={error?:string};
export async function saveAboutPage(_:AboutActionState,form:FormData):Promise<AboutActionState>{
 try{
 const s=await requiredClient();const {data:auth,error:authError}=await s.auth.getUser();if(authError||!auth.user)throw new Error("Please sign in before saving.");
 const {data:previous,error:readError}=await s.from("pages").select("content,media").eq("slug","about").maybeSingle();if(readError)throw readError;
 let parsed:unknown;try{parsed=JSON.parse(String(form.get("about_media")||"[]"))}catch{throw new Error("Invalid company photo list.")}
 if(!Array.isArray(parsed)||parsed.length>8)throw new Error("About Us supports up to 8 photos.");
 const oldMedia=(Array.isArray(previous?.media)?previous.media:[]) as MediaItem[];
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;if(!base)throw new Error("Supabase is not configured.");const expected=new URL(base);
 const media:MediaItem[]=parsed.map((item:unknown)=>{
  if(!item||typeof item!=="object")throw new Error("Invalid company photo.");const m=item as Partial<MediaItem>;
  if(typeof m.url!=="string"||!["image","video"].includes(String(m.type)))throw new Error("Invalid company photo.");
  if(!oldMedia.some(old=>old.url===m.url&&old.type===m.type)){const url=new URL(m.url);if(m.type!=="image"||url.origin!==expected.origin||!url.pathname.startsWith("/storage/v1/object/public/media/pages/about/"))throw new Error("Invalid uploaded company image URL.");}
  return{type:m.type as MediaItem["type"],url:m.url,alt:String(m.alt||"").slice(0,500)};
 });
 if(new Set(media.map(m=>m.url)).size!==media.length)throw new Error("Duplicate company photos.");
 const heading=String(form.get("heading")||"").trim();if(!heading)throw new Error("Please enter the main heading.");
 const keys=["about_intro_title","about_intro_body","about_gallery_title","about_gallery_body",...[1,2,3,4].flatMap(i=>[`about_card_title_${i}`,`about_card_body_${i}`])];
 const payload={slug:"about",title:String(form.get("title")||"About Us"),eyebrow:String(form.get("eyebrow")||""),heading,body:String(form.get("body")||""),content:{...(previous?.content||{}),...Object.fromEntries(keys.map(key=>[key,String(form.get(key)||"")])),about_gallery_authorized:form.get("about_gallery_authorized")==="on"},media,published:form.get("published")==="on"};
 const {error}=await s.from("pages").upsert(payload);if(error)throw error;
 }catch(error){return{error:error instanceof Error?error.message:"Unable to save About Us. Please try again."}}
 revalidatePath("/about");revalidatePath("/admin/about");revalidatePath("/admin/content");redirect("/admin/about");
}

export async function updateHomepageProduct(id:string,form:FormData){
 const s=await requiredClient();const {data,error:authError}=await s.auth.getUser();if(authError||!data.user)throw new Error("Please sign in before editing.");
 const {error}=await s.from("products").update({featured:form.get("featured")==="on"}).eq("id",id);if(error)throw error;
 revalidatePath("/");revalidatePath("/admin/products");revalidatePath(`/admin/products/${id}`);
}
