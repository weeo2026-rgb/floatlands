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
function cafe(x,y,z,ry,acc){const g=grp(x,y,z,ry);
 mk(G.box(.66,.4,.5),'#fbeedd',{p:[0,.2,-.1],to:g});mk(G.prism(.32,.7),acc,{p:[0,.56,-.1],to:g});
 mk(G.box(.4,.2,.02),'',{p:[-.08,.17,.156],to:g,ol:false,mat:GLOW});mk(G.box(.12,.24,.02),'#6b4428',{p:[.22,.12,.156],to:g,ol:false});
 for(let k=0;k<5;k++)mk(G.box(.13,.02,.2),k%2?'#ffffff':acc,{p:[-.26+k*.13,.33,.24],r:[.45,0,0],to:g,ol:false});
 [[-.18,.38],[.18,.4]].forEach(([a,b])=>{mk(G.cyl(.06,.06,.015,10),'#ffffff',{p:[a,.13,b],to:g});mk(G.cyl(.01,.01,.13,4),'#4a4f5c',{p:[a,.065,b],to:g,ol:false});
  mk(G.cyl(.01,.01,.36,4),'#ffffff',{p:[a,.2,b],to:g,ol:false});mk(G.cone(.16,.08,8),acc,{p:[a,.4,b],to:g});
  [-.09,.09].forEach(o=>mk(G.box(.05,.06,.05),'#c98b55',{p:[a+o,.03,b],to:g,ol:false}))});
 mk(G.box(.14,.12,.03),acc,{p:[.3,.4,.17],r:[0,PI/2,0],to:g})}
function church(x,y,z,ry){const g=grp(x,y,z,ry),st='#eadbbf';
 mk(G.box(.5,.55,.8),st,{p:[0,.275,-.05],to:g});mk(G.prism(.3,.82),'#7a5f6b',{p:[0,.7,-.05],r:[0,PI/2,0],to:g});
 mk(G.box(.3,1.1,.3),st,{p:[0,.55,.42],to:g});mk(G.box(.33,.05,.33),'#d4c09e',{p:[0,1.1,.42],to:g});
 mk(G.box(.24,.26,.24),st,{p:[0,1.26,.42],to:g});[[0,.13],[0,-.13],[.13,0],[-.13,0]].forEach(([a,b])=>mk(G.box(a?.01:.08,.14,a?.08:.01),'#4a3a5a',{p:[a,1.28,.42+b],to:g,ol:false}));
 mk(G.cone(.2,.55,4),'#7a5f6b',{p:[0,1.66,.42],r:[0,PI/4,0],to:g});mk(G.box(.015,.14,.015),'#ffd166',{p:[0,2,.42],to:g,ol:false});mk(G.box(.08,.015,.015),'#ffd166',{p:[0,2.02,.42],to:g,ol:false});
 mk(G.cyl(.07,.07,.02,12),'#9fd6f0',{p:[0,.8,.575],r:[PI/2,0,0],to:g,ol:false});mk(G.box(.12,.2,.02),'#6b4428',{p:[0,.1,.575],to:g,ol:false});
 [-.1,.05,.2,.35].forEach(zz=>[-.256,.256].forEach(xx=>mk(G.box(.012,.18,.07),'#9fd6f0',{p:[xx,.32,-zz],to:g,ol:false})))}
function oldHall(x,y,z,ry){const g=grp(x,y,z,ry),st='#efe3cc';
 mk(G.box(.8,.12,.66),'#d9c9a8',{p:[0,.06,0],to:g});mk(G.box(.74,.5,.5),st,{p:[0,.37,-.04],to:g});
 [-.3,-.1,.1,.3].forEach(xx=>mk(G.cyl(.03,.035,.42,8),'#ffffff',{p:[xx,.33,.27],to:g}));
 mk(G.box(.78,.06,.18),'#e2d5c3',{p:[0,.57,.25],to:g});mk(G.prism(.13,.8),'#e2d5c3',{p:[0,.665,.25],to:g});
 mk(G.box(.78,.05,.54),'#e2d5c3',{p:[0,.645,-.04],to:g});mk(G.cyl(.16,.18,.12,12),st,{p:[0,.73,-.06],to:g});mk(new THREE.SphereGeometry(.17,12,8,0,2*PI,0,PI/2),'#5f9e8f',{p:[0,.79,-.06],to:g});
 mk(G.box(.14,.24,.02),'#6b4428',{p:[0,.24,.21],to:g,ol:false})}

/* 健身房（生活锚点 Live）：蓝黄配色，屋顶一只大哑铃慢慢转，正面 GYM 招牌。一格大小，正面朝 +z（ry 转向） */
function gym(x,y,z,ry=0){const g=grp(x,y,z,ry),BL='#2f6fd6',BD='#1f4fa8',YE='#ffc93c';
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
