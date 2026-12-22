const $=s=>document.querySelector(s), world=$('#world'),svg=$('#optics'),main=$('main');
const mobile=matchMedia('(max-width:700px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let state='overview',still=false,frame=0,camera=[],zoom=1;
const colors=['#EF414C','#F2F1ED','#48D98B','#4F8FFF','#FFD33F'];
const names=['5.6','6','6.1','6.2','6.3'];
const captions=['SPLIT APERTURE','MATERIAL PLANES','RADIANT FIELD','PRECISION ARRAY','NEON INTELLIGENCE'];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,cls='structure',extra='')=>`<path d="${d}" class="${cls}" ${extra}/>`;
function lens(i){
 if(i===0)return repeat(9,n=>`<ellipse cx="${n*7-28}" cy="${n*5-20}" rx="${94+n*3}" ry="${146-n*3}" transform="rotate(-23)" class="structure"/>`)+path('M-125 90 L-38 -140 M-106 114 L-18 -134 M-85 128 L2 -128','core');
 if(i===1)return repeat(7,n=>path(`M${-104+n*13} ${-138+n*5} L${-12+n*13} ${-181+n*5} L${90+n*13} ${26+n*5} L${-2+n*13} ${69+n*5} Z`,'solid',`opacity="${.35+n*.08}"`))+path('M-105 120 H135 M-105 126 H135');
 if(i===2)return repeat(10,n=>path(`M-140 72 C${-160+n*11} ${-200+n*4} ${200-n*10} ${-162+n*8} 140 72 Q0 ${210-n*11} -140 72 Z`,'structure','fill="url(#glass)"'))+path('M-140 72 Q0 -70 140 72','core');
 if(i===3)return repeat(12,n=>path(`M${-131+n*14} ${96-n*4} L${-74+n*14} ${-122-n*4} H${-34+n*14} L${-91+n*14} ${96-n*4} Z`,'structure'))+path('M-165 110 L-70 -215 H160 M-157 119 L-60 -205 H170','core');
 return repeat(6,n=>path(`M${-148+n*9} 90 V${-48-n*12} Q${-148+n*9} ${-135-n*12} ${-60+n*9} ${-135-n*12} H${90+n*9} Q${177+n*9} ${-135-n*12} ${177+n*9} ${-48-n*12} V115`,'structure'))+path('M-105 90 V-20 Q-105 -94 -31 -94 H115 Q190 -94 190 -20 V115','core');
}
const astraD='M-80 70 V-40 Q-80 -100 -20 -100 H115 L180 -35 V90 L115 155 H-15 L-80 90 Z';
function draw(){
 const m=mobile.matches;
 const positions=m?[[102,162],[257,338],[104,524],[253,728],[110,958]]:[[190,455],[480,313],[740,455],[1030,285],[1270,450]];
 let spine=m?'M102 162 L257 338 L104 524 L253 728 L110 958':'M70 515 L190 455 L480 313 L740 455 L1030 285 L1270 450 L1435 450';
 world.innerHTML=path(spine,'structure','stroke="#b1b7a7" stroke-width="2"')+path(spine,'structure',`stroke="#5a6558" transform="translate(0 9)"`)+positions.map(([x,y],i)=>`<g class="era era-${i}" transform="translate(${x} ${y}) ${m?'scale(.62)':''}" style="color:${colors[i]}">${lens(i)}<path d="M0 75 V${i%2?150:195}" class="structure"/><text x="0" y="${i%2?178:223}" class="label">GPT—${names[i]}</text><text x="0" y="${i%2?200:246}" class="sub">${captions[i]}</text>${i===4?`<g role="button" tabindex="0" aria-label="Выбрать GPT-6.3" data-go="generation"><rect x="-158" y="-220" width="375" height="480" rx="20" class="hit"/></g>`:''}</g>`).join('')+`<g id="astra-object" class="astra-geometry" transform="translate(${m?195:1280} ${m?1240:155}) ${m?'scale(.65)':'scale(.68)'}">${path('M-10 300 V220 L-80 155 V90','core')}<g class="halo" filter="url(#bloom)">${path(astraD,'core','style="stroke-width:9"')}</g>${repeat(4,n=>path(astraD,'structure',`transform="translate(${n*11} ${-n*11})"`))}${path(astraD,'core')}${path(astraD,'bright')}<path d="M-80 -40 L180 90 M-80 90 L115 -100" class="structure" opacity=".3"/><text x="-60" y="37" font-size="53" letter-spacing="-2">Astra</text><text x="-58" y="66" class="sub">05.01 / NEON INTELLIGENCE</text><g role="button" tabindex="0" aria-label="Выбрать Astra" data-go="astra"><rect x="-95" y="-140" width="330" height="325" class="hit"/></g></g>`;
 camera=target();write(camera);selection();
}
function target(){if(mobile.matches)return state==='overview'?[0,0,390,1450]:state==='generation'?[0,800,390,650]:state==='dossier'?[0,1090,390,430]:[0,1040,390,650];return state==='overview'?[0,0,1500,760]:state==='generation'?[825,-35,750,650]:state==='dossier'?[1020,-95,760,560]:[1000,-75,560,475];}
function write(c){svg.setAttribute('viewBox',c.join(' '));}
function selection(){
 main.dataset.state=state;$('#dossier').hidden=state!=='dossier';
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.go===(state==='dossier'?'astra':state)?'location':'false'));
 document.querySelectorAll('.era').forEach((el,i)=>el.style.opacity=state==='overview'?'1':i===4?(state==='generation'?'1':'.32'):'.1');
 $('#field-index').textContent=state==='overview'?'01—05 / FULL FIELD':state==='generation'?'05 / GENERATION FOCUS':'05.01 / ASTRA FOCUS';
 $('#field-copy').innerHTML=state==='overview'?'Пять поколений.<br>Одна оптическая система.':state==='generation'?'GPT—6.3<br>Световод к Astra.':state==='dossier'?'':'Astra.<br>Электрический контур.';
 $('.position').textContent=state==='overview'?'Общий вид · 5 поколений':`GPT-6.3 / ${state==='generation'?'поколение':state==='dossier'?'Astra / досье':'Astra'}`;
 $('#next').innerHTML=state==='overview'?'Исследовать GPT-6.3 <span>↗</span>':state==='generation'?'Фокус на Astra <span>↗</span>':state==='astra'?'Техническое досье <span>↗</span>':'Общий вид <span>↗</span>';
 focus();
}
function focus(){const amount=Number($('#focus').value)/100;world.querySelectorAll('.era .structure').forEach(el=>el.style.opacity=String(.8-amount*.6));}
function navigate(next,history=true){
 cancelAnimationFrame(frame);state=next;selection();
 const start=camera.slice(),end=target(),time=performance.now(),duration=still||reduce.matches?0:720;
 const tick=now=>{const t=duration?Math.min((now-time)/duration,1):1,e=1-(1-t)**3;camera=start.map((v,i)=>v+(end[i]-v)*e);write(camera);if(t<1)frame=requestAnimationFrame(tick);else svg.dataset.settled=state;};tick(time);
 world.querySelector('.signal')?.remove();if(next==='astra'&&!still&&!reduce.matches){const signal=document.createElementNS('http://www.w3.org/2000/svg','path');signal.setAttribute('d',astraD);signal.setAttribute('class','signal');$('#astra-object').append(signal);signal.addEventListener('animationend',()=>signal.remove());}
 if(history)window.history.pushState(null,'',`#${next}`);
 if(next==='dossier')$('#dossier-title').focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const from=state;navigate(b.dataset.go);if(from==='dossier')$('nav [data-go="astra"]').focus({preventScroll:true});}});
world.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button]')){e.preventDefault();navigate(e.target.dataset.go);}});
$('#next').onclick=()=>navigate(({overview:'generation',generation:'astra',astra:'dossier',dossier:'overview'})[state]);
$('#motion').onclick=()=>{still=!still;motion();navigate(state,false);};
function motion(){const off=still||reduce.matches;document.body.classList.toggle('still',off);$('#motion').textContent=off?'Движение: выкл.':'Движение: вкл.';$('#motion').setAttribute('aria-pressed',String(off));$('#motion').disabled=reduce.matches;}
$('#focus').oninput=focus;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){navigate(state==='dossier'?'astra':'overview');$('nav [data-go="'+(state==='astra'?'astra':'overview')+'"]').focus({preventScroll:true});}});
function fromHash(){const v=location.hash.slice(1);navigate(['overview','generation','astra','dossier'].includes(v)?v:'overview',false);}
window.addEventListener('popstate',fromHash);mobile.addEventListener('change',()=>{cancelAnimationFrame(frame);draw();navigate(state,false);});reduce.addEventListener('change',()=>{motion();navigate(state,false);});motion();draw();fromHash();
