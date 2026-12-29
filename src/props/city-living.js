/* ---------- 宜居都市：更多建筑类型 ---------- */
function terrace(B,x,y,z,o){const h=o.fl*FH+.04,w=.74;
 mk(G.box(w,h,w),o.wall,{p:[x,y+h/2,z]});
 for(let f=0;f<o.fl;f++){bk(B,G.box(w+.006,.1,w+.006),'#7d93a3',x,y+f*FH+.16,z);
  if(f>0)[[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,b],k)=>{if((f+k)%2)return;const px=x+a*(w/2+.05),pz=z+b*(w/2+.05),r=a?PI/2:0;
   bk(B,G.box(w*.7,.025,.1),'#ffffff',px,y+f*FH+.07,pz,r);bk(B,G.box(w*.7,.05,.02),'#ffffff',x+a*(w/2+.1),y+f*FH+.1,z+b*(w/2+.1),r);
   bk(B,G.box(.12,.06,.06),'#5fae5b',px+(a?0:.18),y+f*FH+.12,pz+(a?.18:0),r);bk(B,G.ico(.05,0),'#7bd389',px+(a?0:.18),y+f*FH+.18,pz+(a?.18:0))})}
 bk(B,G.box(w+.04,.05,w+.04),'#ffffff',x,y+h+.025,z);roofKit(B,x,y+h+.05,z,w,w,2);
 bk(B,G.box(.24,.18,.2),shade(o.wall,.9),x-.2,y+h+.14,z+.2)}
function brick(B,x,y,z,ry,o){const h=o.fl*FH+.04,w=o.w,d=o.d;
 mk(G.box(w,h,d),o.wall,{p:[x,y+h/2,z],r:[0,ry,0]});
 for(let f=0;f<o.fl;f++)for(const s of [1,-1])[-.24,0,.24].forEach(dx=>{const [px,pz]=loc(x,z,ry,dx,s*(d/2+.006));bk(B,G.box(.14,.17,.012),'#ffffff',px,y+f*FH+.17,pz,ry);const [qx,qz]=loc(x,z,ry,dx,s*(d/2+.01));bk(B,G.box(.1,.13,.012),'#6e8aa0',qx,y+f*FH+.17,qz,ry)});
 bk(B,G.box(w+.04,.06,d+.04),'#efe3cc',x,y+h+.03,z,ry);roofKit(B,x,y+h+.06,z,w,d,(o.fl%2)?0:2)}
function flowerBed(x,y,z){mk(G.cyl(.26,.28,.07,12),'#efe3cc',{p:[x,y+.035,z]});mk(G.cyl(.22,.22,.02,12),'#7a5236',{p:[x,y+.075,z],ol:false});flowers(x,y+.06,z,7,.36)}
function carousel(x,y,z){const g=grp(x,y,z);mk(G.cyl(.36,.38,.06,14),'#f4efe6',{p:[0,.03,0],to:g});
 mk(G.cyl(.03,.03,.5,6),'#ffd166',{p:[0,.3,0],to:g});mk(G.cone(.42,.22,12),'#ff8a7a',{p:[0,.64,0],to:g});mk(G.cyl(.42,.42,.04,12),'#ffffff',{p:[0,.52,0],to:g,ol:false});
 const r=new THREE.Group();r.position.y=.06;g.add(r);
 for(let k=0;k<6;k++){const a=k/6*2*PI;mk(G.cyl(.008,.008,.46,4),'#ffd166',{p:[Math.cos(a)*.26,.23,Math.sin(a)*.26],to:r,ol:false});mk(G.box(.05,.07,.13),['#ffffff','#ffd6e0','#cfe8ff'][k%3],{p:[Math.cos(a)*.26,.16,Math.sin(a)*.26],r:[0,-a,0],to:r})}
 A.push((t,dt)=>{r.rotation.y+=dt*.8;r.children.forEach((c,k)=>{if(c.geometry.type==='BoxGeometry')c.position.y=.16+Math.sin(t*3+k)*.04})})}
