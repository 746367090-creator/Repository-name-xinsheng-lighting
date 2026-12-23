export const dynamic = "force-static";
export const revalidate = 120;
import { notFound } from "next/navigation";
import Link from "next/link";
import FAQAccordion from "@/components/FAQAccordion";
import RichContent from "@/components/RichContent";
import { getContentEntries, getContentEntry } from "@/lib/queries";
export async function generateStaticParams() {
  const entries = await getContentEntries();
  return entries.map((entry) => ({ slug: entry.slug }));
}
import { siteOrigin } from "@/lib/indexing";
import { clustersFor } from "@/lib/content-clusters";

function pathFor(entry: { type: string; slug: string }) {
  return `/${entry.type === "solution" ? "solutions" : "resources"}/${entry.slug}`;
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const entry = await getContentEntry(params.slug);
  const canonical = entry ? pathFor(entry) : undefined;
  return {
    title: entry?.seo?.title || entry?.title,
    description: entry?.seo?.description || entry?.excerpt,
    keywords: entry?.seo?.keywords?.split(",").map((item: string) => item.trim()).filter(Boolean),
    alternates: canonical ? { canonical } : undefined,
    openGraph: entry ? { title: entry.seo?.title || entry.title, description: entry.seo?.description || entry.excerpt, url: canonical } : undefined,
  };
}

export default async function Detail({ params }: { params: { slug: string } }) {
  const entry = await getContentEntry(params.slug);
  if (!entry) notFound();
  const base = siteOrigin();
  const path = pathFor(entry);
  const url = `${base}${path}`;
  const clusters = clustersFor(path);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: entry.seo?.title || entry.title,
      description: entry.seo?.description || entry.excerpt,
      datePublished: entry.published_at,
      author: { "@type": "Organization", name: "Shenzhen Xinshern Technology Co., Ltd." },
      publisher: { "@type": "Organization", name: "Shenzhen Xinshern Technology Co., Ltd." },
      mainEntityOfPage: url,
      url,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base },
        { "@type": "ListItem", position: 2, name: entry.type === "solution" ? "Solutions" : "Resources", item: `${base}${entry.type === "solution" ? "/solutions" : "/resources"}` },
        { "@type": "ListItem", position: 3, name: entry.title, item: url },
      ],
    },
  ];
  if (entry.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: entry.faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
    });
  }
  return (
    <article className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }} />
      <div className="container content-prose">
        <div className="breadcrumb-row">
          <Link href="/" className="text-link">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href={entry.type === "solution" ? "/solutions" : "/resources"} className="text-link">{entry.type === "solution" ? "Solutions" : "Resources"}</Link>
          <span aria-hidden="true"> / </span>
          <span>{entry.title}</span>
        </div>
        {entry.cover_url && <img className="article-cover" src={entry.cover_url} alt={entry.title} />}
        <div className="kicker">{entry.category || entry.type}</div>
        <h1>{entry.title}</h1>
        <p className="lead">{entry.excerpt}</p>
        <RichContent html={entry.content} />
        {clusters.map((cluster) => (
          <aside className="topic-cluster" key={cluster.id}>
            <div className="kicker">Explore this topic</div>
            <h2>{cluster.hub.label}</h2>
            <ul className="topic-cluster-links">
              {cluster.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label} →</Link></li>)}
            </ul>
          </aside>
        ))}
        {entry.faqs?.length ? <><h2>FAQ</h2><FAQAccordion items={entry.faqs} /></> : null}
        <Link className="btn-primary" href="/contact">Request a Quote</Link>
      </div>
    </article>
  );
}
