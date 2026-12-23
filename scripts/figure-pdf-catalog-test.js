// Manish 23 Dec figure PDF catalog test
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const fig=fs.readFileSync(path.join(root,"lib/figure.ts"),"utf8");
const cat=fs.readFileSync(path.join(root,"lib/figureCatalog.ts"),"utf8");
const route=fs.readFileSync(path.join(root,"app/api/hybrid/route.ts"),"utf8");
let fail=0; const ok=(c,m)=>{console.log((c?"PASS":"FAIL")+" "+m); if(!c)fail++;};
for(const k of ["polygon","ring","capsule","double-cone","shaded-square-circle","running-track"])
  ok(fig.includes(`"${k}"`)&&fig.includes(`case "${k}"`),k+" kind+SVG");
for(const a of ["pentagon","hexagon","concentric","secant","quadrant","median","pictograph","shuttlecock","pen-stand","cross-road"])
  ok(fig.includes(`"${a}"`),a+" alias");
for(const w of ["capsule","double-cone","running-track","shaded-square-circle","composite-solid","geometry-figure"])
  ok(cat.includes(w),"catalog "+w);
ok(route.includes("FIGURE_CATALOG_RULE"),"AI prompt me catalog");
console.log(fail?fail+" FAIL":"ALL PASS"); process.exit(fail?1:0);
