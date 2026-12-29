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
/* 灯塔（门朝正面 +z）。aim=[x,z]：正念海岛用，光平时慢慢扫一圈，扫完就停下来指着那个点一会儿。
   g.userData.light：lock＝一直指着 aim；look=[x,z]＝临时改照别处；breath＝0~1 随呼吸明暗（null＝不管） */
function lighthouse(x,y,z,ry=0,s=1,aim){const g=grp(x,y,z,ry,s);mk(G.box(.16,.26,.04),'#5a3420',{p:[0,.13,.29],to:g,ol:false}); // 门（正面 +z）
 for(let k=0;k<4;k++){const r0=.3-k*.03,r1=.3-(k+1)*.03;mk(G.cyl(r1,r0,.38,12),k%2?'#ffffff':'#e63946',{p:[0,.19+k*.38,0],to:g})}
 const top=aim?.44:.3;mk(G.cyl(top,aim?.3:.3,.06,aim?16:12),'#3b3a4a',{p:[0,1.55,0],to:g});mk(G.cyl(.15,.15,.26,10),'',{p:[0,1.71,0],to:g,ol:false,mat:GLOW});
 mk(G.cone(.22,.26,12),'#e63946',{p:[0,1.97,0],to:g});
 const bg=new THREE.ConeGeometry(.45,3,16,1,true);bg.translate(0,-1.5,0);bg.rotateZ(PI/2);
 const beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:'#fff3a8',transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
 const bp=new THREE.Group();bp.position.y=1.71;g.add(bp);bp.add(beam);beam.raycast=()=>{}; // 光柱不挡点击
 if(!aim){A.push((t,dt)=>bp.rotation.y+=dt*.9);return g}
 const halo=mk(G.sph(.24,14,10),'',{p:[0,1.71,0],to:g,ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#ffe88a',transparent:true,opacity:.4,depthWrite:false})});halo.raycast=()=>{};
 beam.material=new THREE.MeshBasicMaterial({color:'#ffe98a',transparent:true,opacity:.3,depthWrite:false}); // 平涂的淡黄光：不用叠亮，免得把人和宝箱照成一片白
 const L=g.userData.light={aim,lock:false,look:null,breath:null},fix=a=>Math.atan2(Math.sin(a),Math.cos(a));let hold=5,turn=0,e=1,first=true;
 A.push((t,dt)=>{dt=Math.min(dt||0,.05);const p=L.look||L.aim,on=L.lock||!!L.look||hold>0,dx=p[0]-x,dz=p[1]-z,D=Math.hypot(dx,dz),h=1.71*s,want=Math.atan2(-dz,dx)-ry;
  if(first){first=false;bp.rotation.y=want}
  if(on){bp.rotation.y+=fix(want-bp.rotation.y)*Math.min(1,dt*2.5);if(!L.lock&&!L.look&&(hold-=dt)<=0)turn=0}
  else{bp.rotation.y+=dt*.8;if((turn+=dt*.8)>PI*2)hold=6}
  e+=((on?1:0)-e)*Math.min(1,dt*2);const len=Math.hypot(D,h)/s/3;
  beam.rotation.z=-Math.atan2(h,D)*e;beam.scale.set(1+(len-1)*e,1+.25*e,1+.25*e);
  const b=L.breath;beam.material.opacity=b==null?.26+.08*e:.06+.4*b;halo.scale.setScalar(b==null?1+Math.sin(t*2)*.05:.7+b*1.1)});
 return g}
function tiki(x,y,z,ry){const g=grp(x,y,z,ry);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>mk(G.cyl(.035,.04,.5,5),'#8a5530',{p:[a*.27,.25,b*.27],to:g}));
 mk(G.cone(.6,.45,8),'#dcb45e',{p:[0,.7,0],to:g});mk(G.box(.5,.25,.18),'#a8743f',{p:[0,.13,.18],to:g})}
function chest(x,y,z,ry){const g=grp(x,y,z,ry);mk(G.box(.32,.18,.22),'#8a5530',{p:[0,.09,0],to:g});
 mk(G.box(.32,.07,.22),'#9c6238',{p:[0,.22,-.07],r:[-.7,0,0],to:g});mk(G.box(.04,.19,.23),'#ffd166',{p:[0,.095,0],to:g,ol:false});
 [[-.06,.03],[.05,-.02],[0,.05]].forEach(([a,b])=>mk(G.cyl(.04,.04,.015,8),'',{p:[a,.19,b],to:g,ol:false,mat:GLOW}))}
function umbrella(x,y,z,c,ry=R()*6){const g=grp(x,y,z,ry);mk(G.cyl(.015,.015,.62,5),'#ffffff',{p:[0,.31,0],to:g});
 mk(G.cone(.36,.16,8),c,{p:[0,.64,0],to:g});mk(G.box(.22,.02,.42),c==='#ffd166'?'#4cc9f0':'#ffd166',{p:[.28,.01,.05],to:g,ol:false})}
// 码头：默认从海滩格 (u,v) 朝外伸；o={d:[方向], n:几块板, boat:[小船 x,z]} 可以自己定
function dock(u,v,o={}){const d=o.d||(Math.abs(u)>Math.abs(v)?[Math.sign(u),0]:[0,Math.sign(v)]),y=.32,n=o.n||11;
 for(let k=0;k<n;k++){const s=.35+k*.22,px=u+d[0]*s,pz=v+d[1]*s;mk(G.box(d[0]?.17:.6,.05,d[0]?.6:.17),k%2?'#a8743f':'#b9844b',{p:[px,y,pz]})}
 (o.n?[.9,.35+(n-1)*.22]:[.9,1.6,2.4]).forEach(s=>[-.28,.28].forEach(o=>mk(G.cyl(.04,.04,.9,6),'#7a4a2a',{p:[u+d[0]*s+d[1]*o,y-.35,v+d[1]*s+d[0]*o]})));
 const [bx,bz]=o.boat||[u+d[0]*2.2+d[1]*.6,v+d[1]*2.2+d[0]*.6],b=grp(bx,.12,bz,d[0]?0:PI/2);
 mk(G.box(.3,.12,.62),'#c9733f',{p:[0,0,0],to:b});mk(G.box(.24,.04,.54),'#8a4a2a',{p:[0,.05,0],to:b,ol:false});
 A.push(t=>{b.position.y=.12+Math.sin(t*1.6+1)*.03;b.rotation.z=Math.sin(t*1.3)*.05})}
function sailboat(r,y,spd=.11,ph=1.2,line=false,cx=0,cz=0){const g=new THREE.Group();CUR.add(g);
 mk(G.box(.36,.18,.9),'#ffffff',{p:[0,.06,0],to:g});mk(G.box(.37,.05,.91),'#e63946',{p:[0,.02,0],to:g,ol:false});
 mk(G.cone(.18,.3,4),'#ffffff',{p:[0,.06,.58],r:[PI/2,0,PI/4],s:[1,1,.55],to:g});
 mk(G.cyl(.02,.02,1.05,5),'#7a4a2a',{p:[0,.65,.05],to:g});
 mk(G.cone(.42,.85,3),'#fffaf0',{p:[0,.6,-.05],s:[.12,1,1],to:g});mk(G.cone(.24,.55,3),'#ffd166',{p:[0,.45,.35],s:[.12,1,1],r:[0,PI,0],to:g});
 A.push(t=>{if(line){const q=t*.06+.5,dir=Math.cos(q);g.position.set(Math.sin(q)*6.2,y+Math.sin(t*1.7)*.04,7.4);g.rotation.set(Math.sin(t*1.3)*.05,dir>0?PI/2:-PI/2,Math.sin(t*1.1)*.06);return}const a=t*spd+ph;g.position.set(cx+Math.cos(a)*r,y+Math.sin(t*1.7)*.04,cz+Math.sin(a)*r);g.rotation.set(Math.sin(t*1.3)*.05,-a,Math.sin(t*1.1)*.06)})}
function gulls(){for(let k=0;k<2;k++){const g=new THREE.Group();CUR.add(g);mk(G.box(.06,.06,.22),'#ffffff',{to:g});
 const wl=new THREE.Group(),wr=new THREE.Group();g.add(wl,wr);mk(G.box(.3,.02,.1),'#ffffff',{p:[-.15,0,0],to:wl});mk(G.box(.3,.02,.1),'#ffffff',{p:[.15,0,0],to:wr});g.traverse(m=>m.raycast=()=>{}); // 飞过时不挡点击

 A.push(t=>{const a=t*(.35+k*.1)+k*3;g.position.set(Math.cos(a)*(2.6+k),3.4+k*.6+Math.sin(t*1.4)*.2,Math.sin(a)*(2.6+k));g.rotation.y=-a;const f=Math.sin(t*9+k)*.5;wl.rotation.z=-f;wr.rotation.z=f})}}

function waterTower(x,y,z){const g=grp(x,y,z,.3);
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>mk(G.cyl(.03,.035,.86,5),'#7a4a2a',{p:[a*.2,.43,b*.2],to:g}));
 mk(G.box(.6,.04,.6),'#8a5530',{p:[0,.86,0],to:g});mk(G.cyl(.32,.32,.45,10),'#b07642',{p:[0,1.1,0],to:g});
 [.96,1.24].forEach(h=>mk(G.cyl(.33,.33,.04,10),'#5a3420',{p:[0,h,0],to:g,ol:false}));mk(G.cone(.38,.26,10),'#7b3b2b',{p:[0,1.46,0],to:g})}
