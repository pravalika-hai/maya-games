// Two-player Battle Ground over the internet, joined with a five-letter code.
// The host (Red, left) runs the only simulation. The guest (Blue, right) sends
// what they draw and receives about 15 small state updates a second.
// The code is matched by the public PeerJS server; after that the two browsers
// talk to each other through an encrypted WebRTC data channel.
(()=>{
const BROKER='wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4',PREFIX='maya-bg-';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
// There is no TURN relay here, so a few strict mobile or office networks cannot
// connect directly. Adding a {urls,username,credential} entry above fixes those.
const LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>LETTERS[v%LETTERS.length]).join('');
const local=!/^https?:$/.test(location.protocol)||/^(localhost|127\.|\[::1\])/.test(location.hostname);
let who=random(12);
try{who=sessionStorage.getItem('maya-player')||who;sessionStorage.setItem('maya-player',who)}catch{}
let role='',code='',token='',friend='',ws=null,pc=null,dc=null,tag='',early=[],heart=0,retry=0,wait=0;
let lost=false,away=false,heard=0,sentAt=0,pingAt=0,snapAt=0,gap=66,helpText='';

/* ---------- matching two browsers by code ---------- */
function openBroker(ready){
 if(ws&&ws.readyState===1){ready();return}
 closeBroker();
 const mine=ws=new WebSocket(BROKER+'&id='+(role==='host'?PREFIX+code:PREFIX+'g-'+who)+'&token='+token);
 mine.onmessage=e=>{
  if(ws!==mine)return;
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.type==='OPEN'){clearInterval(heart);heart=setInterval(()=>{if(mine.readyState===1)mine.send('{"type":"HEARTBEAT"}')},5000);ready()}
  else if(m.type==='ID-TAKEN'&&role==='host'&&!friend){code=random(5);closeBroker();host()}
  else brokered(m)
 };
 mine.onclose=()=>{
  if(ws!==mine)return;
  clearInterval(heart);ws=null;
  if(role==='host'){if(!net.on)status('Reconnecting…');again(()=>host(),2500)}
  else if(role==='guest'&&!net.on){status('Could not reach the internet. Trying again…');again(join,3000)}
 }
}
function closeBroker(){clearInterval(heart);const old=ws;ws=null;if(old)old.close()}
function again(fn,ms){clearTimeout(retry);retry=setTimeout(fn,ms)}
function post(type,dst,payload){if(ws&&ws.readyState===1)ws.send(JSON.stringify({type,dst,payload}))}
function closePeer(){
 clearTimeout(wait);early=[];
 const a=dc,b=pc;dc=pc=null;
 if(a){a.onopen=a.onmessage=a.onclose=null;a.close()}
 if(b){b.onicecandidate=b.ondatachannel=b.onconnectionstatechange=null;b.close()}
}
function newPeer(other){
 closePeer();
 const mine=pc=new RTCPeerConnection({iceServers:ICE}),t=tag;
 mine.onicecandidate=e=>{if(e.candidate&&pc===mine)post('CANDIDATE',other,{candidate:e.candidate,type:'data',connectionId:t})};
 mine.onconnectionstatechange=()=>{if(pc===mine&&mine.connectionState==='failed')dropped()};
 return mine
}
function channel(d){
 dc=d;
 d.onopen=()=>{clearTimeout(wait);heard=performance.now();if(role==='guest')net.send({hi:who,field:room()})};
 d.onmessage=e=>{if(dc!==d)return;heard=performance.now();let m;try{m=JSON.parse(e.data)}catch{return}role==='host'?fromGuest(m):fromHost(m)};
 d.onclose=()=>{if(dc===d)dropped()}
}
async function settle(description){
 await pc.setRemoteDescription(description);
 const list=early;early=null;
 for(const c of list)await pc.addIceCandidate(c).catch(()=>{})
}
async function brokered(m){
 const p=m.payload||{},id=p.connectionId,from=p.metadata?.who;
 try{
  if(m.type==='OFFER'&&role==='host'){
   if(typeof from!=='string'||!p.sdp)return;
   if(net.on&&!lost&&from!==friend)return; // already two players
   tag=id;const mine=newPeer(m.src);
   mine.ondatachannel=e=>channel(e.channel);
   await settle(p.sdp);await mine.setLocalDescription(await mine.createAnswer());
   if(pc===mine)post('ANSWER',m.src,{sdp:mine.localDescription,type:'data',connectionId:tag})
  }else if(m.type==='ANSWER'&&role==='guest'&&id===tag&&pc){
   status('Found your friend. Connecting…');await settle(p.sdp)
  }else if(m.type==='CANDIDATE'&&id===tag&&pc&&p.candidate){
   if(early)early.push(p.candidate);else await pc.addIceCandidate(p.candidate).catch(()=>{})
  }else if(m.type==='EXPIRE'&&role==='guest'&&!dc?.readyState.includes('open')){
   status('No open game with code '+code+' yet. Trying again…');again(join,2500)
  }
 }catch(err){console.warn('Connection attempt failed',err);if(role==='guest')again(join,2500)}
}
function host(){
 openBroker(()=>{if(!net.on)status('Waiting for your friend…')})
}
function join(){
 clearTimeout(retry);
 openBroker(async()=>{
  tag='dc_'+random(10);const mine=newPeer(PREFIX+code);
  channel(mine.createDataChannel('maya'));
  await mine.setLocalDescription(await mine.createOffer());
  if(pc!==mine)return;
  post('OFFER',PREFIX+code,{sdp:mine.localDescription,type:'data',connectionId:tag,metadata:{who},label:tag,reliable:true,serialization:'json'});
  wait=setTimeout(()=>{if(pc===mine&&dc?.readyState!=='open'){status('Still trying. Check that your friend is not already in a game, or try switching between Wi-Fi and mobile data.');join()}},16000)
 })
}
function dropped(){
 closePeer();
 if(!net.on){if(role==='guest')again(join,2000);return}
 if(!lost){lost=true;hold()}
 if(role==='guest')again(join,1200);else host()
}

