import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="kicker">404 · Page not found</div>
          <h1>We couldn&apos;t find that page</h1>
          <div className="section-description-rich">
            <p>The link may have changed or the page may no longer be available. Try one of the options below.</p>
          </div>
        </div>
        <div className="home-section-actions">
          <Link href="/" className="btn-primary">Back to Home</Link>
          <Link href="/products" className="text-link">Browse all products →</Link>
          <Link href="/search" className="text-link">Search our catalogue →</Link>
          <Link href="/contact" className="text-link">Contact our team →</Link>
        </div>
      </div>
    </section>
  );
}
