function saloon(x,y,z,ry,c1='#c98b55',c2='#b8723f'){const g=grp(x,y,z,ry);
 mk(G.box(1,.6,.7),c1,{p:[0,.3,0],to:g});mk(G.box(1.06,.95,.06),c2,{p:[0,.475,.37],to:g});
 mk(G.box(.62,.16,.03),'#f6e7c8',{p:[0,.78,.415],to:g});mk(G.box(.22,.3,.03),'#5a3420',{p:[0,.15,.415],to:g,ol:false});
 [-.32,.32].forEach(xx=>mk(G.box(.16,.14,.03),'',{p:[xx,.38,.415],to:g,ol:false,mat:GLOW}));
 mk(G.box(1.06,.04,.32),'#8a5530',{p:[0,.56,.56],to:g});[-.48,.48].forEach(xx=>mk(G.cyl(.025,.025,.56,5),'#8a5530',{p:[xx,.28,.68],to:g}));
 mk(G.cyl(.09,.09,.18,8),'#8a5530',{p:[.62,.09,.5],to:g})}
function tent(x,y,z,ry){const g=grp(x,y,z,ry);mk(G.prism(.46,.85),'#e9874a',{p:[0,.23,0],to:g});
 mk(G.cone(.16,.3,3),'#5a3420',{p:[.43,.12,0],r:[0,0,0],s:[.2,1,1],to:g,ol:false})}
function campfire(x,y,z){const g=grp(x,y,z);
 for(let k=0;k<7;k++){const a=k/7*2*PI;mk(G.dod(.07),'#9a98ab',{p:[Math.cos(a)*.24,.04,Math.sin(a)*.24],to:g,ol:false})}
 [0,1.1,2.2].forEach(a=>mk(G.cyl(.035,.035,.34,5),'#6b4428',{p:[0,.06,0],r:[PI/2,a,0],to:g}));
 const f1=new THREE.Mesh(G.cone(.11,.32,6),new THREE.MeshBasicMaterial({color:'#ff8a2a'})),f2=new THREE.Mesh(G.cone(.06,.2,6),new THREE.MeshBasicMaterial({color:'#ffe36a'}));
 f1.position.y=.2;f2.position.y=.16;g.add(f1,f2);
 const pl=new THREE.PointLight('#ff9a3a',1,3.5);pl.position.y=.5;g.add(pl);
 A.push(t=>{const k=1+Math.sin(t*13)*.12+Math.sin(t*7.3)*.08;f1.scale.set(1,k,1);f2.scale.set(1,2-k,1);pl.intensity=.9+(k-1)*2})}
function fountain(x,y,z){const g=grp(x,y,z),st='#d8d2c8';
 mk(G.cyl(.62,.68,.2,14),st,{p:[0,.1,0],to:g});mk(G.cyl(.54,.54,.04,14),'#5fd0f5',{p:[0,.19,0],to:g,ol:false});
 mk(G.cyl(.07,.09,.45,8),st,{p:[0,.4,0],to:g});mk(G.cyl(.24,.12,.1,10),st,{p:[0,.64,0],to:g});
 particles(46,'#d6f6ff',5,k=>({p:k/46,a:k*2.4,x:0,y:0,z:0}),(d,t,dt)=>{d.p=(d.p+dt*.55)%1;const r=.1+d.p*.42;d.x=x+Math.cos(d.a)*r;d.z=z+Math.sin(d.a)*r;d.y=y+.7+d.p*.5-d.p*d.p*.95},false)}
