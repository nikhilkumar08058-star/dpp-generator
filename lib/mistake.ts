import type { Question } from "./types";
import { conceptsIn } from "./sourceScope";
// One-line common mistake for the Answer Key (institute doubt-discussion style).
// Batch B, point 7: screen par "Answer Key me hal + aam galti"
// ka vaada hai, par data sirf Class 10 ke kuch topic ka Hindi
// me tha. Ab har sawal ke liye Hindi aur English dono me aam
// galti taiyaar hai — pehle topic ki pakki line, na ho to sawal
// ke concept ki line, woh bhi na ho to aam line. Answer Key
// ek page ki seema me rahegi (lib/pdf.ts answerKeyEntries),
// ye data wahi istemal karega.
const BY_TOPIC: Record<string, string> = {
  "ch01-hcf-lcm": "आम गलती: HCF और LCM उल्टा ले लेते हैं — बराबर बाँटने में HCF, एक साथ फिर मिलने में LCM।",
  "ch01-fta": "आम गलती: अभाज्य गुणनखंड अधूरा छोड़ देते हैं; हर संख्या को अभाज्य तक तोड़ना है।",
  "ch01-irrational": "आम गलती: कैलकुलेटर का कटा दशमलव देखकर परिमेय बोल देते हैं — सबूत विरोधाभास से होता है।",
  "ch02-zeros-coeff": "आम गलती: योग पर minus का चिह्न भूल जाते हैं — x² − (योग)x + गुणनफल।",
  "ch02-zeros-meaning": "आम गलती: p(1) निकाले बिना शून्यक मान लेते हैं — पहले मान रखकर जाँच करो।",
  "ch03-elim": "आम गलती: समीकरण जोड़ने-घटाने में चिह्न की गलती सबसे आम है।",
  "ch03-word": "आम गलती: x, y क्या है लिखे बिना समीकरण बना लेते हैं, फिर उल्टा जवाब आता है।",
  "ch04-factor": "आम गलती: गुणनखंड के चिह्न गलत — योग और गुणनफल दोनों से जाँच करो।",
  "ch04-discriminant": "आम गलती: D = b² − 4ac में b का वर्ग और चिह्न भूल जाते हैं।",
  "ch05-nth": "आम गलती: n की जगह (n−1) लेना भूल जाते हैं — पहला पद a ही होता है।",
  "ch05-sum": "आम गलती: Sₙ के सूत्र में n/2 की जगह सिर्फ़ n ले लेते हैं।",
  "ch06-bpt": "आम गलती: AD/DB और AD/AB में confuse होते हैं — पूरा AB = AD + DB है।",
  "ch06-criteria": "आम गलती: समरूपता में संगत भुजाओं का क्रम गलत रख देते हैं।",
  "ch07-distance": "आम गलती: वर्ग करने से पहले अंतर के चिह्न पर अटकते हैं — वर्ग में चिह्न गायब हो जाता है।",
  "ch08-ratios": "आम गलती: लंब, आधार, कर्ण पहचानने में — कोण के सामने वाली भुजा लंब है।",
  "ch08-standard": "आम गलती: मानक कोण के मान उल्टा याद करते हैं — त्रिभुज बनाकर निकालो।",
  "ch08-identities": "आम गलती: sin²θ का मतलब (sinθ)² है, sin(θ²) नहीं।",
  "ch09-height-distance": "आम गलती: उन्नयन कोण ज़मीन से बनता है, दीवार से नहीं — आकृति पहले बनाओ।",
  "ch10-tangent": "आम गलती: स्पर्श बिंदु पर त्रिज्या लंब होती है, यह लिखना भूल जाते हैं।",
  "ch10-two-tangents": "आम गलती: दोनों स्पर्श रेखाएँ बराबर होती हैं — अलग-अलग निकालने में समय बर्बाद करते हैं।",
  "ch12-sector": "आम गलती: 360 से भाग देना भूल जाते हैं — त्रिज्यखंड पूरे वृत्त का हिस्सा है।",
  "ch13-combination": "आम गलती: इकाई (सेमी³ से लीटर) बदलना भूल जाते हैं।",
  "ch13-conversion": "आम गलती: आकार बदलने पर आयतन भी बदला मान लेते हैं — आयतन वही रहता है।",
  "ch14-mean": "आम गलती: एक बड़ा अंक माध्य को खींच देता है — माध्य ही सब कुछ नहीं बताता।",
  "ch15-theoretical": "आम गलती: हर में कुल परिणाम आते हैं, सिर्फ़ दूसरा रंग नहीं; प्रायिकता 1 से बड़ी नहीं होती।",
};
const BY_TOPIC_EN: Record<string, string> = {
  "ch01-hcf-lcm": "Common mistake: mixing up HCF and LCM — HCF for equal sharing, LCM for meeting again together.",
  "ch01-fta": "Common mistake: stopping the prime factorisation halfway; break every number down to primes.",
  "ch01-irrational": "Common mistake: calling it rational from the calculator's cut-off decimal — the proof is by contradiction.",
  "ch02-zeros-coeff": "Common mistake: forgetting the minus sign on the sum — x² − (sum)x + product.",
  "ch02-zeros-meaning": "Common mistake: assuming a zero without checking — put the value in first and verify.",
  "ch03-elim": "Common mistake: sign errors while adding or subtracting the equations.",
  "ch03-word": "Common mistake: writing equations without saying what x and y are, so the answer comes out reversed.",
  "ch04-factor": "Common mistake: wrong signs in the factors — check with both the sum and the product.",
  "ch04-discriminant": "Common mistake: forgetting the square of b and its sign in D = b² − 4ac.",
  "ch05-nth": "Common mistake: forgetting (n−1) in place of n — the first term is a itself.",
  "ch05-sum": "Common mistake: taking only n instead of n/2 in the Sₙ formula.",
  "ch06-bpt": "Common mistake: confusing AD/DB with AD/AB — the whole AB = AD + DB.",
  "ch06-criteria": "Common mistake: writing the corresponding sides in the wrong order for similarity.",
  "ch07-distance": "Common mistake: worrying about the sign of the difference before squaring — the sign disappears on squaring.",
  "ch08-ratios": "Common mistake: identifying perpendicular, base and hypotenuse — the side opposite the angle is the perpendicular.",
  "ch08-standard": "Common mistake: remembering standard angle values reversed — draw the triangle and derive them.",
  "ch08-identities": "Common mistake: sin²θ means (sinθ)², not sin(θ²).",
  "ch09-height-distance": "Common mistake: the angle of elevation is made with the ground, not the wall — draw the figure first.",
  "ch10-tangent": "Common mistake: forgetting to write that the radius is perpendicular at the point of contact.",
  "ch10-two-tangents": "Common mistake: the two tangents are equal — finding them separately wastes time.",
  "ch12-sector": "Common mistake: forgetting to divide by 360 — a sector is a part of the whole circle.",
  "ch13-combination": "Common mistake: forgetting to change the unit (cm³ to litres).",
  "ch13-conversion": "Common mistake: thinking the volume changes when the shape changes — the volume stays the same.",
  "ch14-mean": "Common mistake: one large value pulls the mean — the mean alone does not tell everything.",
  "ch15-theoretical": "Common mistake: the denominator is the total outcomes, not just the other colour; probability is never more than 1.",
};
// Concept ke hisaab se aam galti — sab classes ke sawal ke liye,
// sirf Class 10 topic list par nirbhar nahi.
const BY_CONCEPT: Record<string, { hi: string; en: string }> = {
  "line-segment": { hi: "आम गलती: रेखाखंड के दोनों सिरे गिनना भूल जाते हैं — नाम में दोनों बिंदु आते हैं।",
    en: "Common mistake: forgetting both end points — a segment's name has both points." },
  "scale-measure": { hi: "आम गलती: स्केल का 0 वाला निशान देखे बिना नाप लेते हैं।",
    en: "Common mistake: measuring without checking the 0 mark on the scale." },
  "angle": { hi: "आम गलती: चाँदे की गलत तरफ से कोण पढ़ लेते हैं — 0 वाला किनारा पहले देखो।",
    en: "Common mistake: reading the angle from the wrong side of the protractor — check the 0 edge first." },
  "triangle": { hi: "आम गलती: त्रिभुज के कोणों का योग 180° भूल जाते हैं।",
    en: "Common mistake: forgetting that the angles of a triangle add up to 180°." },
  "polygon-name": { hi: "आम गलती: भुजाएँ गिने बिना आकृति का नाम बोल देते हैं — पहले भुजाएँ गिनो।",
    en: "Common mistake: naming the figure without counting its sides — count the sides first." },
  "circle": { hi: "आम गलती: त्रिज्या और व्यास उल्टा ले लेते हैं — व्यास त्रिज्या का दोगुना है।",
    en: "Common mistake: mixing up radius and diameter — the diameter is double the radius." },
  "area": { hi: "आम गलती: क्षेत्रफल की इकाई वर्ग में लिखना भूल जाते हैं।",
    en: "Common mistake: forgetting to write the unit of area in square units." },
  "perimeter": { hi: "आम गलती: परिमाप में एक भुजा जोड़ना छूट जाती है — सारी भुजाएँ गिनो।",
    en: "Common mistake: leaving out one side in the perimeter — count every side." },
  "volume": { hi: "आम गलती: आयतन की इकाई घन में लिखना और इकाई बदलना भूल जाते हैं।",
    en: "Common mistake: forgetting the cubic unit and unit conversion in volume." },
  "fraction": { hi: "आम गलती: भिन्न जोड़ते समय हर भी जोड़ देते हैं — हर बराबर करके अंश जुड़ता है।",
    en: "Common mistake: adding the denominators too — make the denominators equal, then add the numerators." },
  "decimal": { hi: "आम गलती: दशमलव बिंदु की जगह गलत रख देते हैं।",
    en: "Common mistake: placing the decimal point in the wrong place." },
  "percent": { hi: "आम गलती: प्रतिशत किसका है, यही गलत ले लेते हैं — आधार पहले पक्का करो।",
    en: "Common mistake: taking the wrong base for the percentage — fix the base first." },
  "profit-loss": { hi: "आम गलती: लाभ-हानि प्रतिशत विक्रय मूल्य पर निकाल देते हैं — वह क्रय मूल्य पर होता है।",
    en: "Common mistake: finding profit/loss percent on the selling price — it is on the cost price." },
  "interest": { hi: "आम गलती: समय साल में बदलना भूल जाते हैं।",
    en: "Common mistake: forgetting to change the time into years." },
  "ratio-proportion": { hi: "आम गलती: अनुपात का क्रम उल्टा लिख देते हैं — पहले किसका, बाद में किसका, यही देखो।",
    en: "Common mistake: writing the ratio in reverse order — check whose value comes first." },
  "algebra-equation": { hi: "आम गलती: पद दूसरी तरफ ले जाते समय चिह्न बदलना भूल जाते हैं।",
    en: "Common mistake: forgetting to change the sign while taking a term to the other side." },
  "integer": { hi: "आम गलती: ऋणात्मक संख्या जोड़ने-घटाने में चिह्न की गलती सबसे आम है।",
    en: "Common mistake: sign errors while adding and subtracting negative numbers." },
  "rational": { hi: "आम गलती: कटा दशमलव देखकर परिमेय बोल देते हैं — दशमलव समाप्त या आवर्ती हो तभी परिमेय है।",
    en: "Common mistake: calling it rational from a cut-off decimal — rational means terminating or repeating." },
  "exponent": { hi: "आम गलती: घात जोड़ने की जगह आधार भी जोड़ देते हैं।",
    en: "Common mistake: adding the bases too instead of only the powers." },
  "square-root": { hi: "आम गलती: वर्गमूल में आधा कर देते हैं — वर्गमूल वह संख्या है जिसका वर्ग मूल संख्या हो।",
    en: "Common mistake: halving for the square root — it is the number whose square is the given number." },
  "hcf-lcm": { hi: "आम गलती: HCF और LCM उल्टा ले लेते हैं — बराबर बाँटने में HCF, एक साथ फिर मिलने में LCM।",
    en: "Common mistake: mixing up HCF and LCM — HCF for equal sharing, LCM for meeting again together." },
  "symmetry": { hi: "आम गलती: सममिति रेखा पर मोड़ने पर दोनों हिस्से ठीक मिलते हैं या नहीं, यह जाँचे बिना गिन लेते हैं।",
    en: "Common mistake: counting symmetry lines without checking that both halves match exactly on folding." },
  "pattern": { hi: "आम गलती: पहला अंतर देखकर नियम बोल देते हैं — कम से कम दो अंतर जाँचो।",
    en: "Common mistake: naming the rule from the first difference — check at least two differences." },
  "data-graph": { hi: "आम गलती: माध्य में कुल मानों की संख्या से भाग देना भूल जाते हैं।",
    en: "Common mistake: forgetting to divide by the total number of values in the mean." },
  "coordinate": { hi: "आम गलती: निर्देशांक में x और y का क्रम उल्टा लिख देते हैं।",
    en: "Common mistake: writing x and y in reverse order in the coordinates." },
  "trigonometry": { hi: "आम गलती: लंब, आधार, कर्ण कोण के हिसाब से पहचानने में गलती होती है।",
    en: "Common mistake: identifying perpendicular, base and hypotenuse for the given angle." },
  "probability": { hi: "आम गलती: हर में कुल परिणाम की जगह सिर्फ़ बाकी परिणाम ले लेते हैं।",
    en: "Common mistake: taking only the remaining outcomes in the denominator instead of the total." },
  "parallel-lines": { hi: "आम गलती: संगत और एकांतर कोण उल्टा ले लेते हैं — आकृति में कोण की जगह देखो।",
    en: "Common mistake: mixing up corresponding and alternate angles — look at the angle's place in the figure." },
};
const GENERIC_HI =
  "आम गलती: जल्दी में सूत्र सीधा रख देते हैं — पहले सोचो कौन-सा तरीका लगेगा और क्यों, फिर हिसाब करो।";
const GENERIC_EN =
  "Common mistake: putting the formula straight away in a hurry — first think which method applies and why, then calculate.";

export function commonMistake(q: Question): string {
  return commonMistakeFor(q, "hi");
}

/** Answer Key ke liye aam galti, paper ki bhasha me hi. */
export function commonMistakeFor(
  q: Pick<Question, "topicId" | "textHi" | "textEn">,
  language: "hi" | "en" = "hi",
): string {
  const byTopic = language === "en"
    ? BY_TOPIC_EN[q.topicId] : BY_TOPIC[q.topicId];
  if (byTopic) return byTopic;
  for (const concept of conceptsIn([q.textHi, q.textEn])) {
    const line = BY_CONCEPT[concept];
    if (line) return language === "en" ? line.en : line.hi;
  }
  return language === "en" ? GENERIC_EN : GENERIC_HI;
}
