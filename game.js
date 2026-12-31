const canvas=document.querySelector('.board canvas'),ctx=canvas.getContext('2d',{alpha:false});
const ratio=Math.min(devicePixelRatio,2);
canvas.width=480*ratio;canvas.height=620*ratio;ctx.scale(ratio,ratio);
const ink='#1d2131', tiles=96, cells=96*124, land=document.createElement('canvas');
land.width=canvas.width;land.height=canvas.height;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let g=ctx, map=0, campers, stroke, used, state, frame, time, speed, water, walls, safe, lost, hint, pointer, paths, score, seed, best, ticks, arrived;
const maps=[['Pine Bend',395,535,515],['Twin Banks',90,530,420],['High Tide',375,503,353]];
const X=i=>i%96*5+2.5,Y=i=>Math.floor(i/96)*5+2.5,cell=(x,y)=>Math.floor(y/5)*96+Math.floor(x/5);
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function path(points,fill,edge=ink,width=2){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(edge){g.strokeStyle=edge;g.lineJoin=g.lineCap='round';g.lineWidth=width;g.stroke()}
}
function dot(x,y,r,c,s=null,w=2){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function box(x,y,w,h,c,r=0,s=null){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=2.5;g.stroke()}
}
function textAt(t,x,y,size,c=ink,font='Fredoka'){g.fillStyle=c;g.textAlign='center';g.font='600 '+size+'px "'+font+'"';g.fillText(t,x,y)}
function pine(x,y,r){
 g.save();g.translate(x,y);g.scale(r,r);box(-3,-16,6,17,'#ac694a');
 for(let i=0;i<2;i++){
 let a=-8-14*i;path([[-17+i*3,a],[0,a-31],[17-i*3,a]],i?'#39ae66':'#238b60','#1e5344',2);
 path([[0,a-28],[0,a-2],[14-i*3,a-2]],'#166e5488',null)}
 g.restore()
}
function bus(){
 const [,x,y]=maps[map];g.save();g.translate(x,y);
 const since=time-arrived;
 if(!reduced&&arrived&&since<16){const s=Math.sin(since/16*Math.PI);g.scale(1+.09*s,1+.13*s)}
 dot(0,0,57,'#fff7ac');g.setLineDash([6,5]);dot(0,0,54,'#ffe87e','#b27626');g.setLineDash([]);
 box(-43,-17,85,35,'#ffb311',7,ink);box(-41,6,81,4,ink);
 for(let i=0;i<4;i++)box(-37+i*20,-12,14,13,'#9beaff',2,ink);
 for(let dx of [-25,25])dot(dx,18,8,ink),dot(dx,18,4,'#b2c2d4');
 textAt('BUS',0,-25,17);g.restore()
}
// Bedrock narrows the crossing on the later maps.
const banks=[[],[[0,154,54,60],[421,198,59,51]],[[0,176,87,38],[390,143,90,33]]];
function landscape(){
 g=land.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);
 seed=map+891;box(0,0,480,620,['#b3e769','#c6e681','#f4d583'][map]);
 for(let i=0;i<140;i++){
 let x=rng()*480,y=120+rng()*500;
 if(i%4)path([[x-4,y-4],[x,y],[x+2,y-6]],null,'#639d3b66',2);
 else{dot(x,y,3,'#fff8d8');dot(x,y,1.5,'#ffb61b')}
 }
 const [,bx,by]=maps[map];path([[bx,by],[bx-7,568],[bx+54,629]],null,'#f1c27d',64);
 path([[bx,by],[bx-7,568],[bx+54,629]],null,'#ffdd9f',53);
 for(let i=0;i<13;i++){pine(rng()*25,165+i*40,.6+rng()*.6);pine(480-rng()*25,165+i*40,.6+rng()*.6)}
 for(let i=0;i<11;i++)pine(20+i*43,620+rng()*30,.8+rng()*.55);
 for(let x of [65,400]){
 path([[x-33,207],[x-9,168],[x+16,168],[x+39,207]],'#fc9250');
 path([[x-33,207],[x-9,168],[x+13,207]],'#ffdd70');
 path([[x-18,207],[x-9,185],[x,207]],ink)
 }
 for(const [x,y,w,h] of banks[map]){
 box(x,y,w,h,'#777a8a',6,ink);box(x,y,w,h*.6,'#afb6bc',5,ink);
 for(let i=14;i<w;i+=22)path([[x+i,y+2],[x+i-4,y+h*.49],[x+i+5,y+h-2]],null,ink,1.6)
 }
 for(let i=0;i<7;i++)dot(59+i*58,465+Math.sin(i)*18,5,'#9ba987','#56665b');
 g=ctx
}
function reset(){
 cancelAnimationFrame(frame);state='ready';stroke=[];used=time=safe=lost=ticks=arrived=0;hint=false;pointer=null;campers=[];
 $('result').hidden=true;$('pause').disabled=true;$('pause').textContent='Pause';$('hint').disabled=false;$('hint').textContent='Hint';
 $('map').textContent=maps[map][0];$('share').textContent='Share score';
 landscape();seed=231+map;
 for(let i=0;i<100;i++){
 let x=134+i%10*23+rng()*9,y=264+Math.floor(i/10)*16+rng()*7;
 if(map===1)x+=i%10<5?-48:48;
 if(map===2){y-=35;x+=Math.cos(i/10)*43}
 campers.push({x,y,rate:1.62+rng()*1.1,delay:12+Math.floor(rng()*58),kind:i%5})
 }
 draw()
}
// A five-pixel grid keeps the flood and exit search independent of screen resolution.
function field(starts,route){
 const dist=new Int16Array(cells).fill(-1),queue=new Int16Array(cells);
 let head=0,end=0;
 for(const n of starts)if(!walls[n]){queue[end++]=n;dist[n]=0}
 while(head<end){
 const n=queue[head++];
 for(let d of [96,-96,1,-1]){
 const m=n+d;
 if(m<96*24||m>=cells||walls[m]||dist[m]>=0||Math.abs(m%96-n%96)>1)continue;
 dist[m]=dist[n]+1;queue[end++]=m;if(route)route[m]=n
 }
 }
 return dist
}
function launch(){
 state='running';$('pause').disabled=false;$('hint').disabled=true;hint=false;
 walls=new Uint8Array(cells);paths=new Int16Array(cells).fill(-1);
 for(const [x,y,w,h] of banks[map])for(let n=2304;n<cells;n++)if(X(n)>=x&&X(n)<=x+w&&Y(n)>=y&&Y(n)<=y+h)walls[n]=1;
 for(let [x,y] of stroke)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
 let a=Math.floor(x/5)+i,b=Math.floor(y/5)+j;
 if(a>=0&&a<96&&b>=24&&b<124&&Math.hypot(a*5+2.5-x,b*5+2.5-y)<6)walls[b*96+a]=1
 }
 water=field(Array.from({length:96},(_,i)=>2304+i));speed=[2.12,2.19,2.27][map];
 const [,bx,by]=maps[map],exits=[];
 for(let n=0;n<cells;n++)if(Math.hypot(X(n)-bx,Y(n)-by)<42)exits.push(n);
 const reach=field(exits,paths);
 for(const p of campers){p.at=cell(p.x,p.y);p.trapped=reach[p.at]<0}
 last=performance.now();acc=0;frame=requestAnimationFrame(loop)
}
let last,acc;
function loop(now){
 if(state!=='running')return;
 acc+=Math.min(100,now-last);last=now;
 while(acc>=1000/60&&time<420&&safe+lost<100){tick();acc-=1000/60}
 draw();
 if(time>=420||safe+lost===100)finish();else frame=requestAnimationFrame(loop)
}
function tick(){
 time++;
 for(const p of campers){
 if(p.out||p.trapped)continue;
 if(water[p.at]!==-1&&water[p.at]*5<=speed*time){lost++;p.out='lost';p.end=time;continue}
 if(time<p.delay)continue;
 let dest=paths[p.at];
 if(dest<0){safe++;p.out='safe';p.end=arrived=time;continue}
 let dx=X(dest)-p.x,dy=Y(dest)-p.y,len=Math.hypot(dx,dy);
 if(len<=p.rate+0.65){p.x=X(dest);p.y=Y(dest);p.at=dest}
 else{p.x+=dx*p.rate/len;p.y+=dy*p.rate/len}
 }
 if(campers.every(p=>p.out||p.trapped))time=420
}
function drawFlood(){
 if(time){
 const front=time*speed/5;
 for(let j=24;j<124;j++){
 let start=-1;
 for(let i=0;i<=96;i++){
 let w=water[j*96+i],wet=i<96&&w>=0&&w<=front;
 if(wet&&start<0)start=i;
 if(!wet&&start>=0){g.fillStyle='#24b8ef';g.fillRect(start*5,j*5,(i-start)*5,5.3);start=-1}
 if(wet&&front-w<1.25)dot(i*5,j*5+6,5,'#fff')
 }
 }
 for(let i=0;i<96;i+=2){
  let n=24*96+i;
  while(n<cells&&water[n]>=0&&water[n]<=front)n+=96;
  if(n<cells)dot(X(n),Y(n)-4+Math.sin(i+time/9)*1.5,6,'#fffdf1')
 }
 for(let i=0;i<105;i++){
 const x=i*83%468,y=(i*139+time*1.4)%480+125,w=water[cell(x,y)];
 if(w>=0&&w<front-2)box(x,y,13,3,'#91e7ff',2)
 }
 }
 box(0,0,480,124,'#24b8ef');
 if(!time)for(let i=0;i<25;i++){dot(i*20,124,15,'#fff');dot(i*20,119,15,'#24b8ef')}
 for(let i=0;i<12;i++)box(i*41,90+i%3*12,29,4,'#95ecff',2);
 for(let x of [111,240,369])path([[x-10,107],[x,117],[x+10,107]],null,'white',5)
}
function draw(){
 g.drawImage(land,0,0,480,620);drawFlood();bus();
 if(hint){
 g.setLineDash([10,8]);path([[[4,222],[210,189],[475,216]],[[48,184],[320,192],[429,215]],[[77,195],[236,211],[398,158]]][map],null,'#2e2748',5);g.setLineDash([])
 }
 if(stroke.length>1){path(stroke,null,ink,12);path(stroke,null,'#ff7461',6)}
 for(let p of campers){
 let {x,y,kind}=p;
 if(p.out){if(p.out==='lost'&&time-p.end<18)dot(x,y,4+(time-p.end)/2,'#fff6','white');
  else if(p.out==='safe'&&!reduced&&time-p.end<26){
   const f=(time-p.end)/26,[,bx,by]=maps[map];
   g.globalAlpha=1-f*f;
   const hx=bx+(kind-2)*17,hy=by-34-f*38,r=7-f*2;
   path([[hx,hy-r],[hx+r*.3,hy-r*.3],[hx+r,hy],[hx+r*.3,hy+r*.3],[hx,hy+r],[hx-r*.3,hy+r*.3],[hx-r,hy],[hx-r*.3,hy-r*.3]],'#ffe04a',ink,1.6);
   g.globalAlpha=1
  }
  continue}
 if(!reduced&&time>p.delay&&!p.trapped)y+=Math.sin(time*.6+kind)*1.5;
 box(x-5,y,10,9,['#fc4935','#6863fa','#feca32','#ef76b8','#20c5a1'][kind],3,ink);
 dot(x,y-3,6,kind%2?'#ffd299':'#d78e54',ink,1.7);
 dot(x-2,y-3,.95,ink);dot(x+2,y-3,.95,ink);
 path([[x-6,y-6],[x+6,y-6]],null,ink,3);
 }
 box(13,12,454,78,'#fffef3',16,ink);
 textAt(state==='paused'?'Paused':time?'Rescued '+safe+' / 100':hint?'Try blocking the flood here':state==='drawing'?'Release to start the flood':'Draw one line to stop the flood',240,43,23);
 let fraction=1-used/maps[map][3];textAt('INK',54,73,16);
 box(83,60,294,13,'#e6dfce',8,ink);if(fraction>0)box(85,62,290*fraction,9,'#ff6651',6);
 textAt(Math.ceil(fraction*100)+'%',419,73,16)
}
function finish(){
 state='end';$('pause').disabled=true;score=safe;
 const key='maya-best-'+map;best=safe;
 try{best=Math.max(safe,Number(localStorage.getItem(key)||0));localStorage.setItem(key,best)}catch{}
 $('status').textContent=maps[map][0]+' • Best '+best+'/100';
 $('score').textContent=safe===100?'All 100 rescued!':safe+' / 100 rescued';
 $('details').textContent=lost+' swept away · '+(100-safe-lost)+' trapped';
 $('tip').textContent=safe===100?'Can you do it with less ink?':safe+lost<100?'Leave a path from the campers to the bus.':'Block the water above the campers. Try the hint!';
 $('result').hidden=false
}
function point(e){
 const b=canvas.getBoundingClientRect();
 return [Math.max(0,Math.min(479,(e.clientX-b.left)*480/b.width)),Math.max(141,Math.min(619,(e.clientY-b.top)*620/b.height))]
}
function extendToEdge(start){
 const i=start?0:stroke.length-1,[x,y]=stroke[i];
 if(x>18&&x<462)return;
 const target=x<18?0:479;
 if(used+Math.abs(target-x)>maps[map][3])return;
 used+=Math.abs(target-x);
 for(let j=x;Math.abs(j-target)>1;j+=Math.sign(target-x))start?stroke.unshift([j,y]):stroke.push([j,y])
}
function add(e){
 let [x,y]=point(e),[a,b]=stroke.at(-1),d=Math.hypot(x-a,y-b),length=Math.min(d,maps[map][3]-used);
 if(length<=0)return;
 let n=Math.ceil(length/2);for(let i=1;i<=n;i++)stroke.push([a+(x-a)*length/d*i/n,b+(y-b)*length/d*i/n]);used+=length
}
canvas.onpointerdown=e=>{
 if(state!=='ready'||e.button!==0)return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);state='drawing';stroke=[point(e)];draw()
};
canvas.onpointermove=e=>{if(pointer===e.pointerId){add(e);if(!ticks)ticks=requestAnimationFrame(()=>{ticks=0;draw()})}};
canvas.onpointerup=e=>{if(pointer===e.pointerId){add(e);pointer=null;if(used>15){extendToEdge(true);extendToEdge(false)}launch()}};
canvas.onpointercancel=e=>{if(pointer===e.pointerId)reset()};
$('pause').onclick=()=>{
 if(state==='running'){state='paused';cancelAnimationFrame(frame);$('pause').textContent='Resume';draw()}
 else if(state==='paused'){state='running';last=performance.now();$('pause').textContent='Pause';frame=requestAnimationFrame(loop)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='running')$('pause').click()});
