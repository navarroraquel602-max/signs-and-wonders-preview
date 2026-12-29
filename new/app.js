'use strict';
// Thin line icons, all drawn the same way.
const ICONS={share:'<path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M8 11H5v9.500h14V11h-3"/>',daily:'<path d="M12 7c-2.500-2-6-2.500-9.500-2v13.500c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2V5c-3.500-.5-7 0-9.500 2zM12 7v13.500"/>',cross:'<path d="M12 3v18M6 8.500h12"/>',quiet:'<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',story:'<path d="M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',events:'<path d="M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7"/>',watch:'<path d="M3 5h18v14H3zM10 9l5 3-5 3z"/>',prayer:'<path d="M12 20s-7.500-4.600-7.500-10A4 4 0 0 1 12 7.800 4 4 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10zM12 10.500v5M9.800 12.500h4.400"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',give:'<path d="M4 10.500h16V20H4zM3 7h18v3.500H3zM12 7v13M12 7C8.500 7 7 6 7 4.700 7 3.200 9 2.800 10 3.700c1.300 1.100 2 3.300 2 3.300s.700-2.200 2-3.300c1-.900 3-.500 3 1C17 6 15.500 7 12 7z"/>',vision:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',hands:'<path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>',connect:'<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',phone:'<path d="M7 3h10v18H7zM11 18h2"/>',go:'<path d="M9 5l7 7-7 7"/>',left:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',right:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>'};
const icon=k=>'<svg viewBox="0 0 24 24">'+ICONS[k]+'</svg>';document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const routes=[['home','Home','Inicio'],['events','Events','Eventos'],['watch','Watch','Videos'],['prayer','Prayer','Oración'],['give','Partner','Socios','Partner with us','Socios: únete a nosotros'],['more','More','Más']];
const underMore=['daily','care','encounter','soaking','testimonies','vision','connect','about'].filter(p=>!OFF.includes(p));
// The church's own YouTube channel. This list always starts with the newest upload.
const uploads='UUqd0IpHvD9M9_wYValf50Eg';
let churchAddress='5136 W. Peoria Ave, Suites 104–106, Glendale, AZ 85302';
const official=[
[5,19,0,'Friday Service','Servicio del viernes','In person','Presencial'],
[0,9,0,'Sunday English Service','Servicio dominical en inglés','In person · English','Presencial · Inglés'],
[0,11,0,'Sunday Spanish Service','Servicio dominical en español','In person · Español','Presencial · Español']];
// Weekly prayer and teaching, from the church's own schedule (2026-12-27). Arizona time. The last item is the end time.
// Meetings with no end time are not on that schedule, so they stay marked as a draft.
let draft=[
[1,21,0,'Prayer','Oración','Google Meet','Google Meet','22:00'],
[2,3,0,'Early Morning Prayer','Oración de madrugada','Google Meet','Google Meet','04:00'],
[2,21,0,'Bible Teaching','Enseñanza bíblica','Google Meet','Google Meet','22:00'],
[3,21,0,'Prayer','Oración','Google Meet','Google Meet','22:00'],
[4,3,0,'Early Morning Prayer','Oración de madrugada','Google Meet','Google Meet','04:00'],
[4,21,0,'Prayer','Oración','Google Meet','Google Meet','22:00'],
[6,3,0,'Early Morning Prayer','Oración de madrugada','Google Meet','Google Meet','04:00'],
[6,21,0,'Prayer in English','Oración en inglés','Google Meet','Google Meet','21:30']];
const prayerCall={link:'https://meet.google.com/boq-tdgt-gde'};
draft=draft.map(m=>Object.assign(m.slice(0,7),{status:m[7]?'confirmed':'draft',end:m[7]||'',link:m[7]?prayerCall.link:''}));
let lang='en';const asked=new URLSearchParams(location.search).get('lang');try{if(asked==='en'||asked==='es')localStorage.setItem('sw-lang',asked);const saved=localStorage.getItem('sw-lang');lang=(asked||saved||navigator.language||'en').startsWith('es')?'es':'en'}catch{}
// A shared link says which language it was sent in. After that the person's own choice counts.
if(asked)history.replaceState(history.state,'',location.pathname+location.hash);
let tier=null,other=0;
const t=(en,es)=>lang==='es'?es:en;
const dayNames=()=>t(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']);
const time=e=>new Date(2026,0,1,e[1],e[2]).toLocaleTimeString(t('en-US','es-US'),{hour:'numeric',minute:'2-digit'});
function nextDate(day,h,m){const now=new Date();const local=new Date(now.toLocaleString('en-US',{timeZone:'America/Phoenix'}));let d=new Date(local.getFullYear(),local.getMonth(),local.getDate(),h,m);d.setDate(d.getDate()+(day-local.getDay()+7)%7);if(d<local)d.setDate(d.getDate()+7);return d;}
// Next service, counted in Phoenix time.
// One-time changes to a weekly service, from church leadership. Once the dates pass, the app goes back to the weekly times by itself.
const changes=[{day:5,skip:[2027,0,1],to:[2026,11,31,21,0],names:['Thursday Service','Servicio del jueves'],en:'This week: service is Thursday, December 31 at 9:00 PM. There is no service on Friday, January 1.',es:'Esta semana: el servicio es el jueves 31 de diciembre a las 9:00 p.m. No hay servicio el viernes 1 de enero.'}];
const phoenixNow=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'America/Phoenix'}));
// The next real date for a weekly service. "running" keeps a service on screen for the 2 hours it lasts.
function upcoming(e,running=false){const now=phoenixNow(),grace=running?72e5:0;let d=nextDate(...e.slice(0,3));if(running){const last=new Date(d);last.setDate(last.getDate()-7);if(now-last<grace)d=last}
const c=changes.find(x=>x.day===e[0]&&+new Date(...x.skip)===+new Date(d.getFullYear(),d.getMonth(),d.getDate()));if(!c)return{e,d};const moved=new Date(...c.to);if(now-moved<=grace)return{e:[moved.getDay(),c.to[3],c.to[4],...c.names,e[5],e[6]],d:moved};d=new Date(d);d.setDate(d.getDate()+7);return{e,d}}
function drawChanges(){const now=phoenixNow(),live=changes.filter(c=>now<new Date(c.skip[0],c.skip[1],c.skip[2]+1));document.querySelectorAll('.change').forEach(box=>{box.hidden=!live.length;box.replaceChildren(...live.map(c=>node('p','',t(c.en,c.es))))})}
// The Google Meet card: the next call on top, the whole week below. It stays hidden without a real link.
const clock=(h,m)=>time([0,h,m]);
const hours=e=>{if(!e.end)return time(e);const [h,m]=e.end.split(':').map(Number);const from=time(e),to=clock(h,m),half=x=>x.replace(/^[\d:]+/,'');return (half(from)===half(to)?from.match(/^[\d:]+/)[0]:from+' ')+'–'+to};
const sameTime=d=>changes.some(c=>+new Date(...c.to)===+d); // a moved service takes the place of a meeting at that hour
const offThisWeek=e=>sameTime(nextDate(...e.slice(0,3)));
function meetingDate(e,running=false){let d=nextDate(...e.slice(0,3));if(running&&e.end){const [h,m]=e.end.split(':').map(Number),last=new Date(d);last.setDate(last.getDate()-7);const end=new Date(last);end.setHours(h,m);const now=phoenixNow();if(now>=last&&now<end&&!sameTime(last))return last}if(sameTime(d)){d=new Date(d);d.setDate(d.getDate()+7)}return d}
let callShown='';
function drawPrayerCall(){const calls=draft.filter(m=>m.status==='confirmed'&&m.link),ok=/^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(prayerCall.link)&&calls.length;const now=phoenixNow(),next=calls.map(e=>({e,d:meetingDate(e,true)})).sort((a,b)=>a.d-b.d)[0];
const live=ok&&next.d<=now,today=ok&&next.d.toDateString()===now.toDateString(),key=ok?[lang,+next.d,live,today,calls.map(offThisWeek)].join():'';if(key&&key===callShown)return;callShown=key;
document.querySelectorAll('.call').forEach(box=>{box.hidden=!ok;if(!ok)return;const {e,d}=next,words=node('div','call-words');
words.append(node('h2','',t('Join our prayer call','Únete a la llamada de oración')),node('p','call-next',(live?t('Happening now: ','Ahora mismo: '):t('Next: ','Próxima: '))+t(e[3],e[4])),node('p','',(today?t('Today','Hoy'):dayNames()[e[0]]+', '+d.toLocaleDateString(t('en-US','es-US'),{month:'long',day:'numeric'}))+' · '+hours(e)));
const join=node('a','btn hot',t('Join the call','Entrar a la llamada'));join.href=prayerCall.link;join.target='_blank';join.rel='noopener';const copy=node('button','btn line',t('Copy the link','Copiar el enlace'));copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(prayerCall.link);copy.textContent=t('Copied','Copiado')}catch{copy.textContent=prayerCall.link}};const side=node('div','btns');side.append(join,copy);box.replaceChildren(words,side);
});drawWeek()}
function drawNext(){drawChanges();drawPrayerCall();const now=phoenixNow();const all=official.map(e=>upcoming(e,true)).sort((a,b)=>a.d-b.d);const {e,d}=all[0],min=Math.max(0,Math.ceil((d-now)/6e4));const box=document.getElementById('next'),words=node('div');words.append(node('span','tag',t('Next service','Próximo servicio')),node('b','',t(e[3],e[4])),node('span','',dayNames()[e[0]]+', '+d.toLocaleDateString(t('en-US','es-US'),{month:'long',day:'numeric'})+' · '+time(e)));const count=node('div','count');
if(d<=now)count.append(node('b','',t('Started at ','Empezó a las ')+time(e)));else for(const [n,l] of [[Math.floor(min/1440),t('days','días')],[Math.floor(min%1440/60),t('hours','horas')],[min%60,'min']]){const c=node('div','',l);c.prepend(node('strong','',String(n)));count.append(c)}box.replaceChildren(words,count)}
setInterval(drawNext,30000);
// Children's Church: each letter of the title is its own bright sticker that hops when touched, and taps leave painted handprints.
function kidsTitle(){document.querySelectorAll('.kids h2').forEach(h=>{const words=h.dataset[lang];h.setAttribute('aria-label',words);let i=0;h.replaceChildren(...words.split(' ').flatMap((w,n)=>{const word=node('span','word');word.setAttribute('aria-hidden','true');word.append(...[...w].map(c=>{const l=node('span','',c);l.style.setProperty('--i',i++);return l}));return n?[' ',word]:[word]}))})}
const paint=['#1fa9f5','#ff5f9e','#2fbf71','#ff6a2b','#9b7bff'];let dab=0;
function handprint(box,x,y,turn,size){const p=node('i');p.style.cssText=`left:${x}%;top:${y}%;--turn:${turn}deg;--size:${size}px;background:${paint[dab++%paint.length]}`;box.append(p);if(box.children.length>26)box.children[6].remove()}
document.querySelectorAll('.kids').forEach(k=>{const box=k.querySelector('.prints');
for(const p of [[7,17,-24,84],[93,13,20,92],[0,62,14,70],[100,47,-16,76],[13,93,-10,88],[86,92,26,82]])handprint(box,...p);
k.addEventListener('click',e=>{const r=k.getBoundingClientRect(),near=e.target.closest('.stamp'),turn=Math.random()*70-35,size=70+Math.random()*34;
if(near)handprint(box,(Math.random()<.5?5:71)+Math.random()*24,6+Math.random()*88,turn,size);else handprint(box,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100,turn,size);
const l=e.target.closest('.word>span');for(const x of l?[l]:near?k.querySelectorAll('.word>span'):[]){x.classList.remove('hop');void x.offsetWidth;x.classList.add('hop')}});
k.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')e.target.closest('.word>span')?.classList.add('hop')});k.addEventListener('animationend',e=>e.target.classList.remove('hop'));
new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){k.classList.add('seen');o.disconnect()}},{threshold:.3}).observe(k)});
function render(){document.documentElement.lang=lang;document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);kidsTitle();document.querySelectorAll('[data-alt-en]').forEach(el=>el.alt=lang==='es'?el.dataset.altEs:el.dataset.altEn);document.querySelectorAll('[data-aria-en]').forEach(el=>el.setAttribute('aria-label',lang==='es'?el.dataset.ariaEs:el.dataset.ariaEn));
document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));drawNext();
document.querySelectorAll('[data-nav]').forEach(n=>n.innerHTML=routes.map(r=>'<a href="#'+r[0]+'"'+(r[3]?' aria-label="'+t(r[3],r[4])+'"':'')+'>'+(n.dataset.nav?'<span class="ico" aria-hidden="true">'+icon(r[0])+'</span>':'')+t(r[1],r[2])+'</a>').join(''));
document.getElementById('officialEvents').replaceChildren(...official.map((x,i)=>serviceRow(x,i)).sort((a,b)=>a.at-b.at).map(x=>x.row));
drawWeek();document.getElementById('draftEvents').replaceChildren(...draft.filter(m=>m.status!=='confirmed').map(e=>meetingRow(e)));document.getElementById('draftNote').hidden=!draft.some(m=>m.status!=='confirmed');drawExtras();
const topic=document.getElementById('topic');const prior=topic.value;const labels=[['General','General'],['Family & relationships','Familia y relaciones'],['Healing & health','Sanidad y salud'],['Spiritual growth','Crecimiento espiritual'],['Grief & comfort','Duelo y consuelo'],['Other','Otro']];topic.innerHTML=labels.map((l,i)=>'<option value="'+i+'">'+t(l[0],l[1])+'</option>').join('');if(prior)topic.value=prior;drawPartner();drawMinistry();show(false)}
function serviceRow(x,i){const {e,d}=upcoming(x),row=node('article','event'),day=node('div','date'),mid=node('div');day.append(node('b','',String(d.getDate())),node('span','',d.toLocaleDateString(t('en-US','es-US'),{month:'short'}).replace('.','')));mid.append(node('h3','',t(e[3],e[4])),node('p','',dayNames()[e[0]]+' · '+time(e)),node('p','quiet',t(e[5],e[6])));const b=node('button','btn line',t('Add to calendar','Añadir al calendario'));b.type='button';b.dataset.cal=i;b.setAttribute('aria-label',t('Add to calendar','Añadir al calendario')+': '+t(e[3],e[4]));row.append(day,mid,b);return{row,at:+d}}
const titles={daily:['Daily Fire','Fuego diario'],care:['What are you facing today?','¿Qué estás enfrentando hoy?'],encounter:['Encounter Jesus','Encuentra a Jesús'],soaking:['Soaking in His Presence','Descansando en su presencia'],testimonies:['Living Testimonies','Testimonios vivos'],give:['Give','Dar'],vision:['Our vision','Nuestra visión'],connect:['Our church family','Nuestra familia de fe'],about:['About the app','Acerca de la aplicación']};
function show(moved=true){let want=location.hash.slice(1).split('/')[0];if(want==='foundation')want='give';const known=routes.some(r=>r[0]===want)||underMore.includes(want);const page=known?want:'home';document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===page));document.body.classList.toggle('inside',page!=='home');document.body.classList.toggle('menu',page==='more');const tab=underMore.includes(page)?'more':page;document.querySelectorAll('[data-nav] a').forEach(a=>{if(a.hash==='#'+tab)a.setAttribute('aria-current',tab===page?'page':'true');else a.removeAttribute('aria-current')});
if(page==='care')drawCare();const r=!titles[page]&&routes.find(r=>r[0]===page),name=r?t(r[1],r[2]):t(...(page==='care'&&careName()?.name||titles[page]));document.title=(page==='home'?'':name+' · ')+'Signs and Wonders International Ministries';if(moved){scrollTo({top:0,behavior:'instant'});const h=document.querySelector('.page.active h1');h.tabIndex=-1;h.focus({preventScroll:true})}}
// Back and Forward sit above the bottom menu on phones and in the header on computers. It is one set, moved to fit.
const glide=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
// Back and Forward retrace the pages you opened, like a browser. When there is nothing to retrace, they step through the pages in this order.
const order=['home','events','watch','prayer','give','daily','care','encounter','soaking','testimonies','vision','connect','about'].filter(p=>!OFF.includes(p));
function beside(way){const p=document.querySelector('.page.active')?.id||'home';return p==='more'?(way<0?'give':'daily'):order[order.indexOf(p)+way]}
// Each page visit gets a number, kept while the app is open.
history.scrollRestoration='manual';if(!location.hash)history.replaceState(history.state,'','#home');
let at=history.state?.at??0,end=at,here=location.hash,spots={};try{end=Math.max(at,Number(sessionStorage.getItem('sw-end'))||0)}catch{}
if(history.state?.at===undefined){end=at;history.replaceState({at},'')}
function steps(){document.getElementById('goBack').disabled=at<1&&!beside(-1);document.getElementById('goForward').disabled=at>=end&&!beside(1);try{sessionStorage.setItem('sw-end',end)}catch{}}
function visit(){const known=history.state?.at,same=location.hash===here;if(known===at&&same)return;if(known===undefined&&same){history.replaceState({at},'');return}
if(known===undefined){end=++at;for(const k in spots)if(k>=at)delete spots[k];history.replaceState({at},'')}else at=known;here=location.hash;const y=known===undefined?0:spots[at]||0;show();if(y)scrollTo({top:y,behavior:'instant'});steps()}
addEventListener('scroll',()=>{if(history.state?.at===at)spots[at]=scrollY},{passive:true});
document.getElementById('goBack').onclick=()=>{if(at>0)return history.back();history.replaceState({at},'','#'+beside(-1));here=location.hash;show();steps()};
// Share the page that is open, in the language it is showing. A phone without a share menu copies the link.
let noteTimer=0;function note(words){let n=document.getElementById('note');if(!n){n=node('p','note');n.id='note';n.setAttribute('role','status');document.body.append(n)}n.textContent=words;n.classList.add('on');clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.classList.remove('on'),3200)}
document.getElementById('goShare').onclick=async()=>{const url=location.origin+location.pathname.replace(/index\.html$/,'')+'?lang='+lang+(location.hash==='#home'?'':location.hash),title='Signs and Wonders International Ministries';if(navigator.share){try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);note(t('Link copied. Paste it in a message.','Enlace copiado. Pégalo en un mensaje.'))}catch{note(url)}};
document.getElementById('goForward').onclick=()=>{if(at<end)history.forward();else location.hash=beside(1)};
window.addEventListener('hashchange',visit);document.addEventListener('click',async e=>{const sc=e.target.closest('[data-scroll]');if(sc){e.preventDefault();if(sc.hash&&sc.hash!==location.hash){history.pushState(null,'',sc.hash);visit()}document.getElementById(sc.dataset.scroll)?.scrollIntoView({behavior:glide,block:'start'});return}const cp=e.target.closest('[data-copy]');if(cp){const status=document.getElementById('copyStatus');try{await navigator.clipboard.writeText(cp.dataset.copy);status.textContent=t('Copied to clipboard.','Copiado al portapapeles.')}catch{status.textContent=t('Copy unavailable. Please select the information above.','No se pudo copiar. Selecciona la información de arriba.')}return}const cb=e.target.closest('[data-cal]');if(cb)calendar(official[Number(cb.dataset.cal)]);const pick=e.target.closest('[data-lang]');if(pick){lang=pick.dataset.lang;try{localStorage.setItem('sw-lang',lang)}catch{}render()}});
addEventListener('popstate',visit);
// After a refresh, stay at the same spot on the page.
addEventListener('pagehide',()=>{try{sessionStorage.setItem('sw-spot',scrollY)}catch{}});try{const y=Number(sessionStorage.getItem('sw-spot'))||0;if(y&&performance.getEntriesByType('navigation')[0]?.type==='reload')requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}))}catch{}
addEventListener('click',()=>{if(history.state?.at===at)spots[at]=scrollY},true);
// Words typed by leaders are added as plain text only, never as code.
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function linkBtn(url,text){const a=node('a','btn line',text);a.href=url;a.target='_blank';a.rel='noopener';return a}
// The weekly schedule: one slim row per day. Today's row starts open, and opening a day closes the one that was open.
let openDay;
function drawWeek(){const all=draft.filter(m=>m.status==='confirmed'),box=document.getElementById('meetings');if(openDay===undefined)openDay=phoenixNow().getDay();
box.replaceChildren(...[...new Set(all.map(m=>m[0]))].map(day=>{const list=all.filter(m=>m[0]===day),row=node('details','slot'),top=node('summary');row.open=day===openDay;
top.append(node('b','',dayNames()[day]),node('span','',list.map(e=>time(e).replace(':00','')).join(', ')));
top.onclick=ev=>{ev.preventDefault();const y=top.getBoundingClientRect().top;openDay=row.open?null:day;for(const d of box.children)d.open=d===row&&openDay===day;scrollBy({top:top.getBoundingClientRect().top-y,behavior:'instant'})};
row.append(top,...list.map(e=>meetingRow(e,true)));return row}))}
function meetingRow(e,inDay){const row=node('article','event meet');const day=node('div','day');day.append(...inDay?[]:[dayNames()[e[0]],node('span','sep',', '),node('br')],hours(e));const off=e.status==='confirmed'&&offThisWeek(e),mid=node('div');mid.append(node('h3','',t(e[3],e[4])));if(off)mid.append(node('p','',t('Not this week, because of the service','Esta semana no, por el servicio')));else if(t(e[5],e[6])&&e[5]!=='Google Meet')mid.append(node('p','',t(e[5],e[6])));
if(e.status==='confirmed'){const side=node('div','btns');const b=node('button','btn line',t('Add to calendar','Añadir al calendario'));b.type='button';b.setAttribute('aria-label',t('Add to calendar','Añadir al calendario')+': '+t(e[3],e[4])+', '+dayNames()[e[0]]+' '+hours(e));b.onclick=()=>calendar(e,true);side.append(b);if(e.link&&e.link!==prayerCall.link&&!off){const go=linkBtn(e.link,t('Join','Unirse'));go.setAttribute('aria-label',t('Join','Unirse')+': '+t(e[3],e[4])+', '+dayNames()[e[0]]);side.append(go)}row.append(day,mid,side)}else row.append(day,mid,node('span','pill',t('Draft','Provisional')));return row}
// Partner levels: tapping one shows how to give at that level. Nothing is charged in the app.
function drawPartner(){document.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-expanded',b===tier));
const money=other?'$'+other.toLocaleString('en-US'):tier?tier.querySelector('strong').firstChild.textContent:'',amount=money+t(' a month',' al mes'),name=tier?tier.querySelector('span').dataset[lang]:'';
if(money){document.getElementById('partnerTitle').textContent=name?name+', '+amount:amount;document.getElementById('partnerText').textContent=other?t('Thank you for standing with this ministry. On the church website, tap Custom Amount, type '+money+' and choose Monthly. You can also email Apostle Danny to say you want to be a partner.','Gracias por apoyar este ministerio. En el sitio web de la iglesia, toca Custom Amount, escribe '+money+' y elige la opción mensual (Monthly). También puedes escribirle al Apóstol Danny para decirle que quieres ser socio.'):t('Thank you for standing with this ministry. On the church website, pick your amount and choose Monthly. You can also email Apostle Danny to say you want to be a partner.','Gracias por apoyar este ministerio. En el sitio web de la iglesia, elige tu cantidad y la opción mensual (Monthly). También puedes escribirle al Apóstol Danny para decirle que quieres ser socio.')}
const hello=t('Hello Apostle Danny,\n\n','Hola Apóstol Danny:\n\n'),mine=t('My name: ','Mi nombre: ');
document.getElementById('partnerEmail').href='mailto:Apostledanny@swministry.com?subject='+encodeURIComponent(t('I want to become a partner','Quiero ser socio'))+'&body='+encodeURIComponent(hello+(name?t('I would like to be a ','Me gustaría ser ')+name+' ('+amount+').':other?t('I would like to partner with the ministry and give ','Me gustaría apoyar al ministerio como socio y dar ')+amount+'.':t('I would like to partner with the ministry.','Me gustaría apoyar al ministerio como socio.'))+'\n\n'+mine)}
function openPartner(after){const box=document.getElementById('partnerNow');box.hidden=!after;if(after)after.after(box);render();after?.scrollIntoView({behavior:glide,block:'nearest'})}
document.querySelector('.tiers').addEventListener('click',e=>{const b=e.target.closest('[data-tier]');if(!b)return;tier=tier===b?null:b;other=0;openPartner(tier)});
// Another amount: nothing is charged here. It shows the steps for the church's own giving page.
document.getElementById('other').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').replace(/^0+/,'')};
document.getElementById('otherAmount').onsubmit=e=>{e.preventDefault();const n=Number(document.getElementById('other').value),say=document.getElementById('otherNote');say.textContent=n?'':t('Type an amount first.','Primero escribe una cantidad.');if(!n)return document.getElementById('other').focus();document.getElementById('other').blur();tier=null;other=n;openPartner(e.currentTarget)};
// Church numbers. Services and calls are counted from the schedule in this file. Videos: the count on the church's YouTube channel page, typed by hand.
const YOUTUBE_VIDEOS=145,YEARS=4,FACEBOOK_FOLLOWERS=245; // checked 2026-12-29; the church started 4 years ago, raise YEARS each year
{const count={years:YEARS,services:official.length,calls:draft.filter(m=>m.status==='confirmed').length,languages:2,videos:YOUTUBE_VIDEOS,followers:FACEBOOK_FOLLOWERS};document.querySelectorAll('[data-count]').forEach(x=>x.textContent=count[x.dataset.count])}
document.getElementById('menuClose').onclick=()=>{if(at>0)history.back();else location.hash='home'};
// The vision lights up phrase by phrase as you read down. The Home doors open wider as they come into view.
const lit=[...document.querySelectorAll('.lit span')],doors=document.querySelector('.door');let drawn=false;
function reveal(){drawn=false;const h=innerHeight;if(lit[0].offsetParent)for(const x of lit)x.classList.toggle('on',x.getBoundingClientRect().top<h*.72);if(doors.offsetParent){const r=doors.getBoundingClientRect();doors.style.setProperty('--open',Math.min(1,Math.max(0,(h-r.top)/(h*.62)-.35)).toFixed(3))}}
const look=()=>{if(!drawn){drawn=true;requestAnimationFrame(reveal)}};addEventListener('scroll',look,{passive:true});addEventListener('resize',look);addEventListener('hashchange',look);look();
let news=[],videos=[];
function drawExtras(){const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Phoenix'}).format(new Date());const list=news.filter(n=>!n.until||n.until>=today);const box=document.getElementById('news');box.replaceChildren();
if(list.length){box.append(node('h2','',t('Announcements','Anuncios')),...list.map(n=>{const c=node('article','item');const p=node('p','',t(n.bodyEn,n.bodyEs));p.style.whiteSpace='pre-line';c.append(node('h3','',t(n.titleEn,n.titleEs)),p);return c}))}
document.querySelectorAll('.videos').forEach(v=>{if(v.querySelector('iframe'))return;const b=node('button','player');b.type='button';b.append(node('span','play'),node('span','',t('Play the newest videos here','Ver los videos más nuevos aquí')));b.firstChild.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';b.onclick=()=>{const f=node('iframe');f.src='https://www.youtube-nocookie.com/embed/videoseries?list='+uploads+'&hl='+lang;f.title=t('Newest videos from the church YouTube channel','Los videos más nuevos del canal de YouTube de la iglesia');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)};
v.replaceChildren(b,...videos.map(x=>{const c=node('article','event plain');c.append(node('h3','',t(x.titleEn,x.titleEs)),linkBtn(x.url,t('Watch','Ver')));return c}))})}
function calendar(e,meeting=false){let d;if(meeting)d=meetingDate(e);else({e,d}=upcoming(e));const pad=n=>String(n).padStart(2,'0');const date=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(e[1])+pad(e[2])+'00';const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Signs and Wonders Preview//EN','BEGIN:VEVENT','UID:'+Date.now()+'@sw-preview','DTSTAMP:'+stamp,'DTSTART;TZID=America/Phoenix:'+date,...(!meeting?['DURATION:PT2H']:e.end?['DTEND;TZID=America/Phoenix:'+date.slice(0,9)+e.end.replace(':','')+'00']:[]),'SUMMARY:'+t(e[3],e[4]).replace(/([\\,;])/g,'\\$1'),...(meeting?(e.link?['URL:'+e.link]:[]):['LOCATION:'+churchAddress.replace(/,/g,'\\,')]),'END:VEVENT','END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));const a=document.createElement('a');a.href=url;a.download=meeting?'church-meeting.ics':'church-service.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.getElementById('prayerForm').addEventListener('submit',e=>{e.preventDefault();const name=document.getElementById('name').value.trim();const topic=document.getElementById('topic').selectedOptions[0].textContent;const msg=document.getElementById('message').value.trim();if(!msg)return;const body=(name?t('Name: ','Nombre: ')+name+'\n':'')+t('Topic: ','Tema: ')+topic+'\n\n'+msg;location.href='mailto:SWEMAIL@SWMINISTRY.COM?subject='+encodeURIComponent(t('Prayer request','Petición de oración'))+'&body='+encodeURIComponent(body);document.getElementById('prayerStatus').textContent=t('Your email draft was requested. Please review and send it in your email app.','Se solicitó tu borrador. Revísalo y envíalo en tu aplicación de correo.')});
render();steps();
// Uses leader-approved info when it is there. The info written above stays as the backup.
function applyContent(f){const times=['fridayTime','sundayEnglishTime','sundaySpanishTime'];times.forEach((k,i)=>{const m=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(f[k]?.value);if(m){official[i][1]=+m[1];official[i][2]=+m[2]}});
const a=f.address?.value;if(typeof a==='string'&&a&&a!==churchAddress){churchAddress=a;document.querySelectorAll('[data-address]').forEach(x=>x.textContent=a);document.querySelectorAll('[data-map]').forEach(x=>x.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a))}
for(const site of ['facebook','instagram','tiktok','youtube']){const v=f[site]?.value;if(typeof v==='string'&&v.startsWith('https://www.'+site+'.com/'))document.querySelectorAll('a[href^="https://www.'+site+'.com/"]').forEach(x=>x.href=v)}
render()}
// Reads one saved Firestore value.
function plain(v){if('mapValue'in v)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,plain(x)]));if('arrayValue'in v)return(v.arrayValue.values||[]).map(plain);if('integerValue'in v)return Number(v.integerValue);return Object.values(v)[0]}
const isText=x=>typeof x==='string';
function applyPublished(c){if(Array.isArray(c.announcements))news=c.announcements.filter(n=>n&&[n.titleEn,n.titleEs,n.bodyEn,n.bodyEs].every(isText));
if(Array.isArray(c.videos))videos=c.videos.filter(v=>v&&isText(v.titleEn)&&isText(v.titleEs)&&/^https:\/\/(www\.youtube\.com|youtube\.com|youtu\.be)\//.test(v.url));
if(Array.isArray(c.meetings))draft=c.meetings.filter(m=>m&&m.status!=='hidden'&&Number.isInteger(m.day)&&m.day>=0&&m.day<7&&/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)&&isText(m.en)&&isText(m.es)).sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time)).map(m=>Object.assign([m.day,+m.time.slice(0,2),+m.time.slice(3),m.en,m.es,m.noteEn||'',m.noteEs||''],{status:m.status,end:/^([01]\d|2[0-3]):[0-5]\d$/.test(m.end)?m.end:'',link:isText(m.link)&&m.link.startsWith('https://')?m.link:''}));
applyContent(c.fields&&typeof c.fields==='object'?c.fields:{})}
async function refresh(){try{const r=await fetch('content/approved.json');const c=r.ok?await r.json():null;if(c?.fields)applyContent(c.fields)}catch{}
const f=window.CHURCH_FIREBASE;if(!f)return;const showSaved=()=>{try{const old=JSON.parse(localStorage.getItem('sw-content'));if(old)applyPublished(old)}catch{}};
try{const local=f.projectId==='demo-church'&&location.hostname==='localhost';const r=await fetch((local?'http://localhost:8080':'https://firestore.googleapis.com')+'/v1/projects/'+encodeURIComponent(f.projectId)+'/databases/(default)/documents/content/published?key='+encodeURIComponent(f.apiKey));
if(r.status===404)return;if(!r.ok)throw 0;const c=plain({mapValue:{fields:(await r.json()).fields}});applyPublished(c);try{localStorage.setItem('sw-content',JSON.stringify(c))}catch{}}catch{showSaved()}}
if(location.protocol!=='file:')refresh();
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.getElementById('installPanel').hidden=true;
let installPrompt=null;const installBtn=document.getElementById('installBtn');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installBtn.hidden=false});
installBtn.addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installBtn.hidden=true});
addEventListener('appinstalled',()=>{document.getElementById('installPanel').hidden=true});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// Keep open apps current. When a newer version is online, refresh to it, but never while someone is typing or watching a video.
// The build writes version.json and stamps the same number on the page.
const mine=document.documentElement.dataset.v;let newer='',touched=Date.now(),checked=0;
const busy=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||['name','message','heart','story','storyName'].some(id=>document.getElementById(id).value.trim())||!!document.querySelector('.videos iframe,#clips iframe,#cinema iframe')||soak.on;
function freshen(){let tried='';try{tried=sessionStorage.getItem('sw-tried')}catch{return}if(!newer||newer===tried||busy())return;try{sessionStorage.setItem('sw-tried',newer)}catch{return}location.reload()}
async function checkVersion(now){if(!mine||Date.now()-checked<20000)return;checked=Date.now();try{const r=await fetch('version.json',{cache:'no-store'});const v=r.ok?(await r.json()).v:'';if(typeof v==='string'&&v&&v!==mine){newer=v;if(now||Date.now()-touched>30000)freshen()}}catch{}}
for(const n of ['pointerdown','keydown','scroll'])addEventListener(n,()=>{touched=Date.now()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)freshen();else checkVersion(true)});addEventListener('pageshow',e=>{if(e.persisted)checkVersion(true)});addEventListener('hashchange',()=>{freshen();checkVersion(false)});
setInterval(()=>{if(!document.hidden)checkVersion(false);if(Date.now()-touched>30000)freshen()},120000);checkVersion(true);
