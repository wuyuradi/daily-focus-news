(()=>{'use strict';
const form=document.getElementById('researchForm'),query=document.getElementById('researchQuery'),status=document.getElementById('researchStatus'),submit=document.getElementById('researchSubmit'),clear=document.getElementById('researchClear');
let module=null,generation=0,controller=null;
const translations={'气溶胶辐射强迫':'aerosol radiative forcing','大气辐射传输':'atmospheric radiative transfer','光伏功率预测':'photovoltaic power forecasting','辐射传输':'radiative transfer','遥感':'remote sensing','气溶胶':'aerosol','光伏':'photovoltaic','风电':'wind power','生态':'ecology','植被':'vegetation','气象':'meteorology','气候':'climate','碳汇':'carbon sink','太阳辐射':'solar radiation','大气校正':'atmospheric correction','地下水':'groundwater','干旱':'drought','人工智能':'artificial intelligence','华北':'North China'};
function escape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function url(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:'#';}catch{return '#';}}
function translate(s){let out=s;for(const [key,value] of Object.entries(translations))out=out.replaceAll(key,' '+value+' ');return out.replace(/[,，;；、]+/g,' ').replace(/\s+/g,' ').trim();}
function abstract(data){if(!data||typeof data!=='object')return '';const words=[];for(const [word,positions]of Object.entries(data)){if(!Array.isArray(positions))continue;for(const p of positions)if(Number.isInteger(p)&&p>=0&&p<20000)words.push([p,word]);}const text=words.sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const sentences=text.join(' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().split(/(?<=[.!?。！？])\s+(?=[A-Z0-9一-龥])/);
 const lines=[...new Set(sentences.filter(x=>x.length>24 && /[.!?。！？]$/.test(x)))];
 if(lines.length<3)return '';
 if(lines.length<=5)return lines.join(' ');
 const method=lines.findIndex((x,i)=>i>0&&/here we|we (use|develop|apply|present|examine|investigate|analy)|using |this study/i.test(x));
 const finding=lines.findIndex((x,i)=>i>0&&/results? (show|indicat|suggest|reveal)|we (found|find|show|demonstrate)|significantly|improved by/i.test(x));
 const indices=new Set([0,method>0?method:1,finding>0?finding:lines.length-2,lines.length-2,lines.length-1]);
 return lines.filter((_,i)=>indices.has(i)).join(' ');
}
function experts(w){const a=(w.authorships||[]).filter(a=>a.author?.display_name&&a.author.type!=='organization'&&a.author.type!=='software-agent'&&(a.author.orcid||a.author.id));const ordered=[...a.filter(a=>a.is_corresponding||a.author_position==='first'),...a];const seen=new Set();return ordered.filter(a=>{const id=a.author.orcid||a.author.id;if(seen.has(id))return false;seen.add(id);return true;}).slice(0,2).map(a=>({name:a.author.display_name,url:a.author.orcid||a.author.id})).filter(a=>url(a.url)!=='#');}
function paper(w){const text=w.zhAbstract,source=w.primary_location?.source?.display_name||'研究论文';const people=experts(w);return '<article class="research-paper"><h3><a data-original-en="'+escape(w.title)+'" href="'+escape(url(w.doi||w.primary_location?.landing_page_url||w.id))+'" target="_blank" rel="noopener noreferrer">'+escape(w.zhTitle)+'</a></h3><p class="research-meta">'+escape(w.publication_date)+' · '+escape(source)+' · <a href="'+escape(url(w.doi||w.primary_location?.landing_page_url))+'" target="_blank" rel="noopener noreferrer">原文</a></p>'+(text?'<p class="research-abstract" data-original-en="'+escape(abstract(w.abstract_inverted_index))+'">'+escape(text)+'</p>':'')+'<p class="research-experts">相关专家：'+people.map(p=>'<a href="'+escape(url(p.url))+'" target="_blank" rel="noopener noreferrer">'+escape(p.name)+'</a>').join(' · ')+'</p></article>';}

async function chinese(input,signal){
 if(/[一-龥]/.test(input)&&!/[a-z]{4,} [a-z]{4,}/i.test(input))return input;
 const endpoint='https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=';
 const response=await fetch(endpoint+encodeURIComponent(input),{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error();
 const output=(await response.json())[0].map(part=>part[0]).join('').trim();
 if(!/[一-龥]/.test(output))throw Error();
 return output;
}
function reset(){
 generation++;controller?.abort();submit.disabled=false;query.value='';status.textContent='';clear.hidden=true;
 module?.remove();module=null;nav();
}
window.addEventListener('brief-rendered',reset);
clear.onclick=reset;
form.onsubmit=async e=>{
 e.preventDefault();
 const topic=query.value.trim();
 if(!topic)return;
 const article=document.getElementById('article');
 if(article.hidden)return;
 reset();query.value=topic;clear.hidden=false;
 controller=new AbortController();
 const {signal}=controller,ticket=generation,timer=setTimeout(()=>{if(ticket===generation)controller.abort()},30000);
 status.textContent='检索中…';
 try{
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/London'});
 // 2026 新锐分区一区. Reviewed title/ISSN pairs only.
 // https://kjc.cdmc.edu.cn/art/2026/4/1/art_299_101218.html
 const tierOne={
  "0028-0836": "NATURE",
  "0036-8075": "SCIENCE",
  "1752-0894": "Nature Geoscience",
  "1758-678X": "Nature Climate Change",
  "2397-334X": "Nature Ecology & Evolution",
  "2522-5839": "Nature Machine Intelligence",
  "2041-1723": "Nature Communications",
  "2375-2548": "Science Advances",
  "0027-8424": "PROCEEDINGS OF THE NATIONAL ACADEMY OF SCIENCES OF THE UNITED STATES OF AMERICA",
  "2157-846X": "Nature Biomedical Engineering",
  "0034-4257": "REMOTE SENSING OF ENVIRONMENT",
  "0924-2716": "ISPRS JOURNAL OF PHOTOGRAMMETRY AND REMOTE SENSING",
  "0196-2892": "IEEE TRANSACTIONS ON GEOSCIENCE AND REMOTE SENSING",
  "1680-7316": "ATMOSPHERIC CHEMISTRY AND PHYSICS",
  "0168-1923": "AGRICULTURAL AND FOREST METEOROLOGY",
  "0306-2619": "APPLIED ENERGY",
  "0196-8904": "ENERGY CONVERSION AND MANAGEMENT",
  "1749-4885": "Nature Photonics",
  "0028-4793": "NEW ENGLAND JOURNAL OF MEDICINE",
  "0960-1481": "Renewable Energy",
  "2397-3722": "npj Climate and Atmospheric Science",
  "0256-1530": "ADVANCES IN ATMOSPHERIC SCIENCES",
  "2212-0947": "Weather and Climate Extremes",
  "2694-1589": "Journal of Remote Sensing",
  "1548-1603": "GIScience & Remote Sensing",
  "1674-9871": "Geoscience Frontiers",
  "1866-3508": "Earth System Science Data",
  "1027-5606": "Hydrology and Earth System Sciences",
  "2190-4979": "Earth System Dynamics"
};
 const flagship='0028-0836|0036-8075';
 const specialist=Object.keys(tierOne).slice(2).join('|');
 const cutoff=new Date(today+'T00:00:00Z'),month=cutoff.getUTCMonth();cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);if(month!==cutoff.getUTCMonth())cutoff.setUTCDate(0);
 async function retrieve(issns){
 const u=new URL('https://api.openalex.org/works');
 u.search=new URLSearchParams({filter:'title_and_abstract.search:'+translate(topic).replace(/[|:]/g,' ')+',primary_location.source.issn:'+issns+',from_publication_date:'+cutoff.toISOString().slice(0,10)+',to_publication_date:'+today+',is_retracted:false,has_abstract:true,type:article',sort:'publication_date:desc',per_page:'12',select:'id,title,doi,publication_date,authorships,primary_location,abstract_inverted_index'});
 const response=await fetch(u,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error();
 return (await response.json()).results;
 }
 const groups=await Promise.allSettled([retrieve(flagship),retrieve(specialist)]);
 if(groups.every(g=>g.status==='rejected'))throw Error();
 const [main,other]=groups.map(g=>g.value||[]);
 const recent=w=>w.publication_date>=cutoff.toISOString().slice(0,10);
 const ranked=[...main.filter(recent),...other.filter(recent)];
 const seen=new Set();
 const pool=ranked.filter(w=>{
 const journal=w.primary_location?.source;
 if(![journal?.issn_l,...(journal?.issn||[])].some(id=>Object.hasOwn(tierOne,id)))return false;
 const key=w.title?.trim().toLowerCase();
 if(!key||seen.has(key)||!w.publication_date||w.publication_date>today||!experts(w).length||url(w.doi||w.primary_location?.landing_page_url)==='#'||abstract(w.abstract_inverted_index).length<35)return false;
 seen.add(key);return true;
 });const chosen=new Set(),works=[];for(const w of pool){const id=w.primary_location.source.id||w.primary_location.source.issn_l;if(chosen.has(id))continue;chosen.add(id);works.push(w);if(works.length===4)break}for(const w of pool){if(works.length===4)break;if(!works.includes(w))works.push(w)}works.sort((a,b)=>b.publication_date.localeCompare(a.publication_date));
 if(ticket!==generation)return;
 status.textContent='翻译中…';
 const papers=(await Promise.allSettled(works.map(async w=>{
 const [zhTitle,zhAbstract]=await Promise.all([chinese(w.title,signal),chinese(abstract(w.abstract_inverted_index),signal)]);
 return paper({...w,zhTitle,zhAbstract});
 }))).filter(r=>r.status==='fulfilled').map(r=>r.value);
 if(ticket!==generation)return;
 if(!papers.length){status.textContent=works.length?'翻译暂不可用，请重试':'暂无相关论文';return;}
 module=document.createElement('section');module.id='researchModule';module.className='research-panel';
 module.innerHTML='<h2 id="researchHeading">研究主题 · '+escape(topic)+'</h2>'+papers.join('');
 const first=article.querySelector('#section-1');
 if(first)first.before(module);else article.prepend(module);
 nav();status.textContent=papers.length<works.length?'部分译文暂不可用':'';
 module.scrollIntoView({block:'start'});
 }catch{if(ticket===generation)status.textContent='检索失败，请重试';}finally{clearTimeout(timer);}
};
})();
