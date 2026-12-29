import {readFile,writeFile} from 'node:fs/promises';
const origin='https://daily-focus-news.newswift4096.chatgpt.site';
async function get(path) {
  for (let attempt=0; ; attempt++) {
    try {
      const r=await fetch(origin+path+'?sync='+Date.now(),{signal:AbortSignal.timeout(45000)});
      if (!r.ok) throw Error('Source HTTP '+r.status+' for '+path);
      return await r.json();
    } catch(error) {
      if (attempt>=2) throw error;
      await new Promise(resolve=>setTimeout(resolve,3000*(attempt+1)));
    }
  }
}
const previous=JSON.parse(await readFile('briefs.json','utf8'));
const list=await get('/api/briefs');
if(!Array.isArray(list.briefs)||list.briefs.length<previous.records.length)throw Error('Incomplete source list; keeping published archive');
const old=new Map(previous.records.map(r=>[r.date,r]));
const dates=new Set();
for(const row of list.briefs){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||dates.has(row.date))throw Error('Invalid or duplicate date');
  dates.add(row.date);
}
if(previous.records.some(r=>!dates.has(r.date)))throw Error('Source omitted existing dates; keeping published archive');
const records=[];
for(let i=0;i<list.briefs.length;i+=8){
  records.push(...await Promise.all(list.briefs.slice(i,i+8).map(async row=>{
    const cached=old.get(row.date);
    if(cached&&cached.updatedAt===row.updatedAt&&cached.summary===row.summary&&cached.quality===row.quality)return cached;
    const record=await get('/api/brief/'+row.date);
    if(record.date!==row.date||typeof record.body!=='string'||!record.body.trim())throw Error('Incomplete source record: '+row.date);
    if (row.date >= '2026-12-29' && (record.quality!=='verified'||record.partial||!record.body.split('<!-- EN-GB -->')[1]?.trim())) {
      throw Error('Incomplete bilingual release '+row.date);
    }
    // Never let a regenerated card overwrite a verified photograph.
    if (/^!\[.*\]\([^)\n]*\.svg\b|自绘|本站绘制|self[- ]drawn|in-house infographic/im.test(record.body)){
      if(cached && !/\.svg\b|自绘/i.test(cached.body)){
        console.warn('Rejected card revision for '+row.date);
        return cached;
      }
      throw Error('Replace generated cards with sourced news photos: '+row.date);
    }
    return record;
  })));
}
records.sort((a,b)=>b.date.localeCompare(a.date));
if(JSON.stringify(records)===JSON.stringify(previous.records)){console.log('Archive already current: '+records[0].date);process.exit(0);}
await writeFile('briefs.json',JSON.stringify({exportedAt:new Date().toISOString(),records}));
console.log(`Updated archive: ${records.length} issues; latest ${records[0].date}`);

// Refresh revised research sections after the second review of measurement scales and study conclusions.
