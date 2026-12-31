/* 小星球生成：五个地块在球面上自然衔接
   - 分区：球面上 5 个中心点 + 噪声扭曲 → 边界是弯曲的自然形状，不是直线拼贴
   - 交界：t=0 在边界、t=1 在腹地；高度/颜色/道具密度都按 t 渐变
   - 特殊衔接：森林↔峡谷隆起山脉；任何地块挨海自然形成沙滩海岸；河流穿过森林/平原/城市入海
   - 高度量化成台阶，侧壁用泥土色，呼应浮空地块的体素切面
   - 道具全部 InstancedMesh（一种道具 = 1 次绘制），地标复用地块里的同款模型缩小 */
const PL=(()=>{
const RAD=4,LV=.045;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
const ss=(a,b,x)=>sm(clamp((x-a)/(b-a),0,1));

/* ---------- 噪声 ---------- */
const perm=new Uint8Array(512);{const r=rng(2024),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)perm[i]=a[i&255]}
function vn(x,y,z){const X=Math.floor(x),Yy=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Yy),w=sm(z-Z);
 const h=(i,j,k)=>perm[(perm[(perm[(X+i)&255]+Yy+j)&255]+Z+k)&255]/127.5-1;
 return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w)}
function fbm(x,y,z,o=3){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f,z*f);a*=.5;f*=2.03}return s}
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};

/* ---------- 分区（顺序与 BIOMES 一致） ----------
   at：[经度, 纬度]（正对开场镜头的那条是经度 0，往东为正）；w：越大占地越多。
   位置按策划的分区关系排（2026-12-29）：森林在北，峡谷在它南边，平原在峡谷东边，城在峡谷和平原的南边，海岛在森林东边的海里 */
const REG=[
 {id:'forest',at:[-14,74],w:0},
 {id:'desert',at:[-44,19],w:.05},
 {id:'plains',at:[26,15],w:.08},
 {id:'town',at:[-10,-29],w:-.03},
 {id:'island',at:[150,2],w:.14}
];
REG.forEach(r=>{const lo=r.at[0]*PI/180,la=r.at[1]*PI/180;r.v=new THREE.Vector3(Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo))});
const I={};REG.forEach((r,i)=>I[r.id]=i);
const BW=.24,HERO=.24;
/* 列车进山的洞口后面加高的一层台地（只在展示页）：正中 [经度, 纬度]、半径（弧度）、高度 */
const HILL={at:[-87.6,38.7],r:.112,h:.54},HV=(([o,a])=>new THREE.Vector3(Math.cos(a)*Math.sin(o),Math.sin(a),Math.cos(a)*Math.cos(o)))(HILL.at.map(q=>q*PI/180));
let TOWN=null; // 干净画风里城按 planet-town.js 的分区搭，河不进城（build 里打开）

function baseH(i,x,y,z,inner,ha){
 const n=fbm(x*4,y*4,z*4);
 switch(REG[i].id){
  case'forest':return ha<HERO?.135:.12+.11*(n*.5+.5);
  case'desert':{if(ha<HERO)return .135;const m=fbm(x*3+5,y*3,z*3);return .12+(m>.06?.18:0)+(m>.26?.14:0)}
  case'plains':return .09+.02*n;
  case'town':return .1;
  case'island':{if(ha<HERO*.9)return .09;if(ha<HERO*1.35)return lerp(.09,-.05,(ha-HERO*.9)/(HERO*.45));
   const m=fbm(x*3.6+9,y*3.6,z*3.6);const floor=-.05-.2*inner+.04*n;return m>.3?Math.max(floor,.03+(m-.3)*.7):floor}
 }}

/* 球面任一方向的全部信息 */
function field(x,y,z){
 const wx=x+.32*fbm(x*1.7+11,y*1.7,z*1.7),wy=y+.32*fbm(x*1.7,y*1.7+23,z*1.7),wz=z+.32*fbm(x*1.7,y*1.7,z*1.7+37);
 const l=Math.hypot(wx,wy,wz),qx=wx/l,qy=wy/l,qz=wz/l;
 let a1=9,a2=9,i1=0,i2=0;
 for(let i=0;i<5;i++){const v=REG[i].v,a=Math.acos(clamp(qx*v.x+qy*v.y+qz*v.z,-1,1))-REG[i].w;if(a<a1){a2=a1;i2=i1;a1=a;i1=i}else if(a<a2){a2=a;i2=i}}
 const t=Math.min(1,(a2-a1)/BW);
 const ha=i=>Math.acos(clamp(x*REG[i].v.x+y*REG[i].v.y+z*REG[i].v.z,-1,1));
 const ha1=ha(i1);
 let h=lerp(baseH(i2,x,y,z,0,ha(i2)),baseH(i1,x,y,z,t,ha1),.5+.5*sm(t));
 let mtn=0;
 // 森林↔峡谷：交界隆起山脉
 if((i1===I.forest&&i2===I.desert)||(i1===I.desert&&i2===I.forest)){mtn=(1-t)**1.5*(.7+.6*(fbm(x*6,y*6,z*6)*.5+.5));h+=.36*mtn}
 // 平原↔城市：一点点缓坡，城市坐在台地上
 // 河流：森林、平原、城市里蜿蜒，低于海面就自然露出水
 let river=false;
 if(h>0&&mtn<.25&&ha1>HERO+.06&&(i1===I.forest||i1===I.plains||i1===I.town)){
  const rv=Math.abs(fbm(x*1.5+3,y*1.5+1,z*1.5+7,2));if(rv<.014*(!TOWN?1:i1===I.town?0:i2===I.town?ss(.02,.45,t):1)){h=-.03;river=true}} // 流到城边慢慢收细
 // 平原↔峡谷：一条界河，番茄列车从这里过桥
 if(t<.2&&h>0&&((i1===I.plains&&i2===I.desert)||(i1===I.desert&&i2===I.plains))){h=-.03;river=true}
 if(TOWN&&i1===I.desert){const q=x*HV.x+y*HV.y+z*HV.z;if(q>.97&&Math.acos(Math.min(1,q))<HILL.r+.02*fbm(x*7,y*7,z*7)){h=Math.max(h,HILL.h);mtn=0}}
 if(TOWN&&i1===I.town&&h>.1)h=.1; // 城里全平
 // 量化成台阶
 h=h>0?Math.ceil(h/LV)*LV:Math.floor(h/.05)*.05;
 return{i1,i2,t,h,mtn,river,ha1}}

