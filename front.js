// Brush IDs are stable. Slot 4 is retired.
let group=0,winner=-1,bursts=[],ammo=[],rumble=0,blastAt=0;
const reduceFX=matchMedia('(prefers-reduced-motion: reduce)').matches;
const squads=[[7,8,9,10],[11,12,13,14],[0,1,2,3],[15,16,17,18],[19,20,21,22],[23,24,25,26]];
function airborne(k){return (k>=11&&k<=14)||k===19}
const roster=[
 ['Bunny','Dash strike',5,122,75,.95],['Bear','Ground slam',13,59,54,1.45],
 ['Dragon','Fireball splash',7,79,160,1.6],['Shroom','Healing circle',7,76,96,2.6],
 null,['Rock','Blocks ground units'],['Erase','Remove units or objects'],
 ['Tank','Heavy cannon • Splash damage',18,36,176,2.3],
 ['Mortar','Long-range arcing shells',8,38,292,3.6],
 ['Scout','Three-shot burst',6,86,123,1.25],
 ['Medic','Repair beam • Heals one ally',7,74,126,1.2],
 ['Jet','High-speed strafing run',7,153,193,2.2],
 ['Bomber','Drops a chain of three bombs',11,87,116,3.7],
 ['Copter','Twin homing rockets',9,77,185,2.65],
 ['UFO','Chain lightning • Stuns up to 3',7,62,138,2.9],
 ['Tiger','Pounces and slashes',9,112,94,1.13],
 ['Rhino','Charges through a group',21,63,112,2.2],
 ['Cobra','Spits venom that stuns',7,82,168,1.42],
 ['Turtle','Shell spin hits nearby rivals',24,44,65,1.65],
 ['Phoenix','A fan of fire burns multiple enemies',9,94,149,1.9],
 ['Titan','Quake throws enemies back',25,45,75,2.45],
 ['Wraith','Blink behind a rival and drain life',8,98,129,1.64],
 ['Frost','Ice crystals freeze nearby enemies',10,65,160,2.1],
 ['Lava','Scorches ground troops every second'],
 ['Water','Slows ground troops'],
 ['Spring','Heals ground troops over time'],
 ['Boost','Speeds up movement and attacks']
];
function soldier(k,t,step,hit,rig=false){
 const a=pal[t],b=dark[t],h=light[t],d='#414054',w='#fffbec',glass='#99edfa',gold='#ffcc43';
 function eyes(x,y){
  for(let z of [-1,1]){
   let X=x+z*5;
   if(hit){line([X-2,y-2,X+2,y+2]);line([X-2,y+2,X+2,y-2])}
   else {oval(X,y,1.8,3,spriteInk,null);if(k!==10)line([X+z*2,y-5,X-z*2,y-3],spriteInk,1.6)}
  }
 }
 if(k>=19){mythIcon(k,t,step,hit);return}
 if(k>=15){
  const skin=['#ff9f25','#9599ad','#8aca4d','#77caba'][k-15];
  if(k===17){oval(-4,12,20,9,skin);oval(-4,-7,17,19,b);oval(3,-9,13,14,skin);eyes(5,-10);line([6,1,8,7,12,9],'#dd3556',2);return}
  for(let i of [-1,1])oval(12*i,14+step*i*2,6,6,skin);
  oval(-5,0,19,15,k===18?b:skin);
  if(k===15){for(let i of [-1,1])oval(11+i*9,-16,5,5,skin);for(let j=0;j<3;j++)line([-17+j*6,-10,-14+j*6,0],spriteInk,3)}
  if(k===16)line([16,-5,27,-21,27,-3],spriteInk,2,w);
  oval(12,-3,13,13,skin);eyes(14,-4);rect(-19,-4,18,7,3,a);
  if(k===18)line([-24,6,-1,6],gold,4);
  return
 }
 if(k<=3){creature(k,t,step,hit);return}
 if(k===7||k===8){
  rect(-23,5,46,15,7,d);
  for(let i=-1;i<2;i++){oval(i*13,13,5,5,'#9191a2');line([i*13-2,13+step,i*13+2,13-step],spriteInk,1.6)}
  rect(-24,-1,49,9,4,a);
  if(k===8){
   at(4,0,1,-1.03,()=>{rect(0,-6,27,12,2,d);rect(20,-8,8,16,2,a);line([11,-5,11,5],gold,3)});
   oval(-11,-6,10,10,a);rect(-22,-13,23,7,3,h);eyes(-9,-3)
  }else{
   if(!rig){rect(9,-13,24,7,1,d);rect(27,-16,7,13,2,b);}rect(-15,-19,29,21,7,a);
   rect(-11,-23,15,5,2,b);line([-10,-14,1,-14],h,2);eyes(2,-7)
  }
 }else if(k===9||k===10){
  for(let i of [-1,1])rect(i*7-4,10+step*i*3,9,10,4,d);
  rect(-16,-1,27,16,6,a);rect(-21,-4,9,17,3,b);
  rect(-14,-17,30,22,10,cream);eyes(3,-5);
  rect(-16,-25,32,16,8,k===10?w:a);rect(-18,-14,37,5,2,k===10?w:b);
  if(k===10){
   line([-4,-19,5,-19],'#ec4656',4);line([.5,-23,.5,-15],'#ec4656',4);
   rect(1,3,19,16,3,w);line([6,11,15,11],'#26b088',4);line([10.5,7,10.5,15],'#26b088',4)
  }else{line([-10,-20,-4,-20],h,2);if(rig)return;rect(4,4,25,7,2,d);rect(17,9,6,6,1,b);oval(6,10,5,4,cream)}
 }else if(k===11||k===12){
  const wing=k===11?14:24;
  line([-21,-3,-30,-17,-19,-17,-5,-3],spriteInk,2,b);
  line([-15,0,-wing,-25,-wing+9,-25,13,0],spriteInk,2,b);
  if(k===12)for(let i of [-1,1])rect(-14,i*15-5,20,10,4,d);
  rect(-26,-8,53,18,9,a);line([-17,2,-5,2],h,3);
  line([-14,4,-wing,24,-wing+10,24,12,5],spriteInk,2,a);
  rect(1,-14,20,15,7,glass);eyes(12,-6);
  line([-26,-4,-34-step,0,-26,5],spriteInk,1.5,gold);
  if(k===12)oval(1,9,7,4,d)
 }else if(k===13){
  line([-10,13,17,13]);line([-7,7,-6,13,8,13,9,5]);
  line([-6,-6,-29,-14,-24,-2,0,4],spriteInk,2,a);
  if(!rig){line([-25,-16,-25,-5]);line([-31,-11,-19,-11]);}
  line([3,-12,3,-22],spriteInk,3);
  oval(4,-3,19,14,a);rect(3,-13,19,16,7,glass);eyes(13,-5);
  rect(-9,2,13,5,2,d);if(!rig)line([-22+step*7,-21,27-step*7,-21],spriteInk,3)
 }else{
  oval(0,-6,15,15,glass);oval(0,-5,10,10,a);eyes(1,-6);
  oval(0,4,25,10,b);oval(0,2,25,8,a);
  for(let i=-2;i<=2;i++)oval(i*9,4-i*i*.55,2.7,2.7,i%2?gold:w,spriteInk,1.2);
  line([-6,15,4,15],'#9c58f7',3)
 }
}
function fx(kind,x,y,r,col,life=.5,x2=x,y2=y){
 if(net.log)net.log.push(['f',kind,Math.round(x),Math.round(y),r,col,life,Math.round(x2),Math.round(y2)]);
 if(bursts.length>135)bursts.shift();
 bursts.push({kind,x,y,r,col,life,max:life,x2,y2})
}
function boom(x,y,r,t){
 debris(x,y,r);fx('blast',x,y,r,pal[t],.62);
 if(!reduceFX)rumble=Math.max(rumble,Math.min(4,r/15));
 if(clock-blastAt>.11){boomSound();blastAt=clock}
}
function strike(e,u,n){
 if(winner>=0||!e||e.t===u.t||e.shield>0||e.rest>0||!units.includes(e))return;
 hit(e,u,n);
 if(e.life<=0){
 fx('burst',e.x,e.y,31,pal[u.t],.4);

 }
}
function area(x,y,u,r,n){
 boom(x,y,r,u.t);
 for(let e of units)if(e.t!==u.t&&e.rest<=0&&Math.hypot(e.x-x,e.y-y)<r)strike(e,{x,y,t:u.t},n)
}
function fire(u,e,kind,flight,power,r=0,delay=0,offset=0){
 const origin=muzzle(u);
 ammo.push({...origin,source:u,tx:clamp(e.x+offset,12,W-12),ty:e.y,kind,t:u.t,flight,power,r,age:-delay,target:e})
}
function attack(u,e){
 const k=u.k;
 u.aim=Math.atan2(e.y-u.y,Math.abs(e.x-u.x));u.swing=.32;u.cd=roster[k][5]*(.91+Math.random()*.18);
 if(k===7||k===9){beep(k===7?93:245,.06)}
 if(k===11||k===13)beep(185,.1);
 u.face=e.x>=u.x?1:-1;
 if(k>=19){castMyth(u,e);return}
 if(k===3||k===10){
  for(let a of units)if(a.t===u.t&&!a.rest&&(k===3?distance(a,u)<109:a===e)){
   a.life=Math.min(a.max,a.life+(k===3?2:4));effect(a.x,a.y-19,'+','#8fff75')
  }
  if(k===3)fx('ring',u.x,u.y,108,'#31d387',.58);
  else fx('beam',u.x,u.y,0,'#36eabb',.44,e.x,e.y);
  beep(490);return
 }
 if(k===15||k===16){
  const d=distance(e,u)||1,dx=(e.x-u.x)/d,dy=(e.y-u.y)/d;
  u.dashX=u.x;u.dashY=u.y;
  u.x=e.x-dx*32;u.y=e.y-dy*32;
  fx('dash',u.dashX,u.dashY,0,k===15?'#ffac27':pal[u.t],.24,u.x,u.y);
  if(k===15){
   strike(e,u,3);
   for(let i=-1;i<=1;i++)fx('dash',e.x-14+i*7,e.y+12,0,'#ff8d1b',.21,e.x+5+i*7,e.y-12)
  }else{
   fx('ring',u.x,u.y,62,'#d38b47',.35);
   for(const v of units)if(v.t!==u.t&&!v.rest&&distance(u,v)<62)strike(v,u,4)
  }
 }
 if(k===17)fire(u,e,'venom',.32,2);
 if(k===18){
  fx('ring',u.x,u.y,82,'#23ae9b',.47);
  for(const v of units)if(v.t!==u.t&&!v.rest&&distance(u,v)<82)strike(v,u,3)
 }
 if(k===0){fx('dash',u.x,u.y,0,pal[u.t],.25,e.x,e.y);u.dashX=u.x;u.dashY=u.y;u.x=e.x-32*u.face;u.y=e.y;strike(e,u,1)}
 if(k===1){fx('ring',u.x,u.y,72,'#f48b21');area(u.x,u.y,u,67,3)}
 if(k===2)fire(u,e,'flame',.38,2,43);
 if(k===7){fire(u,e,'shell',.33,4,47);u.vx=-u.face*105}
 if(k===8)fire(u,e,'arc',.92,5,79);
 if(k===9||k===11){
  for(let j=0;j<3;j++)fire(u,e,'bullet',.16,1,0,j*.135);
  if(k===11){u.vx=u.face*780;u.vy=(u.y>e.y?-1:1)*360;fx('dash',u.x,u.y,0,'#ccd6ea',.38,e.x,e.y)}
 }
 if(k===12)for(let j=-1;j<=1;j++)fire(u,e,'bomb',.68,3,53,(j+1)*.16,j*52);
 if(k===13)for(let j=0;j<2;j++)fire(u,e,'rocket',.48,2,38,j*.31);
 if(k===14){
  let a=u,b=e;const seen=new Set();
  for(let i=0;i<3&&b;i++){
   seen.add(b);fx('zap',a.x,a.y,0,'#8444fb',.37,b.x,b.y);
   strike(b,u,2);b.stun=Math.max(.48,b.stun);a=b;
   b=closest(a,units,v=>!v.rest&&v.t!==u.t&&!seen.has(v)&&distance(a,v)<101)
  }
  beep(820,.16)
 }
}
function trail(p){
 if(reduceFX||p.kind==='bullet'||Math.floor(p.age*60)%3)return;
 const f=p.age/p.flight,arc=p.kind==='arc'||p.kind==='bomb',h=arc?Math.min(108,p.y-30):p.kind==='rocket'?30:0;
 emit(p.x+(p.tx-p.x)*f,p.y+(p.ty-p.y)*f-Math.sin(Math.PI*f)*h,3,-22,'#fffdf4ac',6,.36)
}
function advanceBattle(dt){
 rumble*=.8;drift(dt);
 for(let v of bursts)v.life-=dt;
 bursts=bursts.filter(v=>v.life>0);
 for(let p of ammo){
  p.age+=dt;
  if(p.age<0)continue;
  if(p.age<dt&&p.source && !p.source.rest){
   Object.assign(p,muzzle(p.source));p.source.flash=.105
  }
  if(['rocket','bullet','flame','venom'].includes(p.kind)){p.tx=p.target.x;p.ty=p.target.y}
  trail(p);
  if(p.age>=p.flight){
   if(p.r)area(p.tx,p.ty,p,p.r,p.power);
   else if(p.kind==='venom'){
    if(p.target.shield<=0&&!p.target.rest){
     strike(p.target,p,p.power);p.target.stun=.57;fx('ring',p.tx,p.ty,25,'#9b44d8',.35)
    }
   }
   else{strike(p.target,p,p.power);fx('burst',p.tx,p.ty,14,'#ffe757',.21)}
  }
 }
 ammo=ammo.filter(p=>p.age<p.flight)
}
function tactics(u){
 const medic=u.k===3||u.k===10;
 const target=medic?closest(u,units,v=>v.t===u.t&&!v.rest&&v.life<v.max&&v!==u):null;
 const enemy=closest(u,units,v=>v.t!==u.t&&!v.rest);
 let goal=target||enemy;
 if(!goal)return;
 const d=distance(u,goal),range=roster[u.k][4];
 if(medic&&!target){
  const lead=closest(goal,units,v=>v.t===u.t&&!v.rest&&v!==u&&!([3,10].includes(v.k)));
  if(!lead){
   if(d<49&&u.cd<=0){strike(enemy,u,1);u.cd=.9;fx('burst',enemy.x,enemy.y,22,pal[u.t])}
   return {goal:enemy,range:31}
  }
  goal=lead
 }else if(d<range&&u.cd<=0)attack(u,goal);
 if(u.swing<=0)u.aim=Math.atan2(goal.y-u.y,Math.abs(goal.x-u.x));
 if(!medic&&u.k>=11&&u.k<=13&&d<range){
  const a=clock*(u.k===11?3:1.5)+u.id;
  goal={x:goal.x+Math.cos(a)*range*.53,y:goal.y+Math.sin(a)*range*.46}
 }
 return {goal,range:u.k>=11&&u.k<=13?2:medic&&!target?55:range*.76}
}
// layer 0 lies on the ground under the troops, layer 1 flies above them.
function drawBattleFX(layer){
 for(let p of ammo){
  if(p.age<0)continue;
  const f=p.age/p.flight,arc=p.kind==='arc'||p.kind==='bomb',h=arc?Math.min(108,p.y-30):p.kind==='rocket'?30:0;
  let x=p.x+(p.tx-p.x)*f,y=p.y+(p.ty-p.y)*f-Math.sin(Math.PI*f)*h;
  if(!layer){
   if(!arc)continue;
   c.save();c.globalAlpha=.62;
   oval(p.tx,p.ty,p.r*.72,p.r*.52,'#fc422626','#db452f',1.7);
   oval(p.tx,p.ty,Math.max(1,p.r*.72*(1-f)),Math.max(1,p.r*.52*(1-f)),null,'white',2);
   line([p.tx-6,p.ty,p.tx+6,p.ty],'#c53026');line([p.tx,p.ty-6,p.tx,p.ty+6],'#c53026');c.restore();continue
  }
  const theta=Math.atan2(p.ty-p.y-Math.PI*h*Math.cos(Math.PI*f),p.tx-p.x);
  at(x,y,p.kind==='bullet'?.56:1,theta,()=>{
   if(p.kind==='venom'){line([-26,0,0,0],'#8338ad',6);oval(0,0,9,7,'#acff3c','#552385',2);return}
   const lick=reduceFX?0:4*Math.sin(p.age*70);
   line([-39-lick,0,-2,-6,-2,6],null,0,'#ffb02e80');line([-28-lick,0,-2,-4.5,-2,4.5],null,0,'#ff7a1c');line([-17-lick,0,-2,-2.5,-2,2.5],null,0,'#fff27a');
   if(battleLayer&&(arc||p.kind==='shell'))return;
   if(p.kind==='flame')oval(0,0,10,8,'#ffdc28','#fa5018',4);
   else if(p.kind==='rocket'){rect(-8,-4,16,8,3,'#fff');line([8,-4,14,0,8,4],spriteInk,1.5,pal[p.t])}
   else oval(0,0,arc?9:7,arc?8:5,arc?'#454152':pal[p.t],spriteInk,2)
  })
 }
 for(let o of bursts){
  if(['ring','quake','dash'].includes(o.kind)===!!layer)continue;
  let f=1-o.life/o.max;
  c.save();c.globalAlpha=Math.min(o.kind==="blast"?.74:1,(1-f)*2);
  if(mythFX(o,f)){c.restore();continue}
  if(o.kind==='dash'){
   const a=Math.atan2(o.y2-o.y,o.x2-o.x),x=-Math.sin(a)*8*(1-f),y=Math.cos(a)*8*(1-f);
   line([o.x,o.y,o.x2+x,o.y2+y,o.x2-x,o.y2-y],null,0,o.col);line([o.x+(o.x2-o.x)*.35,o.y+(o.y2-o.y)*.35,o.x2+x*.4,o.y2+y*.4,o.x2-x*.4,o.y2-y*.4],null,0,'#ffffffd0')
  }else if(o.kind==='zap'||o.kind==='beam'){
   const pts=[o.x,o.y];for(let j=1;j<8;j++)pts.push(o.x+(o.x2-o.x)*j/8,o.y+(o.y2-o.y)*j/8+(o.kind==='zap'?Math.sin(j*36+Math.floor(clock*22))*12:0));
   pts.push(o.x2,o.y2);line(pts,o.col,8);line(pts,'white',3)
  }else at(o.x,o.y,1,0,()=>{
   let r=o.r*(.1+Math.sqrt(f)*.9);
   if(o.kind==='ring'){oval(0,0,r,r*.8,o.col+'33',o.col,4);return}
   if(o.kind==='blast'&&battleLayer&&f<.5)return;
   if(o.kind==='blast'&&f>.22){
    for(let i=0;i<6;i++)oval(Math.cos(i*4)*r*.51,Math.sin(i*4)*r*.35-r*f*.7,r*.27,r*.31,'#6c5c5385',null)
   }
   if(f<.68){
    const pts=[];for(let i=0;i<22;i++){let l=(i%2?.38:1)*r*(1-f*.72);pts.push(l*Math.cos(i*tau/22),l*Math.sin(i*tau/22))}
    line(pts,'#923619',2,'#ff8827');oval(0,0,r*.34,r*.35,'#fff3a2','#ffcb27',3);
    oval(0,0,r*.16,r*.17,'#fff',null)
   }
   for(let i=0;i<8;i++){const x=Math.sin(5*i)*r,y=Math.cos(5*i)*r;line([x*.79,y*.79,x,y],i%2?'#fff':o.col,3)}
  });
  c.restore()
 }
}

