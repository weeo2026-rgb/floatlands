/* ---------- 风格调试台 ----------
   直接改 style.js 里的 STYLE 参数并实时预览。光照/描边/色阶即时生效；配色类参数要重建地块（约零点几秒）。
   「设为正式风格」通过本地服务器 tools/serve.cjs 写入 src/core/style-params.js。 */
(()=>{
const LIGHT={forest:['#cfefff','#4a6b3a',.78,'#fff1d6',.85],desert:['#fff1d0','#b46a3c',.8,'#fff0cc',1],plains:['#e6f7ff','#6b8f45',.78,'#fff4dc',.9],town:['#fff0e2','#8a7060',.82,'#ffe2c0',.92],island:['#d8f4ff','#5fa89a',.8,'#fff6e0',.95]};
STYLE.sub=JSON.parse(JSON.stringify(STYLE.sub||{}));STYLE.palEdit=JSON.parse(JSON.stringify(STYLE.palEdit||{})); // 别和默认值共用对象
const OFFICIAL=JSON.parse(JSON.stringify(STYLE));
const REBUILD=new Set(['dirtShade','sat','satMax','bright','lift','warm','stepH','stepS','stepL','pal','palK','palMode','palInv','palEdit']);
const GROUPS=[
 ['明暗',[{k:'grad',type:'grad'}]],
 ['光',[
  {k:'hemiI',l:'天光强度',min:.3,max:1.4,st:.01},{k:'skyWhite',l:'天光变白',min:0,max:1,st:.01},
  {k:'hemiMix',l:'暗部提亮',min:0,max:1,st:.01,tip:'地光向天光靠拢：越大背光面越亮、越平'},
  {k:'shadowTint',l:'暗部偏色',type:'color'},{k:'shadowK',l:'偏色强度',min:0,max:1,st:.01},
  {k:'sunI',l:'太阳强度',min:0,max:1.5,st:.01},{k:'sunC',l:'太阳色温',type:'color'},{k:'sunK',l:'色温强度',min:0,max:1,st:.01},
  {k:'sunAz',l:'太阳方位',min:-180,max:180,st:5,unit:'°'},{k:'shadows',l:'投影',type:'bool'}]],
 ['描边',[
  {k:'olT',l:'描边粗细',min:0,max:.06,st:.001,unit:'格'},{k:'olC',l:'描边颜色',type:'color'},
  {k:'gridLine',l:'地面格子线',min:0,max:.4,st:.01},{k:'dirtShade',l:'土层底部压暗',min:.4,max:1,st:.01,tip:'1 = 不压暗'}]],
 ['配色',[
  {k:'sat',l:'饱和度',min:0,max:1.4,st:.01,unit:'×'},{k:'satMax',l:'饱和上限',min:.2,max:1,st:.01},
  {k:'bright',l:'明度',min:.7,max:1.3,st:.01,unit:'×'},{k:'lift',l:'暗部托亮',min:0,max:.3,st:.01},
  {k:'warm',l:'冷 ← 色调 → 暖',min:-1,max:1,st:.05},
  {k:'stepH',l:'色相台阶',min:0,max:40,st:1,unit:'°',tip:'颜色限制：台阶越大，相近色相合并得越多；0 = 不合并'},
  {k:'stepS',l:'饱和台阶',min:0,max:.25,st:.01},{k:'stepL',l:'明度台阶',min:0,max:.15,st:.01},
  {k:'pal',l:'总色板',type:'pal'},{k:'sub',type:'sub'},{k:'palMode',l:'换色方式',type:'mode'},{k:'palInv',l:'明暗反转',type:'bool',tip:'只在「按明暗」时有效：亮的变暗、暗的变亮'},{k:'palK',l:'色板强度',min:0,max:1,st:.01,tip:'1 = 每个颜色都换成色板里的颜色'}]]
];
const BUILTIN={
 '正式风格':OFFICIAL,
 '平面简约(初版)':{...STYLE_DEFAULT},
 '奶油暖调':{...STYLE_DEFAULT,warm:.55,sat:.85,shadowTint:'#c9907e',shadowK:.35,sunC:'#ffe6c4',sunK:.8,pal:'奶油马卡龙',palK:.45,olC:'#6a4e4a'},
 '清爽冷调':{...STYLE_DEFAULT,warm:-.45,hemiI:.9,shadowTint:'#6f8fc8',shadowK:.4,sunC:'#f4f8ff',olC:'#3e4a66'},
 'C · PICO-8 分区':{...STYLE_DEFAULT,pal:'PICO-8',palK:1,sub:'auto'},
 'C · Bubblegum 16 分区':{...STYLE_DEFAULT,pal:'Bubblegum 16',palK:1,sub:'auto'},
 'C · Resurrect 32 分区':{...STYLE_DEFAULT,pal:'Resurrect 32',palK:1,sub:'auto'},
 'C · EDG16 分区':{...STYLE_DEFAULT,pal:'EDG16 醇厚',palK:1,sub:'auto'},
 'PICO-8 整套':{...STYLE_DEFAULT,pal:'PICO-8',palK:1},
 '醇厚 EDG16':{...STYLE_DEFAULT,pal:'EDG16 醇厚',palK:1,grad:[120,120,255],olC:'#3f2832',olT:.03,hemiI:.8,sat:1.05,satMax:.9},
 '极简扁平':{...STYLE_DEFAULT,grad:[205,255,255],olT:.016,hemiMix:.8,gridLine:0,stepH:20,stepL:.08,sat:.9,shadows:false,dirtShade:.92},
 'Lospec · Resurrect 32':{...STYLE_DEFAULT,pal:'Resurrect 32',palK:1},
 'Lospec · ELIA36':{...STYLE_DEFAULT,pal:'ELIA36',palK:1},
 'Lospec · Punolite++':{...STYLE_DEFAULT,pal:'Punolite++',palK:1},
 'Lospec · Softmilk 32':{...STYLE_DEFAULT,pal:'Softmilk 32',palK:1},
 'Lospec · Miyazaki 16':{...STYLE_DEFAULT,pal:'Miyazaki 16',palK:1},
 'Lospec · Nanner Jam':{...STYLE_DEFAULT,pal:'Nanner Jam',palK:1},
 'Lospec · CC-29':{...STYLE_DEFAULT,pal:'CC-29',palK:1},
 '怪诞 · CGA 霓虹':{...STYLE_DEFAULT,pal:'CGA 霓虹',palK:1,palMode:'lum'},
 '怪诞 · SugarGB':{...STYLE_DEFAULT,pal:'SugarGB',palK:1,palMode:'lum'},
 '怪诞 · FunkyFuture 8':{...STYLE_DEFAULT,pal:'FunkyFuture 8',palK:1,palMode:'near'},
 '怪诞 · Oil 6':{...STYLE_DEFAULT,pal:'Oil 6',palK:1,palMode:'lum'},
 '怪诞 · Kankei4':{...STYLE_DEFAULT,pal:'Kankei4',palK:1,palMode:'lum'},
 '怪诞 · Citrink':{...STYLE_DEFAULT,pal:'Citrink',palK:1,palMode:'lum'},
 '怪诞 · Ink-Crimson':{...STYLE_DEFAULT,pal:'Ink-Crimson',palK:1,palMode:'near'},
 '怪诞 · Nyx8':{...STYLE_DEFAULT,pal:'Nyx8',palK:1,palMode:'lum'},
 '怪诞 · Lava-GB':{...STYLE_DEFAULT,pal:'Lava-GB',palK:1,palMode:'lum'},
 '怪诞 · Rust Gold 8':{...STYLE_DEFAULT,pal:'Rust Gold 8',palK:1,palMode:'lum'},
 '怪诞 · Wish GB':{...STYLE_DEFAULT,pal:'Wish GB',palK:1,palMode:'lum'},
 '怪诞 · Twilight 5':{...STYLE_DEFAULT,pal:'Twilight 5',palK:1,palMode:'lum'},
 '怪诞 · 万圣糖果':{...STYLE_DEFAULT,pal:'万圣糖果',palK:1,palMode:'near'},
 '怪诞 · GB eyesore':{...STYLE_DEFAULT,pal:'GB eyesore',palK:1,palMode:'lum'},
 '怪诞 · Bubblegum 16':{...STYLE_DEFAULT,pal:'Bubblegum 16',palK:1,palMode:'near'},
 '原样(未调整)':'OFF'
};

/* ---------- 场景 ---------- */
const cv=document.getElementById('cv'),R3=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R3.setPixelRatio(Math.min(devicePixelRatio,2));R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
const SHARED=new Set([...Object.values(NH.geo),...Object.values(NH.ol)]);
const SC={};let mode='forest',ang=0,zoom=1,auto=false,off=false;
function skyTex(b){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,styleColor(b.s1));g.addColorStop(1,styleColor(b.s2));x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);return t}
function dispose(S){S.traverse(o=>{if(o.geometry&&!SHARED.has(o.geometry))o.geometry.dispose()})}
function build(id){
 const k=BIOMES.findIndex(b=>b.id===id),b=BIOMES[k];if(SC[id])dispose(SC[id].S);styleBiome(id);
 const S=new THREE.Scene(),L=LIGHT[id];S.background=skyTex(b); // 天空也走同一套换色
 S.add(new THREE.HemisphereLight(L[0],L[1],L[2]));
 const sun=new THREE.DirectionalLight(L[3],L[4]);sun.position.set(6,13,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;S.add(sun);
 CUR=new THREE.Group();S.add(CUR);A=[];for(const kk in H)delete H[kk];used.clear();R=rng(11+k*97);NH_ALL.length=0;
 BUILD[id]();
 const fit=FITN>12?FITN/12*1.12:1,sb=11*fit+2;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(fit);
 styleScene(S);
 SC[id]={S,A,fit,t:k*3.7,cam:new THREE.OrthographicCamera(-1,1,1,-1,-60,120)}}
const visible=()=>mode==='all'?BIOMES.map(b=>b.id):[mode];
let busy=null;
function rebuild(){clearTimeout(busy);$('#busy').hidden=false;
 busy=setTimeout(()=>{styleReset();styleGlobals();visible().forEach(build);$('#busy').hidden=true;stats()},30)}
function rebuildOne(id){if(!SC[id])return;styleReset(id);build(id);stats()}
/* 每块地取色：自动建议（没建过的地块先建一次，拿到它原来的颜色） */
const subK=()=>+$('#subK').value;
function autoAll(){if(!STYLE_PALETTES[STYLE.pal])return;STYLE.sub={};
 BIOMES.forEach(b=>{if(!STYLE_RAW[b.id])build(b.id)});
 BIOMES.forEach(b=>STYLE.sub[b.id]=styleSuggest(b.id,subK())||[]);subUI();rebuild()}
function subUI(){const P=STYLE_PALETTES[STYLE.pal],box=$('#subBox');box.hidden=!P;if(!P)return;if(!STYLE.sub||typeof STYLE.sub!=='object')STYLE.sub={};
 $('#subRows').innerHTML=BIOMES.map(b=>{const sb=STYLE.sub[b.id]||[];return `<div class="sr ${visible().includes(b.id)?'vis':''}" data-id="${b.id}"><b style="--acc:${b.acc}">${b.zh}</b><small>${sb.length?sb.length:'整套'}</small><span class="chips">${P.map(c=>`<i data-c="${c}" class="${sb.includes(c)?'on':''}" style="background:${ed(c)}" title="${ed(c)}"></i>`).join('')}</span><button data-auto="${b.id}" title="按这块地原来的颜色自动挑">建议</button></div>`}).join('');
 $('#subRows').querySelectorAll('i').forEach(el=>el.onclick=()=>{const id=el.closest('.sr').dataset.id,c=el.dataset.c,P=STYLE_PALETTES[STYLE.pal];let sb=(STYLE.sub[id]||[]).slice();
  sb=sb.includes(c)?sb.filter(x=>x!==c):P.filter(x=>sb.includes(x)||x===c);STYLE.sub[id]=sb;subUI();rebuildOne(id);dirty()});
 $('#subRows').querySelectorAll('[data-auto]').forEach(el=>el.onclick=()=>{const id=el.dataset.auto;if(!STYLE_RAW[id])build(id);STYLE.sub[id]=styleSuggest(id,subK())||[];subUI();rebuildOne(id);dirty()})}
function live(){styleGlobals();Object.values(SC).forEach(s=>styleScene(s.S))}

/* ---------- 渲染 ---------- */
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(auto)ang+=dt*.25;
 const W=cv.clientWidth,Hh=cv.clientHeight;if(cv.width!==Math.round(W*R3.getPixelRatio())||cv.height!==Math.round(Hh*R3.getPixelRatio()))R3.setSize(W,Hh,false);
 const ids=visible(),cols=ids.length>1?3:1,rows=Math.ceil(ids.length/cols),cw=W/cols,ch=Hh/rows;
 R3.setScissorTest(true);R3.setClearColor('#f3eee6');R3.clear();
 ids.forEach((id,i)=>{const s=SC[id];if(!s)return;s.t+=dt;for(const f of s.A)f(s.t,dt);
  let c=i%cols,r=Math.floor(i/cols);let x=c*cw;if(ids.length===5&&r===1)x+=cw/2;
  const y=Hh-(r+1)*ch;R3.setViewport(x,y,cw,ch);R3.setScissor(x,y,cw,ch);
  const as=cw/ch,half=Math.max(6.6,7.9/as)*s.fit/zoom;Object.assign(s.cam,{top:half,bottom:-half,left:-half*as,right:half*as});s.cam.updateProjectionMatrix();
  s.cam.position.set(Math.cos(ang+PI/4)*14.1,9,Math.sin(ang+PI/4)*14.1);s.cam.lookAt(0,.2,0);
  R3.render(s.S,s.cam)});
 R3.setScissorTest(false);requestAnimationFrame(frame)}
