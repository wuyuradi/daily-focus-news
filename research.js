(()=>{'use strict';
const form=document.getElementById('researchForm'),query=document.getElementById('researchQuery'),status=document.getElementById('researchStatus'),submit=document.getElementById('researchSubmit'),clear=document.getElementById('researchClear');
let module=null,generation=0,controller=null;
const translations={'气溶胶辐射强迫':'aerosol radiative forcing','大气辐射传输':'atmospheric radiative transfer','光伏功率预测':'photovoltaic power forecasting','辐射传输':'radiative transfer','遥感':'remote sensing','气溶胶':'aerosol','光伏':'photovoltaic','风电':'wind power','生态':'ecology','植被':'vegetation','气象':'meteorology','气候':'climate','碳汇':'carbon sink','太阳辐射':'solar radiation','大气校正':'atmospheric correction','地下水':'groundwater','干旱':'drought','人工智能':'artificial intelligence','华北':'North China'};
function escape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function url(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:'#';}catch{return '#';}}
function translate(s){let out=s;for(const [key,value] of Object.entries(translations))out=out.replaceAll(key,' '+value+' ');return out.replace(/[,，;；、]+/g,' ').replace(/\s+/g,' ').trim();}
function abstract(data){if(!data||typeof data!=='object')return '';const words=[];for(const [word,positions]of Object.entries(data)){if(!Array.isArray(positions))continue;for(const p of positions)if(Number.isInteger(p)&&p>=0&&p<20000)words.push([p,word]);}const text=words.sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const sentences=text.join(' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().split(/(?<=[.!?。！？])\s+(?=[A-Z0-9一-龥])/);
 const finding=sentences.slice(1).find(x=>/results? (show|indicat|suggest|reveal)|we (found|find|show|demonstrate)|significantly|improved by/i.test(x));
 return [...new Set([sentences[0],finding||sentences.at(-1)])].join(' ').slice(0,950);}
function experts(w){const a=(w.authorships||[]).filter(a=>a.author?.display_name&&a.author.type!=='organization'&&a.author.type!=='software-agent'&&(a.author.orcid||a.author.id));const ordered=[...a.filter(a=>a.is_corresponding||a.author_position==='first'),...a];const seen=new Set();return ordered.filter(a=>{const id=a.author.orcid||a.author.id;if(seen.has(id))return false;seen.add(id);return true;}).slice(0,2).map(a=>({name:a.author.display_name,url:a.author.orcid||a.author.id})).filter(a=>url(a.url)!=='#');}
function paper(w){const text=w.zhAbstract,source=w.primary_location?.source?.display_name||'研究论文';const people=experts(w);return '<article class="research-paper"><h3><a href="'+escape(url(w.doi||w.primary_location?.landing_page_url||w.id))+'" target="_blank" rel="noopener noreferrer">'+escape(w.zhTitle)+'</a></h3><p class="research-meta">'+escape(w.publication_date)+' · '+escape(source)+' · <a href="'+escape(url(w.doi||w.primary_location?.landing_page_url))+'" target="_blank" rel="noopener noreferrer">原文</a></p>'+(text?'<p class="research-abstract">'+escape(text)+'</p>':'')+'<p class="research-experts">相关专家：'+people.map(p=>'<a href="'+escape(url(p.url))+'" target="_blank" rel="noopener noreferrer">'+escape(p.name)+'</a>').join(' · ')+'</p></article>';}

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
 const today=new Date().toISOString().slice(0,10);
 const u=new URL('https://api.openalex.org/works');
 u.search=new URLSearchParams({filter:'title_and_abstract.search:'+translate(topic).replace(/[|:]/g,' ')+',to_publication_date:'+today+',is_retracted:false,has_abstract:true,type:article',sort:'publication_date:desc',per_page:'12',select:'id,title,doi,publication_date,authorships,primary_location,abstract_inverted_index'});
 const response=await fetch(u,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error();
 const seen=new Set();
 const works=(await response.json()).results.filter(w=>{
 const key=w.title?.trim().toLowerCase();
 if(!key||seen.has(key)||!w.publication_date||w.publication_date>today||!experts(w).length||url(w.doi||w.primary_location?.landing_page_url)==='#'||abstract(w.abstract_inverted_index).length<35)return false;
 seen.add(key);return true;
 }).sort((a,b)=>b.publication_date.localeCompare(a.publication_date)).slice(0,4);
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
