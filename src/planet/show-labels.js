/* 展示页的地块名字和信息（show.js 用）。都是普通网页文字，不进 3D，不增加绘制次数
   名字牌挂在地标上方、跟着星球转，转到背面淡出；信息卡写正对镜头那块地的主题和分区，配一张图，点图放大。点名字牌会把那块地转到正面（牌子本身不挡拖动）
   分区名字和竖版总地图一致，改字只动 PLACES */
const PLACES={
 forest:{name:'情绪森林',theme:'认识情绪',color:'#23803f',camps:['情绪EBP','CBT综合','焦虑应对','自我关怀','人际沟通']},
 desert:{name:'发展峡谷',theme:'朝目标爬一爬',color:'#b0521f',camps:['有效努力','优势探索']},
 plains:{name:'番茄平原',theme:'专注一会儿',color:'#cf3a2b',camps:['拖延改善·基础','拖延改善·进阶','番茄列车']},
 town:{name:'好生活之城',theme:'找回生活节奏',color:'#a8417a',camps:['健康生活','睡眠EBP','饮食EBP','生活锚点Live']},
 island:{name:'正念海洋',theme:'练习正念',color:'#1a6fa8',camps:['正念专项·上','经典正念Live','正念专项·下']}
};
/* 左右切换的顺序：按星球上谁挨着谁排成一圈（星球重排了要跟着改） */
const RING=['forest','desert','town','plains','island'];
/* 每块地：-map 平面地图（tools/make_card_maps.py 出）、-shot 3D 全景、-walk 从全景推进到地块里的 7 秒镜头（第一帧就是 -shot，接得上），两样都由 tools/tile_film/ 拍。看到哪块地才加载哪张，镜头点开实景才加载 */
const FILM=id=>`assets/planet/tiles/${id}-walk.mp4?v=1`;
const PIC={map:['地图',id=>`assets/planet/tiles/${id}-map.webp?v=2`],shot:['实景',id=>`assets/planet/tiles/${id}-shot.webp?v=2`]};
/* tags：放名字牌的层；card：信息卡；big：放大看的 <dialog>；look(方向)：让镜头转过去；onBig(开没开)：放大时可以把星球停下来省电 */
function PlanetLabels({canvas,tags,card,big,planet,look,onBig=()=>{}}){
 const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
 let mode='map',on=true,cur=-1,hold=-1,opened=false;const pics=[],segs=[],gos=[];let films=[],live=''; // live：小卡片上正在放哪块地的镜头
 // 一张图：先空着底色，加载好再淡入
 const pic=()=>{const im=el('img','');im.decoding='async';im.onload=()=>im.classList.add('ok');pics.push(im);return im};
 const seg=()=>{const s=el('div','seg'),bar=el('div','bar'),go=d=>{const b=el('button','go');b.type='button';b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;b.onclick=()=>step(d);gos.push([b,d]);return b};s.setAttribute('role','group');s.setAttribute('aria-label','看地图还是实景');for(const k in PIC){const b=el('button','',PIC[k][0]);b.type='button';b.dataset.k=k;b.onclick=()=>{mode=k;if(opened)paintPics();else{live='';paintPics();if(k==='shot')choose(cur)}};s.append(b)}segs.push(s);bar.append(go(-1),s,go(1));return bar};
 const paintPics=()=>{if(cur<0)return;const r=planet.REG[cur].id,src=PIC[mode][1](r);pics.forEach(im=>{im.parentElement.dataset.mode=mode;im.alt=PLACES[r].name+PIC[mode][0];if(im.getAttribute('src')!==src){im.classList.remove('ok');im.src=src}});
  segs.forEach(s=>{for(const b of s.children)b.setAttribute('aria-pressed',b.dataset.k===mode)});const f=mode==='shot'?r:'';if(films[0])films[0](!opened&&live===r?f:'');if(films[1])films[1](opened?f:'')};
 // 实景镜头：选了实景就从头放，放完停在最后一格；换地块、切回地图、关掉都立刻停。放不了的设备就把全景图慢慢放大
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const player=(f,again)=>{const vd=el('video','');vd.muted=vd.playsInline=true;vd.preload='none';for(const [k,q] of [['muted',''],['playsinline',''],['webkit-playsinline',''],['x5-video-player-type','h5-page']])vd.setAttribute(k,q);
  let now='';const tip=k=>{if(again)again.hidden=!k};f.querySelector('img').after(vd);
  const play=()=>{tip(false);f.classList.remove('slow');vd.currentTime=0;const q=vd.play();if(q)q.catch(e=>{if(now&&e.name!=='AbortError')f.classList.add('slow')})};
  vd.onplaying=()=>vd.classList.add('ok');vd.onended=()=>tip(true);if(again)again.onclick=play;
  return id=>{if(id===now)return;now=id;vd.pause();vd.classList.remove('ok');f.classList.remove('slow');tip(false);if(id){vd.src=FILM(id);if(calm)tip(true);else play()}else{vd.removeAttribute('src');vd.load()}}};
 const words=()=>{const t=el('div','txt'),n=el('strong',''),h=el('span',''),u=el('ul','');t.append(n,h,u);return{t,set(p){n.textContent=p.name;h.textContent=p.theme;u.replaceChildren(...p.camps.map(c=>el('li','',c)))}}};
 const w1=words(),w2=words();
 const open=el('button','pic');open.type='button';open.append(pic());open.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="i-map" d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/><path class="i-shot" fill="currentColor" d="M8 5l11 7-11 7z"/></svg>');
 const side=el('div','view');side.append(open,seg());films[0]=player(open);card.append(side,w1.t);
 if(big){const f=el('div','pic'),again=el('button','again'),x=el('button','x');x.type='button';x.setAttribute('aria-label','关闭');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';again.type='button';again.hidden=true;again.setAttribute('aria-label','再看一遍');again.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/></svg>';
  f.append(pic(),again);films[1]=player(f,again);big.tabIndex=-1;big.append(f,seg(),w2.t,x);
  open.onclick=()=>{hold=cur;opened=true;live='';big.showModal?big.showModal():big.setAttribute('open','');big.focus();onBig(true);paintPics()};
  const closed=()=>{if(!opened)return;opened=false;paintPics();hold=cur;look(list[cur].from);onBig(false)}; // 退出时星球转到正在看的那块地
  const shut=()=>{big.close?big.close():(big.removeAttribute('open'),closed())};x.onclick=shut;big.onclick=e=>{if(e.target===big)shut()};big.addEventListener('close',closed);big.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();step(d)}}}
 for(const e of [card,big])if(e)swipe(e);
 // 换到左边 / 右边挨着的地块。小卡片上换，星球马上跟着转；放大看的时候星球停着，关掉时再转
 const beside=d=>{const n=RING.length,id=RING[(RING.indexOf(planet.REG[cur].id)+d+n)%n];return planet.REG.findIndex(r=>r.id===id)};
 function step(d){if(cur<0)return;const i=beside(d);if(opened){hold=i;fill(i)}else choose(i);
  const e=opened?big:card;if(e.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const q of e.querySelectorAll('.pic,.txt'))q.animate([{transform:`translateX(${d*28}px)`,opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'})}
 function swipe(e){let s=null,moved=false;e.addEventListener('pointerdown',v=>{s=v.isPrimary?{x:v.clientX,y:v.clientY}:null;moved=false});
  e.addEventListener('pointerup',v=>{if(!s||!v.isPrimary)return;const x=v.clientX-s.x,y=v.clientY-s.y;s=null;if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.4){moved=true;step(x<0?1:-1);setTimeout(()=>moved=false,60)}});
  e.addEventListener('pointercancel',()=>s=null);e.addEventListener('dragstart',v=>v.preventDefault());e.addEventListener('click',v=>{if(moved){moved=false;v.stopPropagation();v.preventDefault()}},true)}
 const list=planet.REG.map((r,i)=>{const p=PLACES[r.id],b=el('button','tag',p.name);b.type='button';b.style.setProperty('--c',p.color);b.onclick=()=>choose(i);tags.append(b);
  const at=planet.anchors[i].getWorldPosition(new THREE.Vector3());return{p,b,at,dir:r.v,from:planet.views[r.id]||r.v,dot:0,x:0,y:0,w:0,h:0,seen:null}});
 const v=new THREE.Vector3(),c=new THREE.Vector3();
 function fill(i){if(i===cur)return;cur=i;const {p}=list[i];list.forEach((o,k)=>o.b.setAttribute('aria-current',k===i));
  for(const [e,w] of [[card,w1],[big,w2]])if(e){e.style.setProperty('--c',p.color);w.set(p)}
  gos.forEach(([b,d])=>b.setAttribute('aria-label','看'+PLACES[planet.REG[beside(d)].id].name));paintPics();under()}
 // 大屏的小卡片上看得到「实景」按钮，主动点实景、换地块就直接放镜头；星球自己转到别的地块时只换图，不下载视频
 function choose(i){hold=i;if(mode==='shot'&&!calm&&segs[0].offsetParent){live=planet.REG[i].id;if(i===cur)paintPics()}fill(i);look(list[i].from)}
 let floor=1e4;const under=()=>{const r=card.getBoundingClientRect();floor=r.width>innerWidth*.6?r.top:1e4}; // 竖屏卡片在下面：名字牌碰到卡片就藏起来，不露半截
 const measure=()=>{list.forEach(o=>{o.w=o.b.offsetWidth;o.h=o.b.offsetHeight});under()};
 function tick(cam,W,H,top=0){if(!on||!W)return;cam.updateMatrixWorld();c.copy(cam.position).normalize();if(!list[0].w)measure();
  let best=0;list.forEach((o,i)=>{o.dot=o.dir.dot(c);if(o.dot>list[best].dot)best=i;
   v.copy(o.at).project(cam);o.x=Math.max(o.w/2+6,Math.min(W-o.w/2-6,(v.x+1)*W/2));o.y=Math.max(top+o.h,(1-v.y)*H/2); // 不顶到标题
   
   const a=o.y>floor-2?0:Math.max(0,Math.min(1,(o.dot-.16)/.16));o.off=!a;const seen=a>.02;if(seen!==o.seen){o.seen=seen;o.b.style.visibility=seen?'':'hidden'}
   if(seen){o.b.style.opacity=a.toFixed(2);o.b.style.transform=`translate(${(o.x-o.w/2).toFixed(1)}px,${(o.y-o.h).toFixed(1)}px)`}});
  if(hold>=0&&list[hold].dot<.45&&!look.busy())hold=-1;
  if(hold<0&&(cur<0||list[best].dot>list[cur].dot+.06))fill(best)}
 // 牌子不接触摸，拖动照样转星球；在画布上轻点时再看点中了哪块牌子
 const hit=e=>{if(!on)return-1;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return list.findIndex(o=>o.dot>.25&&!o.off&&Math.abs(x-o.x)<o.w/2+6&&y>o.y-o.h-8&&y<o.y+8)};
 let from=null;
 const down=e=>{hold=-1;from=e.isPrimary?{x:e.clientX,y:e.clientY}:null},
  up=e=>{if(from&&e.isPrimary&&Math.hypot(e.clientX-from.x,e.clientY-from.y)<8){const i=hit(e);if(i>=0)choose(i)}from=null},
  move=e=>{if(e.pointerType==='mouse'&&!e.buttons)canvas.style.cursor=hit(e)>=0?'pointer':''};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointermove',move);
 return{tick,measure,show(k){on=k;tags.hidden=card.hidden=!k;if(!k){live='';paintPics()}canvas.style.cursor='';if(k)measure()},
  destroy(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointermove',move);tags.replaceChildren();card.replaceChildren();if(big)big.replaceChildren()}}}
