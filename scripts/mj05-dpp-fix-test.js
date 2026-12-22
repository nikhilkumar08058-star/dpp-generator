// MJ 05 DPP na banna (Manish 22 Dec): chapter match + har level sawal
require('sucrase/dist/register').registerTS();
const path=require('path'); const assert=require('assert'); const ROOT=process.cwd();
const {matchTeachingTopic}=require(path.join(ROOT,'lib/getPlan.ts'));
const {generateQuestions}=require(path.join(ROOT,'lib/generator.ts'));
const DIST={basic:{1:60,2:30,3:10,4:0,5:0},moderate:{1:20,2:40,3:30,4:10,5:0},advance:{1:0,2:20,3:40,4:30,5:10},olympiad:{1:0,2:0,3:20,4:40,5:40}};
for(const name of ['Money','Money - unitary method','Unitary Method','Basic geometry','Angles','Polygon','Circle','Symmetry','Patterns','Shapes and Patterns']){
  const m=matchTeachingTopic(101,name,'MJ 05');
  assert.ok(m, name+' match ho'); assert.strictEqual(m.chapter.classNo,5,name+' Class 5 ka hi ho');
  for(const lv of Object.keys(DIST)){
    const r=generateQuestions({chapterIds:[m.chapter.id],config:{count:10,mcqCount:5,distribution:DIST[lv],layer:'bihar_board'},bank:[],allowNonCommonCore:true});
    assert.strictEqual(r.questions.filter(q=>q.status==='approved').length,10,name+' '+lv+' 10/10');
  }
  console.log(name,'->',m.chapter.nameEn,'sab level 10/10');
}
// MJ 07 galat class na ghuse
const m7=matchTeachingTopic(102,'Symmetry','MJ 07'); assert.strictEqual(m7.chapter.classNo,7);
console.log('MJ05 DPP fix test PASS');