/* ---------- 配色 ---------- */
const C=s=>new THREE.Color(s);
const PAL={
 forest:{top:['#5cb94c','#4ea843','#67c257','#4a9f43'].map(C),side:C('#7a5236')},
 desert:{top:['#f4cf7c','#efc46c'].map(C),mesa:['#f0a46c','#e8925f'].map(C),side:C('#c4613c')},
 plains:{patch:['#8fd04f','#7fc64a','#9ad655','#8fd04f','#e6cf5c','#7fc64a','#9ad655','#8fd04f','#c98f55','#7fc64a','#8fd04f','#e4613f'].map(C),side:C('#9c6b42')},
 town:{top:['#e4d2b4','#dcc8a8'].map(C),road:C('#8f8a9e'),side:C('#b59a80')},
 island:{grass:C('#86d46a'),side:C('#c9a46a')}
};
const SAND=C('#f3e2a6'),ROCK=[C('#a7937f'),C('#93806e')],SNOW=C('#ffffff'),
 SHALLOW=C('#a6ecd8'),MID=C('#5cc6d8'),DEEP=C('#2f8fb8'),RIVERBED=C('#7fd7e6');
function topColor(rr,f,x,y,z,hs){
 const h=f.h,id=REG[rr].id;
 if(h<=0){if(f.river)return RIVERBED;return h>-.06?SHALLOW:h>-.16?MID:DEEP}
 if(f.mtn>.15&&h>.38)return h>.5?SNOW:ROCK[hs<.5?0:1];
 if(h<=LV+.001)return SAND;
 const P=PAL[id];
 if(id==='forest')return P.top[Math.floor(hs*4)];
 if(id==='desert')return h>.2?P.mesa[Math.round(h/LV)%2]:P.top[hs<.5?0:1];
 if(id==='plains'){const k=Math.floor(hash(Math.floor(x*13),Math.floor(y*13),Math.floor(z*13))*12);return P.patch[k]}
 if(id==='town'){const g=Math.min(Math.abs(Math.sin(x*PI*6)),Math.abs(Math.sin(y*PI*6)),Math.abs(Math.sin(z*PI*6)));return f.t>.15&&g<.07?P.road:P.top[hs<.5?0:1]}
 return P.grass}
function sideColor(rr,f){if(TOWN&&f.h>LV+.001&&REG[rr].id==='town'&&f.i2===I.desert)return PAL.desert.side;if(f.h<=0)return MID.clone().multiplyScalar(.8);if(f.mtn>.15&&f.h>.3)return ROCK[1].clone().multiplyScalar(.85);if(f.h<=LV+.001)return PAL.island.side;return PAL[REG[rr].id].side}

/* ---------- 三渲二材质 ---------- */
function outMat(t,cy=0){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:t},c:{value:C('#2a1b33')}},
 vertexShader:`uniform float t;void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec3 d=normalize(position-vec3(0.,${cy.toFixed(3)},0.)+vec3(1e-4,2e-4,1e-4));vec4 w=m*vec4(position,1.);w.xyz+=normalize(mat3(m)*d)*t;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`})}
const OUT_LM=outMat(.02);
// 合并后的描边：每个零件原来的外扩方向存在顶点属性 od 里，合并后描边和合并前一样
const OUT_MG=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:OUT_LM.uniforms,
 vertexShader:`uniform float t;attribute vec3 od;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*od)*t;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:OUT_LM.fragmentShader});
// 同色系描边（干净画风用）：线的颜色跟着零件走——红屋顶配深红线、绿树配深绿线，写在顶点色里，不多画
const INK_MG=new THREE.ShaderMaterial({side:THREE.BackSide,vertexColors:true,uniforms:{t:OUT_LM.uniforms.t},
 vertexShader:`uniform float t;attribute vec3 od;varying vec3 vC;void main(){vC=color;vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*od)*t;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}`});
// 地形的同色系描边：直接用地面自己的颜色压深（算法和 inkOf 一样）
const groundInk=t=>new THREE.ShaderMaterial({side:THREE.BackSide,vertexColors:true,uniforms:{t:{value:t},k:{value:new THREE.Color('#7a5c9c')}},
 vertexShader:`uniform float t;uniform vec3 k;varying vec3 vC;void main(){vC=mix(color*.62,k,.22);vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*position)*t;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:INK_MG.fragmentShader});
