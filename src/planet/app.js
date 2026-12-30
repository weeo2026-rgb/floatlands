/* 星球页主程序：星球总览 → 选地块 → 飞过去跳到 walk.html */
const $=s=>document.querySelector(s);
const canvas=$('#cv'),veil=$('#veil'),sheet=$('#sheet'),labelsEl=$('#labels');
const rend=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
const quality=autoDpr(rend); // 手机吃力时自动降清晰度（src/core/auto-dpr.js）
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
pcam.position.set(-.05,.3,1).normalize().multiplyScalar(DIST);pc.update();

/* ---------- 尺寸 ---------- */
let W=1,Hh=1,sheetOff=0;
function applyOffset(){if(sheetOff>0)pcam.setViewOffset(W,Hh,0,Hh*sheetOff,W,Hh);else pcam.clearViewOffset();pcam.updateProjectionMatrix()}
function size(){W=innerWidth;Hh=innerHeight;rend.setSize(W,Hh,false);pcam.aspect=W/Hh;
 const vf=pcam.fov*PI/360,hf=Math.atan(Math.tan(vf)*pcam.aspect),rr=PL.fitR||PL.R*1.32;
 DIST=rr/Math.sin(Math.min(vf,hf));const far=/\b(cabin|intro)\b/.test(document.body.className); // 开场、驾驶舱里星球拉远看整颗；手机地址栏收放也会触发 resize，别把它拽近
 pc.minDistance=DIST*(far?1.3:.5);pc.maxDistance=DIST*(far?2.2:1.25);
 if(!flying)pcam.position.setLength(Math.min(pc.maxDistance,Math.max(pc.minDistance,pcam.position.length())));
 applyOffset()}

/* ---------- 补间 ---------- */
const tweens=[];const ease=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,easeOut=e=>1-(1-e)**3,easeIn=e=>e*e*e;
const tween=(dur,fn,done,ef=ease)=>tweens.push({t:0,dur,fn,done,ef});
function camTo(dir,dist,dur,done,ef){const a=pcam.position.clone().normalize(),d0=pcam.position.length(),q=new THREE.Quaternion().setFromUnitVectors(a,dir.clone().normalize()),qi=new THREE.Quaternion();
 tween(dur,e=>{qi.identity().slerp(q,e);pcam.position.copy(a).applyQuaternion(qi).multiplyScalar(d0+(dist-d0)*e);pcam.lookAt(0,0,0)},done,ef)}

/* ---------- 界面 ---------- */
let sel=-1,flying=false;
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
let restT=0;function rest(){clearTimeout(restT);restT=setTimeout(()=>{if(sel<0)pc.autoRotate=true},4000)}

// 降落：飞向地块，天色盖满屏幕后跳到自由行走页 walk.html（从星球进来＝生在地块中间的空地）
function enter(i){if(flying)return;flying=true;const id=planet.REG[i].id,b=B(id);
 sheet.classList.remove('on');document.body.classList.add('flying');pc.enabled=false;
 veil.style.background=`linear-gradient(180deg,${b.s1},${b.s2})`;
 const o0=sheetOff;
 camTo(planet.REG[i].v,PL.R*1.2,1.05,()=>{location.href=`walk.html?b=${id}`},easeIn);
 tween(1.05,(e,p)=>{veil.style.opacity=ss(.5,1,p);sheetOff=o0*(1-e);applyOffset()})}
function ss(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
$('#sh-go').onclick=()=>sel>=0&&enter(sel);
$('#sh-x').onclick=deselect;

/* 点按 vs 拖动 */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};pc.autoRotate=false;clearTimeout(restT)});
canvas.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;
 if(flying)return;
 const inCabin=document.body.classList.contains('cabin');
 if(moved>8||dt>400){if(sel<0&&!inCabin)rest();return}
 ndc.set(e.clientX/W*2-1,-(e.clientY/Hh)*2+1);ray.setFromCamera(ndc,pcam);
 const hit=ray.intersectObject(planet.terrain,false)[0],i=hit?planet.pick(hit):-1;
 // 驾驶舱里隔着窗户点星球：只在控制台显示屏上介绍那块地（记下来，按「登陆」后直接选它），不弹地块卡、不拉近镜头
 if(inCabin){if(i>=0&&window.cabinPeek)cabinPeek(planet.REG[i].id);return}
 if(i<0){if(sel>=0)deselect();return}sel===i?enter(i):select(i)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sel>=0)deselect()});

/* ---------- 渲染循环 ---------- */
const V=new THREE.Vector3(),CP=new THREE.Vector3();
function labels(){
 planet.REG.forEach((r,i)=>{const an=planet.anchors[i];an.getWorldPosition(V);CP.copy(pcam.position).sub(V).normalize();
  const face=r.v.dot(CP);V.project(pcam);
  const show=face>.3&&(sel<0||sel===i)&&!flying;
  r.el.style.transform=`translate(${(V.x*.5+.5)*W}px,${(-V.y*.5+.5)*Hh}px) translate(-50%,-100%)`;r.el.classList.toggle('off',!show)})}
let last=performance.now(),pt=0;
function loop(now){requestAnimationFrame(loop);if(document.hidden){last=now;return}
 const dt=Math.min(.05,(now-last)/1000);last=now;
 for(let k=tweens.length-1;k>=0;k--){const w=tweens[k];w.t+=dt;const p=Math.min(1,w.t/w.dur);w.fn(w.ef(p),p);if(p>=1){tweens.splice(k,1);w.done&&w.done()}}
 quality(now);pt+=dt;planet.U.uTime.value=pt;if(pc.enabled)pc.update();for(const f of planet.anims)f(pt,dt);labels();rend.render(PS,pcam)}
addEventListener('resize',size);size();pcam.position.setLength(DIST);pc.update();requestAnimationFrame(loop);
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
