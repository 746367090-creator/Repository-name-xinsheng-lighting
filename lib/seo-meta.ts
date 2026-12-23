// Central SEO metadata normalizers. Google typically truncates titles around
// 60 characters and descriptions around 155; these helpers keep CMS-authored
// copy within safe bounds without cutting words in half.

const MAX_TITLE = 60;
const MAX_DESC = 155;
const TRAILING_JUNK = /(?:\s+(?:with|for|and|of|the|to|in|by|from|on|or|a|an|&)|[\s,;:\-–|]+)+$/i;

function trimTail(s: string): string {
  let prev = "";
  while (prev !== s) {
    prev = s;
    s = s.replace(TRAILING_JUNK, "").trim();
  }
  return s;
}

export function seoTitle(raw: string, max = MAX_TITLE): string {
  let s = String(raw || "").replace(/\s+/g, " ").trim();
  // Avoid stacking the brand suffix twice when the CMS already includes it.
  s = s.replace(/\s*\|\s*(?:Xinshern Lighting|XINSHERN)\s*$/i, "").trim();
  if (s.length <= max) return trimTail(s);
  const cut = s.slice(0, max);
  const seps = [cut.lastIndexOf(" | "), cut.lastIndexOf(" – "), cut.lastIndexOf(" - "), cut.lastIndexOf(": ")];
  const sep = Math.max(...seps);
  if (sep >= Math.min(24, max * 0.45)) return trimTail(s.slice(0, sep));
  const space = cut.lastIndexOf(" ");
  return trimTail(space > 24 ? cut.slice(0, space) : cut);
}

export function seoDescription(raw: string, max = MAX_DESC): string {
  let s = String(raw || "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const limit = max - 3;
  const cut = s.slice(0, limit);
  const space = cut.lastIndexOf(" ");
  const body = (space > 80 ? cut.slice(0, space) : cut).replace(/[\s,;:\-–]+$/, "").trim();
  return `${body}...`;
}

// For absolute titles: guarantee a single brand suffix and a hard length cap.
export function seoBrandedTitle(raw: string, max = MAX_TITLE, brand = "Xinshern Lighting"): string {
  const core = String(raw || "").replace(/\s*\|\s*(?:Xinshern Lighting|XINSHERN)\s*$/i, "").trim();
  const head = seoTitle(core, Math.max(20, max - brand.length - 3));
  const full = `${head} | ${brand}`;
  return full.length <= max ? full : seoTitle(full, max);
}
