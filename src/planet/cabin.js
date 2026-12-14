/* 飞船驾驶舱：每次进星球页都先坐在这里——捏完脑花第一次上船（first）、继续探索、从地块回来（from）。
   窗户是镂空的（透过去看到星球，还能拖着转）；控制台上一排小道具，点了在中间屏幕上出字。
   主按钮「登陆暂停星球」→ 船舱散开，回到选地块。
   道具会读探索记录（PROFILE.explore()，自由行走页写的）：去过哪、找没找到冯老师、骑没骑过羊……
   每次按「登陆」记一张这一趟的起点快照（sessionStorage 'floatlands-trip'），回来时航行日志算这一趟的小结。
   这个文件要在 app.js 之前加载；app.js 调 openCabin(回调,{first|from})。 */
(()=>{
let XS,seen,score,visited,trip;
const has=re=>Object.keys(seen).some(k=>re.test(k));
const ZH={forest:'情绪森林',desert:'发展峡谷',plains:'番茄平原',town:'生活锚点城',island:'正念海岛'};
const TK='floatlands-trip';
function readXS(){XS=PROFILE.explore();seen=XS.seen;score=XS.score;visited=Object.keys(ZH).filter(id=>has(new RegExp('^'+id+':')));
 try{trip=JSON.parse(sessionStorage.getItem(TK))}catch(e){trip=null}}
const NAME=()=>(PROFILE.get()||{}).name||'驾驶员';
// 这一趟（上次按「登陆」到现在）：新发现几处、加了几分、在星球上待了多久
function tripSum(){if(!trip)return null;const n=Object.keys(seen).length-trip.n,s=score-trip.score,m=Math.max(1,Math.round((Date.now()-trip.t)/60000));return{n,s,m}}

const SVG=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
const INK='#2b2140';
// 道具：id · 名字（读屏用）· 画 · 点了做什么（返回要在屏幕上打的字，可以是数组＝一行行出）
const PROPS=[
 {id:'radio',name:'对讲机',art:SVG(60,60,`<rect x="10" y="14" width="40" height="38" rx="8" fill="#5b93f0" stroke="${INK}" stroke-width="3"/><path d="M40 14V4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="4" r="3" fill="#ff6b8b"/><rect x="16" y="20" width="28" height="12" rx="3" fill="#d6f6ff" stroke="${INK}" stroke-width="2"/><g fill="${INK}"><circle cx="20" cy="42" r="2.5"/><circle cx="28" cy="42" r="2.5"/><circle cx="36" cy="42" r="2.5"/></g>`),
  act(){const L=['【番茄平原】报告：又有一只羊被骑走了，请驾驶员注意交通安全。','【生活锚点城】冯老师在健身房门口等你，说要一起建立锚点。','【正念海岛】帆船留言：想冲的时候，先别急着划，看着浪过去。','【发展峡谷】峰顶的小旗被风吹歪了，谁能爬上去扶一下？','【情绪森林】蘑菇丛里好像有什么在动……毛茸茸的，黄白色。','【暂停星球塔台】今日天气适合发呆，降落许可已批准。','【番茄平原】隧道管理员：1000 个番茄，一个都不能少。'];
   this.k=((this.k??Math.random()*L.length|0)+1)%L.length;return['滋……滋……',L[this.k]]}},
 {id:'log',name:'航行日志',art:SVG(60,60,`<rect x="12" y="8" width="36" height="46" rx="4" fill="#fff3e0" stroke="${INK}" stroke-width="3"/><rect x="12" y="8" width="8" height="46" fill="#e8392c" stroke="${INK}" stroke-width="3"/><g stroke="${INK}" stroke-width="2.4" stroke-linecap="round"><path d="M26 20h16M26 28h16M26 36h10"/></g>`),
  act(){if(!visited.length)return[`${NAME()}的航行日志：还是空白的一页。`,'去哪块地都行，日志会自己记下来。'];
   const T=tripSum(),emo=Object.keys(seen).filter(k=>/^forest:情绪树/.test(k)).length,L=[`${NAME()}的航行日志`];
   if(T)L.push(`这一趟：在星球上停了 ${T.m} 分钟，新发现 ${T.n} 处，+${T.s} 分`);
   L.push(`去过 ${visited.length} / 5：${visited.map(v=>ZH[v]).join('、')}`,`一共发现 ${Object.keys(seen).length} 处 · 探索分 ${score}${emo?` · 情绪卡 ${emo} / 6`:''}`);
   if(visited.length<5)L.push(`还没去：${Object.keys(ZH).filter(id=>!visited.includes(id)).map(v=>ZH[v]).join('、')}`);return L}},
 {id:'mood',name:'情绪天气仪',art:SVG(60,60,`<circle cx="30" cy="32" r="22" fill="#fffaf2" stroke="${INK}" stroke-width="3"/><path d="M14 36a16 16 0 0 1 32 0" fill="none" stroke="#7fb2e5" stroke-width="5"/><path d="M14 36a16 16 0 0 1 9-14" fill="none" stroke="#ffc94a" stroke-width="5"/><line class="needle" x1="30" y1="36" x2="30" y2="18" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="36" r="3.5" fill="${INK}"/>`),
  act(el){const W=[['晴','今天心里是晴天，适合出门晒晒。',-60],['多云','有点多云，也挺好，云会自己飘走。',-20],['小雨','舱内小雨。没关系，雨也是天气的一种。',20],['彩虹','雨停了，出彩虹了！记得在篝火边记一笔。',60]];
   this.k=((this.k??-1)+1)%W.length;const w=W[this.k];el.querySelector('.needle').style.transform=`rotate(${w[2]}deg)`;return[`情绪天气：${w[0]}`,w[1]]}},
 {id:'tomato',name:'番茄能源槽',art:SVG(60,60,`<rect x="6" y="18" width="48" height="26" rx="6" fill="#fffaf2" stroke="${INK}" stroke-width="3"/>${[0,1,2,3].map(i=>`<circle class="t t${i}" cx="${15+i*10}" cy="31" r="4.5" fill="#eadfcf" stroke="${INK}" stroke-width="1.6"/>`).join('')}<rect x="54" y="26" width="4" height="10" rx="1" fill="${INK}"/>`),
  act(el){this.n=((this.n||0)+1);const n=Math.min(4,this.n);el.querySelectorAll('.t').forEach((c,i)=>c.setAttribute('fill',i<n?'#e8392c':'#eadfcf'));
   if(this.n>=4){setTimeout(()=>{this.n=0;el.querySelectorAll('.t').forEach(c=>c.setAttribute('fill','#eadfcf'))},2600);return['番茄能源：▮▮▮▮ 充满！','够专心飞 25 分钟了。']}
   return[`番茄能源：${'▮'.repeat(n)}${'▯'.repeat(4-n)}`,'再塞一颗番茄进去。']}},
 {id:'jar',name:'暂停豆罐子',art:()=>SVG(60,60,`<rect x="16" y="12" width="28" height="8" rx="2" fill="#a8743f" stroke="${INK}" stroke-width="3"/><rect x="13" y="20" width="34" height="34" rx="8" fill="#d6f6ff" stroke="${INK}" stroke-width="3"/>${has(/island:chest/)?[[22,44],[30,46],[38,43],[26,37],[34,38],[30,30]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="3" fill="#a8743f" stroke="${INK}" stroke-width="1.2"/>`).join(''):''}`),
  act(){return has(/island:chest/)?['暂停豆罐子：100 颗。','是正念海岛宝箱里拿的，摇一摇，沙沙响。']:['暂停豆罐子：空的。','听说正念海岛的宝箱里有一大把。']}},

];
const CAT_LINES=()=>has(/forest:冯老师/)?['冯老师翻了个身：喵嗷，又要出发了吗？','冯老师伸了个懒腰，把尾巴搭在登陆按钮上。','呼噜……呼噜……（冯老师睡得很香）']:['一只黄白小猫蜷在控制台上睡觉……','它是怎么上船的？','（它好像在梦里抓蘑菇）'];

// 窗户玻璃上的全息数据：四角框 + 锁定星球的准星圈 + 两侧读数（数字会跳）+ 底部波形 + 扫描线。全部不挡手，星球照样能拖
const ORB=['近地轨道','绕行中','同步'];
function holo(m,top,w,h,r){const H=el.querySelector('.holo');H.style.cssText=`left:${m}px;top:${top}px;width:${w}px;height:${h}px;border-radius:${r}px`;
 const pr=typeof pcam!=='undefined'&&typeof PL!=='undefined'?innerHeight/2*Math.tan(Math.asin(Math.min(.99,PL.R/pcam.position.length())))/Math.tan(pcam.fov*Math.PI/360):0; // 星球在屏幕上的半径
 const sv=H.querySelector('.hg'),cx=w/2,cy=h/2,R=Math.min(Math.min(w,h)*.47,pr?pr*1.1:Math.min(w,h)*.42),c=Math.min(26,w*.05),k=14;sv.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const ticks=[...Array(36)].map((_,i)=>{const a=i*10*Math.PI/180,l=i%9?5:11;return`<line x1="${cx+Math.cos(a)*R}" y1="${cy+Math.sin(a)*R}" x2="${cx+Math.cos(a)*(R-l)}" y2="${cy+Math.sin(a)*(R-l)}"/>`}).join('');
 sv.innerHTML=`<g class="br">${[[k,k,1,1],[w-k,k,-1,1],[k,h-k,1,-1],[w-k,h-k,-1,-1]].map(([x,y,sx,sy])=>`<path d="M${x} ${y+sy*c}V${y}H${x+sx*c}"/>`).join('')}</g>
  <g class="ret"><circle cx="${cx}" cy="${cy}" r="${R}"/>${ticks}<circle class="spin" cx="${cx}" cy="${cy}" r="${R+9}" stroke-dasharray="4 10 40 10" style="transform-origin:${cx}px ${cy}px"/>
  <path d="M${cx-R-22} ${cy}h12M${cx+R+10} ${cy}h12M${cx} ${cy-R-22}v12M${cx} ${cy+R+10}v12"/>
  <path class="lock" d="M${cx+R*.72} ${cy-R*.72}l18 -18h${Math.min(110,w*.2)}"/></g>`;
 const lx=cx+R*.72+18+4,ly=cy-R*.72-22;const L=H.querySelector('.hb');L.style.cssText='';
 H.querySelector('.hr').style.cssText=`left:${Math.min(lx,w-130)}px;top:${Math.max(8,ly-26)}px`}
let holoT=0;function holoTick(){if(!el)return;const t=performance.now()/1000,H=el.querySelector('.holo');if(!H)return;
 const d=(1204+Math.sin(t*.7)*3).toFixed(1),v=(7.62+Math.sin(t*1.3)*.03).toFixed(2);
 H.querySelector('.hl').innerHTML=`<b>NAV</b><p>距离 <em>${d}</em> km</p><p>速度 <em>${v}</em> km/s</p><p>航向 <em>${(((t*3)%360)|0).toString().padStart(3,'0')}°</em></p><p>${ORB[(t/4|0)%3]}</p>`;
 H.querySelector('.hr').innerHTML=`<b>◎ 暂停星球</b><p>已锁定 · 适宜降落</p>`;
 H.querySelector('.hb').innerHTML=[...Array(24)].map((_,i)=>`<i style="height:${(4+Math.abs(Math.sin(t*2.2+i*.6)*Math.cos(t*.9+i*.27))*18)|0}px"></i>`).join('');
 holoT=setTimeout(holoTick,120)}

let el,scr,txtT=0,queue=[],done=null;
function type(lines){clearTimeout(txtT);scr.replaceChildren();queue=lines.slice();const next=()=>{if(!queue.length)return;const p=document.createElement('p'),s=queue.shift();scr.append(p);let i=0;
 const step=()=>{p.textContent=s.slice(0,++i);scr.scrollTop=scr.scrollHeight;if(i<s.length)txtT=setTimeout(step,28);else txtT=setTimeout(next,260)};step()};next()}

function build(){el=document.createElement('div');el.id='cabin';el.innerHTML=`
 <svg class="hull" aria-hidden="true"><path class="wall" fill-rule="evenodd"/><path class="frame"/><g class="rivets"></g></svg>
 <div class="pilot"><i style="--c:${PROFILE.cloth()}"></i>驾驶员 <b></b></div>
 <div class="holo" aria-hidden="true"><svg class="hg"></svg><div class="hl"></div><div class="hr"></div><div class="hb"></div><i class="scan"></i></div>
 <div class="console">
  <div class="screen" aria-live="polite"></div>
  <div class="props"></div>
  <button class="land" aria-label="登陆暂停星球"><span>登陆<br>暂停星球</span></button>
 </div>
 <button class="cat" aria-label="冯老师">${SVG(120,60,`<ellipse cx="62" cy="40" rx="40" ry="18" fill="#f7f1ea" stroke="${INK}" stroke-width="3"/><path d="M34 30c10-14 40-16 58-4" fill="#f5c440"/><path d="M96 46c14 4 18-10 6-14" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M96 46c14 4 18-10 6-14" fill="none" stroke="#f5c440" stroke-width="3.5" stroke-linecap="round"/><circle cx="30" cy="40" r="17" fill="#f7f1ea" stroke="${INK}" stroke-width="3"/><path d="M15 34c4-10 18-12 26-6" fill="#f5c440"/><path d="M18 28l-2-12 10 7zM36 25l6-10 2 12z" fill="#f7f1ea" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 42q3 3 6 0M33 42q3 3 6 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><text class="zz" x="46" y="12" font-size="13" font-weight="800" fill="#fffaf2">z z</text>`)}</button>`;
 document.body.append(el);scr=el.querySelector('.screen');el.querySelector('.pilot b').textContent=NAME();
 const box=el.querySelector('.props');
 PROPS.forEach(P=>{const b=document.createElement('button');b.className='prop p-'+P.id;b.setAttribute('aria-label',P.name);b.innerHTML=(typeof P.art==='function'?P.art():P.art)+`<i>${P.name}</i>`;b.onclick=()=>type(P.act.call(P,b));box.append(b)});
 let ci=0;el.querySelector('.cat').onclick=e=>{const L=CAT_LINES();type([L[ci++%L.length]]);e.currentTarget.classList.remove('wob');void e.currentTarget.offsetWidth;e.currentTarget.classList.add('wob')};
 el.querySelector('.land').onclick=land;holoTick();
 addEventListener('resize',hull);if(window.ResizeObserver)new ResizeObserver(()=>hull()).observe(el.querySelector('.console'));hull()} // 控制台高度一变（字号、转屏）窗户和小猫跟着重算

// 船舱壁：整屏一块，挖掉一个圆角大窗户（窗户里透出星球，鼠标 / 手指能穿过去拖星球）
function hull(){if(!el)return;const W=innerWidth,H=innerHeight,con=el.querySelector('.console').getBoundingClientRect();
 const m=Math.max(14,W*.04),top=Math.max(64,H*.08),bot=con.top-18,w=W-m*2,h=Math.max(120,bot-top),r=Math.min(48,w*.12);
 const win=`M${m+r} ${top}H${m+w-r}Q${m+w} ${top} ${m+w} ${top+r}V${top+h-r}Q${m+w} ${top+h} ${m+w-r} ${top+h}H${m+r}Q${m} ${top+h} ${m} ${top+h-r}V${top+r}Q${m} ${top} ${m+r} ${top}Z`;
 el.style.setProperty('--conH',(H-con.top)+'px');const sv=el.querySelector('.hull');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
 sv.querySelector('.wall').setAttribute('d',`M0 0H${W}V${H}H0Z`+win);sv.querySelector('.frame').setAttribute('d',win);
 const g=sv.querySelector('.rivets');g.innerHTML='';const n=Math.max(4,Math.round(w/70));
 for(let i=0;i<=n;i++){const x=m+w*i/n;g.innerHTML+=`<circle cx="${x}" cy="${top-9}" r="3"/><circle cx="${x}" cy="${top+h+9}" r="3"/>`}
 // 星球挪到窗户正中间
 if(typeof pcam!=='undefined'){pc.maxDistance=DIST*2.2;const cy=top+h/2;pcam.setViewOffset(W,H,0,H/2-cy,W,H);pcam.updateProjectionMatrix()}
 holo(m,top,w,h,r)}

function land(){const b=el.querySelector('.land');if(b.disabled)return;b.disabled=true;type(['登陆暂停星球——','系好安全带，冯老师已就位。']);
 try{sessionStorage.setItem(TK,JSON.stringify({t:Date.now(),n:Object.keys(seen).length,score}))}catch(e){}
 const P=PROFILE.get();if(P)PROFILE.save({trips:(P.trips||0)+1});
 setTimeout(()=>{el.classList.add('out');document.body.classList.remove('cabin');setTimeout(()=>{el.remove();el=null;removeEventListener('resize',hull);clearTimeout(holoT);if(typeof applyOffset==='function')applyOffset();if(typeof pc!=='undefined'){pc.maxDistance=DIST*1.25}done&&done()},900)},1700)}

window.openCabin=function(after,o={}){done=after;readXS();document.body.classList.add('cabin');
 if(typeof pcam!=='undefined'){pc.maxDistance=DIST*2.2;pcam.position.setLength(DIST*1.9);pc.update()} // 拉远一点：窗户里看到整颗星球
 build();
 const N=NAME(),T=o.from?tripSum():null;
 type(o.first?[`你好，${N}！我是暂停星球塔台。`,'这是你的飞船，窗外那颗就是暂停星球——一颗专门让人停下来歇一歇的星球。','上面五块小岛，每块都藏着一种「停一停」的办法。','控制台上的东西都可以点点看。准备好了，就按「登陆暂停星球」。']
  :o.from?[`欢迎回到飞船，${N}。`,ZH[o.from]?`刚刚在${ZH[o.from]}玩得开心吗？`:'这一趟玩得开心吗？',T&&T.n>0?`这一趟新发现了 ${T.n} 处，航行日志都记下了。`:'航行日志里记着你去过的地方。','歇够了就按「登陆暂停星球」，再挑一块地。']
  :[`欢迎回来，${N}。`,visited.length?`你已经去过 ${visited.length} 块地了，还剩 ${5-visited.length} 块等你。`:'窗外就是暂停星球，还没有降落过呢。','准备好了就按「登陆暂停星球」。'])};
})();
