// Variant transforms (Manish technique, 20 Dec 2026): jab wahi pattern
// dobara aaye (ek DPP me template reuse, ya purane session ke bank me wahi
// pattern pehle se ho), to sawal sirf number badal kar nahi aayega — chhote
// sachche badlav se alag hoga: puchha gaya hissa badlo (kathan-jaanch /
// galti-pakdo / ulta-jaanch), pehle andaza, unit badlo, variable/naam badlo,
// table-card roop, "kyon" wala hissa jodo. Har transform jawab aur hal ko
// bhi usi hisab se badalta hai, taaki answer key kabhi galat na ho.
// Transform sirf tab lagta hai jab pattern pehle aa chuka ho (generator
// prior count bhejta hai); pehli baar sawal apne asli roop me rehta hai.

export interface VariantDraft {
  topicId: string; textHi: string; textEn: string; answer: string;
  solutionHi: string; solutionEn?: string; direction?: string;
}

const NAME_SWAPS: [string, string, string, string][] = [
  // [hiA, enA, hiB, enB]
  ["रमेश", "Ramesh", "मोहन", "Mohan"], ["सुनीता", "Sunita", "गीता", "Geeta"],
  ["अमित", "Amit", "रोहित", "Rohit"], ["पूजा", "Pooja", "काजल", "Kajal"],
  ["विकास", "Vikas", "सुरेश", "Suresh"], ["नेहा", "Neha", "अंजली", "Anjali"],
];
const PLACE_SWAPS: [string, string][] = [
  ["अकबरनगर चौक", "मेले"], ["हाट-बाज़ार", "बस अड्डे"], ["स्कूल के मैदान", "आँगन"],
  ["खेत की मेड़", "दुकान"],
];

function swapNamesPlaces(d: VariantDraft): VariantDraft {
  let { textHi, textEn, solutionHi } = d;
  let solutionEn = d.solutionEn;
  for (const [hiA, enA, hiB, enB] of NAME_SWAPS) {
    if (textHi.includes(hiA)) {
      textHi = textHi.split(hiA).join(hiB);
      solutionHi = solutionHi.split(hiA).join(hiB);
      textEn = textEn.split(enA).join(enB);
      if (solutionEn) solutionEn = solutionEn.split(enA).join(enB);
    } else if (textHi.includes(hiB)) {
      textHi = textHi.split(hiB).join(hiA);
      solutionHi = solutionHi.split(hiB).join(hiA);
      textEn = textEn.split(enB).join(enA);
      if (solutionEn) solutionEn = solutionEn.split(enB).join(enA);
    }
  }
  for (const [a, b] of PLACE_SWAPS) {
    if (textHi.includes(a)) { textHi = textHi.split(a).join(b); solutionHi = solutionHi.split(a).join(b); }
    else if (textHi.includes(b)) { textHi = textHi.split(b).join(a); solutionHi = solutionHi.split(b).join(a); }
  }
  return { ...d, textHi, textEn, solutionHi, solutionEn };
}

/** Variable badlo: standalone x -> t, y -> s (sab jagah ek saath, jawab samet). */
function swapVariables(d: VariantDraft): VariantDraft {
  const sub = (s?: string) => s === undefined ? undefined : s
    .replace(/(?<![A-Za-z])x(?![A-Za-z])/g, "t")
    .replace(/(?<![A-Za-z])y(?![A-Za-z])/g, "s");
  if (!/(?<![A-Za-z])[xy](?![A-Za-z])/.test(d.textHi + d.textEn)) return d;
  return { ...d, textHi: sub(d.textHi)!, textEn: sub(d.textEn)!,
    answer: sub(d.answer)!, solutionHi: sub(d.solutionHi)!, solutionEn: sub(d.solutionEn) };
}

const UNIT_CONVERT: { re: RegExp; hi: string; en: string; factor: number; labelHi: string; labelEn: string }[] = [
  { re: /सेमी²|cm²/, hi: "सेमी²", en: "cm²", factor: 1 / 10000, labelHi: "मीटर²", labelEn: "m²" },
  { re: /सेमी³|cm³/, hi: "सेमी³", en: "cm³", factor: 1 / 1000, labelHi: "लीटर", labelEn: "litres" },
  { re: /सेमी|cm/, hi: "सेमी", en: "cm", factor: 1 / 100, labelHi: "मीटर", labelEn: "metres" },
  { re: /मीटर|metres?|meters?/, hi: "मीटर", en: "metres", factor: 100, labelHi: "सेमी", labelEn: "cm" },
  { re: /किग्रा|kg/, hi: "किग्रा", en: "kg", factor: 1000, labelHi: "ग्राम", labelEn: "grams" },
  { re: /घंटे|घंटा|hours?/, hi: "घंटे", en: "hours", factor: 60, labelHi: "मिनट", labelEn: "minutes" },
];
const fmtN = (x: number) => {
  const y = Math.round(x * 10000) / 10000;
  return Number.isInteger(y) ? String(y) : String(y);
};

