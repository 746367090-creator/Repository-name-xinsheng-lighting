// Server-side anti-spam rules for the public inquiry form.
// Shared by /api/inquiries (reject on submit) and admin cleanup (mark existing spam).

export type InquiryCandidate = {
  full_name?: string;
  company_name?: string;
  email?: string;
  phone?: string;
  inquiry_type?: string;
  annual_volume?: string;
  country?: string;
  product?: string;
  quantity?: string;
  application?: string;
  message?: string;
  website?: string; // honeypot: never filled by a real visitor
  form_started_at?: string; // hidden timestamp set when the form was rendered
};

const BLOCKED_DOMAINS = new Set([
  "mailchuwee.com",
  "mailchwee.com",
  "withtourists.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "dispostable.com",
  "sharklasers.com",
  "getnada.com",
  "fakemailgenerator.com",
  "fakeinbox.com",
  "example.com",
  "test.com",
  "localhost",
]);

const PROMO_PATTERNS = [
  /withtourists\.com/i,
  /reply\s+["']?yes["']?\s+to/i,
  /no commission/i,
  /travel catalogue/i,
  /add your business/i,
];

const TEST_PATTERNS = [/^website\s*test$/i, /^test$/i, /^asdf/i, /^qwerty/i];

const COMMON_WORDS =
  /(ing|tion|ment|able|light|solar|lamp|order|sample|price|custom|design| thanks|hello|dear|from|with|that|this|your|our|the|and|for|you|are|we|led|oem|odm|project|product|quote|need|want)/i;

/** Detect random keyboard-mash tokens such as "xjrRlwvXgJdXeEPtbt" or "VwOWHUAAJeEtIJdf". */
export function isGibberish(value: string): boolean {
  const tokens = value.match(/[A-Za-z][A-Za-z0-9]{7,}/g) ?? [];
  for (const token of tokens) {
    const letters = token.replace(/[0-9]/g, "");
    if (letters.length < 9) continue;
    const lower = letters.toLowerCase();
    const vowels = (lower.match(/[aeiou]/g) ?? []).length;
    const vowelRatio = vowels / letters.length;
    let caseFlips = 0;
    for (let i = 1; i < letters.length; i++) {
      if ((letters[i] >= "A" && letters[i] <= "Z") !== (letters[i - 1] >= "A" && letters[i - 1] <= "Z")) {
        caseFlips++;
      }
    }
    if (COMMON_WORDS.test(lower)) continue;
    if (vowelRatio < 0.22 || caseFlips >= 5) return true;
  }
  return false;
}

function isBlockedEmail(email: string): boolean {
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return true;
  const [local, domain] = parts;
  if (!local || !domain) return true;
  if (BLOCKED_DOMAINS.has(domain) || domain.endsWith(".mailchuwee.com")) return true;
  // Faker-style disposable addresses: ys.y.slt6well.i.s.l.e.a.h@gmail.com
  if (local.split(".").length >= 5) return true;
  if (isGibberish(local)) return true;
  return false;
}

/** Returns a spam reason, or null when the inquiry looks legitimate. */
export function evaluateInquiry(data: InquiryCandidate): string | null {
  if (data.website && String(data.website).trim()) return "honeypot";

  const startedAt = Date.parse(String(data.form_started_at || ""));
  if (Number.isFinite(startedAt) && Date.now() - startedAt < 2500) return "submitted-too-fast";

  const name = String(data.full_name || "").trim();
  const email = String(data.email || "").trim();
  const message = String(data.message || "").trim();
  const company = String(data.company_name || "").trim();
  const combined = [name, company, email, message].join("\n");

  if (!name || !email || !message) return "missing-required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "invalid-email";
  if (isBlockedEmail(email)) return "blocked-email";
  if (name.length < 2 || !/[\p{L}]/u.test(name)) return "invalid-name";
  if (TEST_PATTERNS.some((pattern) => pattern.test(name) || pattern.test(company))) return "test-submission";
  if (isGibberish(name) || isGibberish(company)) return "gibberish-identity";
  if (message.length < 15) return "message-too-short";
  if (isGibberish(message)) return "gibberish-message";
  if (PROMO_PATTERNS.some((pattern) => pattern.test(combined))) return "promotional-spam";

  return null;
}

// Simple in-memory IP throttle. Serverless instances do not share this map,
// so it complements (rather than replaces) the content checks above.
const hits = new Map<string, number[]>();

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((timestamp) => now - timestamp < 10 * 60 * 1000);
  const lastMinute = recent.filter((timestamp) => now - timestamp < 60 * 1000);
  if (lastMinute.length >= 2 || recent.length >= 5) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) {
    for (const [key, timestamps] of hits) {
      if (timestamps.every((timestamp) => now - timestamp > 10 * 60 * 1000)) hits.delete(key);
    }
  }
  return false;
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
