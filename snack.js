'use strict';
const $=id=>document.getElementById(id),arena=$('arena'),screenCtx=arena.getContext('2d'),bg=document.createElement('canvas');
c=screenCtx;
let W,H,S,dpr,topY,bottomY,clock=0,side=0,brush=0,playing=false,speed=1,sound=false,audio,drag=null,units=[],rocks=[],effects=[],scores=[0,0],serial=0;
const sprites=new Map();
// Online play. online.js fills this in; by itself the game is two sides on one screen.
const net={on:false,guest:false,side:-1,field:null,hold:false,log:null,map:false,ask:()=>false,send(){},mirror(){},tick(){}};
let ox=0,oy=0; // where the shared online field sits inside this screen
const say=text=>{if(!net.on)$('help').textContent=text};
// Presentation state. The simulation never reads any of this: `seen` drives idle
// and walk cycles, `stage` times spawn pops, and pose() eases each unit's drawn
// position, facing and aim towards the simulated values.
let seen=0,stage=0,puffs=[],topDirty=false;
const POP=.42,topLayer=document.createElement('canvas'),topCtx=topLayer.getContext('2d');
topLayer.className='battle-top';topLayer.setAttribute('aria-hidden','true');arena.after(topLayer);
const softShadow=document.createElement('canvas');softShadow.width=128;softShadow.height=64;
{
 const g=softShadow.getContext('2d');g.scale(1,.5);
 const fade=g.createRadialGradient(64,64,4,64,64,62);
 fade.addColorStop(0,'#23203a75');fade.addColorStop(.45,'#23203a48');fade.addColorStop(1,'#23203a00');
 g.fillStyle=fade;g.fillRect(0,0,128,128)
}
function pose(dt){
 const near=rate=>reduceFX?1:1-Math.exp(-rate*dt);
 const body=near(24),turn=near(17),gait=near(13),bar=near(11);
 for(const u of units){
  if(u.px===undefined){u.px=u.x;u.py=u.y;u.turn=u.face;u.gait=0;u.look=u.aim||0;u.bar=u.life}
  // Lunges and blinks have their own animation, so follow those exactly.
  const leap=u.swing>0&&(u.k===0||u.k===15||u.k===16||u.k===21)||Math.hypot(u.x-u.px,u.y-u.py)>90;
  const f=leap?1:body;
  u.px+=(u.x-u.px)*f;u.py+=(u.y-u.py)*f;
  u.turn+=(u.face-u.turn)*turn;u.look+=((u.aim||0)-u.look)*turn;
  u.gait+=(Number(u.moving&&playing)-u.gait)*gait;u.bar+=(u.life-u.bar)*bar
 }
}
function popIn(u){
 const f=reduceFX?1:Math.min(1,(stage-u.born)/POP),b=f-1;
 return {size:1+2.7*b*b*b+1.7*b*b,drop:34*b*b}
}
function cheer(u){return !reduceFX&&winner===u.t&&!u.moving?Math.abs(Math.sin(seen*6+u.id))*13:0}
function puff(x,y,col,count,reach,size){
 if(reduceFX||puffs.length>260)return;
 for(let i=0;i<count;i++){
  const a=tau*(i+Math.random()*.7)/count,r=reach*(.7+Math.random()*.5);
  puffs.push({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r*.55,col,size:size*(.7+Math.random()*.6),born:stage,span:.34+Math.random()*.22})
 }
}
function paintPuffs(){
 for(const p of puffs){
  const f=Math.min(1,(stage-p.born)/p.span),e=1-(1-f)**3;
  c.globalAlpha=(1-f)*.85;oval(p.x+p.dx*e,p.y+p.dy*e-f*7,p.size*(.5+e*.7),p.size*(.5+e*.7),p.col,null)
 }
 c.globalAlpha=1
}
function makeSprite(k,t,step,hit){
 const id=[k,t,step,hit].join();
 if(!sprites.has(id)){
 let sprite=document.createElement('canvas');sprite.width=sprite.height=144;let prev=c;c=sprite.getContext('2d');c.lineJoin=c.lineCap='round';c.translate(72,72);c.scale(2,2);soldier(k,t,step,hit,true);c=prev;sprites.set(id,sprite)}
 return sprites.get(id)
}
function beep(f,d=.065){
 if(!audio||!sound)return;let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.6,audio.currentTime+d);v.gain.setValueAtTime(.045,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+d)
}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const view=()=>c.setTransform(S*dpr,0,0,S*dpr,ox*S*dpr,oy*S*dpr);
function makeBg(){
 c=bg.getContext('2d');view();c.lineJoin=c.lineCap='round';
 c.fillStyle='#fff';c.fillRect(-ox,-oy,innerWidth/S,innerHeight/S);
 if(net.field)for(let t=0;t<2;t++)rect(t*W/2,topY,W/2,bottomY-topY,t?[0,16,16,0]:[16,0,0,16],t?'#f2f6ff':'#fff4f3',null);
 paintTerrain();
 c.setLineDash([.1,7]);line([W/2,3-oy,W/2,innerHeight/S-oy],'#c9c9d1',3);c.setLineDash([]);c=screenCtx
}
const koDuration=.63;
function resize(){
 const ow=W,ot=topY,dh=bottomY-topY;
 const w=innerWidth,h=innerHeight,short=h<=500&&w>h;
 S=short?Math.min(w/830,h/480):w<680?Math.min(w/562,h/790):Math.min(1.44,w/1040,h/655);
 W=w/S;H=h/S;dpr=Math.min(w<680?1.5:2,devicePixelRatio);
 arena.width=bg.width=topLayer.width=Math.ceil(w*dpr);arena.height=bg.height=topLayer.height=Math.ceil(h*dpr);
 topY=Math.max(32,($('tally').getBoundingClientRect().bottom+6)/S);
 bottomY=($('help').getBoundingClientRect().height?$('help'):$('squads')).getBoundingClientRect().top/S-7;
 ox=oy=0;
 if(net.field){
  // Both players share one field, scaled and centred to fit each screen.
  const top=topY*S,low=bottomY*S,fh=net.field[1];W=net.field[0];
  S=Math.min((w-10)/W,(low-top)/fh,1.6);topY=90;bottomY=topY+fh;H=bottomY+20;
  ox=(w/S-W)/2;oy=(top+low)/2/S-topY-fh/2
 }
 if(ow)for(let o of [...terrain,...units,...rocks,...effects]){o.x*=W/ow;o.y=topY+(o.y-ot)*(bottomY-topY)/dh;if(o.px!==undefined){o.px=o.x;o.py=o.y}}
 makeBg();
 render()
}
function spawn(k,t,x,y){
 if(units.length>=120)return;
 const life=roster[k][2];
 units.push({k,t,x,y,swing:0,id:serial++,life,max:life,cd:Math.random()*.5,stun:0,rest:0,shield:0,face:t?-1:1,vx:0,vy:0,moving:false,born:stage});
 puff(x,y+17,'#dcdce6',5,24,5)
}
function effect(x,y,s,col){
 if(net.log)net.log.push(['e',Math.round(x),Math.round(y),s,col]);
 effects.push({x,y,s,col,life:.68})}
