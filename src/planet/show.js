/* 星球展示版：只有星球 + 太空 + 远处的星球 + 小飞船，能自己动、能整体拖着转，不能点选。给别的页面嵌入用（年度报告起始页）
   const show=PlanetShow.mount(canvas,{top:120,bottom:140});
     top / bottom：画布上下留给文字的高度（像素），星球摆在中间剩下的地方，不会和文字重叠
   看：默认只能拖动转。zoom:true 时可以放大看细节（双指 / 滚轮 / 双击，最多 ZOOM 倍），只给审阅用，正式接入不要传
   放大到会碰到文字时，画布会带上 class="over"，页面可以借它把文字淡出
   train:false 可以关掉番茄列车（路线和造型在 planet-train.js）
   sky:'dawn' 清晨 / 'day' 晴空 / 'dusk' 黄昏 / 'night' 星空（默认）；挂上以后用 show.sky('dawn') 随时换
   fit：可不传，见 half
   right：横屏时右边留给信息卡的宽度，星球摆到左边剩下的地方
   labels:{tags,card}：地块名字牌和信息卡放进这两个元素（文字和逻辑在 show-labels.js）；show.labels(false) 收起。不传就没有
   show.pause() / show.resume()：翻页后停掉、回来再开。滑出屏幕、切到后台会自动停
   show.layout({top,bottom})：留白变了重新摆；show.destroy()：彻底移除
   打不开 3D 时 mount 返回 null，页面自己放一张静态图 */
const PlanetShow=(()=>{
const VIEW=new THREE.Vector3(-.05,.3,1).normalize(); // 开场从哪边看：正对峡谷和平原之间的界河，北边露出森林，南边露出城
const ZOOM=1.9;
/* 四个时段。bg 天空从上到下；hemi 补光（天空色、地面色、强度）；sun 阳光（颜色、强度、从镜头的哪边照来）；stars 星星有多亮（不满 1 时只留在天空上半边）；glow 星球外圈光晕
   补光的地面色别用深紫，紫光打在绿地上会发灰；补光加阳光的强度别超过 1.1，不然草地会曝成荧光色 */
const SKY={
 dawn:{bg:['#86ccff','#e2e6ff','#ffdcd9','#fff0c4'],hemi:['#fff6f2','#ffe6ea',.5],sun:['#ffe9c4',.56,[9,4,7]],stars:0,glow:.5},
 day:{bg:['#4cb2ff','#97d9ff','#e8f9ff'],hemi:['#ffffff','#eaf1ff',.49],sun:['#fff3dc',.57,[-7,9,8]],stars:0,glow:.55},
 dusk:{bg:['#6a5be0','#c97be0','#ff9595','#ffcf80'],hemi:['#fff0ea','#ffd6d6',.5],sun:['#ffd09a',.56,[-10,3,6]],stars:.7,glow:.6},
 night:{bg:['#070b24','#141a4a','#2b2360'],hemi:['#ffffff','#cfd2ff',.45],sun:['#fff3dc',.55,[-7,9,8]],stars:1,glow:1}};

/* ---------- 太空背景 ---------- */
function backdrop(SPACE){const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,20,256);
 SPACE.forEach((c,i)=>g.addColorStop((SPACE.length>3?[0,.36,.66,1]:[0,.6,1])[i],c));x.fillStyle=g;x.fillRect(0,0,64,256);return new THREE.CanvasTexture(c)}
/* 星空：一次绘制。大多是小光点，少数带十字星芒、一亮一亮地反光；位置在画面里循环，怎么拖都一样密 */
function stars(S){const r=rng(21),n=1400,P=new Float32Array(n*3),K=new Float32Array(n*3),D=new Float32Array(n*3),pal=['#ffffff','#ffffff','#cfe0ff','#a9c8ff','#ffe9b8','#ffd0e0'].map(c=>new THREE.Color(c));
 for(let i=0;i<n;i++){const q=r(),big=q<.07,mid=q<.3; // D：大小（像素）/ 闪烁起点 / 是不是星芒
  P.set([r(),r(),.45+r()*.55],i*3);pal[r()*6|0].toArray(K,i*3);D.set([big?13+r()*11:mid?3.6+r()*1.8:1.9+r()*1.3,r()*6.3,big?1:0],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));g.setAttribute('d',new THREE.BufferAttribute(D,3));
 const U={a0:{value:1},t:{value:0},px:{value:1},off:{value:new THREE.Vector2()}};
 const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`uniform float t,px,a0;uniform vec2 off;attribute vec3 color,d;varying vec3 vC;varying float vA,vB;void main(){
 vec2 p=fract(position.xy+off*position.z)*2.12-1.06;gl_Position=vec4(p,.9999,1.);float s=.5+.5*sin(t*(.7+fract(d.y*7.3)*1.5)+d.y);
 vC=color;vB=d.z;vA=d.z>.5?.12+.88*pow(s,5.):.3+.7*s*s;if(a0<.99)vA*=smoothstep(-.1,.7,p.y);gl_PointSize=d.x*px*(d.z>.5?.55+.45*vA:1.);}`,
  fragmentShader:`uniform float a0;varying vec3 vC;varying float vA,vB;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float r=length(q),a;
 if(vB>.5)a=smoothstep(.3,0.,r)+max(0.,1.-q.x-q.y*14.)+max(0.,1.-q.y-q.x*14.);else a=smoothstep(1.,.25,r);
 gl_FragColor=vec4(vC,min(a,1.)*vA*a0);}`});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=-1;S.add(pts);
 return{show(k){pts.visible=k>0;U.a0.value=k},size:(W,H)=>g.setDrawRange(0,Math.max(380,Math.min(n,W*H/620|0))),tick(t,px,x,y){U.t.value=t;U.px.value=px;U.off.value.set(x,-y)}}}

