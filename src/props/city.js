/* ---------- 现代都市建筑 ---------- */
const FH=.28,FRAME='#f4f6f8',DKG='#3f5a78';
const loc=(x,z,ry,dx,dz)=>[x+Math.cos(ry)*dx+Math.sin(ry)*dz,z-Math.sin(ry)*dx+Math.cos(ry)*dz];
const BLINK=new THREE.MeshBasicMaterial({color:'#ff3b3b'});
function roofKit(B,x,y,z,w,d,k){ // 屋顶设备：空调外机 / 水箱 / 太阳能板 / 屋顶花园
 if(k===0){bk(B,G.box(.14,.08,.12),'#c9cdd4',x-w*.22,y+.04,z+d*.18);bk(B,G.box(.14,.08,.12),'#c9cdd4',x-w*.22,y+.04,z-d*.05);bk(B,G.cyl(.08,.08,.16,10),'#b9bec7',x+w*.2,y+.08,z-d*.2)}
 else if(k===1){for(let a=0;a<2;a++)for(let b=0;b<2;b++)bk(B,G.box(.22,.02,.15),'#2e4a7a',x-.13+a*.26,y+.06,z-.1+b*.2,0,[1,1,1],-.45)}
 else{bk(B,G.box(w*.8,.05,d*.8),'#5fae5b',x,y+.025,z);bk(B,G.ico(.09,0),'#4c9f4c',x+w*.2,y+.12,z-d*.15);bk(B,G.ico(.07,0),'#6cc35a',x-w*.18,y+.1,z+d*.12)}}
function glassTower(B,x,y,z,o){const h=o.fl*FH,w=o.w,d=o.d||o.w;
 if(o.cyl){mk(G.cyl(w/2,w/2,h,18),o.glass,{p:[x,y+h/2,z]});for(let f=1;f<o.fl;f++)bk(B,G.cyl(w/2+.012,w/2+.012,.022,18),FRAME,x,y+f*FH,z);
  for(let k=0;k<8;k++){const a=k/8*2*PI;bk(B,G.box(.016,h,.016),FRAME,x+Math.cos(a)*w/2,y+h/2,z+Math.sin(a)*w/2)}}
 else{mk(G.box(w,h,d),o.glass,{p:[x,y+h/2,z]});for(let f=1;f<o.fl;f++)bk(B,G.box(w+.012,.022,d+.012),FRAME,x,y+f*FH,z);
  for(const f of [-.5,-.17,.17,.5]){bk(B,G.box(.016,h,.016),FRAME,x+f*w,y+h/2,z+d/2);bk(B,G.box(.016,h,.016),FRAME,x+f*w,y+h/2,z-d/2);bk(B,G.box(.016,h,.016),FRAME,x+w/2,y+h/2,z+f*d);bk(B,G.box(.016,h,.016),FRAME,x-w/2,y+h/2,z+f*d)}}
 bk(B,o.cyl?G.cyl(w/2+.03,w/2+.03,.05,18):G.box(w+.04,.05,d+.04),FRAME,x,y+h+.025,z);
 const t=y+h+.05;
 if(o.crown==='spire'){mk(G.box(w*.7,.4,d*.7),FRAME,{p:[x,t+.2,z]});mk(G.box(w*.45,.3,d*.45),o.glass,{p:[x,t+.55,z]});mk(G.cone(.08,.9,6),'#e8ecf2',{p:[x,t+1.15,z]});mk(G.sph(.035,6,4),'',{p:[x,t+1.62,z],ol:false,mat:BLINK})}
 else if(o.crown==='helipad'){bk(B,G.cyl(Math.min(w,d)*.42,Math.min(w,d)*.42,.03,16),'#3d4459',x,t+.015,z);bk(B,G.box(.03,.01,.16),'#ffffff',x-.05,t+.035,z);bk(B,G.box(.03,.01,.16),'#ffffff',x+.05,t+.035,z);bk(B,G.box(.1,.01,.03),'#ffffff',x,t+.035,z)}
 else if(o.crown==='antenna'){roofKit(B,x,t,z,w,d,0);mk(G.cyl(.012,.018,.7,5),'#c9cdd4',{p:[x+w*.2,t+.35,z+d*.2]});mk(G.sph(.03,6,4),'',{p:[x+w*.2,t+.72,z+d*.2],ol:false,mat:BLINK})}
 else{mk(G.box(w*.64,.5,d*.64),o.glass,{p:[x,t+.25,z]});bk(B,G.box(w*.64+.03,.04,d*.64+.03),FRAME,x,t+.5,z);roofKit(B,x,t+.52,z,w*.6,d*.6,1)}}