let selfInk=false;const inkOf=c=>c.clone().multiplyScalar(.62).lerp(new THREE.Color('#7a5c9c'),.22);
const VC_MG=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});VC_MG.flatShading=true;

/* ---------- 合并不动的零件（像合并图层，减少手机每帧的绘制次数） ----------
   root 下的零件按「跟着谁动」分组：不动的合成一块，会动的部件（树冠、风车叶片、摩天轮吊舱……）各自合成一块、照常动。
   会动的部件不用手工标：把 anims 试跑几个时刻，位置 / 角度 / 大小变了的就是。
   普通颜色并进顶点色；发光、会变色的材质各自一块；半透明的不合并 */
function mergeParts(root,anims=[]){
 const all=[],moved=new Set();root.traverse(o=>all.push(o));
 const st=all.map(o=>[o.position.clone(),o.rotation.clone(),o.scale.clone()]);
 const same=(o,[p,r,s])=>o.position.equals(p)&&o.rotation.equals(r)&&o.scale.equals(s);
 for(const t of [.37,1.9,5.3]){for(const f of anims)f(t,.016);all.forEach((o,i)=>{if(!same(o,st[i]))moved.add(o)})}
 all.forEach((o,i)=>{o.position.copy(st[i][0]);o.rotation.copy(st[i][1]);o.scale.copy(st[i][2])});
 const plain=m=>m.isMeshToonMaterial&&!m.transparent&&!m.map&&m.emissive.getHex()===0;
 const mergeUnder=base=>{const bins=new Map(),gone=[];
  const walk=(o,M)=>{for(const c of o.children){
   if(moved.has(c)){if(!c.isMesh)mergeUnder(c);else if(selfInk)for(const h of c.children)if(h.material===OUT_LM){h.material=OUT_LM.clone();h.material.uniforms.c.value.copy(inkOf(c.material.color))}continue}
   c.updateMatrix();const L=M.clone().multiply(c.matrix);
   if(c.isMesh&&!c.material.transparent){const ink=selfInk&&c.material===OUT_LM,k=ink?INK_MG:c.material===OUT_LM?OUT_MG:plain(c.material)?VC_MG:c.material;
    if(!bins.has(k))bins.set(k,[]);bins.get(k).push([c.geometry,L,ink?inkOf(c.parent.material.color):c.material.color]);gone.push(c)}
   walk(c,L)}};
  walk(base,new THREE.Matrix4());
  // 半透明零件挂在被合并的零件下面时，先挪到 base 上再删（现在的地标没有这种情况）
  for(const c of gone)for(const k of [...c.children])if(!gone.includes(k)){base.updateMatrixWorld(true);base.attach(k)}
  for(const c of gone)c.parent&&c.parent.remove(c);
  for(const [mat,list] of bins){const m=new THREE.Mesh(joinGeo(list,mat===OUT_MG||mat===INK_MG,mat===VC_MG||mat===INK_MG),mat);base.add(m)}};
 mergeUnder(root);return root}
function joinGeo(list,outline,colored){
 let nv=0,ni=0;for(const [g] of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(nv*3),E=new Float32Array(nv*3),K=colored?new Float32Array(nv*3):null,X=new (nv>65535?Uint32Array:Uint16Array)(ni);
 const v=new THREE.Vector3(),L3=new THREE.Matrix3(),N3=new THREE.Matrix3(),kc=new THREE.Color();let a=0,b=0;
 for(const [g,L,col] of list){const ink=selfInk&&K?vivid(col.clone()):col;const p=g.attributes.position,n=g.attributes.normal,vc=g.attributes.color,c=p.count,m=g.index?g.index.count:c,flip=L.determinant()<0;
  L3.setFromMatrix4(L);N3.getNormalMatrix(L);
  for(let i=0;i<c;i++){const q=(a+i)*3;
   v.fromBufferAttribute(p,i).applyMatrix4(L).toArray(P,q);
   if(outline&&vc)v.fromBufferAttribute(n,i).applyMatrix3(N3).normalize().toArray(E,q); // 一整栋烘在一起的房子：沿表面朝外描
   else if(outline)v.fromBufferAttribute(p,i).add(OD).normalize().applyMatrix3(L3).normalize().toArray(E,q);
   else v.fromBufferAttribute(n,i).applyMatrix3(N3).normalize().toArray(E,q);
   if(K){if(vc){kc.fromBufferAttribute(vc,i);if(outline)kc.copy(inkOf(kc));else if(selfInk)vivid(kc);kc.toArray(K,q)}else ink.toArray(K,q)}}
  for(let i=0;i<m;i++){const j=flip?i-i%3+(2-i%3):i;X[b+i]=a+(g.index?g.index.getX(j):j)}
  a+=c;b+=m}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute(outline?'od':'normal',new THREE.BufferAttribute(E,3));
 if(K)o.setAttribute('color',new THREE.BufferAttribute(K,3));o.setIndex(new THREE.BufferAttribute(X,1));return o}
// 给星球以外的小物件用（展示页的飞船、远处的星球）：换成星球尺度的描边再合并；line=false 就不要描边
function pack(g,line=true){if(!line){const h=[];g.traverse(o=>{if(o.material===OUT)h.push(o)});h.forEach(o=>o.parent.remove(o))}
 g.traverse(o=>{if(o.material===OUT)o.material=OUT_LM;o.castShadow=o.receiveShadow=false});return mergeParts(g)}
const OD=new THREE.Vector3(1e-4,2e-4,1e-4); // 和 outMat 里的小偏移一致

/* 灯塔的光：原来是一截颜色均匀、末端一刀切的圆锥，远看像个灰喇叭。换成从灯口往外慢慢淡没的暖光（只改星球上的，地块里的灯塔不动） */
function softBeam(g){const L=2.6,geo=new THREE.CylinderGeometry(.34,.05,L,20,10,true),p=geo.attributes.position,c=new Float32Array(p.count*4);
 for(let i=0;i<p.count;i++){const k=clamp(p.getY(i)/L+.5,0,1);c.set([1,.9,.58,.5*(1-k)**1.8],i*4)}
 geo.setAttribute('color',new THREE.BufferAttribute(c,4));geo.translate(0,L/2,0);geo.rotateZ(PI/2);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.FrontSide});
 g.traverse(o=>{if(o.isMesh&&o.material.transparent&&o.material.blending===THREE.AdditiveBlending){o.geometry=geo;o.material=mat}})}