let drag=null;cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag==null)return;ang+=(e.clientX-drag)*.008;drag=e.clientX});
cv.addEventListener('pointerup',()=>drag=null);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4,Math.max(.6,zoom*Math.exp(-e.deltaY*.0015)))},{passive:false});

/* ---------- 控件 ---------- */
const $=s=>document.querySelector(s);
const fmt=(v,c)=>c.st>=1?Math.round(v):(+v).toFixed(c.st<.01?3:2);
function ctl(c){
 if(c.type==='grad')return `<div class="grad"><div class="row"><span>档数</span><div class="seg">${[2,3,4,5].map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div></div><div id="gradS"></div><div class="gradbar" id="gradBar"></div><p class="tip">从背光到正对太阳，按受光角度均分成几档；每档一个亮度。</p></div>`;
 if(c.type==='color')return `<label class="row"><span>${c.l}</span><input type="color" data-k="${c.k}"><code data-v="${c.k}"></code></label>`;
 if(c.type==='mode')return `<label class="row"><span>${c.l}</span><select data-k="${c.k}"><option value="near">就近色（保留原色相）</option><option value="lum">按明暗映射（色相全打乱）</option></select></label>`;
 if(c.type==='bool')return `<label class="row" title="${c.tip||''}"><span>${c.l}</span><input type="checkbox" data-k="${c.k}"></label>`;
 if(c.type==='sub')return `<div class="subbox" id="subBox"><div class="row"><span>每块取几色</span><input type="range" id="subK" min="2" max="12" step="1" value="6"><code id="subKv">6</code></div>
  <div class="acts2"><button id="subAuto">按地块自动建议（全部）</button><button id="subAll">五块都用整套</button></div>
  <div id="subRows"></div><p class="tip">C 方案：一套总色板，每块地只取其中几种。点色块加入 / 去掉；某块一个都没选就用整套。</p></div>`;
 if(c.type==='pal')return `<label class="row"><span>${c.l}</span><select data-k="${c.k}"><option value="">不用色板</option>${Object.keys(STYLE_PALETTES).map(p=>`<option>${p}</option>`).join('')}</select></label><div class="palsw" id="palSw"></div>`;
 return `<label class="row" title="${c.tip||''}"><span>${c.l}${c.tip?' <i>?</i>':''}</span><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.st}"><code data-v="${c.k}"></code></label>`}