function iceCream(x,y,z){const g=grp(x,y,z,.4);mk(G.box(.32,.2,.18),'#fff4e6',{p:[0,.16,0],to:g});mk(G.box(.33,.04,.19),'#ff9ad0',{p:[0,.2,0],to:g,ol:false});
 [-.12,.12].forEach(a=>mk(G.cyl(.05,.05,.03,8),'#3b3a4a',{p:[a,.05,.1],r:[PI/2,0,0],to:g,ol:false}));
 mk(G.cyl(.01,.01,.3,4),'#ffffff',{p:[0,.4,0],to:g,ol:false});mk(G.cone(.2,.1,8),'#ffd6e0',{p:[0,.56,0],to:g});
 mk(G.cone(.04,.1,6),'#e9b26a',{p:[.1,.31,0],r:[PI,0,0],to:g,ol:false});mk(G.sph(.04,8,6),'#ff9ad0',{p:[.1,.38,0],to:g,ol:false})}
function supermarket(x,y,z){const g=grp(x,y,z,0),W=1.8,D=.82;
 mk(G.box(W,.5,D),'#f7efe3',{p:[0,.25,0],to:g});mk(G.box(W+.04,.06,D+.04),'#e2d5c3',{p:[0,.53,0],to:g});
 mk(G.box(W*.9,.24,.02),'',{p:[0,.17,D/2+.006],to:g,ol:false,mat:GLOW});
 mk(G.box(W+.06,.12,.06),'#3aa59a',{p:[0,.42,D/2+.03],to:g});
 [-.5,-.2,.1,.4].forEach((xx,k)=>mk(G.box(.16,.06,.02),'#ffffff',{p:[xx,.42,D/2+.065],to:g,ol:false}));
 mk(G.box(W*.9,.03,.25),'#ffffff',{p:[0,.31,D/2+.13],to:g});
 mk(G.cyl(.02,.02,.7,5),'#4a4f5c',{p:[.95,.35,.55],to:g});mk(G.box(.3,.2,.04),'#3aa59a',{p:[.95,.75,.55],to:g});mk(G.sph(.05,8,6),'#ffd166',{p:[.95,.75,.58],to:g,ol:false});
 [[-.6,.62],[-.48,.62],[-.36,.62]].forEach(([a,b])=>{mk(G.box(.08,.06,.12),'#c9cdd4',{p:[a,.07,b],to:g,ol:false})});
 for(let k=0;k<3;k++)mk(G.box(.3,.02,.3),'#2e4a7a',{p:[-.6+k*.6,.58,0],r:[-.4,0,0],to:g,ol:false})}
function cafe(x,y,z,ry,acc,s=1){const g=grp(x,y,z,ry,s);
 mk(G.box(.66,.4,.5),'#fbeedd',{p:[0,.2,-.1],to:g});mk(G.prism(.32,.7),acc,{p:[0,.56,-.1],to:g});
 mk(G.box(.4,.2,.02),'',{p:[-.08,.17,.156],to:g,ol:false,mat:GLOW});mk(G.box(.12,.24,.02),'#6b4428',{p:[.22,.12,.156],to:g,ol:false});
 for(let k=0;k<5;k++)mk(G.box(.13,.02,.2),k%2?'#ffffff':acc,{p:[-.26+k*.13,.33,.24],r:[.45,0,0],to:g,ol:false});
 [[-.18,.38],[.18,.4]].forEach(([a,b])=>{mk(G.cyl(.06,.06,.015,10),'#ffffff',{p:[a,.13,b],to:g});mk(G.cyl(.01,.01,.13,4),'#4a4f5c',{p:[a,.065,b],to:g,ol:false});
  mk(G.cyl(.01,.01,.36,4),'#ffffff',{p:[a,.2,b],to:g,ol:false});mk(G.cone(.16,.08,8),acc,{p:[a,.4,b],to:g});
  [-.09,.09].forEach(o=>mk(G.box(.05,.06,.05),'#c98b55',{p:[a+o,.03,b],to:g,ol:false}))});
 mk(G.box(.14,.12,.03),acc,{p:[.3,.4,.17],r:[0,PI/2,0],to:g})}
