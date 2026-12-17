/**
 * Compares the Arabic text server-rendered for every ayah of all 114 surahs with the API's text.
 * Read-only. Needs a running app:  npm run test:quran-text -- http://localhost:3000
 * API base defaults to production; override with API_URL.
 */
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const API = process.env.API_URL || 'https://quranpilot.com/api/v1';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<40;i++){try{await fetch(BASE+'/about');break}catch{await sleep(500)}}
const get=async(u,json)=>{for(let t=0;t<4;t++){try{const r=await fetch(u,{signal:AbortSignal.timeout(60000)});if(r.ok)return json?await r.json():await r.text();if(r.status===429){await sleep(8000);continue}throw new Error(r.status+' '+u)}catch(e){if(t===3)throw e;await sleep(1500)}}throw new Error('retries '+u)};
const slugSrc=await get(BASE+'/sitemaps/surahs.xml');
const slugs=[...slugSrc.matchAll(/<loc>https:\/\/quranpilot.com\/([^<?]+)<\/loc>/g)].map(m=>m[1]).filter(s=>!s.includes('/')).slice(0,114);
if(slugs.length!==114) throw new Error('expected 114 slugs, got '+slugs.length);
const counts=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const jobs=[];
counts.forEach((n,i)=>{for(let p=1;p<=Math.ceil(n/25);p++)jobs.push({s:i+1,p,from:(p-1)*25+1,to:Math.min(n,p*25)})});
const decode=t=>t.replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
const text=h=>decode(h.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,'')).replace(/\s+/g,'');
let ok=0,pages=0;const problems=[],how={uthmani:0,tajweed:0,indopak:0};
const q=[...jobs];
await Promise.all(Array.from({length:4},async()=>{while(q.length){const j=q.shift();
  try{
    const [html,api]=await Promise.all([get(`${BASE}/${slugs[j.s-1]}${j.p>1?'?page='+j.p:''}`),get(`${API}/quran/surahs/${j.s}/ayahs?page=${j.p}&limit=${counts[j.s-1]<=25?counts[j.s-1]:25}`,true)]);
    const body=html.replace(/<script\b[\s\S]*?<\/script>/g,'');
    const marks=[...body.matchAll(/data-ayah-number="(\d+)"/g)];
    for(const a of api){
      if(a.number<j.from||a.number>j.to)continue;
      const k=marks.findIndex(m=>+m[1]===a.number);
      if(k<0){problems.push(`${j.s}:${a.number} not rendered`);continue}
      const next=marks.find((m,x)=>x>k&&+m[1]!==a.number);
      const seg=text(body.slice(marks[k].index,next?next.index:undefined));
      const c={uthmani:a.textUthmani,tajweed:(a.textTajweed||'').replace(/<span class=end>[^<]*<\/span>/g,'').replace(/<[^>]+>/g,''),indopak:a.textIndopak||''};
      const hit=Object.entries(c).find(([,v])=>v&&seg.includes(v.replace(/\s+/g,'')));
      if(hit){ok++;how[hit[0]]++}else problems.push(`${j.s}:${a.number} text differs :: ${seg.slice(0,160)}`);
    }
  }catch(e){problems.push(`surah ${j.s} page ${j.p}: ${e.message}`)}
  if(++pages%50===0)console.log(`${pages}/${jobs.length} slices, ${ok} ayahs verified, ${problems.length} problems`);
}}));
const out={date:new Date().toISOString(),surahs:114,slices:jobs.length,ayahsExpected:counts.reduce((a,b)=>a+b),ayahsVerified:ok,matchedAgainst:how,problems};
console.log(JSON.stringify({...out,problems:problems.slice(0,15),problemCount:problems.length},null,1));
process.exit(problems.length || ok !== out.ayahsExpected ? 1 : 0);
