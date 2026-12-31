// Local rigs use x forward, y up, z towards the camera. Mirror positions
// and rotations instead of negative instance scales (backface culling).
function createTroops(T,batch,matte,bright,parent){
 const root=new T.Object3D(), cube=batch(new T.BoxGeometry(),matte,2100),
 ball=batch(new T.IcosahedronGeometry(1,1),matte,2200),
 tube=batch(new T.CylinderGeometry(1,1,1,10),matte,950),
 glow=batch(new T.IcosahedronGeometry(1,0),bright,900);
 const ink='#191b33',steel='#484964',snow='#fff6dc',gold='#ffb515',glass='#60e6fe';
 let dir,flash=false;
 function part(mesh,x,y,z,w,h,d,col,rz=0,rx=0,ry=0){
  mesh(dir*x,H-y,z,w,h,d,rx,dir*ry,dir*rz,flash||col)
 }
 const box=(...a)=>part(cube,...a),bulb=(...a)=>part(ball,...a),lit=(...a)=>part(glow,...a);
 function pipe(x,y,z,r,h,color,angle=0){part(tube,x,y,z,r,h,r,color,angle)}
 function eyes(x,y,z,hurt){
  for(let i=-1;i<=1;i+=2){
   bulb(x+i*5,y,z,2.2,hurt?1:3.3,1.6,ink,i*.25);
   if(!hurt&&units.length<65)lit(x+i*5+.6,y+1,z+1.4,.78,.8,.7,'#fff')
  }
 }
 function fighter(u){
  const k=u.k,t=u.t,air=airborne(k);
  dir=u.turn<0?-1:1;flash=!reduceFX&&u.shield>.2&&!u.rest&&(u.t?'#b4d3ff':'#ffc2b0');
  const pop=popIn(u);
  const a=t?'#266bff':'#ff2929',b=t?'#122b9d':'#ad112a',hi=t?'#88dfff':'#ff9976';
  const phase=seen*15+u.id, walk=Math.sin(phase)*u.gait;
  const kick=Math.max(0,u.swing)/.32,hit=Math.min(1,Math.max(0,u.stun)/.18);
  const recoil=Math.max(0,u.flash||0)*9,wind=!u.moving&&u.cd>0&&u.cd<.2?1-u.cd*5:0;
  let x=u.px,y=u.py,spin=0,scale=(k===7?1.12:1)*pop.size;
  const punch=Math.sin(kick*Math.PI),aim=-u.look;
  if(u.rest>0){
   const f=1-u.rest/koDuration;
   if(!reduceFX){x+=u.fly*48*f;y-=58*Math.sin(f*Math.PI);spin=-u.fly*f*7}
   scale*=1-f*f
  }else if(!reduceFX){
   y-=pop.drop+cheer(u);
   if(air)y-=11+4*Math.sin(phase*.35);
   else if(k!==7&&k!==8)y-=Math.abs(walk)*3;
   if(k===0&&u.dashX!=null&&kick){x+=(u.dashX-x)*kick**10;y+=(u.dashY-y)*kick**10}
   if((k===15||k===16)&&kick&&u.dashX!=null){
    x+=(u.dashX-x)*kick**4;y+=(u.dashY-y)*kick**4;
    if(k===15)y-=punch*23
   }
   if(k===1||k===20)y-=wind*25-punch*5;
   if(k===19)y-=punch*17;
   if(k===21){scale*=1-.48*punch;y-=9+3*Math.sin(phase*.3)}
   if(k===22)y-=6+3*Math.sin(phase*.2);
   y-=Math.sin(hit*Math.PI)*9;
   spin=dir*(hit*.48+(air?aim*.25:k===7?0:walk*.055)+(k<=1?-.55:.17)*punch)
  }
  root.position.set(x,H-y,-275+(air?120:0)+80*y/H);
  const bank=k===11&&kick&&!reduceFX?6.283*(1-kick):0;
  root.rotation.set((air?.61:.33)+bank,-dir*(air?.23:.41)+(k===18&&kick&&!reduceFX?kick*6.283:0),spin,'ZXY');
  scale=Math.max(.001,scale);root.scale.set(scale*Math.max(.25,Math.abs(u.turn)),scale,scale);root.updateMatrix();parent(root.matrix);
  if(hit&&!reduceFX)for(let i=0;i<3;i++){
   const v=phase*.6+i*2.094;
   lit(Math.cos(v)*19,31,Math.sin(v)*14,3,5,3,'#ffbc17',v)
  }
  if(u.frozen>clock)for(let i=-1;i<=1;i++)
   bulb(i*17,-6,12,6,19+i*4,7,'#68eaff',-i*.3);
  if(k===19){
   const flap=Math.sin(phase*.86)*.61+punch;
   for(let i of [-1,1]){
    for(let j=0;j<4;j++){
     const v=flap+j*.18;
     bulb(-10+j*5,6+Math.sin(v)*14,13*i,5,4,23-j*2,j%2?a:'#ff8a14',0,-v*i,.32*i);
     lit(-23-j*3,6*Math.sin(j+phase*.47),i*(j+1)*2,13,3,3,j%2?'#ff5723':'#ffc028',walk*.25)
    }
   }
   bulb(0,1,0,18,11,11,a);bulb(12,9,0,12,12,12,a);
   bulb(7,20,0,4,10,5,gold,.55);eyes(13,11,10,hit);
   bulb(23,6,3,10+punch*5,4,5,gold);
   lit(0,1,11,6,7,2,'#ffdf43')
  }else if(k===20){
   box(0,0,0,32,32,24,'#554469');
   for(const i of [-1,1]){
    box(i*10,-16+i*walk*4,0,14,11,19,steel);
    box(i*19,9,0,15,16,26,a,i*.26);
    box(i*(24+5*punch),-3+wind*24-punch*12,9,16,22,19,'#897498',i*punch*.5);
    box(i*24,-6+wind*24-punch*12,19,15,5,2,gold);
    bulb(i*8,22,0,4,10,4,gold,-i*.48)
   }
   box(0,14,1,22,18,20,a);box(0,14,12,21,8,3,ink);
   for(let i of [-1,1])lit(i*5,14,14,4,2,2,'#ffec67',i*.25);
   box(0,-1,13,11,11,3,a,.78);lit(0,-1,16,5,5,2,'#ffa925')
  }else if(k===21){
   for(let j=0;j<5;j++){
    const v=phase*.35+j*tau/5;
    bulb(9*Math.sin(v),-10,9*Math.cos(v),6,14+walk*4,5,'#562681',Math.sin(v)*.3)
   }
   bulb(0,7,0,16,20,16,a);bulb(4,8,7,14,14,13,ink);
   for(let i of [-1,1]){
    lit(5+i*5,9,19,3,2,2,'#d792ff',i*.35);
    const v=seen*5+i*Math.PI+kick*4;
    bulb(22*Math.cos(v),-3+7*Math.sin(v),22*Math.sin(v),3,16,4,'#bc81ff',v)
   }
  }else if(k===22){
   bulb(0,-6,0,16,16,14,a);bulb(0,10,0,15,15,15,ink);
   for(let i=-1;i<=1;i++)bulb(i*10,22,0,5,12-i*i*3,6,glass,-i*.4);
   for(let i of [-1,1])lit(i*5,10,14,3,3,2,'#87ffff');
   pipe(20,3,4,2,43,steel);bulb(20,25,4,8,11,8,glass,punch);
   for(let i=0;i<4;i++){
    const v=seen*4+i*Math.PI/2;
    lit(24*Math.cos(v),-6+5*Math.sin(v),24*Math.sin(v),4,7,4,'#28d8ff',v)
   }
  }else if(k===15||k===16){
   const cat=k===15,skin=cat?'#ff9316':'#949bb7',low=cat?'#ac461e':'#565571';
   for(const i of [-1,1]){
    for(const j of [-1,1]){
     let stride=walk*i*j;
     bulb(i*12+stride*5+(i===1?punch*7:0),-11+stride*4,8*j,cat?5:7,8,5,low,stride*.4)
    }
    bulb(13+i*8,16,2,5,cat?6:8,4,skin,-i*.5)
   }
   bulb(-4,0,0,21,cat?12:16,14,skin);
   box(-6,7,0,15,13,28,a);box(-6,7,14,6,6,2,hi);
   bulb(14,5-punch*4,3,14,14,14,skin);
   bulb(19,1-punch*4,13,10,7,7,cat?snow:low);
   eyes(14,8-punch*4,16,hit);
   if(cat){
    bulb(21,3,19,3,2,2,ink);
    for(let i=0;i<3;i++)box(8+5*i,15,11,2,7,3,ink,.22);
    box(-24,5,0,5,22,5,skin,.66+walk*.22);
    for(let i=0;i<3&&kick;i++)lit(26+11*punch,2-i*5,17,11,1.4,1.4,snow,punch-.55)
   }else{
    bulb(28,10-7*punch,8,4,12,5,snow,-.47-punch*.55);
    bulb(22,12-punch*5,6,4,7,4,snow,-.3)
   }
  }else if(k===17){
   const bob=Math.sin(phase*.45)*3;
   for(let i=0;i<6;i++)bulb(-14+i*3,-13+i*3,Math.sin(i+phase*.24)*6,13-i,6,9,i%2?a:b);
   bulb(0,8+bob,0,17,18,7,a);bulb(0,8+bob,5,11,14,5,'#bcdf55');
   bulb(5+10*punch,14+bob,8,13,10,12,'#68b336');
   eyes(6+10*punch,16+bob,19,hit);
   for(let i of [-1,1])bulb(8+10*punch+i*4,7+bob,17,1.4,4,2,snow);
   box(13+10*punch,8+bob,15,9+8*punch,2,2,'#fa3265',-.6)
  }else if(k===18){
   for(let i of [-1,1])for(let j of [-1,1])
    bulb(i*(14-6*punch)+walk*j*4,-10,10*j,7,6,6,'#247458');
   bulb(-2,0,0,23,18,20,b);
   bulb(-2,5,0,22,16,19,a);
   pipe(-2,1,0,23,4,gold);
   for(let j=0;j<5;j++)bulb(-2+13*Math.sin(j*1.257),14,12*Math.cos(j*1.257),6,4,6,hi);
   bulb(19-10*punch,1,5,11,11,10,'#79ce64');eyes(20-10*punch,5,14,hit);
   if(kick)for(let j=0;j<6;j++)lit(32*Math.sin(j*1.047),0,32*Math.cos(j*1.047),4,2,4,'#fffed4')
  }else if(k===7||k===8){
   for(let i of [-1,1]){
    box(0,-10,10*i,45,13,10,ink);
    for(let j=-1;j<=1;j++){
     bulb(j*14,-10,i*15,6,6,2,steel);
     if(i===1)box(j*14,-10,17,7,2,1,hi,phase*(u.moving?1:0))
    }
   }
   box(0,-2,0,45,10,30,b);box(0,2,0,42,6,31,a);
   const angle=k===8?1.06:aim,base=k===8?3:8;
   const gun=(n,r,len,col)=>pipe(base+Math.cos(angle)*n,9+Math.sin(angle)*n,5,r,len,col,angle-Math.PI/2);
   bulb(k===8?-9:-3,10,0,16,12,15,a);
   pipe(-7,20,0,8,4,b);box(-7,22,0,9,2,5,hi);
   gun(13-recoil*3,k===8?6:4,26,steel);gun(25-recoil*3,k===8?8:5.6,7,ink);
   gun(21-recoil*3,5,2,gold);
   if(recoil>0)gun(34,6*recoil,15,'#ffb100');
   if(k===8)eyes(-9,11,14,hit);
   else box(-4,10,15,13,4,2,snow)
  }else if(k===9||k===10){
   for(let i of [-1,1])box(5*i+walk*i*6,-15+walk*i*3,2,10,9,13,ink,walk*.45*i);
   box(-11,-2,-5,12,19,12,b);
   bulb(0,-5,0,13,12,12,a);
   bulb(1,9,1,16,14,15,snow);eyes(3,8,15,hit);
   bulb(0,18,0,18,11,17,k===10?snow:a);
   pipe(0,14,0,19,4,k===10?steel:b);
   box(0,20,15,5,8,3,k===10?'#ff2233':gold);
   if(k===10){
    box(0,20,15,11,3,3,'#ff2233');
    box(9,-5+punch*8,12,20,15,9,snow);
    for(let i=0;i<2;i++)box(9,-5+punch*8,17,i?4:12,i?12:4,2,'#09b78b');
   }else{
    const rifle=(n,w,h,col)=>box(5+n*Math.cos(aim),-5+n*Math.sin(aim),13,w,h,6,col,aim);
    rifle(10-recoil*3,26,7,ink);rifle(20-recoil*3,4,8,steel);
    bulb(7,-7,16,5,5,4,a);
    if(recoil)lit(5+29*Math.cos(aim),-5+29*Math.sin(aim),13,11*recoil,5,5,'#ffcd15',aim)
   }
  }else if(k===11||k===12){
   const bomber=k===12;
   for(let i of [-1,1]){
    box(-4,0,15*i,bomber?19:13,4,31,a,0,0,-i*.48);
    box(-10,0,27*i,9,5,5,gold);
    box(-22,4,7*i,10,4,16,b,0,0,-i*.35);
    if(bomber)bulb(-7,2,17*i,16,6,6,steel);
    if(u.moving)lit(-35-kick*7,0,i*(bomber?16:4),12+kick*14+walk*2,4,4,'#ffac15')
   }
   bulb(0,1,0,31,10,10,a);bulb(23,1,0,8,7,7,snow);
   bulb(8,9,0,13,9,9,ink);bulb(9,11,0,11,7,8,glass);
   box(-22,10,0,11,18,4,b,.38);box(-25,17,0,11,4,4,hi)
  }else if(k===13){
   box(-16,4,0,35,7,7,b,-.2);
   bulb(4,1,0,21,16,16,a);bulb(13,4,2,14,12,14,ink);
   bulb(14,5,3,13,10,13,glass);eyes(15,4,15,hit);
   pipe(0,19,0,2,10,steel);
   for(let i of [-1,1]){
    box(3,-15,9*i,28,3,3,ink);box(0,-10,i*9,3,11,3,ink);
    box(0,23,0,64,2,3,ink,0,0,seen*35+i*.55);
    box(-32,8,5,16,2,2,ink,seen*42+i*.78)
   }
   bulb(0,24,0,5,3,5,gold)
  }else if(k===14){
   bulb(0,6,0,16,16,16,glass);eyes(2,10,15,hit);
   bulb(0,-3,0,26,10,26,b);pipe(0,0,0,26,5,a);
   for(let j=0;j<8;j++){
    const v=j*Math.PI/4+seen*4;
    lit(25*Math.cos(v),0,25*Math.sin(v),3,3,3,kick?'#bf6eff':'#ffed70')
   }
   lit(0,-10,0,11,4+kick*11,11,'#a15bff')
  }else{
   const bear=k===1;
   for(let i of [-1,1]){
    bulb(8*i+walk*5*i,-14+i*walk*3,4,7,5,8,b);
    if(k===0||bear){
     const h=bear?8:16;
     bulb(i*10,17,0,7,h,6,a,-i*.27+walk*.14);
     bulb(i*10,18,4,4,h*.78,3,hi,-i*.27+walk*.14)
    }
    if(k===2){
     box(-12,6,13*i,15,4,23,b,.6,i*Math.sin(phase)*.8);
     bulb(i*9,17,0,4,10,4,gold,-i*.34)
    }
    const reach=i===1?kick*14:0;
    bulb(i*16+reach,-4+wind*18+reach*.6,8,bear?9:6,bear?9:6,7,b)
   }
   bulb(0,0,0,bear?23:18,19,17,k===3?snow:a);
   bulb(2,-6,11,12,10,7,snow);eyes(3,5,16,hit);
   bulb(4,-2,18,3,2,2,ink);
   if(k===3){
    bulb(0,16,0,23,14,22,a);
    for(let i of [-1,1])bulb(12*i,20,15,5,4,4,snow);
    box(0,20,21,11,4,2,snow);box(0,20,21,4,11,2,snow)
   }
   if(k<2&&kick)for(let i=0;i<7;i++){
    const v=kick*3-i*.16;
    lit(29*Math.sin(v),-26*Math.cos(v),15,2+i*.38,3,3,'#fff7ae',v)
   }
  }
 }
 return ()=>{
  for(const u of units)fighter(u);
  parent(null)
 }
}