/* ---------- 构建 ---------- */
/* ---------- 干净画风（展示页用，游戏里的星球不用） ----------
   平涂色块、边界清楚；明暗还是分层的，只是反差小一点；线变细、从近黑换成同色系（地形跟着地面颜色、地标跟着零件颜色），云和小树小楼不描边。不加雾、不加晕染，渲染负担不高于原版。
   改的是整页共用的材质，所以一页里只能用一种画风 */
function cleanLook(){GRAD.image={data:new Uint8Array([168,218,255]),width:3,height:1};GRAD.needsUpdate=true;selfInk=true;
 VC_MG.flatShading=true;OUT_LM.uniforms.t.value=.013;OUT_LM.uniforms.c.value.set('#4a4078')}
// 每块地只用两三个纯色：同一级台阶一个颜色，没有碎三角花纹；城市不画路，楼之间的空就是街
const CLEAN={forest:['#58cb58','#48bd52','#3cae4c'].map(C),desert:['#ffdb7a','#ffb070','#f79557'].map(C),plains:['#93dc55','#7fd04b','#ffd957','#ff8d57'].map(C),town:C('#ffdca6'),island:C('#7fdb62'),sea:['#a4f5e4','#4fdcec','#22b4ea'].map(C)};
// 提鲜：只加饱和度、不加亮度，白和灰几乎不动。生成时算一次，不占每帧的时间
const vivid=(c,k=1.22)=>{const h={};c.getHSL(h);return c.setHSL(h.h,Math.min(1,h.s*k),h.l)};
function cleanTop(rr,f,x,y,z){const h=f.h,id=REG[rr].id,k=Math.round(h/LV);
 if(h<=0&&!f.river)return CLEAN.sea[h>-.06?0:h>-.16?1:2];
 if(h<=LV+.001||(f.mtn>.15&&h>.38))return topColor(rr,f,x,y,z,0);
 if(id==='forest')return CLEAN.forest[Math.min(2,Math.max(0,k-3))];
 if(id==='desert')return h>.2?CLEAN.desert[1+k%2]:CLEAN.desert[0];
 if(id==='plains'){const n=fbm(x*3.4+2,y*3.4+9,z*3.4+4),m=fbm(x*3.4+31,y*3.4+5,z*3.4+17);return CLEAN.plains[n>.3?3:m>.3?2:n<-.08?1:0]}
 if(id==='town'&&TOWN)return TOWN.ground(x,y,z,fbm);
 return CLEAN[id]}