$('#panel').innerHTML=GROUPS.map(([g,cs])=>`<section><h3>${g}</h3>${cs.map(ctl).join('')}</section>`).join('');
function gradUI(){const g=STYLE.grad;
 $('#panel').querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',+b.dataset.n===g.length));
 $('#gradS').innerHTML=g.map((v,i)=>`<label class="row"><span>第 ${i+1} 档${i===0?'(最暗)':i===g.length-1?'(受光)':''}</span><input type="range" min="40" max="255" step="1" data-g="${i}" value="${v}"><code>${v}</code></label>`).join('');
 $('#gradBar').innerHTML=g.map(v=>`<i style="background:rgb(${v},${v},${v})"></i>`).join('');
 $('#gradS').querySelectorAll('input').forEach(inp=>inp.oninput=()=>{STYLE.grad[+inp.dataset.g]=+inp.value;inp.nextElementSibling.textContent=inp.value;$('#gradBar').children[+inp.dataset.g].style.background=`rgb(${inp.value},${inp.value},${inp.value})`;live();dirty()})}
$('#panel').querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const n=+b.dataset.n,o=STYLE.grad,lo=o[0],hi=o[o.length-1];
 STYLE.grad=n===3&&lo<hi?[lo,lo,hi]:Array.from({length:n},(_,i)=>Math.round(lo+(hi-lo)*i/(n-1)));gradUI();live();dirty()});
