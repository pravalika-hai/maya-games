const $=id=>document.getElementById(id);
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const stars=repeat(46,i=>'<circle cx="'+i*71%360+'" cy="'+(i*i*29+15)%170+'" r="'+(i%3*.62+.5)+'" fill="white"/>');
const label=(word,x,y,size,color,stroke='none',width=0,font='Lilita One')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" text-anchor="middle" fill="${color}" stroke="${stroke}" stroke-width="${width}" paint-order="stroke" stroke-linejoin="round">${word}</text>`;
const doodle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#171728" stroke-width="3"/>`;
const posters=[
['Boneless Racing','Draw legs for a jelly racer. Can your design survive the hurdles?', '#ff8eb4',
`<path d="M0 0L330 40L0 63L320 90L0 142" fill="#ffabca"/><path fill="#fff6df" d="M0 154L360 113V170H0"/><g transform="rotate(-7 0 150)"><g class="track">${repeat(44,i=>'<rect x="'+(i%22*18-9*(i>21))+'" y="'+(153+9*(i>21))+'" width="9" height="9"/>')}</g></g>
<g transform="rotate(-8 125 88)">${label('BONELESS',122,75,49,'#ffed58','#281425',8)}${label('RACING',120,119,56,'white','#281425',8)}</g>
<g class="racer" stroke="#1d1421" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path class="leg" fill="none" d="M278 99l-12 25-38-10-3 13"/><path class="leg other" fill="none" d="M296 96l22 21-12 25 17-4"/><path class="blink" fill="none" d="M235 31l-16-9m26 3-10-15"/>
<g transform="rotate(14 284 74)"><rect x="240" y="28" width="89" height="79" rx="27" fill="#ff6a38"/><path d="M251 57q1-15 16-17" fill="none" stroke="#ffca85" stroke-width="8"/><ellipse cx="286" cy="60" rx="13" ry="19" fill="white"/><ellipse cx="311" cy="60" rx="12" ry="18" fill="white"/><path d="M291 60v5m24-6v5M281 84q13 13 23 0" fill="none"/></g></g>`],
['Planet Pool','Flick a moon around planets and into a black hole in one shot.','#211756',
`<g class="blink">${stars}</g><g class="orbit"><circle cx="32" cy="145" r="46" fill="#6c57ee"/><path fill="none" stroke="#ce9bfb" stroke-width="8" d="M-25 162Q143 76 83 136Q60 154-12 175"/></g><g class="orbit other"><circle cx="283" cy="23" r="37" fill="#fb6852"/><path fill="none" stroke="#ffc266" stroke-width="6" d="M244 27q-36 40 50 1t23-23"/></g><circle class="moon" cx="308" cy="136" r="15" fill="#98ffff"/><path class="aim" d="M91 42Q203-39 284 130" stroke="#fbd5ff" stroke-dasharray="4 6" fill="none" stroke-width="2"/>
<g transform="rotate(-6 180 85)">${label('PLANET',170,84,46,'#fff4d3','#271847',5,'Bungee')}${label('POOL',172,131,61,'#94ffda','#271847',5,'Bungee')}</g>`],
['The Last Slice','Two picky eaters. One cut. Can you give them both the pizza they want?','#ffe690',
`<path d="M0 0h360v14H0zm0 156h360v14H0" fill="#fff8d8"/><g class="cloth">${repeat(22,i=>'<path d="M'+i*19+' 0v14m0 142v14" stroke="#ee7050" stroke-width="10"/>')}</g>
<g class="slice"><g transform="rotate(12 270 84)" stroke="#552017" stroke-width="4" stroke-linejoin="round"><path d="M210 65Q240 11 326 25L294 145Z" fill="#ffbf34"/><path d="M213 62Q232 16 321 24" stroke-width="21" stroke-linecap="round"/><path d="M213 62Q232 16 321 24" stroke-width="14" stroke="#e88936" stroke-linecap="round"/>
${[ [248,59],[291,47],[288,98] ].map(([x,y])=>doodle(x,y,12,'#ed4b24')).join('')}<path d="M267 70v7m24-8v7m-19 4q5 7 10 0" fill="none" stroke-linecap="round"/></g></g>
<g transform="rotate(-6 111 80)">${label('The Last',111,76,42,'#bc2e1d')}${label('Slice',110,131,73,'#bc2e1d')}</g>`],
['Echo Heist','Each replay creates a ghost of you. Work together to unlock the vault.','#20182f',
`${repeat(11,i=>'<path d="M0 '+i*17+'h360" stroke="#403054"/>')}<path class="laser" d="M5 142l168-21L0 86m355-66L145 50l215 30" stroke="#ff4062" stroke-width="3" fill="none"/>${repeat(3,i=>`<g opacity="${.2+i*.4}" transform="translate(${228+i*26} 54)"><g class="ghost" style="--i:${2-i}"><path d="M0 68V30a29 29 0 0 1 58 0v38L45 54 30 68 14 54Z" fill="#7efff1"/><path d="M32 21v15m13-15v15" stroke="#211437" stroke-width="6"/></g></g>`)}${label('ECHO',116,81,57,'#ab89ff','#20182f',7,'Black Ops One')}${label('HEIST',115,126,53,'white','#20182f',7,'Black Ops One')}`],
['Ink Islands','Sketch a coastline. Can your villagers reach the lighthouse before the tide rises?','#6ae0dc',
`<g class="tide">${repeat(33,i=>'<path d="M'+i*83%348+' '+i*61%174+'q6 5 12 0t12 0" fill="none" stroke="#bdfffb" stroke-width="3"/>')}</g><path class="beam" d="M279 56L-20 6V104ZM279 56L400 26V86Z" fill="#fffbd0"/><ellipse cx="277" cy="126" rx="87" ry="31" fill="#fff0af" stroke="#217b85" stroke-width="3"/><ellipse cx="278" cy="115" rx="72" ry="24" fill="#86c845"/>${repeat(6,i=>`<path class="tree" style="--i:${i}" d="M${198+26*i} ${119-i%2*10}l15-47 15 47Z" stroke="#13493a" stroke-width="3" fill="#2aa466"/>`)}
<path d="M255 115l13-78h23l13 78Z" fill="white" stroke="#222" stroke-width="4"/><path d="M263 74h34l3 20h-40zm-9-34 25-25 27 25Z" fill="#fa493e"/>${label('Ink',107,80,66,'#123e41','white',7)}${label('Islands',110,127,55,'#123e41','white',7)}`],
['Wrong Floor','Every floor changes one rule. Bring the right object to escape the lift.','#2a242b',
`<path d="M238 172V26h101v146" fill="#f95936" stroke="#635059" stroke-width="9"/><path class="door" d="M241 172V26h30v146" fill="#43343b"/><path class="door other" d="M285 172V26h50v146" fill="#43343b"/><path class="glow" d="M271 172l-59 0 59-35h14l58 35Z" fill="#ff8141"/><g class="blink">${label('404',281,18,17,'#ff553f',null,0,'Bungee')}</g>${label('WRONG',118,83,43,'#ff553f','none',0,'Bungee')}${label('FLOOR',116,123,47,'#ffe6bb','none',0,'Bungee')}`],
['Pocket Storm','Paint a gust of wind to deliver a letter. Keep the washing on the line.','#a6dcff',
`<path class="cloud" d="M-30 119Q20 61 52 95Q47 41 101 72Q80 23 143 48Q226-32 298 83Q361 37 396 124V180H-30" fill="white"/>${label('Pocket Storm',171,117,49,'#164898')}<g class="letterbox"><g transform="translate(237 32) rotate(-15)"><path d="M0 0h78v49H0ZM0 0l39 27L78 0M-62 11h49m-64 18h55m-27 12h39" stroke="#242137" fill="#ffe277" stroke-width="4"/></g></g>`],
['Noise Thief','Steal the sound of your footsteps and hide it somewhere else.','#122b41',
`${repeat(58,i=>`<rect class="bar" style="--i:${i%9}" x="${i*6.3}" y="${85-60*Math.sin(i*.37)**2}" height="${120*Math.sin(i*.37)**2+1}" width="4" fill="#2fa299"/>`)}${label('Noise Thief',180,106,61,'#ffffb4','#122b41',10)}`],
['Borrow a Shadow','Move a lamp to turn ordinary shadows into walkable bridges.','#ffb04d',
`<g class="lamp"><path d="M0 170L266 29l22 12L247 170V190H-40Z" fill="#fff1ae"/><path d="M286 17l-32 7 38 32 3-30 43 43-23 92" stroke="#221e2e" stroke-width="9" fill="#221e2e"/></g><path d="M0 142h162v28H0" stroke="#221e2e" stroke-width="9" fill="#221e2e"/>${label('Borrow a',119,75,44,'#221e2e')}${label('Shadow',131,127,61,'#221e2e')}`]
];
for(const [name,info,bg,art] of posters){
 const el=document.createElement('button');el.type='button';el.className='tile soon';el.setAttribute('aria-label',name+' — Coming soon, preview');
 el.innerHTML=`<svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="170" fill="${bg}"/>${art}</svg><span class="badge" aria-hidden="true">Soon</span>`;
 el.onclick=()=>{ $('poster').replaceChildren(el.querySelector('svg').cloneNode(true));$('peek').querySelector('h2').textContent=name;$('peek').querySelector('p').textContent=info;$('peek').showModal() };
 $('cards').append(el)
}
$('close').onclick=$('back').onclick=()=>$('peek').close();
$('peek').onclick=e=>{if(e.target===$('peek'))$('peek').close()};

