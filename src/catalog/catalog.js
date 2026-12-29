/* ---------- 地块物品清单 ----------
   原理：按 index.html 同样的顺序和随机种子重跑每块地的 BUILD 脚本，
   运行前把所有道具函数包一层“记录器”，于是每次 pine()/house()… 被地块脚本直接调用时，
   都会记下：参数、它往场景里加了哪些网格、合并进烘焙数组的几何体、注册了几个动画。
   之后逐类统计数量 / 尺寸 / 面数 / 绘制次数 / 颜色，并把每类单独渲染成缩略图。
   不改任何原文件：地块脚本或道具改了，刷新本页清单就自动跟着变。 */
(()=>{
const LIGHT={forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]};
const CATS=['地形','建筑','游乐设施','植物','道具装饰','交通','角色动物','环境特效'];
const META={
 terrain:['地形底座','地形'],
 house:['小屋','建筑'],saloon:['西部酒馆','建筑'],tent:['帐篷','建筑'],barn:['谷仓','建筑'],greenhouse:['温室','建筑'],waterTower:['水塔','建筑'],lighthouse:['灯塔','建筑'],windmill:['风车','建筑'],tiki:['草棚小吧','建筑'],dock:['码头','建筑'],booth:['摊位','建筑'],
 glassTower:['玻璃塔楼','建筑'],stepped:['退台塔楼','建筑'],slab:['板楼','建筑'],office:['写字楼','建筑'],lowrise:['低层商铺','建筑'],terrace:['阳台公寓','建筑'],brick:['红砖楼','建筑'],supermarket:['超市','建筑'],cafe:['咖啡店','建筑'],church:['好睡楼','建筑'],oldHall:['穹顶旧馆','建筑'],trackStation:['火车站台','建筑'],
 ferris:['摩天轮','游乐设施'],carousel:['旋转木马','游乐设施'],slide:['滑梯','游乐设施'],swing:['秋千','游乐设施'],
 pine:['松树','植物'],roundTree:['圆冠树','植物'],palm:['棕榈树','植物'],cactus:['仙人掌','植物'],mushroom:['蘑菇','植物'],tomatoPlant:['番茄植株','植物'],flowers:['花丛','植物'],flowerBed:['花坛','植物'],
 rock:['石头','道具装饰'],fence:['围栏(一段)','道具装饰'],campfire:['篝火','道具装饰'],chest:['宝箱','道具装饰'],umbrella:['遮阳伞','道具装饰'],flag:['旗子','道具装饰'],crate:['番茄箱','道具装饰'],bench:['长椅','道具装饰'],lamp:['路灯','道具装饰'],lamp2:['街灯','道具装饰'],fountain:['喷泉','道具装饰'],hay:['草垛','道具装饰'],iceCream:['冰淇淋车','道具装饰'],
 metroMouth:['地铁口','交通'],cottage:['睡眠区小屋','建筑'],lantern:['暖灯','道具装饰'],moonOnWater:['水里的月亮','道具装饰'],cafeTable:['露天餐桌','道具装饰'],vegBed:['社区菜园','道具装饰'],cityTraffic:['车流和红绿灯','交通'],riceBowl:['饭碗屋','建筑'],toastHouse:['吐司屋','建筑'],onigiriHouse:['饭团屋','建筑'],milkHouse:['牛奶盒屋','建筑'],appleHouse:['苹果屋','建筑'],puddingHouse:['布丁屋','建筑'],longTable:['一起吃的长桌','道具装饰'],gazebo:['凉亭','建筑'],seesaw:['跷跷板','游乐设施'],sandpit:['沙坑','游乐设施'],
 train:['红色小火车','交通'],track3:['铁轨','交通'],portal:['隧道口','交通'],crossing:['道口','交通'],cliffGallery:['崖壁栈道','交通'],cars:['车流','交通'],heli:['直升机','交通'],sailboat:['帆船','交通'],balloon:['热气球','交通'],
 woodBridge:['木桥','建筑'],logSeat:['木头凳','道具装饰'],questBoard:['任务悬赏板','道具装饰'],boulder:['大石头','道具装饰'],vineCave:['藤蔓山洞','建筑'],talkHut:['关系剧场','建筑'],banyan:['大榕树','植物'],acacia:['金合欢','植物'],pondPlants:['浮萍和莲花','植物'],hotSpring:['露天温泉','建筑'],volcano:['小火山','建筑'],letterProp:['树洞信','道具装饰'],
 cliffHome:['崖居','建筑'],rockPillar:['风化石柱','道具装饰'],rainTree:['雨林大树','植物'],waterfall:['瀑布','环境特效'],vineCurtain:['藤帘','植物'],mistCover:['水面上的雾','环境特效'],surfWaves:['一道道的浪','环境特效'],capybara:['水豚','角色动物'],macaw:['金刚鹦鹉','角色动物'],kayak:['皮艇','交通'],riverSteps:['河边石阶（皮艇出发点）','建筑'],rockStack:['岩块','地形'],elephant:['大象','角色动物'],
 sunkRamp:['下沉坡道','交通'],archBridge:['红拱桥','交通'],cloudBank:['停着的云','环境特效'],trackPlatform:['长站台','建筑'],railHouse:['车站','建筑'],glassHouse:['番茄大棚','建筑'],plantBed:['种植槽','道具装饰'],coldStore:['番茄冻库','建筑'],scarecrow:['稻草人','道具装饰'],penFence:['羊圈围栏(一段)','道具装饰'],magazine:['列车手册','道具装饰'],
 naohua:['脑花','角色动物'],giraffe:['长颈鹿','角色动物'],jackal:['豺狗','角色动物'],sheep:['羊','角色动物'],gulls:['海鸥','角色动物'],mascot:['番茄吉祥物','角色动物'],
 cloud:['云朵','环境特效'],smoke:['炊烟','环境特效'],particles:['粒子','环境特效']
};
/* 地块脚本里直接用 mk()/bk()/particles() 拼的零散物件：按「地块:行号」起名 */
const LABEL={
 'forest:28':['路面碎石','道具装饰'],'forest:29':['蒲公英和野花','植物'],'forest:42':['萤火虫','环境特效'],'forest:14':['炊烟','环境特效'],'forest:37':['热气','环境特效'],
 'desert:49':['岩石台阶','道具装饰'],'desert:51':['风滚草','环境特效'],'desert:57':['伏地藤蔓','植物'],'desert:58':['伏地藤蔓的叶子','植物'],'desert:60':['小花','植物'],'desert:61':['芦苇','植物'],'desert:62':['芭蕉和蝎尾蕉','植物'],'desert:63':['雨林大叶子','植物'],'desert:64':['树间挂藤','植物'],'desert:66':['藤蔓','植物'],'desert:72':['河边灌木','植物'],'desert:30':['望天树和中层树冠','植物'],'desert:37':['拦船的倒木','道具装饰'],
 'plains:39':['土路','道具装饰'],'plains:40':['站前广场','道具装饰'],'plains:41':['大棚地面','道具装饰'],'plains:42':['蹄印','道具装饰'],'plains:44':['野花','植物'],
 'town:36':['跑道','道具装饰'],'town:39':['步道和跑道入口','道具装饰'],'town:42':['跑道弯角','道具装饰'],'town:45':['道路中线','交通'],'town:46':['停车线','交通'],'town:47':['斑马线','交通'],'town:50':['野花','植物'],
 'island:15':['叫船牌','道具装饰'],'island:18':['炊烟','环境特效'],'island:26':['沙滩上的脚印','道具装饰'],'island:29':['矮草','植物'],'island:30':['贝壳','道具装饰'],'island:31':['海星','道具装饰'],'island:33':['浪花泡沫','环境特效']
};

/* ---------- 记录器 ---------- */
let BUILDING=false,depth=0,REC=null,BIO='';
const site=()=>{for(const l of (new Error().stack||'').split('\n')){const m=l.match(/biomes\/(\w+)\.js:(\d+):\d+/);if(m)return m[1]+':'+m[2]}return null};
const argNames=f=>{const m=f.toString().match(/^function\s*\w*\s*\(([^)]*)\)/);return m?m[1].split(',').map(a=>a.trim().split('=')[0].trim()):[]};
function addInst(key,name,cat,fn,inst){if(!REC.has(key))REC.set(key,{key,name,cat,fn,inst:[]});REC.get(key).inst.push(inst)}
const isGeoArr=a=>Array.isArray(a)&&(a.length===0||a[0] instanceof THREE.BufferGeometry);
function wrapProp(name){const f=window[name];if(typeof f!=='function')return;const names=argNames(f);
 window[name]=function(...args){
  if(!BUILDING||depth>0){depth++;try{return f.apply(this,args)}finally{depth--}}
  const k0=CUR.children.length,a0=A.length,B=args.find(isGeoArr),b0=B?B.length:0;let ret;
  depth++;try{ret=f.apply(this,args)}finally{depth--}
  let [nm,cat]=META[name];const s=site();
  if(name==='particles'||name==='smoke'){const l=s&&LABEL[s];if(l)[nm,cat]=l}
  addInst(name+'|'+nm,nm,cat,name,{args,names,objs:CUR.children.slice(k0),geoms:B?B.slice(b0):[],anim:A.length-a0,line:s});
  return ret}}
