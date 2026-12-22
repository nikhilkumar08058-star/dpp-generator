// Teacher email test (Manish order 21 Dec 2026):
// studypointakbarnagar2023@gmail.com har allow-list me hona chahiye,
// taaki is email se login karne par teacher role mile aur data sync ho.
const fs = require("fs");
const path = require("path");

const EMAIL = "studypointakbarnagar2023@gmail.com";
const root = path.join(__dirname, "..");
let fail = 0;
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) fail++;
};

const lists = {
  "supabase/schema.sql": 2,
  "supabase/schema_patch_auth.sql": 2,
  "supabase/fix_questions_grant.sql": 1,
  "supabase/permission_system.sql": 3,
};
for (const [file, min] of Object.entries(lists)) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  const count = text.split(EMAIL).length - 1;
  check(`${file} me teacher email ${count} jagah (kam se kam ${min})`, count >= min);
  // Koi allow-list aisi na bache jisme naya email na ho:
  const stale = text.match(/\('manishsir1221@gmail\.com', 'nikhilkumar08058@gmail\.com'\)/g);
  check(`${file} me purani bina-email wali list nahi bachi`, !stale);
}

const sync = fs.readFileSync(path.join(root, "supabase/teacher_sync.sql"), "utf8");
check("teacher_sync.sql me sirf ek tay teacher email teacher banta hai",
  sync.includes(`lower(new.email) = '${EMAIL}'`)
  && !sync.includes("lower(new.email) in ("));
check("teacher_sync.sql record policy sirf tay email ke liye hai",
  sync.includes("auth.jwt() ->> 'email'")
  && sync.split(EMAIL).length - 1 >= 3);
check("teacher_sync.sql purane account ko bhi teacher karta hai",
  sync.includes(`lower(u.email) = '${EMAIL}'`) && sync.includes("role = 'teacher'"));

if (fail) { console.error(`${fail} test fail`); process.exit(1); }
console.log("Teacher email test pass");
