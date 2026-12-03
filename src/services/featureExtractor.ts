/**
 * Machine Learning: Feature Extraction
 * Direct TypeScript port of ml/scripts/features.py from the project report.
 * Guaranteed consistent feature extraction between training and inference.
 */

export const URGENCY_TERMS = [
  "urgent",
  "immediately",
  "asap",
  "right away",
  "today",
  "before end of day",
  "confidential",
  "deadline",
  "act now",
  "important update",
  "action required",
  "time-sensitive",
  "expedite"
];

export const PAYMENT_TERMS = [
  "wire",
  "transfer",
  "invoice",
  "bank details",
  "account number",
  "payment",
  "gift card",
  "routing",
  "direct deposit",
  "remittance",
  "paycheck",
  "banking details"
];

export const CRED_TERMS = [
  "password",
  "verify your account",
  "login",
  "credentials",
  "sign in",
  "otp",
  "security code",
  "mailbox storage",
  "portal link",
  "reset password",
  "account verification"
];

export const FREE_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "zoho.com",
  "yandex.com",
  "mail.com"
]);

export const URL_REGEX = /https?:\/\/[^\s<>"']+/gi;

export const NUM_COLS = [
  "n_chars",
  "n_words",
  "lex_div",
  "urgency_hits",
  "payment_hits",
  "cred_hits",
  "n_urls",
  "ip_urls",
  "long_urls",
  "hyphen_domains",
  "free_sender",
  "reply_mismatch",
  "display_mismatch",
  "exclaims"
] as const;

export interface ExtractedEvidence {
  urgency: string[];
  payment: string[];
  credentials: string[];
  ip_urls: string[];
  hyphen_domains: string[];
  urls: string[];
  sender_domain: string;
  reply_domain: string;
}

export function extractDomain(address: string): string {
  if (!address) return "";
  const match = address.match(/@([\w.-]+)/);
  return match ? match[1].toLowerCase() : "";
}

export function extractHostname(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname.toLowerCase();
  } catch {
    // fallback basic regex extraction
    const match = urlStr.match(/https?:\/\/([^/?#\s]+)/i);
    return match ? match[1].toLowerCase() : "";
  }
}

/**
 * Returns (features, evidence). Missing inputs give 0 and are never treated as 'safe'.
 */
export function extractFeatures(
  text: string = "",
  subject: string = "",
  sender: string = "",
  replyTo: string = ""
): {
  features: Record<string, number>;
  evidence: ExtractedEvidence;
} {
  const cleanText = text || "";
  const cleanSubject = subject || "";
  const cleanSender = sender || "";
  const cleanReplyTo = replyTo || "";

  const combinedBody = `${cleanSubject} ${cleanText}`.toLowerCase();
  const words = combinedBody.match(/[a-z']+/g) || [];
  const urls = cleanText.match(URL_REGEX) || [];
  const hosts = urls.map(u => extractHostname(u)).filter(Boolean);

  const senderDom = extractDomain(cleanSender);
  const replyDom = extractDomain(cleanReplyTo);

  const findHits = (terms: string[]) => terms.filter(k => combinedBody.includes(k.toLowerCase()));

  const ipUrls = hosts.filter(h => /^\d{1,3}(\.\d{1,3}){3}$/.test(h));
  const hyphenDomains = hosts.filter(h => (h.split("-").length - 1) >= 2);

  const evidence: ExtractedEvidence = {
    urgency: findHits(URGENCY_TERMS),
    payment: findHits(PAYMENT_TERMS),
    credentials: findHits(CRED_TERMS),
    ip_urls: ipUrls,
    hyphen_domains: hyphenDomains,
    urls,
    sender_domain: senderDom,
    reply_domain: replyDom
  };

  const wordCount = words.length;
  const uniqueWords = new Set(words).size;
  const lexicalDiversity = wordCount > 0 ? uniqueWords / wordCount : 0;

  const features: Record<string, number> = {
    n_chars: cleanText.length,
    n_words: wordCount,
    lex_div: lexicalDiversity,
    urgency_hits: evidence.urgency.length,
    payment_hits: evidence.payment.length,
    cred_hits: evidence.credentials.length,
    n_urls: urls.length,
    ip_urls: ipUrls.length,
    long_urls: urls.filter(u => u.length > 75).length,
    hyphen_domains: hyphenDomains.length,
    free_sender: FREE_DOMAINS.has(senderDom) ? 1 : 0,
    reply_mismatch: replyDom && senderDom && replyDom !== senderDom ? 1 : 0,
    display_mismatch: 0,
    exclaims: (cleanText.match(/!/g) || []).length
  };

  // Display-name spoofing check: e.g. "CEO <attacker@evil.com>" or "John Doe <paypal-security@domain.com> <evil@other.com>"
  const displayMatch = cleanSender.match(/\s*"?([^"<]*)"?\s*</);
  if (displayMatch && displayMatch[1]) {
    const displayName = displayMatch[1];
    if (displayName.includes("@")) {
      const displayDom = extractDomain(displayName);
      if (displayDom && senderDom && displayDom !== senderDom) {
        features.display_mismatch = 1;
      }
    }
  }

  return { features, evidence };
}

/**
 * Parses raw .eml file content safely without executing any scripts or attachments.
 */
export function parseEmlSafe(rawContent: string): {
  subject: string;
  sender: string;
  replyTo: string;
  text: string;
  date?: string;
  hasAttachments: boolean;
} {
  const lines = rawContent.split(/\r?\n/);
  let subject = "";
  let sender = "";
  let replyTo = "";
  let date = "";
  let headerBoundary = -1;
  let hasAttachments = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") {
      headerBoundary = i;
      break;
    }
    const lower = line.toLowerCase();
    if (lower.startsWith("subject:")) {
      subject = line.substring(8).trim();
    } else if (lower.startsWith("from:")) {
      sender = line.substring(5).trim();
    } else if (lower.startsWith("reply-to:")) {
      replyTo = line.substring(9).trim();
    } else if (lower.startsWith("date:")) {
      date = line.substring(5).trim();
    } else if (lower.includes("content-disposition: attachment") || lower.includes("filename=")) {
      hasAttachments = true;
    }
  }

  const rawBody = headerBoundary !== -1 ? lines.slice(headerBoundary + 1).join("\n") : rawContent;
  // Strip HTML tags safely if HTML email
  const cleanBody = rawBody
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

  return {
    subject,
    sender,
    replyTo,
    text: cleanBody,
    date,
    hasAttachments
  };
}
