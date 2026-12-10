/* ---------- 画面风格层：轻松明快 · 温和 · 稳定 · 平面简约 ----------
   放在 core.js 之后、道具脚本之前加载；参数来自 style-params.js（风格调试台「设为正式风格」会改写它）。
   不改道具和地块脚本，只改「全局规则」：
   1 明暗：色阶档数和每档亮度（默认两档：受光 / 背光）
   2 光：天光、地光（暗部偏色）、太阳强度与色温、太阳方位
   3 描边：粗细、颜色；地形格子线；土层底部压暗
   4 配色：所有颜色统一过一遍——饱和度、明度、暖调 → 色相/饱和/明度吸附台阶（颜色限制）→ 可选吸附到指定色板
   想看旧样子：网址后加 ?style=off；风格调试台：tools/style/lab.html */
let STYLE_ON=!/[?&]style=off\b/.test(location.search);
const STYLE_DEFAULT={
 grad:[135,135,255],        // 色阶：每档亮度（0~255），档数 = 数组长度
 olT:.026,olC:'#4e3f4c',    // 描边粗细（格）、颜色
 gridLine:.08,              // 地形格子线不透明度
 dirtShade:.8,              // 土层底部压暗
 sat:.95,satMax:.78,        // 饱和度倍数、上限
 bright:1,lift:.03,         // 明度倍数、暗部托亮
 warm:0,                    // 暖调（-1 冷 ~ 1 暖）
 stepH:10,stepS:.08,stepL:.05, // 吸附台阶：色相（度）、饱和、明度；0 = 不吸附
 pal:'',palK:0,             // 总色板名、吸附强度 0~1
 sub:{},
 palEdit:{},                // 色板单色微调 {'#原色':'#新色'}，所有地块生效                    // 每块地从总色板里取的颜色 {forest:['#..',…]}，空 = 用整套
 palMode:'near',palInv:false, // 换色方式：near 就近色 · lum 按明暗映射（不管原色相，按亮度排位换色）；明暗反转
 hemiI:.86,hemiMix:.5,skyWhite:.2, // 天光强度、地光向天光靠拢、天光变白
 shadowTint:'#7a6aa0',shadowK:0,   // 暗部偏色、强度
 sunI:.7,sunC:'#fff4e2',sunK:.6,sunAz:0, // 太阳强度、色温、色温强度、方位（度）
 shadows:true
};
const STYLE=Object.assign({},STYLE_DEFAULT,window.STYLE_PARAMS||{});
const STYLE_PALETTES={
 'EDG16 醇厚':['#e4a672','#b86f50','#743f39','#3f2832','#9e2835','#e53b44','#fb922b','#ffe762','#63c64d','#327345','#193d3f','#4f6781','#afbfd2','#ffffff','#2ce8f4','#0484d1'],
 'Sweetie 16':['#1a1c2c','#5d275d','#b13e53','#ef7d57','#ffcd75','#a7f070','#38b764','#257179','#29366f','#3b5dc9','#41a6f6','#73eff7','#f4f4f4','#94b0c2','#566c86','#333c57'],
 'PICO-8':['#000000','#1d2b53','#7e2553','#008751','#ab5236','#5f574f','#c2c3c7','#fff1e8','#ff004d','#ffa300','#ffec27','#00e436','#29adff','#83769c','#ff77a8','#ffccaa'],
 /* 以下 7 套来自 lospec.com 色板库（按「明快温和、平面简约」挑选） */
 // Lospec · Resurrect 32 by Kerrie Lake
 'Resurrect 32':["#ffffff", "#fb6b1d", "#e83b3b", "#831c5d", "#c32454", "#f04f78", "#f68181", "#fca790", "#e3c896", "#ab947a", "#966c6c", "#625565", "#3e3546", "#0b5e65", "#0b8a8f", "#1ebc73", "#91db69", "#fbff86", "#fbb954", "#cd683d", "#9e4539", "#7a3045", "#6b3e75", "#905ea9", "#a884f3", "#eaaded", "#8fd3ff", "#4d9be6", "#4d65b4", "#484a77", "#30e1b9", "#8ff8e2"],
 // Lospec · ELIA36 by catastrofie
 'ELIA36':["#3d3957", "#242b4a", "#52216e", "#911d55", "#bf2651", "#f54f4f", "#ff8766", "#ffac7f", "#ffd3a3", "#e6a3a3", "#995c95", "#524a63", "#728794", "#a7b8c2", "#c6dbde", "#dfeded", "#99c2db", "#5d8bb3", "#4d6a94", "#405578", "#357985", "#4c8f82", "#78b392", "#b5e0ba", "#f0ece2", "#dfd3c3", "#c7b198", "#997d76", "#57404e", "#372840", "#66333d", "#9c4f41", "#b3785d", "#d6a57a", "#e6cc8a", "#fafac3"],
 // Lospec · Punolite++ by Punoli
 'Punolite++':["#2e2e43", "#4a4b5b", "#707b89", "#a9bcbf", "#e6eeed", "#fcfbf3", "#fceba8", "#f5c47c", "#e39764", "#c06852", "#9d4343", "#813645", "#542240", "#2a152d", "#4f2d4d", "#5b3a56", "#794e6d", "#3e4c7e", "#495f94", "#5a78b2", "#7396d5", "#7fbbdc", "#aaeeea", "#d5f893", "#96dc7f", "#6ec077", "#4e9363", "#3c6c54", "#2c5049", "#34404f", "#405967", "#5c8995"],
 // Lospec · Softmilk 32
 'Softmilk 32':["#23213d", "#d95b9a", "#9e4491", "#633662", "#903d62", "#bd515a", "#d69a4e", "#f3d040", "#ffe88c", "#f2f2f0", "#94e092", "#1f9983", "#22636b", "#57546f", "#c56876", "#76747d", "#5c3841", "#945848", "#d17f6b", "#eb9f7f", "#f1c28f", "#b9b5c3", "#454194", "#425bbd", "#4884d4", "#45a1de", "#7cd8eb", "#e2f266", "#c3d442", "#82aa28", "#597f1e", "#376129"],
 // Lospec · Miyazaki 16 by skeddles
 'Miyazaki 16':["#232228", "#284261", "#5f5854", "#878573", "#b8b095", "#c3d5c7", "#ebecdc", "#2485a6", "#54bad2", "#754d45", "#c65046", "#e6928a", "#1e7453", "#55a058", "#a1bf41", "#e3c054"],
 // Lospec · Nanner Jam by Afterimage
 'Nanner Jam':["#352b40", "#653d48", "#933f45", "#b25e46", "#cc925e", "#dacb80", "#f0e9c9", "#76c379", "#508d76", "#535c89", "#7b99c8", "#99d4e6", "#be7979", "#d8b1a1", "#7d6e6e", "#c2b5a9"],
 // Lospec · CC-29 by Alpha6
 'CC-29':["#f2f0e5", "#b8b5b9", "#868188", "#646365", "#45444f", "#3a3858", "#212123", "#352b42", "#43436a", "#4b80ca", "#68c2d3", "#a2dcc7", "#ede19e", "#d3a068", "#b45252", "#6a536e", "#4b4158", "#80493a", "#a77b5b", "#e5ceb4", "#c2d368", "#8ab060", "#567b79", "#4e584a", "#7b7243", "#b2b47e", "#edc8c4", "#cf8acb", "#5f556a"],
 /* 大胆怪诞组：同样来自 lospec.com，4~16 色强限色，彼此风格拉开 */
 // Lospec · CGA Palette 1 (High)
 'CGA 霓虹':["#000000", "#ff55ff", "#55ffff", "#ffffff"],
 // Lospec · SugarGB by Solitaire
 'SugarGB':["#6feff8", "#f2b5d7", "#ef62d0", "#cd009e"],
 // Lospec · FunkyFuture 8 by Shamaboy
 'FunkyFuture 8':["#2b0f54", "#ab1f65", "#ff4f69", "#fff7f8", "#ff8142", "#ffda45", "#3368dc", "#49e7ec"],
 // Lospec · Oil 6
 'Oil 6':["#fbf5ef", "#f2d3ab", "#c69fa5", "#8b6d9c", "#494d7e", "#272744"],
 // Lospec · kankei4 by un_deady
 'Kankei4':["#ffffff", "#f42e1f", "#2f256b", "#060608"],
 // Lospec · Citrink by Inkpendude
 'Citrink':["#ffffff", "#fcf660", "#b2d942", "#52c33f", "#166e7a", "#254d70", "#252446", "#201533"],
 // Lospec · Ink-Crimson by Inkpendude
 'Ink-Crimson':["#ff0546", "#9c173b", "#660f31", "#450327", "#270022", "#17001d", "#09010d", "#0ce6f2", "#0098db", "#1e579c"],
 // Lospec · Nyx8
 'Nyx8':["#08141e", "#0f2a3f", "#20394f", "#f6d6bd", "#c3a38a", "#997577", "#816271", "#4e495f"],
 // Lospec · Lava-GB by Aero
 'Lava-GB':["#051f39", "#4a2480", "#c53a9d", "#ff8e80"],
 // Lospec · Rust Gold 8 by Trigo Mathmancer
 'Rust Gold 8':["#f6cd26", "#ac6b26", "#563226", "#331c17", "#bb7f57", "#725956", "#393939", "#202020"],
 // Lospec · Wish GB by Kerrie Lake
 'Wish GB':["#622e4c", "#7550e8", "#608fcf", "#8be5ff"],
 // Lospec · Twilight 5 by Star
 'Twilight 5':["#fbbbad", "#ee8695", "#4a7a96", "#333f58", "#292831"],
 // Lospec · halloween candy by Solitaire
 '万圣糖果':["#001122", "#221155", "#771188", "#cc2222", "#cc8811", "#44cc44", "#ddee55", "#eeddff"],
 // Lospec · GB eyesore by swibi
 'GB eyesore':["#dcfc83", "#eb59e6", "#767a01", "#01331f"],
 // Lospec · Bubblegum 16 by PineappleOnPizza
 'Bubblegum 16':["#16171a", "#7f0622", "#d62411", "#ff8426", "#ffd100", "#fafdff", "#ff80a4", "#ff2674", "#94216a", "#430067", "#234975", "#68aed4", "#bfff3c", "#10d275", "#007899", "#002859"],
 '奶油马卡龙':['#fff6e9','#ffe1c6','#ffc4a8','#f79e8f','#e0707a','#b25a6e','#fbe3a0','#f2c46d','#cfe8a9','#9fd18b','#6bb27a','#3f8a6e','#bfe6ee','#8ccde0','#5aa6cf','#4a6fa5','#d8c7ec','#a993cf','#e8dccb','#bba58e','#8a7262','#5a4a52']
};

