/* 单画布应用：星球总览 ⇄ 地块。一个 WebGLRenderer，两套场景 + 相机，只渲染当前那一套 */
const LIGHT={
 forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],
 desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],
 plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],
 town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],
 island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]
};
const $=s=>document.querySelector(s);
const canvas=$('#cv'),veil=$('#veil'),sheet=$('#sheet'),labelsEl=$('#labels');
const rend=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
rend.setPixelRatio(Math.min(devicePixelRatio,2));rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>location.reload());

/* ---------- 星球场景 ---------- */
const PS=new THREE.Scene(),pcam=new THREE.PerspectiveCamera(30,1,.1,300);
PS.add(pcam);PS.add(new THREE.HemisphereLight('#eef6ff','#6a5a8a',PL.fitR<PL.R*1.2?.42:.62));
const psun=new THREE.DirectionalLight('#fff3dc',PL.fitR<PL.R*1.2?.62:.9);psun.position.set(-7,9,6);pcam.add(psun);
const t0=performance.now();
const planet=PL.build(rend);PS.add(planet.root);
console.log('星球生成',Math.round(performance.now()-t0),'ms，道具',planet.props);
{const n=500,p=new Float32Array(n*3),r=rng(9);for(let k=0;k<n;k++){const v=new THREE.Vector3(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(90+r()*40);p.set([v.x,v.y,v.z],k*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 PS.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,transparent:true,opacity:.7})))}
const pc=new THREE.OrbitControls(pcam,canvas);
Object.assign(pc,{enablePan:false,enableDamping:true,dampingFactor:.08,rotateSpeed:.55,minPolarAngle:.2,maxPolarAngle:PI-.2,autoRotate:true,autoRotateSpeed:.5});
let DIST=20;
pcam.position.set(.2,.45,1).normalize().multiplyScalar(DIST);pc.update();

/* ---------- 地块场景（提前在空闲时搭好并缓存） ---------- */
const bcam=new THREE.OrthographicCamera(-1,1,1,-1,-60,120);bcam.position.set(10,9,10);
const bc=new THREE.OrbitControls(bcam,canvas);
Object.assign(bc,{enabled:false,enablePan:false,enableDamping:true,dampingFactor:.08,minZoom:.7,maxZoom:3.6,minPolarAngle:.3,maxPolarAngle:1.35,rotateSpeed:.8,autoRotate:true,autoRotateSpeed:.6});
bc.target.set(0,.2,0);bc.update();bc.saveState();
const scenes={};
function buildBiome(id){if(scenes[id])return scenes[id];
 const k=BIOMES.findIndex(b=>b.id===id),S=new THREE.Scene(),L=LIGHT[id];
 S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
 const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
 CUR=new THREE.Group();S.add(CUR);A=[];for(const key in H)delete H[key];used.clear();R=rng(11+k*97);
 BUILD[id]();
 const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(fit);
 return scenes[id]={S,anims:A,fit,t:k*3.7}}
const idle=window.requestIdleCallback||(f=>setTimeout(f,120));
function prebuild(list){if(!list.length)return;idle(()=>{const id=list.shift();const t=performance.now();const sc=buildBiome(id);fitBiome(sc);rend.compile(sc.S,bcam);console.log('预搭',id,Math.round(performance.now()-t),'ms');prebuild(list)})}

/* ---------- 尺寸 ---------- */
let W=1,Hh=1,cur=null,sheetOff=0;
function fitBiome(sc){const as=W/Hh,half=Math.max(6.6,6.7/as)*sc.fit;Object.assign(bcam,{top:half,bottom:-half,left:-half*as,right:half*as});bcam.updateProjectionMatrix()}
function applyOffset(){if(sheetOff>0)pcam.setViewOffset(W,Hh,0,Hh*sheetOff,W,Hh);else pcam.clearViewOffset();pcam.updateProjectionMatrix()}
function size(){W=innerWidth;Hh=innerHeight;rend.setSize(W,Hh,false);pcam.aspect=W/Hh;
 const vf=pcam.fov*PI/360,hf=Math.atan(Math.tan(vf)*pcam.aspect),rr=PL.fitR||PL.R*1.32;
 DIST=rr/Math.sin(Math.min(vf,hf));const far=/\b(cabin|intro)\b/.test(document.body.className); // 开场、驾驶舱里星球拉远看整颗；手机地址栏收放也会触发 resize，别把它拽近
 pc.minDistance=DIST*(far?1.3:.5);pc.maxDistance=DIST*(far?2.2:1.25);
 if(mode==='planet'&&!flying)pcam.position.setLength(Math.min(pc.maxDistance,Math.max(pc.minDistance,pcam.position.length())));
 applyOffset();if(cur)fitBiome(cur)}