function stepped(B,x,y,z,o){const tiers=[[.82,Math.ceil(o.fl*.45)],[.62,Math.ceil(o.fl*.33)],[.42,Math.ceil(o.fl*.22)]];let yy=y;
 tiers.forEach(([w,f],k)=>{const h=f*FH;mk(G.box(w,h,w),k===1?'#f2f4f7':o.glass,{p:[x,yy+h/2,z]});
  for(let q=1;q<f;q++)bk(B,G.box(w+.012,.022,w+.012),k===1?'#9fb8d6':FRAME,x,yy+q*FH,z);
  yy+=h;bk(B,G.box(w+.04,.05,w+.04),FRAME,x,yy+.025,z);if(k<2)roofKit(B,x+w*.32,yy+.05,z+w*.32,.2,.2,2);yy+=.05});
 mk(G.cyl(.01,.015,.5,5),'#c9cdd4',{p:[x,yy+.25,z]});mk(G.sph(.03,6,4),'',{p:[x,yy+.52,z],ol:false,mat:BLINK})}
function slab(B,x,y,z,ry,o){const h=o.fl*FH+.04,w=o.w,d=o.d;
 mk(G.box(w,h,d),o.wall,{p:[x,y+h/2,z],r:[0,ry,0]});
 for(let f=0;f<o.fl;f++){bk(B,G.box(w+.006,.11,d+.006),DKG,x,y+f*FH+.16,z,ry);if(f>0){const [bx,bz]=loc(x,z,ry,0,d/2+.045);bk(B,G.box(w*.86,.025,.09),'#ffffff',bx,y+f*FH+.07,bz,ry);const [gx,gz]=loc(x,z,ry,0,d/2+.088);bk(B,G.box(w*.86,.07,.008),'#bfe2f2',gx,y+f*FH+.11,gz,ry)}}
 bk(B,G.box(w+.03,.05,d+.03),shade(o.wall,.85),x,y+h+.025,z,ry);roofKit(B,x,y+h+.05,z,w,d,0)}
function office(B,x,y,z,ry,o){const h=o.fl*FH+.04,w=o.w,d=o.d;
 mk(G.box(w,h,d),o.wall,{p:[x,y+h/2,z],r:[0,ry,0]});
 for(let f=0;f<o.fl;f++)bk(B,G.box(w+.006,.15,d+.006),'#89b6d6',x,y+f*FH+.15,z,ry);
 for(let k=0;k<7;k++){const dx=-w/2+.04+k*(w-.08)/6;for(const s of [1,-1]){const [fx,fz]=loc(x,z,ry,dx,s*(d/2+.02));bk(B,G.box(.022,h,.05),'#f4f6f8',fx,y+h/2,fz,ry)}}
 bk(B,G.box(w+.03,.05,d+.03),'#f4f6f8',x,y+h+.025,z,ry);roofKit(B,x,y+h+.05,z,w,d,2)}
