import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),html=fs.readFileSync('index.html','utf8');
const key=Function(html.slice(html.indexOf('function periodKey('),html.indexOf('function stories('))+';return periodKey')();
const types=['week','month','quarter','year'],Y='2026-12-31',N='2027-01-01',W='2026-12-28';
const keys=d=>types.map(t=>key(d,t));
assert.deepEqual(keys(Y),[W,'2026-12','2026 Q4','2026']);
assert.deepEqual(keys(N),[W,'2027-01','2027 Q1','2027']);
assert.equal(key('2027-01-03','week'),W);assert.equal(key('2027-01-04','week'),'2027-01-04');
const r=read('briefs.json').records,src=read('replay/candidates.json'),notes=read('replay/rollover-comments.json'),base=read('replay/base.json');
const grade=Function(html.slice(html.indexOf('function priorityGrade('),html.indexOf('async function reviewPage('))+';return priorityGrade')();
const high=base[0].sections[1].refs.find(a=>a.angle);
Object.assign(high,{stage:'available',basis:'在不同积温差下比较跨区迁移与本地精度',check:'核验独立气候区的分类误差'});
assert.equal(grade(high,Y),1);
assert.equal(grade({...high,stage:'routine'},N),0);
assert.equal(grade({...high,rank:[30,25,20,15,10]},N),1);
assert(!/A组|B组|逾期失职/.test(JSON.stringify(notes)));
for(const p of notes)assert.equal(grade(p,N),0);
console.log('PASS existing 86-point study retained, below-threshold comments excluded from watchlist, unreplicated result not a milestone');
const initial=Object.fromEntries(keys(Y).map((k,i)=>[k,{...base[i],through:'2026-12-28'}]));
const archive=structuredClone(r.filter(a=>a.date<=W));
const daily={A:{...r.find(t=>t.date==='2026-12-29'),date:Y},B:{...r.find(t=>t.date==='2026-12-30'),date:N}};
const extras=r.find(t=>t.date==='2026-12-27').body.split('<!--')[0].split(/^### /m).slice(1);
for(const i of [4,7,14,16,21,24]){
 const p=extras[i],id='C'+i;
 src[id]={title:p.split('\n')[0],text:p.split('\n\n')[1],section:Math.floor(i/5),url:p.match(/(?<!!)\[[^\]]+\]\((https:[^)]+)\)/)?.[1]};
 daily.B.body+='\n### '+p;
}
const topic=id=>['A10','B10','B11'].includes(id)?'Cuba':id;
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
const urls=u=>u?.split('?')[0]?.replace(/\/$/,'');
const refKeys=r=>[r.url&&urls(r.url),norm(r.title),r.topic].filter(Boolean);
const index=new Set();
for(const v of base)for(const s of v.sections)for(const a of s.refs)for(const k of refKeys(a))index.add(k);
assert.equal(notes.length,8);
for(const g of ['A','B']){
 const rows=notes.filter(z=>z.id.startsWith(g));
 assert.deepEqual(rows.map(z=>z.period).sort(),types.slice().sort());
 assert(new Set(rows.map(z=>src[z.id].section)).size>=3);
}
const add=(dest,i,p,seen)=>{
 const c=src[p.id],date=p.id.startsWith('A')?Y:N;
 const ref={title:c.title,url:c.url,date,topic:topic(p.id),rank:p.rank,stage:p.stage,basis:p.basis,check:p.check};
 if(!ref.url||refKeys(ref).some(k=>seen.has(k)))return false;
 const sec=dest[key(date,types[i])].sections[c.section];
 assert(p.text?.length>=40);
 assert(daily[date===Y?'A':'B'].body.includes(c.title)&&daily[date===Y?'A':'B'].body.includes(c.url));
 for(const k of refKeys(ref))seen.add(k);
 sec.refs.push(ref);sec.text+=(sec.text?'\n\n':'')+p.text;return true;
};
function compile(feed){
 const out=structuredClone(initial),seen=new Set(index);
 for(const [letter,day] of Object.entries(daily)){
  if(!feed.some(a=>a.date===day.date&&a.quality==='verified'&&!a.partial&&a.body===day.body))break;
  for(const k of keys(day.date)){
   out[k]??={sections:types.concat('extra').map(()=>({text:'',refs:[]}))};
   out[k].through=day.date;
  }
  for(const p of notes.filter(x=>x.id.startsWith(letter))){
   assert(add(out,types.indexOf(p.period),p,seen),'duplicate or invalid pick '+p.id);
   assert(!add(out,(types.indexOf(p.period)+1)%4,p,seen));
  }
  if(letter==='B'){
   for(const i of [1,2,3]){
    const file=out[keys(N)[i]];
    for(const [j,s] of file.sections.entries())if(!s.refs.length){
     for(const [id,c] of Object.entries(src)){
      if(id.startsWith('A')||c.section!==j||!c.text||c.text.length<40)continue;
      if(add(out,i,{id,text:c.text},seen))break;
     }
     assert(s.refs.length,'insufficient reference pool for '+j);
    }
   }
  }
 }
 return out;
}
const a=daily.A,b=daily.B;
const aliasIndex=new Set();
const scratch=structuredClone(initial);
const original={...notes[0],id:'A10',period:'week',text:src.A10.text};
assert(add(scratch,0,original,aliasIndex));
assert(!add(scratch,1,{...original,id:'B11'},aliasIndex));
assert(!add(scratch,2,{...original,id:'B10'},aliasIndex));
console.log('PASS pre-grouped alternate headlines and sources resolve to one event');
for(const feed of [[],[b],[{...a,quality:'draft'},b],[{...a,partial:true},b]])assert.deepEqual(compile(feed),initial);
const old=compile([a]),full=compile([a,b]);
assert.equal(Object.keys(old).length,4);assert.equal(Object.keys(full).length,7);
assert.deepEqual(compile([b,b,a,a]),full);
assert.deepEqual(compile([a,{...b,quality:'draft'}]),old);
for(const k of keys(Y).slice(1))assert.deepEqual(old[k],full[k]);
for(const k of keys(N).slice(1))assert(full[k].sections.every(s=>s.refs.every(r=>r.date===N)));
assert(full[W].sections.every((s,i)=>s.text.startsWith(old[W].sections[i].text)));
for(const p of notes){
 const k=key(p.id.startsWith('A')?Y:N,p.period);
 assert(full[k].sections[src[p.id].section].text.includes(p.text));
 console.log('SELECTED',p.period,p.id,src[p.id].title);
}
const topics=Object.values(full).flatMap(v=>v.sections.flatMap(s=>s.refs.map(a=>a.topic).filter(Boolean)));
assert.equal(new Set(topics).size,topics.length);
console.log('PASS periodKey midnight, January 3 and 4, held drafts, both delays, eight comment integrations, no year bleed, repeated and out-of-order delivery');
const dir=process.env.RUNNER_TEMP+'/rollover';
fs.mkdirSync(dir+'/reviews',{recursive:true});
fs.copyFileSync('index.html',dir+'/index.html');
fs.writeFileSync(dir+'/briefs.json',JSON.stringify({records:[b,a,...archive]}));
function reconcile(){
 let writes=0;
 for(const [k,v] of Object.entries(full)){
  const dest=dir+'/reviews/'+k+'.json',body=JSON.stringify(v);
  if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===body)continue;
  fs.writeFileSync(dest,body);writes++;
 }
 return writes;
}
assert.equal(reconcile(),7);
fs.unlinkSync(dir+'/reviews/2027 Q1.json');
fs.writeFileSync(dir+'/reviews/'+W+'.json',JSON.stringify({...old[W],through:N}));
assert.equal(reconcile(),2);assert.equal(reconcile(),0);
console.log('PASS missing quarter and stale week repaired; second pass zero writes');