/* 好睡楼：给了大小 s（好生活之城的睡眠地标）时，顶上是一弯月亮、钟面放大、里面挂一口会敲的钟；不给就是星球上那座小教堂 */
function church(x,y,z,ry,s=0){const g=grp(x,y,z,ry,s||1),st=s?'#e6def2':'#eadbbf',rf=s?'#7a68b8':'#7a5f6b';
 mk(G.box(.5,.55,.8),st,{p:[0,.275,-.05],to:g});mk(G.prism(.3,.82),rf,{p:[0,.7,-.05],r:[0,PI/2,0],to:g});
 mk(G.box(.3,1.1,.3),st,{p:[0,.55,.42],to:g});mk(G.box(.33,.05,.33),'#d4c09e',{p:[0,1.1,.42],to:g});
 mk(G.box(.24,.26,.24),st,{p:[0,1.26,.42],to:g});[[0,.13],[0,-.13],[.13,0],[-.13,0]].forEach(([a,b])=>mk(G.box(a?.01:.08,.14,a?.08:.01),'#4a3a5a',{p:[a,1.28,.42+b],to:g,ol:false}));
 mk(G.cone(.2,.55,4),rf,{p:[0,1.66,.42],r:[0,PI/4,0],to:g});if(!s){mk(G.box(.015,.14,.015),'#ffd166',{p:[0,2,.42],to:g,ol:false});mk(G.box(.08,.015,.015),'#ffd166',{p:[0,2.02,.42],to:g,ol:false});}
 mk(G.cyl(.07,.07,.02,12),'#9fd6f0',{p:[0,.8,.575],r:[PI/2,0,0],to:g,ol:false});mk(G.box(.12,.2,.02),'#6b4428',{p:[0,.1,.575],to:g,ol:false});
 [-.1,.05,.2,.35].forEach(zz=>[-.256,.256].forEach(xx=>mk(G.box(.012,.18,.07),'#9fd6f0',{p:[xx,.32,-zz],to:g,ol:false})));
 if(s){const m=mk(moonGeo(.15,.05),'#ffd84a',{p:[0,2.06,.42],to:g});m.rotation.y=-PI/4;
  mk(G.cyl(.115,.115,.02,18),'#5b4a96',{p:[0,.8,.578],r:[PI/2,0,0],to:g,ol:false});mk(G.cyl(.095,.095,.02,18),'#fffaf0',{p:[0,.8,.584],r:[PI/2,0,0],to:g,ol:false});
  mk(G.box(.02,.052,.01),'#3b2f5a',{p:[-.017,.817,.598],r:[0,0,PI/4],to:g,ol:false});mk(G.box(.013,.078,.01),'#3b2f5a',{p:[0,.764,.6],to:g,ol:false}); // 晚上十点半：该睡啦
  [-.1,.05,.2].forEach(zz=>[-.258,.258].forEach(xx=>mk(G.box(.014,.18,.08),'',{p:[xx,.32,-zz],to:g,ol:false,mat:GLOW}))); // 窗里亮着暖灯
  const bell=new THREE.Group();bell.position.set(0,1.38,.42);g.add(bell);[[.13,0],[-.13,0],[0,.13],[0,-.13]].forEach(([a,b])=>mk(G.cyl(.045,.075,.1,10),'#ffd166',{p:[a*1.05,-.08,b*1.05],to:bell,ol:false}));
  const C=g.userData.bell={t:9};A.push((t,dt)=>{C.t+=dt||0;bell.rotation.z=C.t<2.6?Math.sin(C.t*9)*.38*(1-C.t/2.6):0})}
 return g}