type Transform = (d: VariantDraft) => VariantDraft | null;

const statementVerify: Transform = (d) => ({
  ...d, direction: "statement",
  textHi: `कथन की जाँच कीजिए: एक विद्यार्थी कहता है कि नीचे के सवाल का उत्तर "${d.answer}" है। कथन सही है या गलत — पूरा हल करके निर्णय कारण सहित लिखिए।\nसवाल: ${d.textHi}`,
  textEn: `Check the statement: a student claims the answer to the question below is "${d.answer}". Is the claim true or false? Solve fully and give your decision with a reason.\nQuestion: ${d.textEn}`,
  answer: `कथन सही है; उत्तर ${d.answer}`,
  solutionHi: `${d.solutionHi} इसलिए विद्यार्थी का कथन सही है।`,
  solutionEn: `${d.solutionEn ?? `The correct answer is ${d.answer}.`} So the student's claim is true.`,
});

const mistakeClaim: Transform = (d) => {
  const m = d.answer.trim().match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const v = Number(m[1]);
  const wrong = fmtN(v === 0 ? 2 : v + Math.max(1, Math.round(Math.abs(v) / 5)));
  const wrongAns = `${wrong}${m[2]}`;
  return {
    ...d, direction: "mistake",
    textHi: `गलती पकड़िए: एक विद्यार्थी ने नीचे के सवाल का उत्तर "${wrongAns}" लिख दिया है। उसकी गलती कहाँ हो सकती है — सही हल करके सही उत्तर निकालिए और बताइए कि जाँच कैसे करोगे।\nसवाल: ${d.textHi}`,
    textEn: `Spot the mistake: a student wrote the answer to the question below as "${wrongAns}". Solve it correctly, give the right answer, and say how you would check it.\nQuestion: ${d.textEn}`,
    answer: `गलती पकड़ी गई; सही उत्तर ${d.answer}`,
    solutionHi: `${d.solutionHi} विद्यार्थी का उत्तर ${wrongAns} गलत था; सही उत्तर ${d.answer} है।`,
    solutionEn: `${d.solutionEn ?? `The correct answer is ${d.answer}.`} The student's answer ${wrongAns} was wrong.`,
  };
};

const estimateFirst: Transform = (d) => ({
  ...d, direction: "estimate",
  textHi: `पहले बिना पूरा हिसाब किए उत्तर का अंदाज़ा लगाइए (किसके आसपास होगा), फिर exact हल कीजिए और बताइए कि अंदाज़ा exact उत्तर से कितना दूर रहा।\nसवाल: ${d.textHi}`,
  textEn: `First estimate the answer without full calculation (roughly how big), then solve exactly and say how far your estimate was from the exact answer.\nQuestion: ${d.textEn}`,
  solutionHi: `अंदाज़ा पहले आकार देखकर लगाइए, फिर exact हल: ${d.solutionHi}`,
  solutionEn: `Estimate the size first, then the exact solution: ${d.solutionEn ?? `the exact answer is ${d.answer}.`}`,
});

const unitChange: Transform = (d) => {
  const m = d.answer.trim().match(/^(-?\d+(?:\.\d+)?)\s*(.+)$/);
  if (!m) return null;
  const conv = UNIT_CONVERT.find((u) => u.re.test(m[2]));
  if (!conv) return null;
  const converted = fmtN(Number(m[1]) * conv.factor);
  return {
    ...d, direction: "two-concept",
    textHi: `${d.textHi}\nअतिरिक्त भाग: अपना उत्तर ${conv.labelHi} में भी बदलकर लिखिए।`,
    textEn: `${d.textEn}\nExtra part: also convert your answer into ${conv.labelEn}.`,
    answer: `${d.answer} = ${converted} ${conv.labelHi}`,
    solutionHi: `${d.solutionHi} इकाई बदलने पर ${m[1]} ${conv.hi} = ${converted} ${conv.labelHi}।`,
    solutionEn: `${d.solutionEn ?? `The answer is ${d.answer}.`} Converting units, ${m[1]} ${conv.en} = ${converted} ${conv.labelEn}.`,
  };
};

const reverseCheck: Transform = (d) => ({
  ...d, direction: "reverse",
  textHi: `${d.textHi}\nभाग (ख): उत्तर मिलने के बाद उल्टा चलकर जाँच कीजिए — उत्तर को सवाल की शर्त में वापस रखकर दिखाइए कि शर्त पूरी होती है।`,
  textEn: `${d.textEn}\nPart (b): after finding the answer, check it in reverse — put the answer back into the condition of the question and show that it holds.`,
  solutionHi: `${d.solutionHi} उल्टी जाँच: उत्तर ${d.answer} को मूल शर्त में रखने पर शर्त पूरी होती है, इसलिए उत्तर सही है।`,
  solutionEn: `${d.solutionEn ?? `The answer is ${d.answer}.`} Reverse check: putting ${d.answer} back into the original condition satisfies it, so the answer is correct.`,
});