// Short-lived debris, jet trails and ground marks use the simulation clock.
let marks=[],sparks=[];
function emit(x,y,vx,vy,col,r,duration,gravity=0){
 if(sparks.length<320)sparks.push({x,y,vx,vy,col,r,life:duration,max:duration,gravity})
}
function debris(x,y,r){
 if(reduceFX)return;
 if(marks.length>=32)marks.shift();
 marks.push({x,y,r:r*.47,life:2.6});
 for(let j=0;j<13;j++){
  const theta=j*tau/13+clock,v=r*(2+Math.random()*2.7);
  emit(x,y,v*Math.cos(theta),v*Math.sin(theta)-65,['#fffce2','#f85916','#ffbc12','#674131'][j%4],2+Math.random()*3,.25+Math.random()*.4,405)
 }
}
function drift(dt){
 for(let m of marks)m.life-=dt;
 marks=marks.filter(m=>m.life>0);
 for(let p of sparks){p.life-=dt;p.vy+=p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 sparks=sparks.filter(p=>p.life>0)
}
function paintTracks(){
 for(let m of marks){
 c.globalAlpha=Math.min(.14,m.life*.055);
 oval(m.x,m.y,m.r,m.r*.6,'#814327',null);
 oval(m.x,m.y,m.r*.79,m.r*.46,'#533126',null);
 }
 c.globalAlpha=1
}
function paintSparks(){
 for(let p of sparks){
 const a=p.life/p.max;c.globalAlpha=Math.min(1,a*1.6);
 if(p.gravity)line([p.x,p.y,p.x-p.vx*.043,p.y-p.vy*.043],p.col,p.r);
 else oval(p.x,p.y,p.r*(1.55-a),p.r*(1.55-a),p.col,null)
 }
 c.globalAlpha=1
}
function boomSound(){
 if(!sound||!audio)return;
 const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(156,t);osc.frequency.exponentialRampToValueAtTime(32,t+.23);
 gain.gain.setValueAtTime(.135,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.28);
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+.3)
}
