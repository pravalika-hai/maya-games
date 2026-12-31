// Painted terrain is cached with the field. The most recent tile wins overlaps.
let terrain=[];
const tileColors=[['#ffe3c8','#ff6b2d'],['#d6f2ff','#2697da'],['#cef9e1','#0d9f70'],['#f4e1ff','#964adc']];
function tileIcon(k,x,y,r){
 const [fill,edge]=tileColors[k-23];
 oval(x,y,r,r,fill,edge,1.6);
 at(x,y,r/24,0,()=>{
  if(k===23)line([-10,8,-13,-5,-6,-1,0,-16,4,-3,9,-8,12,4,6,12,-5,12],null,0,edge);
  if(k===24)for(let i of [-5,5]){
   curve(-13,i,-7,i-8,0,i,edge,3);curve(0,i,7,i+8,13,i,edge,3)
  }
  if(k===25){line([-10,0,10,0],edge,7);line([0,-10,0,10],edge,7)}
  if(k===26)for(let i of [-6,5])line([i-4,-9,i+4,0,i-4,9],edge,4)
 })
}
function paintTerrain(){
 for(const z of terrain)tileIcon(z.k,z.x,z.y,35)
}
function groundPower(u,dt){
 if(!contested||airborne(u.k)||!terrain.length)return 1;
 for(let j=terrain.length-1;j>=0;j--){
  const z=terrain[j];
  if((z.x-u.x)**2+(z.y-u.y)**2>1225)continue;
  if(z.k===24)return .38;
  if(z.k===26){u.cd-=dt*.6;return 1.8}
  if(clock>=(u.tileTick||0)){
   u.tileTick=clock+1;
   if(z.k===23){hit(u,z,1);fx('burst',u.x,u.y,17,'#fe5a24',.26)}
   else if(u.life<u.max){u.life++;effect(u.x,u.y-18,'+','#36ed98')}
  }
  break
 }
 return 1
}
function mythIcon(k,t,step,hit){
 const a=pal[t],accent=['#ff9418','#66587e','#7833cc','#54dcff'][k-19];
 for(let i of [-1,1]){
  if(k===19)line([0,5,26*i,-19,21*i,-1,12*i,10],spriteInk,2,accent);
  if(k===20)rect(i*18-7,-4+step*i*4,15,20,5,accent);
  if(k===21)line([i*7,4,i*17,20,i*2,15],spriteInk,2,accent);
  if(k===22)line([i*6,-5,i*19,-21,i*14,2],spriteInk,2,accent)
 }
 oval(0,3,k===20?16:12,15,a);
 if(k===21||k===22)line([-14,-7,-6,-23,4,-16,12,-23,15,-6],spriteInk,2,accent);
 oval(1,-3,12,8,'#292338');
 for(let i of [-1,1])oval(2+i*5,-3,2,hit?1:3,'#fff',null);
 if(k===19)line([0,1,10,1,4,9],spriteInk,1.5,'#ffd247')
}
function castMyth(u,e){
 const theta=Math.atan2(e.y-u.y,e.x-u.x);
 if(u.k===19){
  fx('inferno',u.x,u.y,175,'#ff7221',.54,e.x,e.y);
  for(const v of units){
   if(v.t===u.t||v.rest)continue;
   const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy);
   if(d<=175&&dx*Math.cos(theta)+dy*Math.sin(theta)>=.8*d)strike(v,u,3)
  }
  beep(396,.12)
 }else if(u.k===20){
  fx('quake',u.x,u.y,102,'#7547ab',.6);
  if(!reduceFX)rumble=Math.max(3,rumble);
  for(const v of units)if(v.t!==u.t&&!v.rest&&distance(v,u)<102){
   strike(v,u,5);v.vx*=1.5;v.vy*=1.5
  }
  boomSound()
 }else if(u.k===21){
  const x=u.x,y=u.y;
  u.x=clamp(e.x+Math.cos(theta)*38,22,W-22);
  u.y=clamp(e.y+Math.sin(theta)*38,topY+18,bottomY-15);
  u.face=e.x>u.x?1:-1;
  fx('rift',x,y,29,'#9e44fa',.42,u.x,u.y);
  const before=e.life;strike(e,u,3);
  if(before>e.life)u.life=Math.min(u.max,u.life+1);
  beep(660,.09)
 }else{
  fx('beam',u.x,u.y,0,'#25bcff',.24,e.x,e.y);
  fx('crystal',e.x,e.y,66,'#13acdc',.88);
  for(const v of units)if(v.t!==u.t&&!v.rest&&distance(v,e)<66){
   strike(v,u,2);v.stun=Math.max(v.stun,.84);v.frozen=clock+.84
  }
  beep(920,.14)
 }
}
const embers=new Map();
function ember(x,y,r,col){
 let dot=embers.get(col);
 if(!dot){
  dot=document.createElement('canvas');dot.width=dot.height=64;
  const g=dot.getContext('2d'),soft=g.createRadialGradient(32,32,0,32,32,32);
  soft.addColorStop(0,col);soft.addColorStop(.45,col+'e0');soft.addColorStop(1,col+'00');
  g.fillStyle=soft;g.fillRect(0,0,64,64);embers.set(col,dot)
 }
 c.drawImage(dot,x-r,y-r,r*2,r*2)
}
function mythFX(o,f){
 if(o.kind==='inferno'){
  at(o.x,o.y,1,Math.atan2(o.y2-o.y,o.x2-o.x),()=>{
   // A rolling cone of flame: each soft puff leaves the beak, swells and cools.
   for(let core=0;core<2;core++)for(let i=0;i<34;i++){
    const h=i*.7549%1,late=i*.5698%1,q=(f-late*.4)/.6;
    if(q<=0||q>=1||(core&&q>.6))continue;
    const a=(h-.5)*1.05,r=16+(o.r-30)*(.62+.38*(i*.4142%1))*(1-(1-q)**2),s=(9+25*q)*Math.min(1,(1-q)*4)*(core?.62:1);
    ember(r*Math.cos(a),r*Math.sin(a),s,core?'#fff0a0':q<.28?'#ffc52e':q<.62?'#ff8a1a':'#ef4a2c')
   }
  })
 }else if(o.kind==='rift'){
  line([o.x,o.y,o.x2,o.y2],'#9e44fa',6);
  for(const [x,y] of [[o.x,o.y],[o.x2,o.y2]]){
   oval(x,y,11*(1-f),29,'#3b1a65','#bb68ff',3,.28);
   oval(x,y,17,34,null,'#be8aff',2,-.28)
  }
 }else if(o.kind==='quake'){
  const r=o.r*Math.sqrt(f);
  oval(o.x,o.y,r,r*.68,null,o.col,4);
  for(let i=0;i<9;i++)at(o.x,o.y,1,i*tau/9,()=>{
   line([12,0,r*.51,4,r*.62,-5,r,0],o.col,2.6);
   rect(r-4,-6,9,10,2,'#9078bc','#50345f',1.4)
  })
 }else if(o.kind==='crystal'){
  for(let j=0;j<8;j++){
   const a=tau*j/8,x=o.x+Math.cos(a)*45,y=o.y+Math.sin(a)*30,h=33*Math.sin(Math.PI*f);
   line([x-7,y,x+3,y-h,x+7,y+2,x,y+6],o.col,1.6,'#99f0ff');
   line([x,y,x+3,y-h],'white',2)
  }
 }else return false;
 return true
}