function ferris(x,y,z){const g=grp(x,y,z),RR=2.5,hc=3.2,fr='#f7f3ea',hy=.12+hc;
 mk(G.box(3.4,.12,1.5),'#d9cfc4',{p:[0,.06,0],to:g});
 for(const sz of [-.42,.42])for(const sx of [-1,1]){const L=Math.hypot(1.4,hc);mk(G.cyl(.07,.08,L,6),fr,{p:[sx*.7,.12+hc/2,sz],r:[0,0,sx*Math.atan2(1.4,hc)],to:g})}
 mk(G.cyl(.09,.09,1.0,10),'#8a8fa8',{p:[0,hy,0],r:[PI/2,0,0],to:g});
 const W=new THREE.Group();W.position.y=hy;g.add(W);
 mk(G.cyl(.24,.24,.5,12),'#ff6b8b',{r:[PI/2,0,0],to:W});
 for(const sz of [-.3,.3]){mk(new THREE.TorusGeometry(RR,.05,6,44),'#ff6b8b',{p:[0,0,sz],to:W,ol:false});mk(new THREE.TorusGeometry(RR*.5,.03,5,30),fr,{p:[0,0,sz],to:W,ol:false})}
 const bA=new THREE.MeshBasicMaterial({color:'#ffe36a'}),bB=new THREE.MeshBasicMaterial({color:'#ff9ad0'});
 for(let k=0;k<12;k++){const a=k/12*2*PI;for(const sz of [-.3,.3])mk(G.box(.035,RR,.035),fr,{p:[Math.cos(a)*RR/2,Math.sin(a)*RR/2,sz],r:[0,0,a-PI/2],to:W,ol:false,cast:false})}
 for(let k=0;k<36;k++){const a=k/36*2*PI;for(const sz of [-.36,.36])mk(G.sph(.045,6,4),'',{p:[Math.cos(a)*RR,Math.sin(a)*RR,sz],to:W,ol:false,cast:false,mat:k%2?bA:bB})}
 A.push(t=>{bA.color.setHSL(.14,1,.6+Math.sin(t*4)*.15);bB.color.setHSL(.92,1,.75-Math.sin(t*4)*.12)});
 const pal=['#ffd166','#4cc9f0','#ff6b8b','#7bd389','#b28dff'],gs=[];
 for(let k=0;k<12;k++){const a=k/12*2*PI,pv=new THREE.Group();pv.position.set(Math.cos(a)*RR,Math.sin(a)*RR,0);W.add(pv);
  mk(G.cyl(.025,.025,.72,6),fr,{r:[PI/2,0,0],to:pv,ol:false});
  const gd=new THREE.Group();pv.add(gd);gs.push(gd);const c=pal[k%5];
  mk(G.cyl(.015,.015,.16,4),'#555',{p:[0,-.08,0],to:gd,ol:false});
  mk(G.box(.32,.28,.3),c,{p:[0,-.3,0],to:gd});mk(G.box(.33,.08,.31),'#ffffff',{p:[0,-.27,0],to:gd,ol:false,cast:false});
  mk(G.cone(.25,.12,4),shade(c,.75),{p:[0,-.1,0],r:[0,PI/4,0],to:gd})}
 A.push((t,dt)=>{W.rotation.z+=dt*.22;for(const gd of gs)gd.rotation.z=-W.rotation.z})}
function booth(x,y,z){const g=grp(x,y,z,.2);mk(G.box(.5,.45,.4),'#fff4e6',{p:[0,.225,0],to:g});
 [-.17,0,.17].forEach((xx,k)=>mk(G.box(.17,.04,.42),k%2?'#ffffff':'#ff6b8b',{p:[xx,.47,.02],to:g,ol:false}));
 mk(G.prism(.3,.56),'#ff6b8b',{p:[0,.6,0],to:g});mk(G.box(.3,.14,.03),'',{p:[0,.3,.21],to:g,ol:false,mat:GLOW})}
function bench(x,y,z,ry){const g=grp(x,y,z,ry);mk(G.box(.42,.04,.14),'#a8743f',{p:[0,.16,0],to:g});mk(G.box(.42,.12,.03),'#a8743f',{p:[0,.26,-.07],to:g});
 [-.17,.17].forEach(xx=>mk(G.box(.03,.16,.12),'#3b3a4a',{p:[xx,.08,0],to:g,ol:false}))}
