import type { Chapter, Difficulty } from "./types";
// Class 3-9 NCERT Maths: real main chapters, computed-answer templates.
export interface ClassDraft { topicId: string; textHi: string; textEn: string; answer: string; solutionHi: string; solutionEn?: string }
type R = () => number; export type ClassTemplate = (r: R, d: Difficulty) => ClassDraft;
const ri=(r:R,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1)); const pick=<T,>(r:R,a:T[])=>a[Math.floor(r()*a.length)]; const gcd=(a:number,b:number):number=>b===0?a:gcd(b,a%b);
const NAMES=["रमेश","सुनीता","अमित","पूजा","विकास","नेहा","सुरेश","काजल"];

function skillTemplates(skill: string, topicId: string, cls: number): ClassTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3; // size scale by class
  const T: Record<string, ClassTemplate[]> = {
    place: [
      (r,d)=>{const n=ri(r,120*m,900*m)+d*37;const h=Math.floor(n/100),t=Math.floor(n/10)%10,o=n%10;return{topicId,answer:String(h*100),textHi:`संख्या ${n} में सैकड़े वाले अंक का स्थानीय मान कितना है? संख्या को विस्तारित रूप में भी लिखिए।`,textEn:`Place value of hundreds digit in ${n}? Write expanded form.`,solutionHi:`${n} = ${h}×100 + ${t}×10 + ${o}। सैकड़े के अंक ${h} का स्थानीय मान ${h*100} है।`,solutionEn:`${n}=${h}×100+${t}×10+${o}; hundreds digit value is ${h*100}.`};},
      (r,d)=>{const a=ri(r,105*m,880*m),b=a+ri(r,11,90);return{topicId,answer:String(b),textHi:`${a} और ${b} में कौन-सी संख्या बड़ी है? कारण लिखिए — किस स्थान से फैसला हुआ?`,textEn:`Which is greater, ${a} or ${b}? Give reason.`,solutionHi:`दोनों की तुलना बाएँ से करने पर ${b} बड़ा है, अंतर ${b-a} है।`,solutionEn:`${b} is greater by ${b-a}.`};},
      (r,d)=>{const n=ri(r,150*m,950*m);const rev=Number(String(n).split("").reverse().join(""));return{topicId,answer:String(rev),textHi:`संख्या ${n} के अंकों को उलटकर नई संख्या बनाइए। नई संख्या मूल से कितनी ${rev>n?"बड़ी":"छोटी"} है?`,textEn:`Reverse digits of ${n}; how much bigger/smaller?`,solutionHi:`उलटी संख्या ${rev} है। अंतर = |${rev} − ${n}| = ${Math.abs(rev-n)}।`,solutionEn:`Reversed ${rev}, difference ${Math.abs(rev-n)}.`};},
    ],
    addsub: [
      (r,d)=>{const a=ri(r,120*m,700*m),b=ri(r,90*m,500*m),n=pick(r,NAMES);return{topicId,answer:String(a+b),textHi:`${n} के पास ${a} रुपये थे, मेले में ${b} रुपये और मिले। अब कुल कितने रुपये हुए? जोड़कर दिखाइए।`,textEn:`${a}+${b}=? Show addition.`,solutionHi:`${a} + ${b} = ${a+b} रुपये।`,solutionEn:`${a}+${b}=${a+b}.`};},
      (r,d)=>{const a=ri(r,400*m,900*m),b=ri(r,100*m,350*m);return{topicId,answer:String(a-b),textHi:`एक दुकान में ${a} कॉपियाँ थीं, ${b} बिक गईं। कितनी कॉपियाँ बचीं? घटाकर जाँच भी कीजिए।`,textEn:`${a}-${b}=? Check by addition.`,solutionHi:`${a} − ${b} = ${a-b}। जाँच: ${a-b} + ${b} = ${a} ✓`,solutionEn:`${a}-${b}=${a-b}.`};},
      (r,d)=>{const s=ri(r,300*m,800*m),a=ri(r,100*m,250*m);return{topicId,answer:String(s-a),textHi:`उल्टा सवाल: दो संख्याओं का योग ${s} है, एक संख्या ${a} है। दूसरी संख्या कितनी है?`,textEn:`Sum ${s}, one number ${a}. Other number?`,solutionHi:`दूसरी संख्या = ${s} − ${a} = ${s-a}।`,solutionEn:`${s}-${a}=${s-a}.`};},
    ],
    mul: [
      (r,d)=>{const a=ri(r,12,45*m),b=ri(r,3,9+d);return{topicId,answer:String(a*b),textHi:`एक टोकरी में ${a} आम हैं। ऐसी ${b} टोकरियों में कुल कितने आम होंगे? गुणा करके दिखाइए।`,textEn:`${b} baskets of ${a} mangoes. Total?`,solutionHi:`${a} × ${b} = ${a*b} आम।`,solutionEn:`${a}×${b}=${a*b}.`};},
      (r,d)=>{const a=ri(r,15,60*m),b=ri(r,4,12);return{topicId,answer:String(a*b),textHi:`${a} × ${b} का मान निकालिए। फिर बताइए — ${b} × ${a} भी उतना ही क्यों होगा?`,textEn:`Find ${a}×${b}; why is ${b}×${a} same?`,solutionHi:`${a} × ${b} = ${a*b}। गुणा में क्रम बदलने से गुणनफल नहीं बदलता।`,solutionEn:`${a}×${b}=${a*b}; multiplication is commutative.`};},
    ],
    div: [
      (r,d)=>{const b=ri(r,3,12),q=ri(r,12,60*m),a=b*q;return{topicId,answer:String(q),textHi:`${a} मिठाइयाँ ${b} बच्चों में बराबर बाँटनी हैं। हर बच्चे को कितनी मिलेंगी? भाग देकर जाँच कीजिए।`,textEn:`Share ${a} sweets among ${b} children equally.`,solutionHi:`${a} ÷ ${b} = ${q}। जाँच: ${q} × ${b} = ${a} ✓`,solutionEn:`${a}÷${b}=${q}.`};},
      (r,d)=>{const b=ri(r,4,15),q=ri(r,10,50*m),rem=ri(r,1,b-1),a=b*q+rem;return{topicId,answer:`${q} शेष ${rem}`,textHi:`${a} ÷ ${b} करने पर भागफल और शेषफल कितना आएगा? पूरा हल लिखिए।`,textEn:`Quotient and remainder of ${a}÷${b}?`,solutionHi:`${a} = ${b} × ${q} + ${rem}, इसलिए भागफल ${q}, शेषफल ${rem}।`,solutionEn:`${a}=${b}×${q}+${rem}.`};},
    ],
    muldiv: [
      (r,d)=>{const a=ri(r,24,90*m),b=ri(r,6,15);return{topicId,answer:String(a*b),textHi:`एक कक्षा में ${a} बच्चे हैं, हर बच्चे को ${b} पेंसिल चाहिए। कुल कितनी पेंसिल लगेंगी?`,textEn:`${a} children, ${b} pencils each. Total?`,solutionHi:`${a} × ${b} = ${a*b} पेंसिल।`,solutionEn:`${a}×${b}=${a*b}.`};},
      (r,d)=>{const b=ri(r,6,18),q=ri(r,15,70*m),a=b*q;return{topicId,answer:String(q),textHi:`${a} रुपये ${b} दोस्तों में बराबर बाँटे गए। हर दोस्त को कितने रुपये मिले?`,textEn:`Rs ${a} shared equally among ${b} friends.`,solutionHi:`${a} ÷ ${b} = ${q} रुपये हर दोस्त को।`,solutionEn:`${a}÷${b}=${q}.`};},
      (r,d)=>{const a=ri(r,8,30),b=ri(r,3,9),c=ri(r,2,6);return{topicId,answer:String(a*b+c),textHi:`${a} × ${b} + ${c} का मान निकालिए। पहले गुणा क्यों किया, जोड़ क्यों नहीं — कारण लिखिए।`,textEn:`Evaluate ${a}×${b}+${c}; why multiply first?`,solutionHi:`पहले गुणा: ${a}×${b}=${a*b}, फिर +${c} = ${a*b+c}। नियम है गुणा-भाग पहले, जोड़-घटाव बाद में।`,solutionEn:`${a*b}+${c}=${a*b+c}.`};},
    ],
    factor: [
      (r,d)=>{const a=ri(r,12,60*m),b=ri(r,18,80*m),h=gcd(a,b);return{topicId,answer:String(h),textHi:`${a} और ${b} का HCF निकालिए। तरीका भी लिखिए।`,textEn:`Find HCF of ${a} and ${b}.`,solutionHi:`उभयनिष्ठ गुणनखंडों में सबसे बड़ा ${h} है, इसलिए HCF = ${h}।`,solutionEn:`HCF(${a},${b})=${h}.`};},
      (r,d)=>{const a=pick(r,[6,8,9,12,15]),b=pick(r,[8,10,12,15,20]),l=a*b/gcd(a,b);return{topicId,answer:String(l),textHi:`${a} और ${b} का LCM निकालिए। साथ में जाँचिए HCF × LCM = दोनों का गुणनफल होता है या नहीं।`,textEn:`LCM of ${a},${b}; verify HCF×LCM=product.`,solutionHi:`LCM = ${l}, HCF = ${gcd(a,b)}। ${gcd(a,b)} × ${l} = ${a*b} = ${a} × ${b} ✓`,solutionEn:`LCM=${l}.`};},
      (r,d)=>{const n=pick(r,[24,30,36,40,48,60]);const f=[1,2,3,4,6].filter(x=>n%x===0);return{topicId,answer:f.join(", "),textHi:`${n} के सभी गुणनखंड लिखिए। ${n} अभाज्य है या भाज्य — कारण सहित बताइए।`,textEn:`All factors of ${n}; prime or composite?`,solutionHi:`गुणनखंड: ${Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0).join(", ")}। 1 और स्वयं के अलावा गुणनखंड हैं, इसलिए भाज्य है।`,solutionEn:`Factors listed; composite.`};},
    ],
    frac: [
      (r,d)=>{const den=pick(r,[4,5,8,10]),num=ri(r,1,den-1),whole=den*ri(r,3,12*m);return{topicId,answer:String(whole*num/den),textHi:`${whole} का ${num}/${den} कितना होगा? सोचकर हल कीजिए — पहले एक हिस्सा, फिर ${num} हिस्से।`,textEn:`Find ${num}/${den} of ${whole}.`,solutionHi:`एक हिस्सा = ${whole}÷${den} = ${whole/den}। ${num} हिस्से = ${whole/den} × ${num} = ${whole*num/den}।`,solutionEn:`${whole*num/den}.`};},
      (r,d)=>{const den=pick(r,[5,6,8,9,12]),a=ri(r,1,den-2),b=ri(r,1,den-a-1);const s=a+b,g=gcd(s,den);return{topicId,answer:`${s/g}/${den/g}`,textHi:`${a}/${den} + ${b}/${den} जोड़िए और सबसे सरल रूप में लिखिए।`,textEn:`Add ${a}/${den}+${b}/${den} in simplest form.`,solutionHi:`हर समान है: (${a}+${b})/${den} = ${s}/${den} = ${s/g}/${den/g}।`,solutionEn:`${s/g}/${den/g}.`};},
      (r,d)=>{const den=pick(r,[4,6,8,12]),num=ri(r,1,den-1);return{topicId,answer:`${num*2}/${den*2}`,textHi:`${num}/${den} के बराबर एक और भिन्न बनाइए जिसका हर दोगुना हो। बराबर क्यों है — समझाइए।`,textEn:`Equivalent fraction of ${num}/${den} with double denominator.`,solutionHi:`अंश और हर दोनों को 2 से गुणा: ${num*2}/${den*2}। मान वही रहता है क्योंकि दोनों बराबर बढ़े।`,solutionEn:`${num*2}/${den*2}.`};},
    ],
    decimal: [
      (r,d)=>{const a=ri(r,12,90*m),b=ri(r,5,60*m);const x=a/10,y=b/10;return{topicId,answer:String(Math.round((x+y)*10)/10),textHi:`${x} + ${y} जोड़िए। दशमलव बिंदु के नीचे बिंदु क्यों रखते हैं — कारण लिखिए।`,textEn:`Add ${x}+${y}.`,solutionHi:`स्थान मिलाकर जोड़ने पर ${x} + ${y} = ${Math.round((x+y)*10)/10}।`,solutionEn:`${Math.round((x+y)*10)/10}.`};},
      (r,d)=>{const a=ri(r,15,80*m),b=ri(r,3,9);return{topicId,answer:String(a*b/10),textHi:`${a/10} × ${b} का मान निकालिए। दशमलव कहाँ लगेगा, सोचकर बताइए।`,textEn:`Find ${a/10}×${b}.`,solutionHi:`${a} × ${b} = ${a*b}, एक दशमलव स्थान था इसलिए उत्तर ${a*b/10}।`,solutionEn:`${a*b/10}.`};},
    ],
    measure: [
      (r,d)=>{const km=ri(r,2,15*m),met=ri(r,100,900);return{topicId,answer:String(km*1000+met),textHi:`${km} किलोमीटर ${met} मीटर को केवल मीटर में बदलिए।`,textEn:`Convert ${km} km ${met} m to metres.`,solutionHi:`1 km = 1000 m, इसलिए ${km}×1000 + ${met} = ${km*1000+met} मीटर।`,solutionEn:`${km*1000+met} m.`};},
      (r,d)=>{const kg=ri(r,2,20*m),g=ri(r,100,900);return{topicId,answer:String(kg*1000+g),textHi:`${kg} किलोग्राम ${g} ग्राम = कितने ग्राम? हल लिखिए।`,textEn:`${kg} kg ${g} g in grams?`,solutionHi:`${kg}×1000 + ${g} = ${kg*1000+g} ग्राम।`,solutionEn:`${kg*1000+g} g.`};},
      (r,d)=>{const side=ri(r,4,20*m);return{topicId,answer:String(side*side*side),textHi:`${side} सेमी भुजा वाले घन का आयतन निकालिए। सूत्र भी लिखिए।`,textEn:`Volume of cube side ${side} cm.`,solutionHi:`आयतन = भुजा³ = ${side}³ = ${side*side*side} घन सेमी।`,solutionEn:`${side*side*side} cm³.`};},
    ],
    shape: [
      (r,d)=>{const s=ri(r,4,25*m);return{topicId,answer:String(4*s),textHi:`${s} सेमी भुजा वाले वर्ग का परिमाप कितना होगा? चारों भुजाएँ बराबर क्यों जोड़ीं — समझाइए।`,textEn:`Perimeter of square side ${s} cm.`,solutionHi:`वर्ग की चारों भुजाएँ बराबर: 4 × ${s} = ${4*s} सेमी।`,solutionEn:`4×${s}=${4*s} cm.`};},
      (r,d)=>{const n=pick(r,[3,4,5,6,8]);const names:Record<number,string>={3:"त्रिभुज",4:"चतुर्भुज",5:"पंचभुज",6:"षट्भुज",8:"अष्टभुज"};return{topicId,answer:names[n],textHi:`जिस आकृति की ${n} भुजाएँ हों, उसे क्या कहते हैं? उसके शीर्ष (कोने) कितने होंगे?`,textEn:`Shape with ${n} sides called? Vertices?`,solutionHi:`${n} भुजाओं वाली आकृति ${names[n]} है, शीर्ष भी ${n} होते हैं।`,solutionEn:`${names[n]}, ${n} vertices.`};},
    ],
    data: [
      (r,d)=>{const a=ri(r,5,40*m),b=ri(r,5,40*m),c=ri(r,5,40*m);const mean=Math.round((a+b+c)/3*100)/100;return{topicId,answer:String(mean),textHi:`तीन दिनों में क्रमशः ${a}, ${b} और ${c} विद्यार्थी आए। औसत उपस्थिति कितनी रही?`,textEn:`Mean of ${a}, ${b}, ${c}.`,solutionHi:`औसत = (${a}+${b}+${c})/3 = ${a+b+c}/3 = ${mean}।`,solutionEn:`Mean ${mean}.`};},
      (r,d)=>{const a=ri(r,10,60*m),b=a+ri(r,5,30);return{topicId,answer:String(b-a),textHi:`एक तालिका में सोमवार को ${a} और मंगलवार को ${b} किताबें बिकीं। मंगलवार को कितनी ज़्यादा बिकीं?`,textEn:`Monday ${a}, Tuesday ${b} books. How many more?`,solutionHi:`${b} − ${a} = ${b-a} किताबें ज़्यादा।`,solutionEn:`${b-a} more.`};},
    ],
    angle: [
      (r,d)=>{const a=ri(r,25,140);return{topicId,answer:String(180-a),textHi:`दो कोण पूरक-युग्म (supplementary) हैं, एक कोण ${a}° है। दूसरा कोण कितना होगा? कारण लिखिए।`,textEn:`Supplementary angle to ${a}°.`,solutionHi:`दोनों का योग 180° होता है: 180 − ${a} = ${180-a}°।`,solutionEn:`${180-a}°.`};},
      (r,d)=>{const a=ri(r,20,80);return{topicId,answer:String(90-a),textHi:`एक कोण ${a}° है। उसका पूरक कोण (complementary) कितना होगा?`,textEn:`Complementary angle to ${a}°.`,solutionHi:`90 − ${a} = ${90-a}°।`,solutionEn:`${90-a}°.`};},
      (r,d)=>{const a=ri(r,30,80),b=ri(r,30,90-a);return{topicId,answer:String(180-a-b),textHi:`त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण निकालिए और नियम भी लिखिए।`,textEn:`Triangle angles ${a}°, ${b}°. Third angle?`,solutionHi:`तीनों कोणों का योग 180°: तीसरा = 180 − ${a} − ${b} = ${180-a-b}°।`,solutionEn:`${180-a-b}°.`};},
    ],
    area: [
      (r,d)=>{const l=ri(r,6,30*m),w=ri(r,4,20*m);return{topicId,answer:String(l*w),textHi:`${l} मीटर लंबा और ${w} मीटर चौड़ा आयताकार खेत है। उसका क्षेत्रफल निकालिए।`,textEn:`Area of rectangle ${l}×${w} m.`,solutionHi:`क्षेत्रफल = लंबाई × चौड़ाई = ${l} × ${w} = ${l*w} वर्ग मीटर।`,solutionEn:`${l*w} m².`};},
      (r,d)=>{const l=ri(r,8,40*m),w=ri(r,5,25*m);return{topicId,answer:String(2*(l+w)),textHi:`${l} सेमी × ${w} सेमी आयत का परिमाप निकालिए। बाड़ लगाने में यही क्यों काम आता है?`,textEn:`Perimeter of ${l}×${w} cm rectangle.`,solutionHi:`परिमाप = 2(${l}+${w}) = ${2*(l+w)} सेमी। बाड़ चारों ओर लगती है, इसलिए परिमाप चाहिए।`,solutionEn:`${2*(l+w)} cm.`};},
      (r,d)=>{const b=ri(r,6,24*m),h=ri(r,4,18*m);return{topicId,answer:String(b*h/2),textHi:`आधार ${b} सेमी और ऊँचाई ${h} सेमी वाले त्रिभुज का क्षेत्रफल निकालिए।`,textEn:`Area of triangle base ${b}, height ${h}.`,solutionHi:`क्षेत्रफल = ½ × आधार × ऊँचाई = ½ × ${b} × ${h} = ${b*h/2} वर्ग सेमी।`,solutionEn:`${b*h/2} cm².`};},
    ],
    integer: [
      (r,d)=>{const a=-ri(r,5,40*m),b=ri(r,8,60*m);return{topicId,answer:String(a+b),textHi:`(${a}) + (${b}) का मान निकालिए। संख्या रेखा की सोच से समझाइए।`,textEn:`(${a})+(${b})=?`,solutionHi:`${a} से ${b} कदम दाएँ चलने पर ${a+b} पर पहुँचते हैं।`,solutionEn:`${a+b}.`};},
      (r,d)=>{const a=ri(r,4,15),b=-ri(r,3,12);return{topicId,answer:String(a*b),textHi:`(${a}) × (${b}) कितना होगा? ऋणात्मक क्यों आया — कारण लिखिए।`,textEn:`(${a})×(${b})=? Why negative?`,solutionHi:`धनात्मक × ऋणात्मक = ऋणात्मक: ${a} × ${Math.abs(b)} = ${a*Math.abs(b)}, इसलिए उत्तर ${a*b}।`,solutionEn:`${a*b}.`};},
      (r,d)=>{const a=-ri(r,10,50*m),b=-ri(r,5,30*m);return{topicId,answer:String(a-b),textHi:`(${a}) − (${b}) हल कीजिए। घटाव जोड़ में कैसे बदला — समझाइए।`,textEn:`(${a})-(${b})=?`,solutionHi:`ऋणात्मक घटाना = धनात्मक जोड़ना: ${a} + ${Math.abs(b)} = ${a-b}।`,solutionEn:`${a-b}.`};},
    ],
    algebra: [
      (r,d)=>{const a=ri(r,2,9),b=ri(r,3,15*m),x=ri(r,2,12);return{topicId,answer:String(a*x+b),textHi:`यदि x = ${x} हो तो ${a}x + ${b} का मान निकालिए।`,textEn:`Value of ${a}x+${b} at x=${x}.`,solutionHi:`${a}×${x} + ${b} = ${a*x} + ${b} = ${a*x+b}।`,solutionEn:`${a*x+b}.`};},
      (r,d)=>{const a=ri(r,2,8),b=ri(r,2,7);return{topicId,answer:`${a+b}x`,textHi:`${a}x + ${b}x को सरल कीजिए। समान पद ही क्यों जुड़ते हैं — कारण लिखिए।`,textEn:`Simplify ${a}x+${b}x.`,solutionHi:`दोनों x वाले पद हैं: (${a}+${b})x = ${a+b}x।`,solutionEn:`${a+b}x.`};},
      (r,d)=>{const a=ri(r,2,9),b=ri(r,2,9);return{topicId,answer:`x² + ${a+b}x + ${a*b}`,textHi:`(x + ${a})(x + ${b}) का विस्तार कीजिए। सर्वसमिका भी लिखिए।`,textEn:`Expand (x+${a})(x+${b}).`,solutionHi:`(x+a)(x+b) = x² + (a+b)x + ab = x² + ${a+b}x + ${a*b}।`,solutionEn:`x²+${a+b}x+${a*b}.`};},
    ],
    ratio: [
      (r,d)=>{const a=ri(r,2,9),b=ri(r,2,9),k=ri(r,3,12*m);return{topicId,answer:`${a*k}, ${b*k}`,textHi:`दो राशियाँ ${a}:${b} के अनुपात में हैं और उनका योग ${(a+b)*k} है। दोनों राशियाँ निकालिए।`,textEn:`Ratio ${a}:${b}, sum ${(a+b)*k}. Find both.`,solutionHi:`कुल भाग ${a+b}, एक भाग = ${(a+b)*k}/${a+b} = ${k}। राशियाँ ${a*k} और ${b*k}।`,solutionEn:`${a*k}, ${b*k}.`};},
      (r,d)=>{const a=ri(r,4,20*m),b=a*ri(r,2,5);const g=gcd(a,b);return{topicId,answer:`${a/g}:${b/g}`,textHi:`${a} और ${b} का अनुपात सबसे सरल रूप में लिखिए।`,textEn:`Ratio ${a}:${b} in simplest form.`,solutionHi:`दोनों को HCF ${g} से भाग देने पर ${a/g}:${b/g}।`,solutionEn:`${a/g}:${b/g}.`};},
    ],
    equation: [
      (r,d)=>{const x=ri(r,3,25*m),a=ri(r,2,9),b=ri(r,3,20),c=a*x+b;return{topicId,answer:String(x),textHi:`समीकरण ${a}x + ${b} = ${c} हल कीजिए। उत्तर की जाँच भी कीजिए।`,textEn:`Solve ${a}x+${b}=${c}.`,solutionHi:`${a}x = ${c} − ${b} = ${c-b}, x = ${x}। जाँच: ${a}×${x}+${b} = ${c} ✓`,solutionEn:`x=${x}.`};},
      (r,d)=>{const x=ri(r,4,30*m),b=ri(r,5,25),c=x+b;return{topicId,answer:String(x),textHi:`किसी संख्या में ${b} जोड़ने पर ${c} मिलता है। संख्या कितनी है? समीकरण बनाकर हल कीजिए।`,textEn:`Number + ${b} = ${c}. Find number.`,solutionHi:`x + ${b} = ${c} ⇒ x = ${c} − ${b} = ${x}।`,solutionEn:`x=${x}.`};},
    ],
    triangle: [
      (r,d)=>{const a=pick(r,[3,5,6,8,9]),b=pick(r,[4,12,8,15,12]),c=Math.round(Math.sqrt(a*a+b*b));return{topicId,answer:String(c),textHi:`समकोण त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। कर्ण निकालिए, प्रमेय का नाम भी लिखिए।`,textEn:`Right triangle legs ${a}, ${b}. Hypotenuse?`,solutionHi:`पाइथागोरस: कर्ण² = ${a}² + ${b}² = ${a*a+b*b}, कर्ण = ${c} सेमी।`,solutionEn:`${c} cm.`};},
      (r,d)=>{const a=ri(r,35,75),b=ri(r,35,180-a-20);return{topicId,answer:String(180-a-b),textHi:`त्रिभुज के कोण ${a}° और ${b}° हैं। तीसरा कोण और बाह्य कोण (पहले कोण के सामने) निकालिए।`,textEn:`Angles ${a}°, ${b}°. Third and exterior angle?`,solutionHi:`तीसरा = 180 − ${a} − ${b} = ${180-a-b}°। बाह्य कोण = दो दूरस्थ अंतःकोणों का योग = ${a+b}°।`,solutionEn:`Third ${180-a-b}°, exterior ${a+b}°.`};},
    ],
    percent: [
      (r,d)=>{const p=pick(r,[10,20,25,40,50,75]),whole=pick(r,[80,120,160,200,240,400]);return{topicId,answer:String(whole*p/100),textHi:`${whole} का ${p}% कितना होगा? तरीका लिखिए।`,textEn:`${p}% of ${whole}.`,solutionHi:`${whole} × ${p}/100 = ${whole*p/100}।`,solutionEn:`${whole*p/100}.`};},
      (r,d)=>{const cp=pick(r,[200,400,500,800,1000]),p=pick(r,[10,20,25]);const sp=cp+cp*p/100;return{topicId,answer:String(sp),textHi:`एक वस्तु ₹${cp} में खरीदी और ${p}% लाभ पर बेची। विक्रय मूल्य कितना होगा?`,textEn:`CP Rs ${cp}, profit ${p}%. SP?`,solutionHi:`लाभ = ${cp} का ${p}% = ₹${cp*p/100}। विक्रय मूल्य = ${cp} + ${cp*p/100} = ₹${sp}।`,solutionEn:`Rs ${sp}.`};},
      (r,d)=>{const total=pick(r,[40,50,60,80]),got=total*pick(r,[60,70,80,90])/100;return{topicId,answer:String(got*100/total),textHi:`विद्यार्थी को ${total} में से ${got} अंक मिले। प्रतिशत कितना हुआ?`,textEn:`${got} out of ${total}. Percentage?`,solutionHi:`प्रतिशत = ${got}/${total} × 100 = ${got*100/total}%।`,solutionEn:`${got*100/total}%.`};},
    ],
    rational: [
      (r,d)=>{const den=pick(r,[4,6,8,12]),a=ri(r,1,den-1),b=ri(r,1,den-1);const s=a+b,g=gcd(s,den);return{topicId,answer:`${s/g}/${den/g}`,textHi:`${a}/${den} + ${b}/${den} जोड़कर सरलतम रूप में लिखिए।`,textEn:`${a}/${den}+${b}/${den} simplest form.`,solutionHi:`(${a}+${b})/${den} = ${s}/${den} = ${s/g}/${den/g}।`,solutionEn:`${s/g}/${den/g}.`};},
      (r,d)=>{const a=ri(r,2,9),b=ri(r,3,11);const g=gcd(a,b);return{topicId,answer:`${a/g}/${b/g}`,textHi:`${a}/${b} को सरलतम रूप में बदलिए और बताइए यह परिमेय संख्या क्यों है।`,textEn:`Simplify ${a}/${b}; why rational?`,solutionHi:`HCF ${g} से भाग: ${a/g}/${b/g}। p/q रूप में है (q≠0), इसलिए परिमेय है।`,solutionEn:`${a/g}/${b/g}.`};},
    ],
    power: [
      (r,d)=>{const a=ri(r,2,9),e=ri(r,2,4);return{topicId,answer:String(Math.pow(a,e)),textHi:`${a}^${e} का मान निकालिए। घात का अर्थ शब्दों में समझाइए।`,textEn:`Value of ${a}^${e}.`,solutionHi:`${a} को ${e} बार गुणा: ${Array(e).fill(a).join("×")} = ${Math.pow(a,e)}।`,solutionEn:`${Math.pow(a,e)}.`};},
      (r,d)=>{const a=ri(r,2,7),e1=ri(r,2,4),e2=ri(r,2,3);return{topicId,answer:`${a}^${e1+e2}`,textHi:`${a}^${e1} × ${a}^${e2} को एक घात के रूप में लिखिए। नियम भी बताइए।`,textEn:`${a}^${e1}×${a}^${e2} as single power.`,solutionHi:`आधार समान हो तो घात जुड़ती हैं: ${a}^(${e1}+${e2}) = ${a}^${e1+e2}।`,solutionEn:`${a}^${e1+e2}.`};},
    ],
    square: [
      (r,d)=>{const n=ri(r,11,45);return{topicId,answer:String(n*n),textHi:`${n} का वर्ग निकालिए। (a+b)² वाली सोच से जाँच भी कीजिए।`,textEn:`Square of ${n}.`,solutionHi:`${n} × ${n} = ${n*n}।`,solutionEn:`${n*n}.`};},
      (r,d)=>{const n=ri(r,12,40);return{topicId,answer:String(n),textHi:`√${n*n} का मान निकालिए। कैसे पता चला — कारण लिखिए।`,textEn:`√${n*n}=?`,solutionHi:`${n} × ${n} = ${n*n}, इसलिए √${n*n} = ${n}।`,solutionEn:`${n}.`};},
    ],
    cube: [
      (r,d)=>{const n=ri(r,4,15);return{topicId,answer:String(n*n*n),textHi:`${n} का घन निकालिए।`,textEn:`Cube of ${n}.`,solutionHi:`${n} × ${n} × ${n} = ${n*n*n}।`,solutionEn:`${n*n*n}.`};},
      (r,d)=>{const n=ri(r,4,12);return{topicId,answer:String(n),textHi:`∛${n*n*n} का मान निकालिए, कारण सहित।`,textEn:`Cube root of ${n*n*n}.`,solutionHi:`${n}³ = ${n*n*n}, इसलिए घनमूल ${n} है।`,solutionEn:`${n}.`};},
    ],
    coord: [
      (r,d)=>{const x=ri(r,-8,8)||3,y=ri(r,-8,8)||-2;const q=x>0&&y>0?"प्रथम":x<0&&y>0?"द्वितीय":x<0&&y<0?"तृतीय":"चतुर्थ";return{topicId,answer:q,textHi:`बिंदु (${x}, ${y}) किस चतुर्थांश में है? चिह्नों से कैसे पता चला — समझाइए।`,textEn:`Point (${x},${y}) in which quadrant?`,solutionHi:`x ${x>0?"धनात्मक":"ऋणात्मक"}, y ${y>0?"धनात्मक":"ऋणात्मक"} — बिंदु ${q} चतुर्थांश में है।`,solutionEn:`${q} quadrant.`};},
      (r,d)=>{const x=ri(r,2,12),y=ri(r,2,12);return{topicId,answer:`(${x}, ${-y})`,textHi:`बिंदु (${x}, ${y}) का x-अक्ष में प्रतिबिंब लिखिए। क्या बदला और क्या नहीं?`,textEn:`Reflection of (${x},${y}) in x-axis.`,solutionHi:`x-अक्ष प्रतिबिंब में x वही, y का चिह्न बदलता है: (${x}, ${-y})।`,solutionEn:`(${x},${-y}).`};},
    ],
    circle: [
      (r,d)=>{const rad=ri(r,7,28);return{topicId,answer:String(2*rad),textHi:`वृत्त की त्रिज्या ${rad} सेमी है। व्यास कितना होगा? संबंध भी लिखिए।`,textEn:`Radius ${rad} cm. Diameter?`,solutionHi:`व्यास = 2 × त्रिज्या = 2 × ${rad} = ${2*rad} सेमी।`,solutionEn:`${2*rad} cm.`};},
      (r,d)=>{const a=ri(r,30,80);return{topicId,answer:String(2*a),textHi:`केंद्र पर बना कोण परिधि के कोण ${a}° का कितना गुना होता है? केंद्र कोण निकालिए।`,textEn:`Central angle for inscribed ${a}°.`,solutionHi:`केंद्र कोण = 2 × परिधि कोण = 2 × ${a} = ${2*a}°।`,solutionEn:`${2*a}°.`};},
    ],
  };
  const base = T[skill] ?? T.addsub;
  // Context variety: same skill, alag kahani/andaaz — digit-change repeat na lage
  const CTX = ["स्कूल के मेले में","हाट-बाज़ार में","खेत की मेड़ पर","बस अड्डे पर","आँगन में खेलते हुए","दुकान पर","पुस्तकालय में","मैदान में","गाँव की चौपाल पर","रेलवे स्टेशन पर","मंदिर के पास","नदी किनारे"];
  const CTXE = ["At the school fair","At the market","Near the field","At the bus stand","In the courtyard","At the shop","In the library","On the ground","At the village chaupal","At the station","Near the temple","By the river"];
  const ASK = ["पूरा हल लिखिए।","सोचकर उत्तर दीजिए, तरीका भी लिखिए।","चरण-दर-चरण हल कीजिए।","उत्तर की जाँच भी कीजिए।"];
  return base.map((tpl) => (r: R, d: Difficulty) => {
    const draft = tpl(r, d); const ci = Math.floor(r() * CTX.length);
    return { ...draft, solutionHi: draft.solutionHi + " यही तरीका हर ऐसे सवाल में लगेगा — पहले सोचो, फिर हिसाब करो, फिर जाँचो।", textHi: `${CTX[ci]} — ${draft.textHi} ${pick(r, ASK)}`,
      textEn: `${CTXE[ci]} — ${draft.textEn}` };
  });
}