/* 月牙：半径 r、厚 d，竖着、朝 +z */
function moonGeo(r,d){const s=new THREE.Shape();s.absarc(0,0,r,PI*.3,PI*1.7,false);const x=r*Math.cos(PI*.3),y=r*Math.sin(PI*.3);s.quadraticCurveTo(-r*.55,0,x,y);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14});g.translate(0,0,-d/2);return g}
function oldHall(x,y,z,ry,s=1){const g=grp(x,y,z,ry,s),st='#efe3cc';
 mk(G.box(.8,.12,.66),'#d9c9a8',{p:[0,.06,0],to:g});mk(G.box(.74,.5,.5),st,{p:[0,.37,-.04],to:g});
 [-.3,-.1,.1,.3].forEach(xx=>mk(G.cyl(.03,.035,.42,8),'#ffffff',{p:[xx,.33,.27],to:g}));
 mk(G.box(.78,.06,.18),'#e2d5c3',{p:[0,.57,.25],to:g});mk(G.prism(.13,.8),'#e2d5c3',{p:[0,.665,.25],to:g});
 mk(G.box(.78,.05,.54),'#e2d5c3',{p:[0,.645,-.04],to:g});mk(G.cyl(.16,.18,.12,12),st,{p:[0,.73,-.06],to:g});mk(new THREE.SphereGeometry(.17,12,8,0,2*PI,0,PI/2),'#5f9e8f',{p:[0,.79,-.06],to:g});
 mk(G.box(.14,.24,.02),'#6b4428',{p:[0,.24,.21],to:g,ol:false})}

/* 健身房（生活锚点 Live）：蓝黄配色，屋顶一只大哑铃慢慢转，正面 GYM 招牌。一格大小，正面朝 +z（ry 转向） */
function gym(x,y,z,ry=0,s=1){const g=grp(x,y,z,ry,s),BL='#2f6fd6',BD='#1f4fa8',YE='#ffc93c';
 mk(G.box(.8,.62,.66),BL,{p:[0,.31,-.05],to:g});                                   // 楼身
 mk(G.box(.82,.07,.68),YE,{p:[0,.36,-.05],to:g,ol:false});                         // 腰线黄条
 mk(G.box(.84,.06,.7),BD,{p:[0,.65,-.05],to:g});                                   // 女儿墙
 mk(G.box(.46,.22,.02),'',{p:[-.12,.17,.285],to:g,ol:false,mat:GLOW});             // 大玻璃
 [-.27,-.12,.03].forEach(xx=>mk(G.box(.012,.22,.025),BD,{p:[xx,.17,.29],to:g,ol:false}));
 mk(G.box(.17,.27,.03),YE,{p:[.26,.135,.285],to:g,ol:false});mk(G.box(.12,.23,.03),'#1d2a55',{p:[.26,.12,.292],to:g,ol:false}); // 门
 for(let k=0;k<6;k++)mk(G.box(.14,.02,.2),k%2?'#ffffff':YE,{p:[-.35+k*.14,.33,.36],r:[.45,0,0],to:g,ol:false}); // 雨棚
 // 招牌：黄底蓝字 GYM
 const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');c.fillStyle=YE;c.fillRect(0,0,256,96);
 c.fillStyle=BD;c.font='900 74px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('GYM',128,52);
 const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
 const sg=mk(G.box(.5,.18,.04),YE,{p:[0,.5,.29],to:g});sg.material=[tm(YE),tm(YE),tm(YE),tm(YE),new THREE.MeshBasicMaterial({map:tx}),tm(YE)];
 // 屋顶大哑铃
 const db=new THREE.Group();db.position.set(0,.95,-.05);db.scale.setScalar(1.35);g.add(db);
 mk(G.cyl(.03,.03,.62,8),'#e9edf5',{r:[0,0,PI/2],to:db});
 [-1,1].forEach(s=>{mk(G.cyl(.15,.15,.07,14),BL,{p:[s*.24,0,0],r:[0,0,PI/2],to:db});mk(G.cyl(.11,.11,.05,12),YE,{p:[s*.17,0,0],r:[0,0,PI/2],to:db})});
 mk(G.box(.06,.26,.06),BD,{p:[0,.79,-.05],to:g});
 A.push((t,dt)=>{db.rotation.y+=dt*.6;db.position.y=.95+Math.sin(t*2)*.02});
 return g}