/* 把色块边、台阶边的三角锯齿捋成顺滑的曲线：只挪已有的点，不加面；生成时算一次。kind[f]=这个面的颜色编号 */
function smoothEdges(geo,kind){const P=geo.attributes.position,n=P.count,ids=new Uint32Array(n),m=new Map(),pts=[];
 for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2000)+','+Math.round(P.getY(i)*2000)+','+Math.round(P.getZ(i)*2000);let q=m.get(k);if(q===undefined){q=pts.length;m.set(k,q);pts.push(new THREE.Vector3().fromBufferAttribute(P,i))}ids[i]=q}
 const N=pts.length,E=new Map(),F=n/3,nb=Array.from({length:F},()=>[]);
 for(let f=0;f<F;f++)for(let e=0;e<3;e++){const a=ids[f*3+e],b=ids[f*3+(e+1)%3],k=a<b?a*N+b:b*N+a,o=E.get(k);if(o===undefined)E.set(k,f);else{nb[f].push([o,a,b]);nb[o].push([f,a,b])}}
 // 单独冒出来的一颗牙：三边里有两边是同一种别的颜色，就跟着别人（崖壁不动）
 const from=new Int32Array(F).map((_,f)=>f);
 for(let f=0;f<F;f++){if(kind[f]>=1000)continue;const o=nb[f].filter(([g])=>kind[g]!==kind[f]&&kind[g]<1000);if(o.length>1&&kind[o[0][0]]===kind[o[1][0]])from[f]=o[0][0]}
 const k2=kind.map((_,f)=>kind[from[f]]),link=Array.from({length:N},()=>[]);
 for(let f=0;f<F;f++)for(const [g,a,b] of nb[f])if(g>f&&k2[g]!==k2[f]){link[a].push(b);link[b].push(a)}
 const r=pts.map(p=>p.length());
 for(let it=0;it<4;it++){const nx=pts.map((p,i)=>link[i].length!==2?p:pts[link[i][0]].clone().add(pts[link[i][1]]).multiplyScalar(.5).lerp(p,.45).setLength(r[i]));for(let i=0;i<N;i++)pts[i]=nx[i]}
 // 挪过头、把面翻过去或挤扁了的，退回原位
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let it=0,bad=1;it<8&&bad;it++){bad=0;for(let f=0;f<F;f++){if(kind[f]>=1000)continue;const q=[ids[f*3],ids[f*3+1],ids[f*3+2]];
  a.copy(pts[q[0]]);b.copy(pts[q[1]]);c.copy(pts[q[2]]);const o=a.clone().normalize();if(b.sub(a).cross(c.sub(a)).normalize().dot(o)>.75)continue;
  for(let e=0;e<3;e++){c.fromBufferAttribute(P,f*3+e);if(pts[q[e]].distanceToSquared(c)>1e-9){pts[q[e]].lerp(c,it<6?.5:1);bad=1}}}}
 for(let i=0;i<n;i++){const p=pts[ids[i]];P.setXYZ(i,p.x,p.y,p.z)}
 return from}