/* ---------- 颜色调和 ----------
   色板用法（C 方案，向传统游戏靠）：pal = 总色板；sub[地块id] = 这块地从总色板里取的几种颜色。
   某块地没有 sub（或为空）时用整套总色板。建地块前要先 styleBiome(id) 告诉风格层是哪块。 */
let STYLE_BIOME='';
const STYLE_CC=new Map(),STYLE_RAW={};
const _lab=c=>{const f=v=>v>.04045?((v+.055)/1.055)**2.4:v/12.92,r=f(c.r),g=f(c.g),b=f(c.b);
 let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;x=h(x);y=h(y);z=h(z);return[116*y-16,500*(x-y),200*(y-z)]};
const _labCache=new Map();
function _palLabOf(list){const key=list.join();if(!_labCache.has(key))_labCache.set(key,list.map(p=>[p,_lab(new THREE.Color(p))]).sort((a,b)=>a[1][0]-b[1][0]));return _labCache.get(key)}
const _near=(L,PL)=>{let best=null,bd=1e9;for(const [p,pl] of PL){const d=(L[0]-pl[0])**2+(L[1]-pl[1])**2+(L[2]-pl[2])**2;if(d<bd){bd=d;best=p}}return best};
/* 当前地块实际用的色板：取色 sub，或整套总色板 */
function stylePal(id=STYLE_BIOME){const P=STYLE_PALETTES[STYLE.pal];if(!P)return null;const sb=STYLE.sub&&STYLE.sub[id];return sb&&sb.length?sb:P}
/* 第一步：调和（饱和/明度/冷暖/台阶），返回 THREE.Color */
function styleHarmonize(c){
 const S=STYLE,k=new THREE.Color(c),o={};k.getHSL(o);let{h,s,l}=o;
 s=Math.min(s*S.sat,S.satMax);l=Math.min(1,l*S.bright);l=S.lift+l*(1-S.lift);
 const q=(v,st)=>st>0?Math.round(v/st)*st:v;
 h=((q(h*360,S.stepH)%360)+360)%360/360;s=Math.min(1,q(s,S.stepS));l=Math.min(.97,q(l,S.stepL));
 k.setHSL(h,s,l);
 if(S.warm){k.r=Math.min(1,k.r*(1+S.warm*.07));k.g=Math.min(1,k.g*(1+S.warm*.02));k.b=Math.min(1,k.b*(1-S.warm*.09))}
 return k}