const whyPart: Transform = (d) => {
  const base = swapVariables(swapNamesPlaces(d));
  return {
    ...base, direction: "why-proof",
    textHi: `${base.textHi}\nसाथ में "क्यों" भी लिखिए: आपने जो तरीका चुना, वह यहाँ क्यों काम करता है — एक-दो पंक्ति में कारण दीजिए, सिर्फ़ हिसाब नहीं।`,
    textEn: `${base.textEn}\nAlso write the "why": in one or two lines, explain why the method you chose works here, not just the calculation.`,
    solutionHi: `${base.solutionHi} तरीका इसलिए काम करता है क्योंकि सवाल की शर्त उसी नियम पर टिकी है जो हल में लगाया गया है।`,
    solutionEn: `${base.solutionEn ?? `The answer is ${base.answer}.`} The method works because the condition in the question rests on exactly the rule used in the solution.`,
  };
};

const tableCard: Transform = (d) => {
  const nums = [...new Set(d.textHi.match(/-?\d+(?:\.\d+)?/g) ?? [])].slice(0, 6);
  if (nums.length < 2) return null;
  const rowsHi = nums.map((n, i) => `दी गई संख्या ${i + 1} | ${n}`).join("\n");
  const rowsEn = nums.map((n, i) => `Given number ${i + 1} | ${n}`).join("\n");
  return {
    ...d, direction: "table-graph",
    textHi: `नीचे दिया गया प्रश्न-कार्ड पढ़िए। पहले तालिका से दी गई संख्याएँ पहचानिए, फिर सवाल हल कीजिए।\n${rowsHi}\nसवाल: ${d.textHi}`,
    textEn: `Read the question card below. First identify the given numbers from the table, then solve the question.\n${rowsEn}\nQuestion: ${d.textEn}`,
    solutionHi: `तालिका की संख्याएँ सवाल में ही दी गई हैं। ${d.solutionHi}`,
    solutionEn: `The numbers in the table are the ones given in the question. ${d.solutionEn ?? `The answer is ${d.answer}.`}`,
  };
};

const conditionAdd: Transform = (d) => {
  const base = swapNamesPlaces(d);
  return {
    ...base, direction: "two-concept",
    textHi: `${base.textHi}\nएक शर्त और जोड़िए: अपने उत्तर की जाँच के लिए एक ऐसा उदाहरण या स्थिति लिखिए जिसमें यही तरीका काम नहीं करेगा या उत्तर बदल जाएगा — सोचकर कारण सहित बताइए।`,
    textEn: `${base.textEn}\nAdd one more condition: write an example or situation where this same method would not work, or the answer would change, with your reasoning.`,
    solutionHi: `${base.solutionHi} शर्त बदलने पर तरीका तभी बदलेगा जब सवाल की मूल शर्त टूटे; इसलिए हर सवाल में शर्त पहचानना पहला कदम है।`,
    solutionEn: `${base.solutionEn ?? `The answer is ${base.answer}.`} The method changes only when the original condition breaks, so identifying the condition is the first step in every question.`,
  };
};

// Rotation order: har baar agli direction, taaki lagatar variant bhi alag lage.
const TRANSFORMS: Transform[] = [
  statementVerify, estimateFirst, mistakeClaim, reverseCheck,
  unitChange, tableCard, whyPart, conditionAdd,
];

/**
 * prior = ye pattern pehle kitni baar aa chuka hai (is DPP me + purane bank me).
 * prior 0 -> asli sawal. prior >= 1 -> rotation se variant-transform.
 * Transform null de (jaise unit na mile) to agla transform try hota hai.
 */
export function applyVariantTransform<T extends VariantDraft>(draft: T, prior: number, seedOffset = 0): T {
  if (prior <= 0) return draft;
  // seedOffset pattern ke hash se aata hai, taaki ek hi session me alag-alag
  // pattern ko alag-alag transform mile (sab par ek hi roop na chadh jaye),
  // aur wahi pattern agli baar aaye to agla transform mile.
  for (let k = 0; k < TRANSFORMS.length; k++) {
    const t = TRANSFORMS[(prior - 1 + seedOffset + k) % TRANSFORMS.length];
    const out = t(draft);
    if (out && out.textHi !== draft.textHi) return { ...draft, ...out };
  }
  return draft;
}
export const VARIANT_TRANSFORM_COUNT = TRANSFORMS.length;