function palm(x,y,z,s){const g=grp(x,y,z,R()*6,s);let px=0,py=0;
 for(let k=0;k<5;k++){mk(G.cyl(.07-k*.006,.085-k*.006,.26,6),k%2?'#a8743f':'#bf8a4f',{p:[px,py+.13,0],r:[0,0,-k*.06],to:g});py+=.24;px+=k*.035}
 const t=new THREE.Group();t.position.set(px,py+.02,0);g.add(t);
 for(let k=0;k<6;k++){const p=new THREE.Group();p.rotation.y=k*PI/3;t.add(p);mk(G.box(.62,.03,.17),k%2?'#3fae5a':'#4cc265',{p:[.3,-.08,0],r:[0,0,-.38],to:p})}
 mk(G.sph(.06,8,6),'#7a4a2a',{p:[.06,-.06,.05],to:t});mk(G.sph(.06,8,6),'#7a4a2a',{p:[-.04,-.07,-.06],to:t});g.userData.crown=t;sway(t,.03)}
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
function windmill(x,y,z,ry,s=1){const g=grp(x,y,z,ry,s);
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
/* 长颈鹿（面朝 +x，和大象一样）：身子 + 四条腿 + 会低头的脖子；返回各部件给走动动画用 */
function giraffe(x,y,z,s=1){const g=grp(x,y,z,0,s),Y1='#f2c86a',BR='#a8622a',dk='#2a2a38',legs=[];
 mk(G.sph(.17,14,10),Y1,{p:[0,.62,0],s:[1.4,1,.92],to:g});
 // 身上的斑：贴着身体弧面的薄片（球壳的一小块），不鼓包。[绕身体转角, 从背往下的角度, 大小]
 {const bd=new THREE.Group();bd.position.set(0,.62,0);bd.scale.set(1.4,1,.92);g.add(bd);
  [[.35,.95,.27],[1.15,.75,.25],[1.95,.8,.26],[2.75,1,.27],[.75,1.5,.25],[1.57,1.4,.28],[2.4,1.52,.25],[.1,.35,.22],[3,.4,.22]].forEach(([a,t,w],i)=>[-1,1].forEach(k=>{const q=new THREE.Group();q.rotation.set(0,-a*k,0);bd.add(q);
   mk(new THREE.SphereGeometry(.1745,6,2,i*.7,PI*2,0,w),BR,{r:[0,0,-t],to:q,ol:false,cast:false})}))}
 [[.15,.09],[.15,-.09],[-.15,.09],[-.15,-.09]].forEach(([a,b])=>{const l=new THREE.Group();l.position.set(a,.52,b);g.add(l);legs.push(l);
  mk(G.cyl(.036,.032,.5,8),Y1,{p:[0,-.25,0],to:l});mk(G.cyl(.038,.042,.05,8),BR,{p:[0,-.49,0],to:l,ol:false})});
 const neck=new THREE.Group();neck.position.set(.17,.7,0);neck.rotation.z=-.32;g.add(neck);
 mk(G.cyl(.05,.08,.6,8),Y1,{p:[0,.28,0],to:neck});
 [[.07,.1],[.2,.09],[.32,.085],[.43,.075],[.525,.06]].forEach(([h,w],i)=>{const rr=y=>(.08-.03*(y+.02)/.6)*1.05;[.5,2.1,3.7].forEach((a,j)=>mk(new THREE.CylinderGeometry(rr(h+w/2),rr(h-w/2),w,3,1,true,a+(i%2)*.75,1.05-(j+i)%2*.2),BR,{p:[0,h,0],to:neck,ol:false,cast:false}))}); // 脖子上的斑：贴着圆柱的小块
 mk(G.box(.03,.5,.03),BR,{p:[-.075,.32,0],to:neck,ol:false}); // 鬃毛
 const hd=new THREE.Group();hd.position.set(.02,.6,0);hd.rotation.z=.18;neck.add(hd);
 mk(G.sph(.078,12,8),Y1,{p:[.03,0,0],s:[1.35,.95,.9],to:hd});mk(G.sph(.05,10,8),'#f8e3b4',{p:[.125,-.02,0],s:[1,.85,1],to:hd,ol:false});
 [-1,1].forEach(k=>{mk(G.cyl(.01,.012,.09,6),BR,{p:[-.01,.1,k*.032],to:hd,ol:false});mk(G.sph(.019,8,6),BR,{p:[-.01,.15,k*.032],to:hd,ol:false}); // 小角
  mk(G.sph(.035,8,6),Y1,{p:[-.04,.05,k*.09],s:[.7,.55,1.2],to:hd});mk(G.sph(.014,6,4),dk,{p:[.07,.03,k*.062],to:hd,ol:false,cast:false})});
 const tail=new THREE.Group();tail.position.set(-.23,.66,0);tail.rotation.z=-.3;g.add(tail);mk(G.cyl(.01,.01,.24,5),Y1,{p:[0,-.12,0],to:tail,ol:false});mk(G.sph(.026,6,4),BR,{p:[0,-.25,0],to:tail,ol:false});
 return{g,legs,neck,tail,neck0:neck.rotation.z}}
/* 豺狗（面朝 +x）：尖嘴、大三角耳、背上一片深色、蓬尾巴 */
const JACKAL='#17929a'; // 豺狗主色（#00b1ba 压暗，已定稿）：换颜色改这里，背和尾巴会跟着变深
const rawTone=c=>{const m=new THREE.MeshToonMaterial({color:c,gradientMap:GRAD});m.flatShading=true;return m}; // 绕开全局调色，按给的色号显示
function jackal(x,y,z,s=1,col=JACKAL){const g=grp(x,y,z,0,s),BK=rawTone('#'+new THREE.Color(col).multiplyScalar(.72).getHexString()),CM=rawTone(col),W='#f6f1e4',dk='#2a2a38',legs=[];
 mk(G.sph(.1,12,8),'',{mat:CM,p:[0,.23,0],s:[1.75,.95,.85],to:g});mk(G.sph(.09,12,8),'',{mat:BK,p:[-.02,.265,0],s:[1.5,.75,.86],to:g,ol:false});
 [[.11,.05],[.11,-.05],[-.11,.05],[-.11,-.05]].forEach(([a,b])=>{const l=new THREE.Group();l.position.set(a,.2,b);g.add(l);legs.push(l);mk(G.cyl(.022,.018,.2,6),'',{mat:CM,p:[0,-.1,0],to:l})});
 const neck=new THREE.Group();neck.position.set(.15,.28,0);g.add(neck);
 mk(G.sph(.08,12,8),'',{mat:CM,p:[.04,.06,0],to:neck});mk(G.cone(.045,.13,7),W,{p:[.14,.035,0],r:[0,0,-PI/2],to:neck});mk(G.sph(.016,6,4),dk,{p:[.205,.038,0],to:neck,ol:false,cast:false});
 [-1,1].forEach(k=>{mk(G.cone(.036,.12,4),'',{mat:CM,p:[.01,.165,k*.045],r:[k*.18,0,0],to:neck});mk(G.sph(.012,6,4),dk,{p:[.1,.085,k*.04],to:neck,ol:false,cast:false})});
 const tail=new THREE.Group();tail.position.set(-.16,.25,0);tail.rotation.z=-.7;g.add(tail);mk(G.sph(.042,8,6),'',{mat:BK,p:[-.02,-.09,0],s:[.9,2.3,.9],to:tail});
 return{g,legs,neck,tail,neck0:0}}
/* 木头凳：横躺的一截原木（坐垫朝 +z） */
function logSeat(x,y,z,ry=0,moss){const g=grp(x,y,z,ry);if(moss){const B=[],P=CUR;CUR=g;[[-.2,.1],[-.05,.075],[.12,.1],[.24,.07]].forEach(([a,r],i)=>bk(B,G.sph(r,8,6),i%2?'#7ccf5f':'#5fb04e',a,.165,-.035,0,[1.1,.4,.8]));bake(B).userData.noBlock=true;CUR=P}mk(G.cyl(.1,.1,.62,10),'#a8743f',{p:[0,.1,0],r:[0,0,PI/2],to:g});[-1,1].forEach(k=>mk(G.cyl(.075,.075,.012,10),'#e3bf8a',{p:[k*.312,.1,0],r:[0,0,PI/2],to:g,ol:false}));return g}
/* 小木桥：桥面沿 z 方向，ry 转向 */
function woodBridge(x,y,z,ry=0){const g=grp(x,y,z,ry);
 for(let k=0;k<6;k++)mk(G.box(.8,.06,.21),k%2?'#a8743f':'#b9844b',{p:[0,0,-.55+k*.22],r:[0,0,(k%2-.5)*.04],to:g});
 [[-.43,-.6],[.43,-.6],[-.43,.6],[.43,.6]].forEach(([a,b])=>mk(G.cyl(.04,.04,.3,6),'#7a4a2a',{p:[a,.12,b],to:g}));
 [-.43,.43].forEach(a=>mk(G.box(.04,.04,1.25),'#7a4a2a',{p:[a,.24,0],to:g,ol:false}));return g}
/* 藤蔓山洞（洞口朝 +z）：石头堆成的拱 + 黑洞口 + 垂下来的藤蔓 */
function vineCave(x,y,z,ry=0){const g=grp(x,y,z,ry),S1='#8f8d9c',S2='#a3a1ae',S3='#7d7b8c',V=['#4f9a45','#6bb552','#3f8240'];
 [[-.62,.24,.02,.4,S1],[.62,.24,.02,.4,S2],[-.52,.66,-.05,.36,S2],[.52,.66,-.05,.36,S1],[0,.95,-.08,.42,S3],[0,.5,-.42,.62,S1],[-.86,.12,.2,.2,S3],[.88,.13,.16,.22,S1]].forEach(([a,b,c,r,col],i)=>mk(G.dod(r),col,{p:[a,b,c],r:[i*.7,i*1.3,i*.4],to:g}));
 [[-.28,1.24,0,.24],[.26,1.26,-.05,.26],[.62,.98,.02,.18],[-.66,.96,.04,.2]].forEach(([a,b,c,r],i)=>mk(G.ico(r,1),V[i%3],{p:[a,b,c],s:[1.25,.55,1],to:g})); // 顶上一层青苔灌木
 const hole=new THREE.Shape();hole.moveTo(-.33,0);hole.lineTo(-.33,.38);hole.absarc(0,.38,.33,PI,0,true);hole.lineTo(.33,0);
 mk(new THREE.ShapeGeometry(hole,12),'',{p:[0,0,.345],to:g,ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#2b2838'})});
 const P=CUR,B=[];CUR=g; // 藤蔓合并成一个网格
 [[-.42,.92,.5],[-.27,1.02,.34],[-.12,1.04,.52],[.05,1.04,.26],[.19,1.03,.44],[.33,.98,.3],[.46,.9,.56],[-.7,.72,.42],[.74,.7,.4]].forEach(([a,top,len],i)=>{const c=.4+(Math.abs(a)>.5?.02:.04);
  bk(B,G.cyl(.012,.012,len,5),V[2],a,top-len/2,c);for(let h=.03;h<len;h+=.085)bk(B,G.ico(.045,0),V[(i+Math.round(h*12))%3],a+(Math.round(h/.085)%2?.03:-.03),top-h,c+.015,h*9,[1,.55,.7])});
 bake(B);CUR=P;return g}
/* 大榕树（树洞朝 +z）：粗树干 + 板根 + 气根 + 一大片矮而宽的树冠 */
function banyan(x,y,z,ry=0,s=1){const g=grp(x,y,z,ry,s),BK='#8a6246',BD='#74503a',L=['#4f9a4c','#62ad55','#7cc065'];
 mk(G.cyl(.24,.34,.95,9),BK,{p:[0,.47,0],to:g});
 for(let i=0;i<7;i++){const a=PI/2+(i+.5)/7*2*PI+.45;if(Math.abs(Math.sin(a)-1)<.12)continue;mk(G.cone(.12,.5,5),BD,{p:[Math.cos(a)*.33,.16,Math.sin(a)*.33],r:[Math.sin(a)*.55,0,-Math.cos(a)*-.55],to:g})} // 板根
 [[-.34,1.05,.05,.7],[.36,1.08,0,-.7],[0,1.12,-.25,0]].forEach(([a,b,c,r])=>mk(G.cyl(.07,.12,.62,7),BK,{p:[a*.7,b,c],r:[c*1.6,0,r],to:g}));
 const cr=crownOf(g,1.3); // 树冠和气根一起晃
 [[0,1.62,0,.56,1],[-.62,1.42,.08,.44,0],[.64,1.45,.04,.45,2],[.12,1.42,.52,.4,2],[-.2,1.45,-.55,.44,0],[-.36,1.72,-.1,.36,2],[.42,1.74,-.2,.36,1]].forEach(([a,b,c,r,k])=>mk(G.ico(r,1),L[k],{p:[a,b-1.3,c],s:[1.15,.72,1.15],to:cr}));
 mk(G.sph(.15,14,10),BD,{p:[0,.5,.275],s:[1,1.25,.38],to:g});mk(G.sph(.115,14,10),'',{p:[0,.5,.318],s:[1,1.25,.25],to:g,ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#2f2230'})}); // 树洞
 const P=CUR,B=[];CUR=cr;[[-.72,.12,.95],[-.5,.42,.7],[.52,.4,.82],[.8,.1,.62],[.68,-.32,.9],[-.55,-.42,.9],[.28,.68,.5],[-.9,-.12,.5]].forEach(([a,c,len])=>bk(B,G.cyl(.012,.018,len,5),'#a07a58',a,-len/2,c));bake(B);CUR=P; // 气根
 return g}
/* 金合欢：细高的分叉树干 + 平平的伞状树冠（长颈鹿爱吃） */
function acacia(x,y,z,s=1){const g=grp(x,y,z,R()*6,s),BK='#8a6a48';
 mk(G.cyl(.05,.08,.75,7),BK,{p:[0,.37,0],to:g});[[-.17,.55],[.19,-.6]].forEach(([a,r])=>mk(G.cyl(.032,.048,.6,6),BK,{p:[a,.98,0],r:[0,0,r],to:g}));
 const cr=crownOf(g,1.2);[[0,1.34,0,.62,'#8fae45'],[-.34,1.22,.1,.4,'#7c9c3a'],[.4,1.24,-.06,.42,'#a3bf55']].forEach(([a,b,c,r,col])=>mk(G.cyl(r*.72,r,.13,9),col,{p:[a,b-1.2,c],to:cr}));sway(cr,.022);return g}
/* 关系剧场（舞台朝 +z）：茅草顶小戏台，红幕布拉着（还没开场）；屋檐挂着笑脸和哭脸面具 */
function talkHut(x,y,z,ry=0){const g=grp(x,y,z,ry),W='#ecc98e',SP='#c58a4c',WD='#b9844b',RD='#c94f43',GD='#f2c14e',ST=['#d9b55e','#c9a24c','#e6c878'],flat=c=>({to:g,ol:false,cast:false,...c});
 mk(G.box(1.5,.14,.98),WD,{p:[0,.07,0],to:g});[-.2,0,.2,.4].forEach(a=>mk(G.box(1.5,.004,.012),'#96683a',flat({p:[0,.142,a]})));mk(G.box(.5,.07,.16),'#a8743f',{p:[0,.035,.56],to:g}); // 戏台、木板缝、台阶
 mk(G.box(1.4,1,.06),W,{p:[0,.62,-.42],to:g});[-1,1].forEach(k=>{mk(G.box(.06,1,.5),W,{p:[k*.7,.62,-.17],to:g}); // 后墙、两侧短墙：外面有长颈鹿花斑
  [[.4,-.25,.09],[.68,-.06,.08],[.92,-.27,.08]].forEach(([b,c,r])=>mk(G.sph(r,8,6),SP,flat({p:[k*.733,b,c],s:[.12,1,1]})));mk(G.cyl(.035,.04,1.02,7),'#8a5a34',{p:[k*.7,.63,.42],to:g})});
 for(let i=0;i<14;i++)mk(G.cyl(.05,.056,.9,7),i%2?'#b5433a':RD,{p:[-.6+i*.0923,.6,.35+(i%2)*.018],to:g,ol:i===0||i===13}); // 幕布拉着：还没开场
 mk(G.box(1.28,.035,.03),GD,flat({p:[0,.17,.4]}));
 for(let i=0;i<7;i++)mk(G.sph(.115,10,8),i%2?'#b5433a':RD,{p:[-.6+i*.2,1.07,.41],s:[1,.95,.35],to:g,ol:false});mk(G.box(1.46,.05,.05),GD,{p:[0,1.13,.43],to:g}); // 幕帘头
 [[.94,.4,1.32],[.7,.34,1.53],[.44,.32,1.74]].forEach(([r,h,b],i)=>mk(G.cone(r,h,16),ST[i],{p:[0,b,-.02],s:[1,1,.68],to:g}));mk(G.sph(.055,8,6),SP,{p:[0,1.92,-.02],to:g}); // 三层茅草顶
 [[-.14,'#ffd86b',1,.12],[.14,'#8fb8e8',-1,-.12]].forEach(([a,c,k,r])=>{const m=new THREE.Group();m.position.set(a,1.33,.56);m.rotation.set(-.35,0,r);g.add(m);mk(G.sph(.115,14,10),c,{s:[.9,1.1,.3],to:m}); // 笑脸 / 哭脸
  [-1,1].forEach(e=>mk(G.sph(.016,6,4),'#3a2c3c',{p:[e*.038,.03,.033],s:[1,1.4,.5],to:m,ol:false,cast:false}));mk(new THREE.TorusGeometry(.042,.009,5,10,PI),'#3a2c3c',{p:[0,k>0?-.022:-.066,.034],r:[0,0,k>0?PI:0],to:m,ol:false,cast:false})});
 return g}
/* 任务悬赏板（正面朝 +z）：带小屋檐的木板，钉着几张告示 */
function questBoard(x,y,z,ry=0){const g=grp(x,y,z,ry),W='#9a6a3c';
 [-.36,.36].forEach(a=>mk(G.cyl(.032,.038,.92,6),'#7a4a2a',{p:[a,.46,0],to:g}));mk(G.box(.82,.5,.05),W,{p:[0,.6,0],to:g});
 [-1,1].forEach(k=>mk(G.box(.94,.035,.2),'#d6553f',{p:[0,.94,k*.075],r:[k*.6,0,0],to:g}));
 [[-.24,.67,.2,.24,'#fff6dc',.06],[.02,.63,.2,.28,'#ffe9a8',-.05],[.26,.68,.17,.2,'#fff6dc',.1],[-.23,.45,.17,.13,'#ffd9c2',-.08],[.25,.47,.19,.16,'#dff0ff',.04]].forEach(([a,b,w,h,c,r])=>{mk(G.box(w,h,.008),c,{p:[a,b,.032],r:[0,0,r],to:g,ol:false,cast:false});mk(G.sph(.014,6,4),'#e8392c',{p:[a,b+h/2-.025,.042],to:g,ol:false,cast:false});
  [.2,-.05].forEach(o=>mk(G.box(w*.6,.012,.004),'#b59a72',{p:[a,b+h*o-.01,.038],r:[0,0,r],to:g,ol:false,cast:false}))});return g}
/* 大石头：一大一小挨着，顶上一点青苔 */
function boulder(x,y,z,s=1.5){const g=grp(x,y,z,R()*6,s),c=['#9a98ab','#a8a5b0','#8d8b9c'][R()*3|0];mk(G.dod(.2),c,{p:[0,.1,0],s:[1.15,.85,1],r:[.2,0,.15],to:g});mk(G.dod(.1),c,{p:[.24,.05,.08],r:[0,1,.4],to:g});mk(G.ico(.1,1),'#7fb95c',{p:[-.03,.245,0],s:[1.2,.35,1],to:g,ol:false});return g}
/* 蒲公英 / 路边小野花 / 同色碎石：都进合并数组 B */
function dandelion(B,x,y,z,k=0){const h=.15+k*.05;bk(B,G.cyl(.006,.008,h,4),'#7fae55',x,y+h/2,z);bk(B,G.ico(.042,1),'#ffffff',x,y+h+.02,z);bk(B,G.sph(.014,5,4),'#d8c79a',x,y+h+.02,z);
 bk(B,G.cyl(.006,.007,.08,4),'#7fae55',x+.07,y+.04,z+.04);bk(B,G.cyl(.032,.018,.02,8),'#ffd23f',x+.07,y+.09,z+.04)}
function wildflower(B,x,y,z,col){[[0,0,.11],[.06,.04,.08],[-.04,.06,.07]].forEach(([a,b,h])=>{bk(B,G.cyl(.005,.007,h,4),'#6fae4c',x+a,y+h/2,z+b);bk(B,G.cyl(.03,.02,.016,6),col,x+a,y+h,z+b);bk(B,G.sph(.011,5,4),'#ffd23f',x+a,y+h+.01,z+b)})}
/* 水面植物：pads 浮萍叶 [x,z,半径]，lotus 莲花 [x,z,大小]；整片跟着水轻轻起伏 */
function pondPlants(pads,lotus,y){const g=grp(0,y,0),P=CUR,B=[];CUR=g;
 pads.forEach(([x,z,r],i)=>{const a=i*2.1;bk(B,new THREE.CylinderGeometry(r,r*.94,.016,14,1,false,.25,PI*2-.5),i%2?'#5fb765':'#4a9f58',x,.012,z,a);
  for(let k=0;k<3;k++)bk(B,G.cyl(.028,.028,.01,8),'#8fd07a',x+Math.cos(a+k*.55+2)*(r+.055),.01,z+Math.sin(a+k*.55+2)*(r+.055))}); // 叶边几点小浮萍
 lotus.forEach(([x,z,s],n)=>{const put=(q,col)=>{q.rotateY(n);bk(B,q,col,x,.02,z,0,[s,s,s])};[[8,.085,.95,'#ff9ec4',.02],[6,.05,.5,'#ffc4da',.045]].forEach(([c,r,t,col,h])=>{for(let k=0;k<c;k++)put(G.sph(.05,8,6).scale(.42,1.25,.75).rotateZ(-t).translate(r,h+.035,0).rotateY(k/c*PI*2+h*9),col)});
  put(G.cyl(.032,.024,.04,8).translate(0,.075,0),'#ffd23f')});
 bake(B); // 叶子和莲花合成一个网格，1 次绘制
 CUR=P;A.push(t=>{g.position.y=y+Math.sin(t*1.1)*.006});return g}
/* 圆石头一类的小件合成一个网格，外面套一层描边壳：总共 2 次绘制 */
let SOFT_OL=null; // 第一次用时才造（naohua.js 在后面加载）
function bakeOL(B,to,t,c){if(!SOFT_OL){SOFT_OL=NH.out.clone();SOFT_OL.uniforms.t.value=.02;SOFT_OL.uniforms.c.value.set('#4e3f4c')}
 const P=CUR;CUR=to;const m=bake(B);CUR=P;let o=SOFT_OL;if(t){const k=t+(c||'');o=OL_THIN[k];if(!o){o=OL_THIN[k]=SOFT_OL.clone();o.uniforms.t.value=t;if(c)o.uniforms.c.value.set(c)}}m.add(new THREE.Mesh(m.geometry,o));return m}
const OL_THIN={}; // 细一点的描边：bakeOL 第三个参数给粗细、第四个给颜色
/* 顶在脑花头上的毛巾（to＝脑花的 me.b） */
function bathTowel(to,col){const t=new THREE.Group();t.position.y=NAOHUA_DATA.height;t.scale.setScalar(1/NH.sc);to.add(t);mk(G.box(.17,.045,.12),col,{p:[0,.005,0],to:t,cast:false});mk(G.box(.172,.012,.03),'#8fd3e8',{p:[0,.022,0],to:t,ol:false,cast:false});return t}
/* 露天温泉（正面朝 +z，y＝水面高度）：一圈圆石头、竹筒引水、木桶和毛巾、水上漂着柚子；脑花会随机来泡一会儿 */
const BATH={stay:[25,50],away:[12,32],seat:[.02,-.19,.52]}; // 泡多少秒、隔多少秒再来、主角泡的位置
function hotSpring(x,y,z,ry=0){const g=grp(x,y,z,ry),B=[],W=[],ST=['#8f8c9c','#a19dab','#7f7c8e','#a89fa3'],BB='#8fa648',flat={to:g,ol:false,cast:false};
 mk(new THREE.CircleGeometry(1.02,28),'',{p:[0,.03,0],r:[-PI/2,0,0],...flat,mat:new THREE.MeshBasicMaterial({color:'#a3e6cd'})}).userData.noBlock=true; // 奶绿色的圆水面，盖住方格水
 mk(new THREE.RingGeometry(.8,1.02,28),'',{p:[0,.034,0],r:[-PI/2,0,0],...flat,mat:new THREE.MeshBasicMaterial({color:'#86d6bb'})}).userData.noBlock=true;
 for(let i=0;i<19;i++){const a=(i+.5)/19*PI*2,r=.15+(i*7%5)*.016;bk(B,G.sph(r,9,7),ST[i*3%4],Math.sin(a)*1.04,.02+(i%3)*.012,Math.cos(a)*1.04,-a,[1.12,.8,.95])}
 for(let k=0;k<4;k++)for(const [d,o,r] of [[1.27,0,.2],[1.2,.24,.12],[1.2,-.24,.12]]){const a=k*PI/2-ry+PI/4+o;bk(B,G.sph(r,9,7),ST[(k+(o?1:0))%4],Math.sin(a)*d,.01,Math.cos(a)*d,a,[1.1,.75,1])} // 方池四个角填上石头
 bk(B,G.cyl(.045,.045,.62,8),BB,.62,.3,-.98,0);{const d=new THREE.Vector3(-.265,-.12,.395),q=G.cyl(.036,.036,d.length()+.12,8);q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d.clone().normalize()));bk(B,q,'#a9bf5c',.4875,.46,-.7825)} // 竹筒：一根立着、一根斜着往池里送水
 bk(B,G.cyl(.13,.105,.17,12),'#d3a063',.98,.2,.42);bk(B,G.cyl(.133,.128,.025,12),'#9a6a3c',.98,.2,.42);[0,.055].forEach((h,i)=>bk(B,G.box(.2,.05,.14),i?'#ffc4d2':'#fff6ea',.72,.19+h,.8,.7)); // 木桶、叠好的毛巾
 bakeOL(B,g);
 const fall=mk(G.cyl(.022,.03,.36,6),'#d9fbf4',{p:[.355,.2,-.585],...flat});fall.userData.noBlock=true;
 [[.6,.42,.062],[-.56,.4,.055],[.62,-.3,.058]].forEach(([a,c,r])=>{bk(W,G.sph(r,9,7),'#ffcf4a',a,.05,c);bk(W,G.cyl(.012,.012,.02,5),'#6fae4c',a,.05+r,c)});const yz=bakeOL(W,g);yz.userData.noBlock=true;A.push(t=>{yz.position.y=Math.sin(t*1.3)*.008;yz.rotation.y=Math.sin(t*.23)*.12});
 const ripple=(a,c)=>{const rp=new THREE.Mesh(new THREE.RingGeometry(.9,1,28),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));rp.rotation.x=-PI/2;rp.position.set(a,.045,c);g.add(rp);return rp};
 // 泡澡的脑花：不算伙伴（不挡路、不让路），一会儿来一会儿走
 [[-.28,.02,.35,'#ffffff'],[.4,-.2,-.45,'#ffc4d2']].forEach(([a,c,turn,tw],i)=>{const P=CUR;CUR=g;const n=naohua(a,-.6,c,turn,{act:'idle'}),me=NH_ALL.pop();CUR=P;
  bathTowel(me.b,tw);
  n.traverse(m=>{m.userData.noBlock=true;m.castShadow=false}); // 泡在水里，不投影，省一遍绘制
  const rp=ripple(a,c);
  const rnd=([p,q])=>p+Math.random()*(q-p);let on=Math.random()<.55,k=on?1:0,left=rnd(on?BATH.stay:BATH.away)*Math.random();
  A.push((t,dt=1/60)=>{left-=dt;if(left<0){on=!on;left=rnd(on?BATH.stay:BATH.away);if(on)me.one={k:'wave',t0:t+1.2}}
   k=Math.max(0,Math.min(1,k+(on?dt:-dt)/1.1));n.visible=rp.visible=k>0;if(!k)return;
   const e=k*k*(3-2*k);n.position.y=-.62+e*.43+Math.sin(t*1.4+i*2)*.01; // 从水里冒出来 / 沉下去，水面到胸口
   const w=(t*.45+i*.5)%1;rp.scale.setScalar(.17+w*.2);rp.material.opacity=.7*(1-w)*e});
  g.userData.bath=(g.userData.bath||[]);g.userData.bath.push({g:n,me,get on(){return on},set(v,s=99){on=v;left=s}})});
 {const rp=ripple(BATH.seat[0],BATH.seat[2]);rp.visible=false;g.userData.guest=rp;A.push(t=>{if(!rp.visible)return;const w=(t*.45)%1;rp.scale.setScalar(.17+w*.2);rp.material.opacity=.7*(1-w)})} // 主角泡着时的水纹
 return g}
/* 温和的小火山：圆滚滚的山形，山脚是草坡，山口一汪暖橙色的光；不喷发，只冒烟（烟由地块放） */
function volcano(x,y,z,r=1.3){const g=grp(x,y,z),N=30,PR=[[1,0],[.97,.12],[.86,.3],[.7,.62],[.55,1],[.43,1.36],[.375,1.56],[.33,1.63],[.27,1.6],[.24,1.48]],p=[],c=[],nm=[];
 const pt=(i,j)=>{const a=j/N*PI*2,[q,h]=PR[i],w=1+(.045*Math.sin(a*3+1)+.03*Math.sin(a*5))*Math.min(1,(1-h/1.8)*1.3);return[Math.sin(a)*q*r*w,h+(i===2||i===3?.05*Math.sin(a*4+2):0),Math.cos(a)*q*r*w]};
 const COL=['#5d9a4c','#5d9a4c','#70a955','#a06a57','#ad7760','#ba866b','#d29c7c','#d29c7c','#e8803f'],cc=COL.map(q=>new THREE.Color(q));
 for(let i=0;i<PR.length-1;i++)for(let j=0;j<N;j++){const a=pt(i,j),b=pt(i,j+1),d=pt(i+1,j),e=pt(i+1,j+1);let k=i;if(i===3&&Math.sin(j/N*PI*2*4+.6)>.35)k=2; // 草坡一块高一块低地爬上去
  [a,b,d,b,e,d].forEach(v=>{p.push(...v);c.push(cc[k].r,cc[k].g,cc[k].b)})}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.computeVertexNormals();
 const m=new THREE.Mesh(q,VCF);m.castShadow=m.receiveShadow=true;m.add(new THREE.Mesh(q,OUT));g.add(m);
 const lake=mk(new THREE.CircleGeometry(r*.25,20),'',{p:[0,1.5,0],r:[-PI/2,0,0],to:g,ol:false,cast:false,mat:new THREE.MeshBasicMaterial({color:'#ffc067'})});A.push(t=>{const k=.5+.5*Math.sin(t*.9);lake.material.color.setRGB(1,.66+k*.12,.36+k*.12)}); // 一呼一吸的暖光
 const B=[];[[.35,1.0,.17],[.62,1.02,.12],[-.9,1.0,.15],[2.3,1.0,.16],[1.55,.98,.13]].forEach(([a,k,s])=>bk(B,G.sph(s,9,7),'#4f9a44',Math.sin(a)*r*k,s*.5,Math.cos(a)*r*k,0,[1.2,.85,1.1])); // 山脚小灌木
 bakeOL(B,g);return g}
/* 树洞信：信封 + 爱心封蜡，平躺在地上（朝 +y） */
function letterProp(x,y,z,ry=0){const g=grp(x,y,z,ry);mk(G.box(.3,.022,.2),'#fff6dc',{p:[0,.02,0],to:g});
 [-1,1].forEach(k=>mk(G.box(.172,.006,.01),'#d9b98a',{p:[k*.074,.034,-.045],r:[0,k*.62,0],to:g,ol:false,cast:false}));
 mk(G.cyl(.032,.032,.012,10),'#e8564a',{p:[0,.037,.004],to:g,ol:false});return g}

/* ---------- 发展峡谷的岩石：和地形同一套方块语言（侧面深、顶上一层浅、棱上细线），不用曲面 ----------
   blocks：[x0,x1, y0,y1, z0,z1, 侧面色, 顶面色]，合成一个网格 + 一份棱线，总共 2 次绘制 */
const ROCK_EDGE=new THREE.LineBasicMaterial({color:'#22162e',transparent:true,opacity:.3});
function rockStack(blocks,to){const B=[],E=[],P=CUR;CUR=to;
 for(const [x0,x1,y0,y1,z0,z1,side,top] of blocks){const w=x1-x0,d=z1-z0,h=y1-y0,cap=top?Math.min(.1,h*.4):0,x=(x0+x1)/2,z=(z0+z1)/2;
  bk(B,G.box(w,h-cap,d),side,x,y0+(h-cap)/2,z);if(cap)bk(B,G.box(w,cap,d),top,x,y1-cap/2,z);
  const e=new THREE.EdgesGeometry(G.box(w,h,d));e.translate(x,(y0+y1)/2,z);E.push(e)}
 const m=bake(B);m.add(new THREE.LineSegments(THREE.BufferGeometryUtils.mergeBufferGeometries(E),ROCK_EDGE));CUR=P;return m}
/* 崖居：岩壁凹进去的一格里，几间高低不齐的小土屋，顶上一块岩檐压着；正面朝 +z */
function cliffHome(x,y,z,ry=0,s=1){const g=grp(x,y,z,ry,s),w='#e8bd8c',w2='#f3d3a4',w3='#dca873',t='#c98f5e';
 rockStack([[-.48,-.04,0,.62,-.46,.06,w,w2],[-.02,.46,0,.42,-.46,.16,w2,w],[.04,.4,.42,.84,-.46,-.08,w3,w2],[-.44,-.16,.62,.86,-.46,-.2,w2,w],[-.5,.5,1.12,1.5,-.5,.02,'#6b6479','#6fb052'],[-.34,.3,1.5,1.72,-.5,-.18,'#5d566a','#5fa04e']],g);
 const B=[],P=CUR;CUR=g; // 门窗和露在墙外的木梁头，合成一个网格
 [[-.26,.17,.065,.17,.34],[.24,.14,.165,.16,.28],[.22,.6,-.075,.11,.13],[-.37,.46,.065,.09,.1],[-.13,.46,.065,.07,.1],[-.3,.74,-.195,.08,.09]].forEach(([a,b,c,ww,hh])=>bk(B,G.box(ww,hh,.02),'#5a3322',a,b,c));
 [-.42,-.3,-.18,-.08].forEach(a=>bk(B,G.box(.035,.035,.07),'#7a4a2a',a,.55,.08));[.06,.18,.3,.4].forEach(a=>bk(B,G.box(.035,.035,.07),'#7a4a2a',a,.36,.18));
 [0,.11].forEach(a=>bk(B,G.box(.022,.56,.022),'#a8743f',.36+a,.25,.27,0,[1,1,1],-.3));[.08,.18,.28,.38].forEach(h=>bk(B,G.box(.12,.02,.02),'#a8743f',.415,h,.32-h*.3)); // 靠墙的木梯
 bk(B,G.box(.15,.13,.15),t,-.42,.065,.2);bk(B,G.box(.09,.09,.09),'#c4613c',-.27,.045,.26);bake(B);CUR=P;
 return g}
/* 风化石柱：一层层岩块歪着叠，上下错开，顶上压一块大石头；k 不同样子不同 */
function pillarBlocks(k){const a='#c4613c',b='#d0703f',c='#b4552f';return [[[-.38,.3,0,.3,-.3,.38,c,'#e8925f'],[-.3,.22,.3,.86,-.22,.27,b],[-.16,.3,.86,1.16,-.24,.18,a,'#f0a46c'],[-.1,.24,1.16,1.62,-.16,.16,c],[-.34,.3,1.62,1.92,-.28,.24,a,'#f0a46c'],[-.28,.02,1.92,2.06,-.2,.12,b,'#e8925f'],[.3,.5,0,.18,-.1,.14,b,'#f0a46c']],
  [[-.32,.36,0,.46,-.34,.28,a,'#e8925f'],[-.2,.26,.46,1.1,-.2,.22,c],[-.36,.2,1.1,1.5,-.24,.3,b,'#f0a46c'],[-.18,.16,1.5,1.66,-.14,.2,a,'#e8925f']],
  [[-.4,.32,0,.36,-.3,.34,b,'#f0a46c'],[-.16,.3,.36,.7,-.2,.24,c],[-.24,.34,.7,1.0,-.28,.22,a,'#e8925f']]][k%3]}
function rockPillar(x,y,z,s=1,k=0,ry=0){const g=grp(x,y,z,ry,s);rockStack(pillarBlocks(k),g);return g}
/* 雨林大树：板根、直树干、一层层扁平的大树冠，挂几根藤；整棵 2 次绘制 */
function rainTree(x,y,z,s=1,k=0){const g=grp(x,y,z,k*2.1,s),B=[],L=['#2f8f4e','#43a457','#6cbf5e'],BK='#7d5f4c';
 bk(B,G.cyl(.075,.13,1.5,7),BK,0,.75,0);for(let i=0;i<5;i++){const a=i/5*PI*2+.4;bk(B,G.cone(.09,.5,4),'#6b4f40',Math.cos(a)*.15,.2,Math.sin(a)*.15,-a,[1.3,1,.45])}
 [[0,1.62,0,.52,0],[-.42,1.42,.12,.34,1],[.44,1.48,.06,.36,0],[.08,1.4,.42,.32,1],[-.06,1.45,-.42,.34,0],[-.16,1.86,.06,.34,1],[.2,1.95,-.06,.26,2]].forEach(([a,b,c,r,i])=>bk(B,G.ico(r,1),L[i],a,b,c,i+a,[1.15,.62,1.15]));
 [[-.6,.1,.5],[.62,.2,.62],[.2,.62,.45],[-.25,.5,.34]].forEach(([a,c,l])=>{bk(B,G.box(.018,l,.018),'#4b8a45',a,1.4-l/2,c);bk(B,G.ico(.035,0),L[2],a,1.4-l,c)});
 bakeOL(B,g,.011);return g}
/* 望天树：雨林最高的一层。板状根、又高又直的树干，顶上平平的大伞冠；加进合并网格 */
function giantTree(B0,x,y,z,s=1,k=0){const B=[],L=['#23784a','#36975a','#5cb75c'];
 bk(B,G.cyl(.085,.15,2.5,8),'#a08a74',0,1.25,0);for(let i=0;i<5;i++){const a=i/5*PI*2+.3;bk(B,G.cone(.15,.85,4),'#846c58',Math.cos(a)*.17,.36,Math.sin(a)*.17,-a,[1.35,1,.3])}
 [[.3,1.95,.1,.8],[-.28,2.1,-.12,.9]].forEach(([a,b,c,r])=>bk(B,G.cyl(.03,.045,.6,5),'#a08a74',a*.6,b,c,0,[1,1,1],0,a>0?-r:r));
 [[0,2.62,0,.66,1],[-.58,2.42,.16,.44,0],[.6,2.46,.06,.46,0],[.1,2.4,.56,.44,0],[-.04,2.44,-.56,.44,1],[-.2,2.84,.08,.4,2],[.3,2.86,-.08,.32,2]].forEach(([a,b,c,r,i])=>bk(B,G.ico(r,1),L[i],a,b,c,i+a,[1.2,.5,1.2]));
 [[-.62,.2,.7],[.6,.3,.9],[.3,.7,.6],[-.2,-.6,.8]].forEach(([a,c,l])=>{bk(B,G.box(.02,l,.02),'#3f8a4a',a,2.34-l/2,c);[.35,.7,1].forEach(q=>bk(B,G.ico(.045,0),L[2],a,2.34-l*q,c))});
 const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(Y,k*1.7),new THREE.Vector3(s,s,s));B.forEach(g=>B0.push(g.applyMatrix4(M)))}
/* 中层树冠：矮一截、一团挨一团的圆树，加进合并网格 */
function midTree(B,x,y,z,s=1,k=0){const C=['#2f8a4c','#46a659','#79c465'];bk(B,G.cyl(.045,.07,.5*s,6),'#7d5f4c',x,y+.25*s,z);
 [[0,.66,0,.3,0],[-.2,.56,.1,.21,1],[.21,.6,.06,.22,1],[.04,.55,-.2,.2,0],[-.05,.84,.02,.2,2]].forEach(([a,b,c,r,i])=>{const q=k*1.9,u=a*Math.cos(q)-c*Math.sin(q),w=a*Math.sin(q)+c*Math.cos(q);bk(B,G.ico(r*s,1),C[i],x+u*s,y+b*s,z+w*s,k+i,[1.1,.78,1.1])})}
/* 芭蕉：一根短秆，顶上一圈宽大的弯叶子；bloom＝垂一串红黄相间的蝎尾蕉花 */
function bananaPlant(B,x,y,z,s=1,k=0,bloom){const C=['#4fae5c','#74c862','#94d873'];bk(B,G.cyl(.035,.055,.42*s,7),'#8fb45a',x,y+.21*s,z);
 for(let i=0;i<7;i++){const a=i/7*PI*2+k,t=i%2?1.15:.62,l=(i%2?.52:.6)*s;bk(B,G.sph(.5,7,6),C[(i+k)%3|0],x+Math.sin(t)*Math.cos(a)*l*.5,y+.4*s+Math.cos(t)*l*.5,z-Math.sin(t)*Math.sin(a)*l*.5,a,[.035,l*1.12,.27*s],0,-t)}
 if(bloom)for(let i=0;i<5;i++)bk(B,G.cone(.045*s,.12*s,4),i%2?'#ffc93c':'#f0483c',x+.17*s+(i%2?.03:-.03),y+(.48-i*.07)*s,z+.17*s,0,[1,1,.6],0,i%2?-1.1:1.1)}
/* 挂在两棵树中间的藤：垂下去的一条，挂几片叶子，加进合并网格 */
function lianaRope(B,x0,z0,x1,z1,y,sag=.4){const n=9,pt=i=>{const t=i/n;return new THREE.Vector3(x0+(x1-x0)*t,y-sag*4*t*(1-t),z0+(z1-z0)*t)};
 for(let i=0;i<n;i++){const a=pt(i),b=pt(i+1),d=b.clone().sub(a),q=G.cyl(.014,.014,d.length()+.01,5);const g=q.clone();g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));bk(B,g,'#3f7f42',(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);if(i)bk(B,G.ico(.05,0),i%2?'#6bbf58':'#93d364',a.x,a.y-.05,a.z,i,[1,.7,1])}}
