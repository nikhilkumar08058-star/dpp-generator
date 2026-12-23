// Manish niyam (23 Dec 2026): Teaching PDF/photo file save nahi
// hogi, sirf shabd aur figure bank me rahenge. Figure ke peeche
// bilkul safed, sirf figure aur naap.
const fs = require("fs");
const assert = require("assert");
const teaching = fs.readFileSync("components/TeachingSection.tsx", "utf8");
const figure = fs.readFileSync("lib/figure.ts", "utf8");
const feedback = fs.readFileSync("lib/feedback.ts", "utf8");
const sql = fs.readFileSync("supabase/feedback_images.sql", "utf8");

assert(!teaching.includes("uploadFeedbackImage"),
  "Teaching photo/PDF ab bhi file upload kar raha hai");
assert(teaching.includes("Photo file save nahi ki gayi"),
  "photo file-save-band khabar nahi hai");
assert(teaching.includes("PDF/photo file save nahi ki gayi"),
  "PDF file-save-band khabar nahi hai");
assert(!teaching.includes("Photo path: feedback-images"),
  "feedback me photo path ab bhi ja raha hai");
assert(!teaching.includes("Page photo path:"),
  "feedback me page photo path ab bhi ja raha hai");
assert(figure.includes('fill="#ffffff"') && figure.includes("background:#ffffff"),
  "figure ke peeche safed pakka nahi hai");
assert(feedback.includes("deleteFeedbackImages"),
  "purani file hatane ka rasta nahi hai");
assert(sql.includes("teacher deletes feedback image"),
  "teacher delete policy SQL me nahi hai");
console.log("pdf-file-save-band-test: PASS");
