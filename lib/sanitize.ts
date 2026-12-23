import sanitizeHtml from "sanitize-html";

// Shared rich-text sanitizer for server-rendered SectionHead content and
// pre-sanitized descriptions passed to client components (keeps sanitize-html
// out of the browser bundle).
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html || "", {
    allowedTags: [
      "p", "br", "div", "span", "font",
      "strong", "b", "em", "i", "u",
      "h2", "h3", "h4", "ul", "ol", "li",
      "blockquote", "a"
    ],
    allowedAttributes: {
      "*": ["style"],
      "font": ["color", "size", "style"],
      "a": ["href", "title"]
    },
    allowedStyles: {
      "*": {
        "color": [/^#[0-9a-fA-F]{3,8}$/, /^rgb\([0-9, ]+\)$/],
        "font-size": [/^(?:1[2-9]|2[0-9]|3[0-9]|40)px$/],
        "text-align": [/^(left|center|right)$/],
        "font-weight": [/^(normal|bold|[1-9]00)$/],
        "font-style": [/^(normal|italic)$/],
        "text-decoration": [/^(underline|none)$/]
      }
    }
  });
}
