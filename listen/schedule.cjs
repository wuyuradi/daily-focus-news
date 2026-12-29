const cast=[["Maya","23","London","Architecture student"],["Arthur","56","London","Train conductor"],["Zoe","28","Manchester","Buyer"],["Ravi","39","Manchester","Finance manager"],["Fiona","42","Edinburgh","Remote sensing scientist"],["Callum","31","Edinburgh","Weather engineer"],["Carys","63","Cardiff","Librarian"],["Gareth","54","Cardiff","Councillor"],["Erin","19","Belfast","Apprentice baker"],["Finn","26","Belfast","Greengrocer"],["Nina","34","Glasgow","Radio presenter"],["Malik","47","Glasgow","Property manager"],["Helen","58","Oxford","Writing tutor"],["Leo","29","Oxford","Doctoral student"],["Jade","24","Bristol","Harbour coordinator"],["Oscar","38","Bristol","Boat operator"],["Moira","60","Aberdeen","Wind farm manager"],["Ewan","27","Aberdeen","Marine engineer"],["Olive","68","York","Retired teacher"],["Theo","22","York","Waiter"],["Priya","32","Swansea","Town planner"],["Rhys","43","Swansea","Bookseller"],["Maeve","37","Derry","Photographer"],["Sean","59","Derry","Bus driver"]];
const base=[["01",0,0,0,0,0,38.734],["02",0,0,0,0,0,42.722],["03",0,0,0,0,0,50.529],["04",0,0,0,0,0,42.164],["05",0,0,0,0,0,29.362],["06",0,0,0,0,0,39.998],["07",0,0,0,0,0,49.222],["08",0,0,0,0,0,31.696],["09",0,0,0,0,0,38.8],["10",0,0,0,0,0,31.723],["11",0,0,0,0,0,34.779],["12",0,0,0,0,0,36.899],["13",0,0,0,0,0,44.163],["14",0,0,0,0,0,41.928],["15",0,0,0,0,0,38.989],["16",0,0,0,0,0,41.066],["17",0,0,0,0,0,48.444],["18",0,0,0,0,0,46.172],["19",0,0,0,0,0,60.865],["20",0,0,0,0,0,54.227],["21",0,0,0,0,0,36.405],["22",0,0,0,0,0,41.429],["23",0,0,0,0,0,42.422],["24",0,0,0,0,0,51.085],["25",0,0,0,0,0,53.059],["26",0,0,0,0,0,39.043],["27",0,0,0,0,0,50.478],["28",0,0,0,0,0,42.457],["29",0,0,0,0,0,45.761],["30",0,0,0,0,0,52.818],["31",0,0,0,0,0,36.437],["32",0,0,0,0,0,44.689]];
const extras=[[23,"Birmingham","Life","Rail replacement service","Rail replacement service","Sean is making a station announcement. Listen for the change of pick-up point.","Attention please. Owing to engineering work, the next service to Wolverhampton will be replaced by a bus. If you travelled this way last weekend, please note that the pick-up point has changed. Leave the station by the main entrance, turn left at the taxi rank and follow the yellow signs to the coach park. The bus outside the ticket office is for Coventry. Please keep your rail ticket handy, as you may be asked to show it before you board.",""],[2,"London","Work","Your first morning","Your first morning","Zoe has left a message for a new starter. What should they bring?","Hi, it’s Zoe. Just a quick one about Monday. You might have seen nine o’clock on the invitation. That’s when the building opens, but there’s no need to be here until quarter past. Give my name at reception and they’ll print you a visitor’s pass. You’ll need photo ID for that. Don’t worry about bringing a laptop. There’s one waiting on your desk. The team usually goes out for a coffee at eleven, so you’ll get a chance to meet everyone then.",""],[4,"Edinburgh","Research","A change to the seminar","A change to the seminar","Fiona is updating her research group. Listen for two different room numbers.","A quick reminder about the seminar this afternoon. We’ve had rather more people sign up than expected, so we’ve moved from room fourteen to the lecture theatre on the ground floor. The talk itself starts at two. Anyone presenting a poster should still go to room fourteen at half past one to put it up. There’ll be tea and coffee in the foyer afterwards. If you’re joining online, the link in your calendar hasn’t changed.",""],[11,"Glasgow","Life","Access to the flat","Access to the flat","Malik is leaving a voicemail for a tenant. Listen for the choice of appointments.","Hello, this is Malik calling about the loose window in your living room. I’ve managed to get hold of the joiner. He’s got a cancellation tomorrow morning, but he’d need to be in by eight. Failing that, he could come on Friday between twelve and three. I know you work nights, so I haven’t confirmed either appointment. Would you give me a call before five today and let me know which suits you better? Thanks very much.",""],[6,"Cardiff","Meetings","Matters arising","Matters arising","Carys opens a committee meeting. Listen for what has already been agreed.","Before we start, can I check that everyone has the revised agenda? Thank you. There’s one correction to the minutes of our last meeting. We agreed to get quotes for a new projector. We didn’t agree to buy one. I’d be grateful if that could be amended. Now, our guest speaker needs to leave at half past six, so with your agreement I’ll bring item five forward. We’ll take questions straight after her presentation and come back to the budget at the end.",""],[19,"York","Life","A message from the café","A message from the café","Theo is confirming a group booking. Which details does he still need?","Hello, it’s Theo from the café in York. We’ve put two tables together for your party of eight on Sunday. We can fit a high chair at the end, so that won’t be a problem. What I wanted to check was whether you’d like to order from the Sunday menu or have afternoon tea. We need a little notice for the latter because we bake the scones to order. If you could let us know by Friday lunchtime, that would be lovely.",""],[3,"Manchester","Work","Claiming travel expenses","Claiming travel expenses","Ravi explains how his team handles expenses. Listen for the difference between a ticket and a receipt.","A few people asked me about the train fares for last week’s conference. If you bought your own ticket, please attach the booking confirmation showing what you actually paid. A screenshot of the timetable won’t do, I’m afraid. Where two people shared a taxi, only one of you should put the fare through. Just add the other person’s name in the notes. I’ll be processing the claims on Thursday, so please get them to me by Wednesday afternoon.",""],[5,"Aberdeen","Research","The sensor on the roof","The sensor on the roof","Callum is recording a handover note. Listen for the gap that should be flagged.","The rooftop sensor was taken offline at ten past nine this morning while we cleaned the dome. It came back on at twenty-five past. You’ll see a few low values just before that, when I was standing in front of it. Please flag those as well. I’ve put the cleaning log in the shared folder, along with a photograph of the instrument before and after the visit. I haven’t changed any of the calibration settings.",""],[18,"Oxford","Life","Collecting a prescription","Collecting a prescription","Olive is asking a neighbour for a favour. Listen for the landmarks.","It’s Olive here. Thanks ever so much for offering to pick up my prescription. It’s the little chemist opposite the post office, not the one inside the supermarket. They’ve sent me a text to say it’s ready. I’ll be out walking the dog when you get back, so there’s no rush to come straight round. I’ll pop over to yours after lunch if that’s all right. Oh, and I’ve still got your umbrella. I’ll bring it with me.",""],[20,"Swansea","Meetings","The consultation closes","The consultation closes","Priya is closing a public meeting. Listen for the two ways to respond.","We’ve had a lot of questions about the proposed cycle lane. Tonight was an opportunity to look at the drawings, rather than a final decision on the route. If you’d like your comments to be included in the report, please fill in the online form or leave a written response at the library. We’re keeping both options open until the end of next week. We’ll publish a summary of the responses before the plans go back to the committee.",""],[14,"Bristol","Work","Taking a delivery","Taking a delivery","Jade is briefing the afternoon team. Which entrance stays open?","The main gate is closed until the scaffolding comes down. Pedestrians can still use the side entrance, but delivery drivers will need to go round the back. We’re expecting six boxes of leaflets this afternoon. Count them before you sign, because the last batch arrived in two separate deliveries. Keep one box in reception and put the other five in the store cupboard. If the driver asks for a contact number, give them the office line rather than your mobile.",""],[1,"London","Life","Mind the platform change","Mind the platform change","Arthur has an announcement for passengers. Listen for which train is moving.","This is a platform alteration. The twelve sixteen service to Cambridge will now depart from platform eleven, not platform seven as previously advertised. Passengers for the twelve twenty service to Ely should remain on platform seven. Both trains are running on time. If you need step-free access, please use the lifts beside the main departure board. A member of staff in a blue jacket will be there to assist you.",""],[13,"Cambridge","Research","A request for the raw data","A request for the raw data","Leo is leaving a message for a collaborator. Which version of the data does he need?","Hi, it’s Leo. Thanks for sending the monthly averages. They’re useful for the overview, but I’m trying to match individual satellite passes to the ground observations. Would it be possible to share the original half-hourly files, including the quality flags? Even a single week would help me test the code. If the files are too large for email, I can send you a link to our university’s file transfer service. There’s no need to reformat anything.",""],[21,"Swansea","Life","A book on order","A book on order","Rhys is calling a customer from his bookshop. How long will he hold the book?","Good afternoon. It’s Rhys from the bookshop. The paperback you ordered has arrived a little earlier than we thought. We’ll keep it behind the counter until Saturday afternoon. If you can’t get into town this week, just ring us and we’ll put it aside for longer. There’s a slight mark on the back cover. You’re welcome to have a look before you pay, or I can order another copy if you’d prefer.",""],[16,"Aberdeen","Meetings","A decision deferred","A decision deferred","Moira is summing up a project meeting. Listen for what the team can do immediately.","We’ve agreed to go ahead with the survey, but we’re holding off on hiring a vessel until we’ve seen the updated forecast. In the meantime, could everyone check their travel arrangements and make sure the bookings can be changed? There’s no point paying for a second night in a hotel if we end up coming straight back. I’ll send round a decision by midday tomorrow. Unless you hear otherwise, keep Friday free.",""]];
const books=[[1661,"The Adventures of Sherlock Holmes","The Adventures of Sherlock Holmes","Arthur Conan Doyle",21,"London"],[161,"Sense and Sensibility","Sense and Sensibility","Jane Austen",6,"Sussex"],[35,"The Time Machine","The Time Machine","H. G. Wells",11,"Richmond"],[120,"Treasure Island","Treasure Island","Robert Louis Stevenson",1,"Bristol"],[11,"Alice’s Adventures in Wonderland","Alice’s Adventures in Wonderland","Lewis Carroll",18,"Oxford"],[244,"A Study in Scarlet","A Study in Scarlet","Arthur Conan Doyle",7,"London"],[1342,"Pride and Prejudice","Pride and Prejudice","Jane Austen",12,"Hampshire"],[36,"The War of the Worlds","The War of the Worlds","H. G. Wells",5,"Surrey"]];
const waitGap=4,dayNo=d=>Math.floor((Date.parse(d+'T00:00Z')-Date.UTC(2026,11,17))/86400000);
function clean(s){return s.replace(/!\[.*?\]\(.*?\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+|[*_#\x60]|<[^>]*>/g,' ').replace(/\s+/g,' ').trim()}
function chunks(s){
 const sentences=s.replace(/\s+/g,' ').trim().split(/(?<!\bMr|\bMrs|\bDr|\bSt|\bMs|\bProf|\bJr|\bSr)(?<=[.!?][”’"']?)\s+(?=[“‘"A-Z0-9])/);
 let out=[];
 for(let line of sentences){
  while(line.length>225){
   const cut=Math.max(...[', ','; ',': ',' — '].map(c=>line.lastIndexOf(c,212)));
   const n=cut>75?cut+1:line.lastIndexOf(' ',210);
   if(n<=0)break;
   out.push(line.slice(0,n));line=line.slice(n).trim()
  }
  if(line)out.push(line)
 }
 return out
}
function timed(rows){
 let t=0;let lines=rows.map(([p,en,cn])=>{let x=[p,en,cn,+t.toFixed(2)];t+=en.trim().split(/\s+/).length*.397+.37;return x});
 return [t,lines]
}
function storyGroups(s){
 return s.replace(/\r/g,'').split(/^##\s+/m).map(section=>section.split(/^###\s+/m).slice(1).map(part=>{
  const [title,...rest]=part.split('\n');
  const stampLine=rest.find(t=>/^\*\*(?:Date|Published|First published|Updated|Status)\b/i.test(t.trim()));
  const stampParts=stampLine?.match(/^(\*\*.*?\*\*)\s*(.*)$/);
  const stamp=stampParts?.[1]||stampLine||"";
  let body=rest.flatMap(t=>t===stampLine?[stampParts?.[2]||""]:[t]).filter(t=>!/^(\s*$|\s*!|[\[|#>]|[-+]\s|\*[^*]|(?:\*\*)?(?:Related experts|Sources?|Image|Photo|Experts?)[：:])/i.test(t)).map(clean).filter(t=>t.length>20&&!/^(?:https|www\.|DOI:|ORCID)/.test(t)).join(' ');
  return [clean(title),body,clean(stamp)]
 })).filter(group=>group.length>=3).slice(0,5)
}
function newsShows(issue){
 if(!issue?.body?.includes('<!-- EN-GB -->')||issue.partial||issue.quality!=='verified')return [];
 let [,en]=issue.body.split('<!-- EN-GB -->'),date=issue.date;
 const sig=t=>t.split(/\r?\n/).map(l=>l.replace(/^\*\*/,'').match(/^\s*([1-5])[.、)]\s*(.+)$/)).filter(Boolean).slice(0,5).map(m=>clean(m[2]));
 let a=sig(en),z=[],news=[],cn=[];
 const label=new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 function add(n,title,subtitle,lines){news.push(['N'+n,'News',date,title,subtitle,'B2',...timed(lines),{issue:date}])}
 if(a.length===5)add(0,'Five signals','Five signals',[[10,'This is Nina with the English briefing for '+label+'. Here are five things to listen out for.','With Nina · '+date+' Five signals'],...a.map((line,i)=>[10,line,z[i]||''])]);
 let names=['Technology','Science and energy','Life in Britain','World affairs','Economy and finance'],topics=names;
 storyGroups(en).forEach((group,i)=>{
  let rows=[[10,'You’re listening to '+names[i]+', from the briefing for '+label+'. I’m Nina.','With Nina · '+date+' · '+topics[i]]];
  for(let [j,[title,body,stamp]] of group.entries()){
   if(!body||!title)continue;
   let pair=cn[i]?.[j]||[];
   rows.push([10,title,pair[0]||'']);if(stamp)rows.push([10,stamp,pair[2]||'']);
   let sentences=chunks(body);
   for(const line of sentences)rows.push([10,line,'']);
  }
  if(rows.length>=4)add(i+1,names[i],topics[i],rows)
 });return news
}
function makeDay(base,library,date,issue){
 const day=Math.max(0,dayNo(date)),shows=base.slice(),daily=[],news=newsShows(issue);
 let sets=[[16,0,23,10,19,5,26,6,30,24],[17,9,18,2,27,11,22,8,28,13],[20,1,21,3,29,7,25,4,31,12]];
 const talk=sets[day%3].slice();
 if(day%3===2&&day%2)talk[talk.length-1]=15;
 const add=s=>shows.push(s)-1;
 let reports=news.map(add);
 const drills=extras.slice(day%3*5,day%3*5+5).map(([p,city,c,en,zh,intro,body,summary],j)=>{
 let parts=chunks(body),rows=[[p,intro,'With · '+cast[p][0]]];
 parts.forEach((x,k)=>rows.push([p,x,k===0?summary:'']));
 return add(['P'+(j+1),c,city,en,zh,'B1',...timed(rows),{practice:true}]);
 });
 let budget=3600-[...talk,...reports,...drills].reduce((t,i)=>t+shows[i][6]+waitGap,0);
 const readings=[];
 const b=day%books.length,[id,name,cn,author,reader,city]=books[b];
 if(library?.[b]?.length){
  const paras=library[b].slice(),start=Math.floor(day/books.length)%3;
  let cursor=Math.floor(paras.length*start/3),slices=0;
  while(budget>22&&slices<12){
   let step=Math.max(1,Math.round(budget/300)),goal=budget/step-waitGap;
   let intro=slices===0?'Our reader is '+cast[reader][0]+'. You’ll hear an extract from '+name+', by '+author+'.':'Back to '+name+'. Part '+(slices+1)+', read by '+cast[reader][0]+'.';
   let lines=[[reader,intro,cast[reader][0]+' reads '+author]],done=false;
   while(!done){
    let p=paras[cursor++%paras.length];
    for(let piece of chunks(p)){
     lines.push([reader,piece,'']);
     if(timed(lines)[0]>=goal&&(/[.!?][”’"']?$/.test(piece)||timed(lines)[0]>goal+18)){done=true;break}
    }
    if(done&&cursor>0){let rest=chunks(p).slice(chunks(p).indexOf(lines.at(-1)[1])+1);if(rest.length){cursor--;paras[cursor%paras.length]=rest.join(' ')}}
   }
   let episode=['L'+(slices+1),'Classics',city,name,cn+' · '+(slices+1),'C1',...timed(lines),{book:id}];
   readings.push(add(episode));budget-=episode[6]+waitGap;slices++
  }
 }
 for(let n=0;talk.length||reports.length||readings.length||drills.length;n++){
  if(talk.length)daily.push(talk.shift());
  if(reports.length)daily.push(reports.shift());
  if(talk.length)daily.push(talk.shift());
  if(readings.length)daily.push(readings.shift());if(drills.length)daily.push(drills.shift())
 }
 return {shows,daily}
}

const fs=require('node:fs');
async function run(){
 const date=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/London'});
 let issue=JSON.parse(fs.readFileSync('briefs.json')).records[0];
 try{const r=await fetch('https://daily-focus-news.newswift4096.chatgpt.site/api/brief/'+date,{signal:AbortSignal.timeout(15000)});if(r.ok){const item=await r.json();if(item.date===date&&item.quality==='verified'&&!item.partial)issue=item}}catch{}
 if(issue.date!==date)throw Error('Awaiting the new edition');
 const english=issue.body.split('<!-- EN-GB -->')[1]||'';
 const groups=storyGroups(english);
 if(groups.length!==5||groups.some(group=>group.length<3||group.some(([title,body])=>!title||!body)))
   throw Error('Missing English stories in the approved edition');
 const {shows}=makeDay(base,JSON.parse(fs.readFileSync('listen/library.json')),date,issue);
 const clips=shows.slice(32).map(e=>({id:e[0],lines:e[7].map(r=>[r[0],r[1]])}));
 if(clips.filter(e=>e.id.startsWith('N')).length!==6||clips.length<12)throw Error('Incomplete programme');
 if(clips.some(c=>c.lines.some(([,line])=>/\p{Script=Han}/u.test(line))))throw Error('Unexpected Chinese in radio script');
 fs.writeFileSync('script.json',JSON.stringify({date,clips}))
}
run();
