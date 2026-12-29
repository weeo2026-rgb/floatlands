/* 右上角小地图：整块地的平面缩略图，朝向固定（＝刚落地时的镜头方向，屏幕往上就是地图往上），转镜头时地图不转、只有视野扇形跟着转。
   底图不用手画：直接读地块数据（格子颜色、高度、水面、挡路的建筑、树的位置）涂成圆角色块，只在打开 / 换尺寸时画一次；
   每秒重画约 20 次的只有上面一层记号（主角、任务、彩蛋、火车、小船），不碰 3D 画面。
   哪里标「!」「?」写在 src/content/content.js 的 map 里。walk.js 建好地块后调用 MiniMap(o)。 */
(()=>{
const INK='#2b2140',PI2=Math.PI*2;
const rgb=c=>{const n=parseInt(new THREE.Color(c).getHexString(),16);return[n>>16,n>>8&255,n&255]};
// 场景里有光照，看着比原色亮；地图没有光照，直接提亮提鲜，不然发灰
const vivid=c=>{const m=(c[0]+c[1]+c[2])/3;return c.map(v=>Math.max(0,Math.min(255,(m+(v-m)*1.18)*1.17+4))|0)};
const mul=(c,k)=>c.map(v=>Math.min(255,v*k)|0);

/* ---------- 地标小图：以 (0,0) 为中心、宽约 2 的坐标系里画 ---------- */
const poly=(g,p,c)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.stroke()};
const box=(g,x,y,w,h,c)=>poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);
const dot=(g,x,y,r,c,ry=r)=>{g.beginPath();g.ellipse(x,y,r,ry,0,0,PI2);g.fillStyle=c;g.fill();g.stroke()};
const house=(roof,wall='#fff3dc')=>g=>{box(g,-.68,-.1,1.36,.9,wall);poly(g,[[-.98,0],[0,-.92],[.98,0]],roof)};
const GLYPH={
 house:house('#e0604a'),railHouse:house('#d8402f'),glassHouse(g){g.save();g.scale(1.25,1);house('#a6e6e0','#e2fbf6')(g);g.restore();box(g,-.25,.15,.5,.65,'#5fae5b')},
 coldStore(g){box(g,-.95,-.55,1.9,1.4,'#e6f3fa');box(g,-1.08,-.85,2.16,.36,'#7fb4d6');box(g,-.32,.05,.64,.8,'#8fc4de')},
 scarecrow(g){box(g,-.08,-.2,.16,1.1,'#8a5a38');box(g,-.75,-.05,1.5,.2,'#5a8fc0');dot(g,0,-.45,.34,'#f4e0b6');poly(g,[[-.65,-.6],[0,-1.15],[.65,-.6]],'#f2c94c')},
 saloon:house('#b8723f','#f0c690'),barn:house('#d6453a','#ffd9c4'),greenhouse:house('#8fdcc6','#e2fbf2'),supermarket:house('#ffb347'),
 cafe:house('#c0563f'),oldHall:house('#7a95b8'),gym:house('#2f6fd6','#ffe08a'),tiki:house('#dcab55','#b97a4b'),iceCream:house('#ff9ac0'),
 riceBowl(g){dot(g,0,-.2,.72,'#fffdf4',.6);g.beginPath();g.moveTo(-.95,-.1);g.lineTo(.95,-.1);g.quadraticCurveTo(.8,.85,.35,.85);g.lineTo(-.35,.85);g.quadraticCurveTo(-.8,.85,-.95,-.1);g.closePath();g.fillStyle='#4f8fd0';g.fill();g.stroke()},
 toastHouse(g){g.beginPath();g.moveTo(-.65,.85);g.lineTo(-.65,-.05);g.bezierCurveTo(-1.2,-.3,-.9,-.9,-.4,-.85);g.lineTo(.4,-.85);g.bezierCurveTo(.9,-.9,1.2,-.3,.65,-.05);g.lineTo(.65,.85);g.closePath();g.fillStyle='#ffcf8a';g.fill();g.stroke();box(g,-.25,-.45,.5,.4,'#ffe14a')},
 onigiriHouse(g){poly(g,[[-.9,.8],[-.12,-.85],[.12,-.85],[.9,.8]],'#fffdf4');box(g,-.38,.1,.76,.7,'#35473f')},
 milkHouse(g){box(g,-.55,-.25,1.1,1.15,'#ffffff');poly(g,[[-.55,-.25],[-.2,-.8],[.2,-.8],[.55,-.25]],'#5aa9e6')},
 appleHouse(g){dot(g,0,.15,.8,'#e8473c',.72);box(g,-.07,-1,.14,.45,'#7a4a2a')},
 puddingHouse(g){poly(g,[[-.9,.8],[-.6,-.45],[.6,-.45],[.9,.8]],'#ffd76a');box(g,-.65,-.6,1.3,.4,'#a85a26');dot(g,0,-.75,.2,'#e4384a')},
 gazebo(g){box(g,-.6,-.1,.16,.9,'#fffaf0');box(g,.44,-.1,.16,.9,'#fffaf0');poly(g,[[-1,0],[0,-.85],[1,0]],'#e58f6b')},
 church(g){box(g,-.2,-1.05,.4,.9,'#fff3dc');house('#8d6fb0')(g)},
 talkHut(g){house('#e8b64c','#a85a4a')(g)},
 tent(g){poly(g,[[-.95,.7],[0,-.85],[.95,.7]],'#f29a4a');poly(g,[[-.28,.7],[0,-.1],[.28,.7]],'#8a4a2a')},
 campfire(g){g.beginPath();g.moveTo(0,-1);g.bezierCurveTo(1.15,-.1,.8,.85,0,.85);g.bezierCurveTo(-.8,.85,-1.15,-.1,0,-1);g.fillStyle='#ff8a3c';g.fill();g.stroke();g.lineWidth=0.001;dot(g,0,.38,.3,'#ffe27a')},
 vineCave(g){g.beginPath();g.arc(0,.6,.95,Math.PI,0);g.closePath();g.fillStyle='#8f86a8';g.fill();g.stroke();g.beginPath();g.arc(0,.6,.45,Math.PI,0);g.closePath();g.fillStyle=INK;g.fill()},
 banyan(g){box(g,-.22,.2,.44,.7,'#8a5a38');dot(g,0,-.2,.95,'#3f9a5c',.72)},
 hotSpring(g){dot(g,0,.25,.95,'#8fe6da',.62);g.save();g.strokeStyle='#ffffff';g.lineWidth*=1.6;for(const x of [-.35,.35]){g.beginPath();g.moveTo(x,.2);g.quadraticCurveTo(x-.28,-.2,x,-.5);g.quadraticCurveTo(x+.25,-.75,x,-1);g.stroke()}g.restore()},
 volcano(g){poly(g,[[-1,.8],[-.32,-.65],[.32,-.65],[1,.8]],'#b9785c');poly(g,[[-.4,-.45],[-.32,-.65],[.32,-.65],[.4,-.45],[.12,-.15],[-.1,-.4]],'#ff8a5c')},
 questBoard(g){box(g,-.62,.2,.18,.7,'#8a5a38');box(g,.44,.2,.18,.7,'#8a5a38');box(g,-.85,-.7,1.7,1.1,'#d99a55');box(g,-.4,-.45,.8,.6,'#fffaf0')},
 mascot(g){dot(g,0,.1,.88,'#ee4a3a',.78);poly(g,[[-.5,-.6],[0,-.4],[.5,-.6],[.12,-.75],[0,-1.05],[-.12,-.75]],'#4a9e4a')},
 windmill(g){poly(g,[[-.4,.95],[-.22,-.2],[.22,-.2],[.4,.95]],'#fff3dc');g.save();g.lineWidth*=3;g.beginPath();for(const a of [.5,2.07]){g.moveTo(Math.cos(a)*.95,Math.sin(a)*.95-.25);g.lineTo(-Math.cos(a)*.95,-Math.sin(a)*.95-.25)}g.stroke();g.lineWidth/=2.4;g.strokeStyle='#fff';g.stroke();g.restore()},
 cliffHome(g){box(g,-.95,-.85,1.9,1.7,'#b9603a');box(g,-.68,-.05,.62,.9,'#f3d3a4');box(g,.06,.25,.62,.6,'#e8bd8c')},
 rockPillar(g){box(g,-.3,-.35,.6,1.25,'#c4613c');box(g,-.5,-.85,1,.55,'#f0a46c')},
 flag(g){box(g,-.5,-.95,.16,1.85,'#fff3dc');poly(g,[[-.34,-.95],[.85,-.5],[-.34,-.05]],'#3fae5a')},
 waterTower(g){box(g,-.4,.1,.14,.8,'#8a5a38');box(g,.26,.1,.14,.8,'#8a5a38');box(g,-.6,-.6,1.2,.8,'#c98b55');poly(g,[[-.72,-.6],[0,-1.05],[.72,-.6]],'#6f8fa8')},
 ferris(g){g.save();g.lineWidth*=2.6;g.beginPath();g.arc(0,0,.88,0,PI2);g.stroke();g.lineWidth/=2;g.strokeStyle='#ff8a7a';g.stroke();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(Math.cos(a)*.8,Math.sin(a)*.8);g.lineTo(-Math.cos(a)*.8,-Math.sin(a)*.8);g.stroke()}g.restore();dot(g,0,0,.2,'#ffd166')},
 lighthouse(g){poly(g,[[-.45,.95],[-.28,-.5],[.28,-.5],[.45,.95]],'#ffffff');poly(g,[[-.4,.5],[-.35,.1],[.35,.1],[.4,.5]],'#ee5a4a');box(g,-.32,-.95,.64,.45,'#ffd84a')},
 fountain(g){dot(g,0,0,.85,'#f4efe6');dot(g,0,0,.52,'#62cdf0')},
 umbrella(g){box(g,-.08,-.3,.16,1.2,'#fff3dc');g.beginPath();g.arc(0,-.1,.92,Math.PI,0);g.closePath();g.fillStyle='#ff6b8b';g.fill();g.stroke()},
 carousel(g){dot(g,0,.3,.7,'#ffd166',.4);poly(g,[[-.85,.05],[0,-.85],[.85,.05]],'#ff9ac0')}
};
const ISLE={house:house('#5fa9a6'), // 正念海岛自己的样子：青绿屋顶的小屋、大一号的红白灯塔
 lighthouse(g){const w=y=>.27+(y+.35)*.13;poly(g,[[-w(-.35),-.35],[w(-.35),-.35],[w(.95),.95],[-w(.95),.95]],'#ffffff');for(const [a,b] of [[-.1,.2],[.52,.95]])poly(g,[[-w(a),a],[w(a),a],[w(b),b],[-w(b),b]],'#ee5a4a');
  box(g,-.2,-.78,.4,.34,'#ffd84a');box(g,-.44,-.48,.88,.15,'#5a5f78');poly(g,[[-.32,-.76],[0,-1.14],[.32,-.76]],'#ee5a4a')}};