function lamp(x,y,z){mk(G.cyl(.022,.028,.62,6),'#3b3a4a',{p:[x,y+.31,z]});mk(G.sph(.065,8,6),'',{p:[x,y+.66,z],ol:false,cast:false,mat:GLOW});mk(G.cone(.085,.07,6),'#3b3a4a',{p:[x,y+.74,z]})}
function balloon(r,y,spd,ph,c1,c2){const g=new THREE.Group();CUR.add(g);
 mk(G.ico(.5,1),c1,{s:[1,1.12,1],to:g});mk(G.cone(.32,.42,10),c2,{p:[0,-.62,0],r:[PI,0,0],to:g});
 mk(G.box(.22,.16,.22),'#8a5530',{p:[0,-1,0],to:g});
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>mk(G.cyl(.008,.008,.2,3),'#5a3420',{p:[a*.09,-.83,b*.09],to:g,ol:false,cast:false}));
 A.push(t=>{const a=ph+t*spd;g.position.set(Math.cos(a)*r,y+Math.sin(t*.7+ph)*.25,Math.sin(a)*r);g.rotation.y=t*.2})}
function beachAt(a,isl=0){let best=null,bs=-1e9;for(const [u,v] of CELLS){const c=cell(u,v);if(c.h!==.25||c.water!=null||c.isl!==isl||used.has(key(u,v)))continue;const s=u*Math.cos(a)+v*Math.sin(a);if(s>bs){bs=s;best=[u,v]}}return best}
function lighthouse(x,y,z,ry=0){const g=grp(x,y,z,ry);mk(G.box(.16,.26,.04),'#5a3420',{p:[0,.13,.29],to:g,ol:false}); // 门（正面 +z）
 for(let k=0;k<4;k++){const r0=.3-k*.03,r1=.3-(k+1)*.03;mk(G.cyl(r1,r0,.38,12),k%2?'#ffffff':'#e63946',{p:[0,.19+k*.38,0],to:g})}
 mk(G.cyl(.3,.3,.06,12),'#3b3a4a',{p:[0,1.55,0],to:g});mk(G.cyl(.15,.15,.26,10),'',{p:[0,1.71,0],to:g,ol:false,mat:GLOW});
 mk(G.cone(.22,.26,12),'#e63946',{p:[0,1.97,0],to:g});
 const bg=new THREE.ConeGeometry(.45,3,16,1,true);bg.translate(0,-1.5,0);bg.rotateZ(PI/2);
 const beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:'#fff3a8',transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
 const bp=new THREE.Group();bp.position.y=1.71;g.add(bp);bp.add(beam);A.push((t,dt)=>bp.rotation.y+=dt*.9)}
function tiki(x,y,z,ry){const g=grp(x,y,z,ry);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>mk(G.cyl(.035,.04,.5,5),'#8a5530',{p:[a*.27,.25,b*.27],to:g}));
 mk(G.cone(.6,.45,8),'#dcb45e',{p:[0,.7,0],to:g});mk(G.box(.5,.25,.18),'#a8743f',{p:[0,.13,.18],to:g})}
function chest(x,y,z,ry){const g=grp(x,y,z,ry);mk(G.box(.32,.18,.22),'#8a5530',{p:[0,.09,0],to:g});
 mk(G.box(.32,.07,.22),'#9c6238',{p:[0,.22,-.07],r:[-.7,0,0],to:g});mk(G.box(.04,.19,.23),'#ffd166',{p:[0,.095,0],to:g,ol:false});
 [[-.06,.03],[.05,-.02],[0,.05]].forEach(([a,b])=>mk(G.cyl(.04,.04,.015,8),'',{p:[a,.19,b],to:g,ol:false,mat:GLOW}))}
function umbrella(x,y,z,c){const g=grp(x,y,z,R()*6);mk(G.cyl(.015,.015,.62,5),'#ffffff',{p:[0,.31,0],to:g});
 mk(G.cone(.36,.16,8),c,{p:[0,.64,0],to:g});mk(G.box(.22,.02,.42),c==='#ffd166'?'#4cc9f0':'#ffd166',{p:[.28,.01,.05],to:g,ol:false})}
