/* ---------- 番茄基地 ---------- */
function tomatoPlant(B,x,y,z,s=1){
 bk(B,G.cyl(.012,.012,.44*s,4),'#c9a06a',x+.06*s,y+.22*s,z);
 bk(B,G.ico(.12*s,0),'#3f9a45',x,y+.17*s,z,R()*3,[1,1.2,1]);bk(B,G.ico(.09*s,0),'#4fb04f',x+.02,y+.33*s,z-.01,R()*3);
 for(let k=0;k<4;k++){const a=R()*6.3,h=.12+R()*.24;bk(B,G.sph(.045*s,6,4),k===3&&R()<.5?'#f29a3a':'#e8392c',x+Math.cos(a)*.1*s,y+h*s,z+Math.sin(a)*.1*s)}}
function crate(B,x,y,z){bk(B,G.box(.22,.12,.16),'#b9844b',x,y+.06,z);[-.06,0,.06].forEach(o=>bk(B,G.sph(.04,6,4),'#e8392c',x+o,y+.14,z+(o?.02:-.02)))}
function greenhouse(x,y,z,B){const g=grp(x,y,z),L=1.8,D=.8,Hh=.5;
 mk(G.box(L+.04,.08,D+.04),'#f4f1ea',{p:[0,.04,0],to:g});
 const glass=new THREE.MeshToonMaterial({color:'#d4f4ff',gradientMap:GRAD,transparent:true,opacity:.28,depthWrite:false});
 const bx=G.box(L,Hh,D);bx.translate(0,Hh/2+.08,0);const rf=G.prism(.46,L);rf.translate(0,Hh+.08+.23,0);
 [bx,rf].forEach(q=>{g.add(new THREE.Mesh(q,glass));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(q),new THREE.LineBasicMaterial({color:'#ffffff'})))});
 mk(G.box(.03,.36,.22),'#ffffff',{p:[L/2+.01,.26,0],to:g});mk(G.box(.035,.3,.16),'#7fc7a8',{p:[L/2+.015,.24,0],to:g,ol:false}); // 东头的门（朝站台 / 土路那边）
 for(let k=0;k<5;k++)for(const dz of [-.2,.2])tomatoPlant(B,x-.7+k*.35,y+.08,z+dz,.8)}
function mascot(x,y,z){const g=grp(x,y,z,-.5);
 mk(G.cyl(.3,.35,.12,12),'#ffffff',{p:[0,.06,0],to:g});
 const b=new THREE.Group();b.position.y=.12;g.add(b);
 mk(G.sph(.42,16,12),'#e8392c',{p:[0,.36,0],s:[1.1,.9,1.1],to:b});
 mk(G.sph(.08,8,6),'#ffffff',{p:[-.2,.56,.24],s:[1,.6,.6],to:b,ol:false,cast:false});
 for(let k=0;k<5;k++){const p=new THREE.Group();p.position.y=.72;p.rotation.y=k*PI*2/5;b.add(p);mk(G.cone(.07,.24,4),'#3f9a45',{p:[.12,0,0],r:[0,0,-PI/2+.25],s:[1,1,.5],to:p})}
 mk(G.cyl(.025,.03,.14,6),'#3f9a45',{p:[0,.8,0],to:b});
 [-.13,.13].forEach(a=>{mk(G.sph(.045,8,6),'#2a1b33',{p:[a,.42,.43],to:b,ol:false});mk(G.sph(.05,8,6),'#ff9aa8',{p:[a*1.9,.33,.39],s:[1,.6,.5],to:b,ol:false})});
 mk(new THREE.TorusGeometry(.07,.016,4,10,PI),'#2a1b33',{p:[0,.36,.44],r:[0,0,PI],to:b,ol:false});
 A.push(t=>{const k=Math.abs(Math.sin(t*2.2));b.scale.set(1+k*.04,1-k*.05,1+k*.04);b.position.y=.12+k*.05})}