/* 瀑布：水从 y1 落到 y0，脸朝 +x，宽 w。水帘 1 块 + 往下掉的白条 1 次绘制 + 底下水花 1 次绘制；glow＝水帘后面有个亮着暖光的洞（传送门藏在里头） */
function waterfall(x,z,y1,y0,w,glow){const g=grp(x,0,z),flat={to:g,ol:false,cast:false},H1=y1-y0,q=c=>new THREE.MeshBasicMaterial({color:c});g.userData.fall={near:0};
 if(glow){const arch=(r,h)=>{const s=new THREE.Shape();s.moveTo(-r,0);s.lineTo(-r,h);s.absarc(0,h,r,PI,0,true);s.lineTo(r,0);return new THREE.ShapeGeometry(s,14)};
  mk(arch(.56,.72),'',{p:[.012,y0-.02,0],r:[0,PI/2,0],...flat,mat:q('#2f6f73')});const lit=[[.46,.68,'#ffb52e'],[.3,.56,'#ffe88a']].map(([r,h,c],i)=>mk(arch(r,h),'',{p:[.018+i*.006,y0-.02,0],r:[0,PI/2,0],...flat,mat:q(c)}));
  A.push(t=>lit.forEach((m,i)=>m.scale.setScalar(1+Math.sin(t*1.7+i)*.05)))}
 const wm=new THREE.MeshBasicMaterial({color:'#8fe3da',transparent:true,opacity:glow?.42:.85,depthWrite:false});mk(G.box(.05,H1,w),'',{p:[.09,y0+H1/2,0],...flat,mat:wm});
 mk(G.box(.42,.05,w),'#8fe3da',{p:[-.12,y1+.02,0],...flat});
 const n=Math.round(w*17),o=new THREE.Object3D(),F=[],im=new THREE.InstancedMesh(G.box(.03,.34,.05),q('#ffffff'),n);for(let i=0;i<n;i++)F.push([(i+.5)/n-.5,R(),.75+R()*.5,.6+R()*.7]);
 const m=9,fo=new THREE.InstancedMesh(G.sph(.12,8,6),q('#f4fffd'),m);im.frustumCulled=fo.frustumCulled=false;g.add(im,fo);
 A.push((t,dt)=>{const e=g.userData.fall.near;F.forEach(([a,p,v,l],i)=>{const k=(t*v*.75+p)%1;let zz=a*w*.94;if(glow&&e>0){const open=.42*e;zz=Math.sign(zz||1)*Math.max(Math.abs(zz),open+Math.abs(zz)*(1-open/(w*.5)))}
   o.position.set(.13,y1-.1-k*(H1-.2),zz);o.rotation.set(0,0,0);o.scale.set(1,l*Math.min(1,k*6+.2),1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true;
  for(let i=0;i<m;i++){const s=.7+Math.sin(t*3.1+i*2.3)*.3+e*.35;o.position.set(.2+(i%2)*.09,y0+.03,((i+.5)/m-.5)*w);o.scale.set(s,s*.7,s);o.updateMatrix();fo.setMatrixAt(i,o.matrix)}fo.instanceMatrix.needsUpdate=true});
 g.traverse(c=>c.userData.noBlock=true);return g}
/* 藤帘：横跨小水道的一根藤，垂下几串叶子；不动，船直接穿过去。1 次绘制 */
function vineCurtain(x,y,z,w,h=.8){const g=grp(x,y,z),P=CUR,T=[];CUR=g;bk(T,G.cyl(.03,.03,w+.3,6),'#5a4634',0,h,0,0,[1,1,1],PI/2);for(let i=0;i<5;i++)bk(T,G.ico(.11,1),i%2?'#46a659':'#79c465',0,h+.03,(i/4-.5)*w,i,[1,.7,1.2]);
 bk(T,G.cyl(.045,.06,h+.35,7),'#7d5f4c',0,h/2-.15,w*.5+.06); // 靠外那头没有岸，立一根木桩
 for(let i=0;i<8;i++){const c=((i+.5)/8-.5)*w,l=h*(.72+((i*3)%4)*.07);bk(T,G.box(.02,l,.02),'#3f7f42',0,h-l/2,c);for(let e=.08;e<l;e+=.1)bk(T,G.ico(.06,0),['#46a659','#79c465','#5fb352'][(i+(e*10|0))%3],(i%2-.5)*.03,h-e,c+((e*10|0)%2-.5)*.04,e*9,[.7,.75,1])}
 bake(T).userData.noBlock=true;CUR=P;return g}
/* 雾团：一朵挨一朵的圆雾球，把 cells 这几格水面盖严；o.cols 颜色 · o.k 雾球大小 · o.y 抬高；userData.fog.at=[x,z] 只在这个点身边散开一小圈；userData.fog.open＝1 往四边散开变没，0 合拢回来。1 次绘制 */
function mistCover(cells,y,opt={}){const g=grp(0,0,0),F=[],o=new THREE.Object3D(),cx=cells.reduce((a,c)=>a+c[0],0)/cells.length,cz=cells.reduce((a,c)=>a+c[1],0)/cells.length;
 cells.forEach(([u,v],n)=>[[-.27,-.27],[.27,-.25],[0,.02],[-.26,.27],[.28,.26]].forEach(([a,b],i)=>{const x=u+a*.95,z=v+b*.95,d=Math.hypot(x-cx,z-cz)||1;F.push([x,z,.36+((n*5+i*3)%4)*.045+(i===2?.08:0),(x-cx)/d,(z-cz)/d,(n*7+i*3)%5*.06,n*2+i*1.3])}));
 const im=new THREE.InstancedMesh(G.ico(1,1),new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:GRAD,flatShading:true}),F.length),C=(opt.cols||['#8dbaac','#7aa99b','#9cc6b8']).map(c=>new THREE.Color(c));F.forEach((f,i)=>im.setColorAt(i,C[i%3]));
 im.frustumCulled=false;im.userData.noBlock=true;if(opt.cols)im.raycast=()=>{};g.add(im);const S1=g.userData.fog={open:0,e:0,at:null},K1=opt.k||1,Y1=opt.y||0,loc=F.map(()=>0);
 A.push((t,dt)=>{S1.e+=(S1.open-S1.e)*Math.min(1,(dt||0)*(S1.open?2.6:1.6));if(Math.abs(S1.open-S1.e)<.004)S1.e=S1.open;im.visible=S1.e<.99;if(!im.visible)return;
  F.forEach(([x,z,r,dx,dz,lag,ph],i)=>{let k=Math.max(0,Math.min(1,S1.e*1.3-lag));if(S1.at||loc[i]){const w=S1.at?Math.max(0,Math.min(1,(1.05-Math.hypot(x-S1.at[0],z-S1.at[1]))/.45)):0;loc[i]+=(w-loc[i])*Math.min(1,(dt||0)*3);if(loc[i]<.004)loc[i]=0;k=Math.max(k,loc[i])}const s=Math.max(.0001,r*K1*(1-k*k)*(1+Math.sin(t*.9+ph)*.04));o.position.set(x+dx*k*1.1+Math.sin(t*.5+ph)*.03,y+.1+Y1+k*.45+Math.sin(t*.8+ph)*.02,z+dz*k*1.1);o.rotation.y=ph;o.scale.set(s,s*.72,s);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true});return g}
/* 念头冲浪的浪：三道圆滚滚的浪从 x0 推到 x1，起来、推近、自己落下去。返回 {list:[{x,h}], at(x,z)＝那一点被托多高和坡度}，walk.js 用它托船 */
function surfWaves({x0,x1,z,w}){const n=3,L=[],span=x0-x1;for(let i=0;i<n;i++){const g=grp(x0,.06,z),B=[];
  bk(B,G.sph(1,18,10),'#3fb6e4',0,0,0,0,[.36,.34,w]);bk(B,G.sph(1,14,8),'#7fdcf4',-.05,.06,0,0,[.27,.3,w*.86]);
  for(let k=-3;k<=3;k++){const c=k/3.4;bk(B,G.sph(1,8,6),'#ffffff',-.08,.36*Math.sqrt(1-c*c)-.01,c*w*.95,0,[.1,.055,w*.17])}
  const m=bake(B);CUR.remove(m);g.add(m);m.userData.noBlock=true;m.castShadow=false;m.raycast=()=>{};L.push({g,x:x0,h:0,p:i/n})}
 A.push((t,dt)=>{for(const v of L){v.p+=Math.min(dt||0,.05)*.5/span;if(v.p>=1){v.p-=1;v.lap=(v.lap||0)+1}v.x=x0-span*v.p;v.h=Math.min(1,v.p/.25,(1-v.p)/.22);v.h=v.h*v.h*(3-2*v.h);v.g.position.x=v.x;v.g.scale.set(.6+.4*v.h,Math.max(.001,v.h),.75+.25*v.h);v.g.visible=v.h>.02}});
 return{list:L,x0,x1,z,w,at(x,q){const e=Math.max(0,Math.min(1,(w+.25-Math.abs(q-z))/.35));let y=0,d=0;for(const v of L){const u=(x-v.x)/.36,k=.3*v.h*e*Math.exp(-u*u);y+=k;d-=2*u/.36*k}return[y,d]}}}
/* 水豚：圆筒身子、方鼻子，趴在河滩上打盹；头朝 +x */
function capybara(x,y,z,ry=0,s=1){const g=grp(x,y,z,ry,s),B=[],c='#b07a4a',d='#94623a';bk(B,G.sph(.2,12,9),c,0,.19,0,0,[1.35,.88,.92]);bk(B,G.sph(.13,10,8),c,.27,.32,0,0,[1.05,1,.95]);bk(B,G.box(.13,.13,.15),d,.385,.29,0);
 [-1,1].forEach(k=>{bk(B,G.sph(.032,7,5),d,.2,.44,k*.085);bk(B,G.sph(.017,6,5),'#2a2230',.33,.37,k*.098);bk(B,G.sph(.055,7,5),d,.14,.05,k*.13,0,[1.3,.8,1]);bk(B,G.sph(.06,7,5),d,-.16,.05,k*.13,0,[1.3,.8,1]);bk(B,G.box(.01,.018,.022),'#4a2f20',.452,.315,k*.035)});
 bakeOL(B,g,.011);const ph=x*3;A.push(t=>{g.scale.y=s*(1+Math.sin(t*1.5+ph)*.025)});return g}
/* 金刚鹦鹉：停在树冠上，隔一阵子绕着飞一圈再回来 */
function macaw(x,y,z,k=0){const g=grp(x,y,z),C=k%2?['#2f86e0','#ffc93c','#1f5fb0']:['#ee4035','#ffc93c','#2f7de0'],B=[];bk(B,G.sph(.085,10,8),C[0],0,.1,0,0,[1,1.35,1]);bk(B,G.sph(.065,10,8),C[0],.03,.24,0);bk(B,G.sph(.04,8,6),'#fffaf0',.07,.235,0,0,[.7,.9,1.15]);bk(B,G.cone(.028,.07,5),'#3a3340',.115,.22,0,0,[1,1,1],0,-2.1);bk(B,G.box(.03,.26,.06),C[2],-.08,-.07,0,0,[1,1,1],0,-.4);[-1,1].forEach(e=>bk(B,G.sph(.011,5,4),'#2a2230',.085,.255,e*.042));bakeOL(B,g,.009);
 const W=[-1,1].map(e=>{const w=new THREE.Group();w.position.set(-.01,.15,e*.06);g.add(w);const Q=[],P=CUR;CUR=w;bk(Q,G.box(.13,.02,.12),C[0],0,0,e*.06);bk(Q,G.box(.11,.02,.1),C[1],-.005,0,e*.165);bk(Q,G.box(.09,.02,.09),C[2],-.015,0,e*.255);bake(Q);CUR=P;return w});
 g.traverse(c=>c.userData.noBlock=true);const D=19+k*5;A.push(t=>{const u=(t+k*8)%D,f=u<7?u/7:0,e=f*f*(3-2*f),a=e*PI*2,r=1.5+k*.3,up=Math.sin(Math.min(1,f)*PI);
  if(u<7){g.position.set(x+r*(1-Math.cos(a)),y+up*.55,z+r*Math.sin(a)*1.1);g.rotation.y=a-PI/2+PI;W.forEach((w,i)=>w.rotation.x=(i?-1:1)*(Math.sin(t*13)*.75))}
  else{g.position.set(x,y,z);g.rotation.y=PI/2*Math.sin(t*.4+k)-.6;W.forEach((w,i)=>w.rotation.x=(i?1:-1)*1.45)}});return g}
/* 雨林大叶子：一圈往外弯的长叶，加进合并网格 */
function broadLeaf(B,x,y,z,s=1,k=0){const C=['#3f9a55','#57b062','#7cc865'];
 for(let i=0;i<7;i++){const a=i/7*PI*2+k*.7,t=i%2?.95:.5,l=(i%2?.4:.5)*s;bk(B,G.sph(.5,6,5),C[(i+k)%3],x+Math.sin(t)*Math.cos(a)*l*.5,y+Math.cos(t)*l*.5,z-Math.sin(t)*Math.sin(a)*l*.5,a,[.03,l*1.15,.2*s],0,-t)}}
/* 皮艇：停在水面上（wy＝水面高度），坐上去能划。K.sp＝现在划多快（0~1），walk.js 每帧告诉它；没人坐时桨横搁在船上。
   K.pose()＝划桨的人这一刻手怎么摆，手和桨用同一个节拍 */
function kayak(x,wy,z,ry=0){const g=grp(x,wy,z,ry),P0=CUR,K=g.userData.kayak={ride:false,sp:0,ph:0,w:0,seat:-.13,spd:1.75};
 // 船身：两头尖翘、中间宽，黄色两头、蓝色中段
 const hull=()=>{const N=14,p=[],id=[];for(let i=0;i<=N;i++){const t=i/N*2-1,w=.175*Math.pow(1-Math.pow(Math.abs(t),2.4),.8)+.004,y1=.1+.07*t*t*t*t,y0=-.07+.1*t*t*t*t;p.push(-w,y1,t*.66, -w*.62,y0,t*.66, w*.62,y0,t*.66, w,y1,t*.66);if(i<N)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;id.push(a,b,a+4,b,b+4,a+4)}}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(id);q.computeVertexNormals();return q};
 const seg=(z0,z1,c,B)=>{const h=hull().toNonIndexed(),p=h.attributes.position,o=[];for(let i=0;i<p.count;i+=3){const m=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;if(m>=z0&&m<z1)for(let j=0;j<3;j++)o.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j))}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(o,3));q.computeVertexNormals();q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(o.length/3*2),2));bk(B,q,c,0,0,0)};
 const B=[];seg(-9,-.28,'#ffd23f',B);seg(-.28,.28,'#4db4f0',B);seg(.28,9,'#ffd23f',B);
 bk(B,G.cyl(.135,.135,.02,12),'#3a4a63',0,.1,-.02,0,[.92,1,1.35]);CUR=g;const hm=bake(B);
 const ol=new THREE.Mesh(hull(),NH.out);hm.add(ol);
 {const w=[];[-1,1].forEach(k=>{bk(w,G.box(.02,.006,.42),'#ffffff',k*.2,.006,-.62,-k*.3);bk(w,G.box(.018,.006,.24),'#ffffff',k*.3,.006,-.98,-k*.3)});const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(w),new THREE.MeshBasicMaterial({color:'#e6fbfb'}));g.add(m);K.wake=m;m.visible=false} // 船尾的水痕
 const pd=new THREE.Group();g.add(pd);{const C=[];CUR=pd;bk(C,G.cyl(.014,.014,.8,6),'#ff4fa8',0,0,0,0,[1,1,1],0,PI/2);[-1,1].forEach(k=>bk(C,G.box(.15,.09,.02),'#ff4fa8',k*.43,0,0));bakeOL(C,pd,.009)}
 CUR=P0;g.traverse(o=>o.userData.noBlock=true);
 K.pose=(b,aL,aR)=>{const k=Math.sin(K.ph)*K.w,c=Math.cos(K.ph)*K.w,sL=Math.sign(NH.piv.armL[0]);b.rotation.z=k*.07;b.rotation.y=c*.16;b.rotation.x=0;aL.rotation.set(-1.05-c*.28,0,sL*(.1-k*sL*.3));aR.rotation.set(-1.05+c*.28,0,-sL*(.1+k*sL*.3))};
 A.push((t,dt=1/60)=>{dt=Math.min(dt||0,.05);K.w+=((K.ride?Math.min(1,.12+K.sp*1.3):0)-K.w)*Math.min(1,dt*6);K.ph+=dt*(1.2+K.sp*4.2);
  g.position.y=wy+Math.sin(t*1.7)*.012;const k=Math.sin(K.ph)*K.w;g.rotation.z=-k*.045+Math.sin(t*1.3)*.015;K.wake.visible=K.ride&&K.sp>.35;
  if(K.ride){pd.position.set(0,.235,.18);pd.rotation.set(0,Math.cos(K.ph)*.42*K.w,k*.5)}else{pd.position.set(.02,.15,.2);pd.rotation.set(0,1.25,.03)}});
 return g}