/* 总色板：点色块微调颜色（所有地块生效），右键 / 双击还原 */
const ed=c=>(STYLE.palEdit&&STYLE.palEdit[c])||c;
function palSw(){const P=STYLE_PALETTES[STYLE.pal],E=STYLE.palEdit||{},n=Object.keys(E).length;
 $('#palSw').innerHTML=P?P.map(c=>`<i class="ed ${E[c]?'mod':''}" data-c="${c}" style="background:${ed(c)}" title="${E[c]?`原 ${c} → 现 ${E[c]}（右键还原）`:`${c}：点击微调`}"></i>`).join('')+(n?`<button id="edReset">还原全部微调 (${n})</button>`:'')+`<p class="tip">点色块可以微调这个颜色，所有地块一起变；右键还原。</p>`:'';
 if(!P)return;
 $('#palSw').querySelectorAll('i.ed').forEach(el=>{
  el.onclick=()=>{const pk=$('#edPick');pk.dataset.c=el.dataset.c;pk.value=ed(el.dataset.c);pk.click()};
  el.oncontextmenu=e=>{e.preventDefault();if(STYLE.palEdit&&STYLE.palEdit[el.dataset.c]){delete STYLE.palEdit[el.dataset.c];palSw();subUI();rebuild();dirty()}}});
 const r=$('#edReset');if(r)r.onclick=()=>{STYLE.palEdit={};palSw();subUI();rebuild();dirty()}}
