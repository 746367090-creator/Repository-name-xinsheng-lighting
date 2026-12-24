export const dynamic = "force-static";
export const revalidate = 120;
import { notFound } from "next/navigation";
import Link from "next/link";
import RichContent from "@/components/RichContent";
import { getNews, getNewsPost } from "@/lib/queries";
import { siteOrigin } from "@/lib/indexing";
import { seoDescription, seoTitle } from "@/lib/seo-meta";

export async function generateStaticParams() {
  const posts = await getNews();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await getNewsPost(params.slug);
  const title = seoTitle(post?.seo?.title || post?.title || "News", 40);
  const description = seoDescription(post?.seo?.description || post?.excerpt || "");
  const canonical = post ? `/news/${post.slug}` : undefined;
  return {
    title,
    description,
    keywords: post?.seo?.keywords?.split(",").map((item: string) => item.trim()).filter(Boolean),
    alternates: canonical ? { canonical } : undefined,
    openGraph: post
      ? { title, description, url: canonical, images: [post.cover_url || "/og-image.jpg"], type: "article" as const }
      : undefined,
  };
}

export default async function NewsPost({ params }: { params: { slug: string } }) {
  const post = await getNewsPost(params.slug);
  if (!post) notFound();
  const base = siteOrigin();
  const url = `${base}/news/${post.slug}`;
  const all = await getNews();
  const sameCategory = all.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0, 3);
  const other = all.filter((item) => item.slug !== post.slug && item.category !== post.category).slice(0, 4 - sameCategory.length);
  const related = [...sameCategory, ...other];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: post.seo?.title || post.title,
      description: post.seo?.description || post.excerpt,
      image: post.cover_url || `${base}/og-image.jpg`,
      datePublished: post.published_at,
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
        { "@type": "ListItem", position: 2, name: "News", item: `${base}/news` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
  return (
    <article className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }} />
      <div className="container content-prose">
        <div className="breadcrumb-row">
          <Link href="/" className="text-link">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/news" className="text-link">News</Link>
          <span aria-hidden="true"> / </span>
          <span>{post.title}</span>
        </div>
        {post.cover_url && <img className="article-cover news-article-cover" src={post.cover_url} alt={post.title} />}
        <div className="kicker">{post.category} · {new Date(post.published_at).toLocaleDateString()}</div>
        <h1 className="display-title news-detail-title">{post.title}</h1>
        <p className="lead news-detail-excerpt">{post.excerpt}</p>
        <RichContent html={post.content} />
        {post.ai_summary ? (
          <aside className="topic-cluster">
            <div className="kicker">At a glance</div>
            <p>{post.ai_summary}</p>
          </aside>
        ) : null}
        {related.length ? (
          <aside className="topic-cluster">
            <div className="kicker">More from XINSHERN</div>
            <h2>Related news and updates</h2>
            <ul className="topic-cluster-links">
              {related.map((item) => <li key={item.slug}><Link href={`/news/${item.slug}`}>{item.title} →</Link></li>)}
            </ul>
          </aside>
        ) : null}
        <p><Link className="btn-primary" href={`/contact?application=${encodeURIComponent(post.category)}`}>Request a Quote</Link></p>
      </div>
    </article>
  );
}
