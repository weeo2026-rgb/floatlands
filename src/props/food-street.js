/* ---------- 好食友街区：食物造型的房子（好生活之城）----------
   主食、蔬果、奶、甜点挨在一起，一样大、一样亲切，不分好坏。
   正面朝本地 +z，约一格大；每栋的实体合成一个网格加一层描边，亮着的窗另算，一栋约 3 次绘制 */
function foodHouse(x,y,z,ry,s,build){const g=grp(x,y,z,ry,s),B=[],L=[];build(B,L);bakeOL(B,g,.014);
 if(L.length){const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(L),GLOW);g.add(m)}return g}
const litWin=(L,geo,x,y,z,ry=0)=>{const q=geo.index?geo.toNonIndexed():geo;q.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z));L.push(q)};
/* 门（带一级小台阶）和条纹雨棚，几栋共用 */
function foodDoor(B,x,z,col='#8a5532'){bk(B,G.box(.24,.34,.06),'#fff6e6',x,.17,z);bk(B,G.box(.18,.3,.08),col,x,.15,z);bk(B,G.sph(.014,6,4),'#ffd166',x+.055,.15,z+.045);bk(B,G.box(.3,.03,.12),'#e6d3b4',x,.015,z+.07)}
function foodAwning(B,x,y,z,w,col,n=6){for(let k=0;k<n;k++)bk(B,G.box(w/n,.022,.2),k%2?'#fffaf0':col,x-w/2+w/n*(k+.5),y,z,0,[1,1,1],.45)}
/* 平面轮廓挤出一定厚度，竖着、朝 +z，前后居中 */
function slabGeo(s,d,bev=.03){const g=new THREE.ExtrudeGeometry(s,{depth:d-bev*2,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:8});g.translate(0,0,-(d-bev*2)/2);return g}

/* 饭碗：街区的地标。大碗是墙，米饭是屋顶，一双筷子当烟囱 */
function riceBowl(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const BL='#4f8fd0';
 bk(B,G.cyl(.4,.43,.07,24),'#f7f3ea',0,.035,0);bk(B,G.cyl(.62,.42,.4,28),'#fffaf0',0,.27,0);bk(B,G.cyl(.605,.545,.13,28),BL,0,.345,0,0,[1.012,1,1.012]);bk(B,G.cyl(.65,.63,.06,28),BL,0,.49,0);
 bk(B,G.sph(.59,24,14),'#fffdf6',0,.5,0,0,[1,.62,1]);for(let k=0;k<11;k++){const a=k*2.4,r=.16+(k%4)*.1;bk(B,G.ico(.085,1),k%3?'#ffffff':'#f6efdf',Math.cos(a)*r,.5+.365*Math.sqrt(1-r*r/.36)-.03,Math.sin(a)*r,a,[1.25,.7,.9])}
 bk(B,G.cyl(.2,.22,.03,14),'#ffffff',.17,.8,.2,0,[1.15,1,1],.42,-.24);bk(B,G.sph(.095,12,8),'#ffb52e',.18,.825,.215,0,[1,.7,1]);                       // 煎蛋
 for(const [a,b,k] of [[-.3,.24,1],[-.13,.36,.85]]){bk(B,G.cyl(.035,.045,.12,6),'#a9d47a',a,.77,b);bk(B,G.ico(.085*k,1),'#4fae58',a,.86,b);bk(B,G.ico(.06*k,1),'#5fc068',a+.06,.84,b+.03);bk(B,G.ico(.06*k,1),'#459c4e',a-.055,.845,b+.02)} // 西兰花
 bk(B,G.cyl(.11,.11,.035,12),'#ff8f5a',-.2,.86,-.08,0,[1,1,1],.2,.3);bk(B,G.cyl(.1,.1,.035,12),'#ffa06a',-.06,.88,-.12,0,[1,1,1],.1,-.1);bk(B,G.sph(.1,10,8),'#ee4a3a',.36,.75,-.02);                    // 胡萝卜片、小番茄
 for(const o of [0,.09])bk(B,G.cyl(.016,.024,1.0,6),'#c9824a',.2+o,1.04,-.27-o*.4,0,[1,1,1],-.42,-.36);                                       // 筷子
 bk(B,G.box(.36,.4,.24),'#fff3dc',0,.2,.46);foodDoor(B,0,.585);foodAwning(B,0,.42,.64,.44,'#e4573f');
 for(const k of [-1,1])for(const a of [.72,1.25])litWin(L,G.box(.15,.13,.03),Math.sin(a)*.525*k,.235,Math.cos(a)*.525,a*k)})}
