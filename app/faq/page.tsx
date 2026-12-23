export const dynamic = "force-static";
export const revalidate = 120;
import FAQAccordion from "@/components/FAQAccordion";
import SectionHead from "@/components/SectionHead";
import { getContentEntries, getPage } from "@/lib/queries";
import { pageFAQs } from "@/lib/faq";
import { siteOrigin } from "@/lib/indexing";
import { seoBrandedTitle, seoDescription } from "@/lib/seo-meta";

const defaults=[
  {title:"General Questions",items:[
    {question:"What lighting products do you manufacture?",answer:"Our main categories include festival, gift, ambient, home, outdoor and commercial lighting."},
    {question:"Do you provide OEM and ODM services?",answer:"Yes. We support product development, functions, branding, manuals and packaging."}
  ]},
  {title:"Order & Quality",items:[
    {question:"What is your typical MOQ?",answer:"MOQ varies by product and customization. Contact us with the model and expected quantity."},
    {question:"How do you control quality?",answer:"We use incoming, in-process, functional and final packing inspections."}
  ]}
];

export async function generateMetadata(){
  const page=await getPage("faq");
  const content=(page?.content||{}) as Record<string,unknown>;
  const title=seoBrandedTitle(String(content.page_seo_title||"LED Lighting FAQ"));
  const description=seoDescription(String(content.page_seo_description||"Answers about XINSHERN decorative LED lighting, OEM/ODM customization, MOQ, samples, quality control, lead time and delivery."));
  const keywords=String(content.page_seo_keywords||"").split(",").map(x=>x.trim()).filter(Boolean);
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates:{canonical:"/faq"},
    openGraph:{title,description,url:"/faq",type:"website",images:["/og-image.jpg"]},
  };
}

export default async function FAQ(){
  const[page,custom]=await Promise.all([getPage("faq"),getContentEntries("faq")]);
  const legacy=pageFAQs(page?.content,page?.body);
  const groups=custom.length?custom.map(x=>({title:x.title,items:x.faqs?.length?x.faqs:[{question:x.title,answer:x.content}]})):legacy.length?[{title:"Purchasing FAQ",items:legacy}]:defaults;
  const allQa=groups.flatMap(g=>(g.items||[])).filter(x=>x?.question&&x?.answer);
  const url=`${siteOrigin()}/faq`;
  const schema={
    "@context":"https://schema.org",
    "@type":"FAQPage",
    "@id":`${url}#faq`,
    url,
    name:String((page?.content as Record<string,unknown>)?.page_seo_title||"Frequently Asked Questions"),
    mainEntity:allQa.map(x=>({
      "@type":"Question",
      name:x.question,
      acceptedAnswer:{"@type":"Answer",text:x.answer.replace(/<[^>]*>/g," ")},
    })),
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <section className="section"><div className="container"><SectionHead as="h1" kicker={page?.eyebrow||"Help Center"} title={page?.heading||"Frequently Asked Questions"} description={String(page?.content?.faq_intro||"Answers to common questions about products, customization, samples, quality and delivery.")}/>{groups.map(g=><section key={g.title} style={{marginTop:55}}><h2>{g.title}</h2><FAQAccordion items={g.items||[]}/></section>)}</div></section>
  </>;
}