let paused=false;
function readyToFight(){
 const first=units.find(u=>!u.rest);
 return !!first&&units.some(u=>!u.rest&&u.t!==first.t)
}
function startOnDraw(){
 checkTeams();
 if(paused||winner>=0)return;
 if(!readyToFight()){
  say(units.find(u=>!u.rest).t?'Draw on the left to add Red.':'Draw on the right to add Blue.');
  return
 }
 if(!playing){setRunning(true)}
 say('Keep drawing to reinforce either side.')
}
function setRunning(value){
 playing=value;
 const word=paused?'Resume':'Pause';
 $('start').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(!paused?'<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>':'<path d="M6 3l15 9-15 9Z"/>')+'</svg>';
 $('start').title=word;$('start').setAttribute('aria-label',word);$('start').setAttribute('aria-pressed',paused);
 $('resume').hidden=!paused
}
function setup(){
 net.map=true;paused=false;drag=null;contested=false;$('victory').hidden=true;
 terrain=[];puffs=[];makeBg();marks=[];sparks=[];winner=-1;rumble=blastAt=0;bursts=[];ammo=[];setRunning(false);units=[];rocks=[];effects=[];serial=0;clock=0;scores=[0,0];updateScore();
 say('Draw Red on the left and Blue on the right.');
 render()
}
let contested=false;
function updateScore(){
 $('red').textContent=scores[0];$('blue').textContent=scores[1]
}
function showWinner(){
 const banner=$('victory');
 banner.hidden=winner<0;if(winner<0)return;
 banner.textContent=winner===2?'Draw!':net.on?(winner===net.side?'You win!':'Friend wins!'):winner?'Blue wins!':'Red wins!';
 banner.setAttribute('data-team',winner)
}
function checkTeams(){
 let red=0,blue=0;
 for(const u of units)if(!u.rest){if(u.t)blue++;else red++}
 if(red!==scores[0]||blue!==scores[1]){scores[0]=red;scores[1]=blue;updateScore()}
 const banner=$('victory');
 if(red&&blue){
  contested=true;
  if(winner>=0){winner=-1;banner.hidden=true}
  return
 }
 if(!contested){
  if(winner>=0&&!(winner===0?red:winner===1?blue:!red&&!blue)){
   winner=-1;banner.hidden=true;
   say('Draw on both sides to fight.')
  }
  return
 }
 contested=false;
 winner=red?0:blue?1:2;
 ammo.length=0;
 showWinner();say(winText());beep(650,.18);
}
function winText(){
 return winner===2?'Draw both teams to continue.':winner?'Draw Red on the left to continue.':'Draw Blue on the right to continue.'
}
function hit(u,from,power){
 if(u.rest>0||u.shield>0)return;
 const d=distance(u,from)||1;
 u.life-=power;u.stun=.18;u.shield=.26;
 u.vx=(u.x-from.x)/d*power*110;u.vy=(u.y-from.y)/d*power*110;
 beep(140,.04);
 if(!reduceFX)for(let i=0;i<4;i++){
  const a=Math.atan2(u.y-from.y,u.x-from.x)+(i-1.5)*.55,v=150+i%2*85;
  emit(u.x,u.y-7,v*Math.cos(a),v*Math.sin(a)-40,i%2?'#ffc31f':'#ff6a2a',2.6,.24,330)
 }
 if(u.life<=0){u.rest=koDuration;u.vx=u.vy=0;u.life=0;u.fly=Math.sign(u.x-from.x)||1;}
}
function closest(a,list,accept){
 let best=null,min=Infinity;
 for(const o of list){if(!accept(o))continue;const d=(o.x-a.x)**2+(o.y-a.y)**2;if(d<min){min=d;best=o}}
 return best
}
function update(dt){
 clock+=dt;
 // Keep the final tumble visible, then free the slot without reviving the unit.
 for(let i=units.length-1;i>=0;i--){
  const u=units[i];
  if(u.rest>0){
   if(u.rest<=dt){puff(u.x+u.fly*46,u.y+4,'#d9d8e2',7,25,7);units.splice(i,1)}
   else u.rest-=dt
  }
 }
 advanceBattle(dt);
 for(let fx of effects){fx.y-=dt*32;fx.life-=dt}effects=effects.filter(o=>o.life>0);
 for(let u of units){
 u.flash=(u.flash||0)-dt;u.swing-=dt;u.moving=false;u.shield-=dt;u.stun-=dt;u.cd-=dt;
 if(u.rest>0)continue;
 const terrainSpeed=groundPower(u,dt);
 if(u.rest>0)continue;
 u.x+=u.vx*dt;u.y+=u.vy*dt;u.vx*=.82;u.vy*=.82;
 if(u.stun<=0){
 let goal,range=0;
 const move=tactics(u);
 if(move){goal=move.goal;range=move.range}
 if(goal){
 let dx=goal.x-u.x,dy=goal.y-u.y,d=Math.hypot(dx,dy)||1;
 if(Math.abs(dx)>3&&u.swing<=0)u.face=Math.sign(dx);
 if(d>range+3){
 let pace=terrainSpeed*roster[u.k][3];
 let ax=dx/d,ay=dy/d;
 if(!reduceFX&&u.k>=11&&u.k<14&&Math.floor(clock*60+u.id)%5===0)emit(u.x-u.face*19,u.y-8,-u.face*42,0,'#ffffffa9',3,.29);
 if(!airborne(u.k))for(let r of rocks){
 const x=r.x-u.x,y=r.y-u.y,along=x*ax+y*ay,across=x*ay-y*ax;
 if(along>0&&along<51&&Math.abs(across)<35){const sign=across>0?1:-1;[ax,ay]=[ax*.3-ay*sign,ay*.3+ax*sign];break}
 }
 u.x+=ax*pace*dt;u.y+=ay*pace*dt;u.moving=true
 }
 }
 }
 for(let list of [units,rocks])for(let v of list){
 if(u===v||v.rest>0||airborne(u.k)!==airborne(v.k))continue;
 const x=u.x-v.x,y=u.y-v.y,d2=x*x+y*y,r=list===rocks?35:(u.k===7||v.k===7?49:42);
 if(d2<r*r){let d=Math.sqrt(d2)||.01;let fac=(r-d)*(list===rocks?1:.23)/d;
 u.x+=x*fac;u.y+=y*fac;if(d2===0)u.x+=u.id%2?2:-2}
 }
 u.x=clamp(u.x,22,W-22);u.y=clamp(u.y,topY+18,bottomY-15)
 }
 checkTeams();
}
function render(){
 c=screenCtx;c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);view();c.lineCap=c.lineJoin='round';
 pose(0);
 const shake=()=>c.translate(Math.sin(clock*101)*rumble,Math.cos(clock*147)*rumble);
 shake();
 paintTracks();
 for(const r of rocks)at(r.x,r.y,1,0,rock);
 const order=units.slice().sort((a,b)=>Number(airborne(a.k))-Number(airborne(b.k))||a.y-b.y);
 for(const u of order)if(!u.rest){
  const air=airborne(u.k),{size,drop}=popIn(u),lift=drop+cheer(u);
  const w=(u.k===7||u.k===8||u.k===20?39:29)*Math.max(.1,size)*(air?.86:1)*Math.max(.5,1-lift/60);
  c.globalAlpha=(air?.62:1)*Math.max(.35,1-lift/45);
  c.drawImage(softShadow,u.px-w,u.py+18-w*.3,w*2,w*.6)
 }
 c.globalAlpha=1;
 drawBattleFX(0);
 paintBattleLayer();
 if(!battleLayer)for(const u of order)drawFighter(u);
 // With WebGL troops, hits and flames go on their own canvas above the models.
 if(battleLayer||topDirty){topCtx.setTransform(1,0,0,1,0,0);topCtx.clearRect(0,0,topLayer.width,topLayer.height);topDirty=!!battleLayer}
 if(battleLayer){c=topCtx;view();c.lineCap=c.lineJoin='round';shake()}
 for(const u of units)if(!u.rest&&u.life<u.max){
  rect(u.px-14,u.py+23,28,5.5,2.7,'#2a2838',null);
  if(u.bar>.05)rect(u.px-13,u.py+24,26*Math.min(1,u.bar/u.max),3.5,1.7,pal[u.t],null)
 }
 drawBattleFX(1);paintSparks();paintPuffs();
 for(let fx of effects){c.font='25px "Lilita One"';c.textAlign='center';c.lineWidth=4;c.strokeStyle=spriteInk;c.strokeText(fx.s,fx.x,fx.y);c.fillStyle=fx.col;c.fillText(fx.s,fx.x,fx.y)}
 c=screenCtx
}
function pick(k){
 brush=k;
 Array.from($('brushes').children).forEach(el=>{
 const i=Number(el.value);
 el.hidden=!squads[group].includes(i)&&i!==5&&i!==6;
 el.style.order=i===5||i===6?1:0;
 el.setAttribute('aria-pressed',i===k);c=el.firstChild.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,120,100);c.translate(60,56);c.scale(2,2);c.lineCap=c.lineJoin='round';if(i>=23)tileIcon(i,0,0,21);else if(i>6)soldier(i,side,0,false);else icon(i,side)
 });
 c=screenCtx;$('help').textContent=winner>=0&&!net.on?winText():roster[k][1]
}
roster.forEach((item,i)=>{
 if(!item)return;
 const [name,description]=item;
 let b=document.createElement('button');b.value=i;b.title=description;b.innerHTML='<canvas width="120" height="100"></canvas>'+name;b.onclick=()=>pick(i);$('brushes').append(b)
});
// Keep keyboard order the same as the visual order: tools come after troops.
$('brushes').append(...[5,6].map(i=>$('brushes').querySelector('[value="'+i+'"]')));
function soundLabel(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="'+(sound?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
 $('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
}
$('sound').onclick=()=>{if(!audio)audio=new AudioContext();audio.resume();sound=!sound;beep(450);soundLabel()};
$('speed').onclick=()=>{if(net.ask('speed'))return;speed=speed===1?2:speed===2 ? .5 : 1;$('speed').textContent=speed+'×'};
$('start').onclick=()=>{
 if(net.ask('pause'))return;
 paused=!paused;

 setRunning(!paused&&(readyToFight()||units.some(u=>u.rest)));beep(355);
 say(paused?'Paused • Draw freely, then resume.':winner>=0?winText():playing?'Keep drawing to reinforce either side.':'Draw on both sides to start.')
};
$('clear').onclick=()=>{if(!net.ask('clear'))setup()};$('resume').onclick=()=>{$('start').click();$('start').focus({preventScroll:true})};
let redrawPending=false;
// Online, each player may only draw and erase on their own half.
function put(p,k=brush,t=net.side){
 if(!(p.y>=topY&&p.y<=bottomY))return;
 const tell=text=>{if(t===net.side)$('help').textContent=text};
 if(net.on){
  if(!(p.x>=0&&p.x<=W))return;
  if(p.x>=W/2!==!!t){tell(t?'Your side is the right. Draw there.':'Your side is the left. Draw there.');return}
  if(net.guest){net.send({p:[k,Math.round(p.x*10)/10,Math.round(p.y*10)/10]});puff(p.x,p.y+12,'#c9d6f5',4,15,4);beep(290+k*38);return}
  if((k<4||k>6)&&k<23&&units.filter(u=>u.t===t&&!u.rest).length>=60){tell('60 troops is the most for one side.');return}
  net.map=net.map||k===5||k===6||k>=23
 }
 if(k>=23){
  if(terrain.length>=160){tell('Erase terrain to paint more.');return}
  terrain.push({...p,k});makeBg()
 }else if(k<4||k>6){
 if(units.length>=120){
  const fading=units.findIndex(u=>u.rest);
  if(fading>=0)units.splice(fading,1)
 }
 if(units.length>=120){tell('120 creatures! Erase a few to add more.');return}
 spawn(k,Number(p.x>=W/2),p.x,p.y);startOnDraw()
 }
 else if(k===5){if(rocks.length<75)rocks.push(p)}
 else{
 const count=terrain.length;
 terrain=terrain.filter(z=>distance(z,p)>38);
 if(count!==terrain.length)makeBg();
 const keep=o=>distance(o,p)>=32||net.on&&o.t!==undefined&&o.t!==t;
 for(const o of [...units,...rocks])if(!keep(o))puff(o.x,o.y,'#dcdce6',5,19,6);
 units=units.filter(keep);rocks=rocks.filter(keep);ammo=ammo.filter(s=>units.includes(s.target));checkTeams()
 }
 if(t===net.side)beep(290+k*38);
 if(!playing&&!redrawPending){
  redrawPending=true;
  requestAnimationFrame(()=>{redrawPending=false;if(!playing)render()})
 }
}
const coord=e=>({x:e.clientX/S-ox,y:e.clientY/S-oy});
// The cursor takes the colour of the side it would draw for.
arena.addEventListener('pointermove',e=>{
 const at=brush===6?'erase':String(Number(coord(e).x>=W/2));
 if(arena.dataset.side!==at)arena.dataset.side=at
});
arena.onpointerdown=e=>{if(e.button!==0||drag)return;arena.setPointerCapture(e.pointerId);drag={id:e.pointerId,p:coord(e)};put(drag.p)};
arena.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const to=coord(e),gap=brush>=23?31:[38,46,42,38,45,31,13][brush]||44;
 let d;
 while((d=distance(to,drag.p))>=gap){
 let p=drag.p;drag.p={x:p.x+(to.x-p.x)*gap/d,y:p.y+(to.y-p.y)*gap/d};put(drag.p)
 }
};
arena.onpointerup=e=>{if(e.pointerId===drag?.id){arena.onpointermove(e);drag=null}};
arena.onpointercancel=arena.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('start').click()}});
let prev=performance.now(),rem=0;
let restless=false;
function lively(){
 return !reduceFX&&(puffs.length>0||!paused&&units.length>0||units.some(u=>stage-u.born<POP))
}
function animate(now){
 requestAnimationFrame(animate);
 const delta=Math.min(.18,(now-prev)/1000);prev=now;
 if(document.hidden)return;
 stage+=delta;
 const active=playing;
 if(net.guest)net.mirror(delta);
 else if(playing&&!net.hold){rem+=delta*speed;while(rem>=1/60){update(1/60);rem-=1/60;
 if(winner>=0&&!units.some(u=>u.rest)&&!bursts.length&&!sparks.length&&!effects.length){
  setRunning(false);rem=0;break
 }
 }}
 if(reduceFX)seen=clock;else if(!paused)seen+=delta*speed;
 puffs=puffs.filter(p=>stage-p.born<p.span);
 // Idle troops keep breathing. One extra frame clears the last of an effect.
 const wants=active||lively();
 if(wants||restless){pose(paused?0:delta*speed);render()}
 restless=wants;
 if(net.on)net.tick(now)
}
const tabs=[...$('squads').children];
function chooseSquad(i){
 group=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));pick(squads[i][0])
}
tabs.forEach((b,i)=>b.onclick=()=>chooseSquad(i));
soundLabel();chooseSquad(0);resize();setup();addEventListener('resize',resize);document.fonts.ready.then(resize);requestAnimationFrame(animate);