/* ---------- 补间 ---------- */
const tweens=[];const ease=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,easeOut=e=>1-(1-e)**3,easeIn=e=>e*e*e;
const tween=(dur,fn,done,ef=ease)=>tweens.push({t:0,dur,fn,done,ef});
function camTo(dir,dist,dur,done,ef){const a=pcam.position.clone().normalize(),d0=pcam.position.length(),q=new THREE.Quaternion().setFromUnitVectors(a,dir.clone().normalize()),qi=new THREE.Quaternion();
 tween(dur,e=>{qi.identity().slerp(q,e);pcam.position.copy(a).applyQuaternion(qi).multiplyScalar(d0+(dist-d0)*e);pcam.lookAt(0,0,0)},done,ef)}

/* ---------- 界面 ---------- */
let mode='planet',sel=-1,flying=false;
const B=id=>BIOMES.find(b=>b.id===id);
// 探索进度（src/profile.js）：去过哪几块、推荐下一站（没去过的里面按这个顺序挑）
const XP=PROFILE.explore(),VIS={};for(const k in XP.seen){const id=k.split(':')[0];VIS[id]=(VIS[id]||0)+1}
const ORDER=['forest','plains','town','island','desert'],REC=ORDER.find(id=>!VIS[id]),FIRST=!Object.keys(VIS).length;
planet.REG.forEach((r,i)=>{const b=B(r.id),el=document.createElement('button');el.className='lbl'+(VIS[r.id]?' vis':'')+(r.id===REC?' rec':'');el.style.setProperty('--acc',b.acc);
 el.innerHTML=`<i></i>${b.zh}${VIS[r.id]?'<em>✓</em>':r.id===REC?`<em>${FIRST?'第一站':'推荐'}</em>`:''}`;el.onclick=e=>{e.stopPropagation();sel===i?enter(i):select(i)};labelsEl.appendChild(el);r.el=el});
function viewDir(i){const v=planet.REG[i].v;return v.clone().add(new THREE.Vector3(0,.42,0)).normalize()}
function select(i){if(flying)return;sel=i;planet.U.uSel.value=i;pc.autoRotate=false;
 const b=B(planet.REG[i].id);
 sheet.style.setProperty('--acc',b.acc);sheet.style.setProperty('--s1',b.s1);
 $('#sh-zh').textContent=b.zh;$('#sh-en').textContent=b.en;$('#sh-tag').textContent=b.tag;if($('#sh-theme'))$('#sh-theme').textContent=b.theme; // 旧版/planet-3d.html 没有这些格子
 if($('#sh-can'))$('#sh-can').innerHTML=b.can.map(c=>`<li style="--c:${b.acc}">${c}</li>`).join('');
 const id=b.id;$('#sh-meta').innerHTML=VIS[id]?`<span class="ok">✓ 去过</span><span>在这里发现了 ${VIS[id]} 处好玩的地方</span>`:id===REC?`<span>还没去过 · ${FIRST?'推荐作为第一站':'推荐下一站'}</span>`:'<span>还没去过</span>';
 sheet.classList.add('on');document.body.classList.add('picked');
 planet.REG.forEach((r,k)=>r.el.classList.toggle('sel',k===i));
 flying=true;pc.enabled=false;const o0=sheetOff;
 camTo(viewDir(i),Math.min(pcam.position.length(),DIST),.8,()=>{flying=false;pc.enabled=true;pc.update()});
 tween(.8,e=>{sheetOff=o0+(.17-o0)*e;applyOffset()})}