let edT=null;
document.body.insertAdjacentHTML('beforeend','<input type="color" id="edPick" style="position:fixed;left:-99px;top:0;opacity:0">');
$('#edPick').addEventListener('input',e=>{const c=e.target.dataset.c,v=e.target.value;if(!STYLE.palEdit||typeof STYLE.palEdit!=='object')STYLE.palEdit={};
 if(v.toLowerCase()===c.toLowerCase())delete STYLE.palEdit[c];else STYLE.palEdit[c]=v;
 const el=$(`#palSw i[data-c="${c}"]`);if(el){el.style.background=v;el.classList.toggle('mod',!!STYLE.palEdit[c])}
 clearTimeout(edT);edT=setTimeout(()=>{subUI();rebuild();dirty()},140)});
$('#edPick').addEventListener('change',()=>palSw());
function syncUI(){
 $('#panel').querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k,v=STYLE[k];
  if(el.type==='checkbox')el.checked=v!==false;else el.value=v;
  const c=GROUPS.flatMap(g=>g[1]).find(c=>c.k===k),o=$(`[data-v="${k}"]`);if(o)o.textContent=c.type==='color'?v:fmt(v,c)+(c.unit||'')});
 gradUI();palSw();subUI()}
$('#panel').querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k,c=GROUPS.flatMap(g=>g[1]).find(c=>c.k===k);
 el.addEventListener('input',()=>{STYLE[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;
  const o=$(`[data-v="${k}"]`);if(o)o.textContent=c.type==='color'?STYLE[k]:fmt(STYLE[k],c)+(c.unit||'');
  if(k==='pal'){STYLE.palEdit={};palSw();if(STYLE.pal&&!STYLE.palK){STYLE.palK=1;syncUI()}autoAll();dirty();return}
  REBUILD.has(k)?rebuild():live();dirty()})});

/* ---------- 颜色统计 ---------- */
function stats(){
 const outs=[...new Set(STYLE_CC.values())],ins=STYLE_CC.size;
 const hsl=c=>{const o={};new THREE.Color(c).getHSL(o);return o};
 outs.sort((a,b)=>{const x=hsl(a),y=hsl(b);return (x.s<.12)-(y.s<.12)||Math.round(x.h*24)-Math.round(y.h*24)||x.l-y.l});
 $('#stat').innerHTML=off?'原样：未调整':`当前画面用色 <b>${outs.length}</b> 种<small>（原始 ${ins} 种）</small>`;
 $('#used').innerHTML=off?'':outs.map(c=>`<i style="background:${c}" title="${c}"></i>`).join('')}