const RAW: Record<number, [string,string,string][]> = {"3": [["Numbers up to 1000", "1000 tak ki sankhyayen", "place"], ["Addition and Subtraction", "Jod aur Ghataav", "addsub"], ["Multiplication", "Guna", "mul"], ["Division", "Bhaag", "div"], ["Fractions — Half and Quarter", "Bhinn — Aadha aur Chauthai", "frac"], ["Measurement — Length, Weight, Capacity", "Naap — Lambai, Wazan, Dhaaran", "measure"], ["Shapes and Patterns", "Aakritiyan aur Pattern", "shape"], ["Data Handling", "Aankde Sambhalna", "data"]], "4": [["Large Numbers", "Badi Sankhyayen", "place"], ["Addition and Subtraction", "Jod aur Ghataav", "addsub"], ["Multiplication and Division", "Guna aur Bhaag", "muldiv"], ["Factors and Multiples", "Gunankhand aur Apvartya", "factor"], ["Fractions", "Bhinn", "frac"], ["Decimals", "Dashamlav", "decimal"], ["Geometry — Lines and Angles", "Jyamiti — Rekha aur Kon", "angle"], ["Measurement and Data", "Naap aur Aankde", "measure"]], "5": [["Numbers and Operations", "Sankhyayen aur Sankriyaen", "addsub"], ["Factors, Multiples and HCF-LCM", "Gunankhand, Apvartya, HCF-LCM", "factor"], ["Fractions", "Bhinn", "frac"], ["Decimals", "Dashamlav", "decimal"], ["Area and Perimeter", "Kshetraphal aur Parimaap", "area"], ["Volume and Measurement", "Aayatan aur Naap", "measure"], ["Shapes and Angles", "Aakritiyan aur Kon", "angle"], ["Data Handling", "Aankde Sambhalna", "data"]], "6": [["Knowing Our Numbers", "Apni Sankhyayen Jaano", "place"], ["Whole Numbers", "Purna Sankhyayen", "addsub"], ["Integers", "Purnank", "integer"], ["Fractions", "Bhinn", "frac"], ["Decimals", "Dashamlav", "decimal"], ["Algebra — Introduction", "Beejganit — Parichay", "algebra"], ["Ratio and Proportion", "Anupaat aur Samanupaat", "ratio"], ["Basic Geometry", "Mool Jyamiti", "angle"], ["Mensuration", "Kshetrapmiti", "area"], ["Data Handling", "Aankde Sambhalna", "data"]], "7": [["Integers", "Purnank", "integer"], ["Fractions and Decimals", "Bhinn aur Dashamlav", "frac"], ["Data Handling", "Aankde Sambhalna", "data"], ["Simple Equations", "Saral Samikaran", "equation"], ["Lines and Angles", "Rekha aur Kon", "angle"], ["Triangles and Properties", "Tribhuj aur Gun", "triangle"], ["Comparing Quantities — Percent", "Rashiyon ki Tulna — Pratishat", "percent"], ["Rational Numbers", "Parimey Sankhyayen", "rational"], ["Perimeter and Area", "Parimaap aur Kshetraphal", "area"], ["Algebraic Expressions", "Beejiya Vyanjak", "algebra"], ["Exponents and Powers", "Ghaataank aur Ghaat", "power"]], "8": [["Rational Numbers", "Parimey Sankhyayen", "rational"], ["Linear Equations in One Variable", "Ek Char ke Rekhik Samikaran", "equation"], ["Understanding Quadrilaterals", "Chaturbhuj Samjho", "angle"], ["Data Handling", "Aankde Sambhalna", "data"], ["Squares and Square Roots", "Varg aur Vargmool", "square"], ["Cubes and Cube Roots", "Ghan aur Ghanmool", "cube"], ["Comparing Quantities", "Rashiyon ki Tulna", "percent"], ["Algebraic Identities", "Beejiya Sarvsamikayen", "algebra"], ["Mensuration", "Kshetrapmiti", "area"], ["Exponents and Powers", "Ghaataank aur Ghaat", "power"], ["Factorisation", "Gunankhand", "factor"], ["Introduction to Graphs", "Graph ka Parichay", "data"]], "9": [["Number Systems", "Sankhya Paddhati", "rational"], ["Polynomials", "Bahupad", "algebra"], ["Coordinate Geometry", "Nirdeshank Jyamiti", "coord"], ["Linear Equations in Two Variables", "Do Char ke Rekhik Samikaran", "equation"], ["Introduction to Euclid Geometry", "Euclid Jyamiti Parichay", "angle"], ["Lines and Angles", "Rekha aur Kon", "angle"], ["Triangles", "Tribhuj", "triangle"], ["Quadrilaterals", "Chaturbhuj", "angle"], ["Circles", "Vritt", "circle"], ["Heron's Formula", "Heron Sutra", "area"], ["Surface Areas and Volumes", "Prishth Kshetraphal aur Aayatan", "measure"], ["Statistics", "Saankhyiki", "data"]]};

export const CLASS_CHAPTERS: Chapter[] = Object.entries(RAW).flatMap(([cls, list]) =>
  list.map(([nameEn, nameHi], i) => {
    const id = `c${cls}-${String(i + 1).padStart(2, "0")}`;
    return { id, classNo: Number(cls), biharNo: i + 1, ncertNo: i + 1, nameHi, nameEn,
      unit: `Class ${cls} Maths`, unitMarks: 0,
      topics: [{ id: `${id}-main`, nameHi, nameEn, layer: "ncert" as const, commonCore: true }] };
  }));
export const chaptersForClass = (cls: number) => CLASS_CHAPTERS.filter((c) => c.classNo === cls);
export const CLASS_TEMPLATES: Record<string, ClassTemplate[]> = {};
for (const [cls, list] of Object.entries(RAW)) {
  list.forEach(([, , skill], i) => {
    const id = `c${cls}-${String(i + 1).padStart(2, "0")}`;
    CLASS_TEMPLATES[id] = skillTemplates(skill, `${id}-main`, Number(cls));
  });
}
