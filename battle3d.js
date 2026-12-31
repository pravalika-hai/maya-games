// Three.js r180. All geometry is procedural and uses the game's simulation clock.
function createBattleLayer(T){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
 canvas.setAttribute('aria-hidden','true');
 canvas.className='battle-fx';arena.after(canvas);
 canvas.addEventListener('webglcontextlost',()=>{canvas.remove();battleLayer=null});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,1,900);
 camera.position.z=500;
 const sun=new T.DirectionalLight(0xfff6ca,2.9);
 sun.position.set(-4,7,5);
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xe68161,1.7));
 const model=new T.Object3D(),color=new T.Color(),batches=[];
 const matte=new T.MeshStandardMaterial({flatShading:true,roughness:.72});
 const bright=new T.MeshBasicMaterial();
 function batch(geometry,material,capacity){
  const b=new T.InstancedMesh(geometry,material,capacity);
  b.frustumCulled=false;b.count=0;scene.add(b);batches.push(b);
  return (x,y,z,w,h,d,rx,ry,rz,col)=>{
   if(b.count>=capacity)return;
   model.position.set(x,H-y,z);model.rotation.set(rx,ry,rz);model.scale.set(w,h,d);
   model.updateMatrix();if(parent)model.matrix.premultiply(parent);b.setMatrixAt(b.count,model.matrix);
   b.setColorAt(b.count++,color.set(col))
  }
 }
 const chunk=batch(new T.BoxGeometry(),matte,180);
 const orb=batch(new T.IcosahedronGeometry(1,1),matte,200);
 const flare=batch(new T.IcosahedronGeometry(1,0),bright,100);
 const ring=batch(new T.TorusGeometry(1,.031,5,36),bright,32);
 const band=batch(new T.CylinderGeometry(1,1,1,10),matte,100);
 let parent=null;
 const actors=createTroops(T,batch,matte,bright,m=>parent=m);
 let shape='',dirtySize,dirty=true;
 return function draw(){
  const now=[W,H,S,ox,oy,innerWidth,innerHeight].join();
  if(shape!==now||dirtySize!==(units.length>60)){
   dirtySize=units.length>60;
   shape=now;camera.left=-ox;camera.right=innerWidth/S-ox;camera.top=H+oy;camera.bottom=H+oy-innerHeight/S;camera.updateProjectionMatrix();
   const scale=Math.min(dpr,units.length>60?1:1.5,1450/Math.max(innerWidth,innerHeight));
   renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false);
   dirty=true
  }
  for(const b of batches)b.count=0;
  actors();
  if(!reduceFX){
   for(const p of ammo){
    if(p.age<0||!['bomb','arc','shell'].includes(p.kind))continue;
    const f=p.age/p.flight,h=p.kind==='shell'?0:Math.min(108,p.y-30);
    const x=p.x+(p.tx-p.x)*f,y=p.y+(p.ty-p.y)*f-h*Math.sin(f*Math.PI);
    const angle=Math.atan2(p.ty-p.y-Math.PI*h*Math.cos(f*Math.PI),p.tx-p.x);
    const r=p.kind==='shell'?6:9,z=115+Math.sin(f*Math.PI)*35;
    orb(x,y,z,r*1.5,r,r,p.age*16,0,-angle,'#383448');
    band(x,y,z,r*1.06,4,r*1.06,0,0,Math.PI/2-angle,'#ffc129');
    const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
    orb(x+dx,y+dy,z,r*.66,r*.74,r*.74,p.age*14,0,-angle,p.t?'#4188ff':'#ef3824');
    flare(x-dx*1.8,y-dy*1.8,z,7+3*Math.sin(clock*50),4,4,0,0,-angle,'#ffdc39')
   }
   for(const o of bursts){
    if(o.kind!=='blast')continue;
    const f=1-o.life/o.max,r=o.r;
    if(f<.64){
     const wave=r*Math.sqrt(f+.015);
     ring(o.x,o.y,1,wave,wave,12,.94,0,0,f<.3?'#fffde1':'#ffd354')
    }
    for(let j=0;j<7;j++){
     const a=j*6.283/7+o.x,dx=Math.cos(a),dy=Math.sin(a);
     const lift=4*f*(1-f),reach=r*f*(1.1+.12*(j%3));
     const size=(1-f)*r*.15;
     chunk(o.x+dx*reach,o.y+dy*reach*.62-lift*r*.56,50+lift*28,size,size*.72,size*1.5,a+f*9,f*12,a-f*7,['#694436','#ff7021','#ffb526'][j%3]);
     if(f<.56){
      const q=r*(.24+.08*Math.sin(a*3))*Math.sin(Math.PI*(f+.04)/.61);
      const x=o.x+dx*r*f*.91,y=o.y+dy*r*f*.66-r*f*.65;
      orb(x,y,14+j,q,q*1.12,q,a,f*6,a,f<.24?'#ff7020':'#dd4621');
      flare(x,y-q*.18,35+j,q*.73,q*.72,q*.8,a,f*11,a,f<.22?'#fff7b2':'#ffbf19')
     }
    }
   }
  }
  const active=batches.some(b=>b.count);
  if(!active&&!dirty)return;
  for(const b of batches){
   b.visible=b.count>0;
   if(b.visible){b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceColor.addUpdateRange(0,b.count*3);b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  }
  renderer.render(scene,camera);dirty=active
 }
}
let battleLayer;
function paintBattleLayer(){
 if(typeof THREE==='undefined')return;
 try{
  if(battleLayer===undefined)battleLayer=createBattleLayer(THREE);
  if(battleLayer)battleLayer()
 }catch(err){
  document.querySelector('canvas[aria-hidden="true"].battle-fx')?.remove();
  battleLayer=null;console.warn('Using canvas combat effects',err)
 }
}
