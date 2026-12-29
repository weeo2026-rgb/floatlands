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
function mascot(x,y,z,s=1,ry=-.5){const g=grp(x,y,z,ry,s);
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
/* 能走进去的玻璃连栋大棚：矮墙 + 白框 + 玻璃，南面开着门。box [x0,z0,x1,z1] · door [左,右] · bays 几个尖顶（前后排开）。组的原点在门口 */
function glassHouse(y,box,door,bays=2){const [x0,z0,x1,z1]=box,ox=(door[0]+door[1])/2,g=grp(ox,y,z1),P=CUR,F=[],Q=[],Hh=1.12,RG=.48,w='#fbfaf5';CUR=g;
 const X0=x0-ox,X1=x1-ox,D=z1-z0,d0=door[0]-ox,d1=door[1]-ox,cx=(X0+X1)/2,W=X1-X0;
 const low=(a,b,c,d)=>bk(F,G.box(Math.abs(b-a)+.08,.24,Math.abs(d-c)+.08),'#e9e4d8',(a+b)/2,.12,(c+d)/2);
 low(X0,X1,-D,-D);low(X0,X0,-D,0);low(X1,X1,-D,0);low(X0,d0,0,0);low(d1,X1,0,0);
 const rod=(a,b)=>{const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),L=p.distanceTo(q),o=new THREE.Object3D();o.position.copy(p).lerp(q,.5);o.lookAt(q);const e=G.box(.035,.035,L);e.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(o.quaternion));bk(F,e,w,o.position.x,o.position.y,o.position.z)};
 const n=5,bd=D/bays,Z=[];for(let b=0;b<bays;b++)Z.push([-bd*b,-bd*(b+1)]);
 for(let i=0;i<=n;i++){const x=X0+W*i/n;if(!(x>d0&&x<d1))rod([x,.2,0],[x,Hh,0]);rod([x,.2,-D],[x,Hh,-D]);for(const [a,b] of Z){rod([x,Hh,a],[x,Hh+RG,(a+b)/2]);rod([x,Hh,b],[x,Hh+RG,(a+b)/2])}}
 for(const x of [d0,d1])rod([x,.2,0],[x,Hh,0]);rod([X0,Hh,0],[X1,Hh,0]);for(const [a,b] of Z){rod([X0,Hh,b],[X1,Hh,b]);rod([X0,Hh+RG,(a+b)/2],[X1,Hh+RG,(a+b)/2]);for(const x of [X0,X1])rod([x,.2,(a+b)/2],[x,Hh+RG,(a+b)/2]),rod([x,.2,b],[x,Hh,b])}
 for(const x of [X0,X1])rod([x,Hh,0],[x,Hh,-D]);for(let b=1;b<bays;b++)for(const x of [X0+W*.22,X1-W*.22])rod([x,.1,-bd*b],[x,Hh,-bd*b]); // 天沟底下的柱子，立在种植槽里
 bk(F,G.box(d1-d0-.06,.02,.26),'#c9a06a',(d0+d1)/2,.012,.14);                          // 门口的脚垫
 bake(F);CUR=P;
 const T=[],quad=(a,b,c,d)=>T.push(...a,...b,...c,...a,...c,...d),tri=(a,b,c)=>T.push(...a,...b,...c),pane=(a,b,z)=>quad([a,.24,z],[b,.24,z],[b,Hh,z],[a,Hh,z]);
 pane(X0,d0,0);pane(d1,X1,0);pane(X0,X1,-D);for(const x of [X0,X1])quad([x,.24,0],[x,.24,-D],[x,Hh,-D],[x,Hh,0]);
 for(const [a,b] of Z){const m=(a+b)/2;for(const x of [X0,X1])tri([x,Hh,a],[x,Hh,b],[x,Hh+RG,m]);quad([X0,Hh,a],[X1,Hh,a],[X1,Hh+RG,m],[X0,Hh+RG,m]);quad([X0,Hh,b],[X1,Hh,b],[X1,Hh+RG,m],[X0,Hh+RG,m])}
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(T,3));
 const pm=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({color:'#c9f0f4',transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide}));pm.raycast=()=>{};g.add(pm); // 点得到里面的番茄和地面
 return g}