function dock(u,v){const d=Math.abs(u)>Math.abs(v)?[Math.sign(u),0]:[0,Math.sign(v)],y=.32;
 for(let k=0;k<11;k++){const s=.35+k*.22,px=u+d[0]*s,pz=v+d[1]*s;mk(G.box(d[0]?.17:.6,.05,d[0]?.6:.17),k%2?'#a8743f':'#b9844b',{p:[px,y,pz]})}
 [.9,1.6,2.4].forEach(s=>[-.28,.28].forEach(o=>mk(G.cyl(.04,.04,.9,6),'#7a4a2a',{p:[u+d[0]*s+d[1]*o,y-.35,v+d[1]*s+d[0]*o]})));
 const bx=u+d[0]*2.2+d[1]*.6,bz=v+d[1]*2.2+d[0]*.6,b=grp(bx,.12,bz,d[0]?0:PI/2);
 mk(G.box(.3,.12,.62),'#c9733f',{p:[0,0,0],to:b});mk(G.box(.24,.04,.54),'#8a4a2a',{p:[0,.05,0],to:b,ol:false});
 A.push(t=>{b.position.y=.12+Math.sin(t*1.6+1)*.03;b.rotation.z=Math.sin(t*1.3)*.05})}
function sailboat(r,y,spd=.11,ph=1.2,line=false){const g=new THREE.Group();CUR.add(g);
 mk(G.box(.36,.18,.9),'#ffffff',{p:[0,.06,0],to:g});mk(G.box(.37,.05,.91),'#e63946',{p:[0,.02,0],to:g,ol:false});
 mk(G.cone(.18,.3,4),'#ffffff',{p:[0,.06,.58],r:[PI/2,0,PI/4],s:[1,1,.55],to:g});
 mk(G.cyl(.02,.02,1.05,5),'#7a4a2a',{p:[0,.65,.05],to:g});
 mk(G.cone(.42,.85,3),'#fffaf0',{p:[0,.6,-.05],s:[.12,1,1],to:g});mk(G.cone(.24,.55,3),'#ffd166',{p:[0,.45,.35],s:[.12,1,1],r:[0,PI,0],to:g});
 A.push(t=>{if(line){const q=t*.06+.5,dir=Math.cos(q);g.position.set(Math.sin(q)*6.2,y+Math.sin(t*1.7)*.04,7.4);g.rotation.set(Math.sin(t*1.3)*.05,dir>0?PI/2:-PI/2,Math.sin(t*1.1)*.06);return}const a=t*spd+ph;g.position.set(Math.cos(a)*r,y+Math.sin(t*1.7)*.04,Math.sin(a)*r);g.rotation.set(Math.sin(t*1.3)*.05,-a,Math.sin(t*1.1)*.06)})}
function gulls(){for(let k=0;k<2;k++){const g=new THREE.Group();CUR.add(g);mk(G.box(.06,.06,.22),'#ffffff',{to:g});
 const wl=new THREE.Group(),wr=new THREE.Group();g.add(wl,wr);mk(G.box(.3,.02,.1),'#ffffff',{p:[-.15,0,0],to:wl});mk(G.box(.3,.02,.1),'#ffffff',{p:[.15,0,0],to:wr});
 A.push(t=>{const a=t*(.35+k*.1)+k*3;g.position.set(Math.cos(a)*(2.6+k),3.4+k*.6+Math.sin(t*1.4)*.2,Math.sin(a)*(2.6+k));g.rotation.y=-a;const f=Math.sin(t*9+k)*.5;wl.rotation.z=-f;wr.rotation.z=f})}}

function waterTower(x,y,z){const g=grp(x,y,z,.3);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>mk(G.cyl(.03,.035,.86,5),'#7a4a2a',{p:[a*.2,.43,b*.2],to:g}));
 mk(G.box(.6,.04,.6),'#8a5530',{p:[0,.86,0],to:g});mk(G.cyl(.32,.32,.45,10),'#b07642',{p:[0,1.1,0],to:g});
 [.96,1.24].forEach(h=>mk(G.cyl(.33,.33,.04,10),'#5a3420',{p:[0,h,0],to:g,ol:false}));mk(G.cone(.38,.26,10),'#7b3b2b',{p:[0,1.46,0],to:g})}