/* opt.look：'balanced' 地标缩到和周围树 / 楼协调的比例，空地收小、补上小道具；'clean' 在这基础上再加干净画风；不传就是游戏里原来的样子 */
function build(rend,opt={}){
 const clean=opt.look==='clean',bal=clean||opt.look==='balanced',CLEAR=bal?.16:HERO+.025;
 if(clean)cleanLook();
 const town=clean&&typeof PlanetTown!=='undefined'?PlanetTown:null;if(town)town.frame(REG[I.town].v);TOWN=town;
 const root=new THREE.Group(),anims=[];
 const U={uSel:{value:-1},uTime:{value:0}};

 /* 地形 */
 const geo=new THREE.IcosahedronGeometry(RAD,44);
 const pos=geo.attributes.position,cache=new Map(),v=new THREE.Vector3();
 for(let k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k).normalize();
  const key=Math.round(v.x*1e4)+','+Math.round(v.y*1e4)+','+Math.round(v.z*1e4);
  let h=cache.get(key);if(h===undefined){h=field(v.x,v.y,v.z).h;cache.set(key,h)}
  v.multiplyScalar(RAD+h);pos.setXYZ(k,v.x,v.y,v.z)}
 const fc=pos.count/3,col=new Float32Array(pos.count*3),reg=new Float32Array(pos.count),faceReg=new Int8Array(fc),kinds=clean?new Int32Array(fc):null;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),m=new THREE.Vector3();
 for(let f=0;f<fc;f++){a.fromBufferAttribute(pos,f*3);b.fromBufferAttribute(pos,f*3+1);c.fromBufferAttribute(pos,f*3+2);
  m.copy(a).add(b).add(c).normalize();
  n.copy(c).sub(b).cross(a.clone().sub(b)).normalize();
  const fd=field(m.x,m.y,m.z),hs=hash(m.x*91,m.y*91,m.z*91);
  // 交界处颜色按概率在两边之间斑驳过渡
  const rr=clean?fd.i1:hash(m.x*53+1,m.y*53,m.z*53)<.5+.5*sm(fd.t)?fd.i1:fd.i2;
  let steep=n.dot(m)<.8,bank=false;
  if(clean&&steep){if(fd.h<=0)steep=false;else bank=[a,b,c].some(p=>{const l=p.length();return field(p.x/l,p.y/l,p.z/l).river});if(bank)steep=false} // 干净画风里水下不分崖壁，河岸并进河面：河是一条完整的带子
  const cc=bank?RIVERBED:steep?sideColor(rr,fd):clean?cleanTop(rr,fd,m.x,m.y,m.z):topColor(rr,fd,m.x,m.y,m.z,hs);
  if(clean)kinds[f]=(steep?1000:0)+cc.getHex()%997;
  for(let q=0;q<3;q++){col.set([cc.r,cc.g,cc.b],(f*3+q)*3);reg[f*3+q]=fd.i1}
  faceReg[f]=fd.i1}
 if(clean){const from=smoothEdges(geo,kinds),c0=col.slice();for(let f=0;f<fc;f++)if(from[f]!==f)for(let q=0;q<9;q++)col[f*9+q]=c0[from[f]*9+q]}
 if(clean){const q=new THREE.Color();for(let i=0;i<col.length;i+=3){vivid(q.fromArray(col,i),1.08).toArray(col,i)}}
 if(opt.rail)opt.rail.carve(geo,col); // 列车下沉坡道：把那一条地面挖开
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('reg',new THREE.BufferAttribute(reg,1));
 geo.computeVertexNormals();
 if(clean){const N=geo.attributes.normal,v=new THREE.Vector3();for(let i=0;i<N.count;i++)if(kinds[(i/3)|0]<1000){v.fromBufferAttribute(pos,i).normalize();N.setXYZ(i,v.x,v.y,v.z)}} // 平地统一朝外：明暗分界是一条整齐的弧，没有碎三角
 const tmat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});tmat.flatShading=!clean;
 tmat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float reg;varying float vReg;').replace('#include <begin_vertex>','#include <begin_vertex>\nvReg=reg;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSel,uTime;varying float vReg;')
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uSel>-.5){if(abs(vReg-uSel)<.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.96,.8),.14+.08*sin(uTime*3.5));else gl_FragColor.rgb*=.72;}')};
 const terrain=new THREE.Mesh(geo,tmat);root.add(terrain);
 terrain.add(new THREE.Mesh(geo,clean?groundInk(.018):outMat(.035)));

 /* 海面 */
 const water=new THREE.Mesh(new THREE.IcosahedronGeometry(RAD+.004,20),new THREE.MeshToonMaterial({color:clean?'#52d2f5':'#3fc4ec',gradientMap:GRAD,transparent:true,opacity:.62,depthWrite:false}));
 water.material.flatShading=!clean;water.renderOrder=2;if(opt.rail)water.geometry=opt.rail.drain(water.geometry);root.add(water);
 anims.push(t=>water.scale.setScalar(1+Math.sin(t*1.4)*.0015));

 /* 大气光晕 */
 const atm=new THREE.Mesh(new THREE.SphereGeometry(RAD*1.1,48,32),new THREE.ShaderMaterial({uniforms:{g:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float g;varying vec3 vN,vV;void main(){float f=pow(1.-max(dot(vN,vV),0.),3.);gl_FragColor=vec4(vec3(.55,.8,1.)*f*.75*g,1.);}`}));
 root.add(atm);const glow=atm.material;

 /* 道具（全部实例化） */
 const Q=new THREE.Quaternion(),Qy=new THREE.Quaternion(),M=new THREE.Matrix4(),S3=new THREE.Vector3(),P3=new THREE.Vector3();
 const kit={};
 function vgeo(parts){const gs=parts.map(([g,cl,tx,ty,tz,sx,sy,sz,rz])=>{g=g.index?g.toNonIndexed():g;if(sx)g.scale(sx,sy,sz);if(rz)g.rotateZ(rz);g.translate(tx||0,ty||0,tz||0);paint(g,cl);return g});return THREE.BufferGeometryUtils.mergeBufferGeometries(gs)}
 function kind(name,geo,cy,olT=.011){kit[name]={geo,cy,olT,list:[]}}
 kind('pine',vgeo([[G.cyl(.012,.016,.05,5),'#7a4a2a',0,.025],[G.cone(.07,.1,6),'#3a944c',0,.09],[G.cone(.052,.08,6),'#47a752',0,.14],[G.cone(.034,.06,6),'#58ba5a',0,.18]]),.1);
 kind('tree',vgeo([[G.cyl(.012,.016,.07,5),'#7a4a2a',0,.035],[G.ico(.06,0),'#6cc35a',0,.11]]),.09);
 kind('cactus',vgeo([[G.cyl(.018,.02,.12,6),'#4cbb5a',0,.06],[G.cyl(.011,.011,.05,5),'#4cbb5a',.03,.08],[G.cyl(.011,.011,.04,5),'#4cbb5a',-.028,.065]]),.06);
 kind('rock',vgeo([[G.dod(.04),'#c98a5a',0,.015,0,1,.7,1]]),.015);
 kind('palm',vgeo([[G.cyl(.01,.014,.14,5),'#a8743f',0,.07,0,0,0,0,.15],[G.cone(.09,.035,6),'#46b85a',.012,.15]]),.09);
 kind('bld',vgeo([[G.box(1,1,1),'#ffffff',0,.5],[G.box(.75,.12,.75),'#d8cfc2',0,1.06]]),.5,.009);
 if(clean){ // 尖锥树换成圆头水滴形，圆树、石头更圆；楼保持干净的方块
  const drop=(r,h,y,c)=>{const g=new THREE.LatheGeometry([[0,0],[1,.14],[.8,.5],[.4,.86],[0,1]].map(([a,b])=>new THREE.Vector2(a*r,b*h)),7);g.translate(0,y,0);return[g,c]};
  kind('pine',vgeo([[G.cyl(.012,.016,.05,5),'#8a5f42',0,.025],drop(.066,.16,.035,'#3f9d58')]),.1);
  kind('tree',vgeo([[G.cyl(.012,.016,.07,5),'#8a5f42',0,.035],[G.ico(.06,1),'#74c963',0,.11]]),.09);
  if(town)kind('blossom',vgeo([[G.cyl(.012,.016,.07,5),town.tree[0],0,.035],[G.ico(.06,1),town.tree[1],0,.11]]),.09); // 城里的花树
  kind('rock',vgeo([[G.ico(.04,1),'#d08f62',0,.015,0,1,.7,1]]),.015);
  kind('cactus',vgeo([[G.cyl(.018,.02,.11,8),'#4fbb66',0,.055],[G.ico(.0182,1),'#4fbb66',0,.11],[G.ico(.017,1),'#4fbb66',.026,.08,0,1,1.7,1],[G.ico(.016,1),'#4fbb66',-.024,.065,0,1,1.6,1]]),.06)}
 const place=(name,d,h,s,ry,col,sv)=>{if(opt.rail&&(opt.rail.near(d)||d.dot(HV)>Math.cos(HILL.r+.03)))return; // 给铁路让路
  Q.setFromUnitVectors(Y,d);Qy.setFromAxisAngle(Y,ry);Q.multiply(Qy);P3.copy(d).multiplyScalar(RAD+h-.004);S3.set(...(sv||[s,s,s])).multiplyScalar(1.8);kit[name].list.push([M.compose(P3,Q,S3).clone(),col])};
 const rp0=rng(77),rp1=rng(78);let rp=rp0;const N=4200,ga=PI*(3-Math.sqrt(5)),d=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
 const flat=(d,h)=>{e1.set(-d.z,0,d.x);if(e1.lengthSq()<1e-6)e1.set(1,0,0);e1.normalize();e2.copy(d).cross(e1);
  for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=d.x+(e1.x*p+e2.x*q)*.012,y=d.y+(e1.y*p+e2.y*q)*.012,z=d.z+(e1.z*p+e2.z*q)*.012,l=Math.hypot(x,y,z);if(field(x/l,y/l,z/l).h!==h)return false}return true};
 const BLD=['#fff1dc','#ff9f6b','#ffcf6b','#7cc4e8','#f07a6a','#a8d86a','#e8a0c8','#fff1dc','#c9b8f0'].map(C);if(clean)BLD.forEach(c=>vivid(c,1.3));
 TOWN=null; // 撒树时按老地形算，随机数的顺序不变，别的地块的树都留在原位
 for(let k=0;k<N;k++){rp=rp0;const yy=1-2*(k+.5)/N,r=Math.sqrt(1-yy*yy),th=ga*k;d.set(Math.cos(th)*r,yy,Math.sin(th)*r);
  d.x+=(rp()-.5)*.01;d.z+=(rp()-.5)*.01;d.normalize();
  const f=field(d.x,d.y,d.z),id=REG[f.i1].id,x=rp(),ry=rp()*6.3,dens=sm(f.t);
  if(f.h<=0||f.ha1<CLEAR)continue;
  if(f.ha1<HERO+.025){rp=rp1;if(id==='island'&&x>.07)continue} // 收小空地后补的道具用另一串随机数，别处的树和楼不变；小岛上少补几棵，别挤着灯塔
  if(!flat(d,f.h))continue;
  const beach=f.h<=LV+.001;
  if(beach){if(x<.12&&(id==='island'||id==='plains'))place('palm',d,f.h,.9+rp()*.4,ry);continue}
  if(f.mtn>.15&&f.h>.38){if(x<.04)place('rock',d,f.h,1.4,ry);continue}
  switch(id){
   case'forest':if(x<.5*(.35+.65*dens))place('pine',d,f.h,.8+rp()*.5,ry);else if(x<.62)place('tree',d,f.h,.8+rp()*.4,ry);break;
   case'desert':if(f.h<.2){if(x<.05)place('cactus',d,f.h,.9+rp()*.5,ry);else if(x<.08)place('rock',d,f.h,.8+rp()*.6,ry)}else if(x<.03)place('rock',d,f.h,1,ry);break;
   case'plains':if(x<.035)place('tree',d,f.h,.9+rp()*.3,ry);break;
   case'town':{const g=Math.min(Math.abs(Math.sin(d.x*PI*6)),Math.abs(Math.sin(d.y*PI*6)),Math.abs(Math.sin(d.z*PI*6)));
    if(g<.12&&!(clean&&Math.max(Math.abs(d.x),Math.abs(d.y),Math.abs(d.z))>.975))break;
    if(x<.8*dens){const w=.07+rp()*.04,hh=clean?.055+(.05+.13*f.t*f.t)*rp():.05+(.05+.2*f.t*f.t)*rp();const cl=BLD[(rp()*BLD.length)|0],dp=w*(.8+rp()*.4);if(!town)place('bld',d,f.h,1,Math.round(ry/1.57)*1.57,cl,[w,hh,dp])}
    else if(x<.86&&!town)place('tree',d,f.h,.7,ry);break}
   case'island':if(x<.3)place('palm',d,f.h,.9+rp()*.4,ry);break;
  }}
 TOWN=town;if(town){town.trees(place);root.add(town.flatwork(vivid))}
 const VCI=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});VCI.flatShading=!clean; // 圆的东西用光滑法线，明暗分界是一条干净的弧线
 if(clean)for(const n in kit){const a=kit[n].geo.attributes.color,q=new THREE.Color();for(let i=0;i<a.count;i++){vivid(q.fromBufferAttribute(a,i));a.setXYZ(i,q.r,q.g,q.b)}}
 let props=0;
 for(const name in kit){const K=kit[name];if(!K.list.length)continue;
  const im=new THREE.InstancedMesh(K.geo,name==='bld'?VCI.clone():VCI,K.list.length),io=new THREE.InstancedMesh(K.geo,outMat(K.olT,K.cy),K.list.length);
  K.list.forEach(([mm,cl],q)=>{im.setMatrixAt(q,mm);io.setMatrixAt(q,mm);if(name==='bld')im.setColorAt(q,cl||BLD[0])});
  root.add(im);if(!clean)root.add(io);props+=K.list.length}

 /* 地标：复用地块里同一套模型，缩小立在各区中心 */
 const anchors=[];
 const LM={
  forest:[.58,()=>{house(0,0,0,.6,'#b97a4b','#d6553f');roundTree(1.05,0,-.35,1.7,'#4fae47');pine(-.9,0,.45,1.4);pine(-.55,0,-.85,1.15);pine(.3,0,1,1);tent(.9,0,.85,-.4)},2.3],
  desert:[.58,()=>{saloon(0,0,0,.5);waterTower(1.1,0,-.5);cactus(-.9,0,.6,1.3);cactus(.5,0,1,1)},2.6],
  plains:[.62,()=>{windmill(-.75,0,-.1,.5);mascot(.75,0,.35);hay(.1,0,1,.4);hay(-.2,0,1.2,1.2)},2.4],
  town:[.34,()=>{ferris(0,0,0);church(-2.3,0,1.2,-PI/2)},6.2],
  island:[.62,()=>{lighthouse(0,0,0);palm(.75,0,.45,1);palm(-.7,0,-.3,.9);umbrella(.4,0,-.8,'#ff6b8b')},2.5]
 };
 if(bal)Object.assign(LM,{
  forest:[.42,()=>{house(0,0,0,.6,'#b97a4b','#d6553f');roundTree(.95,0,-.3,1.15,'#4fae47');pine(-.85,0,.4,1.15);pine(-.5,0,-.8,1);pine(.3,0,.95,.9);tent(.9,0,.75,-.4)},1.7],
  desert:[.44,()=>{saloon(0,0,0,.5);waterTower(1,0,-.45);cactus(-.85,0,.5,.8);cactus(.5,0,.95,.65)},2.1],
  plains:[.48,()=>{windmill(-.7,0,-.1,.5);mascot(.65,0,.3);hay(.1,0,.95,.4);hay(-.2,0,1.1,1.2)},2.2],
  town:[.26,()=>{ferris(0,0,0);church(-2.6,0,1.2,-PI/2)},6.2],
  island:[.5,()=>{lighthouse(0,0,0);palm(.75,0,.45,.9);palm(-.7,0,-.3,.8);umbrella(.4,0,-.8,'#ff6b8b')},2.5]});
 if(town)LM.town=[.32,()=>ferris(0,0,0),8.4];
 REG.forEach((r,i)=>{const[s,fn,top]=LM[r.id],at=town&&r.id==='town'?town.center:r.v,f=field(at.x,at.y,at.z);
  const g=new THREE.Group();g.position.copy(at).multiplyScalar(RAD+f.h);g.quaternion.setFromUnitVectors(Y,at);root.add(g);
  const inner=new THREE.Group();inner.scale.setScalar(s);inner.rotation.y=.6;g.add(inner);
  const la=[];CUR=inner;A=la;R=rng(500+i);fn();A=anims;anims.push(...la);
  g.traverse(o=>{if(o.material===OUT)o.material=OUT_LM;o.castShadow=false;o.receiveShadow=false});
  if(r.id==='island')softBeam(g);
  mergeParts(g,la);
  const an=new THREE.Object3D();an.position.set(0,top*s+.12,0);g.add(an);anchors.push(an);
  if(f.i1!==i)console.warn('地标不在自己的区里',r.id)});

 if(town){const la=[],g=town.build(root,la,d=>{const f=field(d.x,d.y,d.z);return f.i1===I.town&&f.h>.1&&f.h<.14&&!(opt.rail&&opt.rail.near(d))});g.traverse(o=>{if(o.material===OUT)o.material=OUT_LM});mergeParts(g,la);anims.push(...la)}

 /* 绕星球飘的云 */
 const cm=tm('#ffffff');let cloud0=null; // 七朵云形状一样，合并一次、共用
 for(let k=0;k<7;k++){const piv=new THREE.Group(),ax=new THREE.Vector3(rp()-.5,1.5,rp()-.5).normalize();root.add(piv);
  const cl=new THREE.Group();cl.position.set(0,0,RAD*1.28+rp()*.25);piv.add(cl);
  if(!cloud0){[[0,0,0,.16],[.15,.02,0,.12],[-.14,-.01,.02,.11],[.05,.08,0,.11]].forEach(([x,y,z,s])=>{const mm=new THREE.Mesh(G.ico(s,1),cm);mm.position.set(x,y,z);if(!clean)mm.add(new THREE.Mesh(mm.geometry,OUT_LM));cl.add(mm)});
   mergeParts(cl);cloud0=cl.children.slice()}else cloud0.forEach(m=>cl.add(new THREE.Mesh(m.geometry,m.material)));
  piv.quaternion.setFromUnitVectors(Y,ax);const ph=rp()*6.3,sp=.05+rp()*.05;
  anims.push(t=>{piv.rotation.set(0,0,0);piv.quaternion.setFromUnitVectors(Y,ax);piv.rotateY(ph+t*sp)})}

 const views=town?{town:town.dir(0,2.2)}:{}; // 点名字牌时从哪边看：城从偏南一点看，摩天轮是立着的，不被名字牌挡住
 return{views,root,glow,terrain,faceReg,pick:h=>faceReg[h.faceIndex],anims,anchors,U,REG,props}}

return{build,REG,R:RAD,field,pack}})();