function lowrise(B,x,y,z,ry,o){const h=o.fl*FH+.06,w=o.w,d=o.d;
 mk(G.box(w,h,d),o.wall,{p:[x,y+h/2,z],r:[0,ry,0]});
 const [sx,sz]=loc(x,z,ry,0,d/2+.006);bk(B,G.box(w*.82,.17,.012),'#ffe6a8',sx,y+.12,sz,ry);
 const [ax,az]=loc(x,z,ry,0,d/2+.02);bk(B,G.box(w*.9,.06,.03),o.acc,ax,y+.25,az,ry);
 for(let f=1;f<o.fl;f++)bk(B,G.box(w+.006,.1,d+.006),DKG,x,y+f*FH+.16,z,ry);
 bk(B,G.box(w+.03,.05,d+.03),shade(o.wall,.85),x,y+h+.025,z,ry);roofKit(B,x,y+h+.05,z,w,d,o.roof)}
function lamp2(x,y,z,ry){const g=grp(x,y,z,ry);mk(G.cyl(.018,.024,.8,6),'#4a4f5c',{p:[0,.4,0],to:g});mk(G.box(.22,.025,.04),'#4a4f5c',{p:[.1,.79,0],to:g,ol:false});mk(G.box(.08,.02,.05),'',{p:[.19,.775,0],to:g,ol:false,mat:GLOW})}
function cars(RU,RV){const C=['#ffc83d','#ffffff','#ff5a5f','#3a86ff','#2b2d3a','#ffc83d','#7bd389'];let n=0;
 const mkCar=col=>{const g=new THREE.Group();CUR.add(g);mk(G.box(.18,.08,.34),col,{p:[0,.07,0],to:g});mk(G.box(.15,.07,.18),'#2f3d55',{p:[0,.14,-.02],to:g});
  [[-.08,.11],[.08,.11],[-.08,-.11],[.08,-.11]].forEach(([a,b])=>mk(G.cyl(.035,.035,.03,8),'#222',{p:[a,.035,b],r:[0,0,PI/2],to:g,ol:false,cast:false}));return g};
 const lanes=[];RU.forEach(r=>{lanes.push([r,'z',1,.17],[r,'z',-1,-.17])});RV.forEach(r=>{lanes.push([r,'x',1,-.17],[r,'x',-1,.17])});
 lanes.forEach(([r,ax,dir,off],li)=>{for(let k=0;k<2;k++){const g=mkCar(C[n++%C.length]),ph=R()*12,sp=.55+R()*.25;
  A.push(t=>{const s=((t*sp+ph+k*6)%12)-6,p=s*dir,sc=Math.max(0,Math.min(1,(5.9-Math.abs(s))*3));g.scale.setScalar(sc);
   if(ax==='z'){g.position.set(r+off,.25,p);g.rotation.y=dir>0?0:PI}else{g.position.set(p,.25,r+off);g.rotation.y=dir>0?PI/2:-PI/2}})}})}
function heli(){const g=new THREE.Group();CUR.add(g);
 mk(G.sph(.16,12,8),'#ff5a5f',{s:[1,.85,1.3],to:g});mk(G.box(.05,.05,.5),'#ff5a5f',{p:[0,.02,-.4],to:g});mk(G.box(.02,.14,.08),'#ff5a5f',{p:[0,.08,-.64],to:g});
 mk(G.sph(.1,10,8),'#2f3d55',{p:[0,.04,.1],s:[1,.8,1],to:g,ol:false});
 [-.1,.1].forEach(a=>mk(G.box(.02,.02,.36),'#3b3a4a',{p:[a,-.15,0],to:g,ol:false}));
 const rot=new THREE.Group();rot.position.y=.18;g.add(rot);mk(G.box(.9,.012,.05),'#3b3a4a',{to:rot,ol:false});mk(G.box(.05,.012,.9),'#3b3a4a',{to:rot,ol:false});
 A.push((t,dt)=>{const a=t*.25;g.position.set(Math.cos(a)*4.2,6+Math.sin(t*.9)*.2,Math.sin(a)*4.2);g.rotation.y=-a;g.rotation.z=.12;rot.rotation.y+=dt*22})}