/* ---------- 地块切换 ---------- */
$('#tabs').innerHTML=BIOMES.map(b=>`<button data-m="${b.id}" style="--acc:${b.acc}">${b.zh}</button>`).join('')+`<button data-m="all" style="--acc:#2a1b33">五块一起看</button>`;
function setMode(m){mode=m;$('#tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));rebuild();subUI()}
$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#auto').onclick=e=>{auto=!auto;e.currentTarget.classList.toggle('on',auto)};
const cmp=$('#cmp');const setOff=v=>{if(off===v)return;off=v;STYLE_ON=!v;cmp.classList.toggle('on',v);rebuild()};
cmp.addEventListener('pointerdown',()=>setOff(true));['pointerup','pointerleave'].forEach(e=>cmp.addEventListener(e,()=>setOff(false)));

/* ---------- 预设 ---------- */
const LS='floatlands-style-presets';const mine=()=>JSON.parse(localStorage.getItem(LS)||'{}');
let curName='正式风格';
function presetsUI(){const M=mine();
 $('#presets').innerHTML=Object.keys(BUILTIN).map(n=>`<button data-p="${n}" class="${n===curName?'on':''}">${n}</button>`).join('')+
  Object.keys(M).map(n=>`<button data-p="${n}" data-mine="1" class="mine ${n===curName?'on':''}">${n}<s data-del="${n}" title="删除">×</s></button>`).join('');
 $('#presets').querySelectorAll('button').forEach(b=>b.onclick=e=>{const d=e.target.dataset.del;if(d){if(confirm(`删除预设「${d}」？`)){const M=mine();delete M[d];localStorage.setItem(LS,JSON.stringify(M));presetsUI()}return}load(b.dataset.p)})}
function load(n){const p=BUILTIN[n]??mine()[n];curName=n;
 if(p==='OFF'){off=true;STYLE_ON=false}else{off=false;STYLE_ON=true;Object.keys(STYLE).forEach(k=>delete STYLE[k]);Object.assign(STYLE,JSON.parse(JSON.stringify(STYLE_DEFAULT)),JSON.parse(JSON.stringify(p)))}
 if(p!=='OFF'&&STYLE.sub==='auto'){STYLE.sub={};syncUI();autoAll()}else{syncUI();rebuild()}
 presetsUI();$('#dirty').hidden=true}
function dirty(){$('#dirty').hidden=false}
$('#save').onclick=()=>{const n=prompt('预设名字',curName in BUILTIN?'我的风格 1':curName);if(!n)return;if(BUILTIN[n]){alert('和内置预设重名了，换个名字');return}
 const M=mine();M[n]=JSON.parse(JSON.stringify(STYLE));localStorage.setItem(LS,JSON.stringify(M));curName=n;presetsUI();$('#dirty').hidden=true;toast(`已存为预设「${n}」`)};
$('#official').onclick=async()=>{if(off){toast('现在是「原样」，先选一套风格');return}
 const b=$('#official'); // 内置浏览器会拦掉系统确认框，改成页面内「再点一次确认」
 if(!b.dataset.arm){b.dataset.arm=1;b.textContent='再点一次确认保存';clearTimeout(b._t);b._t=setTimeout(()=>{delete b.dataset.arm;b.textContent='设为正式风格'},3000);return}
 delete b.dataset.arm;clearTimeout(b._t);b.textContent='设为正式风格';
 try{const r=await fetch('/__save_style',{method:'POST',body:JSON.stringify(STYLE)});if(!r.ok)throw 0;Object.assign(OFFICIAL,JSON.parse(JSON.stringify(STYLE)));toast('已设为正式风格 ✓ 首页刷新生效')}
 catch(e){toast('保存失败：需要用 tools/serve.cjs 启动的本地服务器打开本页')}};
$('#copy').onclick=()=>{navigator.clipboard.writeText(JSON.stringify(STYLE)).then(()=>toast('参数已复制'))};
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2600)}

$('#subK').oninput=e=>$('#subKv').textContent=e.target.value;
$('#subAuto').onclick=()=>{autoAll();dirty()};
$('#subAll').onclick=()=>{STYLE.sub={};subUI();rebuild();dirty()};
syncUI();presetsUI();setMode('forest');requestAnimationFrame(frame);
})();