/* ---------- 远处的星球：当背景。拖动时只跟着挪一点点（比星空多、比暂停星球少得多），平时极慢地飘过，飘出一边再从另一边进来 ----------
   x / y：在画面里的位置（0~1，y 从标题下面算起）；size：半径占画面短边的比例；near：越大越近、挪得越多 */
const FAR=[
 {x:.83,y:.15,size:.027,near:1,spin:.12,col:{night:['#9a607c','#7c4a68'],dawn:['#ffc2d2','#f5a3ba'],day:['#ffd3e2','#f7b4cd'],dusk:['#ffb3c4','#e88aa8']},make([a,b]){ // 坑坑洼洼的粉色小月亮
  mk(G.ico(1,2),a,{ol:false});const n=new THREE.Vector3(),q=new THREE.Quaternion();
  [[.3,.8,.5,.3],[-.7,.3,.6,.24],[.8,-.1,.5,.2],[-.2,-.6,.8,.28],[.1,.2,-1,.34],[-.9,-.2,-.3,.24],[.6,-.7,-.4,.26],[.7,.5,-.5,.18]].forEach(([x,y,z,s])=>{n.set(x,y,z).normalize();
   const m=mk(G.cyl(s,s,.06,9),b,{p:n.clone().multiplyScalar(.97).toArray(),ol:false});m.quaternion.copy(q.setFromUnitVectors(Y,n))})}},
 {x:.15,y:.9,size:.019,near:.7,spin:.16,col:{night:['#94793f','#4c6398'],dawn:['#ffd27a','#ffffff'],day:['#ffe08a','#ffffff'],dusk:['#ffdc8c','#ffe9d6']},make([a,b]){ // 带光环的小黄星
  mk(G.ico(1,2),a,{ol:false});mk(new THREE.TorusGeometry(1.75,.26,6,36),b,{r:[PI/2+.35,.2,0],s:[1,1,.15],ol:false})}}
];
function farPlanets(cam,anims){const keep=CUR,D=100;
 const list=FAR.map((o,k)=>{const spot=new THREE.Group(),body=new THREE.Group();cam.add(spot);spot.add(body);const looks={};for(const k in o.col){CUR=looks[k]=new THREE.Group();body.add(CUR);o.make(o.col[k]);PL.pack(CUR)}
  anims.push(t=>{body.rotation.set(.35,t*o.spin,.3);body.position.y=Math.sin(t*.35+k*2)*.25});return{o,spot,looks}});
 CUR=keep;
 // 按屏幕位置反推到镜头前 D 远的地方；mx / my 是背景挪动量（以画面短边为 1）
 return Object.assign((t,{W,H,f,off,ox},pad,mx,my)=>{const m=Math.min(W,H);list.forEach(({o,spot})=>{const edge=o.size*m*2.2+8,span=W+edge*2;
  const px=THREE.MathUtils.euclideanModulo(o.x*W+(mx*.12+t*.004)*o.near*m+edge,span)-edge,py=pad.top+o.y*(H-pad.top-pad.bottom)+my*.12*o.near*m;
  spot.position.set((px+ox-W/2)/f*D,-(py+off-H/2)/f*D,-D);spot.scale.setScalar(o.size*m/f*D)})},{look:n=>list.forEach(({looks})=>{for(const k in looks)looks[k].visible=k===n})})}