function wrapPiece(name){const f=window[name];
 window[name]=function(...args){
  if(!BUILDING||depth>0){depth++;try{return f.apply(this,args)}finally{depth--}}
  const B=name==='bk'?args[0]:null,b0=B?B.length:0,k0=CUR.children.length;let ret;
  depth++;try{ret=f.apply(this,args)}finally{depth--}
  const s=site()||'?',l=LABEL[s]||['零散物件 · '+s.replace(':',' 第')+'行','道具装饰'];
  const objs=name==='mk'?(ret&&ret.parent===CUR?[ret]:CUR.children.slice(k0)):[];
  addInst('piece|'+l[0],l[0],l[1],name==='mk'?'mk':'bk',{args:[],names:[],objs,geoms:B?B.slice(b0):[],anim:0,line:s,piece:true});
  return ret}}
Object.keys(META).forEach(wrapProp);['mk','bk'].forEach(wrapPiece);

/* ---------- 测量 ---------- */
const isOutline=m=>m.material&&m.material.type==='ShaderMaterial';
const triOf=g=>g.index?g.index.count/3:g.attributes.position.count/3;
function colorsOfGeo(g,set){const c=g.attributes.color;if(!c)return;const step=Math.max(1,Math.floor(c.count/400));for(let i=0;i<c.count&&set.size<14;i+=step)set.add('#'+new THREE.Color(c.getX(i),c.getY(i),c.getZ(i)).getHexString())}
function measure(inst){
 const box=new THREE.Box3(),col=new Set();let tris=0,draws=0,outl=0;
 for(const o of inst.objs){o.updateMatrixWorld(true);
  o.traverse(m=>{
   if(m.isMesh||m.isPoints||m.isLine){draws++;if(m.isMesh&&isOutline(m)){outl++;return}
    if(m.isMesh)tris+=triOf(m.geometry);
    const mt=m.material;if(mt&&mt.vertexColors)colorsOfGeo(m.geometry,col);else if(mt&&mt.color&&col.size<14)col.add('#'+mt.color.getHexString());
    const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();
    if(isFinite(g.boundingBox.min.x))box.union(g.boundingBox.clone().applyMatrix4(m.matrixWorld))}})}
 for(const g of inst.geoms){tris+=triOf(g);g.computeBoundingBox();box.union(g.boundingBox);colorsOfGeo(g,col)}
 Object.assign(inst,{box,tris,draws,outl,colors:[...col]})}

