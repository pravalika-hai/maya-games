'use strict';
let c;
const spriteInk='#302331',pal=['#ff705a','#649fff'],dark=['#d83e3e','#4165d6'],light=['#ffbeb2','#bddfff'],cream='#fff3cf',tau=2*Math.PI;
function paint(fill,edge=spriteInk,l=2){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}}
function oval(x,y,w,h,col,edge=spriteInk,l=2,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);paint(col,edge,l)}
function rect(x,y,w,h,r,col,edge=spriteInk,l=2){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,edge,l)}
function line(points,col=spriteInk,l=2,fill=null){c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);if(fill)c.closePath();paint(fill,col,l)}
function curve(x,y,a,b,u,v,edge=spriteInk,l=2){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);paint(null,edge,l)}
function at(x,y,s,r,fn){c.save();c.translate(x,y);c.scale(s,s);c.rotate(r);fn();c.restore()}
function creature(k,t,step=0,hit=false){
 const a=pal[t],b=dark[t],h=light[t],w=k===1?20:17;
 if(k===0)for(let i of [-1,1])at(i*7,-10,1,i*.25+step*.11,()=>{
 rect(-5,-20,10,23,5,a);rect(-2,-16,4,13,2,cream,null)});
 if(k===1)for(let i of [-1,1]){oval(15*i,-13,7,7,a);oval(15*i,-13,3,3,h,null)}
 if(k===2){
 line([-11,12,-31,13,-28,4,-22,7,-18,-5],spriteInk,2,a);
 for(let i of [-1,1])line([i*7,-12,i*16,-25,i*17,-6],spriteInk,2,'#ffd555');
 at(-11,3,1,.22*step,()=>line([1,6,-15,3,-13,-2,-18,-11,-6,-9,3,0],spriteInk,2,h))
 }
 for(let i of [-1,1]){oval(i*8,15+i*step*2,6,4,b);oval(i*w,7-i*step*3,4.5,5,a)}
 rect(-w,-16,w*2,32,13,k===3?cream:a);
 oval(2,6,w-5,8,k===3?'#ffdfa5':cream,null);
 if(k===3){c.beginPath();c.moveTo(-21,-4);c.bezierCurveTo(-24,-36,20,-38,22,-6);c.quadraticCurveTo(16,-1,2,-6);c.quadraticCurveTo(-19,0,-21,-4);paint(a);
 oval(-11,-14,4,5,'white',null,2,.45);oval(11,-12,3,4,'white',null);
 line([0,-20,0,-11],'white',4);line([-4,-15.5,4,-15.5],'white',4)}
 else oval(-9,-10,4,2,'#ffffff99',null,1,-.45);
 let y=k===3?3:0;
 for(let i of [-1,1]){
 const x=2+7*i;
 if(hit){line([x-2,y-3,x+2,y+2]);line([x+2,y-3,x-2,y+2])}
 else{oval(x,y,2.4,3.8,spriteInk,null);oval(x+.7,y-1,1,1,'white',null)}
 oval(2+11*i,y+4,2.4,1.5,'#f68780',null);
 if(k===1||k===2)line([x+3*i,-7,x-3*i,-4],spriteInk,2.6)
 }
 if(hit)oval(2,y+6,2,2,spriteInk,null);
 else if(k===1){oval(2,4,3,2,spriteInk,null);curve(-2,6,2,10,6,6)}
 else if(k===2){line([-2,6,1,10,4,6],spriteInk,1,'white');line([-4,6,7,6])}
 else curve(-1,y+5,2,y+9,5,y+5)
}
function rock(){line([-19,10,-15,-7,-3,-16,11,-12,19,5,13,14,-12,15],spriteInk,2.3,'#90949f');line([-15,-6,-3,-15,9,-11,0,-2],null,0,'#d0d4d2');line([0,-2,9,-10,14,3,4,6],null,0,'#b4bcc6')}
function icon(k,t){if(k<4)creature(k,t);else if(k===5)rock();else at(0,0,1,.68,()=>{rect(-11,-19,22,37,4,'#ff93af');rect(-11,-4,22,22,3,'#9bd7fc');line([-6,-12,-6,-9],'white',3)})}
