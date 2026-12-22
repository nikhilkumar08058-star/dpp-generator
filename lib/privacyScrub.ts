// Talk Me privacy pakki (Batch C, point 19): jawab aur saar (summary)
// me kisi vyakti ka poora naam ya email kabhi na rahe — AI galti se
// likh de, ya user khud likh de, tab bhi team/user tak jaane se pehle
// yahan se saaf hoga. Sirf "team" shabd rahega.
//
// Dhyaan: ye sirf Talk Me jawab/saar aur feedback khabar par lagta hai,
// teacher ke apne record (login email screen par) par nahi.

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Phone number bhi kabhi na rahe (Batch B point 12): +91 wala ya
// seedha 10 ank wala Bharatiya number.
const PHONE_RE = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
// Poora naam pehle, phir chhota naam — aadha naam bhi na bache.
const NAME_PATTERNS: RegExp[] = [
  /\bManish\s+Kumar\s+Mandal\b/gi,
  /\bManish\s+Kumar\b/gi,
  /\bKumar\s+Mandal\b/gi,
  /\bManish(\s+sir)?\b/gi,
  /\bRen(\s+sir)?\b/gi,
  // Devanagari roop bhi.
  /मनीष\s+कुमार\s+मंडल/g,
  /मनीष\s+कुमार/g,
  /मनीष/g,
];

export function scrubPrivateText(text: string): string {
  let out = String(text ?? "").replace(EMAIL_RE, "team")
    .replace(PHONE_RE, "team");
  for (const re of NAME_PATTERNS) out = out.replace(re, "team");
  // "team team" jaisi dohraai ek karo, khaali jagah saaf rakho.
  return out.replace(/\bteam(\s+team\b)+/gi, "team").replace(/[ \t]{2,}/g, " ");
}

/** Jaanch ke liye: is text me poora naam/email bacha hai kya? */
export function hasPrivateText(text: string): boolean {
  const t = String(text ?? "");
  if (EMAIL_RE.test(t)) { EMAIL_RE.lastIndex = 0; return true; }
  EMAIL_RE.lastIndex = 0;
  if (PHONE_RE.test(t)) { PHONE_RE.lastIndex = 0; return true; }
  PHONE_RE.lastIndex = 0;
  return NAME_PATTERNS.some((re) => { re.lastIndex = 0; return re.test(t); });
}
