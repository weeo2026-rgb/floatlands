/* 自由行走：操控一只脑花在地块里走  walk.html?b=forest|desert|plains|town|island   加 &debug=1 看可走区域
   碰撞不靠手标：建完地块后把场景里静止的几何体撒点扫描成 1/8 格的「地面高度 + 挡路」网格，
   台阶 ≤0.36 能直接走上去，悬崖/水/树干/房子过不去；水面上有朝上的面（桥、码头）就当路。
   载具：海岛码头的小划艇、番茄平原的火车。传送门：每块地一座门（海岛四座），进门选去哪块地。 */
(()=>{
const LIGHT={
 forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],
 desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],
 plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],
 town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],
 island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]
};
const Q=new URLSearchParams(location.search),DEBUG=Q.has('debug'),FROM=Q.get('from');
const BI=Math.max(0,BIOMES.findIndex(b=>b.id===Q.get('b'))),B=BIOMES[BI];
document.getElementById('grid').remove();
document.title=`暂停星球 · ${B.zh}`;
// 左上角：平时是驾驶员名牌（名字 + 衣服色 + 在哪块地）；加 ?debug 才是五块地的直达链接（正式玩法里换地块要走传送门）
{const bar=document.getElementById('bar'),P=window.PROFILE&&PROFILE.get();
 if(DEBUG)bar.innerHTML=BIOMES.map(b=>`<a href="?b=${b.id}&debug=1" class="${b===B?'on':''}">${b.zh}</a>`).join('');
 else{bar.innerHTML=`<span class="me"><i style="--c:${PROFILE.cloth()}"></i><b></b><small>${B.zh}</small></span>`;bar.querySelector('b').textContent=P?P.name:'脑花'}}

/* ---------- 建地块时顺手记下一些东西 ---------- */
const TER=new Set(),_terrain=terrain; // 地面本身（不参与挡路扫描）
let WATERC=null; // 这块地的水色（小地图用）
terrain=function(...a){WATERC=(a[2]||{}).water;const n0=CUR.children.length,r=_terrain.apply(this,a);CUR.children.slice(n0).forEach(o=>o.traverse(m=>TER.add(m)));return r};
const CLOUDS=[],_cloud=cloud; // 云：飘到主角前面时变淡
cloud=function(...a){const n0=CUR.children.length,r=_cloud.apply(this,a);CUR.children.slice(n0).forEach(g=>{const ms=[],sh=[];
 g.traverse(m=>{if(!m.isMesh)return;m.raycast=()=>{};/* 云飘过来不挡点击 */if(m.material.isShaderMaterial){sh.push(m);return}m.material=m.material.clone();m.material.transparent=true;ms.push(m)});CLOUDS.push({g,ms,sh,op:1})});return r};
let BOAT=null;const _dock=window.dock; // 码头小船：可以坐上去开
if(_dock)dock=function(...a){const n0=CUR.children.length,r=_dock.apply(this,a);const g=CUR.children.slice(n0).find(o=>o.isGroup);if(g)BOAT={g};return r};
if(window.kayak){const _k=window.kayak;kayak=function(...a){const g=_k.apply(this,a);BOAT={g,k:g.userData.kayak};return g}} // 峡谷的皮艇：和小船同一套开法
let TRAIN=null;const _train=window.train; // 火车：车厢挡路、可以坐
if(_train)train=function(Tk,y,stop){const n0=CUR.children.length;_train(Tk,y,stop);
 const all=CUR.children.slice(n0),cars=all.filter(o=>o.isGroup),f=A[A.length-1];
 TRAIN={cars,all:new Set(all),T:Tk,hold:false,stopT:0,last:null};
 A[A.length-1]=(t,dt)=>{if(!TRAIN.hold)f(t,dt)}}; // hold=true 时火车原地等
const SAILS=[];const _sail=window.sailboat; // 帆船：用自己的时钟，靠近时能停下
if(_sail)sailboat=function(...a){const n0=CUR.children.length;_sail.apply(this,a);const g=CUR.children.slice(n0).find(o=>o.isGroup),f=A[A.length-1],sb={g,cx:a[5]||0,cz:a[6]||0,hold:false,t:0,armed:true,relT:0};
 A[A.length-1]=(t,dt)=>{if(!sb.hold)sb.t+=dt||0;f(sb.t,dt);if(sb.hold)g.position.y+=Math.sin(t*1.7)*.04-Math.sin(sb.t*1.7)*.04};SAILS.push(sb)};
const SHEEP=[];const _sheep=window.sheep; // 羊：在羊圈里慢慢绕圈；能停下、能被骑走
if(_sheep)sheep=function(x,y,z,s=1){const n0=CUR.children.length;_sheep.apply(this,arguments);const g=CUR.children.slice(n0).find(o=>o.isGroup);A.pop();
 const sh={g,cx:x,cz:z,y,ph:Math.random()*6,t:0,hold:0,ridden:false,hopT:0};SHEEP.push(sh);
 A.push((t,dt)=>{if(sh.ridden)return;if(sh.nap){g.position.set(x,sh.y-.12*s+Math.sin(t*1.6)*.008,z);g.rotation.y=.5;return}/* 睡着：趴在原地，肚子一起一伏 */if(sh.hold>0)sh.hold-=dt;else sh.t+=dt;const a=sh.t*.3+sh.ph,vx=-Math.sin(a)*.3,vz=Math.cos(a)*.22;
  const hp=sh.hopT>0?(sh.hopT-=dt,Math.sin(Math.max(0,sh.hopT)/.5*PI)*.18):0;
  g.position.set(sh.cx+Math.cos(a)*.3,sh.y+(sh.hold>0?0:Math.abs(Math.sin(t*5+sh.ph))*.03)+hp,sh.cz+Math.sin(a)*.22);if(sh.hold<=0)g.rotation.y=Math.atan2(-vz,vx)})};
let FER=null;const _ferris=window.ferris; // 摩天轮：记下转轮和 12 个轿厢；能停下来上人，坐着时转快一点
if(_ferris)ferris=function(...a){const n0=CUR.children.length;_ferris.apply(this,a);const g=CUR.children.slice(n0).find(o=>o.isGroup);if(!g)return;
 const W=g.children.find(c=>c.isGroup&&c.position.y>1),cabs=W?W.children.filter(c=>c.isGroup).map(pv=>pv.children.find(c=>c.isGroup)).filter(Boolean):[];
 const f=A[A.length-1];FER={g,W,cabs,hold:false,speed:1,cab:null,turned:0,top:false};
 A[A.length-1]=(t,dt)=>{if(FER.hold)return;const w0=W.rotation.z;f(t,(dt||0)*FER.speed);FER.turned+=W.rotation.z-w0}};
// 小地图要画的树和不能互动的地标：顺手记下位置
const MAPP=[];
for(const n of ['pine','roundTree','acacia','palm','cactus','volcano','windmill','carousel','fountain','rainTree','coldStore','gazebo']){const f=window[n];if(typeof f!=='function')continue;
 window[n]=function(...a){const n0=CUR.children.length,r=f.apply(this,a),g=CUR.children[n0];if(g)MAPP.push({n,x:a[0],z:a[2],s:typeof a[3]==='number'&&!['volcano','windmill'].includes(n)?a[3]:1,g});return r}}
// 交互点：INTERACT_DEFS（src/walk/interact-defs.js）里登记的道具函数被地块代码调用时，记下位置、朝向和它造出来的东西
const PTS=[],ptN={},DEFS=window.INTERACT_DEFS||{};
for(const name of new Set(Object.keys(DEFS).map(k=>k.split(':').pop()))){const def=DEFS[B.id+':'+name]||DEFS[name],f=window[name];if(!def||typeof f!=='function')continue;
 window[name]=function(...a){const n0=CUR.children.length,r=f.apply(this,a),objs=CUR.children.slice(n0),g=objs.find(o=>o.isGroup)||null;
  let i=0;while(i<a.length-2&&!(typeof a[i]==='number'&&typeof a[i+1]==='number'&&typeof a[i+2]==='number'))i++; // 没有自己的组（烘焙进大网格的番茄苗、花坛）就用参数里的坐标
  const n=ptN[name]||0;ptN[name]=n+1;
  PTS.push({name,def,key:`${B.id}:${name}#${n}`,g,objs,x:g?g.position.x:a[i],y:g?g.position.y:a[i+1],z:g?g.position.z:a[i+2],ry:g?g.rotation.y:0});return r}}

/* ---------- 场景（同 view.js） ---------- */
const canvas=document.getElementById('cv');
const rend=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
rend.setPixelRatio(Math.min(devicePixelRatio,2));rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),L=LIGHT[B.id];
S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
CUR=new THREE.Group();S.add(CUR);A=[];for(const k in H)delete H[k];used.clear();R=rng(11+BI*97);
if(window.styleBiome)styleBiome(B.id);
const sc=c=>window.styleColor?styleColor(c):c;
document.body.style.setProperty('--s1',sc(B.s1));document.body.style.setProperty('--s2',sc(B.s2));
BUILD[B.id]();
const SHEEP_IN=Q.has('sheep')&&typeof sheep==='function';if(SHEEP_IN)sheep(0,.25,0); // 骑着羊从别的地块过来：先造一只，出生后接到主角身下
if(window.styleScene)styleScene(S);
const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(fit);
const N=FITN,C0=(N-1)/2,cellC=x=>Math.round(x+C0)-C0;

/* ---------- 让路（第一步）：可移走的小东西 ---------- */
// 门：五块地平行，每块地一扇门（进门选去哪块地 / 回星球）。SIDE＝陆地门放在地块哪一侧（只是选址，好进出、镜头看得见），海岛的门是海面上的漩涡，峡谷的门藏在瀑布后面，平原的门是冻库的门，城的门是地铁口
const SIDE={forest:[-1,0]}; // 门落在 -SIDE 方向的边上
// 只动「没占格子」的小东西（树、石头、蘑菇、花），建筑都占了格子不会动
const RM=[];// 候选：门选好后，门口和门前那条路上的会被移走
{const keep=new Set();NH_ALL.forEach(n=>keep.add(n.g));
 PTS.forEach(p=>{if(p.def.verb&&p.def.verb!=='poke')p.objs.forEach(o=>keep.add(o))}); // 能交互的（长椅、宝箱、建筑…）不让路；拨弄的小蘑菇照常可以被清掉if(BOAT)keep.add(BOAT.g);if(TRAIN)TRAIN.all.forEach(o=>keep.add(o));CLOUDS.forEach(c=>keep.add(c.g));
 const hash=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
 const bb=new THREE.Box3(),sz=new THREE.Vector3();S.updateMatrixWorld(true);let n=0;
 for(const o of CUR.children.slice()){if(TER.has(o)||keep.has(o))continue;bb.setFromObject(o);if(bb.isEmpty())continue;bb.getSize(sz);
  if(sz.x>1.7||sz.z>1.7||sz.y>2.5||bb.min.y>1.8)continue; // 大松树树冠也有 1.3 宽
  if(o.userData.walkFloor||sz.y<.15||(sz.x<.12&&sz.z<.12))continue; // 扁的（桥板、栏杆、地砖）和细杆子不算：它们是路的一部分，也不怎么挡人
  const x=(bb.min.x+bb.max.x)/2,z=(bb.min.z+bb.max.z)/2;if(used.has(key(cellC(x),cellC(z))))continue;
  let rm=false;
  if(B.id!=='forest'&&sz.y<.45&&sz.x<.55&&sz.z<.55&&hash(x+3,z)<.5)rm=true; // 挡脚的小石头小蘑菇少一半（森林的位置都是排好的，不删）
  if(rm){CUR.remove(o);n++}else RM.push({o,x,z})}
 if(DEBUG)console.log('[walk] 让路移走',n)}

/* ---------- 找出会动的东西（火车、车流、摩天轮…）：先空跑 8 秒动画，位置变了的不算障碍 ---------- */
const EX=new Set();NH_ALL.forEach(n=>n.g.traverse(o=>EX.add(o)));
if(BOAT)BOAT.g.traverse(o=>EX.add(o));
const cand=[];
CUR.traverse(m=>{if(!m.isMesh||TER.has(m)||EX.has(m)||m.userData.noBlock)return;const mt=m.material;
 if(mt.isShaderMaterial||mt.transparent||mt.visible===false)return;cand.push(m)});
const ctr=m=>{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();return g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld)};
S.updateMatrixWorld(true);
const c0=cand.map(ctr),moved=new Float32Array(cand.length);
let T=0;
for(let f=1;f<=240;f++){T+=1/30;for(const a of A)a(T,1/30);
 if(f%60===0){S.updateMatrixWorld(true);cand.forEach((m,k)=>{moved[k]=Math.max(moved[k],ctr(m).distanceTo(c0[k]))})}}
const stat=cand.filter((m,k)=>moved[k]<.2);

/* ---------- 撒点扫描成网格 ---------- */
const RES=8,ORG=-(N/2+1),GW=(N+2)*RES,NB=8,BIN=.04,YMIN=-2;
const gi=x=>Math.floor((x-ORG)*RES),gx=i=>ORG+(i+.5)/RES,id=(i,j)=>j*GW+i,kx=k=>gx(k%GW),kz=k=>gx(k/GW|0);
const cellAt=(x,z)=>cell(cellC(x),cellC(z));
const ground=new Float32Array(GW*GW).fill(NaN),wlv=new Float32Array(GW*GW).fill(NaN),lava=new Uint8Array(GW*GW);
for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const c=cellAt(gx(i),gx(j));if(!c)continue;const k=id(i,j);
 if(c.lava)lava[k]=1;else if(c.water!=null)wlv[k]=c.water;else ground[k]=c.h}
const STEP=.46; // 能迈上去的高度：台阶 0.25、桥头 0.32、峡谷台地 0.45 能上（高的会蹦一下），0.5 的悬崖不行
const offs=r=>{const o=[],rr=Math.ceil(r*RES);for(let dj=-rr;dj<=rr;dj++)for(let di=-rr;di<=rr;di++)if(Math.hypot(di,dj)<=r*RES+.01)o.push([di,dj]);return o};
function clearance(ok1,hs,r){const out=new Uint8Array(GW*GW),O=offs(r);
 for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const k=id(i,j);if(!ok1(k))continue;let ok=true;
  for(const [di,dj] of O){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GW||jj>=GW){ok=false;break}const q=id(ii,jj);if(!ok1(q)||(hs&&!(Math.abs(hs[q]-hs[k])<=STEP))){ok=false;break}}
  out[k]=ok?1:0}return out}
let bits;
const va=new THREE.Vector3(),vb=new THREE.Vector3(),vc=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3(),nn=new THREE.Vector3();
const hasBin=(k,y0,y1)=>{let b0=Math.max(0,Math.floor((y0-YMIN)/BIN)),b1=Math.min(NB*32-1,Math.floor((y1-YMIN)/BIN));
 for(let b=b0;b<=b1;b++)if(bits[k*NB+(b>>5)]&(1<<(b&31)))return true;return false};
// 扫一遍：返回地面高度 FL（NaN = 不能站）和能站 ST（半径 0.16）。挡路只看「脚边」：离地 0.11~0.2（树冠底下能钻，花草不挡）
function scan(list){const floorC=new Float32Array(GW*GW).fill(-Infinity);bits=new Uint32Array(GW*GW*NB);
 const put=(x,y,z,up,any)=>{const i=gi(x),j=gi(z);if(i<0||j<0||i>=GW||j>=GW)return;const k=id(i,j);
  if(up){const gr=ground[k],w=wlv[k];if(any||(gr===gr&&y>=gr-.02&&y<=gr+.14)||(w===w&&y>=w-.05&&y<=w+1))floorC[k]=Math.max(floorC[k],y)} // any：标了 walkFloor 的（台阶），多高都算地面
  const b=Math.floor((y-YMIN)/BIN);if(b<0||b>=NB*32)return;bits[k*NB+(b>>5)]|=1<<(b&31)};
 for(const m of list){const g=m.geometry,P=g.attributes.position,I=g.index,mw=m.matrixWorld,n=I?I.count:P.count,any=!!m.userData.walkFloor;
  for(let t=0;t<n;t+=3){
   const ia=I?I.getX(t):t,ib=I?I.getX(t+1):t+1,ic=I?I.getX(t+2):t+2;
   va.fromBufferAttribute(P,ia).applyMatrix4(mw);vb.fromBufferAttribute(P,ib).applyMatrix4(mw);vc.fromBufferAttribute(P,ic).applyMatrix4(mw);
   if(Math.min(va.y,vb.y,vc.y)>6)continue;
   e1.subVectors(vb,va);e2.subVectors(vc,va);nn.crossVectors(e1,e2);const len=nn.length();if(len<1e-9)continue;
   const up=nn.y/len>.7,ed=Math.max(e1.length(),e2.length(),va.distanceTo(vc),vb.distanceTo(vc)),s=Math.max(1,Math.ceil(ed/.07));
   for(let a=0;a<=s;a++)for(let b=0;a+b<=s;b++){const u=a/s,v=b/s;put(va.x+e1.x*u+e2.x*v,va.y+e1.y*u+e2.y*v,va.z+e1.z*u+e2.z*v,up,any)}}}
 const FL=new Float32Array(GW*GW).fill(NaN);
 for(let k=0;k<GW*GW;k++){if(lava[k])continue;let f=ground[k];if(floorC[k]>-Infinity)f=f===f?Math.max(f,floorC[k]):floorC[k];
  if(f!==f)continue;if(hasBin(k,f+.11,f+.2))continue;FL[k]=f}
 return{FL,ST:clearance(k=>FL[k]===FL[k],FL,.13)}} // 人的身宽半径 0.13：番茄垄、树之间的窄缝也能钻过去
const at=(x,z)=>{const i=gi(x),j=gi(z);return i<0||j<0||i>=GW||j>=GW?-1:id(i,j)};
// 连通块编号（只算能互相走到的格子）
function comps(ST,FL){const c=new Int32Array(GW*GW).fill(-1),sizes=[];
 for(let s0=0;s0<GW*GW;s0++){if(!ST[s0]||c[s0]>=0)continue;const ci=sizes.length;let n=0;const q=[s0];c[s0]=ci;
  while(q.length){const k=q.pop();n++;const i=k%GW,j=k/GW|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GW||jj>=GW)continue;const kk=id(ii,jj);if(c[kk]<0&&ST[kk]&&Math.abs(FL[kk]-FL[k])<=STEP){c[kk]=ci;q.push(kk)}}}
  sizes.push(n)}return{c,sizes}}

/* ---------- 选门的位置 ---------- */
// 先假装可移走的小东西都不在，扫一遍：在最大的连通区域里，找最靠那一侧边、又最居中的平地，门前门后都要站得下
const RMmesh=new Set();RM.forEach(r=>r.o.traverse(m=>RMmesh.add(m)));
let gateK=-1,gateN=null,gatePath=[];
if(B.id!=='island'&&B.id!=='desert'&&B.id!=='plains'&&B.id!=='town'){const [sx,sz]=SIDE[B.id]||[1,0],nx=-sx,nz=-sz;gateN=[nx,nz];
 const P0=scan(stat.filter(m=>!RMmesh.has(m))),{c,sizes}=comps(P0.ST,P0.FL),main=sizes.indexOf(Math.max(...sizes));
 const okP=(x,z,f)=>{const k=at(x,z);return k>=0&&c[k]===main&&Math.abs(P0.FL[k]-f)<.13};
 const GP=B.id==='forest'&&window.FOREST_PLAN?FOREST_PLAN.gate:null; // 森林的门位置是布局里定好的
 let bs=-1e9;
 for(let k=0;k<GW*GW;k++){if(c[k]!==main||ground[k]!==ground[k])continue;const x=kx(k),z=kz(k),f=P0.FL[k];
  const s1=GP?-Math.hypot(x-GP[0],z-GP[1]):x*nx+z*nz-Math.abs(x*nz-z*nx)*.6;if(s1<=bs)continue;
  let ok=true;for(const t of [-.4,0,.4])for(const w of [-.45,0,.45]){if(!okP(x+nz*t-nx*w,z-nx*t-nz*w,f)){ok=false;break}}
  if(ok){bs=s1;gateK=k}}
 if(gateK>=0){// 门到地块中间的一条路（门口 1.3 内 + 这条路两侧 0.55 内的小东西会被移走）
  let ck=-1,cd=1e9;for(let k=0;k<GW*GW;k++){if(c[k]!==main)continue;const d=Math.hypot(kx(k),kz(k));if(d<cd){cd=d;ck=k}}
  const p=astar({ok:P0.ST,fl:P0.FL},gateK,ck,null)||[];let len=0,px0=kx(gateK),pz0=kz(gateK);
  for(const k of p){len+=Math.hypot(kx(k)-px0,kz(k)-pz0);px0=kx(k);pz0=kz(k);if(len>4)break;gatePath.push([px0,pz0])}
  const gx0=kx(gateK),gz0=kz(gateK),cdx=Math.SQRT1_2,cdz=Math.SQRT1_2; // 默认镜头在 (+x,+z) 那一侧
  const segD=(x,z,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz)));return Math.hypot(x-ax-vx*t,z-az-vz*t)};
  let n=0;for(const r of RM){const near=Math.hypot(r.x-gx0,r.z-gz0)<1.3||segD(r.x,r.z,gx0,gz0,gx0+cdx*2,gz0+cdz*2)<.8||gatePath.some(([x,z])=>Math.hypot(r.x-x,r.z-z)<.55);if(near){CUR.remove(r.o);r.gone=true;n++}} // 门口、挡在门和镜头之间的、门前那条路
  if(DEBUG)console.log('[walk] 门口让路移走',n,'门',kx(gateK),kz(gateK))}}
