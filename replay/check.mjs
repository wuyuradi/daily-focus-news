import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const initial=read('replay/base.json'), candidates=read('replay/candidates.json'), patch=read('replay/patch.json');
const periods=['week','month','quarter','year'];
const editions=read('briefs.json').records, lookup=new Map(editions.map(b=>[b.date,b]));
const protectedKeys=['2026-12-28','2026-12','2026 Q4','2026'];
const stable=protectedKeys.map(k=>fs.readFileSync('reviews/'+k+'.json','utf8'));
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
function canonical(url){let u=new URL(url);for(let k of [...u.searchParams.keys()])if(/^utm_|^ref$/.test(k))u.searchParams.delete(k);u.hash='';return u.href.replace(/\/$/,'')}
const seen=new Set();
function duplicate(r,set){
 const ids=['title:'+norm(r.title),r.url&&'url:'+canonical(r.url),r.event&&'topic:'+r.event].filter(Boolean);
 if(ids.some(k=>set.has(k)))return true;
 ids.forEach(k=>set.add(k));return false;
}
for(const v of initial)for(const s of v.sections)for(const r of s.refs)duplicate(r,seen);
assert.equal(patch.length,4);
const approved=new Map();
for(const [i,p] of patch.entries()){
 const c=candidates[p.id];assert(c&&p.period===periods[i]);
 assert.equal(typeof p.text,'string');assert(p.text.length>=[60,80,100,120][i]);
 assert(p.check&&p.basis&&p.stage&&p.rank.length===5&&p.rank.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=[30,25,20,15,10][i]));
 assert(!['rumour','unsupported','duplicate','routine'].includes(p.stage));
 const item=lookup.get(c.date);
 assert(item.quality==='verified'&&!item.partial&&item.body.includes(c.title)&&item.body.includes(c.url));
 assert(!p.text.includes(c.text)&&!p.text.includes(c.title+'。'));
 assert(!duplicate({...c,event:p.id},seen),'duplicate selected');
 approved.set(p.id,p);
 console.log('SELECTED',p.period,p.id,c.title);
}
const dates=['2026-12-29','2026-12-30'];
const base=()=>structuredClone(initial);
function replay(input,feed,choices){
 const out=structuredClone(input),keys=new Set();
 for(const v of out)for(const s of v.sections)for(const r of s.refs)duplicate(r,keys);
 const ok=new Set(feed.filter(b=>b&&b.quality==='verified'&&!b.partial&&b.body===lookup.get(b.date)?.body).map(b=>b.date));
 let through='2026-12-28';
 for(const d of dates){if(!ok.has(d))break;through=d}
 for(const p of choices){
  const c=candidates[p.id],v=out[periods.indexOf(p.period)];
  if(!c||!v||!ok.has(c.date)||c.date>through||!approved.has(p.id))continue;
  const ref={date:c.date,title:c.title,url:c.url,event:p.id,stage:p.stage,rank:p.rank,basis:p.basis,check:p.check};
  const target=v.sections[c.section];
  const present=target.refs.some(r=>r.event===p.id && r.url===c.url);
  if(duplicate(ref,keys)){
   if(present && p.period===approved.get(p.id).period && p.text===approved.get(p.id).text && !target.text.includes(p.text))target.text=target.text.trimEnd()+'\n\n'+p.text;
   continue
  }
  assert.deepEqual(p,approved.get(p.id));
  const s=v.sections[c.section];
  const eligible=p.rank.reduce((x,y)=>x+y,0)>=80&&p.rank.every((val,i)=>val>=[20,16,10,12,6][i]);
  if(eligible)ref.angle=[c.title,p.basis+'。'+p.check+'。'];
  s.refs.push(ref);
  if(!s.text.includes(p.text))s.text=s.text.trimEnd()+'\n\n'+p.text;
 }
 for(const v of out)if(v.through<through)v.through=through;
 return out
}
const [a,b]=dates.map(d=>lookup.get(d));
for(const feed of [[],[b],[{...a,quality:'draft'}],[{...a,partial:true}],[{...a,body:'truncated'}]])assert.deepEqual(replay(base(),feed,patch),initial);
console.log('PASS delay, missing earlier issue, draft, partial and truncated issue held safely');
const first=replay(base(),[a],patch);
assert(first.every(v=>v.through===a.date));
assert.deepEqual(replay(first,[a,{...b,quality:'draft'}],patch),first);
const valid=replay(first,[a,b],patch);
assert.deepEqual(replay(base(),[b,a,b],patch),valid);
assert.deepEqual(replay(valid,[a,b],patch),valid);
assert.deepEqual(replay(valid,[a],patch),valid);
const synthetic=structuredClone(patch[0]);synthetic.period='year';
assert.deepEqual(replay(base(),[a,b],[...patch,synthetic]),valid);
const seed={...candidates[patch[0].id],event:patch[0].id};
const index=new Set();assert(!duplicate(seed,index));
assert(duplicate({...seed,title:'改题',url:seed.url+(seed.url.includes('?')?'&':'?')+'utm_source=again',event:null},index));
assert(duplicate({...seed,title:'二次改题',url:'https://example.org/alternate'},index));
assert(duplicate({...seed,url:'https://example.org/other',event:null},index));
console.log('PASS delayed release, backfill out of order, repeat, no rollback, duplicate title, tracking URL and event with another source');
for(const [i,v] of valid.entries()){
 assert(v.through===b.date&&v.sections.length===5);
 const c=candidates[patch[i].id];
 for(const [j,s] of v.sections.entries()){
  const old=initial[i].sections[j];
  assert.deepEqual(s.refs.slice(0,old.refs.length),old.refs);
  if(c.section===j){assert(s.text.includes(patch[i].text)&&s.text.startsWith(old.text.trimEnd()));assert(s.refs.at(-1).title===c.title)}
  else assert.deepEqual(s,old);
 }
}
const miss=structuredClone(valid);miss[2]=structuredClone(initial[2]);miss[2].through=b.date;
assert.deepEqual(replay(miss,[a,b],patch),valid);
assert.deepEqual(base(),read('replay/base.json'));
assert.deepEqual(stable,protectedKeys.map(k=>fs.readFileSync('reviews/'+k+'.json','utf8')));
console.log('PASS four commentary changes, stale text despite current date repaired, verified content unchanged');

for(const [i,p] of patch.entries()){
 const j=candidates[p.id].section;
 for(const drop of ['text','ref']){
  const half=structuredClone(valid),item=half[i].sections[j];
  if(drop==='text')item.text=initial[i].sections[j].text;
  else item.refs.pop();
  assert.deepEqual(replay(half,[a,b],patch),valid);
 }
 const ref=valid[i].sections[j].refs.at(-1);
 assert.equal(!!ref.angle,p.rank.reduce((a,b)=>a+b,0)>=80&&p.rank.every((v,k)=>v>=[20,16,10,12,6][k]));
}
console.log('PASS eight partial write repairs and separate headline thresholds');