/* ---------- entering and leaving a shared game ---------- */
const room=()=>{
 // How much field this screen can show at its usual scale.
 const w=innerWidth,h=innerHeight,s=h<=500&&w>h?Math.min(w/830,h/480):w<680?Math.min(w/562,h/790):Math.min(1.44,w/1040,h/655);
 const top=$('tally').getBoundingClientRect().bottom+6,low=($('help').getBoundingClientRect().height?$('help'):$('squads')).getBoundingClientRect().top-7;
 return [Math.round(w/s),Math.round((low-top)/s)]
};
const hold=()=>{net.hold=lost||away||document.hidden};
function enter(field,fresh){
 net.on=true;net.guest=role==='guest';net.side=side=net.guest?1:0;net.field=field;lost=away=false;hold();
 net.log=net.guest?null:[];net.map=true;
 const names=document.querySelectorAll('#tally .name');
 names[net.side].textContent='You';names[1-net.side].textContent='Friend';
 resize();if(fresh)setup();pick(brush);
 helpText='';label();if($('room').open)$('room').close();show('playing');status('');beep(620,.16)
}
function leave(text){
 const was=net.on;
 if(dc&&dc.readyState==='open')net.send({bye:1});
 clearTimeout(retry);closePeer();closeBroker();role=friend=code='';lost=away=false;
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 if(was){
  Object.assign(net,{on:false,guest:false,side:-1,field:null,hold:false,log:null});side=0;
  const names=document.querySelectorAll('#tally .name');names[0].textContent='Red team';names[1].textContent='Blue team';
  resize();setup();pick(brush)
 }
 label();show('lobby');status(text||'')
}
net.send=m=>{if(dc&&dc.readyState==='open')dc.send(JSON.stringify(m))};
net.ask=cmd=>{if(!net.guest)return false;net.send({cmd});return true};

/* ---------- host side ---------- */
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function fromGuest(m){
 if(typeof m.hi==='string'&&Array.isArray(m.field)&&m.field.length===2&&m.field.every(finite)){
  const back=net.on&&m.hi===friend;friend=m.hi;
  if(!back){
   const mine=room(),fit=(i,low,high)=>clamp(Math.min(mine[i],m.field[i]),low,high);
   net.field=null;enter([fit(0,420,1200),fit(1,300,900)],true)
  }else{lost=away=false;hold();net.map=true;resize()}
  net.send({go:net.field,fresh:!back});
  if(document.hidden)net.send({away:true}); // for example, still in the chat app sharing the code
  return
 }
 if(!net.on)return;
 if(m.bye){dropped();return}
 if('away' in m){away=!!m.away;hold();return}
 if(Array.isArray(m.p)&&m.p.every(finite)){
  const [k,x,y]=m.p;
  if(roster[k])put({x,y},k,1)
 }
 if(m.cmd==='pause')$('start').click();
 if(m.cmd==='speed')$('speed').click();
 if(m.cmd==='clear')setup()
}
const n1=v=>Math.round(v*10)/10,n2=v=>Math.round((v||0)*100)/100,up=v=>n2(Math.max(0,v||0));
function snapshot(){
 const m={s:[n2(clock),+playing,+paused,speed,winner,scores[0],scores[1]],
  u:units.map(u=>{
   const row=[u.id,u.k,u.t,n1(u.x),n1(u.y),n1(u.life),u.face,n2(u.aim),up(u.swing),up(u.cd),up(u.stun),up(u.shield),up(u.rest),up(u.flash),+u.moving,u.fly||0,up((u.frozen||0)-clock)];
   if(u.swing>0&&u.dashX!=null)row.push(n1(u.dashX),n1(u.dashY));
   return row
  }),
  a:ammo.map(p=>[p.kind,n1(p.x),n1(p.y),n1(p.tx),n1(p.ty),p.t,p.flight,n2(p.age),p.r]),
  e:net.log.splice(0).slice(-160)};
 if(net.map){net.map=false;m.m=[rocks.map(r=>[n1(r.x),n1(r.y)]),terrain.map(z=>[n1(z.x),n1(z.y),z.k])]}
 net.send(m)
}