// 正式扫描（移走的东西不算）
const gone=new Set();RM.forEach(r=>{if(r.gone)r.o.traverse(m=>gone.add(m))});
const {FL,ST}=scan(stat.filter(m=>!gone.has(m)));
// 会转的道具（旋转木马）被「动过的不挡路」漏掉：按登记表里的 block 半径补上
for(const p of PTS){const r=p.def.block;if(!r)continue;const i0=gi(p.x),j0=gi(p.z);for(const [di,dj] of offs(r+.13)){const i=i0+di,j=j0+dj;if(i>=0&&j>=0&&i<GW&&j<GW)ST[id(i,j)]=0}}
for(let i=PTS.length-1;i>=0;i--){const p=PTS[i];if(!p.def.verb||(p.g&&!p.g.parent))PTS.splice(i,1)} // 只挡路的、被让路移走的，不算交互点
// 抹掉「小坑」：空心建筑（灯塔筒里）、被围死的缝 —— 太小的连通块不算能站，免得船靠岸 / 下车 / 起身时被放进去出不来
const POCKET=24; // 格数（1 格 = 1/8 × 1/8），24 格 ≈ 0.6 × 0.6
{const c0=comps(ST,FL);let n=0;for(let k=0;k<GW*GW;k++)if(ST[k]&&c0.sizes[c0.c[k]]<POCKET){ST[k]=0;n++}if(DEBUG)console.log('[walk] 抹掉小坑格子',n)}
const BW=k=>{const w=wlv[k];return w===w&&!hasBin(k,w+.02,w+.6)};
const BST=BOAT?clearance(BW,null,.32):new Uint8Array(GW*GW); // 船能去：水面以上 0.6 内没东西，船身半径 0.32
const LAND={ok:ST,fl:FL},SEA={ok:BST,fl:null};
const CP=comps(ST,FL),MAIN=CP.sizes.indexOf(Math.max(...CP.sizes)); // 主区域：最大的一块连通地面，出生点只放这里

if(DEBUG){const pts=[],cols=[];for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const k=id(i,j),f=FL[k];
  if(f===f){pts.push(gx(i),f+.03,gx(j));cols.push(...(ST[k]?[.2,.9,.3]:[1,.3,.2]))}else if(BST[k]&&(i+j)%2===0){pts.push(gx(i),wlv[k]+.03,gx(j));cols.push(.2,.4,1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 S.add(new THREE.Points(g,new THREE.PointsMaterial({size:3,vertexColors:true,sizeAttenuation:false})));console.log('[walk] static meshes',stat.length,'/',cand.length,'moving',cand.length-stat.length)}

function nearestIn(Gd,x,z,maxR=3){const i0=gi(x),j0=gi(z);let best=-1,bd=1e9;
 for(let r=0;r<=maxR*RES&&best<0;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=i0+di,j=j0+dj;if(i<0||j<0||i>=GW||j>=GW)continue;const k=id(i,j);if(!Gd.ok[k])continue;const d=Math.hypot(di,dj);if(d<bd){bd=d;best=k}}
 return best}

/* ---------- 传送门：每块地一扇，造型各不相同（不挂名牌，进门才选去哪） ---------- */
const GATES=[];
const BM=c=>new THREE.MeshBasicMaterial({color:c});
const halfArc=(r,t)=>new THREE.TorusGeometry(r,t,8,24,PI); // 半圆拱：从 +x 绕到 -x
// 门洞里那层发光的膜（陆地门共用）
function portalDisc(g,col,y,r){const ring=mk(new THREE.TorusGeometry(r,.035,8,28),'',{p:[0,y,0],to:g,ol:false,mat:BM(col)});
 const disc=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));disc.position.set(0,y,0);g.add(disc);
 A.push(t=>{ring.rotation.z=t*1.5;disc.material.opacity=.25+Math.sin(t*3)*.12;ring.scale.setScalar(1+Math.sin(t*3)*.04)})}
const GATE_LOOK={
 // 情绪森林：两棵树弯成拱门，顶上一团树冠，脚边两朵小蘑菇
 forest(g,col){const bark='#8a5530';[-.5,.5].forEach(x=>mk(G.cyl(.065,.09,.85,7),bark,{p:[x,.42,0],r:[0,0,-Math.sign(x)*.06],to:g}));
  mk(halfArc(.5,.07),bark,{p:[0,.82,0],to:g});
  [[0,1.4,0,.32],[-.36,1.26,.05,.26],[.38,1.25,-.05,.27],[-.58,1.0,0,.2],[.59,.98,.03,.2],[0,1.2,.18,.2]].forEach(([x,y,z,r],i)=>mk(G.ico(r,0),i%2?'#6cc35a':'#4fae4c',{p:[x,y,z],to:g}));
  [-.66,.68].forEach((x,i)=>{mk(G.cyl(.025,.03,.09,6),'#f5e9d3',{p:[x,.045,.12],to:g});mk(G.sph(.065,8,5),i?'#ffd23f':'#e2476b',{p:[x,.1,.12],s:[1,.55,1],to:g})});
  portalDisc(g,col,.62,.4)}
};
function gate(x,y,z,nx,nz,col){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(nx,nz);S.add(g);
 (GATE_LOOK[B.id]||GATE_LOOK.forest)(g,col);
 const G1={x,z,nx,nz,armed:false,g};GATES.push(G1);return G1}
// 正念海岛：海面上的漩涡。只能坐船进：靠近被吸进去、原地打转，然后弹出选地块卡
// river：河里的，小一点、贴着河道；船只朝河里（nx,nz 的反方向）出来，不会转到岸上
// 高低跟着水面一起起伏（和 core.js 里水面同一条公式），不然水会盖过漩涡
function whirlpool(x,y,z,nx,nz,river){const g=new THREE.Group();g.position.set(x,y,z);if(river)g.scale.setScalar(.88);S.add(g);
 const W=new THREE.Group();g.add(W);
 const rings=(river?[[.95,.78,'#a9e6d3',.6],[.78,.6,'#74cbb4',.8],[.6,.42,'#4bb09a',.9],[.42,.24,'#2f8c7b',.95],[.24,0,'#1d655b',1]]
  :[[.95,.78,'#bff3ff',.55],[.78,.6,'#5cd3f0',.75],[.6,.42,'#2fa6e6',.85],[.42,.24,'#1f6fb8',.92],[.24,0,'#163f7a',1]]).map(([ro,ri,c,op],i)=>{
  const m=new THREE.Mesh(new THREE.RingGeometry(ri,ro,40,1),new THREE.MeshBasicMaterial({color:river?c:sc(c),transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-PI/2;m.position.y=.012-i*.004;W.add(m);return m});
 // 白色浪沫：沿螺旋排开的小弧，一起转
 const foam=new THREE.Group();g.add(foam);const fm=new THREE.MeshBasicMaterial({color:'#ffffff'});
 for(let arm=0;arm<3;arm++)for(let i=0;i<7;i++){const k=i/7,a=arm*PI*2/3+k*2.6,r=.9-k*.72,f=new THREE.Mesh(new THREE.BoxGeometry(.13*(1-k*.5),.012,.035),fm);
  f.position.set(Math.cos(a)*r,.03,Math.sin(a)*r);f.rotation.y=-a-PI/2;foam.add(f)}
 const halo=new THREE.Mesh(new THREE.RingGeometry(.98,1.1,48,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false}));halo.rotation.x=-PI/2;halo.position.y=.01;g.add(halo);
 A.push((t)=>{g.position.y=y+.01+Math.sin(t*1.6)*.025;rings.forEach((m,i)=>m.rotation.z=t*(.6+i*.5));foam.rotation.y=-t*1.6;const k=(t*.6)%1;halo.scale.setScalar(1+k*(river?.1:.35));halo.material.opacity=.55*(1-k)});
 const G1={x,z,nx,nz,armed:false,g,whirl:true,river};GATES.push(G1);return G1}
const sea0=BOAT?nearestIn(SEA,BOAT.g.position.x,BOAT.g.position.z,2):-1;
if(B.id==='island'&&BOAT&&sea0>=0){// 漩涡放在默认镜头那一侧（+x +z）的开阔海面，船从码头开得过去
 let wk=-1;for(const [tx,tz] of [...(window.ISLAND_PLAN?[ISLAND_PLAN.gate]:[]),[4.2,3.4],[3.4,4.2],[4.8,2.4],[2.4,4.8],[5.2,1],[1,5.2]]){const k=nearestIn(SEA,tx,tz,1.5);if(k<0)continue;
  let open=true;for(const [di,dj] of offs(.75)){const q=k+dj*GW+di;if(q<0||q>=BST.length||!BST[q]){open=false;break}}if(!open)continue;
  if(astar(SEA,sea0,k,null)){wk=k;break}}
 if(wk>=0){const x=kx(wk),z=kz(wk),l=Math.hypot(x,z)||1;whirlpool(x,wlv[wk]+.005,z,x/l,z/l)}else console.warn('[walk] 海岛漩涡找不到位置')}
else if(B.id==='desert'&&BOAT&&window.DESERT_PLAN){// 峡谷：门藏在瀑布后面，坐皮艇撞进水帘就传送。复用漩涡那一套状态（whirl），只是动作换成直着冲进去 / 冲出来
 const [x,z,nx,nz]=DESERT_PLAN.gate,g=CUR.children.find(o=>o.userData.fall);if(g)GATES.push({x,z,nx,nz,armed:false,g,whirl:true,river:true,fall:g.userData.fall,key:'desert:waterfall'})}
else if(B.id==='plains'&&window.PLAINS_PLAN){// 平原：门是番茄冻库的门。走近门自己推开，走到门口就传送
 const [x,z]=PLAINS_PLAN.cold,g=CUR.children.find(o=>o.userData.cold);if(g)GATES.push({x,z:z+1,nx:0,nz:-1,armed:false,g,cold:g.userData.cold,key:'plains:coldStore'})}
else if(B.id==='town'&&window.TOWN_PLAN){// 城：门是地铁口。顺着楼梯往下走，走到透光的地方就传送
 const [x0,z0,x1,z1]=TOWN_PLAN.metro,g=CUR.children.find(o=>o.userData.metro);if(g)GATES.push({x:x0+.75,z:(z0+z1)/2,nx:-1,nz:0,armed:false,g,metro:true,key:'town:metro'})}
else if(gateK>=0)gate(kx(gateK),FL[gateK],kz(gateK),gateN[0],gateN[1],sc(B.acc));

/* ---------- 主角出生 ---------- */
// 从星球页进来（没有 from）：生在地块中间的空地；从别的地块传送过来：生在门口（海岛＝坐着船从漩涡里转出来）
let mode='walk',sp0=-1,whirl=null;
const fromGate=FROM&&GATES[0];
if(fromGate&&fromGate.whirl&&BOAT){mode='boat';whirl={g:fromGate,ph:'out',t:0,r:.05,a:0}}
else if(fromGate)sp0=nearestIn(LAND,fromGate.x-fromGate.nx*(fromGate.metro?1.7:1.3),fromGate.z-fromGate.nz*1.3);
{const PL={island:window.ISLAND_PLAN,plains:window.PLAINS_PLAN,town:window.TOWN_PLAN}[B.id];if(sp0<0&&PL)sp0=nearestIn(LAND,...PL.spawn,1)} // 海岛、平原、城的出生点是布局里定好的
if(sp0<0){// 离中心近、周围 1 格内空地多的地方（别一出生就埋在树林里）
 let bd=-1e9;for(let j=0;j<GW;j+=2)for(let i=0;i<GW;i+=2){const k=id(i,j);if(!ST[k]||ground[k]!==ground[k]||CP.c[k]!==MAIN)continue;let open=0;
  if(NH_ALL.some(n=>Math.hypot(n.g.position.x-gx(i),n.g.position.z-gx(j))<.75))continue; // 别贴着别的脑花出生
  for(let dj=-RES;dj<=RES;dj+=2)for(let di=-RES;di<=RES;di+=2){const ii=i+di,jj=j+dj;if(ii>=0&&jj>=0&&ii<GW&&jj<GW&&ST[id(ii,jj)])open++}
  const s1=open-Math.hypot(gx(i),gx(j))*3;if(s1>bd){bd=s1;sp0=k}}}
const NPC=NH_ALL.slice();
let px=kx(sp0),pz=kz(sp0),py=FL[sp0];
let bx=0,bz=0,bvx=0,bvz=0,bhd=0; // 小船
if(BOAT){bx=BOAT.g.position.x;bz=BOAT.g.position.z;bhd=BOAT.g.rotation.y;
 if(whirl){bx=whirl.g.x;bz=whirl.g.z;if(whirl.g.fall){bx+=whirl.g.nx*1.1;bhd=Math.atan2(-whirl.g.nx,-whirl.g.nz)}px=bx;pz=bz;py=.1;whirl.g.armed=false}}
naohua(px,py,pz,PI/4,{act:'idle',s:1.08,cloth:PROFILE.cloth()}); // 衣服颜色是开场捏脑花时选的（src/profile.js）
const me=NH_ALL[NH_ALL.length-1],armL=me.b.children[1],armR=me.b.children[2];me.isMe=true;
// 被挡住时透出剪影。顺序：场景 → 剪影(5，只在比场景深处画) → 脑花本体(10，盖掉没被挡的部分)
const XR=new THREE.MeshBasicMaterial({color:'#f0a3c0',depthFunc:THREE.GreaterDepth,depthWrite:false});
const XM=[];me.g.traverse(o=>{if(o.isMesh)XM.push(o)});
const XP=[];XM.forEach(o=>{o.renderOrder=10;if(o.material===NH.mat){const x=new THREE.Mesh(o.geometry,XR);x.renderOrder=5;o.add(x);XP.push(x)}});
// 剪影三种状态：平时＝被挡住的部分显示粉色；坐车＝不显示（身子藏在车厢里只露头）；坐车进山洞＝整个变成粉色剪影，盖在一切上面
let xrState='';function xray(st){if(st===xrState)return;xrState=st;XR.visible=st!=='hide';XR.depthFunc=st==='all'?THREE.AlwaysDepth:THREE.GreaterDepth;XP.forEach(x=>x.renderOrder=st==='all'?20:5)}
const ring=new THREE.Mesh(new THREE.RingGeometry(.2,.26,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false}));S.add(ring);

/* ---------- 镜头：固定斜俯视（沙盘感），只能 90° 一档地转；坐下/坐车推近、观景拉远 ---------- */
const cam=new THREE.OrthographicCamera(-1,1,1,-1,-60,120),HALF=3.4;
const CAM0={},th0=CAM0[B.id]!=null?CAM0[B.id]:PI/4; // 每块地的默认朝向，不写＝从东南看
cam.position.set(px+Math.sin(th0)*14.1,py+9,pz+Math.cos(th0)*14.1);
const C=new THREE.OrbitControls(cam,canvas);
Object.assign(C,{enablePan:false,enableRotate:false,enableDamping:true,dampingFactor:.1,minZoom:.6,maxZoom:1.7}); // 不能自由转，滚轮/双指只缩放
C.target.set(px,py+.3,pz);C.update();
const size=()=>{const w=innerWidth,h=innerHeight;rend.setSize(w,h,false);const as=w/h,hh=HALF*Math.max(1,.75/as);Object.assign(cam,{top:hh,bottom:-hh,left:-hh*as,right:hh*as});cam.updateProjectionMatrix()};
size();addEventListener('resize',size);
// 平时的镜头两档：近景（默认，更沉浸，找路靠右上角小地图）/ 远景（原来的沙盘视角）。右上角按钮或 C 键切换，记住选择
const OVER={near:{zoom:1.2,phi:1.02},far:{zoom:.8,phi:.95}};let camNear=localStorage.getItem('floatlands-cam')!=='far';
const CAMP={get over(){const o=OVER[camNear?'near':'far'];return camNear&&innerWidth<innerHeight?{zoom:1.12,phi:o.phi}:o}, // 竖屏手机本来就窄，近景收一点
 get ferris(){return{zoom:Math.min(.5,this.tower.zoom*.86),phi:.9}},get tower(){const hh=HALF*Math.max(1,.75*innerHeight/innerWidth);return{zoom:Math.min(.58,hh*innerWidth/innerHeight/9.8,hh/6.6),phi:.8}}, // 灯塔顶上：横竖屏都要装得下三座岛
 breath:{zoom:1.02,phi:1.05}, // 沙滩伞下：人和灯塔都在画面里
 rest:{zoom:1.85,phi:1.08},soak:{zoom:1.45,phi:1},vista:{zoom:.58,phi:.86},ride:{zoom:1.45,phi:1.05},focus:{zoom:1.8,phi:1.08}}; // over 平时（离垂直 54°）· rest 坐下推近 · vista 观景拉远 · ride 坐火车推近（交互时临时接管，结束缓回）
let camTween=1.2,camOv=null,camTh=th0,leadX=0,leadZ=0; // camTh：四档朝向之一 = 45°+k·90°
const sph=new THREE.Spherical(),off=new THREE.Vector3(),cp=new THREE.Vector3();
const angTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const snapTh=t=>PI/4+Math.round((t-PI/4)/(PI/2))*PI/2;
function rotCam(dir){if(camOv==='vista'||camOv==='tower')return;camTh=snapTh(camTh)+dir*PI/2;used1()} // dir：+1 逆时针 / -1 顺时针
let camFocus=null; // 正在凑近看的地标：{p,zoom,th 凑近时的朝向,th0 原来的朝向}
/* 凑近看地标：镜头推近、对准人和地标之间；背对着镜头的地标会转到它正面那一档。关掉卡片后继续凑着看，一走动就拉回来 */
function focusOn(p){const th0=camFocus?camFocus.th0:camTh,th=Math.abs(angTo(th0,p.ry||0))<1.2?th0:snapTh(p.ry||0);
 camFocus={p,th,th0,zoom:Math.max(1.2,Math.min(1.8,3.6/Math.max(p.hgt||1,p.half*2)))};camSet('focus');camTh=th}
function focusEnd(){if(camOv!=='focus'){camFocus=null;return}const f=camFocus,turned=Math.abs(angTo(camTh,f.th))>.1;camFocus=null;const th=camTh;camSet(null);camTh=turned?th:f.th0}
const camSet=o=>{camOv=o;camTween=1.5;if(!o)camTh=snapTh(sph.theta)}; // 结束临时镜头：回到离当前最近的那一档
let heading=0,moveK=0; // 当前行进方向、快慢（0~1）
function camStep(dt){
 if(camFocus&&(camOv!=='focus'||(!viewing&&lockT<=0&&(spd>.15||hop||mode!=='walk'))))focusEnd();
 {const L=camNear&&!camOv&&!hop&&(mode==='walk'||mode==='boat')?.6*moveK:0,k=Math.min(1,dt*1.8);leadX+=(Math.sin(heading)*L-leadX)*k;leadZ+=(Math.cos(heading)*L-leadZ)*k} // 近景走路时镜头往前探一点，看得见前面的路
 const F=camFocus;if(F)cp.set(px+(F.p.x-px)*.65,F.p.y+Math.min(F.p.hgt||1,1.8)*.42,pz+(F.p.z-pz)*.65);else if(iAct&&iAct.look)cp.set(px+(iAct.look.x-px)*.5,py+.5,pz+(iAct.look.z-pz)*.5);else cp.set(px+leadX,(mode==='ferris'?ferBottom+(py-ferBottom)*.55:py)+.3,pz+leadZ);cp.sub(C.target).multiplyScalar(Math.min(1,dt*5));C.target.add(cp);cam.position.add(cp);
 off.subVectors(cam.position,C.target);sph.setFromVector3(off);
 const P=CAMP[camOv||'over'];
 if(camTween>0){camTween-=dt;const k=Math.min(1,dt*4);sph.phi+=(P.phi-sph.phi)*k;cam.zoom+=((F?F.zoom:P.zoom)-cam.zoom)*k;cam.updateProjectionMatrix()}
 if(camOv==='vista'||camOv==='tower')sph.theta+=dt*(camOv==='tower'?.12:.2); // 观景：慢慢环绕
 else sph.theta+=angTo(sph.theta,camTh)*Math.min(1,dt*6); // 转到当前那一档
 off.setFromSpherical(sph);cam.position.copy(C.target).add(off)}
for(const [id,d] of [['rotL',-1],['rotR',1]])document.getElementById(id).onclick=()=>{rotCam(d);canvas.focus()};

const camBtn=document.getElementById('camD');
function setNear(v){camNear=v;try{localStorage.setItem('floatlands-cam',v?'near':'far')}catch(e){}camBtn.setAttribute('aria-pressed',v);const s=v?'拉远看全景（C）':'拉近（C）';camBtn.title=s;camBtn.setAttribute('aria-label',s);if(!camOv)camTween=1.5}
setNear(camNear);camBtn.onclick=()=>{setNear(!camNear);canvas.focus()};

/* ---------- 输入：键盘 / 摇杆 / 点地面 ---------- */
const keys=new Set(),hint=document.getElementById('hint');let hinted=false;
const used1=()=>{coachEv('move');if(!hinted){hinted=true;setTimeout(()=>hint.classList.add('off'),1200)}};
addEventListener('keydown',e=>{if(viewing){if(e.key==='Escape')closeContent();return}if(picking){if(e.key==='Escape')closePick();return}
 if(e.key==='e'||e.key==='E'||e.key===' '){e.preventDefault();if(hot)doPt(hot);else if(!leaveBtn.hidden)doLeave();return}
 if(e.key==='Escape'&&(mode==='rest'||mode==='vista')){endAct();return}
 if((e.key==='c'||e.key==='C')&&!e.repeat&&!e.metaKey&&!e.ctrlKey){setNear(!camNear);return}
 if(e.key==='z'||e.key==='Z'){rotCam(-1);return}if(e.key==='x'||e.key==='X'){rotCam(1);return}
 const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);path=null;used1();e.preventDefault()}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
const joy=document.getElementById('joy'),knob=joy.firstElementChild;let jx=0,jz=0,jid=null;
const joyMove=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R0=r.width/2-10;
 let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>R0){dx*=R0/d;dy*=R0/d}
 knob.style.transform=`translate(${dx}px,${dy}px)`;jx=dx/R0;jz=dy/R0};
joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);joyMove(e);path=null;used1();e.stopPropagation()});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)joyMove(e)});
const joyEnd=e=>{if(e.pointerId!==jid)return;jid=null;jx=jz=0;knob.style.transform=''};
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
// 按住方向键期间锁定「前后左右」的参照方向：镜头慢慢转到身后时不会把人带着打转
const ctrlF=new THREE.Vector3(0,0,-1);
function inputDir(){const K=k=>keys.has(k);
 const fw=(K('w')||K('arrowup')?1:0)-(K('s')||K('arrowdown')?1:0),sd=(K('d')||K('arrowright')?1:0)-(K('a')||K('arrowleft')?1:0);
 if(!fw&&!sd&&!jx&&!jz){ctrlF.subVectors(C.target,cam.position);ctrlF.y=0;ctrlF.normalize();return[0,0,true]}
 const f=ctrlF,rx=-f.z,rz=f.x;let dx,dz;
 if(fw||sd){dx=f.x*fw+rx*sd;dz=f.z*fw+rz*sd;const l=Math.hypot(dx,dz);return[dx/l,dz/l,false]}
 dx=f.x*-jz+rx*jx;dz=f.z*-jz+rz*jx;const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l}return[dx,dz,false]}

// 寻路 A*（1/8 格，8 方向；陆地限高差；block 里的格子临时不能走＝别的脑花、火车占的地方）
function astar(Gd,s,g,block){if(s===g)return[g];const ok=Gd.ok,fl=Gd.fl,n=GW*GW,gs=new Float32Array(n).fill(Infinity),from=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
 const can=q=>ok[q]&&!(block&&block[q]);
 const heap=[],hv=k=>{const dx=Math.abs(k%GW-g%GW),dz=Math.abs((k/GW|0)-(g/GW|0));return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 gs[s]=0;push(s,hv(s));let it=0;
 while(heap.length&&it++<90000){const [,k]=pop();if(closed[k])continue;closed[k]=1;if(k===g)break;const i=k%GW,j=k/GW|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GW||jj>=GW)continue;const q=id(ii,jj);
   if(!can(q)||closed[q]||(fl&&Math.abs(fl[q]-fl[k])>STEP))continue;if(di&&dj&&(!can(id(i+di,j))||!can(id(i,j+dj))))continue;
   const ng=gs[k]+(di&&dj?1.414:1);if(ng<gs[q]){gs[q]=ng;from[q]=k;push(q,ng+hv(q))}}}
 if(from[g]<0)return null;const out=[];for(let k=g;k!==s;k=from[k])out.push(k);return out.reverse()}
function clear(Gd,x0,z0,x1,z1,block){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.02);let pf=Gd.fl?Gd.fl[at(x0,z0)]:0;
 for(let s=1;s<=n;s++){const k=at(x0+(x1-x0)*s/n,z0+(z1-z0)*s/n);if(k<0||!Gd.ok[k]||(block&&block[k]))return false;if(Gd.fl){if(Math.abs(Gd.fl[k]-pf)>STEP)return false;pf=Gd.fl[k]}}return true}

/* ---------- 会动的障碍：别的脑花 + 火车车厢（每节两个圆） ---------- */
const fwd=new THREE.Vector3();

function movers(){const out=[];for(const n of NPC)out.push([n.g.position.x,n.g.position.z,.25,n.g.position.y,n]);
 for(const m of (window.MOVERS||[]))out.push([m.g.position.x,m.g.position.z,m.r,m.g.position.y,m]); // 地块里自己走动的大家伙（峡谷大象）
 if(TRAIN)TRAIN.cars.forEach((c,k)=>{if(mode==='train'&&k===ride)return;fwd.set(0,0,1).applyQuaternion(c.quaternion);fwd.y=0;fwd.normalize();
  for(const s of [-.2,.2])out.push([c.position.x+fwd.x*s,c.position.z+fwd.z*s,.24,c.position.y])});
 return out}
const PR=.17; // 主角半径
// 撞上：新位置进了圈，而且比原来更靠近（已经贴着时往外走总是放行，不会卡死）
let ghostT=0; // >0：暂时能从伙伴 / 动物身边挤过去（防卡住的最后一招，火车不算）
const hitMover=(x,z,y,ox=1e9,oz=1e9)=>{for(const [mx,mz,r,my,who] of movers()){if(Math.abs(my-y)>=.45||(who&&ghostT>0))continue;const d=Math.hypot(mx-x,mz-z);if(d<r+PR&&d<Math.hypot(mx-ox,mz-oz)-1e-4)return true}return false};
function moverBlock(){const b=new Uint8Array(GW*GW);for(const [mx,mz,r,my] of movers()){if(Math.abs(my-py)>.45)continue;const O=offs(r+PR+.04),i0=gi(mx),j0=gi(mz);
 for(const [di,dj] of O){const i=i0+di,j=j0+dj;if(i>=0&&j>=0&&i<GW&&j<GW)b[id(i,j)]=1}}return b}
let path=null,goal=null,stuck=0;
function plan(Gd,x,z,gk){const s=nearestIn(Gd,x,z);if(s<0||gk<0)return null;
 const blk=Gd===LAND?moverBlock():null;if(blk){for(const [di,dj] of offs(.5)){const q=s+dj*GW+di;if(q>=0&&q<blk.length)blk[q]=0}blk[gk]=0} // 起点附近不封，免得一开始就被围住
 let p=astar(Gd,s,gk,blk);if(!p&&blk)p=astar(Gd,s,gk,null);if(!p)return null; // 绕不过去就先不绕，走近了再说
 const pts=p.map(k=>[kx(k),kz(k)]),out=[];let cx=x,cz=z,i=0;
 while(i<pts.length){let j=pts.length-1;while(j>i&&!clear(Gd,cx,cz,pts[j][0],pts[j][1],blk))j--;out.push(pts[j]);[cx,cz]=pts[j];i=j+1}
 return out}

