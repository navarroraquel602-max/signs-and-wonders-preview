'use strict';
// Daily Fire, topic pages, Encounter Jesus, Living Testimonies, Soaking and the Home previews.
// app.js calls drawMinistry() each time it draws the page, so a language change updates everything here too.
const byId=id=>document.getElementById(id),put=(id,...kids)=>byId(id).replaceChildren(...kids);
const waiting=x=>x?.approved?'':node('span','pend',t('Awaiting church approval','Pendiente de aprobación de la iglesia'));
const quote=(ref,big)=>{const v=VERSES[ref],f=node('figure','verse'+(big?' big':''));f.append(node('blockquote','','“'+t(v[1],v[3])+'”'),node('figcaption','',t(v[0]+' (KJV)',v[2]+' (RVR 1909)')));return f};
const go=(href,text,cls='more-link')=>{const a=node('a',cls,text);a.href=href;return a};
// The day changes at midnight in Arizona. The list starts over when it ends.
const todayFire=()=>{const d=phoenixNow();return DAILY[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%DAILY.length]};
let fireDay='';
function drawDaily(){const x=todayFire(),w=t(x.en,x.es),d=phoenixNow().toLocaleDateString(t('en-US','es-US'),{weekday:'long',month:'long',day:'numeric'});fireDay=phoenixNow().toDateString()+lang;
document.querySelectorAll('.today').forEach(e=>e.textContent=d[0].toUpperCase()+d.slice(1));
const share=()=>{const box=node('div','btns');for(const [cls,text,act] of [['btn hot',t('Share this scripture','Compartir este versículo'),shareVerse],['btn line',t('Copy','Copiar'),copyVerse]]){const b=node('button',cls,text);b.type='button';b.onclick=()=>act(x.ref,b);box.append(b)}return box};
const part=(cls,label,...kids)=>{const p=node('article',cls);p.append(node('p','tag',label),...kids.filter(Boolean));return p};
const lead=w[1].split(/(?<=[.!?”])\s+/).slice(0,2).join(' ');
const s=node('button','more-link',t('Share this scripture','Compartir este versículo'));s.type='button';s.onclick=()=>shareVerse(x.ref,s);
put('fireReel',part('wide-part',t('Scripture of the day','Versículo del día'),quote(x.ref),s),
part('',t('Devotional','Devocional'),node('h3','',w[0]),node('p','',lead),go('#daily',t('Read today’s devotional','Leer el devocional de hoy')),waiting(x)),
part('',t('Prayer','Oración'),node('p','say-it',w[2]),waiting(x)),
part('',t('Encouragement','Palabra de ánimo'),node('h3','',w[3]),waiting(x)));
const read=node('div','read');read.append(node('h2','',w[0]),node('p','lede',w[1]),node('h3','',t('Pray this today','Ora esto hoy')),node('p','lede say-it',w[2]),node('p','keep',w[3]),waiting(x)||'');
const top=node('div');top.append(quote(x.ref,true),share());put('dailyFull',top,read)}
async function copyVerse(ref,b){const v=VERSES[ref],was=b.textContent;try{await navigator.clipboard.writeText('“'+t(v[1],v[3])+'”\n'+t(v[0]+' (KJV)',v[2]+' (RVR 1909)'));b.textContent=t('Copied','Copiado')}catch{b.textContent=t('Could not copy','No se pudo copiar')}setTimeout(()=>b.textContent=was,1800)}
// Makes a picture of the verse with the church's own logo, then opens the phone's share menu. Without one, the picture is saved.
async function versePicture(ref){const v=VERSES[ref],c=document.createElement('canvas'),W=c.width=1080,H=c.height=1350,g=c.getContext('2d');await Promise.all([document.fonts.load('300 60px "Roboto Slab"'),document.fonts.load('500 34px Roboto')]).catch(()=>{});
g.fillStyle='#0b0b0d';g.fillRect(0,0,W,H);const glow=g.createRadialGradient(W/2,H+180,60,W/2,H+180,1050);glow.addColorStop(0,'#c2431f');glow.addColorStop(.45,'#4a1a0d');glow.addColorStop(1,'#0b0b0d00');g.fillStyle=glow;g.fillRect(0,0,W,H);
const words=('“'+t(v[1],v[3])+'”').split(' ');let size=74,lines;for(;;size-=2){g.font='300 '+size+'px "Roboto Slab"';lines=[];let l='';for(const w of words){if(l&&g.measureText(l+' '+w).width>W-200){lines.push(l);l=w}else l=l?l+' '+w:w}lines.push(l);if(lines.length*size*1.38<760||size<34)break}
const lh=size*1.38;let y=Math.max(150,(H-330-lines.length*lh)/2)+size;g.fillStyle='#fff';for(const l of lines){g.fillText(l,100,y);y+=lh}
g.fillStyle='#ff8a6b';g.font='500 36px Roboto';g.fillText(t(v[0]+' (KJV)',v[2]+' (RVR 1909)'),100,y+30);
const logo=new Image();logo.src='icons/logo-white.webp';try{await logo.decode();g.drawImage(logo,100,H-170,430,430*logo.height/logo.width)}catch{}
return new Promise(r=>c.toBlob(r,'image/png'))}
async function shareVerse(ref,b){const v=VERSES[ref],text='“'+t(v[1],v[3])+'” '+t(v[0],v[2]),blob=await versePicture(ref),file=new File([blob],'signs-and-wonders-scripture.png',{type:'image/png'});
if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],text})}catch{}return}
const a=node('a'),was=b.textContent;a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);b.textContent=t('Picture saved','Imagen guardada');setTimeout(()=>b.textContent=was,1800)}
// Opens the prayer form with the topic picked and the words filled in. The person still reviews and sends it.
function askPrayer(topic,words){const m=byId('message');if(words)m.value=words;byId('topic').value=topic;location.hash='#prayer';setTimeout(()=>{byId('prayerForm').scrollIntoView({behavior:'instant',block:'start'});m.focus({preventScroll:true})},120)}
function helpRow(topic,words){const box=node('div','help'),b=node('button','btn hot',t('Ask us to pray with you','Pídenos que oremos contigo'));b.type='button';b.onclick=()=>askPrayer(topic,words);const btns=node('div','btns');btns.append(b,go('#prayer',t('See prayer call times','Ver horarios de oración'),'btn line'),go('tel:16027994619',t('Call the church','Llamar a la iglesia'),'more-link'));box.append(node('h3','',t('You do not have to face this alone.','No tienes que pasar por esto a solas.')),btns);return box}
const careName=()=>{const x=CARE.find(c=>c.id===location.hash.split('/')[1]);return x&&location.hash.startsWith('#care/')?x:null};
function drawCare(){const faces=()=>CARE.map(c=>go('#care/'+c.id,t(...c.name),'face'));put('homeFaces',...faces());const x=careName();
byId('careTitle').textContent=x?t(...x.name):t('What are you facing today?','¿Qué estás enfrentando hoy?');byId('careLede').textContent=x?t(x.en[0],x.es[0]):t('Pick one. There is scripture, a prayer and a next step for each.','Elige uno. Cada uno tiene versículos, una oración y un siguiente paso.');
const back=byId('careBack');back.hidden=!x;back.textContent=t('All topics','Todos los temas');byId('carePend').replaceChildren(x?waiting(x):'');
if(!x){const g=node('div','faces');g.append(...faces());put('careBody',g);return}
const w=t(x.en,x.es),a=node('div','stack verses'),b=node('div','read');a.append(...x.refs.map(r=>quote(r)));b.append(node('h2','',t('Pray this','Ora esto')),node('p','lede say-it',w[1]),node('h3','',t('One step for today','Un paso para hoy')),node('p','',w[2]));if(w[3])b.append(node('p','care-note',w[3]));
const s=node('div','split');s.append(a,b);put('careBody',s,helpRow(x.topic,t('Please pray with me about: ','Por favor oren conmigo por: ')+t(...x.name)+'. '))}
let openJesus='know';
function drawJesus(){put('jesusList',...JESUS.map(x=>{const row=node('details','slot'),top=node('summary'),w=t(x.en,x.es),box=node('div','step-in');row.open=x.id===openJesus;top.append(node('b','',t(...x.name)));
top.onclick=ev=>{ev.preventDefault();const y=top.getBoundingClientRect().top;openJesus=row.open?null:x.id;for(const d of byId('jesusList').children)d.open=d===row&&openJesus===x.id;scrollBy({top:top.getBoundingClientRect().top-y,behavior:'instant'})};
const left=node('div'),right=node('div','stack verses'),ol=node('ul','impact');ol.append(...w[2].map(s=>node('li','',s)));const tell=go('mailto:SWEMAIL@SWMINISTRY.COM?subject='+encodeURIComponent(t(...x.name))+'&body='+encodeURIComponent(t('Hello,\n\n','Hola:\n\n')+t(...x.name)+'.\n\n'+t('My name: \nBest way to reach me: ','Mi nombre: \nLa mejor forma de contactarme: ')),t('Tell the church','Decirle a la iglesia'),'btn hot'),btns=node('div','btns');btns.append(tell);
left.append(node('p','lede',w[0]),node('h3','',t('A prayer to help you','Una oración para ayudarte')),node('p','lede say-it',w[1]),node('h3','',t('What to do next','Qué hacer después')),ol,btns,waiting(x)||'');right.append(...x.refs.map(r=>quote(r)));box.append(left,right);row.append(top,box);return row}))}
function drawStories(){put('stories',...TESTIMONIES.length?TESTIMONIES.map(s=>{const f=node('figure','verse');f.append(node('blockquote','',t(s.en,s.es)),node('figcaption','',s.name||t('A member of our church','Un miembro de nuestra iglesia')));return f}):[node('p','lede',t('No stories are posted yet. The church reads each one first. Yours could be the first.','Todavía no hay historias publicadas. La iglesia lee cada una primero. La tuya puede ser la primera.'))]);put('storyVerse',quote('Ps 66:16'));put('storyVerseHome',quote('Ps 66:16'))}
byId('storyForm').addEventListener('submit',e=>{e.preventDefault();const name=byId('storyName').value.trim(),story=byId('story').value.trim(),ok=byId('storyOk').checked;if(!story)return;
location.href='mailto:SWEMAIL@SWMINISTRY.COM?subject='+encodeURIComponent(t('My testimony','Mi testimonio'))+'&body='+encodeURIComponent((name?t('Name: ','Nombre: ')+name+'\n':'')+t('The church may share this: ','La iglesia puede compartir esto: ')+(ok?t('Yes','Sí'):'No')+'\n\n'+story);byId('storyStatus').textContent=t('Your email draft was requested. Please review it and send it in your email app.','Se solicitó tu borrador. Revísalo y envíalo en tu aplicación de correo.')});
byId('heartForm').addEventListener('submit',e=>{e.preventDefault();const h=byId('heart');askPrayer(0,h.value.trim());h.value=''});
// Soaking: one line at a time. It moves by itself only after the person presses Play, and stops when they leave the page.
const soak={kind:'verses',i:0,on:false,timer:0};
const soakLines=()=>soak.kind==='verses'?SOAK.refs:t(SOAK.en,SOAK.es);
function drawSoak(){const all=soakLines(),x=all[soak.i],box=node('div','soak-in');box.append(soak.kind==='verses'?quote(x,true):node('p','soak-line',x));put('soakText',box);byId('soakCount').textContent=(soak.i+1)+' / '+all.length;byId('soakPend').replaceChildren(soak.kind==='verses'?'':waiting(SOAK));
byId('soakPlay').textContent=soak.on?t('Pause','Pausa'):t('Play','Comenzar');for(const b of document.querySelectorAll('[data-soak]'))b.setAttribute('aria-pressed',b.dataset.soak===soak.kind);
clearTimeout(soak.timer);if(soak.on)soak.timer=setTimeout(()=>{if(soak.i<all.length-1)soakTo(soak.i+1);else soakPlay(false)},soak.kind==='verses'?18000:22000)}
function soakTo(i){const n=soakLines().length;soak.i=(i+n)%n;drawSoak()}
let awake=null;async function soakPlay(on){soak.on=on;if(on&&soak.i===soakLines().length-1)soak.i=0;drawSoak();try{if(on)awake=await navigator.wakeLock?.request('screen');else{awake?.release();awake=null}}catch{}}
byId('soakPlay').onclick=()=>soakPlay(!soak.on);byId('soakNext').onclick=()=>soakTo(soak.i+1);byId('soakPrev').onclick=()=>soakTo(soak.i-1);
document.querySelectorAll('[data-soak]').forEach(b=>b.onclick=()=>{soak.kind=b.dataset.soak;soak.i=0;drawSoak()});
addEventListener('hashchange',()=>{if(soak.on&&location.hash!=='#soaking')soakPlay(false)});
// A tap plays one of the church's own videos right in the page.
function drawClips(){if(document.querySelector('#clips iframe'))return;put('clips',...CLIPS.map(c=>{const w=t(c.en,c.es),b=node('button','clip');b.type='button';const s=node('span');s.append(node('b','',w[0]),node('span','',w[1]));b.append(node('span','play'),s);b.firstChild.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
b.onclick=()=>{const f=node('iframe');f.src='https://www.youtube-nocookie.com/embed/'+c.id+'?autoplay=1&hl='+lang;f.title=w[0];f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f);f.focus()};return b}))}
// Home: one line each for the next service, prayer call and Bible teaching. The full lists stay on Events and Prayer.
function drawSoon(){const day=d=>d.toDateString()===phoenixNow().toDateString()?t('Today','Hoy'):dayNames()[d.getDay()]+', '+d.toLocaleDateString(t('en-US','es-US'),{month:'long',day:'numeric'}),next=(list,when)=>list.map(when).sort((a,b)=>a.d-b.d)[0];
const live=draft.filter(m=>m.status==='confirmed'),meet=f=>next(live.filter(f),e=>({e,d:meetingDate(e,true)})),teach=m=>/Bible|Bíblica/i.test(m[3]);
const rows=[['#events',t('Next service','Próximo servicio'),next(official,e=>upcoming(e,true))],['#prayer',t('Next prayer call','Próxima llamada de oración'),meet(m=>!teach(m))],['#prayer',t('Next Bible teaching','Próxima enseñanza bíblica'),meet(teach)]];
put('soon',...rows.filter(r=>r[2]).map(([href,label,{e,d}])=>{const a=go(href,'','soon');a.append(node('span','',label),node('b','',day(d)+' · '+time(e)));return a}))}
function drawMinistry(){drawDaily();drawCare();drawJesus();drawStories();drawSoak();drawClips();drawSoon()}
setInterval(()=>{if(fireDay!==phoenixNow().toDateString()+lang)drawDaily();drawSoon()},60000);
