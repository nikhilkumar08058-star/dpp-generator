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
  textHi: `पहले बिना पूरा हिसाब किए उत्तर का अंदाज़ा लगाइए (किसके आसपास होगा), फिर पक्का हल कीजिए और बताइए कि अंदाज़ा पक्के उत्तर से कितना दूर रहा।\nसवाल: ${d.textHi}`,
  textEn: `First estimate the answer without full calculation (roughly how big), then solve exactly and say how far your estimate was from the exact answer.\nQuestion: ${d.textEn}`,
  solutionHi: `अंदाज़ा पहले आकार देखकर लगाइए, फिर पक्का हल: ${d.solutionHi}`,
  solutionEn: `Estimate the size first, then the exact solution: ${d.solutionEn ?? `the exact answer is ${d.answer}.`}`,
});

const unitChange: Transform = (d) => {
  const m = d.answer.trim().match(/^(-?\d+(?:\.\d+)?)\s*(.*)$/);
  if (!m) return null;
  let conv = m[2] ? UNIT_CONVERT.find((u) => u.re.test(m[2])) : undefined;
  if (!conv && !m[2]) {
    // Jawab sirf sankhya hai par sawal me ikayi hai (jaise ghana ka
    // kshetraphal): aayam pehchan kar ikayi badlo — kshetraphal
    // varg-ikayi, aayatan ghan-ikayi, baaki lambai.
    const q = d.textHi;
    const isCm = /सेमी|cm/.test(q), isM = /मीटर|metre|meter/.test(q);
    if (!isCm && !isM) return null;
    if (/क्षेत्रफल|area/i.test(q))
      conv = isCm
        ? { re: /सेमी/, hi: "वर्ग सेमी", en: "cm²", factor: 1 / 10000, labelHi: "वर्ग मीटर", labelEn: "m²" }
        : { re: /मीटर/, hi: "वर्ग मीटर", en: "m²", factor: 10000, labelHi: "वर्ग सेमी", labelEn: "cm²" };
    else if (/आयतन|volume/i.test(q))
      conv = isCm
        ? { re: /सेमी/, hi: "घन सेमी", en: "cm³", factor: 1 / 1000, labelHi: "लीटर", labelEn: "litres" }
        : { re: /मीटर/, hi: "घन मीटर", en: "m³", factor: 1000, labelHi: "लीटर", labelEn: "litres" };
    else
      conv = isCm
        ? { re: /सेमी/, hi: "सेमी", en: "cm", factor: 1 / 100, labelHi: "मीटर", labelEn: "metres" }
        : { re: /मीटर/, hi: "मीटर", en: "metres", factor: 100, labelHi: "सेमी", labelEn: "cm" };
  }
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
  if (nums.length < 1) return null;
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

// Chhote chapter (Class 3-9, 2-3 template) me 40 sawal bhi copy-paste
// bina banein, isliye aur soch-wale angle: har ek me sochne ka kaam
// alag hai, jawab wahi pakka rehta hai (Manish 21 Dec: ek pattern ek
// DPP me ek baar, dusra sawal alag angle ka).
const infoSort: Transform = (d) => ({
  ...d, direction: "two-concept",
  textHi: `पहले जानकारी छाँटिए: सवाल में क्या-क्या दिया है और क्या निकालना है — दोनों अलग-अलग लिखिए। फिर सवाल हल कीजिए।\nसवाल: ${d.textHi}`,
  textEn: `First sort the information: write separately what is given and what is to be found. Then solve the question.\nQuestion: ${d.textEn}`,
  solutionHi: `दी गई जानकारी और निकालने वाली चीज़ अलग करने से तरीका साफ़ दिखता है। ${d.solutionHi}`,
  solutionEn: `Separating the given information from what is to be found makes the method clear. ${d.solutionEn ?? `The answer is ${d.answer}.`}`,
});

const methodChoice: Transform = (d) => ({
  ...d, direction: "statement",
  textHi: `सही तरीका चुनिए: (क) पहले शर्त पहचानकर सही नियम लगाना (ख) बिना सोचे सारी संख्याएँ जोड़ देना (ग) सिर्फ़ अंदाज़ा लिख देना। सही तरीका चुनकर कारण सहित सवाल हल कीजिए।\nसवाल: ${d.textHi}`,
  textEn: `Choose the right method: (a) identify the condition and apply the correct rule (b) add all the numbers without thinking (c) write only a guess. Choose with a reason and solve.\nQuestion: ${d.textEn}`,
  solutionHi: `सही तरीका (क) है — पहले शर्त, फिर नियम। ${d.solutionHi}`,
  solutionEn: `The right method is (a) — condition first, then the rule. ${d.solutionEn ?? `The answer is ${d.answer}.`}`,
});

const ownExample: Transform = (d) => ({
  ...d, direction: "pattern",
  textHi: `${d.textHi}\nइसके बाद इसी नियम से अपना एक नया उदाहरण बनाइए (संख्या बदलकर नहीं, स्थिति बदलकर) और उसे भी हल करके दिखाइए कि नियम वही रहता है।`,
  textEn: `${d.textEn}\nAfter this, make your own new example using the same rule (change the situation, not just the number) and solve it to show the rule stays the same.`,
  solutionHi: `${d.solutionHi} अपना उदाहरण बनाते समय स्थिति बदलिए, नियम वही रखिए — तभी पता चलेगा कि नियम सच में समझ आया।`,
  solutionEn: `${d.solutionEn ?? `The answer is ${d.answer}.`} In your own example change the situation and keep the rule — that shows the rule is truly understood.`,
});

const unitReason: Transform = (d) => ({
  ...d, direction: "two-concept",
  textHi: `${d.textHi}\nसाथ में यह भी लिखिए: उत्तर किस इकाई में आएगा (या बिना इकाई के सिर्फ़ संख्या होगा) और क्यों — इकाई गलत लिखने से उत्तर क्यों गलत माना जाएगा?`,
  textEn: `${d.textEn}\nAlso write: in which unit will the answer come (or is it a plain number), and why — why would a wrong unit make the answer wrong?`,
  solutionHi: `${d.solutionHi} इकाई सवाल की माँग से तय होती है — लंबाई, क्षेत्रफल, आयतन और गिनती की इकाई अलग-अलग होती है।`,
  solutionEn: `${d.solutionEn ?? `The answer is ${d.answer}.`} The unit is decided by what the question asks — length, area, volume and count have different units.`,
});

const planFirst: Transform = (d) => ({
  ...d, direction: "direct",
  textHi: `पहले दो कदम की योजना लिखिए: पहला कदम क्या होगा, दूसरा कदम क्या होगा। फिर उसी योजना से सवाल हल कीजिए।\nसवाल: ${d.textHi}`,
  textEn: `First write a two-step plan: what will the first step be, what will the second step be. Then solve using that plan.\nQuestion: ${d.textEn}`,
  solutionHi: `योजना पहले बनाने से हिसाब बीच में नहीं भटकता। ${d.solutionHi}`,
  solutionEn: `Making the plan first keeps the calculation on track. ${d.solutionEn ?? `The answer is ${d.answer}.`}`,
});

const wrongMethod: Transform = (d) => ({
  ...d, direction: "mistake",
  textHi: `गलती पकड़िए: एक विद्यार्थी ने शर्त पढ़े बिना सीधा हिसाब शुरू कर दिया। ऐसी गलती से उत्तर कहाँ बिगड़ सकता है — बताइए, फिर सही तरीके से सवाल हल कीजिए।\nसवाल: ${d.textHi}`,
  textEn: `Spot the mistake: a student started calculating directly without reading the condition. Where can such a mistake spoil the answer — explain, then solve correctly.\nQuestion: ${d.textEn}`,
  solutionHi: `शर्त पढ़े बिना हिसाब करने से गलत नियम लग सकता है। ${d.solutionHi}`,
  solutionEn: `Calculating without reading the condition can apply the wrong rule. ${d.solutionEn ?? `The answer is ${d.answer}.`}`,
});

// Rotation order: har baar agli direction, taaki lagatar variant bhi alag lage.
const TRANSFORMS: Transform[] = [
  statementVerify, estimateFirst, mistakeClaim, reverseCheck,
  unitChange, tableCard, whyPart, conditionAdd,
  infoSort, methodChoice, ownExample, unitReason, planFirst, wrongMethod,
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
