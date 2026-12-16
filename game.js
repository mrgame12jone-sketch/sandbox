if('caches'in window)caches.keys().then(ks=>ks.forEach(k=>caches.delete(k)));
const c=document.getElementById('c'),x=c.getContext('2d');
let W,H;function rsz(){W=c.width=innerWidth*devicePixelRatio;H=c.height=innerHeight*devicePixelRatio}
onresize=rsz;rsz();

const plr={x:0,y:2.2,z:16,vy:0,yaw:0,pit:0,gnd:1,rec:0,bob:0};
let tool='ak',ents=[],projs=[],parts=[],held=null,firing=0,cd=0,jx=0,jz=0;

document.querySelectorAll('.t').forEach(b=>b.onclick=()=>{
document.querySelectorAll('.t').forEach(i=>i.classList.remove('act'));
b.classList.add('act');tool=b.dataset.t;held=null;
});

function shade(hex,pct){
let n=parseInt(hex.slice(1),16),r=(n>>16)+pct,g=((n>>8)&255)+pct,b=(n&255)+pct;
return'#'+((1<<24)+(Math.max(0,Math.min(255,r))<<16)+(Math.max(0,Math.min(255,g))<<8)+Math.max(0,Math.min(255,b))).toString(16).slice(1);
}

function prj(px,py,pz){
const dx=px-plr.x,dy=py-plr.y,dz=pz-plr.z;
const cy=Math.cos(plr.yaw),sy=Math.sin(plr.yaw),cp=Math.cos(plr.pit),sp=Math.sin(plr.pit);
const x1=dx*cy-dz*sy,z1=dx*sy+dz*cy;
const y2=dy*cp-z1*sp,z2=dy*sp+z1*cp;
if(z2<0.25)return null;
const f=Math.min(W,H)*0.85/z2;
return{x:W/2+x1*f,y:H/2-y2*f,z:z2};
}

function add(px,py,pz,w,h,d,col,tp='blk',hp=60){
ents.push({x:px,y:py,z:pz,w,h,d,vx:0,vy:0,vz:0,col,tp,hp,dx:(Math.random()-.5)*.07,dz:(Math.random()-.5)*.07,t:Math.random()*10});
}

function house(cx,cz){
for(let l=0;l<3;l++){
const y=l*2.2+1.1;
add(cx-2.2,y,cz-2.2,.6,2.2,.6,'#d98080');add(cx+2.2,y,cz-2.2,.6,2.2,.6,'#d98080');
add(cx-2.2,y,cz+2.2,.6,2.2,.6,'#d98080');add(cx+2.2,y,cz+2.2,.6,2.2,.6,'#d98080');
add(cx,y,cz-2.2,3.6,2.2,.3,'#95a5a6','blk',45);
add(cx-2.2,y,cz,.3,2.2,3.6,'#7f8c8d','blk',45);add(cx+2.2,y,cz,.3,2.2,3.6,'#7f8c8d','blk',45);
add(cx,y+1.25,cz,5.2,.3,5.2,'#e67e22','blk',85);
}
add(cx,1.1,cz,.7,1.8,.45,'#2980b9','npc',90);add(cx+4,1.1,cz+2,.7,1.8,.45,'#2980b9','npc',90);
}

function tree(tx,tz){
add(tx,1.5,tz,.6,3,.6,'#795548','tree',120);
add(tx,3.8,tz,2.8,2.2,2.8,'#2ecc71','tree',60);
}