/* 第二步：换成色板里的颜色 */
function styleColor(c){
 if(!STYLE_ON||typeof c!=='string'||!c)return c;
 {const m=STYLE_RAW[STYLE_BIOME]||(STYLE_RAW[STYLE_BIOME]=new Map());m.set(c,(m.get(c)||0)+1)} // 记次数：地面每格都会调一次，所以近似按面积
 const ck=STYLE_BIOME+'|'+c;if(STYLE_CC.has(ck))return STYLE_CC.get(ck);
 const S=STYLE,k=styleHarmonize(c),P=stylePal();
 if(P&&S.palK>0){const PL=_palLabOf(P),L=_lab(k);let best;
  if(S.palMode==='lum'){let t=Math.min(1,Math.max(0,(L[0]-25)/(95-25)));if(S.palInv)t=1-t;best=PL[Math.round(t*(PL.length-1))][0]}
  else best=_near(L,PL);
  best=(S.palEdit&&S.palEdit[best])||best; // 微调过的颜色
  S.palK>=1?k.set(best):k.lerp(new THREE.Color(best),S.palK)}
 const out='#'+k.getHexString();STYLE_CC.set(ck,out);return out}
/* 建地块前调用：之后的取色都按这块地的取色来 */
function styleBiome(id){STYLE_BIOME=id||'';if(id==='town'&&typeof WIN!=='undefined')WIN.color.set(styleColor('#a6daf2'))}
/* 自动建议：这块地原来的颜色（按出现次数≈面积）各自归到总色板最近的颜色，
   打分 = 本块占比 − 0.7 × 其他地块平均占比（五块都常见的通用色降权，突出本块特色）；总带上总色板最暗色当共同底色 */
