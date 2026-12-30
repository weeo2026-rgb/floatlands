/* 番茄列车：番茄平原 → 过河桥 → 发展峡谷 →（钻进地下，从好生活之城底下经过）→ 平原上顺着坡道开回地面，一圈一直开（展示页用）
   设定：番茄列车象征效率，不能冲进好生活之城，所以城里地面上没有铁轨和列车，只有一个地铁口，居民可以下去搭车
   const rail=PlanetRail();            先算好路线（build 时传给 opt.rail，沿线的树和楼会让开）
   rail.add(planet.root,anims);        铺铁轨、放列车
   手机负担：铁轨 + 桥 + 车站合成一块；车头、客车、货车、烟各画一次，一共 5 次绘制。和云、飞船一样不描边 */
const PlanetRail=(()=>{
/* 路线（经度，纬度）：避开山、台地和地标。改路线只动这里。平原南边 → 西边过界河的桥 → 绕峡谷一圈 → 地下穿过城 → 平原东南坡道，和平原地块里的走向一致 */
const WAY=[[20,4],[11,6],[3,10.5],[-6,12],[-16.5,13.5],[-27,20],[-34,29],[-45,33],[-58,30],[-68,21],[-70,8],[-66,-7],[-52,-17],[-34,-20],[-24,-40],[2,-42],[24,-30],[42,-14],[51,-3],[43,3.5],[32,4]];
/* 小站：挑离这些点最近的地方。side：站台在行进方向的哪边 */
const STOPS=[{at:[14,5],side:1},{at:[-45,33],side:1},{at:[-33,-20],side:1,metro:true}]; // metro：地下站，地面只有地铁口
/* 下沉坡道：in / out 是铁轨开始往下、回到地面的地方，中间走地下。CUT：露天坡道多长，尽头是和地面齐平的洞口 */
const TUNNEL={in:[-70,10],out:[50.5,-1]},SINK=.6,CUT=1.3;
const CARS=['loco','coach','coach','coach','wagon','wagon'],GAP=.4,SPEED=.42,WAIT=2.2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),dir=([lo,la])=>{lo*=PI/180;la*=PI/180;return V(Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo))};
const TOP='#ff5a45',RED='#e23b30',DEEP='#b92f2c',CREAM='#fff0d2',DARK='#5a4254',GREEN='#4fa64a',GOLD='#ffcb52';

function route(){
 const cv=new THREE.CatmullRomCurve3(WAY.map(dir),true,'centripetal'),raw=cv.getPoints(1600).slice(0,-1).map(p=>p.normalize());
 // 按球面距离等分，每段约 .07
 const acc=[0];for(let i=0;i<raw.length;i++)acc.push(acc[i]+raw[i].distanceTo(raw[(i+1)%raw.length])*PL.R);
 const L=acc[raw.length],n=Math.round(L/.07),D=[];for(let i=0,k=0;i<n;i++){const s=i/n*L;while(acc[k+1]<s)k++;D.push(raw[k].clone().lerp(raw[(k+1)%raw.length],(s-acc[k])/(acc[k+1]-acc[k])).normalize())}
 const w=i=>(i%n+n)%n,T=D.map((_,i)=>D[w(i+1)].clone().sub(D[w(i-1)]).normalize()),X=D.map((d,i)=>d.clone().cross(T[i]).normalize());
 const g=D.map((d,i)=>{let hi=-9,lo=9;for(const o of [-.025,0,.025]){const p=d.clone().addScaledVector(X[i],o).normalize(),h=PL.field(p.x,p.y,p.z).h;hi=Math.max(hi,h);lo=Math.min(lo,h)}return{hi:Math.max(0,hi),lo}});
 // 路面：取附近最高的地面，再抹平成缓坡，列车不会一颠一颠
 let y=D.map((_,i)=>{let m=0;for(let k=-7;k<=7;k++)m=Math.max(m,g[w(i+k)].hi);return m});
 for(let it=0;it<3;it++)y=y.map((_,i)=>{let s=0;for(let k=-4;k<=4;k++)s+=y[w(i+k)];return s/9});
 y=y.map((v,i)=>Math.max(v,g[i].hi)+.035);
 // 地下段：顺着坡道往下沉，出来前再升上来。y 是地面高度，deep 是列车实际高度
 const find=q=>{const v=dir(q);let b=0;D.forEach((d,i)=>{if(d.dot(v)>D[b].dot(v))b=i});return b},a=find(TUNNEL.in),b=find(TUNNEL.out),st=L/n;
 const under=D.map((_,i)=>i>a&&i<b),edge=D.map((_,i)=>under[i]?Math.min(i-a,b-i)*st:0);
 const deep=y.map((v,i)=>{const t=Math.max(0,Math.min(1,edge[i]/2.1));return v-SINK*t*t*(3-2*t)});
 return{L,n,D,T,X,g,y,w,under,edge,deep,a,b,st,find}}