/* ---------- guest side ---------- */
function fromHost(m){
 if(m.go){if(!net.on||m.fresh)enter(m.go,true);else{lost=away=false;hold();label()}if(document.hidden)net.send({away:true});return}
 if(!net.on)return;
 if(m.bye){leave('Your friend ended the game.');$('room').open||$('room').showModal();return}
 if('away' in m){away=!!m.away;hold();return}
 if(!m.s)return;
 const now=performance.now();gap=clamp(now-snapAt,40,260);snapAt=now;
 const [time,run,stop,pace,win,red,blue]=m.s;
 if(Math.abs(time-clock)>.2)clock=time;
 if(!!stop!==paused||!!run!==playing){paused=!!stop;setRunning(!!run)}
 if(pace!==speed){speed=pace;$('speed').textContent=speed+'×'}
 if(red!==scores[0]||blue!==scores[1]){scores=[red,blue];updateScore()}
 if(win!==winner){winner=win;showWinner();if(win>=0)beep(650,.18)}
 const known=new Map(units.map(u=>[u.id,u])),next=[];
 for(const [id,k,t,x,y,life,face,aim,swing,cd,stun,shield,rest,flash,moving,fly,frozen,dashX,dashY] of m.u){
  if(!roster[k])continue;
  let u=known.get(id);
  if(!u||u.k!==k||u.t!==t){u={id,k,t,x,y,life,max:roster[k][2],vx:0,vy:0,born:stage};puff(x,y+17,'#dcdce6',5,24,5)}
  else{
   known.delete(id);
   if(life<u.life){beep(140,.04);if(!reduceFX)for(let i=0;i<4;i++){const a=i*1.6+id,v=150+i%2*85;emit(x,y-7,v*Math.cos(a),v*Math.sin(a)-40,i%2?'#ffc31f':'#ff6a2a',2.6,.24,330)}}
  }
  const leap=dashX!==undefined||k===21&&swing>0;
  u.ax=leap?x:u.x;u.ay=leap?y:u.y;u.bx=x;u.by=y;if(leap){u.x=x;u.y=y}
  Object.assign(u,{life,face,aim,swing,cd,stun,shield,rest,flash,moving:!!moving,fly,frozen:clock+frozen});
  if(dashX!==undefined){u.dashX=dashX;u.dashY=dashY}
  next.push(u)
 }
 for(const u of known.values())puff(u.x+(u.rest>0?u.fly*46:0),u.y+4,'#d9d8e2',7,25,7);
 units=next;
 ammo=m.a.map(([kind,x,y,tx,ty,t,flight,age,r])=>({kind,x,y,tx,ty,t,flight,age,r}));
 for(const [type,...v] of m.e){
  if(type==='e')effect(...v);
  else{
   fx(...v);const [kind,x,y,r]=v;
   if(kind==='blast'){debris(x,y,r);if(!reduceFX)rumble=Math.max(rumble,Math.min(4,r/15));if(clock-blastAt>.11||clock<blastAt){boomSound();blastAt=clock}}
   if(kind==='quake'&&!reduceFX)rumble=Math.max(3,rumble)
  }
 }
 if(m.m){rocks=m.m[0].map(([x,y])=>({x,y}));terrain=m.m[1].filter(z=>z[2]>=23&&z[2]<=26).map(([x,y,k])=>({x,y,k}));makeBg()}
 restless=true
}
// Between updates the guest only glides positions and ages effects.
net.mirror=dt=>{
 const f=Math.min(1,(performance.now()-snapAt)/gap);
 for(const u of units)if(u.bx!==undefined){u.x=u.ax+(u.bx-u.ax)*f;u.y=u.ay+(u.by-u.ay)*f}
 if(paused||net.hold)return;
 const k=dt*speed;clock+=k;rumble*=.8;drift(k);
 for(const u of units){u.swing-=k;u.cd-=k;u.stun-=k;u.shield-=k;u.flash-=k;if(u.rest>0)u.rest=Math.max(.001,u.rest-k)}
 for(const p of ammo){p.age+=k;if(p.age>=0)trail(p)}
 ammo=ammo.filter(p=>p.age<p.flight);
 for(const o of bursts)o.life-=k;bursts=bursts.filter(o=>o.life>0);
 for(const o of effects){o.y-=k*32;o.life-=k}effects=effects.filter(o=>o.life>0)
};
net.tick=now=>{
 if(!net.guest&&!lost&&now-sentAt>(playing&&!net.hold?64:240)&&dc&&dc.bufferedAmount<60000){sentAt=now;snapshot()}
 if(now-pingAt>2000){pingAt=now;net.send({hb:1});if(!lost&&!away&&now-heard>9000)dropped()}
 const mine=scores[net.side],theirs=scores[1-net.side];
 const text=lost?'Connection lost. Waiting for your friend to come back…':away?'Your friend switched away. Waiting for them…':paused?'Paused. Draw freely, then resume.':
  winner===2?'It’s a draw! Both add troops to go again.':winner>=0?(winner===net.side?'You win! Waiting for your friend to draw again.':'Your friend wins this one. Draw to strike back!'):
  !mine?(net.side?'You are Blue. Draw on the right.':'You are Red. Draw on the left.'):!theirs?'Waiting for your friend to draw.':'Fight! Keep drawing on your side.';
 if(text!==helpText)$('help').textContent=helpText=text
};

