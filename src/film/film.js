/* 脑花巡游短片：竖屏 1080×1920 · 30fps · 无声
   主线：镜头巡视五块领地，每块地的脑花「发现镜头」→ 转身打招呼；最后五块同框一起挥手
   双击 film.html 实时预览；录制时 tools/render_film.cjs 逐帧调用 FILM.frame(i) */
const FPS=30,W=1080,HH=1920;
const LIGHTS={forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]};
const EL=.567; // 镜头仰角，和选关页一致（相机在 10,9,10）

const rend=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
rend.setPixelRatio(1);rend.setSize(W,HH,false);rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.setScissorTest(true);
const fx=document.getElementById('fx').getContext('2d');
const label=document.getElementById('label');

/* ---------- 五块地各建一个场景 ---------- */
const SC={};
BIOMES.forEach((b,k)=>{
 const S=new THREE.Scene(),L=LIGHTS[b.id];
 const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,b.s1);g.addColorStop(1,b.s2);x.fillStyle=g;x.fillRect(0,0,4,256);
 S.background=new THREE.CanvasTexture(c);
 S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
 const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
 CUR=new THREE.Group();S.add(CUR);A=[];for(const q in H)delete H[q];used.clear();R=rng(11+k*97);
 const n0=NH_ALL.length;BUILD[b.id]();
 const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(fit);
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,300);
 SC[b.id]={S,cam,A,nh:NH_ALL.slice(n0),b,clock:0,fit};
});

/* ---------- 工具 ---------- */
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// 关键帧插值：keys=[[t,v],...]，v 可以是数字或数组；段间平滑缓动
function kf(t,keys){if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const [t1,v1]=keys[i],[t0,v0]=keys[i-1];if(t<=t1){const k=sm((t-t0)/(t1-t0));return Array.isArray(v0)?v0.map((a,j)=>a+(v1[j]-a)*k):v0+(v1-v0)*k}}return keys[keys.length-1][1]}
function aim(cam,tg,az,half,asp){const d=60;cam.position.set(tg[0]+Math.sin(az)*Math.cos(EL)*d,tg[1]+Math.sin(EL)*d,tg[2]+Math.cos(az)*Math.cos(EL)*d);cam.lookAt(tg[0],tg[1],tg[2]);
 Object.assign(cam,{top:half,bottom:-half,left:-half*asp,right:half*asp});cam.updateProjectionMatrix()}
const head=m=>[m.x,m.y+.32,m.z]; // 对准身体中段
const mid=(...ps)=>ps[0].map((_,j)=>ps.reduce((s,p)=>s+p[j],0)/ps.length);
// 在第 τ 秒触发一次（逐帧推进时只触发一次）
function at(st,tau,dt,when,fn){if(tau>=when&&tau-dt<when)fn()}

/* ---------- 分镜 ---------- */
const F=SC.forest.nh,D=SC.desert.nh,P=SC.plains.nh,T=SC.town.nh,I=SC.island.nh;
// 峡谷：风滚草 x=((t*.16)%1)*10-5，一圈 6.25 秒；让它正好在脑花「吓一跳」那一刻滚到跟前
const DL=D[0],twT=(DL.x-.6+5)/10/.16;
F.forEach(m=>m.act==='hop'&&(m.act='idle'));P[0].act='idle';P[1].act='idle';I[0].act='idle';T[0].act='idle';

/* 统一运镜（每块地同一套，节奏才稳）：
   · 全程匀速环绕 OMEGA（不停不顿）
   · 0 → PUSH0 秒：整块浮岛全景，慢慢看细节
   · PUSH0 → PUSH1：一次推进到中景（half 对数插值 + 柔缓动，速度均匀），看清这一伙脑花就停，不怼脸
   · 之后保持中景继续绕，脑花转身打招呼 */
const SHOT_DUR=7,PUSH0=3.6,PUSH1=6.0,OMEGA=.06,WIDE_H=13,MID_H=3.4;
const ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10); // smootherstep：起止更柔
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,j)=>v+(b[j]-v)*k):a+(b-a)*k;
function tour(id,zh,en,off,focus,azEnd,cue,o={}){const sc=SC[id],wh=WIDE_H*sc.fit,mh=o.mid||MID_H;
 return{id,dur:SHOT_DUR,zh,en,off,cue,
  cam(t){const k=ease((t-PUSH0)/(PUSH1-PUSH0));
   let wt=[0,-.8,0];if(o.descend)wt=lerp([0,5,0],wt,1-Math.pow(1-Math.min(t/2.6,1),3)); // 森林开场：从天空缓缓落到全景
   return{tg:lerp(wt,focus,k),az:azEnd-OMEGA*(SHOT_DUR-t),half:Math.exp(lerp(Math.log(wh),Math.log(mh),k))}}}}