const n2=v=>{const s=(+v).toFixed(2).replace(/\.?0+$/,'');return s==='-0'?'0':s};
function fmtArg(v){
 if(typeof v==='number')return n2(v);
 if(typeof v==='string')return /^#[0-9a-f]{3,8}$/i.test(v)?`<i class="sw" style="--c:${v}"></i>${v}`:`'${v}'`;
 if(typeof v==='boolean')return v?'是':'否';
 if(Array.isArray(v))return isGeoArr(v)?'烘焙组':v.every(x=>typeof x!=='object')?'['+v.map(fmtArg).join(', ')+']':`[${v.length}个点]`;
 if(v&&typeof v==='object'){const e=Object.entries(v);return e.every(([,x])=>typeof x!=='object'&&typeof x!=='function')?'{'+e.map(([k,x])=>k+':'+fmtArg(x)).join(', ')+'}':'轨道对象'}
 return '–'}

/* ---------- 构建五块地 ---------- */
const DATA=[];
function build(b,k){
 const S=new THREE.Scene(),L=LIGHT[b.id];
 S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
 const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
 CUR=new THREE.Group();S.add(CUR);A=[];for(const kk in H)delete H[kk];used.clear();R=rng(11+k*97);
 REC=new Map();BIO=b.id;BUILDING=true;depth=0;
 if(window.styleBiome)styleBiome(b.id);
 try{BUILD[b.id]()}finally{BUILDING=false}
 if(window.styleScene)styleScene(S);
 const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});sun.position.multiplyScalar(fit);
 for(const f of A)f(1,.016); // 跑一帧动画，让云、车、船落到位
 const items=[...REC.values()];
 for(const it of items){it.inst.forEach(measure);
  const one=it.inst[0];it.count=it.inst.length;
  if(it.fn==='particles'){it.count=one.args[0]}
  it.tris=it.inst.reduce((a,i)=>a+i.tris,0);it.draws=it.inst.reduce((a,i)=>a+i.draws,0);
  it.baked=it.inst.every(i=>i.geoms.length&&!i.objs.length)?'全部':it.inst.some(i=>i.geoms.length)?'部分':'';
  it.anim=it.inst.some(i=>i.anim>0);
  const cs=new Set();it.inst.forEach(i=>i.colors.forEach(c=>cs.add(c)));it.colors=[...cs].slice(0,12);
  const sz=it.inst.map(i=>i.box.getSize(new THREE.Vector3()));
  const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  it.size=[med(sz.map(s=>s.x)),med(sz.map(s=>s.z)),med(sz.map(s=>s.y))];
  const hs=sz.map(s=>s.y);it.hRange=[Math.min(...hs),Math.max(...hs)];
  if(it.piece){} }
 items.forEach(it=>it.piece=it.inst[0].piece);
 // 零散拼件：挨在一起的零件算一组（木桥 12 根木条 = 1 座桥）
 for(const it of items){if(!it.piece)continue;const n=it.inst.length,par=[...Array(n).keys()],f=i=>par[i]===i?i:(par[i]=f(par[i]));
  const bx=it.inst.map(i=>i.box.clone().expandByScalar(.22));
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(bx[i].intersectsBox(bx[j]))par[f(i)]=f(j);
  const G=new Map();it.inst.forEach((ins,i)=>{const r=f(i);if(!G.has(r))G.set(r,[]);G.get(r).push(ins)});
  it.parts=n;it.groups=[...G.values()];it.count=it.groups.length;
  const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  const sz=it.groups.map(g=>{const b=new THREE.Box3();g.forEach(i=>b.union(i.box));return b.getSize(new THREE.Vector3())});
  it.size=[med(sz.map(s=>s.x)),med(sz.map(s=>s.z)),med(sz.map(s=>s.y))];const hs=sz.map(s=>s.y);it.hRange=[Math.min(...hs),Math.max(...hs)]}
 // 地块整体统计
 let draws=0,tris=0;S.traverse(m=>{if(m.isMesh||m.isPoints||m.isLine){draws++;if(m.isMesh&&!isOutline(m))tris+=triOf(m.geometry)}});
 const cells=CELLS.length,water=CELLS.filter(([u,v])=>cell(u,v).water!=null).length;
 const hs=[...new Set(CELLS.map(([u,v])=>cell(u,v).h))].sort((a,b)=>a-b);
 const tops=new Set();CELLS.forEach(([u,v])=>tops.add(cell(u,v).top));
 const ter=items.find(i=>i.fn==='terrain');
 if(ter)ter.extra={N:FITN,cells,water,levels:hs,tops:[...tops]};
 items.sort((a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||b.count-a.count);
 return{b,S,A,fit,FITN,items,draws,tris,cells,water,t:k*3.7}}