/* 吐司：习惯打卡的地方。切片面包，黄油在顶上化开，门边一块打勾的牌子 */
function toastHouse(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const sh=k=>{const w=.36*k,h=.78*k,p=new THREE.Shape();p.moveTo(-w*.9,0);p.lineTo(w*.9,0);p.lineTo(w*.9,h*.56);p.bezierCurveTo(w*1.38,h*.66,w*1.2,h*1.04,w*.6,h);p.quadraticCurveTo(0,h*.93,-w*.6,h);p.bezierCurveTo(-w*1.2,h*1.04,-w*1.38,h*.66,-w*.9,h*.56);p.lineTo(-w*.9,0);return p};
 bk(B,slabGeo(sh(1),.62),'#c9803f',0,.02,0);for(const k of [-1,1])bk(B,slabGeo(sh(.87),.03,.008),'#ffe2ae',0,.045,k*.312);
 bk(B,G.box(.34,.1,.3),'#ffd84a',.02,.85,.02,.25);bk(B,G.box(.3,.03,.36),'#ffe27a',.02,.8,.1,.1);for(const [a,h] of [[-.08,.12],[.06,.2],[.17,.09]])bk(B,G.box(.08,h,.03),'#ffd84a',a,.8-h/2,.332); // 黄油淌下来
 foodDoor(B,-.13,.34);foodAwning(B,-.13,.4,.42,.34,'#ff9a4a',4);litWin(L,G.box(.2,.17,.02),.16,.27,.335);bk(B,G.box(.24,.03,.05),'#a8662f',.16,.17,.345);
 bk(B,G.cyl(.018,.022,.4,6),'#8a5532',.43,.2,.42);bk(B,G.cyl(.13,.13,.04,18),'#4fb06a',.43,.48,.42,0,[1,1,1],PI/2);                          // 打勾牌
 bk(B,G.box(.035,.08,.02),'#ffffff',.392,.462,.45,0,[1,1,1],0,.75);bk(B,G.box(.035,.15,.02),'#ffffff',.455,.485,.45,0,[1,1,1],0,-.65)})}
/* 饭团：圆角三角，海苔就是门脸 */
function onigiriHouse(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const p=new THREE.Shape();p.moveTo(-.3,0);p.lineTo(.3,0);p.quadraticCurveTo(.47,.02,.41,.2);p.lineTo(.13,.74);p.quadraticCurveTo(0,.92,-.13,.74);p.lineTo(-.41,.2);p.quadraticCurveTo(-.47,.02,-.3,0);
 bk(B,slabGeo(p,.52,.05),'#fffdf6',0,.04,0);bk(B,G.box(.46,.42,.66),'#35473f',0,.21,0);foodDoor(B,0,.345,'#d9634a');
 for(const [a,b] of [[-.1,.62],[.07,.68],[.0,.53],[-.2,.5],[.2,.5]])bk(B,G.sph(.018,6,4),'#5a4a3a',a,b+.04,.265,0,[.7,1.3,.6]);bk(B,G.sph(.095,12,8),'#ef5a5a',0,.93,0);                                         // 芝麻、梅子
 for(const k of [-1,1])litWin(L,G.box(.02,.15,.2),k*.235,.24,0)})}
/* 牛奶盒：本来就长得像房子 */
function milkHouse(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const W=.62,H=.86,BL='#5aa9e6';bk(B,G.box(W,H,W),'#ffffff',0,H/2,0);bk(B,G.box(W+.012,.2,W+.012),BL,0,H-.12,0);
 const r=new THREE.Shape();r.moveTo(-W/2,0);r.lineTo(W/2,0);r.lineTo(.03,.32);r.lineTo(-.03,.32);bk(B,slabGeo(r,W,0),'#eaf5ff',0,H,0,PI/2);bk(B,G.box(W,.13,.05),BL,0,H+.36,0);bk(B,G.cyl(.075,.075,.07,12),'#ee5a4a',0,H+.17,.2,0,[1,1,1],.72);
 for(const [a,b,w,h] of [[-.2,.42,.15,.1],[.19,.5,.13,.12],[-.02,.55,.1,.07]])bk(B,G.sph(.5,12,8),'#4a4550',a,b,W/2,0,[w,h,.02]);bk(B,G.sph(.5,12,8),'#4a4550',W/2,.46,-.12,0,[.02,.16,.18]);bk(B,G.sph(.5,12,8),'#4a4550',W/2,.24,.14,0,[.02,.1,.14]); // 奶牛斑
 foodDoor(B,0,.325,'#4f8fd0');litWin(L,G.box(.02,.15,.15),W/2+.006,.44,.13);litWin(L,G.box(.02,.15,.15),-W/2-.006,.4,0)})}