/* ---------- 小飞船：配色跟驾驶舱控制台一套（蓝壳、白舱、浅蓝大窗、黄按钮、粉尾翼），贴着星球绕圈飞 ----------
   机头朝 -z、机背朝 +y；轨道避开摩天轮（那一带最高） */
function ship(S,anims,view){const keep=CUR,orbit=new THREE.Group(),arm=new THREE.Group(),seat=new THREE.Group(),body=new THREE.Group();
 orbit.quaternion.setFromUnitVectors(Y,new THREE.Vector3(.5,.85,.15).normalize());S.add(orbit);orbit.add(arm);arm.add(seat);seat.add(body);
 const v=view.clone().applyQuaternion(orbit.quaternion.clone().invert()),a0=Math.atan2(-v.z,v.x)-.95; // 开场时正好从星球正面飞过
 seat.position.x=5.85;seat.rotation.z=-PI/2;seat.scale.setScalar(1.15);CUR=body;
 mk(G.sph(.2,14,10),'#ffffff',{s:[1,.8,1.6]});                                   // 白色船舱
 mk(G.sph(.2,14,10),'#2f7bf6',{p:[0,-.055,.015],s:[1.06,.62,1.62]});              // 蓝色船底
 mk(G.sph(.13,12,8),'#2f7bf6',{p:[0,.075,-.115],s:[1.12,.8,1.2],ol:false});      // 窗框
 mk(G.sph(.13,12,8),'#6db8ee',{p:[0,.1,-.13],s:[1,.8,1.1]});                     // 大窗户
 mk(G.cyl(.045,.045,.03,10),'#ffc93c',{p:[0,.155,.1],ol:false});                 // 登陆按钮
 [-1,1].forEach(k=>mk(G.box(.2,.03,.15),'#ff8fb1',{p:[k*.26,-.03,.14],r:[0,-k*.45,k*.12]})); // 两侧尾翼
 mk(G.box(.03,.17,.13),'#ff8fb1',{p:[0,.15,.24],r:[-.35,0,0]});
 mk(G.cyl(.085,.11,.09,10),'#ffc93c',{p:[0,-.01,.34],r:[PI/2,0,0]});             // 喷口
 PL.pack(body,false);
 const fg=G.cone(.07,.3,8);fg.rotateX(PI/2);fg.translate(0,0,.15);
 const fire=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:'#ff9a3a'})),core=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:'#fff0a8'}));
 fire.position.set(0,-.01,.38);core.position.set(0,-.01,.375);body.add(fire,core);
 anims.push(t=>{arm.rotation.y=a0+t*.24;body.position.y=Math.sin(t*1.7)*.05;body.rotation.z=Math.sin(t*.9)*.14;
  const k=1+Math.sin(t*23)*.16+Math.sin(t*13.7)*.12;fire.scale.set(1,1,k);core.scale.set(.55,.55,k*.6)});
 CUR=keep}

