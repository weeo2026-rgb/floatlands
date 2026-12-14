/* 开场 + 捏脑花（星球页，直接打开 planet.html 时出现；从地块回来 ?from= 不出现）
   开场：讲一句世界观 →「开始探索」（第一次）/「继续探索，名字」（有存档）
   捏脑花：转盘预览、选衣服颜色、取名字 → 存进 PROFILE（src/profile.js）→ 进驾驶舱
   星球在后面照常慢慢转，当背景。app.js 调 openIntro(回调)，回调参数 {first:true|false}。 */
(()=>{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let root,done,pv=null;

function title(){const P=PROFILE.get();
 root.className='intro on t';
 root.innerHTML=`<div class="ib">
  <b class="ik">FLOATLANDS</b>
  <h1>暂停星球</h1>
  <p class="story">宇宙里有一颗转得特别慢的小星球。<br>听说在上面待一会儿，人也会跟着慢下来——<br>认出情绪，找回节奏，学会停一停。</p>
  ${P?`<button class="ig" data-a="go"><i style="--c:${PROFILE.cloth()}"></i>继续探索，${esc(P.name)}</button>
  <div class="isub"><button data-a="edit">换衣服 / 改名</button><span>·</span><button data-a="reset">重新开始</button></div>`
  :`<button class="ig" data-a="new">开始探索</button>`}
 </div>`;
 root.onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;
  if(a==='go')finish(false);
  else if(a==='new')creator(false);
  else if(a==='edit')creator(true);
  else if(a==='reset'&&confirm('重新开始？你的脑花、名字和探索进度都会清空。')){PROFILE.reset();title()}}}

function creator(edit){const P=PROFILE.get(),CL=PROFILE.CLOTHES;
 let cloth=P&&P.cloth||CL[0].id;
 root.className='intro on c';
 root.innerHTML=`<div class="ib">
  <p class="step">${edit?'换衣服 / 改名':'第一步 · 认识一下你自己'}</p>
  <h2>这是你的脑花</h2>
  <div class="pv"><canvas aria-label="脑花预览，可以左右拖动转一转"></canvas></div>
  <div class="row"><span class="lb">衣服颜色</span><b class="cn"></b></div>
  <div class="sw" role="radiogroup" aria-label="衣服颜色">${CL.map(c=>`<button role="radio" data-c="${c.id}" style="--c:${c.hex}" aria-label="${c.zh}"></button>`).join('')}</div>
  <label class="row" for="nm"><span class="lb">给它取个名字</span></label>
  <div class="nm"><input id="nm" maxlength="8" placeholder="最多 8 个字" autocomplete="off" value="${P?esc(P.name):''}"><button class="dice" data-a="dice" aria-label="随机一个名字" title="随机一个名字">🎲</button></div>
  <button class="ig" data-a="ok">${edit?'好了':'就是我了，上飞船！'}</button>
  <div class="isub"><button data-a="back">返回</button></div>
 </div>`;
 const inp=$('#nm',root),okB=$('[data-a=ok]',root);
 const paint=()=>{root.querySelectorAll('.sw button').forEach(b=>b.setAttribute('aria-checked',b.dataset.c===cloth));
  const c=CL.find(c=>c.id===cloth);$('.cn',root).textContent=c.zh;pv&&pv.set(c.hex)};
 const valid=()=>{okB.disabled=!inp.value.trim()};
 inp.oninput=valid;inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim())okB.click()};
 pv=preview($('.pv canvas',root));paint();valid();
 root.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c){cloth=b.dataset.c;paint();pv.hop();return}
  const a=b.dataset.a;
  if(a==='dice'){inp.value=PROFILE.randomName();valid();pv.hop()}
  else if(a==='back'){stopPv();title()}
  else if(a==='ok'){const name=inp.value.trim().slice(0,8);if(!name)return;PROFILE.save({name,cloth});stopPv();edit?title():finish(true)}}}

/* 预览：单独一个小渲染器，一只脑花在原地挥手、慢慢转；能左右拖着转 */
function preview(cv){
 const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
 const S=new THREE.Scene();S.add(new THREE.HemisphereLight('#ffffff','#a9c8f0',.95));
 const sun=new THREE.DirectionalLight('#fff4e0',.55);sun.position.set(2,3,4);S.add(sun);
 // CUR、A 是 core.js 的 let 全局（不挂在 window 上）：借用一下，造完还回去
 const c0=CUR,a0=A;CUR=new THREE.Group();S.add(CUR);A=[];
 // 小圆台
 const st=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.08,40),new THREE.MeshToonMaterial({color:'#8fbfff'}));st.position.y=-.04;CUR.add(st);
 const g=naohua(0,0,0,0,{act:'wave',cloth:PROFILE.cloth()}),me=NH_ALL[NH_ALL.length-1],body=me.b.children[0],anims=A;
 CUR=c0;A=a0;
 const cam=new THREE.OrthographicCamera(-.5,.5,.5,-.5,-10,10);cam.position.set(0,.55,3);cam.lookAt(0,.3,0); // 略微俯视，画面中心对着脑花腰部
 let spin=0,vel=.5,drag=null,raf=0,last=performance.now(),t=0;
 cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(drag==null)return;const d=(e.clientX-drag)/80;spin+=d;vel=d*30;drag=e.clientX};
 cv.onpointerup=cv.onpointercancel=()=>{drag=null};
 const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);const a=w/h,hh=.47;Object.assign(cam,{top:hh,bottom:-hh,left:-hh*a,right:hh*a});cam.updateProjectionMatrix()};
 const loop=now=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  if(drag==null){vel+=(.5-vel)*Math.min(1,dt*2);spin+=vel*dt}g.rotation.y=Math.sin(spin)*.9;
  if(cv.width!==Math.round(cv.clientWidth*r.getPixelRatio()))fit();
  for(const f of anims)f(t,dt);r.render(S,cam)};
 fit();raf=requestAnimationFrame(loop);
 return{set(hex){body.geometry=NH.bodyFor(hex)},hop(){me.one={k:'hop',t0:t}},stop(){cancelAnimationFrame(raf);r.dispose();r.forceContextLoss()}}}
function stopPv(){if(pv){pv.stop();pv=null}}

function finish(first){root.classList.add('out');setTimeout(()=>{root.remove();document.body.classList.remove('intro');done&&done({first})},600)}

window.openIntro=function(after){done=after;document.body.classList.add('intro');
 root=document.createElement('section');root.setAttribute('aria-label','暂停星球');document.body.append(root);title()};
})();