function _shares(id,PL){const raw=STYLE_RAW[id];if(!raw)return null;const sh=new Map();let tot=0;
 raw.forEach((n,c)=>{const b=_near(_lab(styleHarmonize(c)),PL);sh.set(b,(sh.get(b)||0)+n);tot+=n});sh.forEach((v,k)=>sh.set(k,v/tot));return sh}
function styleSuggest(id,K=6){
 const P=STYLE_PALETTES[STYLE.pal];if(!P||!STYLE_RAW[id])return null;
 const PL=_palLabOf(P),me=_shares(id,PL),others=Object.keys(STYLE_RAW).filter(k=>k&&k!==id).map(k=>_shares(k,PL)),dark=PL[0][0];
 const score=c=>(me.get(c)||0)-.7*(others.length?others.reduce((a,o)=>a+(o.get(c)||0),0)/others.length:0);
 const pick=[...me.keys()].filter(c=>c!==dark).sort((a,b)=>score(b)-score(a)).slice(0,Math.max(1,K-1));pick.push(dark);
 return P.filter(c=>pick.includes(c))}

/* 改了配色参数后：清缓存，下次建场景重新取色；给了 id 就只清这块地 */
function styleReset(id){
 if(id!=null){for(const k of [...STYLE_CC.keys()])if(k.startsWith(id+'|'))STYLE_CC.delete(k);return}
 STYLE_CC.clear();cache.forEach(m=>{if(typeof WIN==='undefined'||m!==WIN)m.dispose()});cache.clear()}
function styleGlobals(){
 const g=STYLE_ON?STYLE.grad:[95,175,255];GRAD.image={data:new Uint8Array(g),width:g.length,height:1};GRAD.needsUpdate=true;
 OUT.uniforms.t.value=STYLE_ON?STYLE.olT:.042;OUT.uniforms.c.value.set(STYLE_ON?STYLE.olC:'#2a1b33')}
styleGlobals();
{const tm0=window.tm;window.tm=(color,emi,ei)=>tm0(styleColor(color),emi,ei)}
window.paint=function(g,col,dark,base){const c=new THREE.Color(styleColor(col)),d=c.clone().multiplyScalar(STYLE_ON?STYLE.dirtShade:.55),p=g.attributes.position,a=new Float32Array(p.count*3);
 for(let k=0;k<p.count;k++){const cc=(dark&&p.getY(k)<base+.01)?d:c;a[k*3]=cc.r;a[k*3+1]=cc.g;a[k*3+2]=cc.b}g.setAttribute('color',new THREE.BufferAttribute(a,3))};

/* 场景建好后调用（可反复调用：光照每次从原始值重新算） */
function styleScene(S){
 const P=STYLE,W=new THREE.Color('#ffffff');
 S.traverse(o=>{
  const u=o.userData;
  if(o.isHemisphereLight){if(!u.b)u.b={c:o.color.clone(),g:o.groundColor.clone(),i:o.intensity};
   o.color.copy(u.b.c);o.groundColor.copy(u.b.g);o.intensity=u.b.i;
   if(STYLE_ON){o.groundColor.lerp(o.color,P.hemiMix).lerp(new THREE.Color(P.shadowTint),P.shadowK);o.color.lerp(W,P.skyWhite);o.intensity=P.hemiI}}
  else if(o.isDirectionalLight){if(!u.b)u.b={c:o.color.clone(),i:o.intensity,p:o.position.clone()};
   o.color.copy(u.b.c);o.intensity=u.b.i;o.position.copy(u.b.p);o.castShadow=true;
   if(STYLE_ON){o.intensity=P.sunI;o.color.lerp(new THREE.Color(P.sunC),P.sunK);o.position.applyAxisAngle(new THREE.Vector3(0,1,0),P.sunAz*Math.PI/180);o.castShadow=P.shadows!==false}}
  else if(o.isLineSegments&&o.material.isLineBasicMaterial){o.material.opacity=STYLE_ON?P.gridLine:.3}
  else if(STYLE_ON&&(o.isPoints||(o.isMesh&&o.material&&o.material.isMeshToonMaterial&&o.material.transparent&&!o.material.vertexColors))){const m=o.material;if(m.color&&!m.userData.styled){m.color.set(styleColor('#'+m.color.getHexString()));m.userData.styled=true}}
 })}