/* ---------- 缩略图 ---------- */
const TS=240,tr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(TS,TS);tr.setPixelRatio(1);
const tcam=new THREE.OrthographicCamera(-1,1,1,-1,-200,200),DIR=new THREE.Vector3(1,.85,1).normalize();
function thumb(d,it){
 const CURg=d.S.children.find(c=>c.isGroup);
 let sel=it.inst.slice(0,1);
 if(it.piece)sel=it.groups.slice().sort((a,b)=>b.length-a.length)[0];
 const keep=new Set(sel.flatMap(i=>i.objs)),geoms=sel.flatMap(i=>i.geoms),vis=[];
 CURg.children.forEach(c=>{vis.push(c.visible);c.visible=keep.has(c)});
 let tmp=null;if(geoms.length){tmp=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(geoms.map(g=>{const q=g.clone();if(!q.attributes.color){}return q})),VCF);CURg.add(tmp)}
 const box=new THREE.Box3();sel.forEach(i=>box.union(i.box));
 const sp=box.getBoundingSphere(new THREE.Sphere()),r=Math.max(sp.radius,.12)*1.08;
 Object.assign(tcam,{left:-r,right:r,top:r,bottom:-r});tcam.position.copy(sp.center).addScaledVector(DIR,50);tcam.lookAt(sp.center);tcam.updateProjectionMatrix();
 tr.render(d.S,tcam);const url=tr.domElement.toDataURL('image/png');
 if(tmp){CURg.remove(tmp);tmp.geometry.dispose()}
 CURg.children.forEach((c,i)=>c.visible=vis[i]??true);
 return url}

