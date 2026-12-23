export const dynamic = "force-static";
export const revalidate = 120;
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentEntries, getContentEntry } from "@/lib/queries";
export async function generateStaticParams() {
  const entries = await getContentEntries("case");
  return entries.map((entry) => ({ slug: entry.slug }));
}
import RichContent from "@/components/RichContent";
import FAQAccordion from "@/components/FAQAccordion";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const entry = await getContentEntry(params.slug);
  if (!entry || entry.type !== "case") return { title: "Case not found" };
  return { title: entry.seo?.title || entry.title, description: entry.seo?.description || entry.excerpt, alternates: { canonical: `/applications/cases/${entry.slug}` } };
}

export default async function CaseDetail({ params }: { params: { slug: string } }) {
  const entry = await getContentEntry(params.slug);
  if (!entry || entry.type !== "case") notFound();
  const isTherapyCase = /red-light|therapy/i.test(`${entry.slug} ${entry.title}`);
  return (
    <article className="section">
      <div className="container content-prose">
        <Link href="/applications?category=case" className="text-link">← All Cases</Link>
        {entry.cover_url && <img className="article-cover" src={entry.cover_url} alt={entry.title} />}
        <div className="kicker">{entry.category || "Project Case"}</div>
        <h1>{entry.title}</h1>
        <p className="lead">{entry.excerpt}</p>
        <RichContent html={entry.content} />
        {entry.faqs?.length ? <FAQAccordion items={entry.faqs} /> : null}
        {isTherapyCase && <p><Link href="/red-light-therapy-oem" className="text-link">See the full red light therapy OEM program →</Link></p>}
        <Link href={`/contact?application=${encodeURIComponent(entry.title)}`} className="btn-primary">Discuss a Similar Project</Link>
      </div>
    </article>
  );
}