function deselect(){sel=-1;planet.U.uSel.value=-1;sheet.classList.remove('on');document.body.classList.remove('picked');planet.REG.forEach(r=>r.el.classList.remove('sel'));
 const o0=sheetOff;tween(.5,e=>{sheetOff=o0*(1-e);applyOffset()});rest()}
let restT=0;function rest(){clearTimeout(restT);restT=setTimeout(()=>{if(mode==='planet'&&sel<0)pc.autoRotate=true},4000)}

// 降落：飞向地块，天色盖满屏幕后跳到自由行走页 walk.html（从星球进来＝生在地块中间的空地）
function enter(i){if(flying)return;flying=true;const id=planet.REG[i].id,b=B(id);
 sheet.classList.remove('on');document.body.classList.add('flying');pc.enabled=false;
 veil.style.background=`linear-gradient(180deg,${b.s1},${b.s2})`;
 const o0=sheetOff;
 camTo(planet.REG[i].v,PL.R*1.2,1.05,()=>{location.href=`walk.html?b=${id}`},easeIn);
 tween(1.05,(e,p)=>{veil.style.opacity=ss(.5,1,p);sheetOff=o0*(1-e);applyOffset()})}
// 旧的「地块转盘预览」（星球页内看地块模型）：现在不走这条路了，留着备用
function enterPreview(i){if(flying)return;flying=true;const id=planet.REG[i].id,b=B(id),sc=buildBiome(id);
 sheet.classList.remove('on');document.body.classList.add('flying');pc.enabled=false;
 veil.style.background=`linear-gradient(180deg,${b.s1},${b.s2})`;
 const o0=sheetOff;
 camTo(planet.REG[i].v,PL.R*1.2,1.05,()=>{
  mode='biome';cur=sc;fitBiome(sc);bc.reset();bc.target.set(0,.2,0);bc.enabled=true;bc.autoRotate=true;
  document.body.style.setProperty('--s1',b.s1);document.body.style.setProperty('--s2',b.s2);document.body.className='biome';
  $('#bh-zh').textContent=b.zh;$('#bh-en').textContent=b.en;
  tween(1.1,e=>{bcam.zoom=2.6+(1-2.6)*e;bcam.updateProjectionMatrix();veil.style.opacity=1-Math.min(1,e*1.6)},()=>{flying=false},easeOut)},easeIn);
 tween(1.05,(e,p)=>{veil.style.opacity=ss(.5,1,p);sheetOff=o0*(1-e);applyOffset()})}
function back(){if(flying||mode!=='biome')return;flying=true;bc.enabled=false;
 const i=planet.REG.findIndex(r=>scenes[r.id]===cur),z0=bcam.zoom;
 tween(.5,e=>{bcam.zoom=z0+(2.6-z0)*e;bcam.updateProjectionMatrix();veil.style.opacity=e},()=>{
  mode='planet';cur=null;document.body.className='';
  pcam.position.copy(planet.REG[i].v).multiplyScalar(PL.R*1.2);pcam.lookAt(0,0,0);
  camTo(viewDir(i),DIST,1.1,()=>{flying=false;pc.enabled=true;pc.update();select(i)},easeOut);
  tween(.7,e=>veil.style.opacity=1-e)},easeIn)}
function ss(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
$('#sh-go').onclick=()=>sel>=0&&enter(sel);
$('#sh-x').onclick=deselect;
$('#back').onclick=back;

/* 点按 vs 拖动 */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};if(mode==='planet'){pc.autoRotate=false;clearTimeout(restT)}});
canvas.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;
 if(mode!=='planet'||flying){return}
 const inCabin=document.body.classList.contains('cabin');
 if(moved>8||dt>400){if(sel<0&&!inCabin)rest();return}
 ndc.set(e.clientX/W*2-1,-(e.clientY/Hh)*2+1);ray.setFromCamera(ndc,pcam);
 const hit=ray.intersectObject(planet.terrain,false)[0],i=hit?planet.pick(hit):-1;
 // 驾驶舱里隔着窗户点星球：只在控制台显示屏上介绍那块地（记下来，按「登陆」后直接选它），不弹地块卡、不拉近镜头
 if(inCabin){if(i>=0&&window.cabinPeek)cabinPeek(planet.REG[i].id);return}
 if(i<0){if(sel>=0)deselect();return}sel===i?enter(i):select(i)});