$('hint').onclick=()=>{hint=!hint;$('hint').textContent=hint?'Hide':'Hint';draw()};
$('again').onclick=$('reset').onclick=reset;
$('next').onclick=()=>{map=(map+1)%3;reset()};$('prev').onclick=()=>{map=(map+2)%3;reset()};
$('share').onclick=async()=>{
 const local=['localhost','127.0.0.1',''].includes(location.hostname);
 const url=local?'':location.href.split('#')[0]+'#one-line-rescue/'+map+'/'+score;
 const text='I saved '+score+'/100 on '+maps[map][0]+'! Can you beat me?';
 try{if(navigator.share)await navigator.share(url?{text,url}:{text});else{await navigator.clipboard.writeText(text+' '+url);$('share').textContent=url?'Link copied!':'Score copied!'}}
 catch(e){if(e.name!=='AbortError')prompt('Copy challenge',text+' '+url)}
};
function route(){
 const match=location.hash.match(/^#one-line-rescue(?:\/([012])\/(\d{1,3}))?$/);
 $('home').hidden=!!match;$('game').hidden=!match;
 cancelAnimationFrame(frame);window.scrollTo(0,0);
 if(match){map=Number(match[1]||0);reset();if(match[2])$('map').textContent='Beat '+Math.min(100,+match[2])+'/100'}
 else state='home'
}
window.onhashchange=route;route();document.fonts.load('600 23px Fredoka').then(()=>{if(state==='ready')draw()})