/* ---------- 点击 ---------- */
const mark=new THREE.Mesh(new THREE.RingGeometry(.12,.2,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ffd166',transparent:true,opacity:0,depthWrite:false}));S.add(mark);let markT=9;
const showMark=(x,y,z,far)=>{mark.position.set(x,y+.03,z);mark.material.color.set(far?'#b8b0c4':'#ffd166');markT=0}; // far：点的地方走不到，只能走到最近处 → 灰色
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
const under=(o,g)=>{for(let q=o;q;q=q.parent)if(q===g)return true;return false};
const isBoat=o=>BOAT&&under(o,BOAT.g);
const trainCar=o=>TRAIN?TRAIN.cars.findIndex(c=>under(o,c)):-1;
const WLY=BOAT&&BOAT.k?wlv.find(v=>v===v):0; // 河面高度
let whirlTo=null; // 走路时点了漩涡：上船以后接着开过去
let down=null,landGoal=null,wantBoard=false,wantTrain=false,wantT=0,fellBack=false;
const touches=new Set();let multi=false;
canvas.addEventListener('pointerdown',e=>{touches.add(e.pointerId);if(touches.size>1)multi=true;down={x:e.clientX,y:e.clientY,t:performance.now()};canvas.focus()});
addEventListener('pointerup',e=>{touches.delete(e.pointerId);if(!touches.size)setTimeout(()=>multi=false,0)});addEventListener('pointercancel',e=>{touches.delete(e.pointerId);if(!touches.size)multi=false});
canvas.addEventListener('pointerup',e=>{if(!down)return;const down0=down,d=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;
 const sx=e.clientX-down0.x,sy=e.clientY-down0.y;if(!multi&&!picking&&!viewing&&Math.abs(sx)>50&&Math.abs(sx)>Math.abs(sy)*1.5){rotCam(sx>0?-1:1);return} // 左右滑：转 90°（手指往右拖＝场景往右转）
if(d>7||dt>450||hop||leaving||picking||viewing)return;
 if(mode==='rest'||mode==='vista'){endAct();return}
 mv.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(mv,cam);
 const hit=ray.intersectObjects([...CUR.children,...GATES.map(g=>g.g)],true).find(h=>h.object.isMesh&&!h.object.material.isShaderMaterial&&!(EX.has(h.object)&&!isBoat(h.object)));
 if(!hit){if(mode==='walk'){const tp=tapPt(e.clientX,e.clientY);if(tp&&goPt(tp))used1()}return} // 点在天上（细旗杆旁边）：也认屏幕附近的交互点
 const hg=GATES.find(g=>under(hit.object,g.g)||(g.whirl&&Math.abs(hit.point.y-g.g.position.y)<.08&&Math.hypot(hit.point.x-g.x,hit.point.z-g.z)<.85)); // 点了门 → 走进门（漩涡：点到盖在上面的水也算）
 const hx=hg?hg.x:hit.point.x,hz=hg?hg.z:hit.point.z;used1();landGoal=null;wantBoard=false;whirlTo=null;wantTrain=false;
 if(mode==='train'){if(trainStopped())getOff(nearestIn(LAND,hx,hz));return}
 if(mode==='ferris'){if(ferAtBottom())offFerris();return}
 if(mode==='walk'){
  const hp=PTS.find(p=>p.g&&under(hit.object,p.g))||(hg||isBoat(hit.object)||trainCar(hit.object)>0?null:tapPt(e.clientX,e.clientY)); // 点中交互道具的模型；没点中就看屏幕上 34px 内有没有交互点（小东西好点）
  if(hp&&goPt(hp))return;
  if(isBoat(hit.object))wantBoard=true;                       // 点了小船：走过去坐上
  let tx=hx,tz=hz;const ci=trainCar(hit.object);
  if(hg&&hg.whirl&&BOAT){wantBoard=true;whirlTo=hg;tx=bx;tz=bz} // 走路时点了漩涡：先去坐船
  if(ci>0){wantTrain=true;wantT=12;tx=TRAIN.cars[ci].position.x;tz=TRAIN.cars[ci].position.z} // 点了火车：走到那节车厢旁，等它停站坐上
  const g=nearestIn(LAND,tx,tz),old=path;path=null;walkTo(g);if(path)showMark(kx(goal),FL[goal],kz(goal),fellBack&&!wantTrain&&!wantBoard);else path=old}
 else{let onLand=nearestIn(LAND,hx,hz,.35)>=0,w=onLand?-1:nearestIn(SEA,hx,hz,.6);
  if(BOAT.k&&onLand&&TER.has(hit.object)&&hit.point.y<WLY+.06){const k=nearestIn(SEA,hx,hz,.6);if(k>=0){onLand=false;w=k}} // 窄水道里点到的就是水面
  if(BOAT.k&&!TER.has(hit.object)){const o=ray.ray.origin,d=ray.ray.direction,q=(WLY-o.y)/d.y,k=nearestIn(SEA,o.x+d.x*q,o.z+d.z*q,.4);if(k>=0){onLand=false;w=k}} // 点到藤帘、芦苇、树：认它后面的水面，不当成上岸
  // 点到的是陆地 → 上岸走过去；是水面 → 开过去
  if(w>=0){const p=plan(SEA,bx,bz,w);if(p){path=p;goal=w;showMark(kx(w),BOAT.k?wlv[w]+.04:.1,kz(w))}}
  else{const g=nearestIn(LAND,hx,hz);if(g<0)return;const w2=nearestIn(SEA,kx(g),kz(g),4);if(w2<0)return; // 点了岸上：先开到最近的岸边，再跳上岸走过去
   const p=plan(SEA,bx,bz,w2);if(!p)return;path=p;goal=w2;landGoal=g;showMark(kx(g),FL[g],kz(g))}}});

/* ---------- 移动 ---------- */
const SPD=2.1,BSPD=BOAT&&BOAT.k?BOAT.k.spd:2.6,BSEAT=BOAT&&BOAT.k?BOAT.k.seat:-.03;let spd=0,walkPh=0,hopY=0,hop=null,leaving=false,picking=false,boardArmT=0,ride=-1;
const okAt=(x,z,from)=>{const k=at(x,z);return k>=0&&ST[k]&&Math.abs(FL[k]-from)<=STEP};
// 船：目标点要有足够水面；船本来就停在贴边的位置（码头旁、岸边）时，往空水面挪也放行，免得出不了港
const okSea=(x,z)=>{const k=at(x,z);if(k<0)return false;if(BST[k])return true;const c=at(bx,bz);return c>=0&&!BST[c]&&BW(k)};
/* 皮艇在窄河里：想去的方向顶着岸，就偏一点顺着河走（优先偏向船头那边），不会卡在拐角。上岸靠点岸上或离开按钮 */
function riverDir(ux,uz){const ok=(x,z)=>okSea(bx+x*.2,bz+z*.2)&&okSea(bx+x*.45,bz+z*.45);if(ok(ux,uz))return[ux,uz];
 let best=null,bs=-9;for(const a of [.3,.6,.9,1.2,1.4])for(const s of [a,-a]){const c=Math.cos(s),n=Math.sin(s),x=ux*c-uz*n,z=ux*n+uz*c;if(!ok(x,z))continue;const v=c+.35*(x*Math.sin(bhd)+z*Math.cos(bhd));if(v>bs){bs=v;best=[x*Math.max(.5,c),z*Math.max(.5,c)]}}
 return best||[ux,uz]}
function followPath(x,z){if(!path)return[0,0];const [tx,tz]=path[0],l=Math.hypot(tx-x,tz-z);
 if(l<.1){path.shift();if(!path.length){path=null;arrive()}return[0,0]}
 const slow=mode==='boat'&&!BOAT.k,ease=path.length===1?slow?Math.min(1,l/1.5+.12):Math.min(1,l/.35+.25):1;return[(tx-x)/l*ease,(tz-z)/l*ease]}
let brakeT=0; // 海岛小船开到点的地方：收住，别再滑出去两格
function arrive(){if(mode==='boat'&&!BOAT.k)brakeT=.8;if(mode==='boat'&&landGoal!=null){const g=landGoal;landGoal=null;const k=landingNear(bx,bz,kx(g),kz(g));if(k>=0)jumpOut(k,g)}}
function startHop(x,y,z,then){hop={t:0,d:.42,x0:px,y0:py,z0:pz,x,y,z,then};me.face=Math.atan2(x-px,z-pz);path=null}
function walkTo(g){fellBack=false;if(g==null||g<0)return;let p=plan(LAND,px,pz,g);
 if(!p){const s=nearestIn(LAND,px,pz),pc=s>=0?CP.c[s]:-1;if(pc<0)return; // 点的地方走不到（悬崖上、田里…）→ 走到离那里最近、走得到的点
  const tx=kx(g),tz=kz(g);let bd=1e9,bk=-1;for(let k=0;k<GW*GW;k++){if(CP.c[k]!==pc)continue;const d=Math.hypot(kx(k)-tx,kz(k)-tz);if(d<bd){bd=d;bk=k}}
  if(bk<0)return;g=bk;p=plan(LAND,px,pz,g);fellBack=true}
 if(p){path=p;goal=g}}
function jumpOut(k,thenGoal){startHop(kx(k),FL[k],kz(k),()=>{mode='walk';boardArmT=1;bvx=bvz=0;walkTo(thenGoal)})}
// 船边能跳上岸的点：离船 1.1 以内、尽量朝着 (tx,tz)
function landingNear(x,z,tx,tz){let best=-1,bs=1e9;const O=offs(1.1),i0=gi(x),j0=gi(z),dl=Math.hypot(tx-x,tz-z)||1;
 for(const [di,dj] of O){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=GW||j>=GW)continue;const k=id(i,j);if(!ST[k])continue;
  const d=Math.hypot(di,dj)/RES,cos=(di*(tx-x)+dj*(tz-z))/RES/(d*dl||1),s1=d-cos*.6;if(d>.35&&s1<bs){bs=s1;best=k}}return best}
// 火车
const trainStopped=()=>!!TRAIN&&TRAIN.stopT>.15;
const RIDE_Y=k=>k>=5?.02:.13; // 坐进车厢里，只露出脑袋（客车车顶 0.465、货车车斗 0.275，脑花高 0.64）
function nearestCar(){let bk=-1,bd=1e9;TRAIN.cars.forEach((c,k)=>{if(!k)return;const d=Math.hypot(c.position.x-px,c.position.z-pz);if(Math.abs(c.position.y-py)<.5&&d<bd){bd=d;bk=k}});return[bk,bd]}
function boardBoat(){dropSheep();wantBoard=false;discover(BOATPT);const w=whirlTo;whirlTo=null;startHop(bx,BOAT.g.position.y+BSEAT,bz,()=>{mode='boat';bvx=bvz=0;if(w){const k=nearestIn(SEA,w.x,w.z,1);if(k>=0)path=plan(SEA,bx,bz,k),goal=k}})}
function boardTrain(k){dropSheep();TRAIN.hold=true;wantTrain=false;discover(TRAINPT);const c=TRAIN.cars[k],v=c.localToWorld(new THREE.Vector3(0,RIDE_Y(k),0));
 startHop(v.x,v.y,v.z,()=>{mode='train';ride=k;TRAIN.hold=false;camSet('ride')})}
function getOff(thenGoal){const c=TRAIN.cars[ride];let k=-1;fwd.set(0,0,1).applyQuaternion(c.quaternion);
 const cs=[.55,-.55].map(s=>nearestIn(LAND,c.position.x-fwd.z*s,c.position.z+fwd.x*s,1)).filter(q=>q>=0&&!hitMover(kx(q),kz(q),FL[q])).sort((a,b)=>FL[b]-FL[a]);if(cs.length)k=cs[0]; // 两边都能下就下到站台那边（站台高一点）
 if(k<0)k=nearestIn(LAND,c.position.x,c.position.z,1.5);if(k<0)return;
 TRAIN.hold=true;const r=ride;mode='walk';ride=-1;camSet(null);startHop(kx(k),FL[k],kz(k),()=>{TRAIN.hold=false;walkTo(thenGoal)});hop.y0=c.position.y+RIDE_Y(r)}
let blockedT=0;
/* 好生活之城的跑道：踩上去跑得快一点，脚后带一点小尘土；连着跑一会儿算发现 */
const RUNSPD=1.6,RUNW=.27,RUN=B.id==='town'&&window.TOWN_PLAN?(()=>{const P=TOWN_PLAN,m=new Uint8Array(GW*GW),L=townTrack(P.track).map((p,i,a)=>[p,a[(i+1)%a.length]]).concat([P.spur]);
 for(let k=0;k<GW*GW;k++){const x=kx(k),z=kz(k);for(const [[a,b],[c,d]] of L){const vx=c-a,vz=d-b,q=Math.max(0,Math.min(1,((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz||1)));if(Math.hypot(x-a-vx*q,z-b-vz*q)<RUNW){m[k]=1;break}}}return m})():null;
let runT=0,runP=0;
function onRun(dt,want){if(!RUN)return 1;const on=want>.3&&RUN[at(px,pz)];if(!on){runT=Math.max(0,runT-dt*2);return 1}
 runT+=dt;if(runT>1.2)discover({key:'town:track',def:{score:2}});if((runP-=dt)<=0){runP=.22;puff(px-Math.sin(heading)*.15,py+.04,pz-Math.cos(heading)*.15,'#ffd9c4',1)}return RUNSPD}
function step(dt){
 if(hop){hop.t+=dt;const k=Math.min(1,hop.t/hop.d),e=k*k*(3-2*k);px=hop.x0+(hop.x-hop.x0)*e;pz=hop.z0+(hop.z-hop.z0)*e;py=hop.y0+(hop.y-hop.y0)*e;
  me.g.position.set(px,py+Math.sin(k*PI)*.4,pz);ring.visible=false;moveK=0;if(k>=1){const f=hop.then;hop=null;f&&f()}return}
 if(lockT>0){lockT-=dt;spd=0;moveK=0;return} // 采集：站定伸手的那一下
 const [ix,iz,none]=inputDir();if(!none){landGoal=null;wantBoard=false;wantTrain=false;iPend=null}
 if(mode==='rest'||mode==='vista'){ring.visible=false;spd=0;moveK=0;if(iAct&&iAct.cT>0&&!(iAct.climb&&iAct.st<2)){iAct.cT-=dt;if(iAct.cT<=0)openContent(iAct.p)}if(!none)endAct();return} // 坐着 / 观景：一动就起身
 if(whirl)return; // 漩涡里：船被带着转，不听操作
 if(mode==='ferris'){ring.visible=false;spd=0;if(!none){if(ferAtBottom())offFerris();else if(T-nudgeT>1.3){nudgeT=T;me.one={k:'hop',t0:T}}}return} // 摩天轮上：到底下才能下
 if(mode==='train'){ring.visible=false;spd=0;if(!none){if(trainStopped())getOff();else if(T-nudgeT>1.3){nudgeT=T;me.one={k:'hop',t0:T}}}return} // 坐车时：到站后按方向键/点地面下车；开着车按键＝探头蹦一下（意思是到站再下）
 let [dx,dz]=none?followPath(mode==='boat'?bx:px,mode==='boat'?bz:pz):[ix,iz];
 const want=Math.hypot(dx,dz);
 if(mode==='boat'){
  if(BOAT.k&&!none&&want>.01){const r=riverDir(dx/want,dz/want);dx=r[0]*want;dz=r[1]*want}
  brakeT-=dt;const a=Math.min(1,dt*(want>.01?(BOAT.k?2.2:3):brakeT>0?6:1.2));bvx+=(dx*BSPD-bvx)*a;bvz+=(dz*BSPD-bvz)*a; // 有惯性
  const ux=bvx*dt,uz=bvz*dt;
  if(okSea(bx+ux,bz+uz)){bx+=ux;bz+=uz}else if(okSea(bx+ux,bz)){bx+=ux;bvz*=.5}else if(okSea(bx,bz+uz)){bz+=uz;bvx*=.5}else{bvx*=.3;bvz*=.3}
  const sp=Math.hypot(bvx,bvz);if(sp>.15)bhd+=angTo(bhd,Math.atan2(bvx,bvz))*Math.min(1,dt*4);
  if(!BOAT.k&&!none&&want>.3&&!okSea(bx+dx*.4,bz+dz*.4)){blockedT+=dt;if(blockedT>.25){blockedT=0;const k=landingNear(bx,bz,bx+dx,bz+dz);if(k>=0){jumpOut(k);return}}}else blockedT=0; // 顶着岸推 → 跳上岸
  BOAT.g.position.x=bx;BOAT.g.position.z=bz;BOAT.g.rotation.y=bhd;
  px=bx;pz=bz;py=BOAT.g.position.y+BSEAT;me.face=bhd;me.g.position.set(px,py,pz);ring.visible=false;spd=0;
  heading=bhd;moveK=Math.min(1,sp/BSPD);
  for(const g of GATES){const d=Math.hypot(g.x-bx,g.z-bz);if(g.fall)g.fall.near=Math.max(0,Math.min(1,(1.5-d)/.8));if(d>(g.river?1.3:1.6))g.armed=true;if(g.armed&&(g.fall?(bx-g.x)*g.nx+(bz-g.z)*g.nz>-.3&&d<1:d<(g.river?.7:1))){if(g.whirl)startWhirl(g);else openPick(g)}}
  return}
 spd+=(want*SPD*(RIDE?RIDESPD:onRun(dt,want))-spd)*Math.min(1,dt*10);
 const cf=FL[at(px,pz)];
 if(want>.01){const m=spd*dt,ux=dx/want*m,uz=dz/want*m,ox=px,oz=pz;
  const ok2=(x,z)=>okAt(x,z,cf)&&!hitMover(x,z,py,px,pz);
  if(ok2(px+ux,pz+uz)){px+=ux;pz+=uz}else if(ok2(px+ux,pz)){px+=ux}else if(ok2(px,pz+uz)){pz+=uz}else if(!slip(ok2,ux,uz))spd*=.5;
  me.face=Math.atan2(dx,dz);heading=Math.atan2(dx,dz);
  if(path&&Math.hypot(px-ox,pz-oz)<m*.3){stuck+=dt;if(stuck>.5){stuck=0;path=plan(LAND,px,pz,goal)}}else stuck=0} // 卡住半秒 → 重新找路
 shove(cf);unjam(dt,want,dx,dz);
 antiStuck(dt,want);
 moveK=Math.min(1,spd/SPD);
 const nf=FL[at(px,pz)];if(nf>py+.05)hopY=Math.max(hopY,.12+Math.max(0,nf-py-.25)*1.2); // 上台阶小蹦一下，高台阶蹦高一点
 py+=(nf-py)*Math.min(1,dt*14);hopY=Math.max(0,hopY-dt*.9);
 me.g.position.set(px,py+hopY+(RIDE?RIDEY:0),pz);ring.visible=true;ring.position.set(px,py+.02,pz);if(RIDE)moveK=0;
 // 上船：点过小船、走到 1.35 以内（靠近时头顶冒气泡，点气泡 / 按 E 也能上；不再「朝它走就被吸上去」）
 boardArmT-=dt;
 if(BOAT&&wantBoard&&Math.hypot(bx-px,bz-pz)<1.35){boardBoat();return}
 // 上火车：火车停站时，点过火车、走到 1.1 以内；或者朝着车厢走、到了 0.8 以内
 if(TRAIN){wantT-=dt;if(wantT<=0)wantTrain=false;const [k,d]=nearestCar();
  TRAIN.hold=!!(wantTrain&&trainStopped()&&d<3.5); // 正往火车走：让它在站台多等一会儿
  if(k>0&&trainStopped()&&wantTrain&&d<1.2){boardTrain(k);return}} // 上火车：点过车厢、走到 1.2 以内（或靠近时点气泡 / 按 E）
 for(const g of GATES){if(g.whirl)continue;const d=Math.hypot(g.x-px,g.z-pz);if(d>1)g.armed=true;if(g.cold)g.cold.open=d<1.15?1:0;if(g.armed&&d<.4&&(!g.metro||py<.1)){if(g.key)discover({key:g.key,def:{score:3}});openPick(g)}}
 pokeFrame();
 if(iPend){const p=iPend;if(p.def.verb!=='poke'&&inRange(p)){doPt(p);return}if(!path&&!hop)iPend=null}} // 点了道具、走到够得着就执行（半路蹦台阶时先别忘掉）
// 防卡死保险：站在不能站的格子上 0.5 秒，或者想走却往 8 个方向都迈不动 1.5 秒 → 蹦到最近的正常地面（优先主区域）
let offT=0,jamT=0,rescues=0;
function antiStuck(dt,want){if(hop)return;const k=at(px,pz),bad=!(k>=0&&ST[k]);offT=bad?offT+dt:0;
 if(want>.01&&!bad){let free=false;for(let a=0;a<8&&!free;a++){const ang=a*PI/4;free=okAt(px+Math.sin(ang)*.12,pz+Math.cos(ang)*.12,FL[k])}jamT=free?0:jamT+dt}else jamT=0;
 if(offT>.5||jamT>1.5)rescue()}
function rescue(){offT=jamT=0;let g=BOAT&&BOAT.k?nearestIn(LAND,px,pz,2.5):-1;/* 峡谷：留在自己这边岸上，别蹦过河，不然皮艇就在对岸了 */if(g<0)g=nearestIn({ok:MAINOK,fl:FL},px,pz,2.5);if(g<0)g=nearestIn(LAND,px,pz,2.5);if(g<0)g=nearestIn({ok:MAINOK,fl:FL},px,pz,30);if(g<0)return;
 rescues++;path=null;spd=0;if(DEBUG)console.log('[walk] 防卡死：蹦出来',kx(g),kz(g));startHop(kx(g),FL[g],kz(g))}
/* 防卡住（对着伙伴、动物走的时候）：
   1 slip  顺着对方身边滑过去，左右选能走的一边，选定了不来回换
   2 yieldTo 贴着一个脑花走超过 0.25 秒，它就往旁边跳一小步让路，你走远了再回原位
   3 unjam 想走却 1.2 秒几乎没挪窝，而且是被伙伴 / 动物挡的 → 放行 1 秒直接挤过去；是墙角挡的（点地面走路时）→ 沿路线往前蹦半格，三次还不行就停下 */
let slipSide=1,slipT=0;
function slip(ok2,ux,uz){if(!movers().some(([mx,mz,r,my])=>Math.abs(my-py)<.45&&Math.hypot(mx-px,mz-pz)<r+PR+.12))return false;
 if(slipT<=0){let best=0;for(const s of [1,-1]){let n=0;for(const w of [.15,.3,.45]){const l=Math.hypot(ux,uz)||1;if(okAt(px-uz/l*w*s,pz+ux/l*w*s,FL[at(px,pz)])&&!hitMover(px-uz/l*w*s,pz+ux/l*w*s,py,px,pz))n++;else break}if(n>best||(n===best&&s===slipSide)){best=n;slipSide=s}}}
 slipT=.5;for(const s of [slipSide,-slipSide])for(const a of [.5,.9,1.25,1.55,1.8]){const c=Math.cos(a),q=Math.sin(a)*s,x=px+ux*c-uz*q,z=pz+uz*c+ux*q;if(ok2(x,z)){px=x;pz=z;slipSide=s;return true}}
 return false}
function yieldTo(n,dx,dz){if(n.away||n.seat)return;const hx=n.g.position.x,hz=n.g.position.z,hk=at(hx,hz);if(hk<0||!ST[hk]||Math.abs(FL[hk]-n.g.position.y)>.12)return; // 坐在道具上的不动
 let best=null,bs=-1;const l=Math.hypot(dx,dz)||1;
 for(let i=0;i<12;i++){const a=i/12*PI*2,x=hx+Math.cos(a)*.6,z=hz+Math.sin(a)*.6;if(!okAt(x,z,FL[hk])||Math.abs(FL[at(x,z)]-FL[hk])>.1||!okAt(hx+Math.cos(a)*.3,hz+Math.sin(a)*.3,FL[hk]))continue;
  if(NPC.some(o=>o!==n&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<.55)||(window.MOVERS||[]).some(o=>Math.hypot(o.g.position.x-x,o.g.position.z-z)<o.r+.3))continue;
  const s=Math.abs((x-px)*dz-(z-pz)*dx)/l+Math.hypot(x-px,z-pz)*.2;if(s>bs){bs=s;best=[x,z]}} // 离你要走的那条线越远越好
 if(!best)return;n.spot0=n.spot0||[hx,n.g.position.y,hz];n.away=true;npcGo(n,best[0],FL[at(...best)],best[1])}
const npcGo=(n,x,y,z)=>{n.mv={t:0,a:[n.g.position.x,n.g.position.y,n.g.position.z],b:[x,y,z]};n.one={k:'hop',t0:T}};
let touchT=0,touchN=null,jamA=null,jamN=0,jamP=null;
function unjam(dt,want,dx,dz){ghostT-=dt;slipT-=dt;
 for(const n of NPC){if(n.mv){const m=n.mv,k=Math.min(1,(m.t+=dt)/.4);n.g.position.set(m.a[0]+(m.b[0]-m.a[0])*k,m.a[1]+(m.b[1]-m.a[1])*k,m.a[2]+(m.b[2]-m.a[2])*k);if(k>=1)n.mv=null}
  else if(n.away&&Math.hypot(n.spot0[0]-px,n.spot0[2]-pz)>1.6&&Math.hypot(n.g.position.x-px,n.g.position.z-pz)>1){n.away=false;npcGo(n,...n.spot0)}}
 if(want<.01&&!path){touchT=0;touchN=null;jamA=null;jamN=0;return} // 有路线时到拐点会停一帧，不能当成走完了
 const l=Math.hypot(dx,dz)||1,near=movers().filter(([mx,mz,r,my,who])=>who&&Math.abs(my-py)<.45&&Math.hypot(mx-px,mz-pz)<r+PR+.08&&((mx-px)*dx+(mz-pz)*dz)/l>.05);
 const n=near.map(m=>m[4]).find(w=>NPC.includes(w));if(n&&n===touchN)touchT+=dt;else{touchN=n||null;touchT=0}
 if(n&&touchT>.25){touchT=0;yieldTo(n,dx,dz)}
 if(path&&path.length===1&&near.length&&Math.hypot(path[0][0]-px,path[0][1]-pz)<.55&&hitMover(path[0][0],path[0][1],py)){path=null;return} // 点的就是伙伴站的地方：走到旁边就算到了
 if(!jamA||Math.hypot(px-jamA[0],pz-jamA[1])>.15){jamA=[px,pz,0];return}
 if((jamA[2]+=dt)<1.2)return;jamA=null;
 if(near.length)ghostT=1;else if(path){if(!jamP||Math.hypot(px-jamP[0],pz-jamP[1])>1)jamN=0;jamP=[px,pz];if(++jamN>3){jamN=0;path=null;return} // 卡在墙角：沿着路线往前蹦半格，再接着走
  const g=goal,q=nearestIn(LAND,px,pz),c=q>=0?astar(LAND,q,g,moverBlock())||astar(LAND,q,g,null):null;if(!c||!c.length){path=null;return}
  const k=c[Math.min(4,c.length-1)];startHop(kx(k),FL[k],kz(k),()=>walkTo(g))}}
// 被挤开：火车车厢往铁轨两侧推（站哪边推哪边，那边没地方就推另一边）；别的脑花从中心往外推
let shoves=0;
function shove(cf){
 if(TRAIN)TRAIN.cars.forEach((c,k)=>{if(mode==='train'&&k===ride)return;if(Math.abs(c.position.y-py)>.45)return;
  fwd.set(0,0,1).applyQuaternion(c.quaternion);fwd.y=0;fwd.normalize();const ex=px-c.position.x,ez=pz-c.position.z,al=ex*fwd.x+ez*fwd.z,la=ex*fwd.z-ez*fwd.x;
  if(Math.abs(al)>.44||Math.abs(la)>=.2+PR)return;const sg=la>=0?1:-1;
  for(const side of [sg,-sg])for(let w=.2+PR+.03;w<1.2;w+=.08){const nx=c.position.x+fwd.x*al+fwd.z*side*w,nz=c.position.z+fwd.z*al-fwd.x*side*w;
   if(okAt(nx,nz,cf)||okAt(nx,nz,FL[at(nx,nz)])){px=nx;pz=nz;shoves++;path=null;return}}});
 if(ghostT<=0)for(const n of NPC){const mx=n.g.position.x,mz=n.g.position.z,ex=px-mx,ez=pz-mz,d=Math.hypot(ex,ez);
  if(d<.25+PR&&d>1e-4){const s1=.25+PR+.01,nx=mx+ex/d*s1,nz=mz+ez/d*s1;if(okAt(nx,nz,cf)){px=nx;pz=nz}}}}
function trainTrack(dt){if(!TRAIN)return;const p=TRAIN.cars[0].position;
 if(TRAIN.last){const v=p.distanceTo(TRAIN.last)/Math.max(dt,1e-4);TRAIN.stopT=v<.02&&TRAIN.cars[0].visible?TRAIN.stopT+dt:0}TRAIN.last=(TRAIN.last||new THREE.Vector3()).copy(p)}
function rideFollow(){if(mode!=='train'||hop)return;const c=TRAIN.cars[ride],v=c.localToWorld(new THREE.Vector3(0,RIDE_Y(ride),0));
 const E=TRAIN.T.L1<TRAIN.T.L?TRAIN.T.at(TRAIN.T.L1):null; // 有头有尾的线：快开进云里时先用天色盖住，从地下那头出来再揭开
 if(E&&!leaving)fade.style.opacity=!c.visible||Math.hypot(v.x-E.x,v.z-E.z)<1?1:0;
 if(Math.hypot(v.x-px,v.z-pz)>3){const s=new THREE.Vector3(v.x-px,v.y-py,v.z-pz);C.target.add(s);cam.position.add(s)}
 px=v.x;py=v.y;pz=v.z;me.g.position.copy(v);fwd.set(0,0,1).applyQuaternion(c.quaternion);heading=Math.atan2(fwd.x,fwd.z);me.face=heading;moveK=trainStopped()?0:.7}

// 走路姿态：叠在 naohua() 自己的呼吸动画之后
A.push((t,dt)=>{const k=Math.min(1,spd/SPD);walkPh+=dt*(4+k*8);
 const s=Math.sin(walkPh),c=Math.abs(Math.sin(walkPh));
 me.b.position.y+=c*.07*k;me.b.rotation.z+=s*.1*k;me.b.rotation.x=.12*k;
 me.b.scale.y*=1-(1-c)*.05*k;
 armL.rotation.x=s*.8*k;armR.rotation.x=-s*.8*k;
 if(k>.05){armL.rotation.z+=Math.sign(armL.position.x)*.25*k;armR.rotation.z+=Math.sign(armR.position.x)*.25*k}
 if(BOAT&&BOAT.k){const K=BOAT.k;K.ride=mode==='boat'&&!hop;K.sp=K.ride?Math.min(1,Math.hypot(bvx,bvz)/BSPD):0;if(K.ride)K.pose(me.b,armL,armR)} // 皮艇：手和桨一起划
 else if(mode==='boat'&&!hop){const sp=Math.hypot(bvx,bvz)/BSPD;armL.rotation.x=-.6-Math.sin(t*6)*.5*sp;armR.rotation.x=-.6-Math.sin(t*6)*.5*sp} // 扶着船，开起来像在划
 if(mode==='train'&&!hop){armL.rotation.x=armR.rotation.x=0} // 坐火车：手收在车厢里
 if(SOAK&&!hop){me.b.position.y+=Math.sin(t*1.4)*.025}
 else if(mode==='rest'&&!hop){me.b.scale.y*=.88;me.b.position.y-=.012;armL.rotation.x=armR.rotation.x=-.35+Math.sin(t*1.4)*.04} // 坐下：脑花没腿，往下坐一点、压扁一点
 reachT+=dt;if(reachT<.5){const j=Math.sin(reachT/.5*PI);armR.rotation.x=-j*1.7;armR.rotation.z+=Math.sign(armR.position.x)*j*.3;me.b.rotation.x=j*.18}}); // 采集：伸手

/* ---------- 进门：选去哪块地 ---------- */
const pick=document.getElementById('pick');let pickGate=null;
function openPick(g){if(picking||leaving)return;picking=true;coachEv('gate');pickGate=g;path=null;keys.clear();spd=0;bvx=bvz=0;moveK=0;
 // 五块地平铺（固定顺序，当前这块灰掉）+ 回飞船
 pick.querySelector('.opts').innerHTML=BIOMES.map(b=>b.id===B.id?`<button disabled style="--c:${sc(b.acc)}">${b.zh}<small>在这里</small></button>`:`<button data-to="${b.id}" style="--c:${sc(b.acc)}">${b.zh}</button>`).join('')+`<button class="home" data-to="planet">回飞船</button>`;
 pick.classList.toggle('up',!!g.whirl&&!g.fall); // 漩涡：卡片往上挪，露出下面打转的船
 pick.hidden=false;pick.querySelector('.opts button:not([disabled])').focus()}
function closePick(){if(!picking)return;picking=false;pick.hidden=true;const g=pickGate;g.armed=false;canvas.focus();
 if(g.whirl&&whirl){whirl.ph='out';whirl.t=0;return} // 不去了：船从漩涡里转出来
 if(mode==='boat'){const k=nearestIn(SEA,g.x-g.nx*1.8,g.z-g.nz*1.8);if(k>=0){bx=kx(k);bz=kz(k)}}
 else{const k=nearestIn(LAND,g.x-g.nx*(g.metro?1.7:1.2),g.z-g.nz*1.2);if(k>=0)startHop(kx(k),FL[k],kz(k))}} // 不去了：退回门外
/* 漩涡：in＝螺旋吸进中心（1.4 秒）→ spin＝原地打转、弹卡 → out＝螺旋转出到 1.8 外（不去了 / 刚传送过来） */
function startWhirl(g){if(whirl||picking||leaving)return;path=null;landGoal=null;if(g.key)discover({key:g.key,def:{score:3}});bvx=bvz=0;whirl={g,ph:'in',t:0,r:Math.hypot(bx-g.x,bz-g.z),a:Math.atan2(bz-g.z,bx-g.x)};whirl.r0=whirl.r}
function whirlFrame(dt){if(!whirl||!BOAT)return;const w=whirl,g=w.g;w.t+=dt;let spin;
 if(g.fall){// 瀑布：in＝冲进水帘、藏到岩壁里 → 弹卡 → out＝从水帘里冲出来（不去了 / 刚传送过来）
  const h=Math.atan2(g.nx,g.nz);
  if(w.ph==='in'){if(w.x0==null){w.x0=bx;w.z0=bz;puff(g.x+g.nx*.3,.25,g.z,'#ffffff',12)}const k=Math.min(1,w.t/.85),e=k*k;bx=w.x0+(g.x+g.nx*1.3-w.x0)*e;bz=w.z0+(g.z+g.nz*1.3-w.z0)*Math.min(1,k*2);bhd+=angTo(bhd,h)*Math.min(1,dt*9);g.fall.near=1;if(k>=1){w.ph='spin';w.t=0;openPick(g)}}
  else if(w.ph==='out'){const k=Math.min(1,w.t/1.3),e=1-(1-k)*(1-k);bx=g.x+g.nx*(1.3-1.9*e);bz=g.z+e*e*1.0;bhd=h+PI-Math.max(0,k-.35)/.65*1.3;/* 出来就顺着河往下游（南）拐，停在开阔水面，不贴岸边的灌木 */g.fall.near=1-k*.5;if(!w.sp&&k>.2){w.sp=1;puff(g.x,.25,g.z,'#ffffff',12)}
   if(k>=1){whirl=null;g.armed=false;bvx=0;bvz=.5;if(g.key)discover({key:g.key,def:{score:3}})}}
  moveSet();return}
 if(w.ph==='in'){const k=Math.min(1,w.t/1.4),e=k*k;w.r=w.r0*(1-e)+.04*e;spin=2+k*7;if(k>=1){w.ph='spin';w.t=0;openPick(g)}}
 else if(w.ph==='spin'){w.r=.04;spin=9}
 else if(g.river){const k=Math.min(1,w.t/1.5),e=k*k*(3-2*k),r=Math.sin(k*PI)*.22;w.a+=dt*8*(1-k);bx=g.x-g.nx*1.7*e+Math.cos(w.a)*r;bz=g.z-g.nz*1.7*e+Math.sin(w.a)*r; // 顺着河道漂出来，船头慢慢摆正
  const h=Math.atan2(-g.nx,-g.nz);bhd=k<.45?bhd+dt*14*(1-k/.45):bhd+angTo(bhd,h)*Math.min(1,dt*7);if(k>=1){whirl=null;g.armed=false;bvx=-g.nx*.6;bvz=-g.nz*.6}spin=0}
 else{const k=Math.min(1,w.t/1.1),e=1-(1-k)*(1-k);w.r=.04+e*1.75;spin=9*(1-k)+1.5;if(k>=1){whirl=null;g.armed=false;bhd=w.a+PI/2;bvx=Math.cos(w.a)*.6;bvz=Math.sin(w.a)*.6;return}}
 if(!(g.river&&w.ph==='out')){w.a+=spin*dt;bx=g.x+Math.cos(w.a)*w.r;bz=g.z+Math.sin(w.a)*w.r;bhd+=dt*(spin*1.6)}
 moveSet()}
function moveSet(){BOAT.g.position.x=bx;BOAT.g.position.z=bz;BOAT.g.rotation.y=bhd;px=bx;pz=bz;py=BOAT.g.position.y+BSEAT;me.face=bhd;me.g.position.set(px,py,pz);heading=bhd;moveK=0}
pick.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.to)go(b.dataset.to);else closePick()});