function boom(bx,by,bz,r=8.5,pw=.95){
for(let i=0;i<26;i++)parts.push({x:bx,y:by,z:bz,vx:(Math.random()-.5)*.85,vy:Math.random()*.85+.15,vz:(Math.random()-.5)*.85,l:26,s:.35,col:i%2?'#ff7675':'#fdcb6e'});
for(let i=ents.length-1;i>=0;i--){
const e=ents[i],dx=e.x-bx,dy=e.y-by,dz=e.z-bz,d=Math.hypot(dx,dy,dz);
if(d<r&&d>.01){
const f=(1-d/r)*pw;
e.vx+=dx/d*f;e.vy+=Math.abs(dy/d)*f+f*.75;e.vz+=dz/d*f;e.hp-=(1-d/r)*140;
if(e.tp==='tnt'&&e.hp<=0){const tx=e.x,ty=e.y,tz=e.z;ents.splice(i,1);setTimeout(()=>boom(tx,ty,tz,10,1.15),60)}
else if(e.hp<=0)ents.splice(i,1);
}
}
}

function lookDir(){
const cp=Math.cos(plr.pit);
return{x:Math.sin(plr.yaw)*cp,y:Math.sin(plr.pit),z:-Math.cos(plr.yaw)*cp};
}

function action(){
plr.rec=1;const d=lookDir();
if(tool==='ak'||tool==='rpg'){
const rk=tool==='rpg',sp=rk?.95:2.2;
projs.push({x:plr.x+d.x,y:plr.y-.15+d.y,z:plr.z+d.z,vx:d.x*sp,vy:d.y*sp,vz:d.z*sp,rk,l:90});
}else if(tool==='grav'){
if(held){held.vx=d.x*1.5;held.vy=d.y*1.5+.35;held.vz=d.z*1.5;held=null}
else{
let best=null,bd=18;
for(const e of ents){
const dist=Math.hypot(e.x-plr.x,e.y-plr.y,e.z-plr.z);
if(dist<bd){
const dot=((e.x-plr.x)*d.x+(e.y-plr.y)*d.y+(e.z-plr.z)*d.z)/dist;
if(dot>0.92){bd=dist;best=e}
}
}
held=best;
}
}else{
const t=d.y<-0.05?Math.min(22,(0.8-plr.y)/d.y):10;
const sx=plr.x+d.x*t,sz=plr.z+d.z*t;
if(tool==='npc')add(sx,1.1,sz,.7,1.8,.45,'#2980b9','npc',90);
else if(tool==='blk')add(sx,1.2,sz,1.5,1.5,1.5,'#b2bec3');
else if(tool==='tnt')add(sx,1.0,sz,1.2,1.2,1.2,'#d63031,'tnt',15);
}
}

const joy=document.getElementById('joy'),knob=document.getElementById('knob');let jId=null;
joy.ontouchstart=e=>{e.stopPropagation();jId=e.changedTouches[0].identifier};
joy.ontouchmove=e=>{e.stopPropagation();for(const t of e.changedTouches)if(t.identifier===jId){
const r=joy.getBoundingClientRect(),dx=t.clientX-(r.left+60),dy=t.clientY-(r.top+60);
const d=Math.min(40,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);
knob.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`;
jx=Math.cos(a)*(d/40);jz=Math.sin(a)*(d/40);
}};
joy.ontouchend=e=>{for(const t of e.changedTouches)if(t.identifier===jId){jId=null;jx=0;jz=0;knob.style.transform='translate(0,0)'}};

let lId=null,lx=0,ly=0;
c.ontouchstart=e=>{if(lId===null){lId=e.changedTouches[0].identifier;lx=e.changedTouches[0].clientX;ly=e.changedTouches[0].clientY}};
c.ontouchmove=e=>{for(const t of e.changedTouches)if(t.identifier===lId){
plr.yaw+=(t.clientX-lx)*0.006;plr.pit=Math.max(-1.2,Math.min(1.2,plr.pit-(t.clientY-ly)*0.006));
lx=t.clientX;ly=t.clientY;
}};
c.ontouchend=e=>{for(const t of e.changedTouches)if(t.identifier===lId)lId=null};

document.getElementById('jmp').ontouchstart=e=>{e.stopPropagation();if(plr.gnd){plr.vy=0.28;plr.gnd=0}};
const fb=document.getElementById('fire');
fb.ontouchstart=e=>{e.stopPropagation();firing=1;if(tool!=='ak')action()};
fb.ontouchend=e=>{e.stopPropagation();firing=0};
document.getElementById('bld').onclick=()=>house((Math.random()-.5)*26,(Math.random()-.5)*26-8);
document.getElementById('clr').onclick=()=>{ents=[];held=null};

const fs=[[2,3,7,6,30],[0,1,2,3,-15],[4,5,6,7,10],[0,3,7,4,-25],[1,2,6,5,0],[0,1,5,4,-40]];
function box(bx,by,bz,w,h,d,col){
const hw=w/2,hh=h/2,hd=d/2;
const p=[prj(bx-hw,by-hh,bz-hd),prj(bx+hw,by-hh,bz-hd),prj(bx+hw,by+hh,bz-hd),prj(bx-hw,by+hh,bz-hd),prj(bx-hw,by-hh,bz+hd),prj(bx+hw,by-hh,bz+hd),prj(bx+hw,by+hh,bz+hd),prj(bx-hw,by+hh,bz+hd)];
if(p.some(v=>!v))return;
const pls=[];
for(const f of fs){const a=p[f[0]],b=p[f[1]],c1=p[f[2]],d1=p[f[3]];pls.push({pts:[a,b,c1,d1],z:(a.z+b.z+c1.z+d1.z)/4,sh:f[4]})}
pls.sort((a,b)=>b.z-a.z);
x.strokeStyle='rgba(0,0,0,0.45)';x.lineWidth=1.2;
for(let i=2;i<6;i++){
const pl=pls[i];x.fillStyle=shade(col,pl.sh);
x.beginPath();x.moveTo(pl.pts[0].x,pl.pts[0].y);
for(let k=1;k<4;k++)x.lineTo(pl.pts[k].x,pl.pts[k].y);
x.closePath();x.fill();x.stroke();
}
}

function drawEnt(e){
if(e.tp==='npc'){
box(e.x,e.y-.55,e.z-.15,.22,.6,.22,'#2c3e50');box(e.x,e.y-.55,e.z+.15,.22,.6,.22,'#2c3e50');
box(e.x,e.y+.05,e.z,e.w,.75,e.d,e.col);box(e.x,e.y+.68,e.z,.48,.48,.48,'#f3d2b3');
}else if(e.tp==='tnt'){
box(e.x,e.y,e.z,e.w,e.h,e.d,e.col);box(e.x,e.y,e.z,e.w+.04,.28,e.d+.04,'#ecf0f1');
}else box(e.x,e.y,e.z,e.w,e.h,e.d,e.col);
}

function drawGun(){
const bx=W*0.76+Math.cos(plr.bob)*12,by=H*0.84+Math.abs(Math.sin(plr.bob))*12+plr.rec*25;
x.fillStyle=tool==='rpg'?'#4a5d23':tool==='grav'?'#e67e22':'#222533';
x.strokeStyle='#000';x.lineWidth=3;
x.beginPath();x.moveTo(bx-35,by+120);x.lineTo(bx-55,by-30);x.lineTo(bx+15,by-45);x.lineTo(bx+45,by+120);x.closePath();x.fill();x.stroke();
x.fillStyle='#111';x.fillRect(bx-38,by-65,32,40);
if(plr.rec>0.6){x.fillStyle='#ffeaa7';x.beginPath();x.arc(bx-22,by-75,28,0,7);x.fill()}
}

function loop(){
if(firing&&tool==='ak'&&cd<=0){action();cd=5}
if(cd>0)cd--;

const sx=Math.sin(plr.yaw),cx=Math.cos(plr.yaw);
plr.x+=(sx*(-jz)+cx*jx)*0.18;plr.z+=(-cx*(-jz)+sx*jx)*0.18;
plr.vy-=0.016;plr.y+=plr.vy;
if(plr.y<=2.2){plr.y=2.2;plr.vy=0;plr.gnd=1}
if(Math.hypot(jx,jz)>0.1&&plr.gnd)plr.bob+=0.22;
plr.rec*=0.75;

if(held){
const d=lookDir();
held.x+=(plr.x+d.x*5-held.x)*0.25;held.y+=(plr.y+d.y*5-held.y)*0.25;held.z+=(plr.z+d.z*5-held.z)*0.25;
held.vx=held.vy=held.vz=0;
}

for(let i=projs.length-1;i>=0;i--){
const p=projs[i];p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.l--;
if(p.rk)parts.push({x:p.x,y:p.y,z:p.z,vx:0,vy:.04,vz:0,l:10,s:.2,col:'#ecf0f1'});
let hit=p.y<=0.15;
for(let j=ents.length-1;j>=0;j--){
const e=ents[j];
if(Math.abs(p.x-e.x)<e.w*.65&&Math.abs(p.y-e.y)<e.h*.65&&Math.abs(p.z-e.z)<e.d*.65){
hit=1;
if(!p.rk){e.vx+=p.vx*.2;e.vz+=p.vz*.2;e.hp-=35;
if(e.tp==='tnt'){const tx=e.x,ty=e.y,tz=e.z;ents.splice(j,1);boom(tx,ty,tz,10,1.15)}
else if(e.hp<=0)ents.splice(j,1)}
break;
}
}
if(hit||p.l<=0){if(p.rk)boom(p.x,Math.max(.2,p.y),p.z);projs.splice(i,1)}
}

for(let i=0;i<ents.length;i++){
const e=ents[i];if(e===held)continue;
e.vy-=0.025;e.x+=e.vx;e.y+=e.vy;e.z+=e.vz;e.vx*=0.9;e.vz*=0.9;
if(e.y-e.h/2<0){e.y=e.h/2;e.vy=0}
for(let j=0;j<ents.length;j++){
if(i===j)continue;const o=ents[j];
if(Math.abs(e.x-o.x)<(e.w+o.w)*.46&&Math.abs(e.z-o.z)<(e.d+o.d)*.46&&e.y>o.y&&e.y-e.h/2<o.y+o.h/2&&e.vy<=0){e.y=o.y+o.h/2+e.h/2;e.vy=0}
}
if(e.tp==='npc'&&e.y<=e.h/2+.05){
if(Math.random()<.02){e.dx=(Math.random()-.5)*.08;e.dz=(Math.random()-.5)*.08}
e.x+=e.dx;e.z+=e.dz;
}
}
for(let i=parts.length-1;i>=0;i--){const t=parts[i];t.x+=t.vx;t.y+=t.vy;t.z+=t.vz;t.l--;if(t.l<=0)parts.splice(i,1)}

const hor=H/2+Math.sin(plr.pit)*H*0.85;
x.fillStyle='#74b9ff';x.fillRect(0,0,W,Math.max(0,hor));
x.fillStyle='#3b6e3c';x.fillRect(0,Math.max(0,hor),W,H);

x.strokeStyle='rgba(255,255,255,0.18)';x.lineWidth=1;
for(let i=-24;i<=24;i+=3){
const a=prj(i,0,-24),b=prj(i,0,24),d=prj(-24,0,i),f=prj(24,0,i);
if(a&&b){x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}
if(d&&f){x.beginPath();x.moveTo(d.x,d.y);x.lineTo(f.x,f.y);x.stroke()}
}

ents.slice().sort((a,b)=>(prj(b.x,b.y,b.z)?.z||0)-(prj(a.x,a.y,a.z)?.z||0)).forEach(drawEnt);
projs.forEach(p=>{const s=p.rk?.45:.2;box(p.x,p.y,p.z,s,s,s,p.rk?'#ff5252':'#ffeaa7')});
parts.forEach(t=>box(t.x,t.y,t.z,t.s,t.s,t.s,t.col));
drawGun();
requestAnimationFrame(loop);
}
house(0,-6);tree(-8,-4);tree(9,-10);tree(-6,8);
for(let i=0;i<5;i++)addNPC((Math.random()-.5)*18,1.1,(Math.random()-.5)*18);
loop();