const SIZE={riceBowl:1.3,onigiriHouse:.85,milkHouse:.8,appleHouse:.8,puddingHouse:.85,cliffHome:1.05,rockPillar:.7,umbrella:.85,banyan:1.35,volcano:1.7,hotSpring:1.35,vineCave:1.35,ferris:2.2,campfire:.95,questBoard:.95,fountain:1.05,carousel:.9,mascot:1.6,railHouse:1.05,glassHouse:1.5,coldStore:1.35,scarecrow:.85,flag:1.15,iceCream:.85,waterTower:1.1};
const TREE={rainTree:['#2f8a4c',.42],pine:['#3d8f4e',.27],roundTree:['#58ad4c',.3],acacia:['#9cb648',.34],palm:['#3fa866',.28],cactus:['#4f9c57',.17]};
const BLOCK={town:'#ffe6cc'}; // 只有城市要把一栋栋楼画成方块，别的地块有地标小图就够了

window.MiniMap=function(o){
 const cs=Math.cos(o.th0),sn=Math.sin(o.th0),mx=(x,z)=>x*cs-z*sn,my=(x,z)=>x*sn+z*cs; // 地块坐标 → 地图坐标（右、下）
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,cells=CELLS.map(([u,v])=>[u,v,cell(u,v)]);
 const I=o.isle; // 正念海岛的布局数据：码头、浪、雾海
 const FM=o.farm; // 番茄平原的布局数据：直路、站台、大棚、羊圈
 const CT=o.city; // 好生活之城的布局数据：步道、跑道、马路
 const RW=Math.max(...cells.map(([u,v])=>Math.hypot(Math.abs(u)+.5,Math.abs(v)+.5)))+.35;

 /* ---------- 分层：相近的颜色、差不多高的格子算同一片（棋盘格的深浅合并掉） ---------- */
 const LAY=[{h:-1.4}],byCell=new Map(),add=(col,side,h)=>{const c=rgb(col),lv=Math.floor((h+.01)/.5);
  let i=LAY.findIndex(l=>l.raw&&l.lv===lv&&Math.hypot(l.raw[0]-c[0],l.raw[1]-c[1],l.raw[2]-c[2])<26);if(i<0)i=LAY.push({raw:c,c:vivid(c),s:mul(rgb(side),.96),h,lv})-1;return i};
 for(const [u,v,c] of cells){const w=c.water!=null;if(c.hid){byCell.set(key(u,v),add(o.sc(c.hid),o.sc(c.side),.1));continue} /* 藏着的（雾里的沙洲）：地图上当成海 */byCell.set(key(u,v),add(o.sc(w?c.wcol||o.water||'#4cc9f0':c.top),o.sc(c.side||'#8a6a4a'),w?c.water:c.h))}
 // 楼房：从走路用的扫描结果里来，小的（树干、栏杆、番茄苗）不要
 const {GW,RES,ORG,FL,ground}=o.grid,blk=new Uint8Array(GW*GW),bc=rgb(BLOCK[o.id]||'#ffffff');let hasB=false;
 if(BLOCK[o.id]){const seen=new Uint8Array(GW*GW),hit=k=>FL[k]!==FL[k]&&ground[k]===ground[k];
  for(let s=0;s<GW*GW;s++){if(seen[s]||!hit(s))continue;const q=[s];seen[s]=1;for(let n=0;n<q.length;n++){const k=q[n];for(const d of [1,-1,GW,-GW]){const t=k+d;if(t>=0&&t<GW*GW&&!seen[t]&&hit(t)){seen[t]=1;q.push(t)}}}
   if(q.length>=22){hasB=true;for(const k of q)blk[k]=1}}
  // 楼是空心的（扫描只碰到墙）：四面围死的小空腔也算楼
  seen.fill(0);for(let s=0;s<GW*GW;s++){if(seen[s]||blk[s])continue;const q=[s];seen[s]=1;for(let n=0;n<q.length;n++){const k=q[n];for(const d of [1,-1,GW,-GW]){const t=k+d;if(t>=0&&t<GW*GW&&!seen[t]&&!blk[t]){seen[t]=1;q.push(t)}}}
   if(q.length<=RES*RES)for(const k of q)blk[k]=1}}
 const BI=hasB?LAY.push({c:bc,s:mul(bc,.74),h:0,block:true})-1:-1;

 /* ---------- 底图 ---------- */
 function terrainImg(M){const K=M/(2*RW),n=M*M,src=new Uint8Array(n),hh=new Float32Array(n);
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const X=(i+.5)/K-RW,Y=(j+.5)/K-RW,x=X*cs+Y*sn,z=Y*cs-X*sn,c=(o.N-1)/2,u=Math.round(x+c)-c,v=Math.round(z+c)-c,l=byCell.get(key(u,v));if(!l)continue;
   src[j*M+i]=l;if(BI>0){const a=Math.floor((x-ORG)*RES),b=Math.floor((z-ORG)*RES);if(blk[b*GW+a])src[j*M+i]=BI}}
  // 每一层糊一下再比谁重 → 直角变圆角，但边界还是清楚的一条线
  const best=new Float32Array(n),idx=new Uint8Array(n),t0=new Float32Array(n),t1=new Float32Array(n);
  const blur=(a,b,dx,dy,r)=>{const w=1/(2*r+1);for(let l=0;l<M;l++){let p=l*dy,s=0;for(let i=-r;i<=r;i++)s+=a[p+Math.max(0,Math.min(M-1,i))*dx];for(let i=0;i<M;i++){b[p+i*dx]=s*w;s+=a[p+Math.min(M-1,i+r+1)*dx]-a[p+Math.max(0,i-r)*dx]}}};
  LAY.forEach((L,li)=>{for(let k=0;k<n;k++)t0[k]=src[k]===li?1:0;const r=Math.max(1,Math.round(K*(L.block?.08:.17)));
   blur(t0,t1,1,M,r);blur(t1,t0,M,1,r);blur(t0,t1,1,M,r);blur(t1,t0,M,1,r);for(let k=0;k<n;k++)if(t0[k]>best[k]){best[k]=t0[k];idx[k]=li}});
  for(let k=0;k<n;k++){const L=LAY[idx[k]];hh[k]=L.block?LAY[byBase(k)].h+.55:L.h}
  function byBase(k){const X=(k%M+.5)/K-RW,Y=((k/M|0)+.5)/K-RW,c=(o.N-1)/2;return byCell.get(key(Math.round(X*cs+Y*sn+c)-c,Math.round(Y*cs-X*sn+c)-c))||0}
  // 高的地方朝下那条边露出一点侧面：台地、楼、浮岛边缘有厚度
  const im=new ImageData(M,M),D=im.data,PH=K*.36,mxd=Math.ceil(K*.6);
  for(let k=0;k<n;k++){let c=LAY[idx[k]].c;const h=hh[k];for(let d=1;d<=mxd&&k-d*M>=0;d++){const q=k-d*M;if(Math.min(mxd,(hh[q]-h)*PH)>=d){c=LAY[idx[q]].s;break}}
   if(!c)continue;D[k*4]=c[0];D[k*4+1]=c[1];D[k*4+2]=c[2];D[k*4+3]=255}
  const cv=document.createElement('canvas');cv.width=cv.height=M;cv.getContext('2d').putImageData(im,0,0);return cv}
 function paintBase(px){const cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d'),K=px/(2*RW),P=(x,z)=>[(mx(x,z)+RW)*K,(my(x,z)+RW)*K];
  g.imageSmoothingQuality='high';g.drawImage(terrainImg(Math.min(900,px*2)),0,0,px,px);
  if(FM){const quad=(x0,z0,x1,z1,c,line)=>{g.beginPath();[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.closePath();if(c){g.fillStyle=c;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=LW;g.stroke()}},LW=Math.max(1.4*DPR,K*.07),r=.27,road='#f7e6b4';
   g.lineJoin='round';for(const [a,b,c,d] of FM.road)quad(Math.min(a,c)-r,Math.min(b,d)-r,Math.max(a,c)+r,Math.max(b,d)+r,road);quad(...FM.plaza,road); // 直路、站前广场
   const [px0,,px1,pz1]=FM.plaza;quad(px0+.05,pz1,px1-.05,pz1+.52,'#e0604a',INK); // 站台（红雨棚）
   g.fillStyle='#ee4a3a';FM.map.forEach((row,j)=>[...row].forEach((k,i)=>{if(k==='F'){g.beginPath();g.arc(...P(i-6.5,j-6.5),K*.15,0,PI2);g.fill()}})); // 番茄田
   const [gx0,gz0,gx1,gz1]=FM.glass;quad(gx0,gz0,gx1,gz1,'#d9f7f1',INK);for(let i=0;i<FM.rack.length;i+=5){const [x,z]=FM.rack[i];quad(x-.1,z-.17,FM.rack[i+4][0]+.1,z+.17,'#5fae5b')} // 大棚：真实大小，里面一条条种植槽
   g.strokeStyle=road;g.lineWidth=LW*2;g.beginPath();g.moveTo(...P(FM.door[0]+.1,gz1));g.lineTo(...P(FM.door[1]-.1,gz1));g.stroke();
   for(const [c,w] of [[INK,2.4],['#fff3dc',1.1]]){g.strokeStyle=c;g.lineWidth=w*LW;g.beginPath();g.lineCap='round';for(const [a,b] of FM.pen){g.moveTo(...P(...a));g.lineTo(...P(...b))}g.stroke()} // 羊圈
   for(const [x,z] of FM.sheep){const [a,b]=P(x,z);g.strokeStyle=INK;g.lineWidth=DPR;g.fillStyle='#fff';g.beginPath();g.ellipse(a,b,K*.27,K*.2,0,0,PI2);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(a+K*.25,b-K*.06,K*.11,0,PI2);g.fill()}
   g.lineCap='butt'}
  if(CT){const zone=(x,z)=>(CT.map[Math.floor(z)+7]||'')[Math.floor(x)+7],line=(pts,w,c,ds=[])=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(ds);g.beginPath();let on=false;for(const p of pts){if(!p){on=false;continue}const q=P(...p);on?g.lineTo(...q):g.moveTo(...q);on=true}g.stroke();g.setLineDash([])};
   const cut=([a,b,c,d])=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.05),o=[];for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n;o.push(zone(x,z)==='R'?null:[x,z])}return o}; // 跨马路的那段断开
   g.lineCap='butt';g.lineJoin='round';line(CT.street.map(([x,z])=>[x,Math.max(-6.9,Math.min(6.9,z))]),K*.09,'#ffd166',[K*.4,K*.35]);
   g.lineCap='round';for(const r of CT.road)line(cut(r),K*.54,'#f9e8bd');
   const L=townTrack(CT.track);line([...L,L[0],L[1]],K*.5,'#f0906e');line(cut(CT.spur.flat()),K*.5,'#f0906e');g.lineCap='butt';
   for(const [x,z,t] of CT.zebra)for(let k=-1;k<=1;k++)line(t?[[x-.36,z+k*.24],[x+.36,z+k*.24]]:[[x+k*.24,z-.36],[x+k*.24,z+.36]],K*.11,'#ffffff'); // 斑马线
   const [x0,z0,x1,z1]=CT.metro,q=(a,b,c,d,f)=>{g.beginPath();[[a,b],[c,b],[c,d],[a,d]].forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)));g.closePath();g.fillStyle=f;g.fill();g.strokeStyle=INK;g.lineWidth=Math.max(DPR,K*.06);g.stroke()};q(x0,z0,x1,z1,'#e9dcc0');q(x0,z0,x0+.75,z1,'#e0604a')} // 地铁口
  if(o.train){const T=o.train.T;for(const [w,c,ds] of [[.3,'#8a6a52',[]],[.13,'#f3e6d0',[]]]){g.strokeStyle=c;g.lineWidth=K*w;g.setLineDash(ds);g.beginPath();let on=false; // 铁轨：只画地面上的，山洞里和崖壁下的不画
    for(let d=0;d<=T.L;d+=.1){const p=T.at(d),vis=p.y>.1&&!solidAt(p.x,p.y,p.z);if(vis){const q=P(p.x,p.z);on?g.lineTo(...q):g.moveTo(...q)}on=vis}g.stroke()}g.setLineDash([])}
  for(const t of o.props){const T=TREE[t.n];if(!T||!t.g.parent)continue;const [x,y]=P(t.x,t.z),r=K*T[1]*Math.min(1.15,Math.max(.6,t.s||1)),c=vivid(rgb(o.sc(T[0])));g.fillStyle=`rgb(${mul(c,.72)})`;g.beginPath();g.arc(x,y+r*.28,r,0,PI2);g.fill();g.fillStyle=`rgb(${c})`;g.beginPath();g.arc(x,y,r,0,PI2);g.fill()}
  if(I){g.lineCap='round';const line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
   const [dx,dz,n]=I.dock,a=P(dx,dz-.15),b=P(dx,dz+n*.27);g.lineCap='butt';line([a,b],K*.62,INK);line([a,b],K*.62-2.2*DPR,'#d39a5e');for(let i=1;i<4;i++){const z=dz-.15+(n*.27+.15)*i/4;line([P(dx-.27,z),P(dx+.27,z)],DPR,'#8a5a38')} // 码头
   g.lineCap='round';const S=I.surf;for(let i=0;i<3;i++){const x=S.x0+(S.x1-S.x0)*(i+.5)/3,q=[];for(let k=-6;k<=6;k++)q.push(P(x-.16*(1-(k/6)**2),S.z+k/6*S.w*.8));line(q,K*.3,'#3fa6e6');line(q,K*.13,'#ffffff')}} // 三道浪
  const L=[...o.pts,...o.props].filter(p=>GLYPH[p.name||p.n]&&!(FM&&(p.name||p.n)==='glassHouse')&&(!p.g||p.g.parent)).map(p=>({n:p.name||p.n,q:P(p.x,p.z)})).sort((a,b)=>a.q[1]-b.q[1]);
  for(const {n,q} of L){const s=Math.max(K*.62,px*.036)*(I&&n==='lighthouse'?1.9:SIZE[n]||1.15);g.save();g.translate(q[0],q[1]-s*(I&&n==='lighthouse'?.6:.25));g.scale(s,s);g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=Math.max(.13,1.1*DPR/s);(I&&ISLE[n]||GLYPH[n])(g);g.restore()}
  return cv}

 /* ---------- 页面元素 ---------- */
 const DPR=Math.min(2,devicePixelRatio||1),el=document.createElement('button'),cv=document.createElement('canvas'),g=cv.getContext('2d'),veil=document.createElement('div');
 el.className='mm';el.id='mm';el.title='地图（M）';el.setAttribute('aria-label','小地图，点一下放大');el.append(cv);
 const used=[...new Set(o.marks.map(m=>m.star?'star':m.egg?'egg':'task'))];
 const lg=document.createElement('span');lg.className='mml';lg.innerHTML=used.map(k=>`<span><i class="${k}">${{task:'!',egg:'?',star:'★'}[k]}</i>${{task:'可以去做的事',egg:'这附近有东西',star:'情绪树'}[k]}</span>`).join('')+`<span><i class="gate"></i>${o.gates.some(t=>t.whirl&&!t.fall)?'漩涡（传送）':'传送门'}</span>`;el.append(lg);
 veil.className='mmv';veil.hidden=true;document.body.append(veil,el);
 let big=false,size=0,base=null;const bases={};
 function fit(){const w=innerWidth,h=innerHeight;size=big?Math.round(Math.min(w*.86,h*.72,480)):w<600||h<480?112:152;const px=Math.round(size*DPR);cv.width=cv.height=px;cv.style.width=cv.style.height=size+'px';
  document.body.style.setProperty('--mm',(w<600||h<480?112:152)+'px');base=bases[px]||(bases[px]=paintBase(px));draw(performance.now()/1000)}
 function toggle(v=!big){if(v===big)return;big=v;el.classList.toggle('big',big);veil.hidden=!big;el.setAttribute('aria-label',big?'地图，点一下收起':'小地图，点一下放大');fit()}
 el.onclick=()=>{toggle();o.focus()};veil.onpointerdown=e=>{e.preventDefault();toggle(false)};
 addEventListener('keydown',e=>{if(o.busy())return;if((e.key==='m'||e.key==='M')&&!e.repeat)toggle();else if(e.key==='Escape'&&big){toggle(false);e.stopImmediatePropagation();e.preventDefault()}},true);
 addEventListener('resize',()=>{for(const k in bases)delete bases[k];fit()});

 /* ---------- 记号：content.js 的 map ---------- */
 const has=(seen,k)=>Object.keys(seen).filter(s=>s.startsWith(k)),lit=new Map(),R=o.marks.map(m=>({m}));let ready=false;
 function live(){const seen=o.seen(),S=o.state(),out=[];
  for(const r of R){const m=r.m;if(m.after&&!has(seen,m.after).length)continue;
   if(m.star){const got=new Set(has(seen,m.key).map(k=>k.split('#')[1]%6)); // 情绪树：收集过的那种情绪，两棵都不再标
    o.pts.forEach(p=>{if(p.key.startsWith(m.key)&&!p.used&&!got.has(p.key.split('#')[1]%6))out.push({id:p.key,x:p.x,z:p.z,k:'star',far:Math.hypot(p.x-S.x,p.z-S.z)>4.2})});continue}
   if(has(seen,m.key).length>=(m.n||1))continue;
   let T=o.pts.filter(p=>p.key.startsWith(m.key));if(!T.length||m.at)T=o.pts.filter(p=>p.key.startsWith(m.at||m.key)).concat(T.length&&m.at?T:[]);if(m.pos)T=[{x:m.pos[0],z:m.pos[1]}];if(!T.length)continue;
   const dist=p=>Math.hypot(p.x-S.x,p.z-S.z);
   if(m.near){const n=T.slice().sort((a,b)=>dist(a)-dist(b))[0];if(!r.met&&dist(n)<m.near)r.met=true;if(!r.met)continue;T=[n]}
   const x=T.reduce((a,p)=>a+p.x,0)/T.length,z=T.reduce((a,p)=>a+p.z,0)/T.length;
   if(m.egg){const f=m.near?0:(m.key.length*2.4)%PI2,q=T.length>1||m.near?0:.45;out.push({id:m.key,x:x+Math.cos(f)*q,z:z+Math.sin(f)*q,k:'egg',r:m.r||Math.max(1.15,...T.map(p=>Math.hypot(p.x-x,p.z-z)+.35))})} // 彩蛋：只圈个大概，圈心故意偏一点
   else out.push({id:m.key,x,z,k:'task'})}
  return out}
 function draw(t){const px=cv.width,K=px/(2*RW),u=DPR*(big?1.7:size<130?.92:1.1),P=(x,z)=>[(mx(x,z)+RW)*K,(my(x,z)+RW)*K],S=o.state();
  g.clearRect(0,0,px,px);g.drawImage(base,0,0);g.lineJoin='round';
  const ring=(x,y,r,c,w)=>{g.beginPath();g.arc(x,y,r,0,PI2);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  for(const G of o.gates){if(G.key&&!o.seen()[G.key])continue;/* 藏起来的门：没发现之前只有问号圈 */const [x,y]=P(G.x,G.z);ring(x,y,4.6*u,INK,4*u);ring(x,y,4.6*u,'#b98cff',2.2*u);g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.4*u,0,PI2);g.fill()}
  if(o.train)o.train.cars.forEach((c,i)=>{const p=c.position;if(p.y<.05||solidAt(p.x,p.y,p.z))return;const [x,y]=P(p.x,p.z);g.fillStyle=INK;g.beginPath();g.arc(x,y,(i?2.4:3.2)*u,0,PI2);g.fill();g.fillStyle='#ee4a3a';g.beginPath();g.arc(x,y,(i?1.5:2.2)*u,0,PI2);g.fill()});
  // 雾海：没划进去过就盖着雾，找到以后换成露出来的沙洲
  if(I){if(!o.seen()['island:fog']){const F=I.fog.map((c,i)=>[...P(...c),.74+(i*7%5)*.07]);for(const [c,dy] of [['#8fb0c4',.2],['#dce9f0',-.06]]){g.fillStyle=c;for(const [x,y,k] of F){g.beginPath();g.arc(x,y+K*dy,K*k,0,PI2);g.fill()}}}
   else{const [x,y]=P(...I.bar);for(const [c,dy] of [['#c9a869',.14],['#f7dfa0',0]]){g.fillStyle=c;g.beginPath();g.ellipse(x,y+K*dy,K*.95,K*.6,0,0,PI2);g.fill()}}}
  const b=o.boat();if(b){const [x,y]=P(...b);g.beginPath();g.moveTo(x-4.5*u,y-1*u);g.lineTo(x+4.5*u,y-1*u);g.lineTo(x+2.6*u,y+2.6*u);g.lineTo(x-2.6*u,y+2.6*u);g.closePath();g.fillStyle='#c97b45';g.fill();g.strokeStyle=INK;g.lineWidth=1.2*u;g.stroke()}
  // 视野扇形：镜头正朝哪边看
  const [x0,y0]=P(S.x,S.z),va=Math.atan2(my(-Math.sin(S.look),-Math.cos(S.look)),mx(-Math.sin(S.look),-Math.cos(S.look))),vr=Math.max(17*u,K*2.6),gr=g.createRadialGradient(x0,y0,0,x0,y0,vr);
  gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(x0,y0);g.arc(x0,y0,vr,va-.62,va+.62);g.closePath();g.fill();
  const M=live(),now=new Set(M.map(m=>m.id));let fresh=false;
  for(const id of [...lit.keys()])if(!now.has(id))lit.delete(id);
  for(const m of M)if(!lit.has(m.id)){lit.set(m.id,ready?t:-9);if(ready)fresh=true}
  const txt=(s,x,y,f,c)=>{g.font=`900 ${f}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y+f*.06)};
  // 情绪树有 12 棵，小图里只画身边几棵，放大才全画，不然太挤
  for(const pass of ['egg','star','task'])for(const m of M){if(m.k!==pass||(m.far&&!big))continue;const age=t-lit.get(m.id),pop=age<.5?1+Math.sin(age/.5*Math.PI)*.7:1,bob=calm?0:Math.sin(t*3+m.x*2);let [x,y]=P(m.x,m.z);
   if(m.k==='egg'){const r=Math.max(m.r*K,8*u)*pop*(1+bob*.04);g.fillStyle='rgba(255,122,176,.38)';g.beginPath();g.arc(x,y,r,0,PI2);g.fill();g.setLineDash([3*u,2.4*u]);ring(x,y,r,'#fff',1.5*u);g.setLineDash([]);
    g.lineWidth=3*u;g.strokeStyle=INK;g.font=`900 ${11*u}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.strokeText('?',x,y+.7*u);txt('?',x,y,11*u,'#fff')}
   else if(m.k==='star'){const r=4.6*u*pop*(1+bob*.08);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i&1?r*.48:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.strokeStyle=INK;g.lineWidth=2*u;g.stroke();g.fillStyle='#ffe14d';g.fill()}
   else{y-=(7+bob)*u+K*.3;const r=(big?5.6:4.9)*u*pop;g.fillStyle='#ffd23f';g.strokeStyle=INK;g.lineWidth=1.6*u;g.beginPath();g.moveTo(x,y+r*1.55);g.lineTo(x-r*.6,y+r*.7);g.arc(x,y,r,Math.PI*.75,Math.PI*.25);g.closePath();g.stroke();g.fill();txt('!',x,y,r*1.5,INK)}}
  // 主角：粉色圆点 + 朝向小尖角，永远在最上面
  const ha=Math.atan2(my(Math.sin(S.heading),Math.cos(S.heading)),mx(Math.sin(S.heading),Math.cos(S.heading))),r=4.4*u;
  g.beginPath();g.arc(x0,y0,r,ha+.62,ha-.62+PI2);g.lineTo(x0+Math.cos(ha)*r*1.75,y0+Math.sin(ha)*r*1.75);g.closePath();g.strokeStyle='#fff';g.lineWidth=4.4*u;g.stroke();g.strokeStyle=INK;g.lineWidth=2.2*u;g.stroke();g.fillStyle='#ff86b3';g.fill();
  if(fresh&&!big){el.classList.remove('ping');void el.offsetWidth;el.classList.add('ping')}ready=true}
 fit();let next=0;
 return{tick(now){if(now<next||document.hidden)return;next=now+48;draw(now/1000)},toggle,get big(){return big},live,el}};
})();