/* 苹果 */
function appleHouse(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const RD='#e8473c';bk(B,G.sph(.45,22,16),RD,0,.37,0,0,[1,.92,1]);for(const k of [-1,1])bk(B,G.sph(.25,14,10),RD,k*.17,.61,0,0,[1,.75,1.25]);
 bk(B,G.cyl(.025,.035,.26,6),'#7a4a2a',.02,.88,0,0,[1,1,1],0,-.2);bk(B,G.sph(.15,10,8),'#6cc35a',.19,.94,0,0,[1.15,.28,.6],0,.4);bk(B,G.sph(.07,8,6),'#ff9a8c',-.2,.6,.34,0,[1,1.3,.4]);
 bk(B,G.box(.3,.38,.2),'#ffe9c9',0,.19,.38);foodDoor(B,0,.485,'#5a9e4a');for(const k of [-1,1])litWin(L,G.cyl(.07,.07,.03,14).rotateX(PI/2),Math.sin(.85)*.445*k,.36,Math.cos(.85)*.445,.85*k)})}
/* 布丁：焦糖顺着边淌下来，顶上一颗樱桃 */
function puddingHouse(x,y,z,ry=0,s=1){return foodHouse(x,y,z,ry,s,(B,L)=>{const CA='#a85a26';bk(B,G.cyl(.53,.55,.04,24),'#ffffff',0,.02,0);bk(B,G.cyl(.34,.47,.56,24),'#ffd76a',0,.32,0);bk(B,G.cyl(.35,.365,.1,24),CA,0,.62,0);
 for(let k=0;k<8;k++){const a=k*PI/4+.3,h=[.14,.22,.1,.18][k%4];bk(B,G.cyl(.05,.05,h,8),CA,Math.cos(a)*.365,.6-h/2,Math.sin(a)*.365);bk(B,G.sph(.05,8,6),CA,Math.cos(a)*(.365+h*.1),.6-h,Math.sin(a)*(.365+h*.1))}
 bk(B,G.sph(.13,12,8),'#fffaf0',0,.69,0,0,[1.2,.6,1.2]);bk(B,G.sph(.085,10,8),'#e4384a',0,.8,0);bk(B,G.cyl(.008,.008,.16,4),'#5a7a3a',.03,.9,0,0,[1,1,1],0,-.4);
 bk(B,G.box(.3,.37,.18),'#fff3dc',0,.185,.4);foodDoor(B,0,.495,'#b5683a');for(const k of [-1,1])litWin(L,G.box(.13,.13,.03),Math.sin(.8)*.435*k,.27,Math.cos(.8)*.435,.8*k)})}
/* 一起吃的长桌：一桌子什么都有，两边小凳子 */
function longTable(x,y,z){const g=grp(x,y,z),B=[];bk(B,G.box(1.8,.045,.5),'#fff6e6',0,.25,0);bk(B,G.box(1.81,.02,.16),'#ff9a7a',0,.265,0);for(const a of [-.75,.75])for(const b of [-.17,.17])bk(B,G.box(.05,.23,.05),'#b9793f',a,.115,b);
 for(const a of [-.55,0,.55])for(const b of [-.42,.42])bk(B,G.cyl(.085,.07,.14,10),'#c98b55',a,.07,b);
 const plate=(a,b,r=.1)=>bk(B,G.cyl(r,r*.75,.022,14),'#ffffff',a,.285,b);
 plate(-.72,.02,.13);bk(B,G.ico(.07,1),'#6cc35a',-.75,.32,0);bk(B,G.ico(.055,1),'#8bd05f',-.68,.32,.05);bk(B,G.sph(.032,8,6),'#ee4a3a',-.71,.35,.06);          // 沙拉
 for(const [a,b] of [[-.42,.13],[-.05,-.13],[.5,.14]]){bk(B,G.cyl(.075,.045,.06,12),'#4f8fd0',a,.3,b);bk(B,G.sph(.066,10,6),'#fffdf6',a,.33,b,0,[1,.7,1])}   // 米饭
 plate(-.25,0,.12);bk(B,G.sph(.075,10,8),'#e9b26a',-.25,.325,0,.4,[1.4,.7,.85]);                                                                                 // 面包
 plate(.2,.02,.13);bk(B,G.cyl(.09,.09,.09,14),'#ffd6e0',.2,.34,.02);bk(B,G.cyl(.092,.092,.03,14),'#fffaf0',.2,.395,.02);bk(B,G.sph(.03,8,6),'#e4384a',.2,.425,.02); // 蛋糕
 plate(.72,-.02,.13);bk(B,G.sph(.055,8,6),'#ffb52e',.68,.33,-.04);bk(B,G.sph(.055,8,6),'#e8473c',.77,.33,0);bk(B,G.sph(.05,8,6),'#8f7cd8',.72,.33,.05);     // 水果
 bakeOL(B,g);return g}