/* ---------- dialog ---------- */
function status(text){$('roomstatus').textContent=text}
function show(part){for(const id of ['lobby','waiting','playing'])$(id).hidden=id!==part}
function label(){
 $('friendlabel').textContent=net.on?'Online':role==='host'?'Code '+code:role==='guest'?'Joining…':'Play with a friend';
 $('friend').classList.toggle('live',net.on);$('friend').setAttribute('aria-label',net.on?'Online game options':role==='host'?'Waiting for a friend, code '+code:'Play with a friend')
}
const link=()=>location.href.split('#')[0]+'#join='+code;
function startJoin(text){
 const clean=text.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(clean.length!==5){status('The code has 5 letters or numbers.');return}
 history.replaceState(null,'',location.pathname+location.search+'#join='+clean); // a reload rejoins
 role='guest';code=clean;token=random(12);show('waiting');$('bigcode').textContent=code;$('waittext').textContent='Joining your friend’s game';$('sharecode').hidden=$('localnote').hidden=true;
 status('Looking for the game…');label();join()
}
$('friend').onclick=()=>{$('room').showModal();if(!role)$('codeinput').value=''};
$('roomclose').onclick=()=>$('room').close();
$('room').onclick=e=>{if(e.target===$('room'))$('room').close()};
$('create').onclick=()=>{
 role='host';code=random(5);token=random(12);show('waiting');$('bigcode').textContent=code;$('waittext').textContent='Send this code to your friend';
 $('sharecode').hidden=false;$('sharecode').textContent=local?'Copy code':'Share code';$('localnote').hidden=!local;
 status('Getting your code ready…');label();host()
};
$('joinform').onsubmit=e=>{e.preventDefault();startJoin($('codeinput').value)};
$('cancel').onclick=()=>leave();$('leave').onclick=()=>{leave();$('room').close()};
$('sharecode').onclick=async()=>{
 const text='Play Battle Ground with me! Code: '+code;
 try{
  if(!local&&navigator.share)await navigator.share({text,url:link()});
  else{await navigator.clipboard.writeText(local?code:text+' '+link());$('sharecode').textContent='Copied!'}
 }catch(e){if(e.name!=='AbortError')status('Copy failed. Tell your friend the code: '+code)}
};
document.addEventListener('visibilitychange',()=>{
 if(net.on){hold();net.send({away:document.hidden});if(!document.hidden)heard=performance.now()}
 if(!document.hidden&&role==='host'&&!ws)host()
});
addEventListener('pagehide',()=>net.send({bye:1}));
const invite=location.hash.match(/^#join=([A-Za-z0-9]{5})$/);
if(invite){$('room').showModal();startJoin(invite[1])}
})();