function palm(x,y,z,s){const g=grp(x,y,z,R()*6,s);let px=0,py=0;
 for(let k=0;k<5;k++){mk(G.cyl(.07-k*.006,.085-k*.006,.26,6),k%2?'#a8743f':'#bf8a4f',{p:[px,py+.13,0],r:[0,0,-k*.06],to:g});py+=.24;px+=k*.035}
 const t=new THREE.Group();t.position.set(px,py+.02,0);g.add(t);
 for(let k=0;k<6;k++){const p=new THREE.Group();p.rotation.y=k*PI/3;t.add(p);mk(G.box(.62,.03,.17),k%2?'#3fae5a':'#4cc265',{p:[.3,-.08,0],r:[0,0,-.38],to:p})}
 mk(G.sph(.06,8,6),'#7a4a2a',{p:[.06,-.06,.05],to:t});mk(G.sph(.06,8,6),'#7a4a2a',{p:[-.04,-.07,-.06],to:t});sway(g,.03)}
function cactus(x,y,z,s){const g=grp(x,y,z,R()*6,s),c='#5fb15a';
 mk(G.cyl(.13,.14,.8,8),c,{p:[0,.4,0],to:g});mk(G.sph(.13,10,6),c,{p:[0,.8,0],to:g});
 const arm=(sd,h)=>{mk(G.cyl(.065,.065,.22,7),c,{p:[sd*.22,h,0],r:[0,0,PI/2],to:g});mk(G.cyl(.065,.065,.3,7),c,{p:[sd*.32,h+.15,0],to:g});mk(G.sph(.065,8,6),c,{p:[sd*.32,h+.3,0],to:g})};
 arm(1,.32);if(R()<.7)arm(-1,.45);if(R()<.6)mk(G.sph(.06,8,6),'#ff7aa8',{p:[0,.94,0],to:g})}
function flag(x,y,z,col){const g=grp(x,y,z);mk(G.cyl(.02,.02,.75,5),'#e8e4dc',{p:[0,.375,0],to:g});
 const pv=new THREE.Group();pv.position.set(0,.64,0);g.add(pv);mk(G.box(.3,.17,.02),col,{p:[.16,0,0],to:pv});A.push(t=>pv.rotation.y=Math.sin(t*3)*.3)}
function barn(x,y,z,ry){const g=grp(x,y,z,ry);
 mk(G.box(1.1,.72,.84),'#d9483b',{p:[0,.36,0],to:g});mk(G.prism(.6,1.24),'#7a3b3b',{p:[0,1.02,0],to:g});
 mk(G.box(.44,.5,.03),'#f4efe6',{p:[0,.25,.43],to:g});mk(G.box(.34,.42,.035),'#b5372d',{p:[0,.25,.437],to:g,ol:false});
 [.75,-.75].forEach(r=>mk(G.box(.035,.5,.04),'#f4efe6',{p:[0,.25,.45],r:[0,0,r],to:g,ol:false}));
 [-.42,.42].forEach(xx=>mk(G.box(.14,.14,.03),'#f4efe6',{p:[xx,.5,.43],to:g,ol:false}))}
function hay(x,y,z,ry){mk(G.cyl(.17,.17,.3,10),'#f2c94c',{p:[x,y+.17,z],r:[0,ry,PI/2]})}
function windmill(x,y,z,ry){const g=grp(x,y,z,ry);
 mk(G.cyl(.2,.34,1.3,8),'#f4ead7',{p:[0,.65,0],to:g});mk(G.cone(.3,.4,8),'#d9483b',{p:[0,1.5,0],to:g});
 mk(G.box(.16,.26,.03),'#7a4a2a',{p:[0,.13,.33],to:g,ol:false});mk(G.box(.12,.12,.03),'#7a4a2a',{p:[0,.8,.27],to:g,ol:false});
 const hub=new THREE.Group();hub.position.set(0,1.18,.3);g.add(hub);mk(G.sph(.07),'#7a4a2a',{to:hub});
 for(let k=0;k<4;k++){const p=new THREE.Group();p.rotation.z=k*PI/2;hub.add(p);mk(G.box(.05,.82,.02),'#7a4a2a',{p:[0,.43,0],to:p});mk(G.box(.2,.6,.015),'#fff8ea',{p:[.11,.5,-.012],to:p})}
 A.push((t,dt)=>hub.rotation.z+=dt*1.3)}