/* ---------- 好生活之城 2026-12-29 重搭用的 ---------- */
/* 地铁口：槽由 terrain 挖好，这里铺一段能走下去的楼梯（walkFloor），两边矮墙，尽头墙上透出亮光；口朝东（+x） */
function metroMouth(x0,x1,z,y){const g=new THREE.Group();CUR.add(g);g.userData.metro=true;const P=CUR,B=[],n=9,w=.72,run=(x1-x0-.2)/n,W='#a08d78',D='#f3e4cb',L=x1-x0,xm=(x0+x1)/2;CUR=g;
 const S=[];for(let i=0;i<n;i++){const top=y-.07*(i+1),h=top+.95;bk(S,G.box(run+.004,h,w),i%2?'#e2cfae':'#fff0d6',x1-run*(i+.5),top-h/2,z);bk(S,G.box(.05,.012,w),'#e0a83c',x1-run*i-.03,top+.002,z)}
 bake(S).userData.walkFloor=true;
 for(const k of [-1,1]){bk(B,G.box(L,1.24,.14),W,xm,y-.58,z+k*(w/2+.07));bk(B,G.box(L-.04,.035,.035),'#d8402f',xm,y+.2,z+k*(w/2+.07));bk(B,G.box(L-.04,.03,.03),'#d8402f',xm,y+.125,z+k*(w/2+.07)); // 矮沿 + 红栏杆：挡得住人，又看得见底下
  for(let i=1;i<5;i++)bk(B,G.box(.035,.2,.035),'#4a4f5c',x0+L*i/5,y+.1,z+k*(w/2+.07));bk(B,G.box(.05,.3,.05),'#4a4f5c',x1-.03,y+.13,z+k*(w/2+.07))}
 bk(B,G.box(.16,1.42,w+.28),W,x0+.08,y-.49,z);bk(B,G.box(.2,.05,w+.32),D,x0+.08,y+.24,z);
 for(const a of [.1,.62])for(const k of [-1,1])bk(B,G.box(.045,.8,.045),'#4a4f5c',x0+a,y+.4,z+k*(w/2+.07)); // 雨棚柱子
 bk(B,G.box(.72,.07,w+.36),'#d8402f',x0+.36,y+.83,z);bk(B,G.box(.5,.03,w+.14),'#e8584a',x0+.36,y+.88,z);
 bk(B,G.cyl(.02,.025,1.05,6),'#4a4f5c',x1-.1,y+.52,z-w/2-.28);bk(B,G.sph(.15,14,10),'#e8392c',x1-.1,y+1.12,z-w/2-.28,0,[1.08,.92,1.08]);for(let k=0;k<5;k++)bk(B,G.cone(.028,.12,4),'#3f9a45',x1-.1+Math.sin(k*1.257)*.05,y+1.26,z-w/2-.28+Math.cos(k*1.257)*.05,k*1.257,[1,1,.5],PI/2-.3); // 番茄灯牌
 bake(B);
 const lit=mk(G.box(.02,.7,w-.08),'',{p:[x0+.18,y-.3,z],ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#ffe08a'})});lit.userData.noBlock=true;
 for(let i=0;i<3;i++){const m=mk(new THREE.PlaneGeometry(.26,w-.06).rotateX(-PI/2),'',{p:[x0+.42+i*.24,y-.07*(n-i)+.02,z],ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.6-i*.17,depthWrite:false})});m.userData.noBlock=true} // 光漏到最下面几级台阶上
 A.push(t=>lit.material.color.setHSL(.12,1,.74+Math.sin(t*2)*.05));CUR=P;return g}
/* 跑道中线：圆角长方形 [西,北,东,南,圆角]，按 .3 左右一段取点（画跑道、判断踩没踩上都用它） */
function townTrack([a,b,c,d,r]){const o=[],arc=(x,z,t)=>{for(let i=0;i<=6;i++){const q=t+i/6*PI/2;o.push([x+r*Math.cos(q),z+r*Math.sin(q)])}},run=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/.3);for(let i=1;i<n;i++)o.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n])};
 arc(c-r,b+r,-PI/2);run(c,b+r,c,d-r);arc(c-r,d-r,0);run(c-r,d,a+r,d);arc(a+r,d-r,PI/2);run(a,d-r,a,b+r);arc(a+r,b+r,PI);run(a+r,b,c-r,b);return o}
function slide(x,y,z,ry,s=1){const g=grp(x,y,z,ry,s);for(const k of [-.06,.06])mk(G.box(.05,.34,.05),'#ff8a7a',{p:[-.12,.17,k],to:g});
 mk(G.box(.12,.03,.16),'#ffd166',{p:[-.12,.34,0],to:g});mk(G.box(.36,.025,.14),'#3aa59a',{p:[.06,.2,0],r:[0,0,-.62],to:g})}