const C=(...ms)=>mid(...ms.map(head));
const SHOTS=[
 tour('forest','情绪森林','Emotion Forest',0,C(F[0],F[1],F[2]),.86,function(t,dt,az){
  at(this,t,dt,5.0,()=>F[0].face=az);at(this,t,dt,5.4,()=>F[0].one={k:'wave',t0:this.sc.clock});
  at(this,t,dt,5.3,()=>F[1].face=az);at(this,t,dt,5.7,()=>F[1].one={k:'hop',t0:this.sc.clock});at(this,t,dt,5.5,()=>F[2].face=az)},{descend:true}),
 tour('desert','发展峡谷','Growth Canyon',(twT-5+12.5)%6.25,C(...D),.62,function(t,dt,az){
  at(this,t,dt,5.0,()=>DL.one={k:'startle',t0:this.sc.clock});at(this,t,dt,5.45,()=>DL.face=az);at(this,t,dt,5.9,()=>DL.one={k:'wave',t0:this.sc.clock});
  D.slice(1).forEach((m,q)=>at(this,t,dt,5.2+q*.25,()=>m.face=az))}),
 tour('plains','番茄平原','Tomato Fields',3,mid(head(P[0]),head(P[1]),[-1.6,.65,3]),.78,function(t,dt,az){
  at(this,t,dt,5.0,()=>{P[0].face=az;P[1].face=az});at(this,t,dt,5.4,()=>{P[0].one={k:'hop',t0:this.sc.clock};P[1].one={k:'hop',t0:this.sc.clock+.08}});
  at(this,t,dt,6.1,()=>P[1].one={k:'wave',t0:this.sc.clock})}),
 tour('town','生活锚点云港','Life Anchor Skyport',5,C(...T),.7,function(t,dt,az){
  at(this,t,dt,.05,()=>T[1].face=PI*.85);at(this,t,dt,5.0,()=>T[1].face=az);at(this,t,dt,5.4,()=>T[1].one={k:'wave',t0:this.sc.clock});
  at(this,t,dt,5.25,()=>T[0].face=az);at(this,t,dt,5.65,()=>T[0].one={k:'hop',t0:this.sc.clock});T[2]&&at(this,t,dt,5.5,()=>T[2].face=az)}),
 tour('island','正念海岛','Mindful Isle',2,C(...I),.78,function(t,dt,az){
  at(this,t,dt,5.0,()=>I[0].face=az);at(this,t,dt,5.4,()=>I[0].one={k:'wave',t0:this.sc.clock});I.slice(1).forEach((m,q)=>at(this,t,dt,5.3+q*.25,()=>m.face=az))}),
 {id:'outro',dur:3.6,outro:true}
];
let acc=0;SHOTS.forEach(s=>{s.t0=acc;acc+=s.dur;if(!s.outro)s.sc=SC[s.id]});
const DUR=acc;

/* 收尾：五格同框，每格对准那块地的脑花 */
const GAP=10,CELLS5=[['forest',0,0,535,700],['desert',545,0,535,700],['plains',0,710,1080,500],['town',0,1220,535,700],['island',545,1220,535,700]];
const OUT_HERO={forest:F[0],desert:D[0],plains:P[1],town:T[1],island:I[0]},OUT_FOCUS={};for(const k in OUT_HERO)OUT_FOCUS[k]=head(OUT_HERO[k]); // （旧：每格对准主角脑花，现改看整块地，留着备用）

/* ---------- 云朵转场：一面带描边的云墙从右往左擦过，盖满时切镜头 ---------- */
const PUFF=[...Array(14)].map((_,k)=>({y:k/13*HH,r:150+((k*37)%5)*28}));
function cloudWipe(p){ // p 0→1；p=.5 时整屏被盖住
 fx.clearRect(0,0,W,HH);if(p<=0||p>=1)return;
 const bw=W*1.15,x0=W+260-(W+bw+520)*sm(p),x1=x0+bw;
 const shape=()=>{fx.beginPath();fx.rect(x0,-50,bw,HH+100);PUFF.forEach((q,k)=>{fx.moveTo(x0+q.r*.35+q.r,q.y);fx.arc(x0+q.r*.35,q.y,q.r,0,PI*2);const r2=PUFF[(k+5)%14].r;fx.moveTo(x1-r2*.35+r2,q.y+60);fx.arc(x1-r2*.35,q.y+60,r2,0,PI*2)})};
 fx.save();shape();fx.lineWidth=16;fx.strokeStyle='#2a1b33';fx.stroke();fx.fillStyle='#ffffff';fx.fill();
 fx.restore()}