/* ---------- 换地图：白屏淡出淡入 ---------- */
const fade=document.createElement('div');fade.style.cssText='position:fixed;inset:0;background:linear-gradient(180deg,var(--s1),var(--s2));pointer-events:none;z-index:5;transition:opacity .5s;opacity:1';document.body.appendChild(fade); // 进来：从本地块的天色里淡出；离开：淡进目的地的天色（回星球＝夜空色）
requestAnimationFrame(()=>requestAnimationFrame(()=>fade.style.opacity=0));
function go(to){if(leaving)return;leaving=true;pick.hidden=true;const tb=BIOMES.find(b=>b.id===to);
 fade.style.background=tb?`linear-gradient(180deg,${tb.s1},${tb.s2})`:'#151937';fade.style.opacity=1;
 setTimeout(()=>location.href=to==='planet'?`planet.html?from=${B.id}`:`?b=${to}&from=${B.id}${RIDE?'&sheep=1':''}${DEBUG?'&debug=1':''}`,520)} // 骑着羊进门：到了那边还骑着
addEventListener('pageshow',e=>{if(e.persisted&&leaving){leaving=false;picking=false;fade.style.opacity=0;if(whirl&&whirl.ph==='spin'){whirl.ph='out';whirl.t=0}}}); // 浏览器后退回来（缓存恢复）：揭开盖着的颜色

/* ---------- 路过的脑花会转过来挥手；云挡住主角时变淡 ---------- */
const greet=new Map();
const sv1=new THREE.Vector3(),sv2=new THREE.Vector3();
function fadeClouds(dt){sv1.set(px,py+.3,pz).project(cam);
 for(const c of CLOUDS){sv2.setFromMatrixPosition(c.g.matrixWorld).project(cam);const d=Math.hypot((sv2.x-sv1.x)*cam.right/cam.top,sv2.y-sv1.y);
  const want=d<.55?.12:1;c.op+=(want-c.op)*Math.min(1,dt*5);for(const m of c.ms){m.material.opacity=c.op;m.material.depthWrite=c.op>.95;m.castShadow=c.op>.5}for(const m of c.sh)m.visible=c.op>.8}}
function npc(t){for(const n of NPC){const d=Math.hypot(n.g.position.x-px,n.g.position.z-pz),last=greet.get(n)||-99;
 if(d<1.4&&t-last>7){greet.set(n,t);n.face=Math.atan2(px-n.g.position.x,pz-n.g.position.z);n.one={k:'wave',t0:t}}
 else if(d<1.4&&n.face!=null&&n.face!==n.ry)n.face=Math.atan2(px-n.g.position.x,pz-n.g.position.z);
 else if(d>2.2&&n.face!=null&&n.face!==n.ry)n.face=n.ry}}

/* ---------- 交互：道具交互点（登记表 src/walk/interact-defs.js，内容 src/content/content.js） ----------
   一条主线：靠近 → 头顶冒图标气泡（不打断走路）→ 点气泡 / 点道具 / 按 E → 走到站位执行；拨弄类擦碰即触发。
   退出统一：右下角离开按钮 / 方向键 / Esc。同一时刻只亮一个气泡（距离 + 面朝 + 动词优先级）。 */
const DSCORE={poke:1,collect:1,rest:2,content:2,vista:3,ride:2,call:2},PRI={ride:3,content:2,call:2,collect:1,rest:1,vista:0};
let hot=null,hotPrev=null,iAct=null,iPend=null,lockT=0,reachT=9,nudgeT=-9,viewing=false;
const BOATPT={name:'boat',key:B.id+':boat',def:{verb:'ride'},kind:'boat',x:0,y:0,z:0,top:0,range:1.4};
const TRAINPT={name:'train',key:B.id+':train',def:{verb:'ride'},kind:'train',car:-1,x:0,y:0,z:0,top:0,range:1.2,prio:.6}; // prio：只停 3 秒，别被站台长椅的「坐下」抢了气泡
const MAINOK=CP.c.map(c=>c===MAIN?1:0);
{const bb=new THREE.Box3(),sz=new THREE.Vector3();S.updateMatrixWorld(true);
 for(const p of PTS){const d=p.def;let half=.15;p.top=p.y+.45;p.armed=true;p.cdT=-1;p.used=false;
  if(p.g){bb.setFromObject(p.g);if(!bb.isEmpty()){bb.getSize(sz);half=Math.max(sz.x,sz.z)/2;p.top=Math.min(bb.max.y,p.y+1.1);p.hgt=bb.max.y-p.y}}
  p.half=half;
  if(d.verb==='poke'){const k=nearestIn(LAND,p.x,p.z,1);p.stand=-1;p.range=Math.max(d.r||.35,k>=0?Math.hypot(kx(k)-p.x,kz(k)-p.z)+.12:0);continue} // 道具本身挡路时，人最近只能站到旁边：半径至少够到那里
  // 站位：道具正面 front 远处最近的能站的点；正面站不下就找周围任意一边
  const fr=d.front!=null?d.front:half+.25,MN={ok:MAINOK,fl:FL};let k=nearestIn(MN,p.x+Math.sin(p.ry)*fr,p.z+Math.cos(p.ry)*fr,.6); // 先在主区域里找（被房子围住的小角落站不进去）
  if(k<0)k=nearestIn(MN,p.x,p.z,half+.9);if(k<0)k=nearestIn(LAND,p.x+Math.sin(p.ry)*fr,p.z+Math.cos(p.ry)*fr,.6);if(k<0)k=nearestIn(LAND,p.x,p.z,half+1.2);
  p.stand=k;p.reach=k<0?'走不到':CP.c[k]===MAIN?'主区域':B.id==='island'?'小岛(坐船)':'孤立角落';
  p.range=Math.max(d.r||half+.35,k>=0?Math.hypot(kx(k)-p.x,kz(k)-p.z)+.3:0)}}
/* 情绪森林：所有树都先登记了，这里只留布局里指定的 12 棵藏情绪卡（FOREST_PLAN.emo，六种情绪各两棵），其余的删掉；留下的树冠上飘一颗小亮晶晶 */
const EMO=[],EMOGLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,240,170,.75)');g.addColorStop(1,'rgba(255,220,120,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 x.fillStyle='rgba(255,255,255,.9)';x.fillRect(31,4,2,56);x.fillRect(4,31,56,2);return new THREE.CanvasTexture(c)})(); // 光晕 + 十字星芒
{const all=PTS.filter(p=>p.def.emo),pick=all.length&&window.FOREST_PLAN?FOREST_PLAN.emo.map(([x,z])=>all.find(p=>Math.hypot(p.x-x,p.z-z)<.05)).filter(Boolean):[];
 for(const p of all)if(!pick.includes(p))PTS.splice(PTS.indexOf(p),1);
 pick.forEach((p,i)=>{p.name='情绪树';p.key=`forest:情绪树#${i}`;
  const s=new THREE.Group(),gem=new THREE.Mesh(new THREE.OctahedronGeometry(.085),new THREE.MeshBasicMaterial({color:'#fff3a0'}));gem.scale.y=1.35;s.add(gem);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:EMOGLOW,color:'#ffe26a',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(.75);s.add(halo);
  const top=p.g?new THREE.Box3().setFromObject(p.g).max.y+(FOREST_PLAN.emoAcacia.includes(i)?.18:0):p.top;s.position.set(p.x,top+.16,p.z);S.add(s);EMO.push({p,s,top,gem,halo,ph:i*1.3})});
 if(EMO.length)A.push(t=>{for(const e of EMO){e.s.visible=!e.p.used;e.gem.rotation.y=t*2.4+e.ph;e.s.position.y=e.top+.16+Math.sin(t*2.2+e.ph)*.06;
  const tw=Math.max(0,Math.sin(t*1.7+e.ph))**6;e.gem.scale.setScalar(1+tw*.5);e.gem.scale.y*=1.35;e.halo.scale.setScalar(.6+Math.sin(t*3+e.ph)*.1+tw*.5);e.halo.material.opacity=.65+tw*.35}})}
const inRange=p=>Math.hypot(p.x-px,p.z-pz)<=p.range&&Math.abs(p.y-py)<.7;

/* 探索分：只是好玩，这一趟玩下来的（关掉标签页就清零；换地块不清） */
// 探索进度长期保存（localStorage，src/profile.js）：关掉页面再来还在；开场「重新开始」才清
let XS=PROFILE.explore();
const saveXS=()=>PROFILE.saveExplore(XS);
const scoreEl=document.getElementById('score'),scoreN=scoreEl.querySelector('b'),floats=document.getElementById('floats');scoreN.textContent=XS.score;
function floatTxt(x,y,z,txt){sv1.set(x,y,z).project(cam);const el=document.createElement('i');el.textContent=txt;el.style.left=(sv1.x+1)/2*innerWidth+'px';el.style.top=(1-sv1.y)/2*innerHeight+'px';floats.appendChild(el);setTimeout(()=>el.remove(),1100)}
function discover(p){if(XS.seen[p.key])return;const s=p.def.score!=null?p.def.score:DSCORE[p.def.verb]||1;XS.seen[p.key]=1;XS.score+=s;saveXS();coachEv('act');
 scoreN.textContent=XS.score;scoreEl.classList.remove('bump');void scoreEl.offsetWidth;scoreEl.classList.add('bump');floatTxt(px,py+.85,pz,'+'+s)}

/* 反应：道具自己动（压扁弹起 / 摇 / 跳）+ 小粒子 */
const RX=[],FX=[],FXG=new THREE.SphereGeometry(.035,6,4),FXM={};
function puff(x,y,z,col,n=7){const c=sc(col),m=FXM[c]||(FXM[c]=new THREE.MeshBasicMaterial({color:c}));
 for(let i=0;i<n;i++){const o=new THREE.Mesh(FXG,m),a=Math.random()*PI*2,s=.25+Math.random()*.45;o.position.set(x,y,z);S.add(o);FX.push({o,vx:Math.cos(a)*s,vy:1.3+Math.random()*.9,vz:Math.sin(a)*s,t:0})}}
function react(p,kind){if(!kind)return;if(kind==='puff'||!p.g){puff(p.x,Math.min(p.top,p.y+.6),p.z,p.def.color||p.def.pop||'#ffffff');return}
 if(RX.some(r=>r.p===p))return;const g=(kind==='wiggle'&&p.g.userData.crown)||p.g;RX.push({p,g,kind,t:0,s0:g.scale.clone(),y0:g.position.y,r0:g.rotation.z})}
A.push((t,dt)=>{
 for(let i=RX.length-1;i>=0;i--){const r=RX[i],g=r.g,k=r.t+=dt,D=r.kind==='hop'?.5:r.kind==='wiggle'?.9:.65,e=Math.max(0,1-k/D);
  if(r.kind==='bounce'){const w=Math.sin(k*22)*e;g.scale.set(r.s0.x*(1+w*.18),r.s0.y*(1-w*.26),r.s0.z*(1+w*.18))}
  else if(r.kind==='wiggle')g.rotation.z=r.r0+Math.sin(k*18)*.13*e;
  else if(r.kind==='hop')g.position.y=r.y0+Math.sin(Math.min(1,k/D)*PI)*.2;
  if(k>=D){g.scale.copy(r.s0);g.rotation.z=r.r0;g.position.y=r.y0;RX.splice(i,1)}}
 for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;f.vy-=dt*4.5;f.o.position.x+=f.vx*dt;f.o.position.y+=f.vy*dt;f.o.position.z+=f.vz*dt;f.o.scale.setScalar(Math.max(.01,1-f.t/.9));if(f.t>.9){S.remove(f.o);FX.splice(i,1)}}});

/* 选哪个亮气泡 */
function pickHot(){if((mode!=='walk'&&mode!=='boat')||hop||lockT>0||iAct)return null;const inBoat=mode==='boat';let best=null,bs=1e9;
 const fx=Math.sin(heading),fz=Math.cos(heading);
 const rate=(p,d)=>{const l=d||1,face=((p.x-px)*fx+(p.z-pz)*fz)/l;return d-face*.15-(PRI[p.def.verb]||0)*.06-(p.sail&&p.sail.hold?1:0)-(p.prio||0)};
 for(const p of PTS){const v=p.def.verb;if(inBoat&&!p.boatOK)continue;if(v==='poke'||(p.def.once&&p.used)||p.cdT>T||!inRange(p))continue;const s=rate(p,Math.hypot(p.x-px,p.z-pz));if(s<bs){bs=s;best=p}}
 if(BOAT&&!inBoat&&boardArmT<=0){const d=Math.hypot(bx-px,bz-pz);Object.assign(BOATPT,{x:bx,z:bz,y:py,top:BOAT.g.position.y+.55});if(d<BOATPT.range){const s=rate(BOATPT,d);if(s<bs){bs=s;best=BOATPT}}}
 if(TRAIN&&trainStopped()){const [k,d]=nearestCar();if(k>0&&d<TRAINPT.range){const c=TRAIN.cars[k];Object.assign(TRAINPT,{car:k,x:c.position.x,z:c.position.z,y:py,top:c.position.y+.85});const s=rate(TRAINPT,d);if(s<bs){bs=s;best=TRAINPT}}}
 return best}
/* 屏幕上点在交互点附近 34px 内都算点中（小蘑菇、番茄苗在手机上也点得到） */
function tapPt(cx,cy){let best=null,bd=34;for(const p of PTS){sv1.set(p.x,(p.y+p.top)/2,p.z).project(cam);if(sv1.z>1)continue;
 const d=Math.hypot((sv1.x+1)/2*innerWidth-cx,(1-sv1.y)/2*innerHeight-cy);if(d<bd){bd=d;best=p}}return best}
function goPt(p){if(p.def.once&&p.used){react(p,'bounce');return true} // 一次性的（宝箱等）用过了：再点就原地弹一下，不走过去
 if(p.def.verb!=='poke'&&!(p.def.once&&p.used)&&inRange(p)){doPt(p);return true}
 const g=p.stand>=0?p.stand:nearestIn(LAND,p.x,p.z,1.2);if(g<0)return false;const old=path;path=null;walkTo(g);if(!path){path=old;return false}
 iPend=p;showMark(kx(goal),FL[goal],kz(goal),fellBack);return true}

