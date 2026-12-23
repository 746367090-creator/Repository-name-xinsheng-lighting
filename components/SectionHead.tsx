import { sanitizeRichText } from "@/lib/sanitize";

export default function SectionHead({
  kicker, title, accent, description
}: {
  kicker?: string;
  title: string;
  accent?: string;
  description?: string;
}) {
  const safe = sanitizeRichText(description || "");

  return (
    <div className="section-head">
      {kicker && <div className="kicker">{kicker}</div>}
      <h2>{title} {accent && <span className="accent">{accent}</span>}</h2>
      {description && (
        <div className="section-description-rich"
          dangerouslySetInnerHTML={{ __html: safe.replace(/\n/g, "<br/>") }}
        />
      )}
    </div>
  );
}
