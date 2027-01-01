// Run from repository root with node scripts/test-release.mjs.
// Execute the actual sync program with isolated network, subprocess and filesystem doubles.
import {readFile} from 'node:fs/promises';
const exercise=async (source)=>{
let archive=JSON.parse(await readFile('briefs.json','utf8')),old=archive.records,dates=old.map(({date,updatedAt,summary,quality})=>({date,updatedAt,summary,quality}));
let FN=Object.getPrototypeOf(async()=>{}).constructor;
let fn=new FN('readFile','writeFile','fetch','spawnSync','process','console','AbortSignal','setTimeout',source.replace(/^import .*$/gm,'').replace('process.exit(0);','return;'));
let base=old.find(r=>r.date==='2027-01-01'),sep='<!-- EN-GB -->',parts=base.body.split(sep);
function fixture(n=25){return {...base,date:'9999-12-31',newsCount:n,body:parts.map((p,l)=>{let j=0;return p.split(/^### /m).map((s,i)=>i?'### '+s.split('\n')[0]+'\n![Real scene '+(++j)+'](https://example.org/'+j+'.jpg)\n*'+(l?'Photo: ':'图：')+'scene [credit](https://example.org/press)*\n['+(l?'Source: ':'来源：')+'press](https://example.org/report)\n\n'+(s.match(/^## .+$/m)?.[0]??'')+'\n':s).join('')}).join(sep)}}
let good=fixture(),checked=0;
async function run(r,expect,decode=true,list=null){
let saved=null,calls=0,err='';
try{await fn(async()=>JSON.stringify(archive),async(p,s)=>{saved=JSON.parse(s)},async u=>({ok:true,json:async()=>u.includes('/api/briefs?')?{briefs:list??(r?[r,...dates.filter(x=>x.date!==r.date)]:dates)}:r}),(_,args,opt)=>{calls++;if(JSON.parse(opt.input)[0].items.length!==25)throw Error('count');return {status:decode?0:1,stdout:''}}, {platform:'linux',env:{}},{log(){},warn(){},error(){}},{timeout(){}},()=>{})}catch(e){err=e.message}
let got=err?'reject':saved?'write':'same';if(got!==expect||err&&saved||got==='write'&&(calls!==1||JSON.stringify(saved.records.slice(1))!==JSON.stringify(old)))throw Error([checked,expect,got,err].join(' / '));checked++}
await run(null,'same');await run(good,'write');await run(good,'reject',false);
for(let i=1;i<=25;i++){let x='![Real scene '+i+'](https://example.org/'+i+'.jpg)';for(let body of [good.body.replace(x,''),good.body.replaceAll(x,''),good.body.replace(x,x.replace('.jpg','.png')),good.body.replaceAll(x,x.replace('/'+i+'.jpg','/'+(i===1?2:1)+'.jpg'))])await run({...good,body},'reject')}
for(let r of [{...base,date:good.date},{...good,partial:true},{...good,quality:'pending'},{...good,newsCount:24},{...good,body:good.body.replace('图：','')},{...good,body:good.body.replace('来源：','')},{...good,body:good.body.replaceAll('/1.jpg','/1.svg')},{...good,body:good.body.replaceAll('Real scene 1','自绘')},{...good,body:good.body.replace(sep,'')},{...good,body:good.body.replaceAll('https://example.org/1.jpg','http://example.org/1.jpg')}])await run(r,'reject');
await run(null,'reject',true,dates.slice(1));await run(null,'reject',true,dates.concat(dates[0]));await run({...good,body:good.body.replaceAll('Real scene 1','AI-generated image')},'reject');await run({...good,partial:undefined},'reject');await run({...base,updatedAt:'changed',body:base.body.replace(/^!\[.*$/gm,'')},'reject');return checked};
console.log('Archive regression checks passed:',await exercise(await readFile('scripts/sync-archive.mjs','utf8')));
