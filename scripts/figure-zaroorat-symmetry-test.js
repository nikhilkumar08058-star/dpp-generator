// Figure niyam + MJ 05 Symmetry (Manish 22 Dec 2026)
require('sucrase/dist/register').registerTS();
const path=require('path'); const assert=require('assert'); const ROOT=process.cwd();
const {applyFigureRule, figureNeeded}=require(path.join(ROOT,'lib/figure.ts'));
const {matchTeachingTopic, matchTeachingSubTopic, matchSubTopicAsChapter}=require(path.join(ROOT,'lib/getPlan.ts'));
const {generateQuestions}=require(path.join(ROOT,'lib/generator.ts'));
const DIST={1:20,2:30,3:30,4:10,5:10};
const gen=(chapterIds,topicIds,count=30)=>generateQuestions({chapterIds,topicIds,
  config:{count,mcqCount:Math.floor(count/2),distribution:DIST,layer:'bihar_board'},
  bank:[],allowNonCommonCore:true}).questions.filter(q=>q.status==='approved');

// Manish ke photo wale sawal: data text me hai, figure nahi chahiye
const q23={textHi:'आकृति के त्रिभुजाकार खेत का आधार 45 सेमी के पैमाने पर 45 मीटर और ऊँचाई 27 मीटर है। खेत का क्षेत्रफल निकालिए।',
  textEn:'Triangular field base 45 m, height 27 m. Find area.',
  figure:{kind:'triangle',labels:['A','B','C','','','45 सेमी']}};
assert.strictEqual(figureNeeded(q23),false,'sawal 23 figure nahi');
assert.ok(!applyFigureRule(q23).figure);
assert.ok(!/आकृति/.test(applyFigureRule(q23).textHi),'text saaf');
const q16={textHi:'एक कमरे की ऊँचाई 4.5 मीटर है और लंबाई तथा चौड़ाई का योग 11 मीटर है। चारों दीवारों पर रंग का खर्च ज्ञात कीजिए।',
  figure:{kind:'cuboid',labels:['11 मीटर (ल+च)','4.5 मीटर','']}};
assert.strictEqual(figureNeeded(q16),false,'sawal 16 figure nahi');
// Zaroorat wali figure rahegi
assert.ok(figureNeeded({textHi:'चाँदे से कोण नापिए।',figure:{kind:'protractor',values:[50]}}));
assert.ok(figureNeeded({textHi:'आकृति में दिखाए गए वर्ग में कितनी सममिति रेखाएँ होती हैं?',figure:{kind:'square',labels:['A','B','C','D']}}));
assert.ok(figureNeeded({textHi:'ग्राफ़ पढ़कर बताइए।',figure:{kind:'bar-graph',values:[1,2]}}));
// Source/PDF se bana sawal ho tab bhi sajawat figure nahi rahegi
// (Manish 22 Dec raat, sawal 18) — zaroorat wali hi bachegi.
assert.strictEqual(figureNeeded(q16,true),false,'source sajawat figure nahi');

// Aam DPP: bina-zaroorat figure na aaye, zaroorat wali aaye
const solid=matchTeachingTopic(101,'Basic geometry','MJ 05');
const area=gen(['c8-rd11']); // Mensuration cuboid/cube jaisa chapter ho to
console.log('mensuration sample fig',area.filter(q=>q.figure).length,'/',area.length);
for(const cls of [5,8,9]){
  const {chaptersForClass}=require(path.join(ROOT,'lib/classes.ts'));
  for(const ch of chaptersForClass(cls)){
    const qs=gen([ch.id],undefined,20);
    for(const q of qs) assert.ok(!q.figure||figureNeeded(q),
      cls+' '+ch.nameEn+' bina-zaroorat figure: '+q.textHi.slice(0,60));
  }
}
console.log('sab class bina-zaroorat figure 0');

// MJ 05 Symmetry: chapter ke roop me bhi, sub-topic ke roop me bhi
const symChap=matchTeachingTopic(101,'Symmetry','MJ 05');
assert.ok(symChap && symChap.chapter.classNo===5);
let qs=gen([symChap.chapter.id],undefined,20);
assert.strictEqual(qs.length,20,'Symmetry chapter 20/20');
console.log('Symmetry chapter 20/20, figure',qs.filter(q=>q.figure).length);
const basic=matchTeachingTopic(101,'Basic geometry','MJ 05');
assert.strictEqual(matchTeachingSubTopic(basic.chapter,'Symmetry'),null);
const subChap=matchSubTopicAsChapter(101,basic.chapter,'Symmetry','MJ 05');
assert.ok(subChap,'Symmetry sub-topic chapter mile');
assert.strictEqual(subChap.chapter.id,symChap.chapter.id);
qs=gen([subChap.chapter.id],[subChap.topicId],20);
assert.strictEqual(qs.length,20,'Symmetry sub-topic 20/20');
assert.ok(qs.every(q=>/सममिति|प्रतिबिंब|परिमाप|क्षेत्रफल|घुमाने/.test(q.textHi)));
console.log('Symmetry sub-topic 20/20, figure',qs.filter(q=>q.figure).length);
// Patterns sub-topic bhi
const pat=matchSubTopicAsChapter(101,basic.chapter,'Patterns','MJ 05');
assert.ok(pat,'Patterns sub-topic chapter mile');
console.log('Patterns ->',pat.chapter.nameEn);
console.log('figure-zaroorat-symmetry test PASS');