/* ---------- 3D 预览（右侧） ---------- */
const vc=document.getElementById('view'),vr=new THREE.WebGLRenderer({canvas:vc,antialias:true,alpha:true});
vr.setPixelRatio(Math.min(devicePixelRatio,2));vr.shadowMap.enabled=true;vr.shadowMap.type=THREE.PCFSoftShadowMap;
const vcam=new THREE.OrthographicCamera(-1,1,1,-1,-60,120);vcam.position.set(10,9,10);
const VC=new THREE.OrbitControls(vcam,vc);Object.assign(VC,{enablePan:false,enableDamping:true,dampingFactor:.08,minZoom:.6,maxZoom:5,maxPolarAngle:1.4});VC.target.set(0,.2,0);VC.update();VC.saveState();
let cur=null,hl=[];
const HLF=new THREE.MeshBasicMaterial({color:'#ff3d6e',transparent:true,opacity:.32,depthTest:false,depthWrite:false}),HLP=new THREE.MeshBasicMaterial({color:'#ff3d6e',depthTest:false}),PING=new THREE.SphereGeometry(.13,12,8);
function vsize(){const w=vc.clientWidth,h=vc.clientHeight;if(!w||!h||!cur)return;vr.setSize(w,h,false);const as=w/h,half=Math.max(6.6,7.9/as)*cur.fit;Object.assign(vcam,{top:half,bottom:-half,left:-half*as,right:half*as});vcam.updateProjectionMatrix()}
new ResizeObserver(vsize).observe(vc);
function clearHL(){hl.forEach(h=>{h.parent&&h.parent.remove(h);if(h.geometry&&h.geometry!==PING)h.geometry.dispose()});hl=[]}
function highlight(it){clearHL();if(!it||!cur)return;
 for(const i of it.inst){const b=i.box.clone().expandByScalar(.04);if(b.isEmpty())continue;
  const h=new THREE.Box3Helper(b,new THREE.Color('#ff3d6e'));h.material.depthTest=false;h.material.transparent=true;h.renderOrder=999;cur.S.add(h);hl.push(h);
  const sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
  const f=new THREE.Mesh(new THREE.BoxGeometry(sz.x,sz.y,sz.z),HLF);f.position.copy(c);f.renderOrder=998;cur.S.add(f);hl.push(f);
  const pin=new THREE.Mesh(PING,HLP);pin.position.set(c.x,b.max.y+.28,c.z);pin.renderOrder=1000;cur.S.add(pin);hl.push(pin)}
 document.getElementById('vcap').innerHTML=`<b>${it.name}</b> × ${it.count}　红框 = 位置`}