/* 执行 */
function doPt(p){iPend=null;if(!p||hop||(mode!=='walk'&&!(mode==='boat'&&p.boatOK))||lockT>0)return;if(mode==='boat'){bvx*=.2;bvz*=.2}if(p.sheep&&p.sheep.ridden)return;const v=p.def.verb;if(RIDE&&(v==='rest'||v==='vista'||v==='ride'||v==='call')){dropSheep()}
 if(v==='ride'){if(p.kind==='boat')boardBoat();else if(p.kind==='ferris')boardFerris();else if(p.car>0)boardTrain(p.car);return}
 if(p.def.once&&p.used){react(p,'bounce');return}
 if(v==='poke')pokeIt(p);
 else if(v==='collect'){lockT=.5;reachT=0;path=null;spd=0;me.face=Math.atan2(p.x-px,p.z-pz);p.cdT=T+(p.def.cd||20);if(p.def.once)p.used=true;
  puff(p.x,Math.min(p.top,p.y+.5),p.z,p.def.pop||'#ffd166',6);react(p,p.def.react);discover(p);if(p.onTake)p.onTake();if(p.def.content)setTimeout(()=>{if(!viewing)openContent(p)},650)}
 else if(v==='call')callBoat(p);
 else if(v==='rest')startRest(p);
 else if(v==='vista'&&p.def.climb)climb(p);
 else if(v==='vista'){mode='vista';iAct={p,cT:p.def.content?1.8:-1};path=null;spd=0;me.face=Math.atan2(px,pz);camSet('vista');camTween=2;discover(p)}
 else if(v==='content'){me.face=Math.atan2(p.x-px,p.z-pz);path=null;spd=0;
  if(p.def.focus&&mode==='walk'){const near=camFocus&&camFocus.p===p;if(!near)focusOn(p);lockT=near?0:.8;discover(p); // 地标：先凑近，再弹卡片
   if(near)openContent(p);else setTimeout(()=>{if(camFocus&&camFocus.p===p&&!viewing&&!picking&&!leaving)openContent(p)},750);return}
  openContent(p);discover(p)}}
function pokeIt(p){p.armed=false;react(p,p.def.react);const m=p.def.me;
 if(m==='boing')hopY=Math.max(hopY,.42);
 else if(m==='startle'){me.one={k:'startle',t0:T};const dx=px-p.x,dz=pz-p.z,l=Math.hypot(dx,dz)||1,nx=px+dx/l*.2,nz=pz+dz/l*.2;if(okAt(nx,nz,FL[at(px,pz)])){px=nx;pz=nz}} // 只弹开一点，不打断正在走的路
 discover(p)}
function pokeFrame(){for(const p of PTS){if(p.def.verb!=='poke')continue;const d=Math.hypot(p.x-px,p.z-pz);
 if(d>p.range+.35){p.armed=true;continue}if(p.armed&&d<p.range&&Math.abs(p.y-py)<.5)pokeIt(p)}}
function startRest(p){const d=p.def,k=p.stand;let sx,sy,sz,face;
 if(d.seat&&p.g){const v=p.g.localToWorld(new THREE.Vector3(...d.seat));sx=v.x;sy=v.y;sz=v.z;face=p.ry}
 else{const ox=k>=0?kx(k):px,oz=k>=0?kz(k):pz,dx=ox-p.x,dz=oz-p.z,l=Math.hypot(dx,dz)||1;sy=k>=0?FL[k]:py;
  if(d.under){sx=p.x+dx/l*d.under;sz=p.z+dz/l*d.under;face=Math.atan2(dx,dz)}else{sx=ox;sz=oz;face=Math.atan2(-dx,-dz)}} // under：坐在伞下背对伞柱；否则坐在站位上面朝道具（篝火）
 mode='rest';const act={p,ret:k>=0?k:nearestIn(LAND,px,pz,1),cT:-1};iAct=act;path=null;spd=0;
 startHop(sx,sy,sz,()=>{me.face=face;if(d.content&&iAct===act)act.cT=.3}); /* 落座后停 0.3 秒再弹内容（篝火 / 沙滩伞 / 城里长椅） */if(d.soak)soakIn(p,act);else{const lk=d.look&&PTS.find(q=>q.name===d.look&&q.g);act.th0=camTh;camSet(lk?'breath':'rest');if(lk){act.look=lk;camTh=act.th=th0}else delete act.th0}discover(p)}
/* 泡温泉：跳进池子 → 溅水花、顶上毛巾、泡着的脑花打招呼，头顶隔一会儿冒一句（content.js 的 lines）；一走动就上岸 */
let SOAK=null;
function soakIn(p,act){act.th0=camTh;camSet('soak');if(Math.abs(angTo(camTh,p.ry))>1.2)camTh=snapTh(p.ry);act.th=camTh;const land=hop.then;hop.then=()=>{land();if(iAct!==act)return;
  puff(px,py+.25,pz,'#d9fbf4',12);const u=p.g.userData,bs=u.bath||[];SOAK={p,act,t:1.2,i:0,towel:window.bathTowel?bathTowel(me.b,'#ffe9a8'):null};if(u.guest)u.guest.visible=true;
  if(bs.length&&!bs.some(b=>b.on))bs[0].set(true,40);bs.forEach(b=>{if(b.g.visible)b.me.one={k:'wave',t0:T+.5}})}} // 池子里没人就来一只作伴
function soakOut(){if(!SOAK)return;const s=SOAK;SOAK=null;if(s.towel)me.b.remove(s.towel);if(s.p.g.userData.guest)s.p.g.userData.guest.visible=false;puff(px,py+.25,pz,'#d9fbf4',8);if(SAY.g===me.g)SAY.t=1e-3}
function soakFrame(dt){if(!SOAK)return;SOAK.t-=dt;if(SOAK.t>0)return;const L=contentFor(SOAK.p).lines||[];if(L.length)talk(me.g,L[SOAK.i++%L.length],2.6,.95);SOAK.t=7}
function endAct(){if(!iAct)return;if(iAct.climb){if(iAct.st<2)return;climbDown();return}const a=iAct;iAct=null;soakOut();{const keep=a.th0!=null&&Math.abs(angTo(camTh,a.th))<.1;camSet(null);if(keep)camTh=a.th0}
 if(mode==='rest'){mode='walk';const k=a.ret>=0?a.ret:nearestIn(LAND,px,pz,1.5);if(k>=0)startHop(kx(k),FL[k],kz(k))}else mode='walk'}

/* 爬灯塔：走进门 → 一小会儿看不见 → 从塔顶平台冒出来，跟着镜头绕着灯走，看三座岛；一走动就原路下来，从门口出来 */
const CLIMB={r:.37,h:1.58,t:.7}; // 平台上站多远、多高（灯塔自己的坐标）、楼梯上走多久
function climb(p){const k=p.stand>=0?p.stand:nearestIn(LAND,px,pz,1),s=p.g.scale.x,dx=p.x+Math.sin(p.ry)*.2*s,dz=p.z+Math.cos(p.ry)*.2*s;mode='vista';path=null;spd=0;
 const a=iAct={p,climb:true,th0:camTh,st:0,t:0,ret:k,door:[dx,p.y,dz],cT:3.6};startHop(dx,p.y,dz,()=>{if(iAct!==a)return;a.st=1;a.t=0;me.g.visible=false;camSet('tower');camTween=3})}
function climbDown(){const a=iAct;if(!a||a.st===3)return;a.st=3;a.t=0;me.g.visible=false;camSet(null);camTh=a.th0} // 塔顶镜头一直在转，下来转回上塔前的方向
A.push((t,dt)=>{const a=iAct;if(!a||!a.climb||hop)return;const g=a.p.g,s=g.scale.x;a.t+=Math.min(dt||0,.05);
 if(a.st===1&&a.t>CLIMB.t){a.st=2;me.g.visible=true;me.one={k:'wave',t0:T+.3};discover(a.p)}
 if(a.st===2){const th=sph.theta;px=a.p.x+Math.sin(th)*CLIMB.r*s;pz=a.p.z+Math.cos(th)*CLIMB.r*s;py=a.p.y+CLIMB.h*s;me.face=th;me.g.position.set(px,py,pz)}
 if(a.st===3&&a.t>.45){iAct=null;[px,py,pz]=a.door;me.g.visible=true;me.g.position.set(px,py,pz);mode='walk';const k=a.ret;if(k>=0)startHop(kx(k),FL[k],kz(k))}});

/* 离开按钮：坐着 / 观景 / 火车到站 / 小船靠岸时出现 */
const leaveBtn=document.getElementById('leave');let leaveK=-1,leaveChk=0;
function doLeave(){if(hop)return;if(mode==='walk'&&RIDE){getOffSheep();canvas.focus();return}if(mode==='rest'||mode==='vista')endAct();else if(mode==='train'&&trainStopped())getOff();else if(mode==='ferris'&&ferAtBottom())offFerris();else if(mode==='boat'){leaveK=landingNear(bx,bz,bx,bz);if(leaveK>=0)jumpOut(leaveK)}/* 按的这一刻重新找岸：用旧的会隔着河蹦过去，船留在对岸 */canvas.focus()}
leaveBtn.onclick=doLeave;