/* ---------- 社区公园 ---------- */
/* 凉亭：六根柱子，能走进去 */
function gazebo(x,y,z,s=1){const g=grp(x,y,z,0,s),B=[];bk(B,G.cyl(.56,.6,.05,6),'#f4e6cf',0,.025,0,PI/6);for(let i=0;i<6;i++){const a=i*PI/3+PI/6;bk(B,G.cyl(.028,.032,.86,6),'#fffaf0',Math.cos(a)*.46,.47,Math.sin(a)*.46)}
 bk(B,G.cyl(.54,.54,.05,6),'#fffaf0',0,.9,0,PI/6);bk(B,G.cone(.68,.34,6),'#e58f6b',0,1.09,0,PI/6);bk(B,G.cyl(.05,.07,.06,6),'#fffaf0',0,1.27,0);bk(B,G.sph(.06,10,8),'#ffd166',0,1.34,0);bakeOL(B,g);return g}
function seesaw(x,y,z,ry=0){const g=grp(x,y,z,ry),b=new THREE.Group();b.position.y=.17;g.add(b);mk(G.cone(.1,.18,6),'#3aa59a',{p:[0,.09,0],to:g});const B=[];bk(B,G.box(.86,.035,.12),'#ffb04a',0,0,0);
 for(const k of [-1,1]){bk(B,G.box(.12,.03,.13),'#ff7a6a',k*.36,.03,0);bk(B,G.cyl(.01,.01,.12,5),'#5b6b8a',k*.25,.07,0);bk(B,G.cyl(.012,.012,.12,5),'#5b6b8a',k*.25,.13,0,0,[1,1,1],PI/2)}bakeOL(B,b);A.push(t=>b.rotation.z=Math.sin(t*1.3)*.24);return g}
function sandpit(x,y,z){const g=grp(x,y,z),B=[];bk(B,G.cyl(.36,.36,.05,8),'#d99a55',0,.025,0);bk(B,G.cyl(.31,.31,.02,8),'#ffe6a8',0,.05,0);bk(B,G.cone(.1,.12,8),'#f5d58a',-.08,.11,-.06);bk(B,G.cyl(.05,.04,.08,8),'#ff7a6a',.13,.1,.06);bk(B,G.box(.02,.015,.14),'#4f8fd0',.0,.07,.16,.7);bakeOL(B,g);return g}

/* ---------- 汽车和红绿灯 ----------
   脑花高 .58、宽 .41：车长 .82、宽 .42、高约 .45。
   每条斑马线一组灯（两个方向同时变），绿 8 秒 → 黄 1.5 秒 → 红 6.5 秒，三组错开。
   车：红灯停在停车线后，黄灯来得及停就停；跟车留距离；前面有脑花一定停下等，不会撞上去 */