let last=performance.now(),paused=false;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(cur){if(!paused){cur.t+=dt;for(const f of cur.A)f(cur.t,dt)}VC.update();vr.render(cur.S,vcam)}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
document.getElementById('pause').onclick=e=>{paused=!paused;e.currentTarget.textContent=paused?'▶ 继续动画':'❚❚ 暂停动画'};

/* ---------- 页面 ---------- */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
const swatches=cs=>cs.map(c=>`<i class="sw" style="--c:${c}" title="${c}"></i>`).join('');
const sizeTxt=it=>`${n2(it.size[0])} × ${n2(it.size[1])} × ${n2(it.size[2])}`+(it.hRange[1]-it.hRange[0]>.08*it.hRange[1]&&it.count>1?`<em>高 ${n2(it.hRange[0])}–${n2(it.hRange[1])}</em>`:'');
let tab='all',filt='全部';
function renderTabs(){
 $('#tabs').innerHTML=`<button data-t="all" class="${tab==='all'?'on':''}">五块总览</button>`+DATA.map(d=>`<button data-t="${d.b.id}" class="${tab===d.b.id?'on':''}" style="--acc:${d.b.acc};--dk:${d.b.dk}"><b>${d.b.zh}</b><i>${d.b.en}</i></button>`).join('');
 $('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;filt='全部';render()})}
function render(){renderTabs();tab==='all'?renderAll():renderBiome(DATA.find(d=>d.b.id===tab))}

function renderAll(){
 document.body.dataset.mode='all';
 const names=new Map();DATA.forEach(d=>d.items.forEach(it=>{if(it.fn==='terrain')return;if(!names.has(it.name))names.set(it.name,{name:it.name,cat:it.cat,thumb:it.thumb,per:{}});names.get(it.name).per[d.b.id]=it.count}));
 const rows=[...names.values()].sort((a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||Object.keys(b.per).length-Object.keys(a.per).length);
 let lastCat='';
 $('#main').innerHTML=`
 <section class="sum">${DATA.map(d=>`<div class="sc" style="--acc:${d.b.acc};--dk:${d.b.dk}" data-t="${d.b.id}"><h3>${d.b.zh}<i>${d.b.en}</i></h3>
  <dl><dt>网格</dt><dd>${d.FITN}×${d.FITN}</dd><dt>格数</dt><dd>${d.cells}<small> (水 ${d.water})</small></dd><dt>物品种类</dt><dd>${d.items.length-1}</dd><dt>物品个数</dt><dd>${d.items.filter(i=>i.fn!=='terrain').reduce((a,i)=>a+(i.fn==='particles'?0:i.count),0)}</dd><dt>绘制次数/帧</dt><dd class="${d.draws>300?'warn':''}">${d.draws}</dd><dt>总面数</dt><dd>${(d.tris/1000).toFixed(1)}k</dd></dl></div>`).join('')}</section>
 <p class="note">绘制次数手机预算约 100~300/帧（标红 = 超出）。点上面任一卡片进该地块清单。</p>
 <table class="mx"><thead><tr><th></th><th>物品</th>${DATA.map(d=>`<th style="--acc:${d.b.acc}">${d.b.zh}</th>`).join('')}<th>出现在</th></tr></thead><tbody>
 ${rows.map(r=>{const h=r.cat!==lastCat?`<tr class="cat"><td colspan="${DATA.length+3}">${r.cat}</td></tr>`:'';lastCat=r.cat;
  return h+`<tr><td><img src="${r.thumb}" alt=""></td><td>${esc(r.name)}</td>${DATA.map(d=>`<td class="n">${r.per[d.b.id]?`<b>${r.per[d.b.id]}</b>`:'<s>·</s>'}</td>`).join('')}<td class="n">${Object.keys(r.per).length} 块</td></tr>`}).join('')}
 </tbody></table>`;
 $('#main').querySelectorAll('.sc').forEach(c=>c.onclick=()=>{tab=c.dataset.t;render()});
 setView(DATA[0]);$('#vcap').textContent='点进单块地块后，选中物品会在这里标出位置'}

function setView(d){if(cur===d)return;clearHL();cur=d;vsize();VC.reset();VC.target.set(0,.2,0)}

function renderBiome(d){
 document.body.dataset.mode='biome';setView(d);
 const cats=['全部',...CATS.filter(c=>d.items.some(i=>i.cat===c))];
 const list=d.items.filter(i=>filt==='全部'||i.cat===filt);
 let lastCat='';
 $('#main').innerHTML=`
 <section class="bh" style="--acc:${d.b.acc};--dk:${d.b.dk}">
  <div><h2>${d.b.zh}<i>${d.b.en}</i></h2><p>${esc(d.b.tag)}</p></div>
  <dl><dt>网格</dt><dd>${d.FITN}×${d.FITN}</dd><dt>格数</dt><dd>${d.cells}</dd><dt>水格</dt><dd>${d.water}</dd><dt>物品种类</dt><dd>${d.items.length-1}</dd><dt>绘制次数/帧</dt><dd class="${d.draws>300?'warn':''}">${d.draws}</dd><dt>总面数</dt><dd>${(d.tris/1000).toFixed(1)}k</dd></dl>
 </section>
 <div class="bar"><div class="chips">${cats.map(c=>`<button class="${c===filt?'on':''}" data-c="${c}">${c}<small>${c==='全部'?d.items.length:d.items.filter(i=>i.cat===c).length}</small></button>`).join('')}</div>
  <button class="csv" id="csv">导出 CSV</button></div>
 <table class="it"><thead><tr><th>图</th><th>物品</th><th class="n">数量</th><th>尺寸 宽×深×高<small>(格)</small></th><th class="n">面数<small>单个</small></th><th class="n">绘制<small>单个</small></th><th>颜色</th><th>状态</th></tr></thead><tbody>
 ${list.map((it,ix)=>{const h=it.cat!==lastCat&&filt==='全部'?`<tr class="cat"><td colspan="8">${it.cat}</td></tr>`:'';lastCat=it.cat;const one=it.inst[0];
  const dv=it.fn==='particles'?1:it.count,tri1=Math.round(it.tris/dv),dr1=Math.round(it.draws/dv);
  return h+`<tr class="row" data-k="${esc(it.key)}"><td><img src="${it.thumb}" alt="${esc(it.name)}"></td>
   <td><b>${esc(it.name)}</b><code>${it.piece?'零散 '+it.fn+'()':it.fn+'()'}</code></td>
   <td class="n big">${it.count}${it.fn==='particles'?'<small>粒</small>':it.piece?`<small>组</small><em>${it.parts} 件零件</em>`:''}</td>
   <td>${it.fn==='terrain'?`${it.extra.N}×${it.extra.N} 格`:sizeTxt(it)}</td>
   <td class="n">${tri1.toLocaleString()}</td>
   <td class="n">${it.baked==='全部'?'<span class="tag ok" title="已合并进地块的烘焙网格，不单独占绘制">合并</span>':dr1}</td>
   <td>${swatches(it.colors)}</td>
   <td>${it.anim?'<span class="tag an">动画</span>':''}${it.baked==='部分'?'<span class="tag ok">部分合并</span>':''}</td></tr>
   <tr class="det" hidden><td></td><td colspan="7">${detail(it)}</td></tr>`}).join('')}
 </tbody></table>`;
 $('#main').querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{filt=b.dataset.c;renderBiome(d)});
 $('#csv').onclick=()=>csv(d);
 $('#main').querySelectorAll('tr.row').forEach(tr=>{const it=d.items.find(i=>i.key===tr.dataset.k);
  tr.onmouseenter=()=>{if(!$('tr.row.sel'))highlight(it)};
  tr.onmouseleave=()=>{if(!$('tr.row.sel'))clearHL(),$('#vcap').textContent='移到行上看位置，点击展开参数'};
  tr.onclick=()=>{const was=tr.classList.contains('sel');$('#main').querySelectorAll('tr.row.sel').forEach(r=>{r.classList.remove('sel');r.nextElementSibling.hidden=true});
   if(!was){tr.classList.add('sel');tr.nextElementSibling.hidden=false;highlight(it)}else clearHL()}});
 $('#vcap').textContent='移到行上看位置，点击展开参数'}

function detail(it){
 if(it.fn==='terrain'){const e=it.extra;return `<div class="kv"><span>格数 <b>${e.cells}</b></span><span>水格 <b>${e.water}</b></span><span>高度层 <b>${e.levels.map(n2).join(' / ')}</b></span><span>顶面颜色 ${swatches(e.tops)}</span></div><p class="hint">底座 = 体素柱 + 草皮层 + 水面 + 下方倒锥岩块和漂浮小石头。</p>`}
 const rows=it.inst.slice(0,60).map((i,k)=>{const c=i.box.getCenter(new THREE.Vector3());
  const args=i.names.length?i.names.map((n,j)=>j<i.args.length&&i.args[j]!==undefined?`<span><em>${n}</em>${fmtArg(i.args[j])}</span>`:'').join(''):'';
  return `<tr><td class="n">${k+1}</td><td class="n">${n2(c.x)}, ${n2(c.z)}</td><td class="n">${n2(i.box.min.y)}</td><td class="args">${args||'<span class="hint">—</span>'}</td><td class="n">${Math.round(i.tris)}</td></tr>`}).join('');
 return `<table class="sub"><thead><tr><th>#</th><th>位置 x, z</th><th>底高</th><th>调用参数</th><th>面数</th></tr></thead><tbody>${rows}</tbody></table>${it.inst.length>60?`<p class="hint">…还有 ${it.inst.length-60} 个</p>`:''}
  <p class="hint">${it.inst[0].line?'写在 src/biomes/'+it.inst[0].line.replace(':','.js 第')+' 行':''}${it.fn==='particles'?' · 粒子是一次绘制的点云':''}</p>`}

function csv(d){
 const L=[['地块','分类','物品','函数','数量','宽','深','高','单个面数','单个绘制','合并','动画','颜色']];
 d.items.forEach(it=>L.push([d.b.zh,it.cat,it.name,it.fn,it.count,...it.size.map(n2),Math.round(it.tris/(it.fn==='particles'?1:it.count)),it.baked==='全部'?0:Math.round(it.draws/(it.fn==='particles'?1:it.count)),it.baked,it.anim?'是':'',it.colors.join(' ')]));
 const blob=new Blob(['﻿'+L.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${d.b.zh}_物品清单.csv`;a.click()}

/* ---------- 启动：逐块构建，边建边显示进度 ---------- */
(async()=>{
 const st=$('#status');
 for(let k=0;k<BIOMES.length;k++){const b=BIOMES[k];st.textContent=`正在清点 ${b.zh}…`;await new Promise(r=>setTimeout(r,20));
  try{const d=build(b,k);d.items.forEach(it=>it.thumb=thumb(d,it));DATA.push(d)}catch(e){console.error(e);st.textContent=b.zh+' 清点失败：'+e.message}}
 st.remove();render()})();
})();