/* 皮艇出发点：岸边几级天然石阶，长着青苔，一级级下到水边；旁边立一块牌子，画着两支桨和左右箭头。x, z＝岸边那条线的中点，y＝岸高 */
function riverSteps(x,y,z,ry=0){const g=grp(x,y,z,ry),P=CUR,D='#6b6479',E='#5d566a',M='#7fc05a',K='#8b8498';
 rockStack([[-.46,.4,-.9,-.13,-.02,.2,D,M],[-.36,.44,-.9,-.27,.2,.4,E,K],[-.42,.3,-.9,-.41,.4,.6,D,K]],g).userData.walkFloor=true;
 CUR=g;const s=[];bk(s,G.cyl(.025,.03,.62,6),'#7a4a2a',-.62,.31,-.2);bk(s,G.box(.46,.3,.04),'#fff6ea',-.62,.62,-.18);
 [-1,1].forEach(k=>{bk(s,G.box(.26,.022,.012),'#ff4fa8',-.62,.66,-.155,0,[1,1,1],0,k*.5);[-1,1].forEach(e=>bk(s,G.box(.06,.045,.012),'#ff4fa8',-.62+e*.12,.66+e*k*.065,-.152,0,[1,1,1],0,k*.5));
  bk(s,G.cone(.035,.06,3),'#2b86c9',-.62+k*.16,.53,-.155,0,[1,1,.3],0,-k*PI/2);bk(s,G.box(.09,.02,.012),'#2b86c9',-.62+k*.09,.53,-.155)});
 const sg=bake(s);sg.userData.noBlock=true;sg.position.set(-.2,0,-.1);CUR=P;return g}
