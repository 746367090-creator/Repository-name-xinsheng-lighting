import { sanitizeRichText } from "@/lib/sanitize";

export default function SectionHead({
  kicker, title, accent, description, as = "h2"
}: {
  kicker?: string;
  title: string;
  accent?: string;
  description?: string;
  as?: "h1" | "h2";
}) {
  const safe = sanitizeRichText(description || "");
  const Heading = as;

  return (
    <div className="section-head">
      {kicker && <div className="kicker">{kicker}</div>}
      <Heading>{title} {accent && <span className="accent">{accent}</span>}</Heading>
      {description && (
        <div className="section-description-rich"
          dangerouslySetInnerHTML={{ __html: safe.replace(/\n/g, "<br/>") }}
        />
      )}
    </div>
  );
}
