// The Battle Ground tile. The scene is laid out from the tile's own size and
// eases between a resting pose (energy 0) and a full skirmish (energy 1).
(()=>{
 const el=document.getElementById('picnic'),tile=el.parentElement,ctx=el.getContext('2d'),ground=document.createElement('canvas');
 const calmly=matchMedia('(prefers-reduced-motion: reduce)');
 const stars=[[454,42],[293,127],[91,92],[680,250],[448,230]];
 let S=1,W=720,spread=1,k=1,time=0,energy=0,goal=0,frame=0,before=0;
 // Artwork coordinates come from the original 720x340 scene, pinned to the right.
 const X=x=>W-(720-x)*spread,Y=y=>180+(y-180)*k;
 function fit(){
  const w=tile.clientWidth,h=tile.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,devicePixelRatio||1);
  el.width=ground.width=Math.round(w*dpr);el.height=ground.height=Math.round(h*dpr);
  S=el.height/340;W=el.width/S;spread=Math.min(1.25,W*(W<1000?.54:.58)/650);k=Math.min(1,spread*1.08);
  c=ground.getContext('2d');c.setTransform(S,0,0,S,0,0);c.lineCap=c.lineJoin='round';
  const lawn=c.createRadialGradient(X(390),185,20,X(390),185,W*.62);
  lawn.addColorStop(0,'#ffffbd');lawn.addColorStop(.6,'#d6f295');lawn.addColorStop(1,'#a7e47c');
  c.fillStyle=lawn;c.fillRect(0,0,W,340);
  for(let i=0;i<W/20;i++){
   const x=(213*i+37)%W,y=(107*i+71)%340;
   if(i%4)line([x-5,y-6,x-1,y,x+4,y-9],'#7eb94788',4);
   else{for(let j=0;j<5;j++)oval(x+8*Math.cos(j*tau/5),y+8*Math.sin(j*tau/5),6,6,'white',null);oval(x,y,5,5,'#ffc126',null)}
  }
  draw()
 }
 function shadow(x,y,w,lift){oval(X(x),Y(y),w*k*(1-lift*.35),13*k*(1-lift*.35),'#62462940',null)}
 function draw(){
  const e=energy,t=time,mix=(rest,live)=>rest+(live-rest)*e;
  c=ctx;c.setTransform(1,0,0,1,0,0);c.drawImage(ground,0,0);c.setTransform(S,0,0,S,0,0);c.lineCap=c.lineJoin='round';
  at(X(387),Y(190),k,t*.12,()=>{
   const pts=[];
   for(let i=0;i<40;i++){const r=i%2?109:176+(i%4?12:-6)*e*Math.sin(t*5);pts.push(Math.cos(i*tau/40)*r,Math.sin(i*tau/40)*r)}
   line(pts,null,0,'#fffbe2')
  });
  const hop=e*Math.abs(Math.sin(t*5.2)),stomp=e*Math.abs(Math.sin(t*3.6+1)),fly=Math.sin(t*2.3)*e;
  // The tank fires on a fixed beat; its shell lands beside the bear.
  const beat=t%1.7/1.7,kick=e*Math.max(0,1-beat*7),shot=beat/.3;
  shadow(207,265,113,hop);shadow(567,276,108,stomp*.6);shadow(377,322,68,0);
  const jx=X(375)+fly*20,jy=Y(110)+Math.sin(t*3.7)*9*e;
  if(e>.02){
   c.globalAlpha=e*.8;
   for(const i of [-1,1])line([jx-88*k,jy+(18+i*15)*k,jx-(135+18*Math.sin(t*17+i))*k,jy+(29+i*15)*k],'#fff',5*k);
   c.globalAlpha=1
  }
  at(jx,jy,2.9*k,-.2+fly*.09,()=>soldier(11,1,mix(1,3+3*Math.sin(t*26)),false));
  at(X(205),Y(179-hop*26),4.35*k,.22+e*.07*Math.sin(t*5.2),()=>creature(0,0,mix(1,Math.sin(t*10.4))));
  at(X(562),Y(184-stomp*15),4.6*k,.23-e*.06*Math.sin(t*3.6),()=>{c.scale(-1,1);creature(1,1,mix(-1,Math.sin(t*7.2+2)))});
  at(X(368)-kick*13,Y(271),2.2*k,-.08-kick*.05,()=>soldier(7,0,mix(1,Math.cos(t*6)),false));
  if(e>.02){
   c.globalAlpha=e;
   if(kick>.05)at(X(368)+80*k,Y(254),k*(.7+kick*.7),0,()=>line([0,0,20,-19,17,-6,48,0,17,7,21,20],'#f58d18',3,'#ffe747'));
   if(shot<1)oval(X(368)+(88+70*spread*shot)*k,Y(254)-Math.sin(shot*Math.PI)*16,9*k,8*k,'#454152');
   else if(shot<2){
    const f=shot-1,r=(10+30*f)*k;c.globalAlpha=e*(1-f);
    oval(X(368)+(88+70*spread)*k,Y(254),r,r*.9,'#fff3a2','#ff8827',5*(1-f)+1)
   }
   c.globalAlpha=1
  }
  at(X(650)-fly*9,Y(67)+Math.sin(t*4.1)*7*e,1.8*k,.2-fly*.08,()=>soldier(13,1,mix(1,3.5+3.5*Math.cos(t*34)),false));
  stars.forEach(([x,y],i)=>at(X(x),Y(y),k*(1+.32*e*Math.sin(t*5+i*1.9)),e*.5*Math.sin(t*2.4+i),()=>line([-14,0,-4,-4,0,-18,4,-4,14,0,4,4,0,18,-4,4],spriteInk,2,'#ffdb32')));
  for(let i=0;i<3;i++){
   const j=e*7*Math.sin(t*19+i*2);
   line([X(84-i*14)-j,Y(152+i*27),X(113-i*7),Y(155+i*24)],spriteInk,5*k);
   line([X(683+i*6),Y(168+i*23),X(710+i*3)+j,Y(158+i*24)],spriteInk,5*k)
  }
 }
 function step(now){
  const dt=Math.min(.05,(now-before)/1000);before=now;
  energy+=(goal-energy)*(1-Math.exp(-dt*(goal?6:4)));
  if(!goal&&energy<.004)energy=0;
  time+=dt*Math.max(.25,energy);draw();
  frame=energy||goal?requestAnimationFrame(step):0
 }
 function start(){goal=calmly.matches?0:1;if(goal&&!frame){before=performance.now();frame=requestAnimationFrame(step)}}
 tile.addEventListener('wake',start);
 tile.addEventListener('calm',()=>goal=0);
 calmly.addEventListener('change',()=>{if(calmly.matches){goal=energy=0;draw()}});
 new ResizeObserver(fit).observe(tile);fit()
})();