// Articulated weapons share the projectile origin with their drawing rig.
function muzzle(u){
 const a=u.aim||0, tank=u.k===7, s=tank?1.16:1;
 if(tank||u.k===9){
  const reach=tank?25:24;
  return {x:u.x+s*u.face*((tank?11:5)+reach*Math.cos(a)),y:u.y+s*((tank?-8:8)+reach*Math.sin(a))}
 }
 if(u.k===8)return {x:u.x+18*u.face,y:u.y-24};
 return {x:u.x+(u.k===12?0:17*u.face),y:u.y-(airborne(u.k)?9:0)}
}
function rigWeapon(u,kick){
 const tank=u.k===7, recoil=Math.max(0,u.flash||0)*45;
 at(tank?11:5,tank?-8:8,1,u.look,()=>{
  rect(-2,-4,26-recoil,8,2,'#48465c');
  line([2,-2,18-recoil,-2],'#b5b6c8',1.6);
  if(tank)rect(18-recoil,-6,8,12,2,dark[u.t]);
  else rect(10,3,6,6,1,dark[u.t]);
  oval(0,0,5,5,tank?pal[u.t]:cream);
  if(recoil&&!reduceFX)at(25-recoil,0,.6+recoil*.11,0,()=>{
   line([0,0,9,-9,8,-3,25,0,8,4,10,10],'#f58d18',1.6,'#ffe747');
   line([1,0,13,0],'#fff',3)
  })
 })
}
function drawFighter(u){
 const {k,t,face}=u, air=airborne(k), size=[1,1.21,1.07,.96][k]||(k===7?1.16:1);
 let x=u.px,y=u.py;
 if(u.rest>0){
  if(reduceFX){at(x,y,.55,0,()=>c.drawImage(makeSprite(k,t,0,true),-36,-36,72,72));return}
  const f=1-u.rest/koDuration;
  if(f<1){
   at(x+u.fly*51*f,y-52*Math.sin(Math.PI*f),size*(1-f*f),u.fly*f*6,()=>{
    c.drawImage(makeSprite(k,t,0,true),-36,-36,72,72)
   })
  }
  return
 }
 const phase=seen*16+u.id,walk=Math.sin(phase)*u.gait,pop=popIn(u),hit=Math.max(0,u.stun)/.18;
 const kick=Math.max(0,u.swing)/.32, pulse=Math.sin(kick*Math.PI);
 const wind=u.cd>0&&u.cd<.18&&!u.moving?1-u.cd/.18:0;
 y-=pop.drop+cheer(u);
 if(air)y-=10+Math.sin(seen*6+u.id)*4;
 if(!reduceFX){
  if(k===0&&kick&&u.dashX!=null){
   const p=kick**10;
   x+=(u.dashX-x)*p;y+=(u.dashY-y)*p;
   for(let i=1;i<=2;i++){
    const f=Math.min(1,p+i*.29*kick);
    c.save();c.globalAlpha=.24*kick;c.translate(x+(u.dashX-x)*f,y+(u.dashY-y)*f);
    c.scale(face,1);c.drawImage(makeSprite(k,t,1,false),-36,-36,72,72);c.restore()
   }
  }
  if(k===1)y-=wind*19-pulse*4;
  if(!air&&k!==7&&k!==8)y-=Math.abs(walk)*4;
  y-=Math.sin(Math.PI*Math.min(hit,1))*7
 }
 const lean=reduceFX?0:air?u.look*.24+Math.sin(phase*.28)*.065:walk*.065;
 c.save();c.translate(x,y);c.scale((u.turn<0?-1:1)*Math.max(.25,Math.abs(u.turn))*size*pop.size,size*pop.size);
 c.rotate(lean-Math.min(hit,1)*.32+(k<=1?.35:-.12)*pulse);
 if(!reduceFX)c.scale(1+.09*wind-.08*pulse,1-.12*wind+.09*pulse);
 if((k===11||k===12)&&u.moving){
  const len=44+6*Math.sin(phase*3)+kick*18;
  for(let i of [-1,1])line([-16,16*i,-len,19*i],'#ffffff9f',2);
  line([-23,-6,-len,0,-23,6],null,0,'#ff8a24');line([-24,-3,-len+6,0,-24,3],null,0,'#fff9a2')
 }
 c.drawImage(makeSprite(k,t,Math.abs(walk)<.12?0:Math.sign(walk),hit>0),-36,-36,72,72);
 if(k===7||k===9)rigWeapon(u,kick);
 if(k===13){
  const a=seen*38+u.id;
  oval(3,-21,29,5,'#ffffff62',null);
  for(let i of [-1,1]){
   line([3,-21,3+i*28*Math.cos(a),-21+i*4*Math.sin(a)],spriteInk,3);
   line([-25,-11,-25+i*7*Math.sin(a),-11+i*7*Math.cos(a)],spriteInk,2)
  }
  oval(3,-21,3,2,pal[t])
 }
 if(k<=1&&kick&&!reduceFX){
  at(0,0,1,1.9-kick*3.8,()=>{
   c.beginPath();c.arc(0,0,31,-1.4,.85);c.quadraticCurveTo(31,0,6,-31);paint('#fffad9',pal[t],1.5);
   oval(24,6,8,7,dark[t]);oval(25,3,5,3,light[t],null)
  })
 }
 if(k===14&&kick)oval(0,9,21*pulse,4,'#d695ff','#fff',2);
 c.restore();
 if(hit>0&&!reduceFX)for(let i=0;i<3;i++){
  let a=phase*.55+i*tau/3;
  at(x+Math.cos(a)*19,y-26+Math.sin(a)*6,.85,a,()=>line([-7,0,-2,-2,0,-7,2,-2,7,0,2,2,0,7,-2,2], '#a35a1b',1,'#ffe43c'))
 }
}