// A tile's artwork moves while it is hovered or focused. On touch screens the
// tiles crossing the middle of the page take a turn. Every loop finishes its
// current cycle before stopping, so nothing snaps back to its resting pose.
{
 const tiles=[...document.querySelectorAll('.tile')],awake=new WeakSet(),timers=new WeakMap();
 const loops=el=>el.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation&&a.effect.target!==el);
 const wake=(el,ms)=>{
  clearTimeout(timers.get(el));
  if(ms)timers.set(el,setTimeout(()=>calm(el),ms));
  if(awake.has(el))return;
  awake.add(el);el.dispatchEvent(new Event('wake'));
  if(el.classList.contains('live'))for(const a of loops(el)){a.effect.updateTiming({iterations:Infinity});a.play()}
  else el.classList.add('live')
 };
 const calm=el=>{
  clearTimeout(timers.get(el));
  if(!awake.delete(el))return;
  el.dispatchEvent(new Event('calm'));
  const list=loops(el);
  for(const a of list){const n=a.effect.getComputedTiming().currentIteration;a.effect.updateTiming({iterations:n===null?0:n+1})}
  Promise.allSettled(list.map(a=>a.finished)).then(()=>{if(!awake.has(el))el.classList.remove('live')})
 };
 for(const el of tiles){
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')wake(el)});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!el.matches(':focus-visible'))calm(el)});
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))wake(el)});
  el.addEventListener('blur',()=>{if(!el.matches(':hover'))calm(el)})
 }
 if(matchMedia('(hover: none)').matches){
  const eye=new IntersectionObserver(list=>{for(const o of list)o.isIntersecting?wake(o.target,4200):calm(o.target)},{rootMargin:'-30% 0px -30% 0px',threshold:.6});
  tiles.forEach(el=>eye.observe(el))
 }
 // One short hello from the two playable games.
 document.querySelectorAll('a.tile').forEach(el=>wake(el,3600))
}