/* 气泡 */
const SVG=d=>`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO={soak:'<path d="M8 4c-2 2 2 4 0 7M12 3c-2 2.5 2 5 0 8M16 4c-2 2 2 4 0 7"/><path d="M6 11c-6 4-2 9 6 9s12-5 6-9"/>',rest:'<path d="M4 10h16M4 14h16M6 14v5M18 14v5M6 10V6h12v4"/>',collect:'<path d="M4 10h16l-2 9H6z"/><path d="M8 10l4-6 4 6"/>',
 note:'<path d="M6 3h9l3 3v15H6z"/><path d="M9 11h6M9 15h6"/>',video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
 choice:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',daily:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M4 10h16"/>',
 product:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',vista:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 ride:'<path d="M12 18V7M7 11l5-5 5 5"/><path d="M5 21h14"/>' ,book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',fishing:'<path d="M6 3v10a4 4 0 0 0 8 0"/><path d="M6 3l12 4"/><circle cx="14" cy="14" r="1.5"/>',call:'<path d="M3 15h18l-3 5H6z"/><path d="M12 15V4l6 8h-6"/>',letter:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>'};
const VZH={soak:'泡温泉',rest:'坐下',collect:'采集',content:'看看',vista:'眺望',ride:'上去',call:'叫船'};
const bub=document.getElementById('bub');
bub.addEventListener('click',e=>{e.stopPropagation();if(hot)doPt(hot);canvas.focus()});
const iconOf=p=>p.def.verb==='content'?(contentFor(p).type||'note'):p.def.soak?'soak':p.def.verb;
function interactFrame(dt){
 hot=viewing||picking||leaving?null:pickHot();
 if(hot!==hotPrev){hotPrev=hot;if(hot){bub.innerHTML=SVG(ICO[iconOf(hot)]||ICO.note)+'<kbd>E</kbd>';bub.setAttribute('aria-label',VZH[iconOf(hot)]||VZH[hot.def.verb]||'互动');bub.hidden=false;bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop')}else bub.hidden=true}
 if(hot){sv1.set(hot.x,hot.top+.18,hot.z).project(cam);bub.style.left=(sv1.x+1)/2*innerWidth+'px';bub.style.top=(1-sv1.y)/2*innerHeight+'px'}
 let on=false;if(!hop&&!viewing&&!picking){if(mode==='walk'&&RIDE)on=true;else if(mode==='rest'||mode==='vista')on=!(iAct&&iAct.climb&&iAct.st!==2);else if(mode==='train')on=trainStopped();else if(mode==='ferris')on=ferAtBottom();
  else if(mode==='boat'){leaveChk-=dt;if(leaveChk<=0){leaveChk=.25;leaveK=landingNear(bx,bz,bx,bz)}on=leaveK>=0}}
 leaveBtn.hidden=!on}

/* 内容卡：视频 / 纸条 / 产品卡 */
const ov=document.getElementById('ov'),ovb=ov.querySelector('.ovb');let ovTimer=null;
function contentFor(p){const C=window.CONTENT||{},P=C.place||{},I=C.items||{},id=P[p.key]||P[`${B.id}:${p.name}`]||P[p.name];
 if(id&&I[id]){const it=I[id];if(it.need&&!XS.items[it.need]&&it.else&&I[it.else])return{id:it.else,...I[it.else]};return{id,...it}}
 if(!DEBUG){console.info('[walk] 还没配内容：',p.key,'→ 在 src/content/content.js 的 place 里加一行');return{id:null,type:'note',placeholder:true,title:'这里还空着',text:'这里的故事还在准备中，\n下次再来看看吧。'}}
 return{id:null,type:'note',placeholder:true,title:'这里还没配内容',text:`在 src/content/content.js 的 place 里加一行：\n'${p.key}' 或 '${B.id}:${p.name}'`}} // 加 ?debug 才显示给开发者看的提示
const PH_BADGE=DEBUG?'占位':'敬请期待'; // 还没接上正式内容的卡片：玩家看到「敬请期待」，加 ?debug 看到「占位」
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let ovP=null;
function openContent(p,over){if(ovClean){ovClean();ovClean=null}const it=over||contentFor(p);ovP=p;if(!over&&p&&p.onOpen)p.onOpen();if(it.give&&!XS.items[it.give]){XS.items[it.give]=1;saveXS()}viewing=true;keys.clear();spd=0;moveK=0;path=null;
 ovb.className='pk ovb '+it.type;ovb.replaceChildren();
 if(it.placeholder)ovb.append(el('span','badge',PH_BADGE));
 if(it.title)ovb.append(el('h3','',it.title));
 if(it.type==='daily'){const d=new Date(),dd=el('div','day');dd.append(el('b','',String(d.getDate())),el('span','',`${d.getMonth()+1}月 · 星期${'日一二三四五六'[d.getDay()]}`));ovb.append(dd);
  const ph=el('div','vph');ph.append(el('span','',it.img?'':(DEBUG?'日签插图占位':'插图绘制中…')));if(it.img){ph.style.background=`center/cover url(${it.img})`}ovb.append(ph)}
 if(it.type==='video'){const w=el('div','vid'),ph=()=>{const b=el('div','vph');b.innerHTML=SVG(ICO.video);b.append(el('span','',!DEBUG?'视频准备中，敬请期待':it.src?`视频占位：把视频放到 ${it.src}`:'视频占位：在 content.js 里填 src'));w.replaceChildren(b)};
  if(it.src){const v=el('video');v.controls=true;v.playsInline=true;if(it.poster)v.poster=it.poster;v.addEventListener('error',ph);v.src=it.src;w.append(v);v.play().catch(()=>{})}else ph();ovb.append(w)}
 if(it.big)ovb.append(el('div','big',it.big));
 if(it.text)ovb.append(el('p','txt',it.text));
 if(it.from)ovb.append(el('p','from',it.from));
 if(it.hint){const h=el('p','hint2');h.innerHTML=SVG('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>');h.append(el('span','',it.hint));ovb.append(h)}
 if(it.type==='product'){
  if(it.widget==='breath'){const b=el('div','breath');b.append(el('i'));ovb.append(b)}
  else if(it.widget==='timer'){const w=el('div','timer'),n=el('b','','25:00'),go=el('button','go','开始');let left=25*60,run=false;
   go.onclick=()=>{run=!run;go.textContent=run?'暂停':'继续';clearInterval(ovTimer);if(run)ovTimer=setInterval(()=>{left=Math.max(0,left-1);n.textContent=`${String(left/60|0).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`},1000)};
   w.append(n,go);ovb.append(w)}
  else{const go=el('button','go',it.action||'好的');go.onclick=closeContent;ovb.append(go)}
  if(it.diary){const lk=el('button','lnk',it.diary.btn||'翻看过往');lk.onclick=()=>openDiary(it);ovb.append(lk)}}
 if(it.type==='book')renderBook(it);
 if(it.type==='fishing')renderFishing(it);
 if(it.type==='emotion')renderEmotion(it);
 if(it.type==='feed')renderFeed(it);
 if(it.type==='quest')renderQuest(it);
 if(it.type==='letter'){const l=el('ol','ltr');(it.list||[]).forEach(s=>l.append(el('li','',s)));ovb.append(l);if(it.sign)ovb.append(el('p','from',it.sign))}
 if(it.type==='choice'){const row=el('div','opts');(it.options||[]).forEach(o=>{const b=el('button','go',o.label);
   b.onclick=()=>{const P=ovP,I=(window.CONTENT||{}).items||{};if(o.go&&I[o.go])openContent(P,{id:o.go,...I[o.go]});else closeContent();if(o.do&&ACTIONS[o.do])ACTIONS[o.do](P);if(o.say)talk(P&&P.g||(CAT&&CAT.g),o.say,2.2)};row.append(b)});ovb.append(row)}
 const x=el('button','x','×');x.setAttribute('aria-label','关闭');x.onclick=closeContent;ovb.append(x);
 ov.hidden=false;x.focus()}
// 过往日记（入口在产品卡上，content.js 里的 diary；内容现在是模拟的）
function openDiary(it){const D=it.diary,L=D.list||[];ovb.className='pk ovb diary';ovb.replaceChildren();
 if(it.placeholder)ovb.append(el('span','badge',PH_BADGE));
 ovb.append(el('h3','',D.title||'过往'));
 const wk=el('div','wk');L.slice().reverse().forEach(e=>{const d=el('i');d.style.background=e.col||'#ddd';d.title=e.date+' '+e.mood;wk.append(d)});ovb.append(wk); // 最近几天的心情色点
 const ul=el('ul','dl');L.forEach(e=>{const li=el('li'),hd=el('div','dh'),tag=el('span','mood',e.mood);tag.style.background=e.col||'#eee';hd.append(el('b','',e.date),tag);li.append(hd,el('p','',e.text));ul.append(li)});ovb.append(ul);
 const bk=el('button','lnk','← 返回');bk.onclick=()=>{const p=ovP;openContent(p)};ovb.append(bk);
 const x=el('button','x','×');x.setAttribute('aria-label','关闭');x.onclick=closeContent;ovb.append(x);bk.focus()}
// 手册：分页，最后点「已阅」关掉；then＝读完再弹哪一条
// 情绪卡：先一行字演出你做了什么 → 卡片翻出来：名字、在情绪四象限的哪一格（小图上一个点）、身体信号 / 它想告诉你 / 试试看
function renderEmotion(it){const e=Math.max(-1,Math.min(1,it.energy||0)),v=Math.max(-1,Math.min(1,it.pleasant||0));
 const Q=e>=0?(v>=0?['高能量 · 愉快','#ffc93c']:['高能量 · 不愉快','#ff6b5b']):(v>=0?['低能量 · 愉快','#5fcf86']:['低能量 · 不愉快','#6aa8ff']);
 const act=el('p','emoact',it.act||''),card=el('div','emocard');card.style.setProperty('--q',Q[1]);
 const hd=el('div','emohd'),nm=el('div','emonm');nm.append(el('b','',it.name||''),el('i','',it.en||''));hd.append(nm,el('span','emoq',Q[0]));
 const cx=60+v*44,cy=60-e*44,map=el('div','emomap');
 map.innerHTML=`<svg viewBox="0 0 120 120" aria-label="情绪四象限：${Q[0]}"><rect x="6" y="6" width="54" height="54" fill="#ff6b5b"/><rect x="60" y="6" width="54" height="54" fill="#ffc93c"/><rect x="6" y="60" width="54" height="54" fill="#6aa8ff"/><rect x="60" y="60" width="54" height="54" fill="#5fcf86"/>
  <path d="M60 4V116M4 60H116" stroke="#2a1b33" stroke-width="1.6" opacity=".55"/><text x="64" y="15" font-size="8.5">能量高</text><text x="64" y="112" font-size="8.5">能量低</text><text x="9" y="56" font-size="8.5">不愉快</text><text x="88" y="56" font-size="8.5">愉快</text>
  <circle class="ring" cx="${cx}" cy="${cy}" r="7"/><circle cx="${cx}" cy="${cy}" r="5.5" fill="#fff" stroke="#2a1b33" stroke-width="2.4"/></svg>`;
 const dl=el('dl','emodl');[['身体信号',it.body],['它想告诉你',it.means],['试试看',it.try]].forEach(([k,x])=>{if(x){dl.append(el('dt','',k),el('dd','',x))}});
 const body=el('div','emobody');body.append(map,dl);
 const n=new Set(Object.keys(XS.seen).filter(k=>k.startsWith('forest:情绪树')).map(k=>k.split('#')[1]%6)).size;card.append(hd,body,el('p','emocnt',`情绪卡 ${n} / 6`));
 ovb.append(act,card);const tm=setTimeout(()=>card.classList.add('on'),1100);ovClean=()=>clearTimeout(tm)}
// 悬赏板：任务清单，进度直接看玩过哪些交互点（key 前缀；emo＝按六种情绪算）
function renderQuest(it){const S1=Object.keys(XS.seen),L=(it.list||[]).map(q=>{const hit=S1.filter(k=>k.startsWith(q.key)),n=q.n||1,h=Math.min(n,q.emo?new Set(hit.map(k=>k.split('#')[1]%6)).size:hit.length);return{...q,n,h,ok:h>=n}});
 ovb.append(el('p','qsum',`已完成 ${L.filter(q=>q.ok).length} / ${L.length}`));const ul=el('ul','ql');
 L.forEach(q=>{const li=el('li',q.ok?'ok':''),hd=el('div','qh');hd.append(el('b','',q.title),el('span','qz',q.zone));const ft=el('div','qf');ft.append(el('span','',`报酬：${q.reward}`),el('b','',q.ok?'已完成':q.n>1?`${q.h} / ${q.n}`:'未完成'));li.append(hd,el('p','',q.text),ft);ul.append(li)});ovb.append(ul)}
// 报纸信息流：一条条资讯卡（有截图就直接放截图，没有就用标题 + 阅读/赞），点了只是晃一下提示「打不开」
function renderFeed(it){if(it.sub)ovb.append(el('p','fsub',it.sub));const list=el('div','feed'),tip=el('p','ftip','');
 (it.list||[]).forEach(n=>{const c=el('button','fcard');c.setAttribute('aria-label',n.title||'资讯');
  if(n.img){const im=document.createElement('img');im.src=n.img;im.alt=n.title||'';im.loading='lazy';c.append(im)}
  else{c.append(el('b','',n.title||''),el('span','',`阅读 ${n.read||0}　赞 ${n.like||0}`))}
  c.onclick=()=>{c.classList.remove('nope');void c.offsetWidth;c.classList.add('nope');tip.textContent='（报纸上的文章，这里只能看看标题～）';clearTimeout(tip._t);tip._t=setTimeout(()=>tip.textContent='',1800)};list.append(c)});
 ovb.append(list,tip)}
function renderBook(it){const pg=it.pages||[];let i=0;const box=el('div','bpage'),nav=el('div','bnav'),pv=el('button','lnk','‹ 上一页'),nx=el('button','lnk','下一页 ›'),no=el('span','bno'),ok=el('button','go',it.done||'已阅');
 const show=()=>{const p=pg[i]||{};box.replaceChildren(el('h4','',p.h||''),el('p','txt',p.text||''));no.textContent=`${i+1} / ${pg.length}`;pv.style.visibility=i>0?'':'hidden';nx.style.visibility=i<pg.length-1?'':'hidden'};
 pv.onclick=()=>{if(i>0){i--;show()}};nx.onclick=()=>{if(i<pg.length-1){i++;show()}};
 ok.onclick=()=>{const I=(window.CONTENT||{}).items||{};if(it.then&&I[it.then])openContent(ovP,{id:it.then,...I[it.then]});else closeContent()};
 nav.append(pv,no,nx);ovb.append(box,nav,ok);show()}
// 钓鱼小游戏：抛竿 → 等浮漂动（随机 1.5~4 秒）→ 咬钩后力度条来回跑，点「收竿」停在绿区就钓上来
function renderFishing(it){const FISH=it.fish||[{n:'小鲫鱼',c:'#9fb4c8'}],w=el('div','fish'),pond=el('div','fpond'),bob=el('i','fbob'),msg=el('p','fmsg','鱼干挂好了。'),bar=el('div','fbar'),zone=el('b'),cur=el('i'),btn=el('button','go','抛竿'),log=el('p','flog');
 bar.append(zone,cur);bar.hidden=true;pond.append(bob);w.append(pond,msg,bar,btn,log);ovb.append(w);
 const S=window.__fishLog||(window.__fishLog=[]);const upd=()=>{log.textContent=S.length?`今天钓到：${S.join('、')}`:''};upd();
 let st='idle',tm=null,raf=0,x=0,v=1,z0=0,zw=.22;
 let lt=0;const run=now=>{const d=lt&&now?Math.min(.1,(now-lt)/1000):0;lt=now||0;x+=v*d*1.1*(1+S.length*.08);if(x>1||x<0){v=-v;x=Math.max(0,Math.min(1,x))}cur.style.left=x*100+'%';raf=requestAnimationFrame(run)};
 const reset=t=>{st='idle';cancelAnimationFrame(raf);clearTimeout(tm);bar.hidden=true;bob.className='fbob';btn.textContent='再抛一竿';msg.textContent=t};
 btn.onclick=()=>{if(st==='idle'){st='wait';bob.className='fbob in';msg.textContent='静静等……';btn.textContent='收竿';
   tm=setTimeout(()=>{st='bite';bob.className='fbob in bite';msg.textContent='咬钩啦！看准绿色收竿！';z0=.1+Math.random()*(.8-zw);zone.style.left=z0*100+'%';zone.style.width=zw*100+'%';bar.hidden=false;x=0;v=1;lt=0;raf=requestAnimationFrame(run);
    tm=setTimeout(()=>{if(st==='bite')reset('鱼溜走了……')},4500)},1500+Math.random()*2500)}
  else if(st==='wait')reset('太早啦，鱼还没来。')
  else if(st==='bite'){if(x>=z0&&x<=z0+zw){const f=FISH[Math.random()*FISH.length|0];S.push(f.n);upd();reset(`钓到了一条 ${f.n}！`);bob.className='fbob got';bob.style.setProperty('--fc',f.c||'#9fb4c8')}else reset('哎呀，线松了，鱼跑了。')}};
 ovClean=()=>{cancelAnimationFrame(raf);clearTimeout(tm)}}
let ovClean=null;
function closeContent(){if(ovClean){ovClean();ovClean=null}if(!viewing)return;viewing=false;ov.hidden=true;clearInterval(ovTimer);const v=ovb.querySelector('video');if(v)v.pause();canvas.focus()}
ov.addEventListener('click',e=>{if(e.target===ov)closeContent()});

/* 冯老师（黄白小猫）
   · 情绪森林：随机一朵蘑菇下藏着，走近跳出来（+5 分），之后是交互点 'forest:冯老师'：rua 一下 → 日签卡 · 喂猫条 → 呼噜呼噜
   · 好生活之城：蹲在健身房门口左右蹦，交互点 'town:冯老师'：拿着海岛宝箱的体验卡来 → 选一天里的锚点 */
let CAT=null;const CS=1.45; // 猫的大小
function makeCat(){const g=new THREE.Group(),c=s=>sc(s),W='#f7f1ea',Y='#f5c440',PK='#f4a6b4',DK='#1f3550';
 const P=CUR;CUR=g; // 借用 mk 画在自己的组里
 const cap=(r,th,col,o)=>mk(new THREE.SphereGeometry(r,14,8,0,2*PI,0,th),c(col),o); // 球顶一块：黄色花斑
 mk(G.sph(.1,14,10),c(W),{p:[0,.1,0],s:[1,1.05,1.25]});                              // 身子（白）
 cap(.103,PI*.42,Y,{p:[0,.1,-.01],s:[1,1.05,1.25],r:[-.35,0,0],ol:false});            // 背上的黄斑
 mk(G.sph(.088,14,10),c(W),{p:[0,.245,.06]});                                         // 头（白）
 cap(.091,PI*.3,Y,{p:[0,.245,.06],r:[.15,0,0],ol:false});                             // 头顶黄斑
 mk(G.sph(.03,8,6),c(Y),{p:[-.04,.215,.125],s:[1,.8,.6],ol:false,cast:false});        // 嘴边一小块黄
 mk(G.sph(.011,6,4),c(PK),{p:[0,.235,.148],ol:false,cast:false});                     // 鼻子
 [-1,1].forEach(k=>{
  mk(G.cone(.038,.075,4),c(W),{p:[k*.052,.33,.05],r:[0,0,-k*.35]});                   // 耳朵
  mk(G.cone(.02,.045,4),c(PK),{p:[k*.05,.325,.072],r:[0,0,-k*.35],ol:false,cast:false}); // 耳朵里粉
  mk(G.sph(.026,10,8),c('#ffffff'),{p:[k*.034,.255,.128],s:[1,1,.55]});                // 大圆眼
  mk(G.sph(.009,6,4),c(DK),{p:[k*.03,.257,.142],ol:false,cast:false});                 // 眼珠
  mk(G.sph(.032,8,6),c(W),{p:[k*.045,.03,.11],s:[1,.7,1.3]})});                        // 前爪
 const tail=new THREE.Group();tail.position.set(0,.06,-.11);g.add(tail);               // 尾巴：竖起来，白黄相间，尖儿是白的
 [W,Y,W,Y].forEach((col,i)=>mk(G.cyl(.022,.024,.06,8),c(col),{p:[0,.03+i*.06,-i*.012],r:[-.2,0,0],to:tail,ol:i===0}));
 mk(G.sph(.03,8,6),c(W),{p:[.01,.27,-.04],to:tail});
 CUR=P;S.add(g);return{g,tail}}
const catPt=(key,x,y,z,g)=>({name:'冯老师',key,def:{verb:'content'},g,objs:[g],x,y,z,ry:0,top:y+.5,half:.15,armed:true,cdT:-1,used:false,stand:nearestIn(LAND,x,z,.6),reach:'主区域',range:.75,cat:true});
if(B.id==='forest'){const MN={ok:MAINOK,fl:FL},ms=PTS.filter(p=>p.name==='mushroom'&&p.g&&p.g.parent&&nearestIn(MN,p.x,p.z,.45)>=0);
 if(ms.length){const m=ms[Math.random()*ms.length|0],{g,tail}=makeCat();g.position.set(m.x,m.y,m.z);g.scale.setScalar(.001);g.visible=false;
  CAT={m,g,tail,st:0,t:0,x1:0,y1:0,z1:0,say:0,purr:0,pt:null}}}
if(B.id==='town'&&window.TOWN_PLAN){const {g,tail}=makeCat(),[cx,cz]=TOWN_PLAN.cat; // 健身房门边，左右各 .2 两个落点
 const spots=[-.2,.2].map(o=>{const x=cx+o,z=cz,k=nearestIn(LAND,x,z,.4);return[x,k>=0?FL[k]:.3,z]});
 g.position.set(...spots[0]);g.scale.setScalar(CS);
 CAT={g,tail,st:4,t:0,say:0,purr:0,spots,si:0,hopT:0,pt:catPt('town:冯老师',...spots[0],g)};PTS.push(CAT.pt)}
const meowEl=document.getElementById('meow');
const SAY={g:null,t:0,dy:.5};function talk(g,txt,dur,dy=.5){if(!g)return;meowEl.textContent=txt;meowEl.hidden=false;SAY.g=g;SAY.t=dur;SAY.dy=dy} // 头顶说话气泡（冯老师、羊都用）
A.push((t,dt)=>{if(SAY.t<=0)return;SAY.t-=dt;const p=SAY.g.position;sv1.set(p.x,p.y+SAY.dy,p.z).project(cam);meowEl.style.left=(sv1.x+1)/2*innerWidth+'px';meowEl.style.top=(1-sv1.y)/2*innerHeight+'px';if(SAY.t<=0)meowEl.hidden=true});
function catSay(txt,dur){if(CAT)talk(CAT.g,txt,dur)}
function catPurr(){if(!CAT)return;CAT.purr=3.2;catSay('呼噜呼噜……',3);const p=CAT.g.position;puff(p.x,p.y+.35,p.z,'#ff9ad0',8)} // 喂猫条
function catRua(){if(!CAT)return;CAT.purr=1.2;const p=CAT.g.position;puff(p.x,p.y+.3,p.z,'#fff6d6',7)}
function catFace(C,dt,t){const g=C.g,aC=Math.atan2(cam.position.x-g.position.x,cam.position.z-g.position.z),aP=Math.atan2(px-g.position.x,pz-g.position.z);let dp=aP-aC;dp=Math.atan2(Math.sin(dp),Math.cos(dp));
 let d=aC+dp*.35-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*4); // 面朝观众，稍微偏头看你
 C.tail.rotation.z=Math.sin(t*(C.purr>0?7:3))*.3}
A.push((t,dt)=>{if(!CAT)return;const C=CAT,g=C.g;
 if(C.st===0){if(mode==='walk'&&Object.keys(XS.seen).some(k=>k.startsWith('forest:house'))&&Math.hypot(C.m.x-px,C.m.z-pz)<.85&&Math.abs(C.m.y-py)<.5){ // 走近：跳出来
   const dx=px-C.m.x,dz=pz-C.m.z,l=Math.hypot(dx,dz)||1,k=nearestIn({ok:MAINOK,fl:FL},C.m.x+dx/l*.38-dz/l*.18,C.m.z+dz/l*.38+dx/l*.18,.5);
   C.x1=k>=0?kx(k):C.m.x+dx/l*.38;C.z1=k>=0?kz(k):C.m.z+dz/l*.38;C.y1=k>=0?FL[k]:C.m.y;
   C.st=1;C.t=0;g.visible=true;react(C.m,'bounce');puff(C.m.x,C.m.y+.25,C.m.z,'#fff1b8',9);catSay('喵嗷嗷～～',2.6)}return}
 C.t+=dt;
 if(C.st===1){const k=Math.min(1,C.t/.7),e=1-(1-k)*(1-k);
  g.position.set(C.m.x+(C.x1-C.m.x)*e,C.m.y+(C.y1-C.m.y)*k+Math.sin(k*PI)*.55,C.m.z+(C.z1-C.m.z)*e);
  g.scale.setScalar(CS*Math.min(1,.2+k*1.6));g.rotation.y=Math.atan2(C.x1-C.m.x,C.z1-C.m.z)+(1-k)*PI*2;
  if(k>=1){C.st=2;C.t=0;
   if(!XS.seen['forest:冯老师']){XS.seen['forest:冯老师']=1;XS.score+=5;saveXS();
    scoreN.textContent=XS.score;scoreEl.classList.remove('bump');void scoreEl.offsetWidth;scoreEl.classList.add('bump');floatTxt(C.x1,C.y1+.6,C.z1,'+5')}
   C.pt=catPt('forest:冯老师',C.x1,C.y1,C.z1,g);PTS.push(C.pt)}} // 落地后变成交互点：靠近冒气泡 → 弹窗
 else if(C.st===4){ // 健身房门口：左右蹦来蹦去（你靠近或在看卡片时停下来看你）
  const near=Math.hypot(g.position.x-px,g.position.z-pz)<.9||viewing;C.hopT-=dt;
  if(C.hop){const h=C.hop,k=Math.min(1,(h.t+=dt)/.38);g.position.set(h.a[0]+(h.b[0]-h.a[0])*k,h.a[1]+(h.b[1]-h.a[1])*k+Math.sin(k*PI)*.16,h.a[2]+(h.b[2]-h.a[2])*k);
   g.rotation.y+=Math.atan2(Math.sin(h.ang-g.rotation.y),Math.cos(h.ang-g.rotation.y))*Math.min(1,dt*12);
   if(k>=1){C.hop=null;C.hopT=.5+Math.random()*.7;C.land=.25}}
  else{if(C.hopT<=0&&!near){const a=C.spots[C.si],b=C.spots[C.si^1];C.si^=1;C.hop={a,b,t:0,ang:Math.atan2(b[0]-a[0],b[2]-a[2])}}else catFace(C,dt,t)}
  const sq=C.land>0?(C.land-=dt,C.land/.25):0,pr=C.purr>0?Math.sin(t*16)*.035*Math.min(1,C.purr):0;C.purr=Math.max(0,C.purr-dt);
  g.scale.set(CS*(1+.12*sq+pr),CS*(1-.18*sq-pr),CS*(1+.12*sq+pr));C.tail.rotation.z=Math.sin(t*5)*.3;
  C.pt.x=g.position.x;C.pt.z=g.position.z;C.pt.top=g.position.y+.5}
 else{const sq=Math.max(0,1-C.t/.35),pr=C.purr>0?Math.sin(t*16)*.035*Math.min(1,C.purr):0;C.purr=Math.max(0,C.purr-dt);
  g.scale.set(CS*(1+.15*sq+pr),CS*(1-.2*sq-pr),CS*(1+.15*sq+pr)); // 落地压扁回弹 / 呼噜时一鼓一鼓
  catFace(C,dt,t)}
 });

/* 选项按钮的动作（content.js 里 options 的 do） */
/* 树洞信：看完榕树的卡片，关掉后从树冠飘下一封信；落地后变成交互点 → 自我关怀清单（content.js 的 letter-care）。这一趟只掉一封 */
{const tr=B.id==='forest'&&PTS.find(p=>p.name==='banyan');
 if(tr&&typeof letterProp==='function'){let st=0,k=0,g,a,b;tr.onOpen=()=>{if(!st)st=1};
  A.push((t,dt)=>{
   if(st===1&&!viewing){const f=tr.ry,fx=Math.sin(f),fz=Math.cos(f); // 树洞正前方左右两个落点，挑离你远一点的，别砸在脚下
    const c=[-.5,.5].map(o=>nearestIn(LAND,tr.x+fx*1.15+fz*o,tr.z+fz*1.15-fx*o,.6)).filter(i=>i>=0).sort((i,j)=>Math.hypot(kx(j)-px,kz(j)-pz)-Math.hypot(kx(i)-px,kz(i)-pz))[0];
    if(c==null){st=9;return}b=[kx(c),FL[c],kz(c)];a=[tr.x+fx*.75,tr.y+1.5,tr.z+fz*.75];const P=CUR;CUR=S;g=letterProp(...a,.6);CUR=P;g.scale.setScalar(1.15);react(tr,'wiggle');puff(...a,'#9fe07a',8);st=2;k=0}
   else if(st===2){k=Math.min(1,k+Math.min(dt||0,.05)/1.7);const e=1-k,w=Math.sin(k*13)*e;g.position.set(a[0]+(b[0]-a[0])*k+w*.16,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k-w*.16);g.rotation.set(w*.5,.6+k*2.4,w*.7);
    if(k>=1){st=3;puff(b[0],b[1]+.08,b[2],'#fff6dc',6);
     PTS.push({name:'树洞信',key:'forest:树洞信',def:{verb:'content'},g,objs:[g],x:b[0],y:b[1],z:b[2],ry:0,top:b[1]+.28,half:.15,armed:true,cdT:-1,used:false,stand:nearestIn(LAND,b[0],b[2],.6),reach:'主区域',range:.85,prio:.6})}}
   else if(st===3&&!XS.seen['forest:树洞信'])g.position.y=b[1]+Math.max(0,Math.sin(t*4))*.05})}} // 没拆过：轻轻一跳一跳
const ACTIONS={purr:()=>catPurr(),rua:()=>catRua(),
 feedSheep:p=>{const sh=SHEEP.find(s=>s.g===p.g);if(!sh)return;sh.hold=2.2;sh.hopT=.5;puff(sh.g.position.x,sh.g.position.y+.45,sh.g.position.z,'#e8392c',6);talk(sh.g,'咩～！（嚼嚼）',2)},
 rideSheep:p=>{const sh=SHEEP.find(s=>s.g===p.g);if(sh)rideSheep(sh)}};

/* 番茄平原的羊：靠近点它先咩咩叫，弹「喂番茄 / 骑上去」。骑上去跟划艇一样是坐骑：方向键 / 点地面走，比走路快，右下角按钮下来 */
let RIDE=null;const RIDEY=.27,RIDESPD=1.7;
for(const p of PTS){if(p.name!=='sheep')continue;const sh=SHEEP.find(s=>s.g===p.g);if(!sh)continue;p.sheep=sh;p.range=.65;
 p.onOpen=()=>{if(sh.nap){sh.nap=false;sh.hopT=.5}sh.hold=Math.max(sh.hold,4);const a=Math.atan2(px-sh.g.position.x,pz-sh.g.position.z);sh.g.rotation.y=a-PI/2;talk(sh.g,'咩～咩～',1.6,.55)}}
if(SHEEP_IN&&SHEEP.length){const sh=SHEEP[SHEEP.length-1];
 if(mode==='walk'){sh.ridden=true;RIDE=sh;sh.y=py;sh.g.position.set(px,py,pz)}
 else{const k=nearestIn(LAND,px,pz,4);if(k>=0){const a=sh.t*.3+sh.ph;sh.y=FL[k];sh.cx=kx(k)-Math.cos(a)*.3;sh.cz=kz(k)-Math.sin(a)*.22}}} // 海岛是坐船从漩涡出来的：羊先上岸等着
let sheepChk=0;
A.push((t,dt)=>{sheepChk-=dt;const re=sheepChk<=0;if(re)sheepChk=.5;
 for(const p of PTS){if(!p.sheep)continue;const g=p.sheep.g;p.x=g.position.x;p.z=g.position.z;p.top=g.position.y+.5;if(p.sheep.ridden)p.cdT=T+1;if(re)p.stand=nearestIn(LAND,p.x,p.z,.6)}
 if(RIDE){const g=RIDE.g,mv=Math.min(1,spd/SPD);g.position.set(px,py+Math.abs(Math.sin(t*9))*.04*mv,pz);g.rotation.y=heading-PI/2;g.rotation.z=Math.sin(t*9)*.05*mv}});
function rideSheep(sh){if(mode!=='walk'||RIDE||hop)return;sh.ridden=true;const g=sh.g.position,gy=sh.y;discover({key:B.id+':骑羊',def:{score:2}});
 startHop(g.x,gy+RIDEY,g.z,()=>{py=gy;RIDE=sh})}
function dropSheep(){if(!RIDE)return;const sh=RIDE,g=sh.g;RIDE=null;sh.ridden=false;g.rotation.z=0;const a=sh.t*.3+sh.ph;sh.cx=g.position.x-Math.cos(a)*.3;sh.cz=g.position.z-Math.sin(a)*.22;sh.y=py;sh.hold=1.5}
function getOffSheep(){if(!RIDE||hop)return;const h=heading+PI/2;let k=nearestIn(LAND,px+Math.sin(h)*.32,pz+Math.cos(h)*.32,.4);if(k<0)k=nearestIn(LAND,px,pz,.8);
 dropSheep();py+=RIDEY;if(k>=0)startHop(kx(k),FL[k],kz(k));else py-=RIDEY}

/* 摩天轮：走到下面冒「上去」气泡 → 轮子停下，跳进最低的那个轿厢 → 轮子转起来（比平时快），转一整圈回到底下自动下来；
   在底下附近也可以按离开 / 方向键提前下。转到最高处脑花「哇——」一声 */
const FERPT=FER?{name:'ferris',key:B.id+':ferris',def:{verb:'ride',score:3},kind:'ferris',x:0,y:0,z:0,ry:0,top:1.2,half:.3,armed:true,cdT:-1,used:false,stand:-1,reach:'主区域',range:1.15}:null;
const ferSeat=c=>c.localToWorld(new THREE.Vector3(0,-.43,0)); // 坐在轿厢底板上，露出上半身
const ferLow=()=>{let b=null,by=1e9;for(const c of FER.cabs){const y=ferSeat(c).y;if(y<by){by=y;b=c}}return[b,by]};
let ferBottom=0;
if(FERPT){S.updateMatrixWorld(true);const [c,y]=ferLow();ferBottom=y;const v=ferSeat(c),k=nearestIn({ok:MAINOK,fl:FL},v.x,v.z+1.05,.8);
 Object.assign(FERPT,{x:v.x,y:k>=0?FL[k]:.3,z:v.z+.6,stand:k,top:y+.45});PTS.push(FERPT)}
function boardFerris(){if(!FER||mode!=='walk')return;dropSheep();coachEv('act');FER.hold=true;S.updateMatrixWorld(true);const [c]=ferLow(),v=ferSeat(c);
 startHop(v.x,v.y,v.z,()=>{mode='ferris';FER.cab=c;FER.turned=0;FER.top=false;FER.cT=0;FER.speed=1.7;FER.hold=false;camSet('ferris')})}
const ferAtBottom=()=>FER&&FER.cab&&ferSeat(FER.cab).y<ferBottom+.12;
function offFerris(){if(mode!=='ferris'||!FER.cab)return;FER.hold=true;const v=ferSeat(FER.cab),k=FERPT.stand>=0?FERPT.stand:nearestIn(LAND,v.x,v.z+1,1.2);if(k<0){FER.hold=false;return}
 mode='walk';FER.cab=null;FER.speed=1;camSet(null);startHop(kx(k),FL[k],kz(k),()=>{FER.hold=false});hop.y0=v.y}
function ferFollow(dt){if(mode!=='ferris'||hop||!FER.cab)return;const v=ferSeat(FER.cab);px=v.x;py=v.y;pz=v.z;me.g.position.copy(v);
 me.face=Math.atan2(cam.position.x-px,cam.position.z-pz);moveK=0;
 if(!FER.top&&v.y>ferBottom+4.5){FER.top=true;FER.cT=1.6;discover(FERPT);/* 到了最高处才算坐过：小地图这时铺开全城的提示 */talk(me.g,'哇——',2.4,.9)}
 FER.hold=viewing;if(FER.cT>0&&(FER.cT-=dt)<=0)openContent(FERPT); // 过了最高处弹名字卡，看卡片时轮子停着
 if(Math.abs(FER.turned)>PI*2-.05&&ferAtBottom())offFerris()} // 转满一圈回到底下：自动下车

/* 海岛帆船：靠近（走路或坐小船，2 以内；岸边离绕岛那艘最近 1.2~2.6）帆船停下、头顶冒气泡，点气泡 / 按 E 才弹「渴求冲浪」；走远就接着开 */
for(const sb of SAILS){sb.pt={name:'sailboat',key:'island:sailboat',def:{verb:'content'},g:sb.g,objs:[sb.g],x:sb.cx,y:.1,z:sb.cz,ry:0,top:.9,half:.3,armed:true,cdT:-1,used:false,stand:-1,reach:'坐船',range:2.2,boatOK:true,sail:sb};PTS.push(sb.pt)}
A.push((t,dt)=>{for(const sb of SAILS){const g=sb.g,p=sb.pt,d=Math.hypot(g.position.x-px,g.position.z-pz);p.x=g.position.x;p.z=g.position.z;p.y=Math.max(.1,py-.1);p.top=g.position.y+1.15;
 if(d<2&&(mode==='walk'||mode==='boat'))sb.hold=true;else if(d>2.6&&!(viewing&&ovP===p))sb.hold=false}});

/* 皮艇只有一艘：停在哪里算哪里，不会自己回来 */
// 峡谷的牛轭湖：平时盖着雾。船穿过藤帘划进湖里，雾散开，记作发现一处；船离开，雾再合拢
if(B.id==='desert'&&BOAT&&window.DESERT_PLAN){const g=CUR.children.find(o=>o.userData.fog),M=DESERT_PLAN.map;
 if(g)A.push(()=>{const inn=(M[Math.round(bz)+8]||'')[Math.round(bx)+8]==='o';g.userData.fog.open=inn?1:0;if(inn&&mode==='boat'&&!whirl)discover({key:'desert:oxbow',def:{score:2}})})}
/* 番茄平原：大棚最里面睡着一只溜进来的羊。叫醒以后它就在那条过道里溜达 */
if(B.id==='plains'&&window.PLAINS_PLAN){const [hx,hz]=PLAINS_PLAN.hid,sh=SHEEP.find(s=>s.cx===hx&&s.cz===hz);if(sh){const a=sh.t*.3+sh.ph;sh.nap=true;sh.cx-=Math.cos(a)*.3;sh.cz-=Math.sin(a)*.22}}
/* 好生活之城：树后睡着三只羊，点一下数一只（头顶冒 1、2、3），不会吵醒；数齐了好睡楼的钟敲一下 */
if(B.id==='town'&&window.TOWN_PLAN){const S3=TOWN_PLAN.sheep.map(([x,z])=>PTS.find(p=>p.sheep&&p.sheep.cx===x&&p.sheep.cz===z)).filter(Boolean),keys=S3.map((p,i)=>p.key='town:sheep#'+i),tower=PTS.find(p=>p.name==='church');
 const ring=()=>{const b=tower&&tower.g.userData.bell;if(!b)return;focusOn(tower);lockT=2.6;path=null;spd=0;setTimeout(()=>{b.t=0;for(let i=0;i<3;i++)setTimeout(()=>puff(tower.x+.55,tower.y+1.95,tower.z,'#ffe27a',7),i*420);discover({key:'town:bell',def:{score:3}})},700);
  setTimeout(()=>{if(camFocus&&camFocus.p===tower&&!viewing)focusEnd()},3600)};
 S3.forEach(p=>{const sh=p.sheep;sh.nap=true;p.used=!!XS.seen[p.key];p.onTake=()=>{const n=keys.filter(k=>XS.seen[k]).length;talk(sh.g,String(n),1.8,.6);if(n===3&&!XS.seen['town:bell'])setTimeout(ring,1300)}});
 for(const p of PTS)if(p.name==='sheep'&&!S3.includes(p)){p.def=DEFS.sheep;p.key='town:羊'}} // 从别的地块骑进来的那只：照样能喂、能骑
/* 正念海岛
   雾海：船划进去，只有身边一小圈散开；塔光一直指着沙洲，跟着光划到跟前，整片雾才散（记作发现），离开又合拢
   念头冲浪：左边小岛近海，浪托起船、再自己过去；什么都不用做，过三道就算会了
   伞下呼吸：塔光照过来，跟着呼吸圈一明一暗 */
if(B.id==='island'&&window.ISLAND_PLAN){const P=ISLAND_PLAN,fogG=CUR.children.find(o=>o.userData.fog),lh=PTS.find(p=>p.name==='lighthouse'),LT=lh&&lh.g.userData.light,fogs=new Set(P.fog.map(c=>key(...c)));
 const slow=matchMedia('(prefers-reduced-motion: reduce)').matches?16:8; // 和 walk.html 里呼吸圈的一圈一样长
 let surfN=0,br=null;const ahead=SURF.list.map(()=>false); // 这道浪还在船前面（东边）吗：从 true 变 false＝刚从船底下过去，船迎着浪划也算
 A.push((t,dt)=>{dt=Math.min(dt||0,.05);const sea=mode==='boat'&&!hop&&!whirl;
  if(fogG){const F=fogG.userData.fog,d=Math.hypot(px-P.bar[0],pz-P.bar[1]),f=fogs.has(key(cellC(px),cellC(pz))),was=F.open;
   F.open=d<(was?1.9:1.35)?1:0;F.at=f?[px,pz]:null;
   if(F.open&&!was)discover({key:'island:fog',def:{score:2}});
   if(LT)LT.lock=f||d<3.6}
  if(LT){const on=mode==='rest'&&!hop&&iAct&&iAct.look===lh;if(on){if(br==null||iAct.br!==1){iAct.br=1;br=0}else if(!iAct.open0&&viewing){iAct.open0=1;br=0}br+=dt;LT.look=[px,pz];LT.breath=.5-.5*Math.cos(br/slow*PI*2)}else{br=null;LT.look=null;LT.breath=null}}
  // 浪托船：A 里前面几个函数刚把船的高低摆好，这里往上加
  const q=BOAT.g;q.rotation.order='ZYX';const [y,sl]=SURF.at(bx,bz);if(y>.001){q.position.y+=y;q.rotation.z+=Math.max(-.4,Math.min(.4,Math.atan(sl)*.55));if(sea&&bx>SURF.x1+1.1&&okSea(bx-y*.3*dt,bz))bx-=y*.3*dt} // 顺着浪往岸边带一点点，靠近岸就不推了
  const inZ=sea&&Math.abs(bz-SURF.z)<SURF.w+.1&&bx<SURF.x0+.2&&bx>SURF.x1-.3;
  SURF.list.forEach((w,i)=>{const a=w.x>bx;if(inZ&&w.h>.2&&ahead[i]&&!a){if(surfN<3&&++surfN===3)discover({key:'island:surf',def:{score:3}})}ahead[i]=a});
  if(Math.hypot(bx-(SURF.x0+SURF.x1)/2,bz-SURF.z)>3.6)surfN=0})} // 划远了再回来，重新数
/* 码头「叫船」：牌子附近的水里浮上来一只小船，并且成为能坐的那只；小划艇同时最多 3 只，多的（最早的）沉底 */
const ROWS=BOAT?[{g:BOAT.g,orig:true}]:[],ROWMAX=3;
function callBoat(p){if(!BOAT||mode!=='walk')return;discover(p);lockT=.4;me.face=Math.atan2(p.x-px,p.z-pz);
 const cx=p.x,cz=p.z,far=(x,z)=>ROWS.every(r=>r.sink||Math.hypot(r.g.position.x-x,r.g.position.z-z)>.75);let k=-1;
 for(let r=.7;r<=2.4&&k<0;r+=.25)for(let i=0;i<16;i++){const a=i/16*PI*2,q=nearestIn(SEA,cx+Math.cos(a)*r,cz+Math.sin(a)*r,.2);if(q>=0&&far(kx(q),kz(q))&&Math.hypot(kx(q)-cx,kz(q)-cz)<2.6){k=q;break}}
 if(k<0)return;const x=kx(k),z=kz(k),g=BOAT.g.clone(true);g.position.set(x,-.45,z);g.rotation.set(0,Math.atan2(x-cx,z-cz)+PI/2,0);S.add(g);
 const R={g,t:0,rise:1};ROWS.push(R);puff(x,.15,z,'#d6f6ff',10);
 BOAT.g=g;bx=x;bz=z;bhd=g.rotation.y;bvx=bvz=0; // 新船就是能坐的那只
 const alive=ROWS.filter(r=>!r.sink);for(let i=0;alive.length-i>ROWMAX;i++){alive[i].sink=1;alive[i].t=0;puff(alive[i].g.position.x,.15,alive[i].g.position.z,'#d6f6ff',6)}}
A.push((t,dt)=>{for(let i=ROWS.length-1;i>=0;i--){const r=ROWS[i],g=r.g;
 if(r.rise){r.t+=dt;const k=Math.min(1,r.t/.9),e=1-Math.pow(1-k,3);g.position.y=-.45+e*(.57+Math.sin(t*1.6+1)*.03)+(k<1?Math.sin(k*PI)*.08:0);if(k>=1)r.rise=0}
 else if(!r.orig&&!r.sink){g.position.y=.12+Math.sin(t*1.6+i)*.03;g.rotation.z=Math.sin(t*1.3+i)*.05}
 if(r.sink){r.t+=dt;const k=Math.min(1,r.t/1.2);if(r.orig)g.position.y-=k*.7;else g.position.y=.12-k*.7;g.rotation.z=k*.4; // 原来那只的上下晃在前面已经设好 y，这里往下压
  if(k>=1){g.visible=false;if(!r.orig)S.remove(g);ROWS.splice(i,1)}}}});

/* debug=1：控制台列出所有交互点 + 站位标柱（绿＝主区域走得到 · 黄＝要坐船 · 红＝走不到） */
if(DEBUG){console.table(PTS.map(p=>({编号:p.key,动词:p.def.verb,站位:p.reach||'（擦碰）',内容:p.def.verb==='content'||p.def.content?(contentFor(p).id||'未配'):''})));
 for(const p of PTS){if(p.def.verb==='poke')continue;const k=p.stand,m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.6,6),new THREE.MeshBasicMaterial({color:k<0?'#ff3b3b':p.reach==='主区域'?'#2bd46a':'#ffc21a'}));
  m.position.set(k>=0?kx(k):p.x,(k>=0?FL[k]:p.y)+.3,k>=0?kz(k):p.z);S.add(m)}}

/* ---------- 右上角小地图（src/walk/minimap.js；标哪些任务 / 彩蛋在 content.js 的 map） ---------- */
const MM=window.MiniMap?MiniMap({id:B.id,isle:B.id==='island'?window.ISLAND_PLAN:null,farm:B.id==='plains'&&window.PLAINS_PLAN,city:B.id==='town'&&window.TOWN_PLAN,th0,N,sc,water:WATERC,grid:{GW,RES,ORG,FL,ground},pts:PTS,props:MAPP,gates:GATES,train:TRAIN,marks:((window.CONTENT||{}).map||{})[B.id]||[],
 boat:()=>BOAT&&mode!=='boat'?[bx,bz]:null,seen:()=>XS.seen,busy:()=>viewing||picking||leaving,focus:()=>canvas.focus(),
 state:()=>({x:px,z:pz,heading:me.face!=null?me.face:heading,look:sph.theta})}):null;

/* ---------- 循环 ---------- */
document.getElementById('load').remove();

/* ---------- 第一次落地的小引导（只教一次，PROFILE.flag('walk')） ----------
   ① 走一走 → ② 点头顶的气泡互动 → ③ 传送门能去别的地块 / 回飞船。每步做到了自动翻下一步，× 可以跳过 */
var COACH=null;
function coachEv(k){if(COACH)COACH(k)}
if(!PROFILE.flag('walk')&&!DEBUG){
 const touch=matchMedia('(pointer:coarse)').matches,box=document.getElementById('coach');
 const STEPS=[
  {k:'move',t:'走一走',d:touch?'点一下地面，脑花就走过去；也可以用左下角的摇杆。':'用 WASD / 方向键走路，或者直接点地面。'},
  {k:'act',t:'和东西玩一玩',d:touch?'走近会冒出头顶气泡的东西，点气泡就能互动。':'走近会冒出头顶气泡的东西，点气泡或按 E 就能互动。'},
  {k:'gate',t:'想换个地方？',d:B.id==='island'?'坐小船开进海上的漩涡，就能去别的地块，或者回飞船。':B.id==='desert'?'坐上河边的皮艇往上游划，瀑布后面好像透着光。撞进去看看？':B.id==='plains'?'北边有座冻库，门没关严，往外冒着冷气。推开门看看？':B.id==='town'?'顺着地铁口的楼梯往下走，底下透着光。':'每块地边上都有一扇传送门，走进去就能去别的地块，或者回飞船。'}];
 let i=0,tm=0;hint.classList.add('off');hinted=true;
 const show=()=>{const S=STEPS[i];if(!S||!COACH)return;box.innerHTML=`<span class="cn">${i+1} / ${STEPS.length}</span><b>${S.t}</b><p>${S.d}</p><button class="x" aria-label="跳过引导">×</button>`;
  box.hidden=false;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');box.querySelector('.x').onclick=end;
  clearTimeout(tm);if(i===STEPS.length-1)tm=setTimeout(end,12000)}; // 最后一步不用做到，看一会儿就收
 const end=()=>{COACH=null;clearTimeout(tm);box.hidden=true;PROFILE.setFlag('walk')};
 COACH=k=>{if(k!==STEPS[i].k)return;i++;if(i>=STEPS.length){end();return}setTimeout(show,i===1?700:300)};
 setTimeout(show,900)}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 if(!leaving&&!picking&&!viewing)step(dt);whirlFrame(dt);npc(T);soakFrame(dt);
 for(const f of A)f(T,dt);
 trainTrack(dt);rideFollow();ferFollow(dt);xray(mode==='train'&&!hop?(solidAt(px,py,pz)?'all':'hide'):SOAK||(BOAT&&BOAT.k&&mode==='boat'&&!hop)?'hide':'');
 if(BOAT&&mode==='boat'&&!hop)me.g.position.y=BOAT.g.position.y+BSEAT; // 船上下晃，人跟着
 camStep(dt);C.update();
 fadeClouds(dt);interactFrame(dt);
 markT+=dt;mark.material.opacity=Math.max(0,.9-markT*1.2);mark.scale.setScalar(1+markT*.6);
 if(MM)MM.tick(now);
 rend.render(S,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.WALK={MM,setNear,step,whirlFrame,walkTo,camStep,get camOv(){return camOv},get ghost(){return ghostT>0},openContent,closeContent,get shoves(){return shoves},get rescues(){return rescues},rescue,tp(x,y,z){px=x;py=y;pz=z;path=null},cam,NPC,TRAIN,get pos(){return[px,py,pz]},get mode(){return mode},get boat(){return[bx,bz]},get whirl(){return whirl&&whirl.ph},get picking(){return picking},PTS,doPt,goPt,tapPt,get path(){return path},get hot(){return hot},get score(){return XS.score},ST,BST,FL,at,me,GATES,plan,LAND,SEA,nearestIn,rotCam,get camTh(){return camTh},get CAT(){return CAT},SHEEP,get RIDE(){return RIDE},SAILS,ROWS,get XS(){return XS},callBoat}; // 调试用
})();