const TRAFFIC={green:8,yellow:1.5,red:6.5,speed:1.25,len:.82,w:.42,lane:.24};
function trafficLights(P,y){const Q=TRAFFIC,CY=Q.green+Q.yellow+Q.red,B=[],lit=new THREE.CylinderGeometry(.034,.034,.104,12).rotateX(PI/2),pl=new THREE.BoxGeometry(.055,.07,.084),M=c=>new THREE.MeshBasicMaterial({color:c}),RED=M('#ff4438'),YEL=M('#ffd23f'),GRN=M('#3fe07a'),g=new THREE.Group();CUR.add(g);
 const S=P.map(([x,z,ns],i)=>({x,z,ns,t:i*5.3,state:'green',h:[]}));
 for(const o of S)for(const k of [-1,1]){const d=o.ns?[0,k]:[k,0],r=[-d[1],d[0]],al=o.ns?.95:.6,la=o.ns?.56:.6,px=o.x-d[0]*al+r[0]*la,pz=o.z-d[1]*al+r[1]*la,ry=o.ns?0:PI/2,e=new THREE.Group();e.position.set(px,y,pz);e.rotation.y=ry;g.add(e); // 立在来车方向的右手边；南北向的退后一点，默认镜头里两根才不会叠成一根
  bk(B,G.cyl(.02,.026,.9,6),'#4a5164',px,y+.45,pz);bk(B,G.cyl(.05,.055,.04,8),'#4a5164',px,y+.02,pz);bk(B,G.box(.13,.36,.09),'#333949',px,y+1.0,pz,ry);bk(B,G.box(.15,.025,.12),'#4a5164',px,y+1.19,pz,ry);
  for(const [q,c] of [[.11,'#6b2f35'],[0,'#6b5a2f'],[-.11,'#2f5a42']])bk(B,G.cyl(.034,.034,.1,12),c,px,y+1.0+q,pz,ry,[1,1,1],PI/2);bk(B,G.box(.075,.18,.07),'#333949',px,y+.58,pz,ry+PI/2);                   // 行人灯：对着过马路的人
  const a=new THREE.Mesh(lit,GRN),b=new THREE.Mesh(pl,RED);b.position.y=.62;b.rotation.y=PI/2;e.add(a,b);o.h.push([a,b])}
 bakeOL(B,g,.012);
 const upd=dt=>{for(const o of S){o.t=(o.t+dt)%CY;const q=o.t,s=o.state=q<Q.green?'green':q<Q.green+Q.yellow?'yellow':'red',u=q-Q.green-Q.yellow,walk=u>.7&&u<Q.red-.6,blink=u>Q.red-2.2&&Math.floor(u*4)%2===0;
  for(const [a,b] of o.h){a.material=s==='green'?GRN:s==='yellow'?YEL:RED;a.position.y=1+(s==='green'?-.11:s==='yellow'?0:.11);b.material=walk?GRN:RED;b.position.y=walk?.54:.62;b.visible=!(walk&&blink)}}};
 upd(0);return{S,upd}}
function cityCar(col,kind){const g=new THREE.Group(),B=[];CUR.add(g);
 bk(B,G.box(.42,.16,.82),col,0,.165,0);bk(B,G.box(.36,.17,.46),'#33435c',0,.32,-.05);bk(B,G.box(.38,.035,.44),col,0,.42,-.05);for(const k of [-1,1])bk(B,G.box(.02,.17,.05),col,k*.176,.32,-.05); // 车身、车窗、车顶
 bk(B,G.box(.43,.045,.84),'#e9ecf2',0,.095,0);for(const k of [-1,1]){bk(B,G.box(.09,.06,.02),'#fff2b0',k*.14,.18,.412);bk(B,G.box(.08,.05,.02),'#e4384a',k*.15,.19,-.412)}
 for(const a of [-.19,.19])for(const b of [-.26,.26]){bk(B,G.cyl(.088,.088,.07,12),'#2b2d3a',a,.088,b,0,[1,1,1],0,PI/2);bk(B,G.cyl(.04,.04,.076,8),'#dfe3ea',a,.088,b,0,[1,1,1],0,PI/2)}
 if(kind==='taxi')bk(B,G.box(.16,.06,.08),'#fffaf0',0,.465,-.05);if(kind==='luggage'){bk(B,G.box(.24,.07,.2),'#c98b55',0,.47,-.1);bk(B,G.box(.13,.05,.13),'#3aa59a',.02,.53,-.1)}
 bakeOL(B,g,.014);g.traverse(o=>o.userData.noBlock=true);return g}
