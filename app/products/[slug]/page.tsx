export const dynamic = "force-static";
export const revalidate = 120;
import Link from "next/link";
import { notFound } from "next/navigation";
import MediaGallery from "@/components/MediaGallery";
import ProductCard from "@/components/ProductCard";
import FAQAccordion from "@/components/FAQAccordion";
import { getProduct, getProducts } from "@/lib/queries";
import { productGuide } from "@/lib/content-clusters";
import { seoBrandedTitle, seoDescription } from "@/lib/seo-meta";

const GUIDE_BY_PRODUCT:Record<string,{href:string;label:string}>={
  "10000-lux-sad-light-therapy-lamp-uv-free-full-spectrum-daylight-lamp-for-mood-sleep":{href:"/resources/sad-light-therapy-lamp-buying-guide",label:"SAD lamp buying guide →"},
  "red-light-therapy-panel-660nm-850nm-led-red-light-panel-for-skin-body-care":{href:"/resources/sad-lamp-vs-red-light-therapy-panel",label:"SAD lamp vs therapy panel →"},
  "cled-065":{href:"/resources/snowflake-neon-winter-projector-lights",label:"Winter projector guide →"},
  "christmas-outdoor-laser-projector-holiday-garden-light":{href:"/resources/christmas-projector-lights-buying-guide",label:"Christmas projector guide →"},
  "xsh-hs2608":{href:"/resources/christmas-projector-lights-buying-guide",label:"Christmas projector guide →"},
};

