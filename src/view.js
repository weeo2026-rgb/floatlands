/* 每个地块一个渲染器：灯光、正交相机、轨道控制、自动旋转、可见时才渲染 */
const LIGHT={
 forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],
 desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],
 plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],
 town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],
 island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]
};
/* ---------- 视图 ---------- */
const views=[];let globalAuto=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function makeView(card,b,k){
 const stage=card.querySelector('.stage'),canvas=stage.querySelector('canvas');
 const rend=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 rend.setPixelRatio(Math.min(devicePixelRatio,2));rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;
 const S=new THREE.Scene(),L=LIGHT[b.id];
 S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
 const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:32});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
 const V=16,cam=new THREE.OrthographicCamera(-1,1,1,-1,-60,120);cam.position.set(10,9,10);
 const C=new THREE.OrbitControls(cam,canvas);
 Object.assign(C,{enablePan:false,enableDamping:true,dampingFactor:.08,minZoom:.7,maxZoom:3.6,minPolarAngle:.3,maxPolarAngle:1.35,rotateSpeed:.8,autoRotate:globalAuto,autoRotateSpeed:k%2?-.8:.8});
 C.target.set(0,.2,0);C.update();C.saveState();
 CUR=new THREE.Group();S.add(CUR);A=[];for(const key in H)delete H[key];used.clear();R=rng(11+k*97);
 if(window.styleBiome)styleBiome(b.id);
 if(window.styleColor){card.style.setProperty('--s1',styleColor(b.s1));card.style.setProperty('--s2',styleColor(b.s2))} // 卡片天空也走同一套换色
 BUILD[b.id]();
 if(window.styleScene)styleScene(S); // 画面风格层 src/core/style.js
 const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,far:40});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(fit);
 const v={card,stage,rend,S,cam,C,anims:A,vis:true,auto:globalAuto,t:k*3.7,timer:0};
 const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;rend.setSize(w,h,false);const as=w/h,half=Math.max(6.6,7.9/as)*fit;Object.assign(cam,{top:half,bottom:-half,left:-half*as,right:half*as});cam.updateProjectionMatrix()};
 size();new ResizeObserver(size).observe(stage);
 const hint=stage.querySelector('.hint'),rotBtn=card.querySelector('[data-a=rot]'),bigBtn=card.querySelector('[data-a=big]');
 rotBtn.setAttribute('aria-pressed',v.auto);
 C.addEventListener('start',()=>{C.autoRotate=false;clearTimeout(v.timer);hint.classList.add('off')});
 C.addEventListener('end',()=>{clearTimeout(v.timer);v.timer=setTimeout(()=>{if(v.auto)C.autoRotate=true},3500)});
 v.setAuto=on=>{v.auto=on;C.autoRotate=on;rotBtn.setAttribute('aria-pressed',on)};
 rotBtn.onclick=()=>v.setAuto(!v.auto);
 card.querySelector('[data-a=reset]').onclick=()=>{C.reset();C.target.set(0,.2,0)};
 bigBtn.onclick=()=>{const on=card.classList.toggle('big');bigBtn.setAttribute('aria-pressed',on);setTimeout(()=>card.scrollIntoView({behavior:'smooth',block:'nearest'}),60)};
 stage.querySelector('.load').remove();
 views.push(v);return v}

const io=new IntersectionObserver(es=>es.forEach(e=>{const v=views.find(x=>x.stage===e.target);if(v)v.vis=e.isIntersecting}),{rootMargin:'80px'});
BIOMES.forEach((b,k)=>{const card=document.getElementById('c-'+b.id);
 try{io.observe(makeView(card,b,k).stage)}catch(err){const l=card.querySelector('.load');if(l)l.textContent='此设备无法启动 WebGL';console.error(err)}});

const allBtn=document.getElementById('allRot');allBtn.setAttribute('aria-pressed',globalAuto);
allBtn.onclick=()=>{globalAuto=!globalAuto;allBtn.setAttribute('aria-pressed',globalAuto);views.forEach(v=>v.setAuto(globalAuto))};

let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 for(const v of views){if(!v.vis)continue;v.t+=dt;v.C.update();for(const f of v.anims)f(v.t,dt);v.rend.render(v.S,v.cam)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