return()=>{const {L,n,D,T,X,g,y,w,under,edge,deep,a:IN,b:OUT,st,find}=route();
 const open=D.filter((_,i)=>!under[i]),hill=D.filter((_,i)=>under[i]&&edge[i]<CUT+.25),close=(L2,d,lim)=>L2.some(p=>p.dot(d)>lim);
 const stops=STOPS.map(o=>{const b=find(o.at);return{i:b,s:b/n*L,side:o.side,metro:!!o.metro}}).sort((a,b)=>a.s-b.s);
 const pads=stops.map(o=>[D[o.i].clone().addScaledVector(X[o.i],o.metro?0:o.side*.075).normalize(),Math.cos(o.metro?.062:.125)]);
 // 任意里程处的位置
 const at=(s,out)=>{const f=((s/L)%1+1)%1*n,i=Math.floor(f)%n,j=w(i+1),k=f-Math.floor(f);return out.copy(D[i]).lerp(D[j],k).normalize().multiplyScalar(PL.R+deep[i]+(deep[j]-deep[i])*k)};
 const inside=(s,m=0)=>{const i=Math.floor(((s/L)%1+1)%1*n)%n;return under[i]&&edge[i]>m};

 function track(){const P=[],K=[],c=new THREE.Color();
  let base=y; // 地面上的东西按 y 摆，坡道里的按 deep 摆
  const pt=(i,x,h)=>D[w(i)].clone().multiplyScalar(PL.R+base[w(i)]+h).addScaledVector(X[w(i)],x);
  const quad=(a,b,q,d,col)=>{c.set(col);for(const p of [a,b,q,a,q,d]){P.push(p.x,p.y,p.z);K.push(c.r,c.g,c.b)}};
  // 沿线的一段方条：左右 x0..x1，上下 h0..h1
  const bar=(i,j,x0,x1,h0,h1,top,side=top)=>{const A=pt(i,x0,h1),B=pt(i,x1,h1),C=pt(j,x1,h1),E=pt(j,x0,h1),a=pt(i,x0,h0),b=pt(i,x1,h0),q=pt(j,x1,h0),e=pt(j,x0,h0);
   quad(A,E,C,B,top);quad(a,e,E,A,side);quad(b,B,C,q,side);return[a,b,q,e,A,B,C,E]};
  const block=(o,x,z,wx,wz,h0,h1,col)=>{const q=(a,b,h)=>D[o].clone().multiplyScalar(PL.R+base[o]+h).addScaledVector(X[o],x+a*wx).addScaledVector(T[o],z+b*wz);
   const t=[q(-1,-1,h1),q(-1,1,h1),q(1,1,h1),q(1,-1,h1)],b=[q(-1,-1,h0),q(-1,1,h0),q(1,1,h0),q(1,-1,h0)];quad(t[0],t[1],t[2],t[3],col);for(let k=0;k<4;k++){const m=(k+1)%4;quad(b[k],b[m],t[m],t[k],col)}};
  // 桥：过河的一段连同两头，各架一道红色拱
  const wet=D.map((_,i)=>g[i].lo<0&&!under[i]),arch=new Float32Array(n);
  for(let i=0;i<n;i++)if(wet[i]&&![1,2,3,4,5,6].some(k=>wet[w(i-k)])){let e=0;for(let k=1;k<30;k++)if(wet[w(i+k)])e=k;else if(k-e>6)break;
   const a=-5,b=e+5;for(let k=a;k<=b;k++)arch[w(i+k)]=Math.max(arch[w(i+k)],Math.sin((k-a)/(b-a)*PI)*Math.min(.3,.16+(b-a)*.008)+.012)}
  for(let i=0;i<n;i++){if(under[i])continue;const j=i+1,gap=y[i]-g[i].lo,bridge=gap>.1||arch[i]>0;
   bar(i,j,-.092,.092,bridge?-.05:-gap-.02,0,'#d2b68e',bridge?DEEP:'#b99a74'); // 路基 / 桥面
   bar(i,j,-.066,-.046,0,.012,'#f6eddc');bar(i,j,.046,.066,0,.012,'#f6eddc'); // 两条铁轨
   if(i%3===0)block(i,0,0,.078,.012,0,.006,'#b08a68'); // 枕木
   if(arch[i]>0&&arch[w(j)]>0)for(const s of [-1,1]){const h0=arch[i],h1=arch[w(j)],q=(k,x,h)=>pt(k,s*x,h),o=.13,u=.105,t=.032;
     quad(q(i,u,h0+t),q(j,u,h1+t),q(j,o,h1+t),q(i,o,h0+t),RED);quad(q(i,o,h0),q(j,o,h1),q(j,o,h1+t),q(i,o,h0+t),RED);quad(q(i,u,h0),q(j,u,h1),q(j,u,h1+t),q(i,u,h0+t),DEEP);
     bar(i,j,s>0?u:-o,s>0?o:-u,-.05,.012,RED);if(i%2===0)block(i,s*.117,0,.007,.007,0,h0+.01,RED)}
   if(bridge){
    if(i%5===0)block(i,0,0,.07,.022,-gap-.06,-.04,'#e8d5bb')}} // 桥墩
  // 下沉坡道：铁轨慢慢沉进地里，两边是矮挡墙，尽头是和地面齐平的洞口（地形在 carve 里挖开）
  const cn=Math.round(CUT/st);
  for(const [o,d] of [[IN,1],[OUT,-1]]){
   for(let k=0;k<=cn+2;k++){const i=d>0?o+k:o-k-1,j=i+1,mid=soil(i,0);
    base=deep;bar(i,j,-.125,.125,-.035,-.004,shade(mid,.84));bar(i,j,-.092,.092,-.03,0,'#d2b68e');bar(i,j,-.066,-.046,0,.012,'#f6eddc');bar(i,j,.046,.066,0,.012,'#f6eddc');if(i%3===0)block(i,0,0,.078,.012,0,.006,'#b08a68');base=y;
    for(const q of [-1,1]){const STONE=soil(i,q),WALL=shade(STONE,.8),a=pt(i,q*.125,.012),b=pt(j,q*.125,.012),e=pt(i,q*.165,.012),f=pt(j,q*.165,.012);
     quad(pt(i,q*.125,deep[i]-y[i]-.03),pt(j,q*.125,deep[j]-y[j]-.03),b,a,WALL);quad(a,b,f,e,STONE);quad(e,f,pt(j,q*.165,-.12),pt(i,q*.165,-.12),WALL)}
    if(k>=cn)bar(i,j,-.165,.165,-.035,.014,mid)} // 洞口上沿
   const i=o+d*cn,rim=soil(i,0);quad(pt(i,-.125,deep[i]-y[i]-.03),pt(i,.125,deep[i]-y[i]-.03),pt(i,.125,-.03),pt(i,-.125,-.03),'#3c3050');
   for(const k of [i,i+d*3])quad(pt(k,-.165,-.035),pt(k,.165,-.035),pt(k,.165,.014),pt(k,-.165,.014),shade(rim,.9))}
  const ball=(o,x,z,h,r,col)=>{const p=G.ico(r,1).attributes.position,q=[];for(let k=0;k<p.count;k++)q.push(D[o].clone().multiplyScalar(PL.R+y[o]+h+p.getY(k)*.92).addScaledVector(X[o],x+p.getX(k)).addScaledVector(T[o],z+p.getZ(k)));
   c.set(col);for(const v of q){P.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b)}};
  for(const {i,metro} of stops)if(metro){ // 地铁口：向下的楼梯、三面矮墙、小雨棚，旁边立一颗番茄灯牌
   block(i,0,0,.1,.15,-.08,-.015,'#f3e4cb');block(i,0,.01,.055,.11,-.02,-.008,'#3c3050');
   for(let k=0;k<4;k++)block(i,0,.09-k*.035,.055,.008,-.012,-.002,'#cdb79c');
   for(const x of [-.07,.07])block(i,x,0,.014,.13,-.02,.06,CREAM);block(i,0,-.125,.084,.014,-.02,.06,CREAM);
   for(const x of [-.07,.07])block(i,x,-.115,.01,.01,.06,.2,DARK);block(i,0,-.05,.1,.1,.2,.222,RED);block(i,0,-.05,.07,.07,.222,.234,CREAM);
   block(i,.13,.12,.01,.01,-.05,.34,DARK);ball(i,.13,.12,.39,.075,TOP);block(i,.13,.12,.045,.012,.455,.468,GREEN);block(i,.13,.12,.012,.045,.455,.468,GREEN);block(i,.13,.12,.009,.009,.46,.5,GREEN)}
  for(const {i,side:s,metro} of stops){if(metro)continue; // 小站：站台、两根柱子、红色雨棚
   const x=s*.24;block(i,x,0,.09,.42,-(y[i]-g[i].lo)-.05,.03,'#efe0c6');block(i,s*.155,0,.01,.42,.03,.034,GOLD);
   for(const z of [-.26,.26])block(i,s*.28,z,.012,.012,.03,.17,DARK);
   block(i,s*.265,0,.085,.36,.17,.195,RED);block(i,s*.265,0,.055,.33,.195,.21,CREAM)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3));geo.computeVertexNormals();
  const m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});m.side=THREE.DoubleSide;return new THREE.Mesh(geo,m)}

 /* 车身：车头朝 +z，底面在 y=0。体型画得胖一点，手机上也认得出 */
 function body(kind){const keep=CUR,o=new THREE.Group();CUR=o;const p=(geo,col,x={})=>mk(geo,col,{ol:false,...x});
  const wheels=zs=>zs.forEach(z=>[-.075,.075].forEach(x=>p(G.cyl(.032,.032,.02,8),DARK,{p:[x,.032,z],r:[0,0,PI/2]})));
  if(kind==='loco'){p(G.box(.15,.035,.36),DARK,{p:[0,.045,0]});
   p(G.box(.17,.17,.13),RED,{p:[0,.145,-.11]});p(G.box(.175,.06,.075),CREAM,{p:[0,.17,-.11]});p(G.box(.2,.025,.17),TOP,{p:[0,.24,-.11]});
   p(G.sph(.125,12,8),TOP,{p:[0,.155,.06],s:[1,.92,1.06]}); // 番茄锅炉
   for(let k=0;k<5;k++)p(G.box(.028,.012,.085),GREEN,{p:[Math.sin(k*1.257)*.035,.262,.06+Math.cos(k*1.257)*.035],r:[0,k*1.257,0]}); // 番茄蒂
   p(G.cyl(.02,.016,.07,6),GREEN,{p:[0,.29,.06]});p(G.sph(.028,8,6),GOLD,{p:[0,.14,.178]});p(G.box(.13,.03,.03),GOLD,{p:[0,.05,.185]});wheels([-.11,.02,.12])}
  else if(kind==='coach'){p(G.box(.14,.03,.33),DARK,{p:[0,.045,0]});p(G.box(.165,.14,.33),RED,{p:[0,.13,0]});p(G.box(.17,.055,.27),CREAM,{p:[0,.15,0]});
   [-.045,.045].forEach(z=>p(G.box(.172,.06,.02),RED,{p:[0,.15,z]}));p(G.box(.185,.025,.35),TOP,{p:[0,.212,0]});p(G.box(.06,.012,.29),CREAM,{p:[0,.229,0]});wheels([-.1,.1])}
  else{p(G.box(.14,.03,.33),DARK,{p:[0,.045,0]});p(G.box(.17,.075,.33),DEEP,{p:[0,.095,0]});
   [-.08,.08].forEach(z=>{p(G.sph(.084,10,7),TOP,{p:[0,.155,z],s:[1,.9,1]});for(let k=0;k<4;k++)p(G.box(.018,.01,.05),GREEN,{p:[Math.sin(k*1.57)*.02,.226,z+Math.cos(k*1.57)*.02],r:[0,k*1.57,0]})});wheels([-.1,.1])}
  CUR=keep;PL.pack(o,false);return o.children[0]}

 function add(root,anims){root.add(track());
  const M=new THREE.Matrix4(),a=V(),b=V(),z=V(),x=V(),up=V(),S=V(),I0={};
  for(const k of new Set(CARS)){const m=body(k),im=new THREE.InstancedMesh(m.geometry,m.material.clone(),CARS.filter(c=>c===k).length);im.frustumCulled=false;I0[k]=im;root.add(im)}
  const N=6,puff=new THREE.InstancedMesh(G.ico(1,1),tm('#ffffff'),N);puff.frustumCulled=false;root.add(puff);const born=Array.from({length:N},()=>({p:V(),u:V(),a:1}));
  const place=(im,q,s)=>{at(s+.12,a);at(s-.12,b);z.copy(a).sub(b).normalize();up.copy(a).add(b).normalize();x.copy(up).cross(z).normalize();up.copy(z).cross(x);M.makeBasis(x,up,z);M.setPosition(a.add(b).multiplyScalar(.5).addScaledVector(up,.014));im.setMatrixAt(q,M)};
  let s=stops[0].s-1.6,wait=0,fast=1,v=SPEED,left=0,next=0;const mid=GAP*2; // 停站时客车正对站台
  anims.push((t,dt=.016)=>{
   if(wait>0)wait-=dt;else{const ds=stops.map(o=>((o.s+mid-s)%L+L)%L),go=Math.min(...ds),back=L-Math.max(...ds);
    v=SPEED*Math.min(1,Math.max(.12,go/.7),Math.max(.12,back/.7));fast+=((inside(s,2)&&inside(s-GAP*5,1)?2.4:1)-fast)*Math.min(1,dt*2.5); // 整列都在地下时开快点，别让人等太久
    const st=v*fast*dt;if(go>1e-4&&go<=st){s+=go;wait=inside(s)?.8:WAIT}else s+=st}
   const c={};CARS.forEach((k,i)=>{c[k]=c[k]||0;place(I0[k],c[k]++,s-i*GAP)});for(const k in I0)I0[k].instanceMatrix.needsUpdate=true;
   left-=dt*(wait>0?.45:1);if(left<=0){left=.42;const q=born[next++%N];at(s+.06,q.p);q.u.copy(q.p).normalize();q.p.addScaledVector(q.u,.32);q.a=inside(s+.06)?1:0} // 烟从番茄蒂冒出来
   born.forEach((q,i)=>{q.a=Math.min(1,q.a+dt/2.4);const k=Math.sin(Math.min(1,q.a*1.02)*PI)**.7*.075+1e-4;M.makeScale(k,k,k);M.setPosition(S.copy(q.p).addScaledVector(q.u,q.a*.42));puff.setMatrixAt(i,M)});puff.instanceMatrix.needsUpdate=true})}
 /* 把坡道那一条地形挖开：中间的点压到路面以下，两边的点挪到挡墙底下（只挪点，不加面） */
 const ramp=[];for(let i=IN+1;i<OUT;i++)if(edge[i]<CUT+.3)ramp.push(i);
 const local=d=>{let b=ramp[0],m=-2;for(const i of ramp){const c=D[i].dot(d);if(c>m){m=c;b=i}}const s=b-IN<OUT-b?1:-1;return{i:b,s,dot:m,x:d.dot(X[b])*PL.R,u:edge[b]+s*d.dot(T[b])*PL.R}};
 const tint={},soil=(i,q)=>{const k=Math.max(IN+1,Math.min(OUT-1,i));return(tint[k]||tint[k+1]||tint[k-1])[q+1].c},shade=(c,k)=>c.clone().multiplyScalar(k); // 坡道每一段左、中、右的地面颜色
 function carve(geo,col){const P=geo.attributes.position,v=V(),d=V();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);const r=v.length();d.copy(v).divideScalar(r);const {i,s,dot,x,u}=local(d);if(dot<.99||Math.abs(x)>.23||u<.12||u>CUT+.12)continue;
   if(u>CUT-.03){if(Math.abs(x)>.16)continue;d.addScaledVector(T[i],s*(CUT+.12-u)/PL.R).normalize();v.copy(d).multiplyScalar(r)}
   else if(Math.abs(x)<.095)v.copy(d).multiplyScalar(PL.R+deep[i]-.1);
   else{d.addScaledVector(X[i],(Math.sign(x)*.148-x)/PL.R).normalize();v.copy(d).multiplyScalar(r)}
   P.setXYZ(k,v.x,v.y,v.z)}
  // 还横在坡道里的面整片收掉
  const e=V();for(let k=0;k<P.count;k+=3){d.set(0,0,0);for(let q=0;q<3;q++)d.add(e.fromBufferAttribute(P,k+q).normalize());d.normalize();const {i,dot,x,u}=local(d);
   if(dot>.99){const t=tint[i]||(tint[i]=[-1,0,1].map(()=>({m:9,c:null})));[-.2,0,.2].forEach((o,q)=>{const m=Math.abs(x-o);if(m<t[q].m){t[q].m=m;t[q].c=new THREE.Color(col[k*3],col[k*3+1],col[k*3+2])}})}
   if(dot>.99&&Math.abs(x)<(u>CUT-.2?.15:.13)&&u>.1&&u<CUT+.09)for(let q=1;q<3;q++)P.setXYZ(k+q,P.getX(k),P.getY(k),P.getZ(k))}}
 // 坡道比海平面低，把压在它上面、本来就藏在陆地下的那几片海面拿掉
 function drain(geo){const P=geo.attributes.position,N=geo.attributes.normal,p=[],q=[],a=V(),b=V(),c=V(),t=V(),land=(x,y,z)=>{t.copy(a).multiplyScalar(x).addScaledVector(b,y).addScaledVector(c,z).normalize();return PL.field(t.x,t.y,t.z).h>0};
  for(let k=0;k<P.count;k+=3){a.fromBufferAttribute(P,k);b.fromBufferAttribute(P,k+1);c.fromBufferAttribute(P,k+2);t.copy(a).add(b).add(c).normalize();
   if(local(t).dot>Math.cos(.085)&&[[1,0,0],[0,1,0],[0,0,1],[1,1,1],[1,1,0],[0,1,1],[1,0,1]].every(w=>land(...w)))continue;
   for(let e=0;e<3;e++){p.push(P.getX(k+e),P.getY(k+e),P.getZ(k+e));q.push(N.getX(k+e),N.getY(k+e),N.getZ(k+e))}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));return o}
 // 沿线让开：离铁轨太近、压在站台上的不放
 return{L,near:d=>close(open,d,Math.cos(.052))||close(hill,d,Math.cos(.07))||pads.some(([p,m])=>p.dot(d)>m),carve,drain,add,at,stops}}})();