function sheep(x,y,z,s=1){const g=grp(x,y,z,0,s),dk='#3b2f3a',ph=R()*6;
 mk(G.ico(.2,1),'#fbfbf7',{p:[0,.3,0],s:[1.3,1,1],to:g});mk(G.box(.14,.15,.15),dk,{p:[.28,.36,0],to:g});
 [[.12,.08],[.12,-.08],[-.12,.08],[-.12,-.08]].forEach(([a,b])=>mk(G.cyl(.03,.03,.16,5),dk,{p:[a,.08,b],to:g}));
 A.push(t=>{const a=t*.3+ph,vx=-Math.sin(a)*.3,vz=Math.cos(a)*.22;g.position.set(x+Math.cos(a)*.3,y+Math.abs(Math.sin(t*5+ph))*.03,z+Math.sin(a)*.22);g.rotation.y=Math.atan2(-vz,vx)})}
/* 大象：头朝本地 +x。只造模型，返回各部件，走路 / 甩鼻子 / 扇耳朵由调用方驱动（发展峡谷水池边那群） */
function elephant(x,y,z,s=1,col='#a7adc2'){const g=grp(x,y,z,0,s),dk='#2a2a38',pk='#f2a9b8',ears=[],legs=[],trunk=[];
 mk(G.sph(.22,14,10),col,{p:[0,.44,0],s:[1.38,1,1],to:g});                          // 身子
 mk(G.sph(.155,14,10),col,{p:[.29,.55,0],to:g});                                     // 头
 [-1,1].forEach(k=>{const e=new THREE.Group();e.position.set(.25,.57,k*.13);g.add(e);ears.push(e);e.userData.k=k;
  mk(G.sph(.14,12,8),col,{p:[-.02,0,k*.05],s:[.85,1,.22],to:e});mk(G.sph(.1,10,6),pk,{p:[0,-.01,k*.075],s:[.75,.85,.12],to:e,ol:false,cast:false}); // 大耳朵 + 粉色里子
  mk(G.sph(.017,6,4),dk,{p:[.415,.6,k*.075],to:g,ol:false,cast:false});              // 眼睛
  mk(G.cone(.022,.11,6),'#fffaf0',{p:[.43,.47,k*.06],r:[0,0,-2.2],to:g})});           // 小象牙
 let par=g,len=[.1,.09,.08,.07];len.forEach((l,i)=>{const t=new THREE.Group();if(i===0)t.position.set(.42,.52,0);else t.position.set(0,-len[i-1],0);par.add(t);par=t;trunk.push(t);
  mk(G.cyl(.04-i*.006,.044-i*.006,l+.01,8),col,{p:[0,-l/2,0],to:t})});              // 鼻子：4 节，一节套一节，可以卷
 [[.15,.11],[.15,-.11],[-.15,.11],[-.15,-.11]].forEach(([a,b],i)=>{const l=new THREE.Group();l.position.set(a,.3,b);g.add(l);legs.push(l);
  mk(G.cyl(.06,.065,.3,8),col,{p:[0,-.15,0],to:l});mk(G.cyl(.068,.068,.03,8),'#e9e4d8',{p:[0,-.29,0],to:l,ol:false})}); // 腿 + 浅色脚底
 const tail=new THREE.Group();tail.position.set(-.3,.46,0);g.add(tail);mk(G.cyl(.012,.012,.16,5),col,{p:[0,-.08,0],to:tail,ol:false});mk(G.sph(.025,6,4),dk,{p:[0,-.17,0],to:tail,ol:false});
 tail.rotation.z=-.35;return{g,legs,trunk,ears,tail}}
/* 码头「叫船」牌：木桩 + 蓝白牌子（画一只小船） */
function boatSign(x,y,z,ry=0){const g=grp(x,y,z,ry);
 mk(G.cyl(.025,.03,.5,6),'#7a4a2a',{p:[0,.25,0],to:g});
 mk(G.box(.34,.22,.04),'#ffffff',{p:[0,.5,0],to:g});mk(G.box(.3,.18,.01),'#4cc9f0',{p:[0,.5,.022],to:g,ol:false});
 mk(G.box(.16,.04,.01),'#ffffff',{p:[0,.46,.03],to:g,ol:false});mk(G.box(.012,.09,.01),'#ffffff',{p:[0,.52,.03],to:g,ol:false});
 mk(G.box(.05,.06,.01),'#ffd166',{p:[.03,.53,.032],to:g,ol:false});
 return g}