function swing(x,y,z,ry,s=1){const g=grp(x,y,z,ry,s);for(const o of [-.2,.2])for(const k of [-1,1])mk(G.cyl(.018,.018,.42,5),'#5b6b8a',{p:[o,.2,k*.08],r:[-k*.25,0,0],to:g});
 mk(G.cyl(.02,.02,.44,5),'#5b6b8a',{p:[0,.4,0],r:[0,0,PI/2],to:g});
 [-.08,.08].forEach((o,i)=>{const p=new THREE.Group();p.position.set(o,.4,0);g.add(p);for(const k of [-.03,.03])mk(G.cyl(.005,.005,.24,4),'#3b2f3a',{p:[k,-.12,0],to:p,ol:false});mk(G.box(.09,.015,.05),'#ffd166',{p:[0,-.24,0],to:p});A.push(t=>p.rotation.x=Math.sin(t*1.8+i*1.4)*.3)})}
/* 睡眠区的小屋：尖顶、窗里亮着灯，烟囱慢慢冒烟（不能互动，不进登记表） */
function cottage(x,y,z,ry,roof){const g=grp(x,y,z,ry,.78);mk(G.box(.9,.55,.75),'#f3edf8',{p:[0,.275,0],to:g});mk(G.prism(.54,1.04),roof,{p:[0,.8,0],to:g});mk(G.box(.13,.36,.13),'#a59ab8',{p:[.27,1.05,-.12],to:g});
 mk(G.box(.18,.3,.03),'#5b4a7a',{p:[0,.15,.385],to:g,ol:false});for(const a of [-.28,.28])mk(G.box(.16,.14,.03),'',{p:[a,.32,.385],to:g,ol:false,mat:GLOW});for(const a of [-1,1])mk(G.box(.03,.16,.2),'',{p:[a*.455,.32,0],to:g,ol:false,mat:GLOW})}
function lantern(x,y,z){const g=grp(x,y,z);mk(G.cyl(.025,.035,.4,6),'#5b5478',{p:[0,.2,0],to:g});mk(G.sph(.085,10,8),'',{p:[0,.46,0],to:g,mat:GLOW,cast:false});mk(G.cone(.1,.07,8),'#5b5478',{p:[0,.56,0],to:g,ol:false});
 const m=mk(new THREE.CircleGeometry(.5,20).rotateX(-PI/2),'',{p:[0,.014,0],to:g,ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#ffe3a0',transparent:true,opacity:.45,depthWrite:false})});m.userData.noBlock=true} // 脚边一小圈暖光，边是清楚的
function moonOnWater(x,y,z){const m=mk(moonGeo(.36,.004).rotateX(-PI/2),'',{p:[x,y+.03,z],r:[0,-.5,0],ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#fff3b8'})});m.userData.noBlock=true;A.push(t=>{m.position.y=y+.03+Math.sin(t*1.6)*.025;m.scale.set(1+Math.sin(t*1.1)*.04,1,1+Math.cos(t*.9)*.05)})}
function cafeTable(x,y,z,col){const g=grp(x,y,z);mk(G.cyl(.17,.17,.025,14),'#ffffff',{p:[0,.22,0],to:g});mk(G.cyl(.018,.018,.72,6),'#8a8f9c',{p:[0,.36,0],to:g,ol:false});mk(G.cone(.36,.17,8),col,{p:[0,.76,0],to:g});
 for(const k of [0,1,2]){const a=k*2.094+.5;mk(G.cyl(.055,.045,.12,8),'#c98b55',{p:[Math.cos(a)*.27,.06,Math.sin(a)*.27],to:g})}}
function vegBed(B,x,y,z){bk(B,G.box(1,.05,.8),'#c99a6a',x,y+.025,z);[-.3,0,.3].forEach((o,i)=>{bk(B,G.box(.22,.09,.68),'#8a5a32',x+o,y+.07,z);for(let k=-2;k<=2;k++)bk(B,G.sph(.065,7,5),['#7bd389','#5fae4c','#ff8a7a'][i],x+o,y+.15,z+k*.135)})}