addEventListener('keydown',e=>{if(e.key==='Escape'){mode==='biome'?back():sel>=0&&deselect()}});

/* ---------- 渲染循环 ---------- */
const V=new THREE.Vector3(),CP=new THREE.Vector3();
function labels(){if(mode!=='planet'){return}
 planet.REG.forEach((r,i)=>{const an=planet.anchors[i];an.getWorldPosition(V);CP.copy(pcam.position).sub(V).normalize();
  const face=r.v.dot(CP);V.project(pcam);
  const show=face>.3&&(sel<0||sel===i)&&!flying;
  r.el.style.transform=`translate(${(V.x*.5+.5)*W}px,${(-V.y*.5+.5)*Hh}px) translate(-50%,-100%)`;r.el.classList.toggle('off',!show)})}
let last=performance.now(),pt=0;
function loop(now){requestAnimationFrame(loop);if(document.hidden){last=now;return}
 const dt=Math.min(.05,(now-last)/1000);last=now;
 for(let k=tweens.length-1;k>=0;k--){const w=tweens[k];w.t+=dt;const p=Math.min(1,w.t/w.dur);w.fn(w.ef(p),p);if(p>=1){tweens.splice(k,1);w.done&&w.done()}}
 if(mode==='planet'){pt+=dt;planet.U.uTime.value=pt;if(pc.enabled)pc.update();for(const f of planet.anims)f(pt,dt);labels();rend.render(PS,pcam)}
 else{cur.t+=dt;if(bc.enabled)bc.update();for(const f of cur.anims)f(cur.t,dt);rend.render(cur.S,bcam)}}
addEventListener('resize',size);size();pcam.position.setLength(DIST);pc.update();requestAnimationFrame(loop);
// prebuild(BIOMES.map(b=>b.id)); // 只给旧的转盘预览用；现在进地块直接跳自由行走页，不再在后台预搭五块地（省手机性能）
// 进场顺序：
//  直接打开 planet.html → 开场 / 捏脑花（intro.js）→ 驾驶舱（cabin.js）→ 选中推荐的那块地
//  从自由行走页「回飞船」（?from=地块）→ 星球转到刚离开的那块 → 驾驶舱 → 选中下一块推荐的（都去过了就选刚离开的）
{const f=new URLSearchParams(location.search).get('from'),fi=planet.REG.findIndex(r=>r.id===f),ri=planet.REG.findIndex(r=>r.id===REC);
 const P=PROFILE.get();if(P&&$('#phint'))$('#phint').textContent=`${P.name}，挑一块地降落吧 · 拖动转星球`;
 const idx=id=>planet.REG.findIndex(r=>r.id===id);
 const toPlanet=i=>{pc.autoRotateSpeed=.5;if(i<0){rest();return}pc.autoRotate=false;setTimeout(()=>select(i),200)};
 if(fi>=0){pcam.position.copy(viewDir(fi)).multiplyScalar(DIST*1.15);pc.update();pc.autoRotateSpeed=.25;
  if(window.openCabin)openCabin(pk=>toPlanet(pk?idx(pk):ri>=0?ri:fi),{from:f});else toPlanet(fi)}
 else{pc.autoRotateSpeed=.3;pc.maxDistance=DIST*2.2;pcam.position.setLength(DIST*1.9);pc.update();if(window.openIntro)openIntro( // 开场时星球拉远，整颗露出来（驾驶舱也是这个距离）
  ({first})=>openCabin(pk=>toPlanet(pk?idx(pk):ri),{first}));else rest()}} // 旧版/planet-3d.html 没有开场和驾驶舱
// 浏览器「后退」回到星球页（页面从缓存里恢复）：把飞入时盖上的天色揭掉
addEventListener('pageshow',e=>{if(!e.persisted)return;flying=false;tweens.length=0;veil.style.opacity=0;document.body.className='';pc.enabled=true;sheetOff=0;applyOffset();if(sel>=0)deselect()});
pc.addEventListener('end',()=>{if(sel<0)rest()});