export async function generateStaticParams() {
  const products = await getProducts();
  return products.filter((product) => product.slug !== "abc").map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({params}:{params:{slug:string}}){const p=await getProduct(params.slug);if(!p)return{title:"Product"};const t=seoBrandedTitle(p.seo?.title||`${p.model?`${p.model} `:""}${p.name||"Product"}`);const d=seoDescription(p.seo?.description||p.short_description||"");const image=p.media?.[0]?.url||"/og-image.jpg";return{title:{absolute:t},description:d,keywords:p.seo?.keywords?.split(",").map((x:string)=>x.trim()).filter(Boolean),alternates:{canonical:p.seo?.canonical||`/products/${p.slug}`},openGraph:{title:t,description:d,url:`/products/${p.slug}`,images:[image]}}}

export default async function ProductPage({params}:{params:{slug:string}}){
  const product=await getProduct(params.slug);if(!product)notFound();
  const guide=GUIDE_BY_PRODUCT[product.slug]||productGuide(product.slug,product.category,product.name);
  const related=(await getProducts({category:product.category})).filter(item=>item.id!==product.id).slice(0,3);
  const base=process.env.NEXT_PUBLIC_SITE_URL||"https://www.szxinshengtech.com";
  const productUrl=`${base}/products/${product.slug}`;
  const images=product.media?.filter(item=>item.type==="image").map(item=>item.url);
  const schema={"@context":"https://schema.org","@type":"Product","@id":`${productUrl}#product`,url:productUrl,name:product.name,model:product.model,sku:product.model||product.slug,description:product.seo?.description||product.short_description,image:images,brand:{"@type":"Brand",name:"XINSHERN"},manufacturer:{"@type":"Organization",name:"Shenzhen Xinshern Technology Co., Ltd."},category:product.category};
  const faqSchema=product.faqs?.length?{"@context":"https://schema.org","@type":"FAQPage","@id":`${productUrl}#faq`,mainEntity:product.faqs.filter((f:any)=>f?.question&&f?.answer).map((f:any)=>({"@type":"Question",name:f.question,acceptedAnswer:{"@type":"Answer",text:String(f.answer).replace(/<[^>]*>/g," ")}}))}:null;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    {faqSchema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>}
    <section className="section product-top-section"><div className="container product-detail"><MediaGallery items={product.media||[]} name={product.name}/><div className="product-summary"><div className="kicker">{product.category}{product.subcategory?` · ${product.subcategory}`:""}</div>{product.model&&<div className="product-model-large">Model: {product.model}</div>}<h1>{product.name}</h1><p className="product-description">{product.short_description}</p><div className="feature-panel"><h2>Features</h2>{product.features?.length?<ul className="feature-list">{product.features.map(item=><li key={item}>{item}</li>)}</ul>:<p>Contact us for product features and customization options.</p>}</div><div className="hero-actions product-actions"><Link href={`/contact?product=${encodeURIComponent([product.model, product.name].filter(Boolean).join(" — "))}`} className="btn-primary">Request a Quote</Link>{product.youtube_url&&<a className="btn-secondary video-button" href={product.youtube_url} target="_blank" rel="noreferrer">Video</a>}{product.datasheet_url&&<a className="btn-secondary" href={product.datasheet_url} target="_blank" rel="noreferrer">Datasheet</a>}</div><div className="product-quick-links"><Link href={`/contact?type=Sample%20Request&product=${encodeURIComponent([product.model, product.name].filter(Boolean).join(" — "))}`}>Request a Sample →</Link><Link href="/oem-odm">OEM / ODM Options →</Link>{guide&&<Link href={guide.href}>{guide.label}</Link>}{/(red-light|therapy)/i.test(`${product.slug} ${product.category} ${product.name}`)&&<Link href="/red-light-therapy-oem">Red light therapy OEM →</Link>}</div>{product.moq&&<p className="product-moq"><strong>MOQ:</strong> {product.moq}</p>}</div></div></section>
    <section className="section section-divider"><div className="container product-section-heading"><div><div className="kicker">Product Overview</div><h2>Built for your application</h2></div><p>{product.description||product.ai_summary||product.short_description}</p></div></section>
    {(product.applications?.length||product.customization?.length)&&<section className="section section-divider"><div className="container product-two-col"><article className="feature-panel"><h2>Applications</h2><ul className="feature-list">{product.applications?.map(item=><li key={item}>{item}</li>)}</ul></article><article className="feature-panel"><h2>Customization Options</h2><ul className="feature-list">{product.customization?.map(item=><li key={item}>{item}</li>)}</ul></article></div></section>}
    <section className="section product-spec-section section-divider"><div className="container"><div className="product-section-heading"><div><div className="kicker">Technical Data</div><h2>Key Specifications</h2></div><p>Confirm final specifications and compliance requirements with our team before ordering.</p></div>{product.specifications?.length?<div className="spec-table">{product.specifications.map((spec,index)=><div className="spec-table-row" key={`${spec.label}-${index}`}><strong>{spec.label}</strong><span>{spec.value}</span></div>)}</div>:<div className="empty-detail">Specifications are available on request.</div>}</div></section>
    <section className="section product-lower-section"><div className="container product-info-columns"><article className="product-info-table"><h3>Packing Info.</h3>{product.packing_size?.length?product.packing_size.map((item,index)=><div className="product-info-row" key={index}><strong>{item.label}</strong><span>{item.value}</span></div>):<p className="detail-placeholder">Available on request.</p>}</article><article className="product-info-table"><h3>Package Included</h3>{product.parts_list?.length?<ul className="package-list">{product.parts_list.map(item=><li key={item}>{item}</li>)}</ul>:<p className="detail-placeholder">Available on request.</p>}</article><article className="product-info-table qa-info-table"><h3>Q&amp;A</h3>{product.faqs?.length?<FAQAccordion items={product.faqs}/>:<p className="detail-placeholder">Send us your questions.</p>}</article></div></section>
    {related.length>0&&<section className="section section-divider"><div className="container"><div className="product-section-heading"><div><div className="kicker">Explore More</div><h2>Related Products</h2></div></div><div className="product-grid">{related.map(item=><ProductCard product={item} key={item.id}/>)}</div></div></section>}
    <section className="section contact-band"><div className="container section-head"><div className="kicker">OEM / ODM Support</div><h2>Need a customized <span className="accent">lighting solution?</span></h2><p>Tell us your specifications, target market and expected quantity.</p><div className="hero-actions"><Link href={`/contact?product=${encodeURIComponent([product.model, product.name].filter(Boolean).join(" — "))}`} className="btn-primary">Request a Quote</Link></div></div></section>
  </>;
}