/* pts 路中线折线，y 路面高度，zebra 斑马线 [x,z,朝向]。两条车道，靠右走 */
function cityTraffic(pts,y,zebra){const Q=TRAFFIC,HL=Q.len/2,TL=trafficLights(zebra,.3),C=[['#ffc83d','taxi'],['#ffffff',''],['#ff6b62','luggage'],['#4a90e2',''],['#7bd389','luggage'],['#ffb0c8','']],lanes=[],solid=[];let n=0;
 for(const line of [pts,pts.slice().reverse()]){const d=line.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-line[i][0],p[1]-line[i][1]);return[(p[0]-line[i][0])/l,(p[1]-line[i][1])/l]}),q=line.map((p,i)=>{const a=d[Math.max(0,i-1)],b=d[Math.min(d.length-1,i)],same=a===b;return[p[0]-(same?a[1]:a[1]+b[1])*Q.lane,p[1]+(same?a[0]:a[0]+b[0])*Q.lane]});
  const len=[0];for(let i=1;i<q.length;i++)len.push(len[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const L=len[len.length-1];
  const at=s=>{s=Math.max(0,Math.min(L,s));let i=1;while(i<q.length-1&&len[i]<s)i++;const f=(s-len[i-1])/(len[i]-len[i-1]);return[q[i-1][0]+(q[i][0]-q[i-1][0])*f,q[i-1][1]+(q[i][1]-q[i-1][1])*f]};
  const stops=TL.S.map(o=>{let s=0,b=9;for(let u=0;u<=L;u+=.02){const p=at(u),e=Math.hypot(p[0]-o.x,p[1]-o.z);if(e<b){b=e;s=u}}return{o,z:s,s:s-.5-HL}}).sort((a,b)=>a.s-b.s); // s：车停在线后时车身中心的位置
  const cars=[0,1,2].map(k=>{const [col,kind]=C[n++%C.length],c={g:cityCar(col,kind),s:HL+.1+k*(L-1)/3,v:Q.speed,wait:0,p:[{g:{position:new THREE.Vector3(0,-99,0)},r:.18},{g:{position:new THREE.Vector3(0,-99,0)},r:.18}]};solid.push(...c.p);return c});
  lanes.push({L,at,stops,cars})}
 const pose=(l,c)=>{const on=c.wait<=0,a=l.at(c.s-.24),b=l.at(c.s+.24),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,r=Math.atan2(b[0]-a[0],b[1]-a[1]),k=on?Math.max(.001,Math.min(1,(c.s-.25)*2.2,(l.L-.25-c.s)*2.2)):.001;
  c.x=x;c.z=z;c.fx=Math.sin(r);c.fz=Math.cos(r);c.g.visible=on;c.g.position.set(x,y,z);c.g.rotation.y=r;c.g.scale.setScalar(k);c.p.forEach((m,i)=>m.g.position.set(x+c.fx*(i?-.22:.22),k>.6?y:-99,z+c.fz*(i?-.22:.22)))};
 const step=dt=>{const who=typeof NH_ALL!=='undefined'?NH_ALL.map(o=>o.g.position):[];if(window.WALK){const p=WALK.pos;who.push({x:p[0],y:p[1],z:p[2]})}
  for(const l of lanes)for(const c of l.cars){
   if(c.wait>0){c.wait-=dt;if(c.wait<=0){if(l.cars.some(o=>o!==c&&o.wait<=0&&o.s<HL*2+.6))c.wait=.3;else{c.s=.25;c.v=Q.speed*.7}}pose(l,c);continue}
   let D=9;const brake=c.v*c.v/5.2;
   for(const o of l.cars)if(o!==c&&o.wait<=0&&o.s>c.s)D=Math.min(D,o.s-c.s-Q.len-.24);                                             // 前车
   for(const t of l.stops){const e=t.s-c.s;if(e<-.06)continue;const st=t.o.state;let stop=st==='red'||(st==='yellow'&&e>brake-.02);     // 灯
    if(!stop)stop=l.cars.some(o=>o!==c&&o.wait<=0&&o.s>c.s&&o.v<.15&&o.s-HL-t.z-.4<Q.len+.1&&o.s>t.z);                                    // 前面堵着就别停在斑马线上
    if(stop)D=Math.min(D,e)}
   for(const p of who){if(p.y>y+.5)continue;const ex=p.x-c.x,ez=p.z-c.z,f=ex*c.fx+ez*c.fz,w=Math.abs(ex*c.fz-ez*c.fx);if(f>0&&f<2&&w<Q.w/2+.15)D=Math.min(D,f-HL-.3)} // 脑花
   c.v=Math.min(Q.speed,c.v+1.5*dt,Math.sqrt(5.2*Math.max(0,D)));if(c.v<.03)c.v=0;c.s+=Math.min(c.v*dt,Math.max(0,D));
   if(c.s>l.L-.25){c.wait=1.5+(c.s*7919%1)*2.5;c.v=0}pose(l,c)}};
 for(const l of lanes)l.cars.forEach(c=>pose(l,c));
 window.MOVERS=solid;window.CARS={lanes,lights:TL.S};                                                                                // 自由行走页：主角也走不进车里
 A.push((t,dt)=>{dt=Math.min(.05,dt||0);TL.upd(dt);step(dt)})}
