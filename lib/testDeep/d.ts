// Test Paper deep templates (set D): shape, angle, symmetry, coord,
// graph — 44 templates per skill. Har jawab diye gaye numberon se
// code me banta hai; figure nahi hai, graph ka data shabdon/table me
// diya jata hai. Class 3-5 me rinatmak nahi (coord me rinatmak sirf
// class 7+ par), dashamlav kahin nahi — saare jawab purnank/chhote.
import type { Difficulty } from "../types";

export interface TestDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, arr: readonly T[]): T =>
  arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);

export function testDeepD(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  const neg = cls >= 7; // rinatmak nirdeshank sirf class 7+
  const q = (textHi: string, textEn: string, answer: string | number,
    solutionHi: string, solutionEn: string): TestDraft =>
    ({ topicId, textHi, textEn, answer: String(answer), solutionHi, solutionEn });
  const pt = (x: number, y: number) => `(${x}, ${y})`;
  // Class ke hisaab se chhota/bada dayra: chhoti class me number chhote.
  const cap = cls <= 5 ? 0 : cls <= 7 ? 4 : 8;

  // ================= SHAPE (44) =================
  const shape: TestTemplate[] = [
    // 1. bhujaon se shirsh
    (r, d) => { const n = ri(r, 3, 6 + d + cap);
      return q(`${n} भुजाओं वाले बहुभुज में शीर्ष कितने होते हैं?`,
        `How many vertices does a polygon with ${n} sides have?`, n,
        `बहुभुज में शीर्षों की संख्या भुजाओं के बराबर होती है, इसलिए ${n} शीर्ष।`,
        `A polygon has as many vertices as sides, so ${n} vertices.`); },
    // 2. shirshon se bhuja
    (r, d) => { const n = ri(r, 4, 7 + d + cap);
      return q(`एक बंद आकृति के ${n} शीर्ष हैं और हर शीर्ष पर दो भुजाएँ मिलती हैं। आकृति की भुजाएँ कितनी हैं?`,
        `A closed figure has ${n} vertices and two sides meet at each vertex. How many sides does the figure have?`, n,
        `हर शीर्ष के साथ एक भुजा जुड़ी होती है, इसलिए भुजाएँ भी ${n} हैं।`,
        `Each vertex joins one side of the closed figure, so there are ${n} sides.`); },
    // 3. bhujaon se konon ki ginti
    (r, d) => { const n = ri(r, 3, 6 + d + cap);
      return q(`${n} भुजाओं वाली आकृति के अंदर के कोण कुल कितने बनते हैं?`,
        `How many interior angles are formed inside a figure with ${n} sides?`, n,
        `हर शीर्ष पर एक अंतःकोण बनता है, इसलिए कोण भी ${n} हैं।`,
        `One interior angle is formed at each vertex, so there are ${n} angles.`); },
    // 4. ek shirsh se vikarn
    (r, d) => { const n = ri(r, 5, 8 + d + cap);
      return q(`${n} भुजाओं वाले बहुभुज के एक शीर्ष से कितने विकर्ण खींचे जा सकते हैं?`,
        `How many diagonals can be drawn from one vertex of a polygon with ${n} sides?`, n - 3,
        `अपने और पड़ोसी दो शीर्षों को छोड़कर बाकी शीर्षों तक विकर्ण जाता है: ${n} - 3 = ${n - 3}।`,
        `Diagonals go to all vertices except itself and its two neighbours: ${n} - 3 = ${n - 3}.`); },
    // 5. kul vikarn
    (r, d) => { const n = ri(r, 4, 5 + d + Math.min(cap, 4));
      return q(`${n} भुजाओं वाले बहुभुज में कुल विकर्ण कितने होते हैं?`,
        `How many diagonals in total does a polygon with ${n} sides have?`, n * (n - 3) / 2,
        `कुल विकर्ण = ${n} × (${n} - 3) ÷ 2 = ${n * (n - 3) / 2}।`,
        `Total diagonals = ${n} × (${n} - 3) ÷ 2 = ${n * (n - 3) / 2}.`); },
    // 6. antahkon yog
    (r, d) => { const n = ri(r, 3, 5 + d + Math.min(cap, 4));
      return q(`${n} भुजाओं वाले बहुभुज के सभी अंतःकोणों का योग कितने डिग्री होता है?`,
        `What is the sum, in degrees, of all the interior angles of a polygon with ${n} sides?`, `${(n - 2) * 180}°`,
        `अंतःकोणों का योग = (${n} - 2) × 180° = ${(n - 2) * 180}°।`,
        `Sum of interior angles = (${n} - 2) × 180° = ${(n - 2) * 180}°.`); },
    // 7. niyamit bahubhuj ka ek antahkon
    (r) => { const n = pick(r, [3, 4, 5, 6, 8, 9, 10, 12]);
      const a = (n - 2) * 180 / n;
      return q(`नियमित ${n}-भुज के हर अंतःकोण का माप कितने डिग्री है?`,
        `What is the measure, in degrees, of each interior angle of a regular ${n}-gon?`, `${a}°`,
        `अंतःकोणों का योग (${n} - 2) × 180° = ${(n - 2) * 180}° है, हर कोण = ${(n - 2) * 180}° ÷ ${n} = ${a}°।`,
        `The interior angles sum to (${n} - 2) × 180° = ${(n - 2) * 180}°, so each angle = ${(n - 2) * 180}° ÷ ${n} = ${a}°.`); },
    // 8. niyamit bahubhuj ka ek bahya kon
    (r) => { const n = pick(r, [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]);
      return q(`नियमित ${n}-भुज के हर बाह्य कोण का माप कितने डिग्री है?`,
        `What is the measure, in degrees, of each exterior angle of a regular ${n}-gon?`, `${360 / n}°`,
        `बाह्य कोणों का योग 360° होता है, हर बाह्य कोण = 360° ÷ ${n} = ${360 / n}°।`,
        `Exterior angles sum to 360°, so each exterior angle = 360° ÷ ${n} = ${360 / n}°.`); },
    // 9. bahya kon se bhujaen
    (r) => { const e = pick(r, [20, 24, 30, 36, 40, 45, 60, 72, 90]);
      return q(`किसी नियमित बहुभुज का हर बाह्य कोण ${e}° है। बहुभुज की भुजाएँ कितनी हैं?`,
        `Each exterior angle of a regular polygon is ${e}°. How many sides does the polygon have?`, 360 / e,
        `भुजाएँ = 360° ÷ ${e}° = ${360 / e}।`,
        `Number of sides = 360° ÷ ${e}° = ${360 / e}.`); },
    // 10. antahkon se bhujaen
    (r) => { const n = pick(r, [5, 6, 8, 9, 10, 12]);
      const a = (n - 2) * 180 / n;
      return q(`किसी नियमित बहुभुज का हर अंतःकोण ${a}° है। उसकी भुजाओं की संख्या कितनी है?`,
        `Each interior angle of a regular polygon is ${a}°. What is the number of its sides?`, n,
        `बाह्य कोण = 180° - ${a}° = ${180 - a}°, भुजाएँ = 360° ÷ ${180 - a}° = ${n}।`,
        `Exterior angle = 180° - ${a}° = ${180 - a}°, so sides = 360° ÷ ${180 - a}° = ${n}.`); },
    // 11. tribhuj ka parimap
    (r, d) => { const [x, y, z] = pick(r, [[3, 4, 5], [5, 5, 6], [5, 5, 8], [6, 8, 10], [7, 10, 12], [8, 15, 17]] as const);
      const k = ri(r, 1, 1 + d); const a = x * k, b = y * k, c = z * k;
      return q(`त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। त्रिभुज का परिमाप कितने सेमी है?`,
        `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. What is the perimeter of the triangle in cm?`, a + b + c,
        `परिमाप = ${a} + ${b} + ${c} = ${a + b + c} सेमी।`,
        `Perimeter = ${a} + ${b} + ${c} = ${a + b + c} cm.`); },
    // 12. chaturbhuj ka parimap
    (r, d) => { const a = ri(r, 3, 6 + 3 * d), b = ri(r, 4, 8 + 3 * d),
        c = ri(r, 3, 7 + 3 * d), e = ri(r, 5, 9 + 3 * d);
      return q(`एक चतुर्भुज की चारों भुजाएँ क्रम से ${a} सेमी, ${b} सेमी, ${c} सेमी और ${e} सेमी हैं। उसका परिमाप कितने सेमी है?`,
        `The four sides of a quadrilateral are ${a} cm, ${b} cm, ${c} cm and ${e} cm in order. What is its perimeter in cm?`, a + b + c + e,
        `परिमाप = ${a} + ${b} + ${c} + ${e} = ${a + b + c + e} सेमी।`,
        `Perimeter = ${a} + ${b} + ${c} + ${e} = ${a + b + c + e} cm.`); },
    // 13. niyamit panchbhuj ka parimap
    (r, d) => { const a = ri(r, 3, 5 + 3 * d);
      return q(`नियमित पंचभुज की हर भुजा ${a} सेमी है। पंचभुज का परिमाप कितने सेमी है?`,
        `Each side of a regular pentagon is ${a} cm. What is the perimeter of the pentagon in cm?`, 5 * a,
        `पंचभुज की 5 भुजाएँ बराबर हैं, परिमाप = 5 × ${a} = ${5 * a} सेमी।`,
        `A pentagon has 5 equal sides here, so perimeter = 5 × ${a} = ${5 * a} cm.`); },
    // 14. niyamit shatbhuj ka parimap
    (r, d) => { const a = ri(r, 2, 4 + 3 * d);
      return q(`नियमित षट्भुज की एक भुजा ${a} सेमी लंबी है। पूरे षट्भुज के चारों ओर की लंबाई कितने सेमी है?`,
        `One side of a regular hexagon is ${a} cm long. What is the length all around the hexagon in cm?`, 6 * a,
        `षट्भुज की 6 भुजाएँ बराबर हैं, चारों ओर की लंबाई = 6 × ${a} = ${6 * a} सेमी।`,
        `A regular hexagon has 6 equal sides, so the length around it = 6 × ${a} = ${6 * a} cm.`); },
    // 15. varg ka parimap
    (r, d) => { const a = ri(r, 4, 8 + 4 * d);
      return q(`वर्ग की भुजा ${a} सेमी है। वर्ग का परिमाप कितने सेमी है?`,
        `The side of a square is ${a} cm. What is the perimeter of the square in cm?`, 4 * a,
        `वर्ग की चारों भुजाएँ बराबर होती हैं, परिमाप = 4 × ${a} = ${4 * a} सेमी।`,
        `All four sides of a square are equal, so perimeter = 4 × ${a} = ${4 * a} cm.`); },
    // 16. aayat ka parimap
    (r, d) => { const l = ri(r, 7, 12 + 4 * d), w = ri(r, 3, 6 + 2 * d);
      return q(`आयत की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी है। आयत का परिमाप कितने सेमी है?`,
        `A rectangle is ${l} cm long and ${w} cm wide. What is the perimeter of the rectangle in cm?`, 2 * (l + w),
        `आयत का परिमाप = 2 × (${l} + ${w}) = ${2 * (l + w)} सेमी।`,
        `Perimeter of a rectangle = 2 × (${l} + ${w}) = ${2 * (l + w)} cm.`); },
    // 17. chaturbhuj ka chautha kon
    (r, d) => { const a = ri(r, 65, 80 + 5 * d), b = ri(r, 75, 90 + 5 * d),
        c = ri(r, 55, 70 + 5 * d); const e = 360 - a - b - c;
      return q(`चतुर्भुज के तीन कोण ${a}°, ${b}° और ${c}° हैं। चौथा कोण कितने डिग्री है?`,
        `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. How many degrees is the fourth angle?`, `${e}°`,
        `चतुर्भुज के कोणों का योग 360° होता है, चौथा कोण = 360° - ${a}° - ${b}° - ${c}° = ${e}°।`,
        `Angles of a quadrilateral sum to 360°, so the fourth angle = 360° - ${a}° - ${b}° - ${c}° = ${e}°.`); },
    // 18. tribhuj ka teesra kon
    (r, d) => { const a = ri(r, 30, 50 + 6 * d), b = ri(r, 35, 55 + 6 * d);
      const c = 180 - a - b;
      return q(`त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितने डिग्री है?`,
        `Two angles of a triangle are ${a}° and ${b}°. How many degrees is the third angle?`, `${c}°`,
        `त्रिभुज के कोणों का योग 180° होता है, तीसरा कोण = 180° - ${a}° - ${b}° = ${c}°।`,
        `Angles of a triangle sum to 180°, so the third angle = 180° - ${a}° - ${b}° = ${c}°.`); },
    // 19. samdvibahu: shirsh kon se aadhar kon
    (r, d) => { const v = 2 * ri(r, 15, 25 + 5 * d); const b = (180 - v) / 2;
      return q(`समद्विबाहु त्रिभुज का शीर्ष कोण ${v}° है। उसके हर आधार कोण का माप कितने डिग्री है?`,
        `The vertex angle of an isosceles triangle is ${v}°. What is the measure in degrees of each base angle?`, `${b}°`,
        `दोनों आधार कोण बराबर होते हैं, हर आधार कोण = (180° - ${v}°) ÷ 2 = ${b}°।`,
        `The two base angles are equal, so each base angle = (180° - ${v}°) ÷ 2 = ${b}°.`); },
    // 20. samdvibahu: aadhar kon se shirsh kon
    (r, d) => { const b = ri(r, 40, 55 + 4 * d); const v = 180 - 2 * b;
      return q(`समद्विबाहु त्रिभुज का हर आधार कोण ${b}° है। शीर्ष कोण कितने डिग्री है?`,
        `Each base angle of an isosceles triangle is ${b}°. How many degrees is the vertex angle?`, `${v}°`,
        `शीर्ष कोण = 180° - ${b}° - ${b}° = ${v}°।`,
        `Vertex angle = 180° - ${b}° - ${b}° = ${v}°.`); },
    // 21. sambahu tribhuj: parimap se bhuja
    (r, d) => { const a = ri(r, 4, 8 + 4 * d);
      return q(`समबाहु त्रिभुज का परिमाप ${3 * a} सेमी है। उसकी एक भुजा कितने सेमी है?`,
        `The perimeter of an equilateral triangle is ${3 * a} cm. How many cm is one of its sides?`, a,
        `तीनों भुजाएँ बराबर हैं, एक भुजा = ${3 * a} ÷ 3 = ${a} सेमी।`,
        `All three sides are equal, so one side = ${3 * a} ÷ 3 = ${a} cm.`); },
    // 22. varg: parimap se bhuja
    (r, d) => { const a = ri(r, 5, 10 + 5 * d);
      return q(`किसी वर्ग के चारों ओर की कुल लंबाई ${4 * a} सेमी है। वर्ग की भुजा कितने सेमी है?`,
        `The total length around a square is ${4 * a} cm. How many cm is the side of the square?`, a,
        `वर्ग की भुजा = ${4 * a} ÷ 4 = ${a} सेमी।`,
        `Side of the square = ${4 * a} ÷ 4 = ${a} cm.`); },
    // 23. aayat: parimap aur lambai se chaudi
    (r, d) => { const l = ri(r, 9, 14 + 4 * d), w = ri(r, 4, 7 + 3 * d);
      return q(`आयत का परिमाप ${2 * (l + w)} सेमी और लंबाई ${l} सेमी है। आयत की चौड़ाई कितने सेमी है?`,
        `The perimeter of a rectangle is ${2 * (l + w)} cm and its length is ${l} cm. How many cm is the width of the rectangle?`, w,
        `लंबाई और चौड़ाई का योग = ${2 * (l + w)} ÷ 2 = ${l + w} सेमी, चौड़ाई = ${l + w} - ${l} = ${w} सेमी।`,
        `Length plus width = ${2 * (l + w)} ÷ 2 = ${l + w} cm, so width = ${l + w} - ${l} = ${w} cm.`); },
    // 24. samantar chaturbhuj: saamne ki bhuja
    (r, d) => { const a = ri(r, 6, 10 + 4 * d), b = ri(r, 4, 7 + 3 * d);
      return q(`समांतर चतुर्भुज की क्रमागत तीन भुजाएँ ${a} सेमी, ${b} सेमी और ${a} सेमी हैं। चौथी भुजा कितने सेमी है?`,
        `Three consecutive sides of a parallelogram are ${a} cm, ${b} cm and ${a} cm. How many cm is the fourth side?`, b,
        `समांतर चतुर्भुज में आमने-सामने की भुजाएँ बराबर होती हैं, चौथी भुजा ${b} सेमी वाली भुजा के सामने है, इसलिए ${b} सेमी।`,
        `Opposite sides of a parallelogram are equal; the fourth side is opposite the ${b} cm side, so it is ${b} cm.`); },
    // 25. samantar chaturbhuj: paas wala kon
    (r, d) => { const a = ri(r, 55, 75 + 8 * d);
      return q(`समांतर चतुर्भुज का एक कोण ${a}° है। उसके ठीक बगल वाले कोण का माप कितने डिग्री है?`,
        `One angle of a parallelogram is ${a}°. What is the measure in degrees of the angle right next to it?`, `${180 - a}°`,
        `बगल वाले कोणों का योग 180° होता है, बगल वाला कोण = 180° - ${a}° = ${180 - a}°।`,
        `Adjacent angles sum to 180°, so the neighbouring angle = 180° - ${a}° = ${180 - a}°.`); },
    // 26. samchaturbhuj ka parimap
    (r, d) => { const a = ri(r, 4, 7 + 4 * d);
      return q(`समचतुर्भुज की हर भुजा ${a} सेमी है। समचतुर्भुज का परिमाप कितने सेमी है?`,
        `Each side of a rhombus is ${a} cm. What is the perimeter of the rhombus in cm?`, 4 * a,
        `समचतुर्भुज की चारों भुजाएँ बराबर होती हैं, परिमाप = 4 × ${a} = ${4 * a} सेमी।`,
        `All four sides of a rhombus are equal, so perimeter = 4 × ${a} = ${4 * a} cm.`); },
    // 27. samchaturbhuj ke vikarnon ke beech kon
    (r, d) => { const p = 2 * ri(r, 3, 5 + 2 * d), s = 2 * ri(r, 4, 6 + 2 * d);
      return q(`समचतुर्भुज के विकर्ण ${p} सेमी और ${s} सेमी हैं। दोनों विकर्णों के बीच बना कोण कितने डिग्री है?`,
        `The diagonals of a rhombus are ${p} cm and ${s} cm. How many degrees is the angle between the two diagonals?`, "90°",
        `समचतुर्भुज के विकर्ण एक-दूसरे को समकोण पर काटते हैं, इसलिए बीच का कोण 90° है।`,
        `The diagonals of a rhombus cut each other at a right angle, so the angle between them is 90°.`); },
    // 28. samlamb chaturbhuj: ek or ke kon
    (r, d) => { const a = ri(r, 65, 85 + 8 * d);
      return q(`समलंब चतुर्भुज की समांतर भुजाओं के एक ही ओर के दो कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री है?`,
        `One of the two angles on the same side of the parallel sides of a trapezium is ${a}°. How many degrees is the other angle?`, `${180 - a}°`,
        `एक ही ओर के कोणों का योग 180° होता है, दूसरा कोण = 180° - ${a}° = ${180 - a}°।`,
        `Angles on the same side sum to 180°, so the other angle = 180° - ${a}° = ${180 - a}°.`); },
    // 29. naam se bhujaen
    (r) => { const [hi, en, n] = pick(r, [
        ["पंचभुज", "pentagon", 5], ["षट्भुज", "hexagon", 6],
        ["सप्तभुज", "heptagon", 7], ["अष्टभुज", "octagon", 8],
        ["नवभुज", "nonagon", 9], ["दशभुज", "decagon", 10]] as const);
      return q(`${hi} में भुजाएँ कितनी होती हैं?`,
        `How many sides does the figure called a ${en} have?`, n,
        `${hi} में ${n} भुजाएँ होती हैं।`,
        `A ${en} has ${n} sides.`); },
    // 30. trijya se vyaas
    (r, d) => { const rad = ri(r, 3, 6 + 4 * d);
      return q(`वृत्त की त्रिज्या ${rad} सेमी है। वृत्त का व्यास कितने सेमी है?`,
        `The radius of a circle is ${rad} cm. How many cm is the diameter of the circle?`, 2 * rad,
        `व्यास त्रिज्या का दोगुना होता है: 2 × ${rad} = ${2 * rad} सेमी।`,
        `The diameter is twice the radius: 2 × ${rad} = ${2 * rad} cm.`); },
    // 31. vyaas se trijya
    (r, d) => { const rad = ri(r, 4, 7 + 4 * d);
      return q(`किसी वृत्त का व्यास ${2 * rad} सेमी है। उस वृत्त की त्रिज्या कितने सेमी है?`,
        `The diameter of a circle is ${2 * rad} cm. How many cm is the radius of that circle?`, rad,
        `त्रिज्या व्यास की आधी होती है: ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        `The radius is half the diameter: ${2 * rad} ÷ 2 = ${rad} cm.`); },
    // 32. kendra se paridhi bindu ki doori
    (r, d) => { const rad = ri(r, 5, 8 + 4 * d);
      return q(`वृत्त का व्यास ${2 * rad} सेमी है। केंद्र से वृत्त की परिधि पर स्थित किसी बिंदु की दूरी कितने सेमी है?`,
        `The diameter of a circle is ${2 * rad} cm. How many cm is the distance from the centre to a point on the circumference?`, rad,
        `केंद्र से परिधि तक की दूरी त्रिज्या होती है, त्रिज्या = ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        `The distance from centre to circumference is the radius, radius = ${2 * rad} ÷ 2 = ${rad} cm.`); },
    // 33. barabar bhujaon ki ginti
    (r, d) => { const a = ri(r, 6, 9 + 4 * d);
      const b = r() < 0.5 ? ri(r, 4, a - 2) : ri(r, a + 2, 2 * a - 2);
      return q(`त्रिभुज की भुजाएँ ${a} सेमी, ${a} सेमी और ${b} सेमी हैं। इस त्रिभुज में बराबर लंबाई वाली भुजाएँ कितनी हैं?`,
        `The sides of a triangle are ${a} cm, ${a} cm and ${b} cm. How many sides of equal length does this triangle have?`, 2,
        `${a} सेमी वाली दो भुजाएँ बराबर हैं, इसलिए बराबर भुजाएँ 2 हैं।`,
        `The two ${a} cm sides are equal, so there are 2 equal sides.`); },
    // 34. varg-aayat ke kul vikarn
    (r, d) => { const a = ri(r, 1, 2 + d), b = ri(r, 1, 2 + d);
      return q(`${a} वर्ग और ${b} आयत अलग-अलग रखे हैं। इन सब आकृतियों के विकर्ण कुल कितने हैं?`,
        `${a} squares and ${b} rectangles are kept separately. How many diagonals do all these figures have in total?`, 2 * a + 2 * b,
        `हर वर्ग और हर आयत के 2 विकर्ण होते हैं, कुल = 2 × ${a} + 2 × ${b} = ${2 * a + 2 * b}।`,
        `Each square and each rectangle has 2 diagonals, total = 2 × ${a} + 2 × ${b} = ${2 * a + 2 * b}.`); },
    // 35. samkon tribhuj ka parimap
    (r, d) => { const [x, y, z] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const);
      const k = ri(r, 1, 1 + d); const a = x * k, b = y * k, c = z * k;
      return q(`समकोण त्रिभुज की तीनों भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं, जिनमें ${c} सेमी कर्ण है। त्रिभुज का परिमाप कितने सेमी है?`,
        `The three sides of a right-angled triangle are ${a} cm, ${b} cm and ${c} cm, where ${c} cm is the hypotenuse. What is the perimeter of the triangle in cm?`, a + b + c,
        `परिमाप = ${a} + ${b} + ${c} = ${a + b + c} सेमी।`,
        `Perimeter = ${a} + ${b} + ${c} = ${a + b + c} cm.`); },
    // 36. varg ke vikarn aur bhuja ke beech kon
    (r, d) => { const a = ri(r, 5, 9 + 4 * d);
      return q(`वर्ग की भुजा ${a} सेमी है। वर्ग का विकर्ण भुजा के साथ कितने डिग्री का कोण बनाता है?`,
        `The side of a square is ${a} cm. How many degrees is the angle that a diagonal of the square makes with a side?`, "45°",
        `विकर्ण समकोण को दो बराबर भागों में बाँटता है, इसलिए कोण = 90° ÷ 2 = 45°।`,
        `The diagonal splits the right angle into two equal parts, so the angle = 90° ÷ 2 = 45°.`); },
    // 37. aayat ke vikarn se banta dusra kon
    (r, d) => { const a = ri(r, 25, 40 + 6 * d);
      return q(`आयत के एक कोने पर विकर्ण समकोण को दो भागों में बाँटता है, एक भाग ${a}° है। दूसरा भाग कितने डिग्री है?`,
        `At one corner of a rectangle, a diagonal splits the right angle into two parts, one part being ${a}°. How many degrees is the other part?`, `${90 - a}°`,
        `दोनों भागों का योग 90° है, दूसरा भाग = 90° - ${a}° = ${90 - a}°।`,
        `The two parts sum to 90°, so the other part = 90° - ${a}° = ${90 - a}°.`); },
    // 38. bahya konon ka yog
    (r, d) => { const n = ri(r, 5, 7 + d + cap);
      return q(`${n} भुजाओं वाले बहुभुज के सभी बाह्य कोणों का योग कितने डिग्री होता है?`,
        `What is the sum, in degrees, of all the exterior angles of a polygon with ${n} sides?`, "360°",
        `किसी भी बहुभुज के बाह्य कोणों का योग हमेशा 360° होता है।`,
        `The exterior angles of any polygon always sum to 360°.`); },
    // 39. niyamit bahubhuj: bahya se antah
    (r) => { const e = pick(r, [30, 36, 40, 45, 60, 72]);
      return q(`नियमित बहुभुज का बाह्य कोण ${e}° है। उसी शीर्ष पर अंतःकोण कितने डिग्री है?`,
        `The exterior angle of a regular polygon is ${e}°. How many degrees is the interior angle at the same vertex?`, `${180 - e}°`,
        `अंतःकोण और बाह्य कोण का योग 180° होता है, अंतःकोण = 180° - ${e}° = ${180 - e}°।`,
        `Interior and exterior angles sum to 180°, so interior angle = 180° - ${e}° = ${180 - e}°.`); },
    // 40. ek shirsh ke vikarnon se bane tribhuj
    (r, d) => { const n = ri(r, 5, 8 + d + cap);
      return q(`${n} भुजाओं वाले बहुभुज में एक शीर्ष से खींचे गए विकर्ण बहुभुज को कितने त्रिभुजों में बाँटते हैं?`,
        `In a polygon with ${n} sides, into how many triangles do the diagonals from one vertex divide the polygon?`, n - 2,
        `त्रिभुजों की संख्या भुजाओं से 2 कम होती है: ${n} - 2 = ${n - 2}।`,
        `The number of triangles is 2 less than the number of sides: ${n} - 2 = ${n - 2}.`); },
    // 41. panchbhuj ka paanchva kon
    (r, d) => { const a = ri(r, 95, 105 + 4 * d), b = ri(r, 100, 110 + 4 * d),
        c = ri(r, 90, 100 + 4 * d), e = ri(r, 95, 105 + 4 * d);
      const f = 540 - a - b - c - e;
      return q(`पंचभुज के चार कोण ${a}°, ${b}°, ${c}° और ${e}° हैं। पाँचवाँ कोण कितने डिग्री है?`,
        `Four angles of a pentagon are ${a}°, ${b}°, ${c}° and ${e}°. How many degrees is the fifth angle?`, `${f}°`,
        `पंचभुज के कोणों का योग 540° होता है, पाँचवाँ कोण = 540° - ${a}° - ${b}° - ${c}° - ${e}° = ${f}°।`,
        `Angles of a pentagon sum to 540°, so the fifth angle = 540° - ${a}° - ${b}° - ${c}° - ${e}° = ${f}°.`); },
    // 42. shatbhuj ka chhatha kon
    (r, d) => { const a = ri(r, 112, 122 + 3 * d), b = ri(r, 117, 127 + 3 * d),
        c = ri(r, 107, 117 + 3 * d), e = ri(r, 112, 122 + 3 * d),
        f = ri(r, 102, 112 + 3 * d); const g = 720 - a - b - c - e - f;
      return q(`षट्भुज के पाँच कोण ${a}°, ${b}°, ${c}°, ${e}° और ${f}° हैं। छठा कोण कितने डिग्री है?`,
        `Five angles of a hexagon are ${a}°, ${b}°, ${c}°, ${e}° and ${f}°. How many degrees is the sixth angle?`, `${g}°`,
        `षट्भुज के कोणों का योग 720° होता है, छठा कोण = 720° - ${a}° - ${b}° - ${c}° - ${e}° - ${f}° = ${g}°।`,
        `Angles of a hexagon sum to 720°, so the sixth angle = 720° - ${a}° - ${b}° - ${c}° - ${e}° - ${f}° = ${g}°.`); },
    // 43. niyamit ashtbhuj ka antahkon
    (r, d) => { const a = ri(r, 3, 5 + 3 * d);
      return q(`नियमित अष्टभुज की हर भुजा ${a} सेमी है। अष्टभुज के हर अंतःकोण का माप कितने डिग्री है?`,
        `Each side of a regular octagon is ${a} cm. What is the measure in degrees of each interior angle of the octagon?`, "135°",
        `अंतःकोणों का योग = (8 - 2) × 180° = 1080°, हर कोण = 1080° ÷ 8 = 135°।`,
        `Interior angles sum to (8 - 2) × 180° = 1080°, so each angle = 1080° ÷ 8 = 135°.`); },
    // 44. tribhuj aur varg ki kul bhujaen
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 1, 2 + d);
      return q(`मेज़ पर ${a} त्रिभुजाकार और ${b} वर्गाकार कार्ड रखे हैं। सभी कार्डों की भुजाएँ कुल कितनी हैं?`,
        `${a} triangular cards and ${b} square cards are placed on a table. How many sides do all the cards have in total?`, 3 * a + 4 * b,
        `कुल भुजाएँ = 3 × ${a} + 4 × ${b} = ${3 * a + 4 * b}।`,
        `Total sides = 3 × ${a} + 4 × ${b} = ${3 * a + 4 * b}.`); },
  ];

  // ================= ANGLE (44) =================
  const angle: TestTemplate[] = [
    // 1. purak kon
    (r, d) => { const a = ri(r, 20, 35 + 8 * d);
      return q(`${a}° के पूरक कोण का माप कितने डिग्री है?`,
        `What is the measure in degrees of the complementary angle of ${a}°?`, `${90 - a}°`,
        `पूरक कोणों का योग 90° होता है, पूरक कोण = 90° - ${a}° = ${90 - a}°।`,
        `Complementary angles sum to 90°, so the complement = 90° - ${a}° = ${90 - a}°.`); },
    // 2. sampoorak kon
    (r, d) => { const a = ri(r, 95, 120 + 8 * d);
      return q(`${a}° के संपूरक कोण का माप कितने डिग्री है?`,
        `What is the measure in degrees of the supplementary angle of ${a}°?`, `${180 - a}°`,
        `संपूरक कोणों का योग 180° होता है, संपूरक कोण = 180° - ${a}° = ${180 - a}°।`,
        `Supplementary angles sum to 180°, so the supplement = 180° - ${a}° = ${180 - a}°.`); },
    // 3. purak diya, kon nikaalo
    (r, d) => { const x = ri(r, 25, 40 + 7 * d);
      return q(`किसी कोण का पूरक कोण ${x}° है। वह कोण स्वयं कितने डिग्री है?`,
        `The complementary angle of an angle is ${x}°. How many degrees is the angle itself?`, `${90 - x}°`,
        `कोण = 90° - ${x}° = ${90 - x}°।`,
        `The angle = 90° - ${x}° = ${90 - x}°.`); },
    // 4. sampoorak diya, kon nikaalo
    (r, d) => { const x = ri(r, 35, 55 + 8 * d);
      return q(`किसी कोण का संपूरक कोण ${x}° है। वह कोण स्वयं कितने डिग्री है?`,
        `The supplementary angle of an angle is ${x}°. How many degrees is the angle itself?`, `${180 - x}°`,
        `कोण = 180° - ${x}° = ${180 - x}°।`,
        `The angle = 180° - ${x}° = ${180 - x}°.`); },
    // 5. seedhi rekha par do kon
    (r, d) => { const a = ri(r, 45, 70 + 10 * d);
      return q(`सीधी रेखा पर बने दो कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री है?`,
        `One of the two angles formed on a straight line is ${a}°. How many degrees is the other angle?`, `${180 - a}°`,
        `सीधी रेखा पर कोणों का योग 180° होता है, दूसरा कोण = 180° - ${a}° = ${180 - a}°।`,
        `Angles on a straight line sum to 180°, so the other angle = 180° - ${a}° = ${180 - a}°.`); },
    // 6. seedhi rekha par teen kon
    (r, d) => { const a = ri(r, 35, 50 + 7 * d), b = ri(r, 45, 60 + 7 * d);
      const c = 180 - a - b;
      return q(`सीधी रेखा पर तीन कोण बने हैं, जिनमें दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितने डिग्री है?`,
        `Three angles are formed on a straight line, two of them being ${a}° and ${b}°. How many degrees is the third angle?`, `${c}°`,
        `तीसरा कोण = 180° - ${a}° - ${b}° = ${c}°।`,
        `Third angle = 180° - ${a}° - ${b}° = ${c}°.`); },
    // 7. ek bindu ke chaaron or teen kon
    (r, d) => { const a = ri(r, 90, 105 + 8 * d), b = ri(r, 105, 120 + 8 * d);
      const c = 360 - a - b;
      return q(`एक बिंदु के चारों ओर तीन कोण बने हैं, जिनमें दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितने डिग्री है?`,
        `Three angles are formed around a point, two of them being ${a}° and ${b}°. How many degrees is the third angle?`, `${c}°`,
        `बिंदु के चारों ओर कोणों का योग 360° होता है, तीसरा कोण = 360° - ${a}° - ${b}° = ${c}°।`,
        `Angles around a point sum to 360°, so the third angle = 360° - ${a}° - ${b}° = ${c}°.`); },
    // 8. ek bindu ke chaaron or chaar kon
    (r, d) => { const a = ri(r, 60, 65 + 3 * d), b = ri(r, 75, 80 + 3 * d),
        c = ri(r, 70, 75 + 3 * d); const e = 360 - a - b - c;
      return q(`एक बिंदु के चारों ओर चार कोणों में से तीन कोण ${a}°, ${b}° और ${c}° हैं। चौथा कोण कितने डिग्री है?`,
        `Three of the four angles around a point are ${a}°, ${b}° and ${c}°. How many degrees is the fourth angle?`, `${e}°`,
        `चौथा कोण = 360° - ${a}° - ${b}° - ${c}° = ${e}°।`,
        `Fourth angle = 360° - ${a}° - ${b}° - ${c}° = ${e}°.`); },
    // 9. sheershabhimukh kon
    (r, d) => { const a = ri(r, 40, 65 + 10 * d);
      return q(`दो रेखाएँ एक-दूसरे को काटती हैं और बना एक कोण ${a}° है। उसके ठीक सामने वाले शीर्षाभिमुख कोण का माप कितने डिग्री है?`,
        `Two lines intersect each other and one angle formed is ${a}°. What is the measure in degrees of the vertically opposite angle right across from it?`, `${a}°`,
        `शीर्षाभिमुख कोण बराबर होते हैं, इसलिए सामने वाला कोण भी ${a}° है।`,
        `Vertically opposite angles are equal, so the angle across is also ${a}°.`); },
    // 10. sheershabhimukh ke bagal wala kon
    (r, d) => { const a = ri(r, 50, 75 + 9 * d);
      return q(`दो काटती रेखाओं से बना एक कोण ${a}° है। उसके बगल में बने कोण का माप कितने डिग्री है?`,
        `One angle formed by two intersecting lines is ${a}°. What is the measure in degrees of the angle formed next to it?`, `${180 - a}°`,
        `बगल वाले कोण का योग दिए कोण के साथ 180° होता है, बगल वाला कोण = 180° - ${a}° = ${180 - a}°।`,
        `The adjacent angle sums with the given angle to 180°, so it = 180° - ${a}° = ${180 - a}°.`); },
    // 11. sangat kon (samantar rekhaen)
    (r, d) => { const a = ri(r, 55, 80 + 9 * d);
      return q(`दो समांतर रेखाओं को एक तिर्यक रेखा काटती है और बना एक संगत कोण ${a}° है। उसका संगत जोड़ीदार कोण कितने डिग्री है?`,
        `A transversal cuts two parallel lines and one corresponding angle formed is ${a}°. How many degrees is its corresponding partner angle?`, `${a}°`,
        `समांतर रेखाओं के संगत कोण बराबर होते हैं, इसलिए जोड़ीदार कोण भी ${a}° है।`,
        `Corresponding angles of parallel lines are equal, so the partner angle is also ${a}°.`); },
    // 12. ekantar antah kon
    (r, d) => { const a = ri(r, 45, 70 + 9 * d);
      return q(`समांतर रेखाओं के बीच बना एक एकांतर अंतःकोण ${a}° है। उसका एकांतर जोड़ीदार कोण कितने डिग्री है?`,
        `One alternate interior angle formed between parallel lines is ${a}°. How many degrees is its alternate partner angle?`, `${a}°`,
        `एकांतर अंतःकोण बराबर होते हैं, इसलिए जोड़ीदार कोण भी ${a}° है।`,
        `Alternate interior angles are equal, so the partner angle is also ${a}°.`); },
    // 13. ek hi or ke antah kon
    (r, d) => { const a = ri(r, 65, 90 + 9 * d);
      return q(`समांतर रेखाओं के एक ही ओर के अंतःकोणों में से एक ${a}° है। उसी ओर का दूसरा अंतःकोण कितने डिग्री है?`,
        `One of the interior angles on the same side of parallel lines is ${a}°. How many degrees is the other interior angle on the same side?`, `${180 - a}°`,
        `एक ही ओर के अंतःकोणों का योग 180° होता है, दूसरा कोण = 180° - ${a}° = ${180 - a}°।`,
        `Interior angles on the same side sum to 180°, so the other angle = 180° - ${a}° = ${180 - a}°.`); },
    // 14. ek hi or ke bahya kon
    (r, d) => { const a = ri(r, 70, 95 + 9 * d);
      return q(`तिर्यक रेखा से समांतर रेखाओं के एक ही ओर बने बाह्य कोणों में से एक ${a}° है। उसी ओर का दूसरा बाह्य कोण कितने डिग्री है?`,
        `One of the exterior angles on the same side of parallel lines cut by a transversal is ${a}°. How many degrees is the other exterior angle on the same side?`, `${180 - a}°`,
        `एक ही ओर के बाह्य कोणों का योग 180° होता है, दूसरा कोण = 180° - ${a}° = ${180 - a}°।`,
        `Exterior angles on the same side sum to 180°, so the other angle = 180° - ${a}° = ${180 - a}°.`); },
    // 15. kon samdvibhajak: poora se aadha
    (r, d) => { const a = ri(r, 25, 40 + 8 * d);
      return q(`${2 * a}° के कोण को उसका समद्विभाजक दो बराबर भागों में बाँटता है। हर भाग का कोण कितने डिग्री है?`,
        `The bisector of a ${2 * a}° angle divides it into two equal parts. How many degrees is each part?`, `${a}°`,
        `हर भाग = ${2 * a}° ÷ 2 = ${a}°।`,
        `Each part = ${2 * a}° ÷ 2 = ${a}°.`); },
    // 16. kon samdvibhajak: aadhe se poora
    (r, d) => { const a = ri(r, 30, 45 + 8 * d);
      return q(`किसी कोण के समद्विभाजक से बना हर भाग ${a}° है। पूरा कोण कितने डिग्री है?`,
        `Each part formed by the bisector of an angle is ${a}°. How many degrees is the whole angle?`, `${2 * a}°`,
        `पूरा कोण = 2 × ${a}° = ${2 * a}°।`,
        `Whole angle = 2 × ${a}° = ${2 * a}°.`); },
    // 17. samkon ke do bhaag
    (r, d) => { const a = ri(r, 20, 35 + 7 * d);
      return q(`एक समकोण को एक किरण दो भागों में बाँटती है, एक भाग ${a}° है। दूसरा भाग कितने डिग्री है?`,
        `A ray divides a right angle into two parts, one part being ${a}°. How many degrees is the other part?`, `${90 - a}°`,
        `दूसरा भाग = 90° - ${a}° = ${90 - a}°।`,
        `Other part = 90° - ${a}° = ${90 - a}°.`); },
    // 18. minute ki sui ka kon
    (r, d) => { const m = 5 * ri(r, 2, 4 + d);
      return q(`घड़ी की मिनट वाली सुई ${m} मिनट में कितने डिग्री का कोण घूमती है?`,
        `Through how many degrees does the minute hand of a clock turn in ${m} minutes?`, `${6 * m}°`,
        `मिनट की सुई 1 मिनट में 6° घूमती है, ${m} मिनट में ${m} × 6° = ${6 * m}°।`,
        `The minute hand turns 6° in 1 minute, so in ${m} minutes it turns ${m} × 6° = ${6 * m}°.`); },
    // 19. ghante ki sui ka kon
    (r) => { const h = ri(r, 1, 6);
      return q(`ठीक ${h} बजे घड़ी की घंटे वाली सुई 12 के निशान से कितने डिग्री घूम चुकी होती है?`,
        `At exactly ${h} o'clock, through how many degrees has the hour hand of a clock turned from the 12 mark?`, `${30 * h}°`,
        `घंटे की सुई 1 घंटे में 30° घूमती है, ${h} घंटे में ${h} × 30° = ${30 * h}°।`,
        `The hour hand turns 30° in 1 hour, so in ${h} hours it turns ${h} × 30° = ${30 * h}°.`); },
    // 20. samkon mod
    (r, d) => { const k = ri(r, 2, 3 + d);
      return q(`कोई व्यक्ति चलते-चलते ${k} बार समकोण पर मुड़ता है। वह कुल कितने डिग्री मुड़ा?`,
        `A person turns at a right angle ${k} times while walking. Through how many degrees did he turn in total?`, `${90 * k}°`,
        `हर समकोण मोड़ 90° का है, कुल मोड़ = ${k} × 90° = ${90 * k}°।`,
        `Each right-angle turn is 90°, so the total turn = ${k} × 90° = ${90 * k}°.`); },
    // 21. pratibart kon se chhota kon
    (r, d) => { const a = ri(r, 40, 70 + 12 * d);
      return q(`किसी बिंदु पर बना प्रतिवर्त कोण ${360 - a}° है। उसी बिंदु पर बना छोटा कोण कितने डिग्री है?`,
        `The reflex angle formed at a point is ${360 - a}°. How many degrees is the smaller angle formed at the same point?`, `${a}°`,
        `छोटा कोण = 360° - ${360 - a}° = ${a}°।`,
        `Smaller angle = 360° - ${360 - a}° = ${a}°.`); },
    // 22. chhote kon se pratibart kon
    (r, d) => { const a = ri(r, 35, 60 + 12 * d);
      return q(`किसी बिंदु पर बना छोटा कोण ${a}° है। उसी बिंदु पर बना प्रतिवर्त कोण कितने डिग्री है?`,
        `The smaller angle formed at a point is ${a}°. How many degrees is the reflex angle formed at the same point?`, `${360 - a}°`,
        `प्रतिवर्त कोण = 360° - ${a}° = ${360 - a}°।`,
        `Reflex angle = 360° - ${a}° = ${360 - a}°.`); },
    // 23. bahya kon = doorasth antahkonon ka yog
    (r, d) => { const a = ri(r, 35, 45 + 6 * d), b = ri(r, 40, 50 + 6 * d);
      return q(`त्रिभुज के दो दूरस्थ अंतःकोण ${a}° और ${b}° हैं। उनसे जुड़ा बाह्य कोण कितने डिग्री है?`,
        `The two remote interior angles of a triangle are ${a}° and ${b}°. How many degrees is the exterior angle joined to them?`, `${a + b}°`,
        `बाह्य कोण दूरस्थ अंतःकोणों के योग के बराबर होता है: ${a}° + ${b}° = ${a + b}°।`,
        `The exterior angle equals the sum of the remote interior angles: ${a}° + ${b}° = ${a + b}°.`); },
    // 24. bahya kon se dusra doorasth kon
    (r, d) => { const a = ri(r, 30, 45 + 6 * d), b = ri(r, 40, 55 + 6 * d);
      return q(`किसी बाह्य कोण का माप ${a + b}° है और एक दूरस्थ अंतःकोण ${a}° है। दूसरा दूरस्थ अंतःकोण कितने डिग्री है?`,
        `An exterior angle measures ${a + b}° and one remote interior angle is ${a}°. How many degrees is the other remote interior angle?`, `${b}°`,
        `दूसरा दूरस्थ अंतःकोण = ${a + b}° - ${a}° = ${b}°।`,
        `Other remote interior angle = ${a + b}° - ${a}° = ${b}°.`); },
    // 25. tribhuj kon anupaat: sabse bada
    (r) => { const [p, s, t] = pick(r, [[2, 3, 4], [1, 2, 3], [3, 4, 5], [2, 3, 5], [1, 3, 5], [4, 5, 6]] as const);
      const u = 180 / (p + s + t); const big = Math.max(p, s, t) * u;
      return q(`त्रिभुज के कोणों का अनुपात ${p} : ${s} : ${t} है। सबसे बड़े कोण का माप कितने डिग्री है?`,
        `The angles of a triangle are in the ratio ${p} : ${s} : ${t}. What is the measure in degrees of the largest angle?`, `${big}°`,
        `अनुपात भागों का योग ${p + s + t} है, एक भाग = 180° ÷ ${p + s + t} = ${u}°, सबसे बड़ा कोण = ${Math.max(p, s, t)} × ${u}° = ${big}°।`,
        `The ratio parts sum to ${p + s + t}, one part = 180° ÷ ${p + s + t} = ${u}°, so the largest angle = ${Math.max(p, s, t)} × ${u}° = ${big}°.`); },
    // 26. tribhuj kon x, x+a, x+b
    (r, d) => { const a = 3 * ri(r, 4, 7 + 2 * d), b = 3 * ri(r, 8, 11 + 2 * d);
      const x = (180 - a - b) / 3;
      return q(`त्रिभुज के कोण x°, (x + ${a})° और (x + ${b})° हैं। x का मान कितना है?`,
        `The angles of a triangle are x°, (x + ${a})° and (x + ${b})°. What is the value of x?`, x,
        `x + (x + ${a}) + (x + ${b}) = 180, इसलिए 3x = ${180 - a - b} और x = ${x}।`,
        `x + (x + ${a}) + (x + ${b}) = 180, so 3x = ${180 - a - b} and x = ${x}.`); },
    // 27. chaturbhuj kon anupaat: sabse chhota
    (r) => { const [p, s, t, u] = pick(r, [[2, 3, 4, 3], [1, 2, 3, 4], [3, 4, 5, 6], [2, 4, 5, 7], [4, 5, 6, 5]] as const);
      const unit = 360 / (p + s + t + u); const small = Math.min(p, s, t, u) * unit;
      return q(`चतुर्भुज के कोणों का अनुपात ${p} : ${s} : ${t} : ${u} है। सबसे छोटे कोण का माप कितने डिग्री है?`,
        `The angles of a quadrilateral are in the ratio ${p} : ${s} : ${t} : ${u}. What is the measure in degrees of the smallest angle?`, `${small}°`,
        `अनुपात भागों का योग ${p + s + t + u} है, एक भाग = 360° ÷ ${p + s + t + u} = ${unit}°, सबसे छोटा कोण = ${Math.min(p, s, t, u)} × ${unit}° = ${small}°।`,
        `The ratio parts sum to ${p + s + t + u}, one part = 360° ÷ ${p + s + t + u} = ${unit}°, so the smallest angle = ${Math.min(p, s, t, u)} × ${unit}° = ${small}°.`); },
    // 28. sangat kon samikaran
    (r, d) => { const x = ri(r, 25, 40 + 7 * d);
      return q(`समांतर रेखाओं के संगत कोण (x + ${x})° और (2x)° हैं। x का मान कितना है?`,
        `The corresponding angles of parallel lines are (x + ${x})° and (2x)°. What is the value of x?`, x,
        `संगत कोण बराबर होते हैं: x + ${x} = 2x, इसलिए x = ${x}।`,
        `Corresponding angles are equal: x + ${x} = 2x, so x = ${x}.`); },
    // 29. ek hi or ke antahkon samikaran
    (r, d) => { const x = ri(r, 35, 45 + 2 * d), a = ri(r, 10, 16 + 2 * d);
      const b = 180 - 2 * x - a;
      return q(`समांतर रेखाओं के एक ही ओर के अंतःकोण (x + ${a})° और (x + ${b})° हैं। x का मान कितना है?`,
        `The interior angles on the same side of parallel lines are (x + ${a})° and (x + ${b})°. What is the value of x?`, x,
        `दोनों का योग 180° है: (x + ${a}) + (x + ${b}) = 180, इसलिए 2x = ${2 * x} और x = ${x}।`,
        `The two angles sum to 180°: (x + ${a}) + (x + ${b}) = 180, so 2x = ${2 * x} and x = ${x}.`); },
    // 30. seedhi rekha samikaran: sabse bada kon
    (r, d) => { const a = 3 * ri(r, 3, 5 + 2 * d), b = 3 * ri(r, 7, 10 + 2 * d);
      const x = (180 - a - b) / 3;
      return q(`सीधी रेखा पर बने कोण x°, (x + ${a})° और (x + ${b})° हैं। सबसे बड़े कोण का माप कितने डिग्री है?`,
        `The angles formed on a straight line are x°, (x + ${a})° and (x + ${b})°. What is the measure in degrees of the largest angle?`, `${x + b}°`,
        `3x + ${a + b} = 180 से x = ${x}, सबसे बड़ा कोण = ${x}° + ${b}° = ${x + b}°।`,
        `From 3x + ${a + b} = 180, x = ${x}, so the largest angle = ${x}° + ${b}° = ${x + b}°.`); },
    // 31. bindu ke chaaron or anupaat wale kon
    (r) => { const [p, s, t, u] = pick(r, [[1, 2, 3, 4], [1, 3, 5, 3], [2, 3, 4, 3], [1, 2, 4, 5], [3, 4, 5, 6]] as const);
      const unit = 360 / (p + s + t + u); const big = Math.max(p, s, t, u) * unit;
      return q(`एक बिंदु के चारों ओर बने चार कोणों का अनुपात ${p} : ${s} : ${t} : ${u} है। सबसे बड़े कोण का माप कितने डिग्री है?`,
        `The four angles around a point are in the ratio ${p} : ${s} : ${t} : ${u}. What is the measure in degrees of the largest angle?`, `${big}°`,
        `अनुपात भागों का योग ${p + s + t + u} है, एक भाग = 360° ÷ ${p + s + t + u} = ${unit}°, सबसे बड़ा कोण = ${Math.max(p, s, t, u)} × ${unit}° = ${big}°।`,
        `The ratio parts sum to ${p + s + t + u}, one part = 360° ÷ ${p + s + t + u} = ${unit}°, so the largest angle = ${Math.max(p, s, t, u)} × ${unit}° = ${big}°.`); },
    // 32. purak jodi anupaat: bada kon
    (r) => { const [p, s] = pick(r, [[2, 3], [1, 2], [4, 5], [2, 7], [5, 13], [1, 5]] as const);
      const u = 90 / (p + s); const big = Math.max(p, s) * u;
      return q(`दो पूरक कोणों का अनुपात ${p} : ${s} है। बड़े कोण का माप कितने डिग्री है?`,
        `Two complementary angles are in the ratio ${p} : ${s}. What is the measure in degrees of the larger angle?`, `${big}°`,
        `एक भाग = 90° ÷ ${p + s} = ${u}°, बड़ा कोण = ${Math.max(p, s)} × ${u}° = ${big}°।`,
        `One part = 90° ÷ ${p + s} = ${u}°, so the larger angle = ${Math.max(p, s)} × ${u}° = ${big}°.`); },
    // 33. sampoorak jodi anupaat: chhota kon
    (r) => { const [p, s] = pick(r, [[2, 3], [1, 2], [4, 5], [2, 7], [5, 7], [1, 5]] as const);
      const u = 180 / (p + s); const small = Math.min(p, s) * u;
      return q(`दो संपूरक कोणों का अनुपात ${p} : ${s} है। छोटे कोण का माप कितने डिग्री है?`,
        `Two supplementary angles are in the ratio ${p} : ${s}. What is the measure in degrees of the smaller angle?`, `${small}°`,
        `एक भाग = 180° ÷ ${p + s} = ${u}°, छोटा कोण = ${Math.min(p, s)} × ${u}° = ${small}°।`,
        `One part = 180° ÷ ${p + s} = ${u}°, so the smaller angle = ${Math.min(p, s)} × ${u}° = ${small}°.`); },
    // 34. kon purak ka k guna
    (r) => { const [k, a] = pick(r, [[1, 45], [2, 60], [4, 72], [5, 75], [8, 80], [9, 81]] as const);
      return q(`कोई कोण अपने पूरक कोण का ${k} गुना है। वह कोण कितने डिग्री है?`,
        `An angle is ${k} times its complementary angle. How many degrees is that angle?`, `${a}°`,
        `कोण और पूरक का योग 90° है, पूरक = 90° ÷ ${k + 1} = ${90 - a}°, कोण = ${k} × ${90 - a}° = ${a}°।`,
        `The angle and its complement sum to 90°, complement = 90° ÷ ${k + 1} = ${90 - a}°, so the angle = ${k} × ${90 - a}° = ${a}°.`); },
    // 35. kon sampoorak ka k guna
    (r) => { const [k, a] = pick(r, [[2, 120], [3, 135], [4, 144], [5, 150], [8, 160]] as const);
      return q(`कोई कोण अपने संपूरक कोण का ${k} गुना है। वह कोण कितने डिग्री है?`,
        `An angle is ${k} times its supplementary angle. How many degrees is that angle?`, `${a}°`,
        `कोण और संपूरक का योग 180° है, संपूरक = 180° ÷ ${k + 1} = ${180 - a}°, कोण = ${k} × ${180 - a}° = ${a}°।`,
        `The angle and its supplement sum to 180°, supplement = 180° ÷ ${k + 1} = ${180 - a}°, so the angle = ${k} × ${180 - a}° = ${a}°.`); },
    // 36. kon purak se d adhik
    (r, d) => { const a = ri(r, 50, 60 + 5 * d); const diff = 2 * a - 90;
      return q(`कोई कोण अपने पूरक कोण से ${diff}° बड़ा है। वह कोण कितने डिग्री है?`,
        `An angle is ${diff}° larger than its complementary angle. How many degrees is that angle?`, `${a}°`,
        `कोण और पूरक का योग 90° और अंतर ${diff}° है, कोण = (90° + ${diff}°) ÷ 2 = ${a}°।`,
        `The angle and its complement sum to 90° and differ by ${diff}°, so the angle = (90° + ${diff}°) ÷ 2 = ${a}°.`); },
    // 37. purak aur sampoorak ka yog
    (r, d) => { const a = ri(r, 25, 40 + 8 * d);
      return q(`${a}° के पूरक कोण और संपूरक कोण का योग कितने डिग्री है?`,
        `What is the sum in degrees of the complementary angle and the supplementary angle of ${a}°?`, `${270 - 2 * a}°`,
        `पूरक = 90° - ${a}° = ${90 - a}°, संपूरक = 180° - ${a}° = ${180 - a}°, योग = ${90 - a}° + ${180 - a}° = ${270 - 2 * a}°।`,
        `Complement = 90° - ${a}° = ${90 - a}°, supplement = 180° - ${a}° = ${180 - a}°, sum = ${90 - a}° + ${180 - a}° = ${270 - 2 * a}°.`); },
    // 38. chanda (protractor) ke nishan
    (r, d) => { const a = 5 * ri(r, 2, 4 + d), b = a + 5 * ri(r, 6, 10 + 3 * d);
      return q(`चाँदे पर एक किरण ${a}° के निशान पर और दूसरी किरण ${b}° के निशान पर है। दोनों किरणों के बीच का कोण कितने डिग्री है?`,
        `On a protractor, one ray is at the ${a}° mark and another ray is at the ${b}° mark. How many degrees is the angle between the two rays?`, `${b - a}°`,
        `बीच का कोण = ${b}° - ${a}° = ${b - a}°।`,
        `Angle between them = ${b}° - ${a}° = ${b - a}°.`); },
    // 39. kagaz modkar kon aadha-aadha
    (r, d) => { const a = 4 * ri(r, 10, 16 + 5 * d);
      return q(`${a}° के कोण वाले कागज़ को दो बार आधा-आधा मोड़ा जाता है। मोड़ने के बाद बना सबसे छोटा कोण कितने डिग्री है?`,
        `A paper with a ${a}° angle is folded in half twice. How many degrees is the smallest angle formed after folding?`, `${a / 4}°`,
        `हर मोड़ कोण को आधा करता है: ${a}° ÷ 2 = ${a / 2}°, फिर ${a / 2}° ÷ 2 = ${a / 4}°।`,
        `Each fold halves the angle: ${a}° ÷ 2 = ${a / 2}°, then ${a / 2}° ÷ 2 = ${a / 4}°.`); },
    // 40. do set-square saath rakhne par
    (r) => { const a = pick(r, [30, 45, 60]); const b = a === 45 ? 60 : 45;
      return q(`एक गुनिया का ${a}° वाला कोण और दूसरी गुनिया का ${b}° वाला कोण साथ-साथ रखे जाते हैं। मिलकर बना कुल कोण कितने डिग्री है?`,
        `The ${a}° angle of one set square and the ${b}° angle of another set square are placed side by side. How many degrees is the total angle formed?`, `${a + b}°`,
        `कुल कोण = ${a}° + ${b}° = ${a + b}°।`,
        `Total angle = ${a}° + ${b}° = ${a + b}°.`); },
    // 41. seedhi (ladder) ka deewar se kon
    (r, d) => { const a = ri(r, 55, 70 + 4 * d);
      return q(`सीढ़ी ज़मीन के साथ ${a}° का कोण बनाती है। सीढ़ी दीवार के साथ कितने डिग्री का कोण बनाती है?`,
        `A ladder makes an angle of ${a}° with the ground. How many degrees is the angle the ladder makes with the wall?`, `${90 - a}°`,
        `ज़मीन और दीवार समकोण बनाते हैं, दीवार से कोण = 90° - ${a}° = ${90 - a}°।`,
        `The ground and wall form a right angle, so the angle with the wall = 90° - ${a}° = ${90 - a}°.`); },
    // 42. sampoorak jodi ka antar
    (r, d) => { const big = ri(r, 100, 120 + 8 * d); const diff = 2 * big - 180;
      return q(`दो संपूरक कोणों का अंतर ${diff}° है। बड़े कोण का माप कितने डिग्री है?`,
        `The difference between two supplementary angles is ${diff}°. What is the measure in degrees of the larger angle?`, `${big}°`,
        `योग 180° और अंतर ${diff}° है, बड़ा कोण = (180° + ${diff}°) ÷ 2 = ${big}°।`,
        `The sum is 180° and the difference is ${diff}°, so the larger angle = (180° + ${diff}°) ÷ 2 = ${big}°.`); },
    // 43. purak ka purak
    (r, d) => { const a = ri(r, 30, 45 + 7 * d);
      return q(`${a}° के पूरक कोण का पूरक कोण कितने डिग्री है?`,
        `How many degrees is the complementary angle of the complementary angle of ${a}°?`, `${a}°`,
        `${a}° का पूरक ${90 - a}° है और ${90 - a}° का पूरक 90° - ${90 - a}° = ${a}° है।`,
        `The complement of ${a}° is ${90 - a}°, and the complement of ${90 - a}° is 90° - ${90 - a}° = ${a}°.`); },
    // 44. sangat kon ke bagal wala kon
    (r, d) => { const a = ri(r, 60, 85 + 9 * d);
      return q(`समांतर रेखाओं को काटती तिर्यक रेखा से बना एक संगत कोण ${a}° है। उसी संगत कोण के ठीक बगल वाले कोण का माप कितने डिग्री है?`,
        `One corresponding angle formed by a transversal cutting parallel lines is ${a}°. What is the measure in degrees of the angle right next to that corresponding angle?`, `${180 - a}°`,
        `बगल वाला कोण सीधी रेखा पर बनता है, इसलिए माप = 180° - ${a}° = ${180 - a}°।`,
        `The neighbouring angle lies on a straight line, so its measure = 180° - ${a}° = ${180 - a}°.`); },
  ];

  // ================= SYMMETRY (44) =================
  const symmetry: TestTemplate[] = [
    // 1. varg ki sammiti rekhaen
    (r, d) => { const a = ri(r, 4, 7 + 3 * d);
      return q(`भुजा ${a} सेमी वाले वर्ग में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a square of side ${a} cm have?`, 4,
        `वर्ग में दोनों विकर्णों और भुजाओं के मध्यबिंदुओं को जोड़ने वाली दो रेखाओं समेत कुल 4 सममिति रेखाएँ होती हैं।`,
        `A square has 4 lines of symmetry in total: the two diagonals and the two lines joining midpoints of opposite sides.`); },
    // 2. aayat ki sammiti rekhaen
    (r, d) => { const l = ri(r, 8, 12 + 3 * d), w = ri(r, 3, 5 + 2 * d);
      return q(`लंबाई ${l} सेमी और चौड़ाई ${w} सेमी वाले आयत में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a rectangle ${l} cm long and ${w} cm wide have?`, 2,
        `आयत में लंबाई और चौड़ाई के बीच से जाने वाली 2 सममिति रेखाएँ होती हैं, विकर्ण सममिति रेखा नहीं होते।`,
        `A rectangle has 2 lines of symmetry through the middles of its length and width; its diagonals are not lines of symmetry.`); },
    // 3. sambahu tribhuj ki sammiti rekhaen
    (r, d) => { const a = ri(r, 5, 8 + 3 * d);
      return q(`भुजा ${a} सेमी वाले समबाहु त्रिभुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does an equilateral triangle of side ${a} cm have?`, 3,
        `समबाहु त्रिभुज के हर शीर्ष से सामने वाली भुजा के मध्यबिंदु तक एक सममिति रेखा जाती है, कुल 3 रेखाएँ।`,
        `In an equilateral triangle a line of symmetry runs from each vertex to the midpoint of the opposite side, 3 lines in total.`); },
    // 4. samdvibahu tribhuj ki sammiti rekha
    (r, d) => { const a = ri(r, 7, 10 + 3 * d), b = ri(r, 4, 6 + 2 * d);
      return q(`भुजाओं ${a} सेमी, ${a} सेमी और ${b} सेमी वाले समद्विबाहु त्रिभुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does an isosceles triangle with sides ${a} cm, ${a} cm and ${b} cm have?`, 1,
        `समद्विबाहु त्रिभुज में शीर्ष से आधार के मध्यबिंदु तक जाने वाली केवल 1 सममिति रेखा होती है।`,
        `An isosceles triangle has only 1 line of symmetry, from the vertex to the midpoint of the base.`); },
    // 5. niyamit panchbhuj ki sammiti rekhaen
    (r, d) => { const a = ri(r, 3, 5 + 2 * d);
      return q(`भुजा ${a} सेमी वाले नियमित पंचभुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a regular pentagon of side ${a} cm have?`, 5,
        `नियमित पंचभुज में हर शीर्ष से जाने वाली एक-एक करके कुल 5 सममिति रेखाएँ होती हैं।`,
        `A regular pentagon has 5 lines of symmetry, one through each vertex.`); },
    // 6. niyamit shatbhuj ki sammiti rekhaen
    (r, d) => { const a = ri(r, 2, 4 + 2 * d);
      return q(`भुजा ${a} सेमी वाले नियमित षट्भुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a regular hexagon of side ${a} cm have?`, 6,
        `नियमित षट्भुज में आमने-सामने के शीर्षों और भुजाओं से जाने वाली कुल 6 सममिति रेखाएँ होती हैं।`,
        `A regular hexagon has 6 lines of symmetry through opposite vertices and opposite sides.`); },
    // 7. niyamit n-bhuj ki sammiti rekhaen
    (r, d) => { const n = ri(r, 7, 9 + d + cap);
      return q(`नियमित ${n}-भुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a regular ${n}-gon have?`, n,
        `नियमित बहुभुज में सममिति रेखाओं की संख्या भुजाओं के बराबर होती है, इसलिए ${n} रेखाएँ।`,
        `In a regular polygon the number of lines of symmetry equals the number of sides, so ${n} lines.`); },
    // 8. samchaturbhuj ki sammiti rekhaen
    (r, d) => { const a = ri(r, 5, 8 + 3 * d);
      return q(`भुजा ${a} सेमी वाले समचतुर्भुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a rhombus of side ${a} cm have?`, 2,
        `समचतुर्भुज के दोनों विकर्ण उसकी सममिति रेखाएँ होते हैं, कुल 2 रेखाएँ।`,
        `The two diagonals of a rhombus are its lines of symmetry, 2 lines in total.`); },
    // 9. patang aakriti ki sammiti rekha
    (r, d) => { const a = ri(r, 4, 6 + 2 * d), b = ri(r, 7, 10 + 3 * d);
      return q(`पतंग आकार की आकृति की छोटी भुजाएँ ${a} सेमी और लंबी भुजाएँ ${b} सेमी हैं। इस आकृति में सममिति रेखाएँ कितनी होती हैं?`,
        `The short sides of a kite-shaped figure are ${a} cm and the long sides are ${b} cm. How many lines of symmetry does this figure have?`, 1,
        `पतंग आकार में लंबे विकर्ण के साथ जाने वाली केवल 1 सममिति रेखा होती है।`,
        `A kite shape has only 1 line of symmetry, along its long diagonal.`); },
    // 10. samantar chaturbhuj ki sammiti rekhaen
    (r, d) => { const a = ri(r, 8, 11 + 3 * d), b = ri(r, 5, 7 + 2 * d);
      return q(`भुजाओं ${a} सेमी और ${b} सेमी वाले झुके हुए समांतर चतुर्भुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a slanted parallelogram with sides ${a} cm and ${b} cm have?`, 0,
        `सामान्य झुके समांतर चतुर्भुज को किसी रेखा पर मोड़ने से दोनों आधे भाग नहीं मिलते, इसलिए सममिति रेखाएँ 0 हैं।`,
        `Folding a general slanted parallelogram along any line does not make the halves match, so it has 0 lines of symmetry.`); },
    // 11. samdvibahu samlamb ki sammiti rekha
    (r, d) => { const a = ri(r, 10, 14 + 3 * d), b = ri(r, 5, 7 + 2 * d);
      return q(`समद्विबाहु समलंब चतुर्भुज की समांतर भुजाएँ ${a} सेमी और ${b} सेमी हैं। इस आकृति में सममिति रेखाएँ कितनी होती हैं?`,
        `The parallel sides of an isosceles trapezium are ${a} cm and ${b} cm. How many lines of symmetry does this figure have?`, 1,
        `समद्विबाहु समलंब में समांतर भुजाओं के मध्यबिंदुओं से जाने वाली केवल 1 सममिति रेखा होती है।`,
        `An isosceles trapezium has only 1 line of symmetry, through the midpoints of the parallel sides.`); },
    // 12. vishambah tribhuj ki sammiti rekhaen
    (r, d) => { const [x, y, z] = pick(r, [[4, 5, 6], [5, 6, 8], [6, 7, 9], [7, 9, 11]] as const);
      const k = ri(r, 1, 1 + Math.min(d, 3));
      return q(`भुजाओं ${x * k} सेमी, ${y * k} सेमी और ${z * k} सेमी वाले विषमबाहु त्रिभुज में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a scalene triangle with sides ${x * k} cm, ${y * k} cm and ${z * k} cm have?`, 0,
        `विषमबाहु त्रिभुज की तीनों भुजाएँ अलग-अलग हैं, इसलिए कोई सममिति रेखा नहीं होती, संख्या 0 है।`,
        `All three sides of a scalene triangle are different, so it has no line of symmetry, the number is 0.`); },
    // 13. vritt ki sammiti rekhaen
    (r, d) => { const rad = ri(r, 3, 5 + 3 * d);
      return q(`त्रिज्या ${rad} सेमी वाले वृत्त में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a circle of radius ${rad} cm have?`, "असंख्य",
        `केंद्र से जाने वाली हर रेखा वृत्त की सममिति रेखा होती है, इसलिए सममिति रेखाएँ असंख्य होती हैं।`,
        `Every line through the centre is a line of symmetry of a circle, so the lines of symmetry are countless.`); },
    // 14. ardhvritt ki sammiti rekha
    (r, d) => { const rad = ri(r, 4, 6 + 3 * d);
      return q(`त्रिज्या ${rad} सेमी वाले अर्धवृत्त में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does a semicircle of radius ${rad} cm have?`, 1,
        `अर्धवृत्त में व्यास के मध्यबिंदु से लंबवत जाने वाली केवल 1 सममिति रेखा होती है।`,
        `A semicircle has only 1 line of symmetry, perpendicular to the diameter at its midpoint.`); },
    // 15. ek akshar ki sammiti rekhaen
    (r) => { const [ch, n] = pick(r, [["A", 1], ["C", 1], ["D", 1], ["E", 1],
        ["H", 2], ["I", 2], ["X", 2], ["T", 1], ["M", 1], ["W", 1],
        ["U", 1], ["V", 1], ["Y", 1]] as const);
      return q(`अंग्रेज़ी के बड़े अक्षर ${ch} में सममिति रेखाएँ कितनी होती हैं?`,
        `How many lines of symmetry does the capital English letter ${ch} have?`, n,
        `अक्षर ${ch} को मोड़कर जाँचने पर सममिति रेखाएँ ${n} मिलती हैं।`,
        `Folding the letter ${ch} to check gives ${n} line${n === 1 ? "" : "s"} of symmetry.`); },
    // 16. khadi sammiti wale aksharon ki ginti
    (r) => { const [s, n] = pick(r, [["AHOT", 4], ["BCDE", 0], ["MUVW", 4],
        ["FGJL", 0], ["HIXO", 4], ["KPRS", 0]] as const);
      return q(`अक्षरों ${s.split("").join(", ")} में से कितने अक्षरों में खड़ी सममिति रेखा होती है?`,
        `Among the letters ${s.split("").join(", ")}, how many letters have a vertical line of symmetry?`, n,
        `हर अक्षर को बीच से खड़ी रेखा पर मोड़कर जाँचने से खड़ी सममिति वाले अक्षर ${n} मिलते हैं।`,
        `Folding each letter along a vertical line through its middle shows ${n} letters with vertical symmetry.`); },
    // 17. leti sammiti wale aksharon ki ginti
    (r) => { const [s, n] = pick(r, [["BCDE", 4], ["AHOT", 2], ["KXIO", 4],
        ["MUVW", 0], ["HIOX", 4], ["FGJL", 0]] as const);
      return q(`अक्षरों ${s.split("").join(", ")} में से कितने अक्षरों में लेटी हुई सममिति रेखा होती है?`,
        `Among the letters ${s.split("").join(", ")}, how many letters have a horizontal line of symmetry?`, n,
        `हर अक्षर को बीच से लेटी रेखा पर मोड़कर जाँचने से लेटी सममिति वाले अक्षर ${n} मिलते हैं।`,
        `Folding each letter along a horizontal line through its middle shows ${n} letters with horizontal symmetry.`); },
    // 18. bina sammiti wale aksharon ki ginti
    (r) => { const [s, n] = pick(r, [["FGJL", 4], ["AHOT", 0], ["PQRS", 4],
        ["BCDE", 0], ["JLNZ", 4]] as const);
      return q(`अक्षरों ${s.split("").join(", ")} में से कितने अक्षरों में कोई सममिति रेखा नहीं होती?`,
        `Among the letters ${s.split("").join(", ")}, how many letters have no line of symmetry?`, n,
        `हर अक्षर को खड़ी और लेटी दोनों रेखाओं पर मोड़कर जाँचने से बिना सममिति वाले अक्षर ${n} मिलते हैं।`,
        `Checking each letter by folding along vertical and horizontal lines shows ${n} letters with no symmetry.`); },
    // 19. darpan me akshar
    (r) => { const [a, b] = pick(r, [["b", "d"], ["d", "b"], ["p", "q"], ["q", "p"]] as const);
      return q(`छोटे अक्षर ${a} का दर्पण प्रतिबिंब किस अक्षर जैसा दिखता है?`,
        `The mirror image of the small letter ${a} looks like which letter?`, b,
        `दर्पण में बायाँ-दायाँ बदल जाता है, इसलिए ${a} का प्रतिबिंब ${b} जैसा दिखता है।`,
        `Left and right swap in a mirror, so the image of ${a} looks like ${b}.`); },
    // 20. khadi darpan rekha x=a me pratibimb
    (r, d) => { const a = ri(r, 6, 9 + 2 * d), x = ri(r, 1, 4 + d),
        y = ri(r, 2, 5 + 2 * d);
      return q(`बिंदु ${pt(x, y)} का खड़ी दर्पण रेखा x = ${a} में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the vertical mirror line x = ${a}?`, pt(2 * a - x, y),
        `प्रतिबिंब का x-निर्देशांक = 2 × ${a} - ${x} = ${2 * a - x} और y-निर्देशांक वही ${y} रहता है, प्रतिबिंब ${pt(2 * a - x, y)} है।`,
        `The x-coordinate of the image = 2 × ${a} - ${x} = ${2 * a - x} and the y-coordinate stays ${y}, so the image is ${pt(2 * a - x, y)}.`); },
    // 21. leti darpan rekha y=b me pratibimb
    (r, d) => { const b = ri(r, 6, 9 + 2 * d), x = ri(r, 2, 5 + 2 * d),
        y = ri(r, 1, 4 + d);
      return q(`बिंदु ${pt(x, y)} का लेटी दर्पण रेखा y = ${b} में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the horizontal mirror line y = ${b}?`, pt(x, 2 * b - y),
        `प्रतिबिंब का y-निर्देशांक = 2 × ${b} - ${y} = ${2 * b - y} और x-निर्देशांक वही ${x} रहता है, प्रतिबिंब ${pt(x, 2 * b - y)} है।`,
        `The y-coordinate of the image = 2 × ${b} - ${y} = ${2 * b - y} and the x-coordinate stays ${x}, so the image is ${pt(x, 2 * b - y)}.`); },
    // 22. x-aksh me pratibimb (chhoti class me samanantar rekha)
    (r, d) => { const x = ri(r, 2, 5 + 2 * d), y = ri(r, 3, 6 + 2 * d);
      if (neg) return q(`बिंदु ${pt(x, y)} का x-अक्ष में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the x-axis?`, pt(x, -y),
        `x-अक्ष में प्रतिबिंब से y-निर्देशांक का चिह्न बदलता है, प्रतिबिंब ${pt(x, -y)} है।`,
        `Reflection in the x-axis changes the sign of the y-coordinate, so the image is ${pt(x, -y)}.`);
      const b = y + ri(r, 2, 4 + d);
      return q(`बिंदु ${pt(x, y)} का x-अक्ष के समांतर दर्पण रेखा y = ${b} में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the mirror line y = ${b} parallel to the x-axis?`, pt(x, 2 * b - y),
        `प्रतिबिंब का y-निर्देशांक = 2 × ${b} - ${y} = ${2 * b - y}, प्रतिबिंब ${pt(x, 2 * b - y)} है।`,
        `The y-coordinate of the image = 2 × ${b} - ${y} = ${2 * b - y}, so the image is ${pt(x, 2 * b - y)}.`); },
    // 23. y-aksh me pratibimb (chhoti class me samanantar rekha)
    (r, d) => { const x = ri(r, 3, 6 + 2 * d), y = ri(r, 2, 5 + 2 * d);
      if (neg) return q(`बिंदु ${pt(x, y)} का y-अक्ष में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the y-axis?`, pt(-x, y),
        `y-अक्ष में प्रतिबिंब से x-निर्देशांक का चिह्न बदलता है, प्रतिबिंब ${pt(-x, y)} है।`,
        `Reflection in the y-axis changes the sign of the x-coordinate, so the image is ${pt(-x, y)}.`);
      const a = x + ri(r, 2, 4 + d);
      return q(`बिंदु ${pt(x, y)} का y-अक्ष के समांतर दर्पण रेखा x = ${a} में प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of the point ${pt(x, y)} in the mirror line x = ${a} parallel to the y-axis?`, pt(2 * a - x, y),
        `प्रतिबिंब का x-निर्देशांक = 2 × ${a} - ${x} = ${2 * a - x}, प्रतिबिंब ${pt(2 * a - x, y)} है।`,
        `The x-coordinate of the image = 2 × ${a} - ${x} = ${2 * a - x}, so the image is ${pt(2 * a - x, y)}.`); },
    // 24. ek baar moda kagaz, chhed
    (r, d) => { const k = ri(r, 2, 4 + 2 * d);
      return q(`कागज़ को बीच से एक बार मोड़कर उसमें ${k} छेद किए जाते हैं। कागज़ खोलने पर छेद कुल कितने दिखेंगे?`,
        `A paper is folded once in the middle and ${k} holes are punched in it. How many holes will be seen in total when the paper is opened?`, 2 * k,
        `मोड़े कागज़ की दो परतों में छेद होता है, खोलने पर छेद = 2 × ${k} = ${2 * k}।`,
        `The punch passes through two layers of the folded paper, so on opening the holes = 2 × ${k} = ${2 * k}.`); },
    // 25. do baar moda kagaz, chhed
    (r, d) => { const k = ri(r, 1, 2 + d);
      return q(`कागज़ को दो बार मोड़कर चार परतें बनाई जाती हैं और उसमें ${k} छेद किए जाते हैं। कागज़ खोलने पर छेद कुल कितने दिखेंगे?`,
        `A paper is folded twice to make four layers and ${k} holes are punched in it. How many holes will be seen in total when the paper is opened?`, 4 * k,
        `चारों परतों में छेद होता है, खोलने पर छेद = 4 × ${k} = ${4 * k}।`,
        `The punch passes through all four layers, so on opening the holes = 4 × ${k} = ${4 * k}.`); },
    // 26. ghurnan sammiti ka kram (ni yamit n-bhuj)
    (r, d) => { const n = ri(r, 5, 7 + d + cap);
      return q(`नियमित ${n}-भुज की घूर्णन सममिति का क्रम कितना है?`,
        `What is the order of rotational symmetry of a regular ${n}-gon?`, n,
        `नियमित बहुभुज एक पूरे चक्कर में भुजाओं की संख्या के बराबर बार अपने जैसा दिखता है, क्रम ${n} है।`,
        `A regular polygon looks the same as many times in one full turn as it has sides, so the order is ${n}.`); },
    // 27. ghurnan ka sabse chhota kon
    (r) => { const n = pick(r, [3, 4, 5, 6, 8, 9, 10, 12]);
      return q(`नियमित ${n}-भुज को केंद्र पर घुमाने से वह सबसे पहले कितने डिग्री घूमने पर फिर अपने जैसा दिखता है?`,
        `When a regular ${n}-gon is turned about its centre, after turning through how many degrees does it first look the same again?`, `${360 / n}°`,
        `पूरा चक्कर 360° है और आकृति ${n} बार अपने जैसी दिखती है, सबसे छोटा घूर्णन कोण = 360° ÷ ${n} = ${360 / n}°।`,
        `A full turn is 360° and the figure looks the same ${n} times, so the smallest turning angle = 360° ÷ ${n} = ${360 / n}°.`); },
    // 28. varg ki ghurnan sammiti ka kram
    (r, d) => { const a = ri(r, 5, 8 + 3 * d);
      return q(`भुजा ${a} सेमी वाले वर्ग की घूर्णन सममिति का क्रम कितना है?`,
        `What is the order of rotational symmetry of a square of side ${a} cm?`, 4,
        `वर्ग एक पूरे चक्कर में 4 बार अपने जैसा दिखता है, इसलिए घूर्णन सममिति का क्रम 4 है।`,
        `A square looks the same 4 times in one full turn, so the order of rotational symmetry is 4.`); },
    // 29. aayat ka ghurnan kon
    (r, d) => { const l = ri(r, 9, 13 + 3 * d), w = ri(r, 4, 6 + 2 * d);
      return q(`लंबाई ${l} सेमी और चौड़ाई ${w} सेमी वाले आयत को केंद्र पर घुमाने से वह सबसे पहले कितने डिग्री घूमने पर फिर अपने जैसा दिखता है?`,
        `When a rectangle ${l} cm long and ${w} cm wide is turned about its centre, after turning through how many degrees does it first look the same again?`, "180°",
        `आयत आधा चक्कर घूमने पर अपने जैसा दिखता है, आधा चक्कर = 360° ÷ 2 = 180°।`,
        `A rectangle looks the same after half a turn, and half a turn = 360° ÷ 2 = 180°.`); },
    // 30. sambahu tribhuj ka ghurnan kon
    (r, d) => { const a = ri(r, 6, 9 + 3 * d);
      return q(`भुजा ${a} सेमी वाले समबाहु त्रिभुज को केंद्र पर घुमाने से वह सबसे पहले कितने डिग्री घूमने पर फिर अपने जैसा दिखता है?`,
        `When an equilateral triangle of side ${a} cm is turned about its centre, after turning through how many degrees does it first look the same again?`, "120°",
        `समबाहु त्रिभुज एक चक्कर में 3 बार अपने जैसा दिखता है, सबसे छोटा घूर्णन कोण = 360° ÷ 3 = 120°।`,
        `An equilateral triangle looks the same 3 times in one turn, so the smallest turning angle = 360° ÷ 3 = 120°.`); },
    // 31. vastu aur pratibimb ke beech doori
    (r, d) => { const dist = ri(r, 4, 7 + 3 * d);
      return q(`कोई वस्तु समतल दर्पण से ${dist} सेमी दूर रखी है। वस्तु और उसके प्रतिबिंब के बीच की दूरी कितने सेमी है?`,
        `An object is placed ${dist} cm away from a plane mirror. How many cm is the distance between the object and its image?`, 2 * dist,
        `प्रतिबिंब दर्पण के पीछे उतनी ही दूर बनता है, इसलिए बीच की दूरी = ${dist} + ${dist} = ${2 * dist} सेमी।`,
        `The image forms the same distance behind the mirror, so the distance between them = ${dist} + ${dist} = ${2 * dist} cm.`); },
    // 32. pratibimb doori se vastu ki doori
    (r, d) => { const dist = ri(r, 5, 8 + 3 * d);
      return q(`वस्तु और समतल दर्पण में बने उसके प्रतिबिंब के बीच की दूरी ${2 * dist} सेमी है। वस्तु दर्पण से कितने सेमी दूर है?`,
        `The distance between an object and its image in a plane mirror is ${2 * dist} cm. How many cm away from the mirror is the object?`, dist,
        `दर्पण बीच में होता है, वस्तु की दूरी = ${2 * dist} ÷ 2 = ${dist} सेमी।`,
        `The mirror lies midway, so the object's distance = ${2 * dist} ÷ 2 = ${dist} cm.`); },
    // 33. do darpanon ke beech pratibimb ginti
    (r) => { const th = pick(r, [30, 40, 45, 60, 72, 90, 120]);
      return q(`दो समतल दर्पण एक-दूसरे से ${th}° के कोण पर रखे हैं और उनके बीच एक वस्तु है। वस्तु के प्रतिबिंब कुल कितने बनेंगे?`,
        `Two plane mirrors are placed at an angle of ${th}° to each other with an object between them. How many images of the object will be formed in total?`, 360 / th - 1,
        `360° ÷ ${th}° = ${360 / th} होता है, इसमें से 1 घटाने पर प्रतिबिंब ${360 / th - 1} बनते हैं।`,
        `360° ÷ ${th}° = ${360 / th}, and subtracting 1 from this gives ${360 / th - 1} images.`); },
    // 34. kaleidoscope ke darpan
    (r) => { const th = pick(r, [36, 45, 60, 90]);
      return q(`बहुरूपदर्शी (कैलाइडोस्कोप) में दो दर्पण ${th}° के कोण पर लगे हैं। अंदर रखे रंगीन टुकड़े के प्रतिबिंब कुल कितने बनेंगे?`,
        `In a kaleidoscope, two mirrors are fixed at an angle of ${th}°. How many images in total will be formed of a coloured piece placed inside?`, 360 / th - 1,
        `360° ÷ ${th}° = ${360 / th} होता है, इसमें से 1 घटाने पर प्रतिबिंब ${360 / th - 1} बनते हैं।`,
        `360° ÷ ${th}° = ${360 / th}, and subtracting 1 from this gives ${360 / th - 1} images.`); },
    // 35. akshar pattern sammiti
    (r) => { const [a, b, c] = pick(r, [["P", "Q", "R"], ["M", "N", "O"],
        ["X", "Y", "Z"], ["A", "B", "C"]] as const);
      return q(`सममित पैटर्न ${a} ${b} ${c} ${b} ? में ? की जगह कौन-सा अक्षर आएगा?`,
        `In the symmetric pattern ${a} ${b} ${c} ${b} ?, which letter will come in place of the question mark?`, a,
        `पैटर्न बीच वाले अक्षर ${c} के दोनों ओर एक जैसा है, इसलिए ? की जगह पहला अक्षर ${a} आएगा।`,
        `The pattern is the same on both sides of the middle letter ${c}, so the first letter ${a} comes in place of ?.`);
    },
    // 36. ank pattern sammiti
    (r, d) => { const a = ri(r, 2, 4 + d), b = a + ri(r, 2, 4 + d),
        c = b + ri(r, 2, 4 + d);
      return q(`संख्याओं का सममित क्रम ${a}, ${b}, ${c}, ${b}, ? है। ? की जगह कौन-सी संख्या आएगी?`,
        `The symmetric sequence of numbers is ${a}, ${b}, ${c}, ${b}, ?. Which number will come in place of the question mark?`, a,
        `क्रम बीच वाली संख्या ${c} के दोनों ओर एक जैसा है, इसलिए ? की जगह पहली संख्या ${a} आएगी।`,
        `The sequence is the same on both sides of the middle number ${c}, so the first number ${a} comes in place of ?.`);
    },
    // 37. aadhi rangoli se poori rangoli
    (r, d) => { const k = ri(r, 6, 10 + 4 * d);
      return q(`रंगोली के आधे भाग में ${k} रंगीन टाइलें लगी हैं और पूरी रंगोली सममित है। पूरी रंगोली में टाइलें कुल कितनी हैं?`,
        `Half of a rangoli design has ${k} coloured tiles and the whole rangoli is symmetric. How many tiles are there in the whole rangoli in total?`, 2 * k,
        `दूसरे आधे भाग में भी उतनी ही टाइलें हैं, कुल टाइलें = 2 × ${k} = ${2 * k}।`,
        `The other half has the same number of tiles, so total tiles = 2 × ${k} = ${2 * k}.`); },
    // 38. rangoli ke barabar bhaag ka kon
    (r) => { const n = pick(r, [4, 5, 6, 8, 9, 10, 12]);
      return q(`गोल रंगोली को केंद्र से ${n} बराबर सममित भागों में बाँटा गया है। हर भाग का केंद्रीय कोण कितने डिग्री है?`,
        `A round rangoli is divided from the centre into ${n} equal symmetric parts. How many degrees is the central angle of each part?`, `${360 / n}°`,
        `पूरा चक्कर 360° है, हर भाग का कोण = 360° ÷ ${n} = ${360 / n}°।`,
        `A full turn is 360°, so the angle of each part = 360° ÷ ${n} = ${360 / n}°.`); },
    // 39. sammiti rekhaon se bhujaen
    (r, d) => { const n = ri(r, 6, 8 + d + cap);
      return q(`किसी नियमित बहुभुज में सममिति रेखाएँ ${n} हैं। बहुभुज की भुजाएँ कितनी हैं?`,
        `A regular polygon has ${n} lines of symmetry. How many sides does the polygon have?`, n,
        `नियमित बहुभुज में भुजाओं की संख्या सममिति रेखाओं के बराबर होती है, इसलिए भुजाएँ ${n} हैं।`,
        `In a regular polygon the number of sides equals the number of lines of symmetry, so there are ${n} sides.`); },
    // 40. aayat kagaz aadha modna
    (r, d) => { const l = 2 * ri(r, 7, 10 + 3 * d), w = ri(r, 5, 8 + 2 * d);
      return q(`${l} सेमी लंबे और ${w} सेमी चौड़े आयताकार कागज़ को लंबाई के बीच से मोड़ा जाता है। मोड़े हुए भाग की लंबाई कितने सेमी रह जाती है?`,
        `A rectangular paper ${l} cm long and ${w} cm wide is folded at the middle of its length. How many cm is the length of the folded part?`, l / 2,
        `मोड़ने से लंबाई आधी रह जाती है: ${l} ÷ 2 = ${l / 2} सेमी।`,
        `Folding halves the length: ${l} ÷ 2 = ${l / 2} cm.`); },
    // 41. pratibimb se darpan rekha ki jagah
    (r, d) => { const a = ri(r, 6, 9 + 2 * d), x = ri(r, 1, 4 + d),
        y = ri(r, 2, 5 + 2 * d);
      return q(`बिंदु ${pt(x, y)} का खड़ी दर्पण रेखा में प्रतिबिंब ${pt(2 * a - x, y)} है। दर्पण रेखा x = कितने पर है?`,
        `The image of the point ${pt(x, y)} in a vertical mirror line is ${pt(2 * a - x, y)}. At x equal to what number is the mirror line?`, a,
        `दर्पण रेखा बिंदु और प्रतिबिंब के ठीक बीच में होती है: (${x} + ${2 * a - x}) ÷ 2 = ${a}, इसलिए रेखा x = ${a} पर है।`,
        `The mirror line lies exactly midway between the point and its image: (${x} + ${2 * a - x}) ÷ 2 = ${a}, so the line is at x = ${a}.`); },
    // 42. varg-aayat ki kul sammiti rekhaen
    (r, d) => { const a = ri(r, 1, 2 + d), b = ri(r, 1, 2 + d);
      return q(`${a} वर्गाकार और ${b} आयताकार कार्ड रखे हैं। सभी कार्डों की सममिति रेखाएँ कुल कितनी हैं?`,
        `${a} square cards and ${b} rectangular cards are placed. How many lines of symmetry do all the cards have in total?`, 4 * a + 2 * b,
        `हर वर्ग की 4 और हर आयत की 2 सममिति रेखाएँ होती हैं, कुल = 4 × ${a} + 2 × ${b} = ${4 * a + 2 * b}।`,
        `Each square has 4 and each rectangle has 2 lines of symmetry, total = 4 × ${a} + 2 × ${b} = ${4 * a + 2 * b}.`); },
    // 43. shabd ke aksharon me khadi sammiti
    (r) => { const [s, n] = pick(r, [["MOM", 3], ["WOW", 3], ["TOT", 3],
        ["MAMA", 4], ["BOB", 1], ["DAD", 1]] as const);
      return q(`शब्द ${s} के अक्षरों में से कितने अक्षरों में खड़ी सममिति रेखा होती है?`,
        `Among the letters of the word ${s}, how many letters have a vertical line of symmetry?`, n,
        `शब्द ${s} के हर अक्षर को खड़ी रेखा पर मोड़कर जाँचने से खड़ी सममिति वाले अक्षर ${n} मिलते हैं।`,
        `Folding each letter of the word ${s} along a vertical line shows ${n} letters with vertical symmetry.`); },
    // 44. ankon me khadi sammiti
    (r) => { const [s, n] = pick(r, [["808", 3], ["303", 1], ["888", 3],
        ["300", 2], ["080", 3]] as const);
      return q(`अंकों ${s.split("").join(", ")} में से कितने अंकों में खड़ी सममिति रेखा होती है?`,
        `Among the digits ${s.split("").join(", ")}, how many digits have a vertical line of symmetry?`, n,
        `अंक 0 और 8 में खड़ी सममिति होती है, अंक 3 में नहीं, इसलिए ऐसे अंक ${n} हैं।`,
        `Digits 0 and 8 have vertical symmetry, digit 3 does not, so there are ${n} such digits.`); },
  ];

  // ================= COORD (44) =================
  // Chhoti class (cls < 7) me saare nirdeshank dhanatmak rahenge;
  // rinatmak sirf cls >= 7 par aayega.
  const coord: TestTemplate[] = [
    // 1. bhuj (x-nirdeshank)
    (r, d) => { const x = ri(r, 3, 7 + 3 * d), y = ri(r, 2, 6 + 3 * d);
      return q(`बिंदु ${pt(x, y)} का भुज (x-निर्देशांक) कितना है?`,
        `What is the abscissa (x-coordinate) of the point ${pt(x, y)}?`, x,
        `बिंदु ${pt(x, y)} में पहला निर्देशांक भुज होता है, भुज = ${x}।`,
        `In the point ${pt(x, y)} the first coordinate is the abscissa, abscissa = ${x}.`); },
    // 2. koti (y-nirdeshank)
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 3, 8 + 3 * d);
      return q(`बिंदु ${pt(x, y)} की कोटि (y-निर्देशांक) कितनी है?`,
        `What is the ordinate (y-coordinate) of the point ${pt(x, y)}?`, y,
        `बिंदु ${pt(x, y)} में दूसरा निर्देशांक कोटि होती है, कोटि = ${y}।`,
        `In the point ${pt(x, y)} the second coordinate is the ordinate, ordinate = ${y}.`); },
    // 3. chaturthansh sankhya
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 3, 7 + 3 * d);
      const [px, py, quad] = neg
        ? pick(r, [[x, y, 1], [-x, y, 2], [-x, -y, 3], [x, -y, 4]] as const)
        : [x, y, 1] as const;
      return q(`बिंदु ${pt(px, py)} के चतुर्थांश की संख्या कितनी है?`,
        `What is the number of the quadrant of the point ${pt(px, py)}?`, quad,
        `बिंदु ${pt(px, py)} के निर्देशांकों के चिह्नों से वह चतुर्थांश ${quad} में है।`,
        `From the signs of the coordinates of ${pt(px, py)}, it lies in quadrant ${quad}.`); },
    // 4. x-aksh par bindu ki koti
    (r, d) => { const x = ri(r, 4, 9 + 4 * d);
      return q(`बिंदु ${pt(x, 0)} x-अक्ष पर स्थित है। इस बिंदु की कोटि कितनी है?`,
        `The point ${pt(x, 0)} lies on the x-axis. What is the ordinate of this point?`, 0,
        `x-अक्ष पर स्थित हर बिंदु की कोटि 0 होती है।`,
        `The ordinate of every point on the x-axis is 0.`); },
    // 5. y-aksh par bindu ka bhuj
    (r, d) => { const y = ri(r, 4, 9 + 4 * d);
      return q(`बिंदु ${pt(0, y)} y-अक्ष पर स्थित है। इस बिंदु का भुज कितना है?`,
        `The point ${pt(0, y)} lies on the y-axis. What is the abscissa of this point?`, 0,
        `y-अक्ष पर स्थित हर बिंदु का भुज 0 होता है।`,
        `The abscissa of every point on the y-axis is 0.`); },
    // 6. x-aksh se doori
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 3, 8 + 3 * d);
      const py = neg && r() < 0.5 ? -y : y;
      return q(`बिंदु ${pt(x, py)} की x-अक्ष से दूरी कितने इकाई है?`,
        `How many units is the distance of the point ${pt(x, py)} from the x-axis?`, y,
        `x-अक्ष से दूरी कोटि के निरपेक्ष मान के बराबर होती है, दूरी = ${y} इकाई।`,
        `The distance from the x-axis equals the absolute value of the ordinate, distance = ${y} units.`); },
    // 7. y-aksh se doori
    (r, d) => { const x = ri(r, 3, 8 + 3 * d), y = ri(r, 2, 6 + 3 * d);
      const px = neg && r() < 0.5 ? -x : x;
      return q(`बिंदु ${pt(px, y)} की y-अक्ष से दूरी कितने इकाई है?`,
        `How many units is the distance of the point ${pt(px, y)} from the y-axis?`, x,
        `y-अक्ष से दूरी भुज के निरपेक्ष मान के बराबर होती है, दूरी = ${x} इकाई।`,
        `The distance from the y-axis equals the absolute value of the abscissa, distance = ${x} units.`); },
    // 8. kshaitij doori
    (r, d) => { const x1 = ri(r, 1, 4 + 2 * d), gap = ri(r, 3, 6 + 3 * d),
        y = ri(r, 2, 6 + 3 * d);
      return q(`बिंदुओं ${pt(x1, y)} और ${pt(x1 + gap, y)} के बीच की दूरी कितने इकाई है?`,
        `How many units is the distance between the points ${pt(x1, y)} and ${pt(x1 + gap, y)}?`, gap,
        `दोनों बिंदुओं की कोटि एक ही है, दूरी = ${x1 + gap} - ${x1} = ${gap} इकाई।`,
        `Both points have the same ordinate, so distance = ${x1 + gap} - ${x1} = ${gap} units.`); },
    // 9. khadi doori
    (r, d) => { const y1 = ri(r, 1, 4 + 2 * d), gap = ri(r, 3, 6 + 3 * d),
        x = ri(r, 2, 6 + 3 * d);
      return q(`बिंदुओं ${pt(x, y1)} और ${pt(x, y1 + gap)} को जोड़ने वाले खड़े रेखाखंड की लंबाई कितने इकाई है?`,
        `How many units is the length of the vertical line segment joining the points ${pt(x, y1)} and ${pt(x, y1 + gap)}?`, gap,
        `दोनों बिंदुओं का भुज एक ही है, दूरी = ${y1 + gap} - ${y1} = ${gap} इकाई।`,
        `Both points have the same abscissa, so distance = ${y1 + gap} - ${y1} = ${gap} units.`); },
    // 10. madhyabindu ka bhuj
    (r, d) => { const mx = ri(r, 7, 10 + 3 * d), t = ri(r, 2, Math.min(4 + d, mx - 2)),
        y1 = ri(r, 1, 5 + 2 * d), y2 = ri(r, 2, 7 + 2 * d);
      return q(`बिंदुओं ${pt(mx - t, y1)} और ${pt(mx + t, y2)} को जोड़ने वाले रेखाखंड के मध्यबिंदु का भुज कितना है?`,
        `What is the abscissa of the midpoint of the line segment joining the points ${pt(mx - t, y1)} and ${pt(mx + t, y2)}?`, mx,
        `मध्यबिंदु का भुज = (${mx - t} + ${mx + t}) ÷ 2 = ${mx}।`,
        `Abscissa of the midpoint = (${mx - t} + ${mx + t}) ÷ 2 = ${mx}.`); },
    // 11. madhyabindu ki koti
    (r, d) => { const my = ri(r, 7, 10 + 3 * d), t = ri(r, 2, Math.min(4 + d, my - 2)),
        x1 = ri(r, 1, 5 + 2 * d), x2 = ri(r, 2, 7 + 2 * d);
      return q(`बिंदुओं ${pt(x1, my - t)} और ${pt(x2, my + t)} को जोड़ने वाले रेखाखंड के मध्यबिंदु की कोटि कितनी है?`,
        `What is the ordinate of the midpoint of the line segment joining the points ${pt(x1, my - t)} and ${pt(x2, my + t)}?`, my,
        `मध्यबिंदु की कोटि = (${my - t} + ${my + t}) ÷ 2 = ${my}।`,
        `Ordinate of the midpoint = (${my - t} + ${my + t}) ÷ 2 = ${my}.`); },
    // 12. madhyabindu (joda)
    (r, d) => { const mx = ri(r, 7, 10 + 3 * d), my = ri(r, 6, 9 + 3 * d),
        tx = ri(r, 2, Math.min(4 + d, mx - 2)), ty = ri(r, 1, Math.min(3 + d, my - 2));
      return q(`बिंदुओं ${pt(mx - tx, my - ty)} और ${pt(mx + tx, my + ty)} का मध्यबिंदु कौन-सा है?`,
        `What is the midpoint of the points ${pt(mx - tx, my - ty)} and ${pt(mx + tx, my + ty)}?`, pt(mx, my),
        `मध्यबिंदु = ((${mx - tx} + ${mx + tx}) ÷ 2, (${my - ty} + ${my + ty}) ÷ 2) = ${pt(mx, my)}।`,
        `Midpoint = ((${mx - tx} + ${mx + tx}) ÷ 2, (${my - ty} + ${my + ty}) ÷ 2) = ${pt(mx, my)}.`); },
    // 13. madhyabindu se dusra sira (bhuj)
    (r, d) => { const mx = ri(r, 6, 10 + 3 * d), x1 = ri(r, 1, 4 + 2 * d),
        y1 = ri(r, 2, 6 + 2 * d);
      return q(`रेखाखंड का एक सिरा ${pt(x1, y1)} है और मध्यबिंदु का भुज ${mx} है। दूसरे सिरे का भुज कितना है?`,
        `One end of a line segment is ${pt(x1, y1)} and the abscissa of its midpoint is ${mx}. What is the abscissa of the other end?`, 2 * mx - x1,
        `दूसरे सिरे का भुज = 2 × ${mx} - ${x1} = ${2 * mx - x1}।`,
        `Abscissa of the other end = 2 × ${mx} - ${x1} = ${2 * mx - x1}.`); },
    // 14. moolbindu se doori
    (r, d) => { const [x, y, dist] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13],
        [8, 15, 17], [9, 12, 15], [12, 16, 20]] as const);
      const px = neg && r() < 0.5 ? -x : x;
      return q(`बिंदु ${pt(px, y)} की मूलबिंदु से दूरी कितने इकाई है?`,
        `How many units is the distance of the point ${pt(px, y)} from the origin?`, dist,
        `दूरी का वर्ग = ${x}² + ${y}² = ${x * x + y * y} = ${dist}², इसलिए दूरी = ${dist} इकाई।`,
        `Square of the distance = ${x}² + ${y}² = ${x * x + y * y} = ${dist}², so the distance = ${dist} units.`); },
    // 15. do binduon ke beech doori (tiryak)
    (r) => { const [dx, dy, dist] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13],
        [9, 12, 15]] as const);
      const x1 = ri(r, 1, 5), y1 = ri(r, 1, 5);
      return q(`बिंदुओं ${pt(x1, y1)} और ${pt(x1 + dx, y1 + dy)} के बीच की सीधी दूरी कितने इकाई है?`,
        `How many units is the straight distance between the points ${pt(x1, y1)} and ${pt(x1 + dx, y1 + dy)}?`, dist,
        `भुजों का अंतर ${dx} और कोटियों का अंतर ${dy} है, दूरी का वर्ग = ${dx}² + ${dy}² = ${dist * dist} = ${dist}², दूरी = ${dist} इकाई।`,
        `The abscissae differ by ${dx} and the ordinates by ${dy}, square of distance = ${dx}² + ${dy}² = ${dist * dist} = ${dist}², so distance = ${dist} units.`); },
    // 16. daayein khisakne par naya bhuj
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 2, 6 + 3 * d),
        k = ri(r, 3, 6 + 3 * d);
      return q(`बिंदु ${pt(x, y)} को x-अक्ष के समांतर दायीं ओर ${k} इकाई खिसकाया जाता है। नए बिंदु का भुज कितना है?`,
        `The point ${pt(x, y)} is shifted ${k} units to the right parallel to the x-axis. What is the abscissa of the new point?`, x + k,
        `दायीं ओर खिसकने से भुज बढ़ता है: नया भुज = ${x} + ${k} = ${x + k}।`,
        `Shifting right increases the abscissa: new abscissa = ${x} + ${k} = ${x + k}.`); },
    // 17. upar khisakne par nayi koti
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 2, 6 + 3 * d),
        k = ri(r, 3, 6 + 3 * d);
      return q(`बिंदु ${pt(x, y)} को y-अक्ष के समांतर ऊपर की ओर ${k} इकाई खिसकाया जाता है। नए बिंदु की कोटि कितनी है?`,
        `The point ${pt(x, y)} is shifted ${k} units upward parallel to the y-axis. What is the ordinate of the new point?`, y + k,
        `ऊपर खिसकने से कोटि बढ़ती है: नई कोटि = ${y} + ${k} = ${y + k}।`,
        `Shifting up increases the ordinate: new ordinate = ${y} + ${k} = ${y + k}.`); },
    // 18. baayein-neeche khisakna (joda)
    (r, d) => { const k = ri(r, 2, 4 + 2 * d), j = ri(r, 2, 4 + 2 * d);
      const x = k + ri(r, 2, 5 + 2 * d), y = j + ri(r, 2, 5 + 2 * d);
      return q(`बिंदु ${pt(x, y)} को ${k} इकाई बायीं ओर और ${j} इकाई नीचे खिसकाया जाता है। नया बिंदु कौन-सा है?`,
        `The point ${pt(x, y)} is shifted ${k} units to the left and ${j} units down. What is the new point?`, pt(x - k, y - j),
        `नया भुज = ${x} - ${k} = ${x - k} और नई कोटि = ${y} - ${j} = ${y - j}, नया बिंदु ${pt(x - k, y - j)} है।`,
        `New abscissa = ${x} - ${k} = ${x - k} and new ordinate = ${y} - ${j} = ${y - j}, so the new point is ${pt(x - k, y - j)}.`); },
    // 19. x-aksh me pratibimb
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 3, 7 + 3 * d);
      if (neg) return q(`बिंदु ${pt(x, y)} का x-अक्ष के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the x-axis?`, pt(x, -y),
        `x-अक्ष के सापेक्ष प्रतिबिंब में कोटि का चिह्न बदलता है, प्रतिबिंब ${pt(x, -y)} है।`,
        `In reflection with respect to the x-axis the sign of the ordinate changes, so the image is ${pt(x, -y)}.`);
      const b = y + ri(r, 2, 4 + d);
      return q(`बिंदु ${pt(x, y)} का x-अक्ष के समांतर रेखा y = ${b} के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the line y = ${b} parallel to the x-axis?`, pt(x, 2 * b - y),
        `प्रतिबिंब की कोटि = 2 × ${b} - ${y} = ${2 * b - y}, प्रतिबिंब ${pt(x, 2 * b - y)} है।`,
        `Ordinate of the image = 2 × ${b} - ${y} = ${2 * b - y}, so the image is ${pt(x, 2 * b - y)}.`); },
    // 20. y-aksh me pratibimb
    (r, d) => { const x = ri(r, 3, 7 + 3 * d), y = ri(r, 2, 6 + 3 * d);
      if (neg) return q(`बिंदु ${pt(x, y)} का y-अक्ष के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the y-axis?`, pt(-x, y),
        `y-अक्ष के सापेक्ष प्रतिबिंब में भुज का चिह्न बदलता है, प्रतिबिंब ${pt(-x, y)} है।`,
        `In reflection with respect to the y-axis the sign of the abscissa changes, so the image is ${pt(-x, y)}.`);
      const a = x + ri(r, 2, 4 + d);
      return q(`बिंदु ${pt(x, y)} का y-अक्ष के समांतर रेखा x = ${a} के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the line x = ${a} parallel to the y-axis?`, pt(2 * a - x, y),
        `प्रतिबिंब का भुज = 2 × ${a} - ${x} = ${2 * a - x}, प्रतिबिंब ${pt(2 * a - x, y)} है।`,
        `Abscissa of the image = 2 × ${a} - ${x} = ${2 * a - x}, so the image is ${pt(2 * a - x, y)}.`); },
    // 21. moolbindu ke saapeksh pratibimb
    (r, d) => { const x = ri(r, 3, 7 + 3 * d), y = ri(r, 2, 6 + 3 * d);
      if (neg) return q(`बिंदु ${pt(x, y)} का मूलबिंदु के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the origin?`, pt(-x, -y),
        `मूलबिंदु के सापेक्ष प्रतिबिंब में दोनों निर्देशांकों के चिह्न बदलते हैं, प्रतिबिंब ${pt(-x, -y)} है।`,
        `In reflection with respect to the origin both coordinates change sign, so the image is ${pt(-x, -y)}.`);
      const cx = x + ri(r, 2, 4 + d), cy = y + ri(r, 2, 4 + d);
      return q(`बिंदु ${pt(x, y)} का केंद्र बिंदु ${pt(cx, cy)} के सापेक्ष प्रतिबिंब बिंदु कौन-सा है?`,
        `What is the image point of ${pt(x, y)} with respect to the centre point ${pt(cx, cy)}?`, pt(2 * cx - x, 2 * cy - y),
        `केंद्र मध्यबिंदु होता है: प्रतिबिंब = (2 × ${cx} - ${x}, 2 × ${cy} - ${y}) = ${pt(2 * cx - x, 2 * cy - y)}।`,
        `The centre is the midpoint: image = (2 × ${cx} - ${x}, 2 × ${cy} - ${y}) = ${pt(2 * cx - x, 2 * cy - y)}.`); },
    // 22. nirdeshank badal kar naya bindu
    (r, d) => { const x = ri(r, 2, 5 + 3 * d), y = x + ri(r, 2, 5 + 2 * d);
      return q(`बिंदु ${pt(x, y)} के भुज और कोटि आपस में बदल दिए जाते हैं। नया बिंदु कौन-सा है?`,
        `The abscissa and ordinate of the point ${pt(x, y)} are interchanged. What is the new point?`, pt(y, x),
        `भुज और कोटि बदलने से नया बिंदु ${pt(y, x)} बनता है।`,
        `Interchanging the abscissa and ordinate gives the new point ${pt(y, x)}.`); },
    // 23. kshaitij rekha par gayab koti
    (r, d) => { const y = ri(r, 3, 7 + 3 * d), x1 = ri(r, 1, 4 + 2 * d),
        x2 = x1 + ri(r, 3, 6 + 2 * d);
      return q(`बिंदु A${pt(x1, y)} और B(${x2}, ?) को जोड़ने वाली रेखा x-अक्ष के समांतर है। ? की जगह संख्या कितनी है?`,
        `The line joining points A${pt(x1, y)} and B(${x2}, ?) is parallel to the x-axis. What number comes in place of the question mark?`, y,
        `x-अक्ष के समांतर रेखा पर सभी बिंदुओं की कोटि एक ही होती है, इसलिए ? की जगह ${y} है।`,
        `All points on a line parallel to the x-axis have the same ordinate, so the question mark is ${y}.`); },
    // 24. khadi rekha par gayab bhuj
    (r, d) => { const x = ri(r, 3, 7 + 3 * d), y1 = ri(r, 1, 4 + 2 * d),
        y2 = y1 + ri(r, 3, 6 + 2 * d);
      return q(`बिंदु P${pt(x, y1)} और Q(?, ${y2}) को जोड़ने वाली रेखा y-अक्ष के समांतर है। ? की जगह संख्या कितनी है?`,
        `The line joining points P${pt(x, y1)} and Q(?, ${y2}) is parallel to the y-axis. What number comes in place of the question mark?`, x,
        `y-अक्ष के समांतर रेखा पर सभी बिंदुओं का भुज एक ही होता है, इसलिए ? की जगह ${x} है।`,
        `All points on a line parallel to the y-axis have the same abscissa, so the question mark is ${x}.`); },
    // 25. aayat ka chautha shirsh
    (r, d) => { const x1 = ri(r, 1, 3 + d), y1 = ri(r, 1, 3 + d),
        x2 = x1 + ri(r, 4, 7 + 3 * d), y2 = y1 + ri(r, 3, 5 + 2 * d);
      return q(`आयत के तीन शीर्ष ${pt(x1, y1)}, ${pt(x2, y1)} और ${pt(x2, y2)} हैं। चौथा शीर्ष कौन-सा है?`,
        `Three vertices of a rectangle are ${pt(x1, y1)}, ${pt(x2, y1)} and ${pt(x2, y2)}. What is the fourth vertex?`, pt(x1, y2),
        `चौथे शीर्ष का भुज पहले शीर्ष जैसा ${x1} और कोटि तीसरे शीर्ष जैसी ${y2} है, चौथा शीर्ष ${pt(x1, y2)} है।`,
        `The fourth vertex has abscissa ${x1} like the first vertex and ordinate ${y2} like the third, so it is ${pt(x1, y2)}.`); },
    // 26. samantar chaturbhuj ka chautha shirsh
    (r, d) => { const ax = ri(r, 1, 3 + d), ay = ri(r, 1, 3 + d),
        bx = ax + ri(r, 4, 7 + 2 * d), by = ay + ri(r, 1, 3 + d),
        cx = bx + ri(r, 1, 3 + d), cy = by + ri(r, 3, 5 + 2 * d);
      const dx = ax + cx - bx, dy = ay + cy - by;
      return q(`समांतर चतुर्भुज के क्रमागत तीन शीर्ष A${pt(ax, ay)}, B${pt(bx, by)} और C${pt(cx, cy)} हैं। चौथा शीर्ष D कौन-सा है?`,
        `Three consecutive vertices of a parallelogram are A${pt(ax, ay)}, B${pt(bx, by)} and C${pt(cx, cy)}. What is the fourth vertex D?`, pt(dx, dy),
        `विकर्णों का मध्यबिंदु एक ही होता है: D = (${ax} + ${cx} - ${bx}, ${ay} + ${cy} - ${by}) = ${pt(dx, dy)}।`,
        `The diagonals have the same midpoint: D = (${ax} + ${cx} - ${bx}, ${ay} + ${cy} - ${by}) = ${pt(dx, dy)}.`); },
    // 27. kendrak ka bhuj
    (r, d) => { const gx = ri(r, 7, 10 + 3 * d);
      const x1 = gx - ri(r, 2, Math.min(4 + d, gx - 2)), x2 = gx + ri(r, 1, 3 + d);
      const x3 = 3 * gx - x1 - x2;
      const y1 = ri(r, 1, 4 + d), y2 = ri(r, 2, 6 + d), y3 = ri(r, 3, 8 + d);
      return q(`त्रिभुज के शीर्ष ${pt(x1, y1)}, ${pt(x2, y2)} और ${pt(x3, y3)} हैं। त्रिभुज के केंद्रक का भुज कितना है?`,
        `The vertices of a triangle are ${pt(x1, y1)}, ${pt(x2, y2)} and ${pt(x3, y3)}. What is the abscissa of the centroid of the triangle?`, gx,
        `केंद्रक का भुज = (${x1} + ${x2} + ${x3}) ÷ 3 = ${3 * gx} ÷ 3 = ${gx}।`,
        `Abscissa of the centroid = (${x1} + ${x2} + ${x3}) ÷ 3 = ${3 * gx} ÷ 3 = ${gx}.`); },
    // 28. kendrak ki koti
    (r, d) => { const gy = ri(r, 7, 10 + 3 * d);
      const y1 = gy - ri(r, 2, Math.min(4 + d, gy - 2)), y2 = gy + ri(r, 1, 3 + d);
      const y3 = 3 * gy - y1 - y2;
      const x1 = ri(r, 1, 4 + d), x2 = ri(r, 2, 6 + d), x3 = ri(r, 3, 8 + d);
      return q(`त्रिभुज के शीर्ष ${pt(x1, y1)}, ${pt(x2, y2)} और ${pt(x3, y3)} हैं। त्रिभुज के केंद्रक की कोटि कितनी है?`,
        `The vertices of a triangle are ${pt(x1, y1)}, ${pt(x2, y2)} and ${pt(x3, y3)}. What is the ordinate of the centroid of the triangle?`, gy,
        `केंद्रक की कोटि = (${y1} + ${y2} + ${y3}) ÷ 3 = ${3 * gy} ÷ 3 = ${gy}।`,
        `Ordinate of the centroid = (${y1} + ${y2} + ${y3}) ÷ 3 = ${3 * gy} ÷ 3 = ${gy}.`); },
    // 29. anupaat 1:2 me baantne wala bindu (bhuj)
    (r, d) => { const x1 = ri(r, 1, 4 + 2 * d), step = ri(r, 2, 4 + 2 * d);
      const x2 = x1 + 3 * step, y1 = ri(r, 1, 4 + d), y2 = ri(r, 4, 8 + 2 * d);
      return q(`बिंदु ${pt(x1, y1)} और ${pt(x2, y2)} को जोड़ने वाले रेखाखंड को 1 : 2 के अनुपात में बाँटने वाले बिंदु का भुज कितना है?`,
        `What is the abscissa of the point dividing the line segment joining ${pt(x1, y1)} and ${pt(x2, y2)} in the ratio 1 : 2?`, x1 + step,
        `बाँटने वाले बिंदु का भुज = (2 × ${x1} + 1 × ${x2}) ÷ 3 = ${3 * (x1 + step)} ÷ 3 = ${x1 + step}।`,
        `Abscissa of the dividing point = (2 × ${x1} + 1 × ${x2}) ÷ 3 = ${3 * (x1 + step)} ÷ 3 = ${x1 + step}.`); },
    // 30. rekha ki pravanta
    (r, d) => { const m = ri(r, 2, 3 + d), dx = ri(r, 2, 4 + d);
      const x1 = ri(r, 1, 4 + d), y1 = ri(r, 1, 4 + d);
      return q(`बिंदुओं ${pt(x1, y1)} और ${pt(x1 + dx, y1 + m * dx)} से जाने वाली रेखा की प्रवणता कितनी है?`,
        `What is the slope of the line passing through the points ${pt(x1, y1)} and ${pt(x1 + dx, y1 + m * dx)}?`, m,
        `प्रवणता = कोटियों का अंतर ÷ भुजों का अंतर = ${m * dx} ÷ ${dx} = ${m}।`,
        `Slope = difference of ordinates ÷ difference of abscissae = ${m * dx} ÷ ${dx} = ${m}.`); },
    // 31. rekha y = mx + c par maan
    (r, d) => { const m = ri(r, 2, 3 + d), c = ri(r, 1, 5 + 2 * d),
        x = ri(r, 2, 5 + 2 * d);
      return q(`रेखा y = ${m}x + ${c} पर x = ${x} होने पर y का मान कितना है?`,
        `On the line y = ${m}x + ${c}, what is the value of y when x = ${x}?`, m * x + c,
        `y = ${m} × ${x} + ${c} = ${m * x} + ${c} = ${m * x + c}।`,
        `y = ${m} × ${x} + ${c} = ${m * x} + ${c} = ${m * x + c}.`); },
    // 32. rekha x + y = s par y
    (r, d) => { const x = ri(r, 3, 7 + 3 * d), y = ri(r, 4, 8 + 3 * d);
      return q(`बिंदु (${x}, y) रेखा x + y = ${x + y} पर स्थित है। y का मान कितना है?`,
        `The point (${x}, y) lies on the line x + y = ${x + y}. What is the value of y?`, y,
        `${x} + y = ${x + y}, इसलिए y = ${x + y} - ${x} = ${y}।`,
        `${x} + y = ${x + y}, so y = ${x + y} - ${x} = ${y}.`); },
    // 33. rekha par gayab bhuj k
    (r, d) => { const k = ri(r, 3, 7 + 3 * d), y = ri(r, 4, 8 + 3 * d);
      return q(`बिंदु (k, ${y}) रेखा x + y = ${k + y} पर स्थित है। k का मान कितना है?`,
        `The point (k, ${y}) lies on the line x + y = ${k + y}. What is the value of k?`, k,
        `k + ${y} = ${k + y}, इसलिए k = ${k + y} - ${y} = ${k}।`,
        `k + ${y} = ${k + y}, so k = ${k + y} - ${y} = ${k}.`); },
    // 34. binduon ke pattern me agla y
    (r, d) => { const m = ri(r, 2, 4 + d), n = ri(r, 5, 7 + 2 * d);
      return q(`बिंदु (1, ${m}), (2, ${2 * m}) और (3, ${3 * m}) एक ही नियम से बने हैं। इसी नियम से x = ${n} होने पर y का मान कितना होगा?`,
        `The points (1, ${m}), (2, ${2 * m}) and (3, ${3 * m}) are formed by the same rule. By this rule, what will be the value of y when x = ${n}?`, m * n,
        `हर बिंदु में y, x का ${m} गुना है, इसलिए x = ${n} पर y = ${m} × ${n} = ${m * n}।`,
        `In each point y is ${m} times x, so at x = ${n}, y = ${m} × ${n} = ${m * n}.`); },
    // 35. akshon par sthit binduon ki doori
    (r) => { const [x, y, dist] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13],
        [9, 12, 15]] as const);
      return q(`x-अक्ष के बिंदु ${pt(x, 0)} से y-अक्ष के बिंदु ${pt(0, y)} तक की दूरी कितने इकाई है?`,
        `How many units is the distance from the point ${pt(x, 0)} on the x-axis to the point ${pt(0, y)} on the y-axis?`, dist,
        `दूरी का वर्ग = ${x}² + ${y}² = ${x * x + y * y} = ${dist}², इसलिए दूरी = ${dist} इकाई।`,
        `Square of the distance = ${x}² + ${y}² = ${x * x + y * y} = ${dist}², so the distance = ${dist} units.`); },
    // 36. y-aksh par bindu ki moolbindu se doori
    (r, d) => { const y = ri(r, 5, 10 + 4 * d);
      const py = neg && r() < 0.5 ? -y : y;
      return q(`y-अक्ष पर स्थित बिंदु ${pt(0, py)} की मूलबिंदु से दूरी कितने इकाई है?`,
        `How many units is the distance from the origin of the point ${pt(0, py)} lying on the y-axis?`, y,
        `मूलबिंदु से दूरी कोटि के निरपेक्ष मान के बराबर है, दूरी = ${y} इकाई।`,
        `The distance from the origin equals the absolute value of the ordinate, distance = ${y} units.`); },
    // 37. nirdeshankon ka yog
    (r, d) => { const x = ri(r, 4, 9 + 4 * d), y = ri(r, 3, 8 + 4 * d);
      return q(`बिंदु ${pt(x, y)} के भुज और कोटि का योग कितना है?`,
        `What is the sum of the abscissa and ordinate of the point ${pt(x, y)}?`, x + y,
        `भुज और कोटि का योग = ${x} + ${y} = ${x + y}।`,
        `Sum of abscissa and ordinate = ${x} + ${y} = ${x + y}.`); },
    // 38. chihno se chaturthansh
    (r) => { const [hi, en, quad] = neg
        ? pick(r, [
            ["भुज ऋणात्मक और कोटि धनात्मक", "abscissa is negative and ordinate is positive", 2],
            ["भुज और कोटि दोनों ऋणात्मक", "both abscissa and ordinate are negative", 3],
            ["भुज धनात्मक और कोटि ऋणात्मक", "abscissa is positive and ordinate is negative", 4]] as const)
        : ["भुज और कोटि दोनों धनात्मक", "both abscissa and ordinate are positive", 1] as const;
      return q(`किसी बिंदु का ${hi} है। उस बिंदु के चतुर्थांश की संख्या कितनी है?`,
        `For a point, the ${en}. What is the number of the quadrant of that point?`, quad,
        `निर्देशांकों के चिह्नों के अनुसार बिंदु चतुर्थांश ${quad} में है।`,
        `By the signs of the coordinates, the point is in quadrant ${quad}.`); },
    // 39. daayein-upar khisakna (joda)
    (r, d) => { const x = ri(r, 2, 5 + 2 * d), y = ri(r, 2, 5 + 2 * d),
        k = ri(r, 3, 5 + 2 * d), j = ri(r, 2, 4 + 2 * d);
      return q(`बिंदु ${pt(x, y)} को ${k} इकाई दायीं ओर और ${j} इकाई ऊपर खिसकाया जाता है। नया बिंदु कौन-सा है?`,
        `The point ${pt(x, y)} is shifted ${k} units to the right and ${j} units up. What is the new point?`, pt(x + k, y + j),
        `नया भुज = ${x} + ${k} = ${x + k} और नई कोटि = ${y} + ${j} = ${y + j}, नया बिंदु ${pt(x + k, y + j)} है।`,
        `New abscissa = ${x} + ${k} = ${x + k} and new ordinate = ${y} + ${j} = ${y + j}, so the new point is ${pt(x + k, y + j)}.`); },
    // 40. jaali par kadam (Manhattan doori)
    (r, d) => { const x1 = ri(r, 1, 3 + d), y1 = ri(r, 1, 3 + d),
        dx = ri(r, 3, 6 + 3 * d), dy = ri(r, 2, 5 + 3 * d);
      return q(`जाली वाले कागज़ पर बिंदु ${pt(x1, y1)} से बिंदु ${pt(x1 + dx, y1 + dy)} तक केवल खड़ी और लेटी रेखाओं पर चलते हुए कुल कितने इकाई चलना पड़ेगा?`,
        `On squared paper, walking only along vertical and horizontal lines from the point ${pt(x1, y1)} to the point ${pt(x1 + dx, y1 + dy)}, how many units must be walked in total?`, dx + dy,
        `दायीं ओर ${dx} इकाई और ऊपर ${dy} इकाई चलना है, कुल = ${dx} + ${dy} = ${dx + dy} इकाई।`,
        `One walks ${dx} units right and ${dy} units up, total = ${dx} + ${dy} = ${dx + dy} units.`); },
    // 41. x-aksh ke samanantar rekha ka samikaran maan
    (r, d) => { const x = ri(r, 2, 6 + 3 * d), y = ri(r, 3, 8 + 3 * d);
      return q(`बिंदु ${pt(x, y)} से जाने वाली x-अक्ष के समांतर रेखा का समीकरण y = k है। k का मान कितना है?`,
        `The equation of the line through the point ${pt(x, y)} parallel to the x-axis is y = k. What is the value of k?`, y,
        `x-अक्ष के समांतर रेखा पर कोटि नहीं बदलती, इसलिए k = ${y}।`,
        `The ordinate does not change on a line parallel to the x-axis, so k = ${y}.`); },
    // 42. y-aksh ke samanantar rekha ka samikaran maan
    (r, d) => { const x = ri(r, 3, 8 + 3 * d), y = ri(r, 2, 6 + 3 * d);
      return q(`बिंदु ${pt(x, y)} से जाने वाली y-अक्ष के समांतर रेखा का समीकरण x = k है। k का मान कितना है?`,
        `The equation of the line through the point ${pt(x, y)} parallel to the y-axis is x = k. What is the value of k?`, x,
        `y-अक्ष के समांतर रेखा पर भुज नहीं बदलता, इसलिए k = ${x}।`,
        `The abscissa does not change on a line parallel to the y-axis, so k = ${x}.`); },
    // 43. do rekhaon ka pratichhed bindu
    (r, d) => { const a = ri(r, 3, 8 + 3 * d), b = ri(r, 2, 7 + 3 * d);
      return q(`रेखाओं x = ${a} और y = ${b} का प्रतिच्छेद बिंदु कौन-सा है?`,
        `What is the point of intersection of the lines x = ${a} and y = ${b}?`, pt(a, b),
        `प्रतिच्छेद बिंदु पर x = ${a} और y = ${b} दोनों होते हैं, बिंदु ${pt(a, b)} है।`,
        `At the intersection point x = ${a} and y = ${b} both hold, so the point is ${pt(a, b)}.`); },
    // 44. nirdeshank tribhuj ka kshetrafal
    (r, d) => { const base = 2 * ri(r, 3, 5 + 2 * d), h = ri(r, 3, 6 + 3 * d),
        x1 = ri(r, 1, 3 + d), y1 = ri(r, 1, 3 + d);
      return q(`त्रिभुज के शीर्ष ${pt(x1, y1)}, ${pt(x1 + base, y1)} और ${pt(x1, y1 + h)} हैं। त्रिभुज का क्षेत्रफल कितने वर्ग इकाई है?`,
        `The vertices of a triangle are ${pt(x1, y1)}, ${pt(x1 + base, y1)} and ${pt(x1, y1 + h)}. How many square units is the area of the triangle?`, base * h / 2,
        `आधार = ${base} इकाई और ऊँचाई = ${h} इकाई है, क्षेत्रफल = ${base} × ${h} ÷ 2 = ${base * h / 2} वर्ग इकाई।`,
        `Base = ${base} units and height = ${h} units, so area = ${base} × ${h} ÷ 2 = ${base * h / 2} square units.`); },
  ];

  // ================= GRAPH (44) =================
  // Figure nahi hai: bar graph / table ka data shabdon me diya jata hai.
  const DAYS_HI = ["सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार"];
  const DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const table = (labels: string[], vals: number[]) =>
    labels.map((l, i) => `${l}: ${vals[i]}`).join(", ");
  const graph: TestTemplate[] = [
    // 1. chaar din ki kul bikri
    (r, d) => { const v = [0, 1, 2, 3].map(() => ri(r, 8, 14 + 6 * d));
      const tot = v.reduce((s, x) => s + x, 0);
      return q(`एक दुकान की किताबों की बिक्री का दंड आलेख इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। चारों दिनों में किताबें कुल कितनी बिकीं?`,
        `The bar graph of book sales of a shop is as follows — ${table(DAYS_EN.slice(0, 4), v)}. How many books were sold in total in the four days?`, tot,
        `कुल बिक्री = ${v.join(" + ")} = ${tot} किताबें।`,
        `Total sales = ${v.join(" + ")} = ${tot} books.`); },
    // 2. parisar (sabse zyada - sabse kam)
    (r, d) => { const base = ri(r, 10, 16 + 4 * d);
      const v = [base, base + ri(r, 4, 8 + 3 * d), base + ri(r, 1, 3 + d),
        base + ri(r, 6, 10 + 4 * d), base + ri(r, 2, 5 + 2 * d)];
      const range = Math.max(...v) - Math.min(...v);
      return q(`पाँच दिनों में किसी कक्षा में उपस्थित विद्यार्थियों की संख्या इस प्रकार है — ${table(DAYS_HI, v)}। इन आँकड़ों का परिसर कितना है?`,
        `The number of students present in a class on five days is as follows — ${table(DAYS_EN, v)}. What is the range of this data?`, range,
        `सबसे बड़ा मान ${Math.max(...v)} और सबसे छोटा मान ${Math.min(...v)} है, परिसर = ${Math.max(...v)} - ${Math.min(...v)} = ${range}।`,
        `The largest value is ${Math.max(...v)} and the smallest is ${Math.min(...v)}, so range = ${Math.max(...v)} - ${Math.min(...v)} = ${range}.`); },
    // 3. do dinon ki bikri ka antar
    (r, d) => { const mon = ri(r, 10, 16 + 5 * d), tue = mon + ri(r, 4, 9 + 4 * d),
        wed = ri(r, 9, 15 + 5 * d), thu = ri(r, 11, 17 + 5 * d);
      return q(`पेन की बिक्री का दंड आलेख इस प्रकार है — ${table(DAYS_HI.slice(0, 4), [mon, tue, wed, thu])}। मंगलवार को सोमवार से कितने पेन अधिक बिके?`,
        `The bar graph of pen sales is as follows — ${table(DAYS_EN.slice(0, 4), [mon, tue, wed, thu])}. How many more pens were sold on Tuesday than on Monday?`, tue - mon,
        `अधिक बिक्री = ${tue} - ${mon} = ${tue - mon} पेन।`,
        `Extra sales = ${tue} - ${mon} = ${tue - mon} pens.`); },
    // 4. chaar maan ka ausat
    (r, d) => { const avg = ri(r, 14, 20 + 6 * d), p = ri(r, 2, 5 + d),
        s = ri(r, 1, 4 + d);
      const v = [avg - p, avg + s, avg + p, avg - s];
      return q(`चार दिनों में वर्षा की मात्रा (मिमी में) इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। औसत वर्षा की मात्रा कितनी है?`,
        `The amount of rainfall (in mm) on four days is as follows — ${table(DAYS_EN.slice(0, 4), v)}. What is the average rainfall?`, avg,
        `कुल वर्षा = ${v.join(" + ")} = ${4 * avg} मिमी, औसत = ${4 * avg} ÷ 4 = ${avg} मिमी।`,
        `Total rainfall = ${v.join(" + ")} = ${4 * avg} mm, average = ${4 * avg} ÷ 4 = ${avg} mm.`); },
    // 5. paanch maan ka ausat
    (r, d) => { const avg = ri(r, 16, 24 + 6 * d), p = ri(r, 3, 6 + d),
        s = ri(r, 1, 4 + d);
      const v = [avg - p, avg + s, avg, avg + p, avg - s];
      return q(`पाँच दिनों में दुकान पर आए ग्राहकों की संख्या इस प्रकार है — ${table(DAYS_HI, v)}। प्रतिदिन औसत ग्राहक कितने आए?`,
        `The number of customers who came to a shop on five days is as follows — ${table(DAYS_EN, v)}. How many customers came per day on average?`, avg,
        `कुल ग्राहक = ${v.join(" + ")} = ${5 * avg}, औसत = ${5 * avg} ÷ 5 = ${avg} ग्राहक।`,
        `Total customers = ${v.join(" + ")} = ${5 * avg}, average = ${5 * avg} ÷ 5 = ${avg} customers.`); },
    // 6. kul se gayab maan
    (r, d) => { const v = [0, 1, 2].map(() => ri(r, 9, 15 + 6 * d));
      const miss = ri(r, 10, 16 + 6 * d);
      const tot = v.reduce((s, x) => s + x, 0) + miss;
      return q(`कॉपी की बिक्री इस प्रकार है — ${table(DAYS_HI.slice(0, 3), v)}, गुरुवार: ?। चारों दिनों की कुल बिक्री ${tot} कॉपी है। गुरुवार को कॉपी कितनी बिकीं?`,
        `Notebook sales are as follows — ${table(DAYS_EN.slice(0, 3), v)}, Thursday: ?. The total sales of the four days is ${tot} notebooks. How many notebooks were sold on Thursday?`, miss,
        `गुरुवार की बिक्री = ${tot} - (${v.join(" + ")}) = ${tot} - ${tot - miss} = ${miss} कॉपी।`,
        `Thursday sales = ${tot} - (${v.join(" + ")}) = ${tot} - ${tot - miss} = ${miss} notebooks.`); },
    // 7. ausat se gayab maan
    (r, d) => { const avg = ri(r, 15, 22 + 6 * d);
      const v = [avg - ri(r, 2, 5 + d), avg + ri(r, 1, 4 + d), avg - ri(r, 1, 3 + d)];
      const miss = 4 * avg - v.reduce((s, x) => s + x, 0);
      return q(`तीन दिनों में बिके आमों की संख्या इस प्रकार है — ${table(DAYS_HI.slice(0, 3), v)}। चार दिनों की औसत बिक्री ${avg} आम है। चौथे दिन आम कितने बिके?`,
        `The number of mangoes sold on three days is as follows — ${table(DAYS_EN.slice(0, 3), v)}. The average sales of four days is ${avg} mangoes. How many mangoes were sold on the fourth day?`, miss,
        `चार दिनों की कुल बिक्री = 4 × ${avg} = ${4 * avg} आम, चौथे दिन की बिक्री = ${4 * avg} - ${v.reduce((s, x) => s + x, 0)} = ${miss} आम।`,
        `Total sales of four days = 4 × ${avg} = ${4 * avg} mangoes, so fourth day sales = ${4 * avg} - ${v.reduce((s, x) => s + x, 0)} = ${miss} mangoes.`); },
    // 8. vriddhi ki matra
    (r, d) => { const a = ri(r, 12, 20 + 6 * d), inc = ri(r, 4, 9 + 4 * d),
        c = ri(r, 10, 18 + 6 * d);
      return q(`पौधे की ऊँचाई का आलेख इस प्रकार है — पहला सप्ताह: ${a} सेमी, दूसरा सप्ताह: ${a + inc} सेमी, तीसरा सप्ताह: ${c} सेमी। पहले सप्ताह से दूसरे सप्ताह तक ऊँचाई कितने सेमी बढ़ी?`,
        `The graph of a plant's height is as follows — first week: ${a} cm, second week: ${a + inc} cm, third week: ${c} cm. By how many cm did the height increase from the first week to the second week?`, inc,
        `वृद्धि = ${a + inc} - ${a} = ${inc} सेमी।`,
        `Increase = ${a + inc} - ${a} = ${inc} cm.`); },
    // 9. kami ki matra
    (r, d) => { const a = ri(r, 24, 34 + 8 * d), dec = ri(r, 5, Math.min(10 + 4 * d, a - 8)),
        c = ri(r, 14, 22 + 6 * d);
      return q(`टंकी में पानी की मात्रा का आलेख इस प्रकार है — सोमवार: ${a} लीटर, मंगलवार: ${a - dec} लीटर, बुधवार: ${c} लीटर। सोमवार से मंगलवार तक पानी कितने लीटर कम हुआ?`,
        `The graph of water quantity in a tank is as follows — Monday: ${a} litres, Tuesday: ${a - dec} litres, Wednesday: ${c} litres. By how many litres did the water decrease from Monday to Tuesday?`, dec,
        `कमी = ${a} - ${a - dec} = ${dec} लीटर।`,
        `Decrease = ${a} - ${a - dec} = ${dec} litres.`); },
    // 10. pratishat vriddhi
    (r) => { const [base, pct] = pick(r, [[20, 10], [20, 25], [40, 20],
        [40, 50], [50, 10], [50, 20], [80, 25], [100, 50]] as const);
      const inc = base * pct / 100;
      return q(`एक दुकान की बिक्री जनवरी में ${base} हज़ार रुपये और फरवरी में ${base + inc} हज़ार रुपये रही। बिक्री में प्रतिशत वृद्धि कितनी है?`,
        `The sales of a shop were ${base} thousand rupees in January and ${base + inc} thousand rupees in February. What is the percentage increase in sales?`, `${pct}%`,
        `वृद्धि = ${base + inc} - ${base} = ${inc} हज़ार रुपये, प्रतिशत वृद्धि = ${inc} ÷ ${base} × 100 = ${pct}%।`,
        `Increase = ${base + inc} - ${base} = ${inc} thousand rupees, percentage increase = ${inc} ÷ ${base} × 100 = ${pct}%.`); },
    // 11. do vargon ka anupaat
    (r, d) => { const [p, s] = pick(r, [[3, 4], [2, 5], [3, 5], [4, 7], [5, 6]] as const);
      const k = ri(r, 3, 5 + 3 * d);
      return q(`फल विक्रेता के पास सेब ${p * k} और आम ${s * k} हैं। सेबों और आमों की संख्या का सरलतम अनुपात कितना है?`,
        `A fruit seller has ${p * k} apples and ${s * k} mangoes. What is the simplest ratio of the number of apples to mangoes?`, `${p} : ${s}`,
        `अनुपात = ${p * k} : ${s * k}, दोनों को ${k} से भाग देने पर ${p} : ${s} मिलता है।`,
        `Ratio = ${p * k} : ${s * k}, dividing both by ${k} gives ${p} : ${s}.`); },
    // 12. ausat se adhik kitna
    (r, d) => { const avg = ri(r, 16, 24 + 6 * d), t = ri(r, 4, Math.min(8 + 3 * d, avg - 6)),
        p = ri(r, 1, 4 + d);
      const v = [avg + t, avg - p, avg - t, avg + p];
      return q(`चार दिनों में बिके संतरे इस प्रकार हैं — ${table(DAYS_HI.slice(0, 4), v)}। सोमवार की बिक्री औसत बिक्री से कितनी अधिक है?`,
        `Oranges sold on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. By how much is Monday's sales more than the average sales?`, t,
        `औसत बिक्री = ${4 * avg} ÷ 4 = ${avg} संतरे, सोमवार की बिक्री औसत से ${avg + t} - ${avg} = ${t} अधिक है।`,
        `Average sales = ${4 * avg} ÷ 4 = ${avg} oranges, so Monday's sales are ${avg + t} - ${avg} = ${t} more than the average.`); },
    // 13. ausat se kam kitna
    (r, d) => { const avg = ri(r, 18, 26 + 6 * d), t = ri(r, 4, Math.min(8 + 3 * d, avg - 6)),
        p = ri(r, 1, 4 + d);
      const v = [avg + p, avg - t, avg - p, avg + t];
      return q(`चार दिनों में बिके केले इस प्रकार हैं — ${table(DAYS_HI.slice(0, 4), v)}। मंगलवार की बिक्री औसत बिक्री से कितनी कम है?`,
        `Bananas sold on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. By how much is Tuesday's sales less than the average sales?`, t,
        `औसत बिक्री = ${4 * avg} ÷ 4 = ${avg} केले, मंगलवार की बिक्री औसत से ${avg} - ${avg - t} = ${t} कम है।`,
        `Average sales = ${4 * avg} ÷ 4 = ${avg} bananas, so Tuesday's sales are ${avg} - ${avg - t} = ${t} less than the average.`); },
    // 14. seema se adhik dinon ki ginti
    (r, d) => { const t = ri(r, 18, 24 + 5 * d);
      const v = [t + ri(r, 2, 6 + d), t - ri(r, 2, 6 + d), t + ri(r, 4, 9 + d),
        t - ri(r, 1, 5 + d), t + ri(r, 1, 5 + d)];
      const cnt = v.filter((x) => x > t).length;
      return q(`पाँच दिनों में पुस्तकालय से ली गई किताबें इस प्रकार हैं — ${table(DAYS_HI, v)}। कितने दिनों में ${t} से अधिक किताबें ली गईं?`,
        `Books issued from a library on five days are as follows — ${table(DAYS_EN, v)}. On how many days were more than ${t} books issued?`, cnt,
        `${t} से बड़े मान गिनने पर ऐसे दिन ${cnt} मिलते हैं।`,
        `Counting the values greater than ${t} gives ${cnt} such days.`); },
    // 15. seema se kam dinon ki ginti
    (r, d) => { const t = ri(r, 20, 28 + 5 * d);
      const v = [t - ri(r, 2, 7 + d), t + ri(r, 2, 6 + d), t - ri(r, 4, 9 + d),
        t + ri(r, 1, 5 + d), t - ri(r, 1, 6 + d)];
      const cnt = v.filter((x) => x < t).length;
      return q(`पाँच दिनों में बस में चढ़े यात्री इस प्रकार हैं — ${table(DAYS_HI, v)}। कितने दिनों में ${t} से कम यात्री चढ़े?`,
        `Passengers who boarded a bus on five days are as follows — ${table(DAYS_EN, v)}. On how many days did fewer than ${t} passengers board?`, cnt,
        `${t} से छोटे मान गिनने पर ऐसे दिन ${cnt} मिलते हैं।`,
        `Counting the values smaller than ${t} gives ${cnt} such days.`); },
    // 16. sabse zyada maan
    (r, d) => { const base = ri(r, 12, 18 + 5 * d);
      const v = [base + ri(r, 1, 4 + d), base + ri(r, 7, 12 + 4 * d),
        base, base + ri(r, 3, 6 + d)];
      return q(`चार महीनों में हुई वर्षा (मिमी में) इस प्रकार है — जनवरी: ${v[0]}, फरवरी: ${v[1]}, मार्च: ${v[2]}, अप्रैल: ${v[3]}। सबसे अधिक वर्षा कितने मिमी हुई?`,
        `Rainfall (in mm) in four months is as follows — January: ${v[0]}, February: ${v[1]}, March: ${v[2]}, April: ${v[3]}. How many mm was the maximum rainfall?`, Math.max(...v),
        `सभी मानों में सबसे बड़ा मान ${Math.max(...v)} मिमी है।`,
        `The largest of all the values is ${Math.max(...v)} mm.`); },
    // 17. sabse kam maan
    (r, d) => { const base = ri(r, 14, 20 + 5 * d);
      const v = [base + ri(r, 3, 7 + d), base, base + ri(r, 6, 11 + 4 * d),
        base + ri(r, 1, 5 + d)];
      return q(`चार दिनों का तापमान (डिग्री में) इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। सबसे कम तापमान कितने डिग्री रहा?`,
        `The temperature (in degrees) on four days is as follows — ${table(DAYS_EN.slice(0, 4), v)}. How many degrees was the minimum temperature?`, Math.min(...v),
        `सभी मानों में सबसे छोटा मान ${Math.min(...v)} डिग्री है।`,
        `The smallest of all the values is ${Math.min(...v)} degrees.`); },
    // 18. dusra sabse bada maan
    (r, d) => { const base = ri(r, 10, 16 + 5 * d);
      const offs = pick(r, [[0, 5, 9, 14, 20], [3, 0, 12, 7, 18],
        [8, 15, 2, 11, 5], [20, 6, 13, 0, 9]] as const);
      const v = offs.map((o) => base + o + d);
      const sorted = [...v].sort((a, b) => b - a);
      return q(`पाँच दिनों में बिके खिलौने इस प्रकार हैं — ${table(DAYS_HI, v)}। दूसरी सबसे अधिक बिक्री कितने खिलौनों की हुई?`,
        `Toys sold on five days are as follows — ${table(DAYS_EN, v)}. How many toys were sold in the second-highest sale?`, sorted[1],
        `मानों को बड़े से छोटे क्रम में रखने पर दूसरा मान ${sorted[1]} खिलौने है।`,
        `Arranging the values from largest to smallest, the second value is ${sorted[1]} toys.`); },
    // 19. madhya maan (median)
    (r, d) => { const base = ri(r, 12, 18 + 5 * d);
      const offs = pick(r, [[0, 4, 9, 15, 22], [6, 0, 18, 10, 3],
        [12, 5, 20, 0, 8], [2, 16, 7, 21, 11]] as const);
      const v = offs.map((o) => base + o + d);
      const sorted = [...v].sort((a, b) => a - b);
      return q(`पाँच विद्यार्थियों के अंक इस प्रकार हैं — ${v.join(", ")}। इन अंकों का माध्यिका मान कितना है?`,
        `The marks of five students are as follows — ${v.join(", ")}. What is the median value of these marks?`, sorted[2],
        `अंकों को छोटे से बड़े क्रम में रखने पर ${sorted.join(", ")} मिलता है, बीच का मान ${sorted[2]} है।`,
        `Arranging the marks from smallest to largest gives ${sorted.join(", ")}, so the middle value is ${sorted[2]}.`); },
    // 20. table se seedha maan padhna
    (r, d) => { const v = [0, 1, 2, 3, 4].map(() => ri(r, 9, 16 + 6 * d));
      return q(`दूध की बिक्री का दंड आलेख इस प्रकार है — ${table(DAYS_HI, v)}। बुधवार को दूध कितने लीटर बिका?`,
        `The bar graph of milk sales is as follows — ${table(DAYS_EN, v)}. How many litres of milk were sold on Wednesday?`, v[2],
        `आलेख में बुधवार का मान ${v[2]} लीटर दिया है।`,
        `In the graph, Wednesday's value is given as ${v[2]} litres.`); },
    // 21. bahulak (mode)
    (r) => { const v = pick(r, [[3, 5, 3, 6, 3], [4, 2, 4, 6, 4],
        [5, 1, 5, 3, 5], [2, 6, 2, 4, 2], [6, 3, 6, 1, 6]] as const);
      const mode = v[0];
      return q(`पाँसे को पाँच बार फेंकने पर आए अंक इस प्रकार हैं — ${v.join(", ")}। इन आँकड़ों का बहुलक कितना है?`,
        `The numbers obtained on throwing a dice five times are as follows — ${v.join(", ")}. What is the mode of this data?`, mode,
        `संख्या ${mode} सबसे अधिक बार आई है, इसलिए बहुलक ${mode} है।`,
        `The number ${mode} occurs most often, so the mode is ${mode}.`); },
    // 22. do vargon ka kul yog
    (r, d) => { const a = ri(r, 14, 22 + 7 * d), b = ri(r, 11, 19 + 7 * d),
        c = ri(r, 9, 16 + 6 * d);
      return q(`एक बाग में आम के पेड़ ${a}, नीम के पेड़ ${b} और पीपल के पेड़ ${c} हैं। आम और नीम के पेड़ मिलकर कुल कितने हैं?`,
        `In a garden there are ${a} mango trees, ${b} neem trees and ${c} peepal trees. How many mango and neem trees are there together in total?`, a + b,
        `आम और नीम के पेड़ = ${a} + ${b} = ${a + b}।`,
        `Mango and neem trees = ${a} + ${b} = ${a + b}.`); },
    // 23. kul ka bhinn hissa
    (r, d) => { const [p, s] = pick(r, [[1, 3], [2, 3], [3, 5], [2, 5], [3, 7]] as const);
      const k = ri(r, 3, 4 + Math.min(d, 3));
      const part = p * k, tot = (p + s) * k;
      return q(`कक्षा के ${tot} विद्यार्थियों में से ${part} विद्यार्थी क्रिकेट खेलते हैं। क्रिकेट खेलने वाले विद्यार्थी कुल का कितना भाग हैं?`,
        `Out of ${tot} students of a class, ${part} students play cricket. What fraction of the total are the students who play cricket?`, `${p}/${p + s}`,
        `भाग = ${part}/${tot}, सरल करने पर ${p}/${p + s} मिलता है।`,
        `Fraction = ${part}/${tot}, which simplifies to ${p}/${p + s}.`); },
    // 24. paimaana: ikai se maan
    (r, d) => { const scale = pick(r, [5, 10, 20, 25]);
      const h = ri(r, 3, 6 + 2 * d);
      return q(`दंड आलेख का पैमाना है — 1 इकाई = ${scale} विद्यार्थी। किसी दंड की ऊँचाई ${h} इकाई है। उस दंड से विद्यार्थी कितने दिखाए गए हैं?`,
        `The scale of a bar graph is — 1 unit = ${scale} students. The height of a bar is ${h} units. How many students are shown by that bar?`, scale * h,
        `विद्यार्थी = ${h} × ${scale} = ${scale * h}।`,
        `Students = ${h} × ${scale} = ${scale * h}.`); },
    // 25. paimaana: maan se ikai
    (r, d) => { const scale = pick(r, [5, 10, 20, 25]);
      const h = ri(r, 3, 6 + 2 * d);
      return q(`दंड आलेख का पैमाना है — 1 इकाई = ${scale} किताबें। ${scale * h} किताबें दिखाने के लिए दंड की ऊँचाई कितनी इकाई रखनी होगी?`,
        `The scale of a bar graph is — 1 unit = ${scale} books. To show ${scale * h} books, how many units high must the bar be?`, h,
        `ऊँचाई = ${scale * h} ÷ ${scale} = ${h} इकाई।`,
        `Height = ${scale * h} ÷ ${scale} = ${h} units.`); },
    // 26. chitra aalekh: chinh se kul
    (r, d) => { const scale = pick(r, [4, 5, 10, 20]);
      const n = ri(r, 3, 6 + 2 * d);
      return q(`चित्र आलेख में एक चित्र ${scale} सेबों को दर्शाता है। किसी दिन के सामने ${n} चित्र बने हैं। उस दिन सेब कितने बिके?`,
        `In a pictograph, one picture represents ${scale} apples. There are ${n} pictures drawn against a day. How many apples were sold that day?`, scale * n,
        `सेब = ${n} × ${scale} = ${scale * n}।`,
        `Apples = ${n} × ${scale} = ${scale * n}.`); },
    // 27. chitra aalekh: kul se chinh
    (r, d) => { const scale = pick(r, [4, 5, 10, 20]);
      const n = ri(r, 3, 6 + 2 * d);
      return q(`चित्र आलेख में एक चित्र ${scale} गेंदों को दर्शाता है। ${scale * n} गेंदें दिखाने के लिए चित्र कितने बनाने होंगे?`,
        `In a pictograph, one picture represents ${scale} balls. To show ${scale * n} balls, how many pictures will have to be drawn?`, n,
        `चित्रों की संख्या = ${scale * n} ÷ ${scale} = ${n}।`,
        `Number of pictures = ${scale * n} ÷ ${scale} = ${n}.`); },
    // 28. dohra dand aalekh: antar
    (r, d) => { const girls = ri(r, 12, 20 + 6 * d), extra = ri(r, 3, 8 + 4 * d);
      return q(`दोहरे दंड आलेख में एक कक्षा में लड़के ${girls + extra} और लड़कियाँ ${girls} दिखाई गई हैं। लड़के लड़कियों से कितने अधिक हैं?`,
        `In a double bar graph, a class is shown with ${girls + extra} boys and ${girls} girls. How many more boys are there than girls?`, extra,
        `अधिक लड़के = ${girls + extra} - ${girls} = ${extra}।`,
        `Extra boys = ${girls + extra} - ${girls} = ${extra}.`); },
    // 29. dohra dand aalekh: kul
    (r, d) => { const boys = ri(r, 14, 22 + 6 * d), girls = ri(r, 11, 19 + 6 * d);
      return q(`दोहरे दंड आलेख में एक विद्यालय में लड़के ${boys} और लड़कियाँ ${girls} दिखाई गई हैं। विद्यालय में विद्यार्थी कुल कितने हैं?`,
        `In a double bar graph, a school is shown with ${boys} boys and ${girls} girls. How many students are there in the school in total?`, boys + girls,
        `कुल विद्यार्थी = ${boys} + ${girls} = ${boys + girls}।`,
        `Total students = ${boys} + ${girls} = ${boys + girls}.`); },
    // 30. rekha aalekh: tapman vriddhi
    (r, d) => { const morning = ri(r, 18, 24 + 3 * d), rise = ri(r, 5, 9 + 3 * d),
        evening = morning + ri(r, 1, 4 + d);
      return q(`तापमान का रेखा आलेख इस प्रकार है — सुबह 9 बजे: ${morning} डिग्री, दोपहर 3 बजे: ${morning + rise} डिग्री, शाम 6 बजे: ${evening} डिग्री। सुबह 9 बजे से दोपहर 3 बजे तक तापमान कितने डिग्री बढ़ा?`,
        `The line graph of temperature is as follows — 9 in the morning: ${morning} degrees, 3 in the afternoon: ${morning + rise} degrees, 6 in the evening: ${evening} degrees. By how many degrees did the temperature rise from 9 in the morning to 3 in the afternoon?`, rise,
        `वृद्धि = ${morning + rise} - ${morning} = ${rise} डिग्री।`,
        `Rise = ${morning + rise} - ${morning} = ${rise} degrees.`); },
    // 31. rekha aalekh: tapman kami
    (r, d) => { const noon = ri(r, 30, 36 + 3 * d), fall = ri(r, 4, 8 + 3 * d),
        morning = noon - ri(r, 5, 9 + d);
      return q(`तापमान का रेखा आलेख इस प्रकार है — सुबह: ${morning} डिग्री, दोपहर: ${noon} डिग्री, रात: ${noon - fall} डिग्री। दोपहर से रात तक तापमान कितने डिग्री घटा?`,
        `The line graph of temperature is as follows — morning: ${morning} degrees, afternoon: ${noon} degrees, night: ${noon - fall} degrees. By how many degrees did the temperature fall from afternoon to night?`, fall,
        `कमी = ${noon} - ${noon - fall} = ${fall} डिग्री।`,
        `Fall = ${noon} - ${noon - fall} = ${fall} degrees.`); },
    // 32. pehle teen din ka kul yog
    (r, d) => { const v = [0, 1, 2, 3, 4].map(() => ri(r, 8, 14 + 6 * d));
      const tot3 = v[0] + v[1] + v[2];
      return q(`पाँच दिनों में बिके पंखे इस प्रकार हैं — ${table(DAYS_HI, v)}। पहले तीन दिनों में पंखे कुल कितने बिके?`,
        `Fans sold on five days are as follows — ${table(DAYS_EN, v)}. How many fans were sold in total in the first three days?`, tot3,
        `पहले तीन दिनों की बिक्री = ${v[0]} + ${v[1]} + ${v[2]} = ${tot3} पंखे।`,
        `Sales of the first three days = ${v[0]} + ${v[1]} + ${v[2]} = ${tot3} fans.`); },
    // 33. lakshya tak baaki
    (r, d) => { const v = [0, 1, 2, 3].map(() => ri(r, 10, 16 + 6 * d));
      const tot = v.reduce((s, x) => s + x, 0), rem = ri(r, 12, 20 + 8 * d);
      return q(`चार दिनों में बिके जूते इस प्रकार हैं — ${table(DAYS_HI.slice(0, 4), v)}। दुकानदार का लक्ष्य ${tot + rem} जोड़ी जूते बेचना है। लक्ष्य पूरा करने के लिए जूते और कितने बेचने होंगे?`,
        `Shoes sold on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. The shopkeeper's target is to sell ${tot + rem} pairs of shoes. How many more shoes must be sold to complete the target?`, rem,
        `अब तक की बिक्री = ${v.join(" + ")} = ${tot} जोड़ी, बाकी = ${tot + rem} - ${tot} = ${rem} जोड़ी।`,
        `Sales so far = ${v.join(" + ")} = ${tot} pairs, remaining = ${tot + rem} - ${tot} = ${rem} pairs.`); },
    // 34. naya maan judne par naya ausat
    (r, d) => { const avg = ri(r, 15, 22 + 6 * d), p = ri(r, 2, 5 + d),
        t = ri(r, 1, 4 + d);
      const v = [avg - p, avg + p, avg - t, avg + t];
      const fifth = avg + 5 * ri(r, 1, 3);
      return q(`चार दिनों की बिक्री इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। पाँचवें दिन बिक्री ${fifth} हुई। पाँचों दिनों की औसत बिक्री कितनी है?`,
        `Sales on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. On the fifth day the sales were ${fifth}. What is the average sales of all five days?`, (4 * avg + fifth) / 5,
        `पाँचों दिनों की कुल बिक्री = ${4 * avg} + ${fifth} = ${4 * avg + fifth}, औसत = ${4 * avg + fifth} ÷ 5 = ${(4 * avg + fifth) / 5}।`,
        `Total sales of five days = ${4 * avg} + ${fifth} = ${4 * avg + fifth}, average = ${4 * avg + fifth} ÷ 5 = ${(4 * avg + fifth) / 5}.`); },
    // 35. lakshya ausat ke liye chahiye maan
    (r, d) => { const avg = ri(r, 24, 30 + 6 * d);
      const v = [avg - ri(r, 2, 6 + d), avg + ri(r, 1, 5 + d),
        avg - ri(r, 1, 4 + d), avg + ri(r, 2, 6 + d)];
      const need = 5 * avg - v.reduce((s, x) => s + x, 0);
      return q(`चार दिनों में बिके अखबार इस प्रकार हैं — ${table(DAYS_HI.slice(0, 4), v)}। पाँच दिनों की औसत बिक्री ${avg} अखबार रखनी है। पाँचवें दिन अखबार कितने बेचने होंगे?`,
        `Newspapers sold on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. The average sales of five days is to be kept at ${avg} newspapers. How many newspapers must be sold on the fifth day?`, need,
        `पाँच दिनों की कुल बिक्री = 5 × ${avg} = ${5 * avg} अखबार, पाँचवें दिन की बिक्री = ${5 * avg} - ${v.reduce((s, x) => s + x, 0)} = ${need} अखबार।`,
        `Total sales of five days = 5 × ${avg} = ${5 * avg} newspapers, so fifth day sales = ${5 * avg} - ${v.reduce((s, x) => s + x, 0)} = ${need} newspapers.`); },
    // 36. badhta pattern: agla din
    (r, d) => { const a = ri(r, 8, 14 + 5 * d), k = ri(r, 3, 6 + 3 * d);
      const v = [a, a + k, a + 2 * k, a + 3 * k];
      return q(`चार दिनों की बिक्री इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। बिक्री हर दिन एक ही मात्रा से बढ़ रही है। पाँचवें दिन बिक्री कितनी होगी?`,
        `Sales on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. Sales are increasing by the same amount every day. What will the sales be on the fifth day?`, a + 4 * k,
        `हर दिन बिक्री ${k} बढ़ती है, पाँचवें दिन बिक्री = ${a + 3 * k} + ${k} = ${a + 4 * k}।`,
        `Sales increase by ${k} every day, so fifth day sales = ${a + 3 * k} + ${k} = ${a + 4 * k}.`); },
    // 37. ghatta pattern: agla din
    (r, d) => { const k = ri(r, 3, 6 + 3 * d), a = 4 * k + ri(r, 8, 14 + 5 * d);
      const v = [a, a - k, a - 2 * k, a - 3 * k];
      return q(`चार दिनों में टंकी के पानी की मात्रा (लीटर में) इस प्रकार है — ${table(DAYS_HI.slice(0, 4), v)}। पानी हर दिन एक ही मात्रा से घट रहा है। पाँचवें दिन पानी कितने लीटर रह जाएगा?`,
        `The quantity of water in a tank (in litres) on four days is as follows — ${table(DAYS_EN.slice(0, 4), v)}. The water is decreasing by the same amount every day. How many litres of water will remain on the fifth day?`, a - 4 * k,
        `हर दिन पानी ${k} लीटर घटता है, पाँचवें दिन पानी = ${a - 3 * k} - ${k} = ${a - 4 * k} लीटर।`,
        `Water decreases by ${k} litres every day, so on the fifth day water = ${a - 3 * k} - ${k} = ${a - 4 * k} litres.`); },
    // 38. doguna pattern: agla din
    (r, d) => { const a = ri(r, 3, 5 + 2 * d);
      const v = [a, 2 * a, 4 * a, 8 * a];
      return q(`चार दिनों में फैली खबर सुनने वाले लोग इस प्रकार हैं — ${table(DAYS_HI.slice(0, 4), v)}। लोग हर दिन दोगुने हो रहे हैं। पाँचवें दिन लोग कितने होंगे?`,
        `People who heard a spreading news on four days are as follows — ${table(DAYS_EN.slice(0, 4), v)}. The people are doubling every day. How many people will there be on the fifth day?`, 16 * a,
        `पाँचवें दिन लोग चौथे दिन के दोगुने होंगे: 2 × ${8 * a} = ${16 * a}।`,
        `On the fifth day the people will be double the fourth day: 2 × ${8 * a} = ${16 * a}.`); },
    // 39. kul ka pratishat hissa
    (r) => { const [tot, pct] = pick(r, [[100, 10], [100, 25], [200, 20],
        [200, 40], [50, 20], [50, 60], [200, 75], [100, 60]] as const);
      const part = tot * pct / 100;
      return q(`एक विद्यालय के ${tot} विद्यार्थियों में से ${part} विद्यार्थी बस से आते हैं। बस से आने वाले विद्यार्थी कुल का कितने प्रतिशत हैं?`,
        `Out of ${tot} students of a school, ${part} students come by bus. What percentage of the total are the students who come by bus?`, `${pct}%`,
        `प्रतिशत = ${part} ÷ ${tot} × 100 = ${pct}%।`,
        `Percentage = ${part} ÷ ${tot} × 100 = ${pct}%.`); },
    // 40. baarambaarta table: kul ginti
    (r, d) => { const f = [0, 1, 2, 3].map(() => ri(r, 3, 7 + 3 * d));
      const tot = f.reduce((s, x) => s + x, 0);
      return q(`अंकों की बारंबारता तालिका इस प्रकार है — अंक 5: ${f[0]} विद्यार्थी, अंक 6: ${f[1]} विद्यार्थी, अंक 7: ${f[2]} विद्यार्थी, अंक 8: ${f[3]} विद्यार्थी। विद्यार्थी कुल कितने हैं?`,
        `The frequency table of marks is as follows — marks 5: ${f[0]} students, marks 6: ${f[1]} students, marks 7: ${f[2]} students, marks 8: ${f[3]} students. How many students are there in total?`, tot,
        `कुल विद्यार्थी = ${f.join(" + ")} = ${tot}।`,
        `Total students = ${f.join(" + ")} = ${tot}.`); },
    // 41. baarambaarta table: kul yog
    (r, d) => { const f1 = ri(r, 2, 5 + 2 * d), f2 = ri(r, 3, 6 + 2 * d),
        f3 = ri(r, 1, 4 + 2 * d);
      const tot = 2 * f1 + 3 * f2 + 5 * f3;
      return q(`घरों में साइकिलों की बारंबारता इस प्रकार है — 2 साइकिल: ${f1} घर, 3 साइकिल: ${f2} घर, 5 साइकिल: ${f3} घर। सभी घरों में साइकिलें कुल कितनी हैं?`,
        `The frequency of bicycles in houses is as follows — 2 bicycles: ${f1} houses, 3 bicycles: ${f2} houses, 5 bicycles: ${f3} houses. How many bicycles are there in all the houses in total?`, tot,
        `कुल साइकिलें = 2 × ${f1} + 3 × ${f2} + 5 × ${f3} = ${2 * f1} + ${3 * f2} + ${5 * f3} = ${tot}।`,
        `Total bicycles = 2 × ${f1} + 3 × ${f2} + 5 × ${f3} = ${2 * f1} + ${3 * f2} + ${5 * f3} = ${tot}.`); },
    // 42. baarambaarta table: ausat
    (r, d) => { const f = ri(r, 2, 4 + 2 * d);
      const vals = [4, 6, 8, 10].map((x) => x + 2 * (d - 1));
      const mean = vals.reduce((s, x) => s + x, 0) / 4;
      return q(`अंकों की बारंबारता तालिका इस प्रकार है — अंक ${vals[0]}: ${f} विद्यार्थी, अंक ${vals[1]}: ${f} विद्यार्थी, अंक ${vals[2]}: ${f} विद्यार्थी, अंक ${vals[3]}: ${f} विद्यार्थी। औसत अंक कितना है?`,
        `The frequency table of marks is as follows — marks ${vals[0]}: ${f} students, marks ${vals[1]}: ${f} students, marks ${vals[2]}: ${f} students, marks ${vals[3]}: ${f} students. What is the average mark?`, mean,
        `हर अंक के विद्यार्थी बराबर हैं, औसत अंक = (${vals.join(" + ")}) ÷ 4 = ${vals.reduce((s, x) => s + x, 0)} ÷ 4 = ${mean}।`,
        `Each mark has equal students, so average mark = (${vals.join(" + ")}) ÷ 4 = ${vals.reduce((s, x) => s + x, 0)} ÷ 4 = ${mean}.`); },
    // 43. ek varg dusre ka kitna guna
    (r, d) => { const b = ri(r, 6, 10 + 4 * d), k = ri(r, 2, 4 + d);
      return q(`दुकान में पेन ${k * b} और पेंसिल ${b} बिकीं। पेन की बिक्री पेंसिल की बिक्री की कितने गुना है?`,
        `${k * b} pens and ${b} pencils were sold in a shop. How many times the pencil sales are the pen sales?`, k,
        `गुना = ${k * b} ÷ ${b} = ${k}।`,
        `Times = ${k * b} ÷ ${b} = ${k}.`); },
    // 44. sabse zyada bikri wala din
    (r, d) => { const base = ri(r, 12, 18 + 5 * d);
      const idx = ri(r, 0, 4);
      const v = DAYS_HI.map((_, i) => base + (i === idx
        ? ri(r, 14, 18 + 5 * d) : ri(r, 0, 8 + d)));
      return q(`पाँच दिनों में बिके मिठाई के डिब्बे इस प्रकार हैं — ${table(DAYS_HI, v)}। सबसे अधिक बिक्री किस दिन हुई?`,
        `Sweet boxes sold on five days are as follows — ${table(DAYS_EN, v)}. On which day was the sale the highest?`, DAYS_EN[idx],
        `सबसे बड़ा मान ${v[idx]} है, जो ${DAYS_HI[idx]} का है, इसलिए सबसे अधिक बिक्री ${DAYS_HI[idx]} को हुई।`,
        `The largest value is ${v[idx]}, which is for ${DAYS_EN[idx]}, so the highest sale was on ${DAYS_EN[idx]}.`); },
  ];

  switch (skill) {
    case "shape": return shape;
    case "angle": return angle;
    case "symmetry": return symmetry;
    case "coord": return coord;
    case "graph": return graph;
    default: return [];
  }
}