const WIPE=.8;

/* ---------- 每帧 ---------- */
let lastShot=null;
function stepScene(sc,dt){sc.clock+=dt;for(const f of sc.A)f(sc.clock,dt)}
function frame(i){const t=i/FPS,dt=1/FPS;
 let k=SHOTS.findIndex(s=>t<s.t0+s.dur);if(k<0)k=SHOTS.length-1;const s=SHOTS[k],tau=t-s.t0;
 if(s!==lastShot){if(!s.outro)s.sc.clock=s.off;else Object.values(SC).forEach(c=>c.clock=c.clock||0);lastShot=s}
 if(!s.outro){
  const c=s.cam(tau);aim(s.sc.cam,c.tg,c.az,c.half,W/HH);s.cue(tau,dt,c.az);stepScene(s.sc,dt);
  rend.setViewport(0,0,W,HH);rend.setScissor(0,0,W,HH);rend.render(s.sc.S,s.sc.cam);
  label.querySelector('b').textContent=s.zh;label.querySelector('i').textContent=s.en.toUpperCase();
  const lo=Math.min(sm((tau-.5)/.4),sm((s.dur-.55-tau)/.35));label.style.opacity=lo;label.style.transform=`translateY(${(1-sm((tau-.5)/.4))*16}px)`;
 }else{
  label.style.opacity=0;rend.setScissor(0,0,W,HH);rend.setClearColor('#fff6e8',1);rend.clear();
  CELLS5.forEach(([id,x,y,w,h],j)=>{const sc=SC[id],pop=sm((tau-j*.12)/.35);if(pop<=0)return;
   const sw=w*(.86+.14*pop),sh=h*(.86+.14*pop),sx=x+(w-sw)/2,sy=y+(h-sh)/2,gy=HH-sy-sh; // WebGL 视口原点在左下
   const az=.75+tau*.06;aim(sc.cam,[0,-.8,0],az,Math.max(7.6/(sw/sh),5.6)*sc.fit,sw/sh); // 每格看整块浮岛：竖格按宽度放下，横格按高度放下
   at(null,tau,dt,.6+j*.08,()=>sc.nh.forEach(m=>m.face=az));
   at(null,tau,dt,1.05+j*.1,()=>sc.nh.forEach((m,q)=>m.one={k:q%2?'hop':'wave',t0:sc.clock+q*.07}));
   stepScene(sc,dt);rend.setViewport(sx,gy,sw,sh);rend.setScissor(sx,gy,sw,sh);rend.render(sc.S,sc.cam)});
 }
 // 转场：每个镜头结尾前 WIPE/2 秒开始，下个镜头开头 WIPE/2 秒结束
 let wp=0;SHOTS.forEach((q,j)=>{if(j===0)return;const d=t-q.t0;if(d>-WIPE/2&&d<WIPE/2)wp=(d+WIPE/2)/WIPE});
 cloudWipe(wp);
 return t}

window.FILM={fps:FPS,dur:DUR,frames:Math.round(DUR*FPS),frame,_dbg:{SC,aim,rend,W,HH}};

/* ---------- 预览：双击打开就实时播放（录制时带 ?render 不自动播） ---------- */
if(!/render/.test(location.search)){
 document.body.classList.add('preview');
 const film=document.getElementById('film'),fit=()=>{const s=Math.min(innerWidth/W,innerHeight/HH);film.style.transform=`translate(${(innerWidth-W*s)/2}px,0) scale(${s})`};fit();addEventListener('resize',fit);
 let i=0,play=true,acc2=0,last=performance.now();
 document.getElementById('play').onclick=e=>{play=!play;e.target.textContent=play?'暂停':'播放'};
 document.getElementById('sf').onclick=()=>document.getElementById('safe').classList.toggle('on');
 (function loop(now){acc2+=play?(now-last)/1000:0;last=now;
  while(acc2>=1/FPS){acc2-=1/FPS;if(i>=FILM.frames){i=0;location.reload();return}frame(i++)}
  document.getElementById('tc').textContent=(i/FPS).toFixed(1)+'s';requestAnimationFrame(loop)})(last);
}