/* ---------- 挂到画布上 ---------- */
function mount(canvas,opt={}){
 let rend;try{rend=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
 const quality=autoDpr(rend,{key:'planet-show-dpr'}),S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,300),anims=[];
 S.add(cam);
 // 一盏主光跟着镜头，从左上方打，暗部留得亮一点；不加雾
 const hemi=new THREE.HemisphereLight(),bgs={};S.add(hemi);const sun=new THREE.DirectionalLight('#fff3dc',.6);sun.position.set(-7,9,8);cam.add(sun);
 const rail=opt.train===false?null:PlanetRail(),planet=PL.build(rend,{look:'clean',rail});S.add(planet.root);anims.push(...planet.anims);if(rail)rail.add(planet.root,anims);const sky=stars(S);ship(S,anims,VIEW);const placeFar=farPlanets(cam,anims);
 const setSky=n=>{const k=SKY[n]?n:'night',o=SKY[k];S.background=bgs[k]||(bgs[k]=backdrop(o.bg));hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);hemi.intensity=o.hemi[2];sun.color.set(o.sun[0]);sun.intensity=o.sun[1];sun.position.set(...o.sun[2]);
  planet.glow.uniforms.g.value=o.glow;sky.show(o.stars);placeFar.look(k)};setSky(opt.sky);
 const pc=new THREE.OrbitControls(cam,canvas);
 Object.assign(pc,{enablePan:false,enableDamping:true,dampingFactor:.06,rotateSpeed:.6,minPolarAngle:.35,maxPolarAngle:PI-.35,autoRotate:true});
 cam.position.copy(VIEW).multiplyScalar(24);

 let pad={top:opt.top||0,bottom:opt.bottom||0,right:opt.right||0,fit:opt.fit||0},ox=null,oy=null,W=0,H=0,view=null,fit=24,zoomTo=0;
 function size(){W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;rend.setSize(W,H,false);
  const free=Math.max(80,H-pad.top-pad.bottom),half=Math.min((W-pad.right)*1.2,(pad.fit||free)*1.16)/2; // 星球（连同立着的楼和摩天轮）的半径。竖屏按宽度撑满；fit：算大小用的高度，信息卡开关时传同一个数，星球只挪位置不变大小
  const f=H/2/Math.tan(cam.fov*PI/360),d=6/Math.sin(Math.atan(half/f));
  if(oy===null)oy=(pad.bottom-pad.top)/2;const off=oy;cam.aspect=W/H;if(ox===null)ox=pad.right/2;cam.setViewOffset(W,H,ox,off,W,H);const z=Math.min(ZOOM,Math.max(1,fit/cam.position.length()));fit=d;pc.minDistance=opt.zoom?d/ZOOM:d;pc.maxDistance=d;cam.position.setLength(d/z);view={W,H,f,off,ox,half,free};sky.size(W,H)}
 const ro=window.ResizeObserver?new ResizeObserver(size):null;ro?ro.observe(canvas):addEventListener('resize',size);size();

 let idle=0;const grab=()=>{pc.autoRotate=false;clearTimeout(idle)},drop=()=>{clearTimeout(idle);idle=setTimeout(()=>pc.autoRotate=true,1800)};
 pc.addEventListener('start',grab);pc.addEventListener('end',drop);
 // 转到某个方向（点名字牌用）：手一碰就停
 let goal=null;const still=matchMedia('(prefers-reduced-motion: reduce)').matches,ball=new THREE.Spherical();
 const look=d=>{goal=new THREE.Spherical().setFromVector3(d);goal.phi=Math.min(PI-.75,Math.max(.75,goal.phi));grab()};look.busy=()=>!!goal;
 pc.addEventListener('start',()=>goal=null);
 const turn=dt=>{if(!goal)return;ball.setFromVector3(cam.position);const k=still?1:1-Math.exp(-dt*4.5),a=Math.atan2(Math.sin(goal.theta-ball.theta),Math.cos(goal.theta-ball.theta)),b=goal.phi-ball.phi;
  ball.theta+=a*k;ball.phi+=b*k;cam.position.setFromSpherical(ball);if(Math.abs(a)+Math.abs(b)<.01||still){goal=null;clearTimeout(idle);idle=setTimeout(()=>pc.autoRotate=true,5000)}};
 const labels=opt.labels?PlanetLabels({canvas,planet,look,...opt.labels}):null;
 // 双击 / 双点：平滑放大，再来一次还原
 let tap=null,from=null;pc.enableZoom=!!opt.zoom;if(opt.zoom)canvas.addEventListener('pointerdown',e=>{zoomTo=0;if(e.isPrimary)from={x:e.clientX,y:e.clientY};else tap=from=null});
 if(opt.zoom)canvas.addEventListener('pointerup',e=>{if(!e.isPrimary)return;const p={x:e.clientX,y:e.clientY,t:e.timeStamp};if(!from||Math.hypot(p.x-from.x,p.y-from.y)>10){tap=null;return} // 拖动、捏合不算点
  if(tap&&p.t-tap.t<350&&Math.hypot(p.x-tap.x,p.y-tap.y)<30){zoomTo=fit/cam.position.length()>1.25?fit:fit/ZOOM;tap=null}else tap=p});
 const zoom=dt=>{const L=cam.position.length();if(zoomTo){const n=L+(zoomTo-L)*(1-Math.exp(-dt*7));cam.position.setLength(n);if(Math.abs(n-zoomTo)<.05)zoomTo=0}
  const z=fit/cam.position.length();pc.rotateSpeed=.6/z;canvas.classList.toggle('over',!!view&&view.half*z*.76>view.free/2);return z}; // 放大后转得慢一点，手感一致

 // 背景跟着拖动挪：累计镜头转过的角度（左右可以一直转下去）
 let az=pc.getAzimuthalAngle(),mx=0;const po0=pc.getPolarAngle();
 const parallax=()=>{const a=pc.getAzimuthalAngle();mx-=Math.atan2(Math.sin(a-az),Math.cos(a-az));az=a;const my=po0-pc.getPolarAngle(),m=Math.min(W,H);
  sky.tick(t,rend.getPixelRatio(),mx*.05*m/W,my*.05*m/H);if(view)placeFar(t,view,pad,mx,my)};
 let raf=0,last=0,t=0,held=false,seen=true;
 const frame=now=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;t+=dt;
  quality(now);pc.autoRotateSpeed=.55*dt*60/zoom(dt);{const x=pad.right/2,y=(pad.bottom-pad.top)/2;if(view&&Math.abs(ox-x)+Math.abs(oy-y)>.3){const k=1-Math.exp(-dt*8);ox+=(x-ox)*k;oy+=(y-oy)*k;view.ox=ox;view.off=oy;cam.setViewOffset(W,H,ox,oy,W,H)}}turn(dt);pc.update();for(const f of anims)f(t,dt);if(labels)labels.tick(cam,W,H,pad.top);parallax();rend.render(S,cam)};
 const sync=()=>{const on=!held&&seen&&!document.hidden;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}};
 document.addEventListener('visibilitychange',sync);
 const io=window.IntersectionObserver?new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;sync()}):null;if(io)io.observe(canvas);sync();

 return{pause(){held=true;sync()},resume(){held=false;sync()},sky:setSky,labels(k){if(labels)labels.show(k)},layout(p){Object.assign(pad,p);size();if(labels)labels.measure()},
  destroy(){held=true;sync();if(labels)labels.destroy();clearTimeout(idle);document.removeEventListener('visibilitychange',sync);if(io)io.disconnect();ro?ro.disconnect():removeEventListener('resize',size);pc.dispose();rend.dispose()},
  info:()=>({running:!!raf,calls:rend.info.render.calls,tris:rend.info.render.triangles,...quality.state()})}}
return{mount}})();