/* 番茄列车手册：一本杂志丢在地上（红封面 + 番茄 + 小火车条纹） */
function magazine(x,y,z,ry=0){const g=grp(x,y,z,ry);
 mk(G.box(.22,.018,.3),'#ffffff',{p:[0,.009,0],to:g});                                   // 内页
 mk(G.box(.23,.008,.31),'#e8392c',{p:[0,.022,0],to:g,ol:false});                         // 封面
 mk(G.cyl(.05,.05,.006,10),'#ffffff',{p:[0,.028,.04],to:g,ol:false,cast:false});        // 封面上的番茄（白底）
 mk(G.cyl(.04,.04,.008,10),'#ff6b4a',{p:[0,.03,.04],to:g,ol:false,cast:false});
 mk(G.box(.03,.01,.012),'#5fae5b',{p:[0,.034,.077],to:g,ol:false,cast:false});
 mk(G.box(.18,.008,.03),'#ffd166',{p:[0,.03,-.09],to:g,ol:false,cast:false});           // 标题条
 return g}
/* 隧道告示牌：两根木桩 + 一块木板 */
function noticeBoard(x,y,z,ry=0){const g=grp(x,y,z,ry);
 [-.16,.16].forEach(a=>mk(G.cyl(.022,.026,.5,6),'#7a4a2a',{p:[a,.25,0],to:g}));
 mk(G.box(.46,.28,.04),'#c99a5e',{p:[0,.48,0],to:g});mk(G.box(.38,.2,.01),'#f4ead7',{p:[0,.48,.024],to:g,ol:false});
 [.53,.48,.43].forEach((h,k)=>mk(G.box(k===1?.24:.3,.018,.006),k?'#8a6040':'#d62828',{p:[0,h,.03],to:g,ol:false,cast:false}));
 return g}
/* 钓鱼点：小木凳 + 支在叉棍上的鱼竿（竿梢垂线到浮漂）+ 竿根挂着一条鱼干。正面（鱼竿伸出去）朝 +z */
function fishingSpot(x,y,z,ry=0){const g=grp(x,y,z,ry);
 mk(G.box(.16,.08,.12),'#b9844b',{p:[-.18,.04,-.12],to:g});                               // 小木凳
 mk(G.cyl(.012,.014,.14,5),'#7a4a2a',{p:[0,.07,0],to:g});mk(G.box(.07,.012,.012),'#7a4a2a',{p:[0,.135,0],to:g,ol:false}); // 叉棍
 const rod=new THREE.Group();rod.position.set(0,.06,-.18);rod.rotation.x=1.17;g.add(rod);   // 鱼竿：根部压在地上，搭在叉棍上往前伸
 mk(G.cyl(.008,.013,.87,5),'#a8743f',{p:[0,.435,0],to:rod});
 mk(G.cyl(.002,.002,.44,3),'#ffffff',{p:[0,.18,.62],to:g,ol:false,cast:false});         // 鱼线
 const bob=new THREE.Group();bob.position.set(0,-.05,.62);g.add(bob);                     // 浮漂（池塘水面高度附近）
 mk(G.sph(.028,8,6),'#e8392c',{to:bob,ol:false});mk(G.sph(.028,8,6,0,2*PI,0,PI/2),'#ffffff',{p:[0,.002,0],to:bob,ol:false});
 const f=new THREE.Group();f.position.set(.06,.08,.02);g.add(f);                          // 鱼干：挂在叉棍边上
 mk(G.sph(.04,8,6),'#d9a35a',{s:[.5,1.4,.25],to:f});mk(G.cone(.03,.04,3),'#c48a45',{p:[0,-.07,0],r:[PI,0,0],s:[1,1,.3],to:f,ol:false});
 A.push(t=>{bob.position.y=-.05+Math.sin(t*2.2)*.008;f.rotation.z=Math.sin(t*1.5)*.15});
 return g}
