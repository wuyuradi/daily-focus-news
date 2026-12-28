const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const records=JSON.parse(fs.readFileSync('briefs.json')).records,archive=new Map(records.map(r=>[r.date,r.body]));
const entries=fs.readdirSync('reviews').filter(f=>f.endsWith('.json'));
const keys=['2026-12-28','2026-12','2026 Q4','2026'];
const read=k=>fs.readFileSync('reviews/'+k+'.json','utf8');
const clean=Object.fromEntries(entries.map(f=>[f.slice(0,-5),JSON.parse(read(f.slice(0,-5)))]));
const fingerprint=()=>crypto.createHash('sha256').update(entries.map(f=>fs.readFileSync('reviews/'+f)).join('')).digest('hex');
const before=fingerprint();
function check(data,key){
 const errors=new Set(),v=data[key];
 if(!v)return ['missing'];
 if(v.through!==records[0].date)errors.add('stale');
 let paragraphs=[],titles=new Set();
 for(const [id,row] of Object.entries(data))if(id!==key)for(const s of row.sections){paragraphs.push(s.text);for(const ref of s.refs)titles.add(ref.title)}
 for(const s of v.sections){
 if(paragraphs.includes(s.text))errors.add('duplicate');
 paragraphs.push(s.text)
 for(const r of s.refs){
 if(titles.has(r.title))errors.add('duplicate');
 titles.add(r.title)
 if(!archive.get(r.date)?.includes(r.title))errors.add('broken');
 }
 }
 return [...errors];
}
for(const key of keys){
 const orig=clean[key];assert.deepEqual(check(clean,key),[]);
 for(const fault of ['missing','stale','duplicate','broken','wrongDate']){
 const copy=structuredClone(clean),v=copy[key];
 if(fault==='missing')delete copy[key];
 if(fault==='stale')v.through='2026-12-27';
 if(fault==='duplicate')v.sections[2]=structuredClone(v.sections[0]);
 if(fault==='broken')v.sections[1].refs[0].date='1970-01-01';
 if(fault==='wrongDate')v.sections[1].refs[0].date='2026-10-20';
 const issues=check(copy,key);
 assert(issues.includes(fault==='wrongDate'?'broken':fault));
 if(issues.includes('missing')||issues.includes('stale'))copy[key]=JSON.parse(read(key));
 if(issues.includes('duplicate')){const seen=new Set();v.sections.forEach((s,i)=>{if(seen.has(s.text))v.sections[i]=JSON.parse(read(key)).sections[i];seen.add(s.text)})}
 if(issues.includes('broken'))for(const s of v.sections)for(const r of s.refs)if(!archive.get(r.date)?.includes(r.title)){
 const hits=records.filter(x=>x.body.includes(r.title));assert.equal(hits.length,1);r.date=hits[0].date
 }
 assert.deepEqual(check(copy,key),[]);assert.deepEqual(copy,clean);
 }
 console.log('CHECK repaired',key)
}
assert.equal(before,fingerprint());console.log('CHECK no mutation',before);
(async()=>{
 const b=await require('playwright-core').chromium.launch({channel:'chrome'}),p=await b.newPage(),home='https://wuyuradi.github.io/daily-focus-news/';
 p.setDefaultTimeout(6500)
 await p.clock.setFixedTime(new Date('2026-12-28T10:05:00Z'))
 await p.route('**/*',r=>{
 const u=decodeURIComponent(r.request().url().split('?')[0]);
 if(u===home)return r.fulfill({contentType:'text/html',path:'index.html'});
 if(u.startsWith(home)&&/\.(json|js)$/.test(u)&&fs.existsSync(u.slice(home.length)))return r.fulfill({path:u.slice(home.length)});
 return r.abort()
 })
 for(const height of [650,768,864]){
 await p.setViewportSize({width:1366,height})
 await p.goto(home+'?date=2026-11-30')
 await p.waitForSelector('#article h2');await p.waitForTimeout(250)
 const day=p.locator('#dates [aria-current=date]')
 const box=await day.boundingBox();console.log('CHECK calendar',height,box.y+box.height)
 assert(box.y+box.height<=height);assert.equal(await day.innerText(),'28')
 await p.selectOption('.ym select:nth-child(2)','10')
 await p.click('[data-date="2026-10-20"]');await p.waitForSelector('[data-date="2026-10-20"].active')
 await p.click('#goToday');await p.waitForSelector('[aria-current=date].active')
 }
 const links=new Set()
 for(const kind of ['week','month','quarter','year']){
 await p.goto(home+'?review='+kind)
 await p.waitForSelector('.column')
 assert.equal(await p.locator('.column').count(),5)
 assert.equal(await p.locator('.watchlist h2').count(),2)
 console.log('CHECK priority',kind,await p.locator('.watchlist h2').first().innerText())
 await p.setViewportSize({width:375,height:760})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const h of await p.locator('.citation a:first-child').evaluateAll(aa=>aa.map(a=>a.href)))links.add(h)
 }
 for(const h of links){
 await p.goto(h);await p.waitForFunction(d=>document.title.startsWith(d)&&!!document.querySelector('#article h2'),new URL(h).searchParams.get('date'))
 }
 console.log('CHECK browser review and links passed',links.size);await b.close()
})().catch(e=>{console.error(e);process.exit(1)})