/* 大棚里的一条种植槽 */
function plantBed(B,x0,x1,y,z){bk(B,G.box(x1-x0+.24,.15,.26),'#c9a27a',(x0+x1)/2,y+.075,z);bk(B,G.box(x1-x0+.18,.02,.2),'#7a4f30',(x0+x1)/2,y+.152,z)}
/* 番茄冻库：雪白的保温库房，屋顶积雪、檐下冰棱，顶上一颗冻在冰块里的番茄。门留着一条缝往外冒冷气。
   userData.cold.open＝1 门推开（里面是亮的）。正面朝本地 +z */
function coldStore(x,y,z,ry=0){const g=grp(x,y,z,ry),P=CUR,B=[],W=1.7,D=1.25,Hh=1.02,C1=g.userData.cold={open:0,e:0},f=D/2;CUR=g;
 bk(B,G.box(W+.1,.08,D+.1),'#8fa9ba',0,.04,0);bk(B,G.box(W,Hh,D),'#e6f1f6',0,.08+Hh/2,0);
 for(const a of [-.62,-.42,.42,.62])bk(B,G.box(.025,Hh-.06,.01),'#bcd5e2',a,.1+Hh/2,f+.004);for(const a of [-.35,0,.35])bk(B,G.box(.01,Hh-.06,.025),'#bcd5e2',W/2+.004,.1+Hh/2,a);
 bk(B,G.box(W+.14,.1,D+.14),'#6fa3c4',0,.13+Hh,0);
 [[-.5,-.2,.42],[.05,-.28,.5],[.55,-.1,.4],[-.2,.2,.36],[.4,.28,.3],[-.62,.3,.26]].forEach(([a,c,r],i)=>bk(B,G.sph(r,10,6),'#ffffff',a,.17+Hh,c,i,[1,.22,.8])); // 屋顶的雪
 for(let i=0;i<11;i++){const a=(i/10-.5)*(W+.02);if(Math.abs(a)<.3)continue;const h=.1+(i*7%5)*.025;bk(B,G.cone(.026,h,5),'#cfeefa',a,.08+Hh-h/2,f+.045,0,[1,1,1],PI)}
 for(let i=0;i<6;i++){const h=.09+(i*5%4)*.03;bk(B,G.cone(.026,h,5),'#cfeefa',W/2+.045,.08+Hh-h/2,(i/5-.5)*1.1,0,[1,1,1],PI)}
 bk(B,G.box(.8,.94,.05),'#6fa3c4',0,.55,f+.02);bk(B,G.box(.62,.8,.02),'#bfeaf8',0,.5,f+.05);bk(B,G.box(.34,.62,.02),'#f2fdff',0,.42,f+.056); // 门框 + 门里的亮光
 bk(B,G.box(.3,.2,.28),'#a9bfcc',-.55,.28+Hh,-.28);bk(B,G.cyl(.09,.09,.03,10),'#5d7687',-.55,.395+Hh,-.28); // 制冷机
 bk(B,G.sph(.17,14,10),'#e8392c',.3,.42+Hh,.12,0,[1.08,.9,1.08]);for(let k=0;k<5;k++)bk(B,G.cone(.03,.12,4),'#3f9a45',.3+Math.sin(k*1.257)*.06,.565+Hh,.12+Math.cos(k*1.257)*.06,k*1.257,[1,1,.5],PI/2-.3);
 bake(B);
 const ice=new THREE.Mesh(G.box(.5,.46,.5),new THREE.MeshBasicMaterial({color:'#a9e2f5',transparent:true,opacity:.38,depthWrite:false}));ice.position.set(.3,.4+Hh,.12);ice.rotation.y=.35;g.add(ice);
 const door=new THREE.Group();door.position.set(-.31,.1,f+.075);g.add(door);CUR=door;{const E=[];bk(E,G.box(.62,.8,.07),'#a9c9da',.31,.4,0);bk(E,G.box(.5,.68,.02),'#c4dde9',.31,.4,.04);bk(E,G.box(.045,.26,.05),'#ffd166',.53,.42,.06);for(const h of [.14,.66])bk(E,G.box(.12,.05,.03),'#5d7687',.06,h,.045);bake(E).userData.noBlock=true}CUR=P;
 // 冷气：贴着地往外滚的几团白气，1 次绘制
 const n=9,o=new THREE.Object3D(),im=new THREE.InstancedMesh(G.ico(.13,1),new THREE.MeshBasicMaterial({color:'#f6fcff'}),n);im.frustumCulled=false;im.userData.noBlock=true;im.raycast=()=>{};g.add(im);
 A.push((t,dt)=>{C1.e+=(C1.open-C1.e)*Math.min(1,(dt||0)*5);door.rotation.y=-(.2+C1.e*1.65);
  for(let i=0;i<n;i++){const k=(t*.32+i/n)%1,sp=.16+C1.e*.12,a=(i*2.4)%2-1;o.position.set(.16-C1.e*.12+a*(.06+k*sp*1.6),.1+Math.sin(k*3+i)*.03+k*.05,f+.1+k*(.42+C1.e*.25));const s=Math.sin(Math.min(1,k*1.15)*PI)*(.75+(i%3)*.22);o.scale.set(Math.max(.001,s),Math.max(.001,s*.72),Math.max(.001,s));o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.instanceMatrix.needsUpdate=true});
 return g}
/* 稻草人：露天番茄田边上的记号 */
function scarecrow(x,y,z,ry=0){const g=grp(x,y,z,ry),P=CUR,B=[],b=new THREE.Group();g.add(b);CUR=b;
 bk(B,G.cyl(.03,.035,1,6),'#8a5a32',0,.5,0);bk(B,G.cyl(.024,.024,.78,6),'#8a5a32',0,.66,0,0,[1,1,1],0,PI/2);
 bk(B,G.box(.3,.36,.17),'#5a8fc0',0,.56,0);for(const k of [-1,1]){bk(B,G.box(.2,.13,.13),'#5a8fc0',k*.22,.66,0);bk(B,G.cone(.07,.13,6),'#f2c94c',k*.38,.66,0,0,[1,1,1],0,k*PI/2)}
 bk(B,G.cone(.16,.12,7),'#f2c94c',0,.36,0);bk(B,G.box(.24,.06,.2),'#d8402f',0,.76,0);
 bk(B,G.sph(.14,12,9),'#f4e0b6',0,.92,0);bk(B,G.cyl(.25,.26,.025,14),'#e8b64c',0,1.0,0);bk(B,G.cone(.15,.2,10),'#f2c94c',0,1.1,0);
 for(const k of [-1,1])bk(B,G.sph(.018,6,4),'#2a1b33',k*.05,.93,.133);bk(B,G.box(.07,.012,.01),'#2a1b33',0,.875,.133);
 bake(B);CUR=P;sway(b,.03);return g}
/* 一段木围栏，烘焙进大网格（不单独占绘制） */
function penFence(B,a,b,y,col='#f3e6cf'){const [x1,z1]=a,[x2,z2]=b,L=Math.hypot(x2-x1,z2-z1),ry=-Math.atan2(z2-z1,x2-x1),n=Math.max(1,Math.round(L/.5));
 for(let k=0;k<=n;k++)bk(B,G.box(.07,.34,.07),col,x1+(x2-x1)*k/n,y+.17,z1+(z2-z1)*k/n);[.13,.26].forEach(h=>bk(B,G.box(L,.045,.03),col,(x1+x2)/2,y+h,(z1+z2)/2,ry))}
