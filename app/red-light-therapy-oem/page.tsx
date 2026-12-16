export const revalidate = 3600;
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQAccordion from "@/components/FAQAccordion";
import RichContent from "@/components/RichContent";
import { getContentEntry, getProduct } from "@/lib/queries";
import { siteOrigin } from "@/lib/indexing";

const SLUG = "red-light-therapy-oem";
const PRODUCT_SLUG = "red-light-therapy-panel-660nm-850nm-led-red-light-panel-for-skin-body-care";

export async function generateMetadata() {
  const entry = await getContentEntry(SLUG);
  if (!entry) return { title: "Red Light Therapy OEM" };
  const canonical = `/${SLUG}`;
  const image = entry.cover_url ? [entry.cover_url] : [];
  return {
    title: entry.seo?.title || entry.title,
    description: entry.seo?.description || entry.excerpt,
    keywords: entry.seo?.keywords?.split(",").map((item: string) => item.trim()).filter(Boolean),
    alternates: { canonical },
    openGraph: { title: entry.seo?.title || entry.title, description: entry.seo?.description || entry.excerpt, url: canonical, images: image },
    twitter: { card: "summary_large_image", title: entry.seo?.title || entry.title, description: entry.seo?.description || entry.excerpt, images: image },
  };
}

export default async function RedLightTherapyOemPage() {
  const [entry, product] = await Promise.all([getContentEntry(SLUG), getProduct(PRODUCT_SLUG)]);
  if (!entry) notFound();
  const base = siteOrigin();
  const url = `${base}/${SLUG}`;
  const provider = { "@type": "Organization", name: "Shenzhen Xinshern Technology Co., Ltd.", url: base };
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: entry.title,
      description: entry.excerpt,
      serviceType: "Red light therapy OEM manufacturing",
      provider,
      areaServed: "Worldwide",
      url,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base },
        { "@type": "ListItem", position: 2, name: "OEM / ODM", item: `${base}/oem-odm` },
        { "@type": "ListItem", position: 3, name: "Red Light Therapy OEM", item: url },
      ],
    },
  ];
  if (product) {
    const images = product.media?.filter((item) => item.type === "image").map((item) => item.url) || [];
    graph.push({
      "@type": "Product",
      "@id": `${base}/products/${product.slug}#product`,
      url: `${base}/products/${product.slug}`,
      name: product.name,
      model: product.model,
      sku: product.model || product.slug,
      description: product.short_description,
      image: images,
      brand: { "@type": "Brand", name: "XINSHERN" },
      manufacturer: provider,
      category: product.category,
      offers: { "@type": "Offer", url: `${base}/products/${product.slug}`, availability: "https://schema.org/InStock", priceCurrency: "USD", businessFunction: "http://purl.org/goodrelations/v1#Sell", seller: provider },
    });
  }
  if (entry.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: entry.faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
    });
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }} />
      <article className="section">
        <div className="container content-prose">
          <div className="breadcrumb-row">
            <Link href="/" className="text-link">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/oem-odm" className="text-link">OEM / ODM</Link>
            <span aria-hidden="true"> / </span>
            <span>Red Light Therapy OEM</span>
          </div>
          <div className="kicker">OEM / ODM program</div>
          <h1>{entry.title}</h1>
          <p className="lead">{entry.excerpt}</p>
          {entry.cover_url && <img className="article-cover" src={entry.cover_url} alt={entry.title} />}
          <RichContent html={entry.content} />
          {product && (
            <aside className="feature-panel">
              <div className="kicker">Featured platform</div>
              <h2>{product.name}</h2>
              <p>{product.short_description}</p>
              <Link href={`/products/${product.slug}`} className="text-link">View product details →</Link>
            </aside>
          )}
          {entry.faqs?.length ? <><h2>FAQ</h2><FAQAccordion items={entry.faqs} /></> : null}
          <div className="hero-actions">
            <Link href="/contact?application=Red%20Light%20Therapy%20OEM&amp;type=OEM%20%2F%20ODM%20Request" className="btn-primary">Request a Quote</Link>
            <Link href="/oem-odm" className="btn-secondary">Explore OEM / ODM</Link>
          </div>
        </div>
      </article>
    </>
  );
}
