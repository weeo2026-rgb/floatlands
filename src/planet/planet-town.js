/* 星球上的好生活之城（展示页的干净画风用；游戏里的星球还是原来的）
   远看要自成一块：和森林＝绿、海岛＝蓝、峡谷＝橙黄一样，城也要有一个主色（LOOKS 里选）。地面、房子、树都用这一个色系，分区只分深浅。
   主角只有摩天轮（在 planet-gen 的地标里）；其余一律是统一的小房子和小树，不再放别的地标。原来健身房、食物街那版备份在 out/备份/planet-town_多地标版.js
   房子是一圈圈绕着摩天轮的联排街，连成整条；别再撒散点小方块（会让人密集恐惧），也别一区一个颜色（会散、会乱）。
   位置都写成 [东, 南]（从这块地正中量起，球面上的距离，星球半径 4）。改布局只动 PLAN */
const PlanetTown=(()=>{
/* 两套配色，都留着：mint 薄荷青（2026-12-30 起试用）、pink 粉色（备选，可能换回）。
   换回粉色：把 USE 改成 'pink'。只想看一眼：展示页网址后面加 ?town=pink
   ground 按 睡眠/饮食/健康/公园/住宅/广场；keep 是地标往主色靠多少；warm 哪些暖色不跟着变（苹果、吐司这些） */
const USE='mint';
const LOOKS={
 mint:{ground:['#a9e3e4','#c3eee0','#b4ecdc','#9ce0d0','#b2eadc','#dcf8f0'],path:'#fbfff9',street:'#86a9ae',track:'#2fa79c',pond:'#6cb8f0',
  roof:['#3fb3a6','#34a498','#4fbdb0','#2b978d'],wall:['#fbfffa','#e2f5ef'],ramp:['#1f4f5a','#2f8f8c','#7fd0c4','#cdf0e6','#fbfffb'],tree:['#5f7f7a','#5cc4ac'],keep:.3,warm:h=>(h.h<.17||h.h>.93)&&h.s>.3?.1:0},
 pink:{ground:['#f0b4dc','#ffb9b4','#ffc3d6','#f7a9c6','#ffc3d0','#ffdcd8'],path:'#fff3ea',street:'#c98aa8',track:'#e8668c',pond:'#a9b4f2',
  roof:['#e8718f','#dd6488','#ea7f96','#d65c86'],wall:['#fff0ea','#ffe2e0'],ramp:['#6d3a5e','#c25580','#f593ac','#ffd3d4','#fff8f2'],tree:['#96607a','#ff9dbb'],keep:.62,warm:h=>h.h>.09&&h.h<.16&&h.s>.5?.25:0}
};
const LOOK=LOOKS[window.TOWN_LOOK]||LOOKS[USE],GR=LOOK.ground;
const PLAN={
 center:[0,.75],ring:[1.3,1.12],                                    // 摩天轮；跑道半长、半宽
 // 分区：[颜色, 东, 南, 大小]，离谁近归谁，边界会自然弯曲
 zones:{sleep:[GR[0],-2.75,1.1,0],food:[GR[1],3.05,1.5,.1],health:[GR[2],.75,-1.45,0],park:[GR[3],-1.55,3.75,.05],home:[GR[4],.75,3.7,-.25],old:[GR[4],-1.35,-1.15,-.1]},
 plaza:[1.62,1.42],                                                 // 中间奶油色广场的半长、半宽
 // 从跑道往外散开的小路，联排街遇到就断开
 roads:[[[-1.25,1.05],[-1.85,1.3],[-2.6,1.45]],[[-.75,1.68],[-1.15,2.4],[-1.4,3.2]],[[.35,1.83],[.5,2.5],[.55,3.4]],[[1.3,.85],[2.1,1.0],[2.9,1.35]],[[.3,-.38],[.3,-.6],[.3,-.86]]],
 street:[[1.42,-.84],[1.62,-.4],[1.74,.6],[1.72,1.7],[1.55,2.7],[1.5,3.6],[1.62,4.35]],zebra:[.81,2.55],
 pond:[-2.5,1.86,.5,.36],
 // 联排街：一圈圈绕着摩天轮。[离跑道多远, 房子高, 高低起伏]；碰到路、树丛、池塘、岸边自动断开
 rows:[[.62,.2,.02],[1.24,.24,.03],[1.86,.27,.03],[2.48,.24,.03],[3.1,.2,.02]],
 // 成丛的树 [东, 南, 半径, 棵数]
 groves:[[-.72,.95,.12,2],[.72,.5,.12,2],[.55,1.35,.1,2],[-.45,.25,.01,1],[-2.0,2.35,.34,5],[-3.05,2.3,.25,3],[-1.95,3.55,.35,5],[-.4,3.0,.28,4],[-2.05,.35,.25,3],[-.55,-.85,.2,3],[.88,-.7,.12,2],[.25,-1.85,.24,3],[2.35,.35,.26,3],[2.75,2.35,.34,5],[3.6,1.0,.2,2],[1.0,3.0,.22,3]]
};
const RAD=4,GY=.135,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let C0,EA,SO;
function frame(v){C0=v.clone();EA=V(v.z,0,-v.x).normalize();SO=EA.clone().cross(C0).normalize();if(SO.y>0)SO.negate()}
const dir=(u,v)=>{const l=Math.hypot(u,v)||1e-9,a=l/RAD;return C0.clone().multiplyScalar(Math.cos(a)).addScaledVector(EA,u/l*Math.sin(a)).addScaledVector(SO,v/l*Math.sin(a))};
const plane=d=>{const x=d.dot(EA),y=d.dot(SO),l=Math.hypot(x,y)||1e-9,a=Math.acos(Math.max(-1,Math.min(1,d.dot(C0))))*RAD;return[x/l*a,y/l*a]};
const COL={plaza:new THREE.Color(GR[5])};for(const k in PLAN.zones)COL[k]=new THREE.Color(PLAN.zones[k][0]);
/* 某个方向的地面颜色；noise：planet-gen 里的 fbm，用来把边界揉弯 */
function ground(x,y,z,noise){let [u,v]=plane(V(x,y,z));u+=.55*noise(x*2.6+4,y*2.6,z*2.6);v+=.55*noise(x*2.6,y*2.6+8,z*2.6);
 const [cu,cv]=PLAN.center;if(Math.hypot((u-cu)/PLAN.plaza[0],(v-cv)/PLAN.plaza[1])<1)return COL.plaza;
 let b=99,k='';for(const n in PLAN.zones){const [,a,c,w]=PLAN.zones[n],q=Math.hypot(u-a,v-c)-w;if(q<b){b=q;k=n}}return COL[k]}

/* ---------- 贴地的路、跑道、池塘：一个网格，跟着球面弯 ---------- */
function flatwork(vivid){const P=[],N=[],K=[],c=new THREE.Color();
 const tri=(a,b,d,h)=>{if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0)[b,d]=[d,b];for(const p of [a,b,d]){const q=dir(...p);N.push(q.x,q.y,q.z);q.multiplyScalar(RAD+GY+h);P.push(q.x,q.y,q.z);K.push(c.r,c.g,c.b)}};
 const quad=(a,b,d,e,h)=>{tri(a,d,b,h);tri(a,e,d,h)};
 const paintAs=s=>{c.set(s);vivid(c,1.1)};
 const curve=(pts,step=.11,closed=false)=>{const cv=new THREE.CatmullRomCurve3(pts.map(([x,y])=>V(x,0,y)),closed,'centripetal'),n=Math.ceil(cv.getLength()/step);return cv.getSpacedPoints(n).map(p=>[p.x,p.z])};
 const side=(L,i,w)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w,ny=(b[0]-a[0])/l*w;return[[L[i][0]-nx,L[i][1]-ny],[L[i][0]+nx,L[i][1]+ny]]};
 const blob=([x,y],rx,ry,h,r=0)=>{const R=Math.ceil(Math.max(rx,ry)/.17),n=Math.max(12,R*8),pt=(k,a)=>{const t=a/n*PI*2,g=(1+r*Math.sin(t*2+1)+r*.6*Math.sin(t*3))*k/R;return[x+Math.cos(t)*rx*g,y+Math.sin(t)*ry*g]};
  for(let k=0;k<R;k++)for(let a=0;a<n;a++)quad(pt(k,a),pt(k+1,a),pt(k+1,a+1),pt(k,a+1),h)};
 const ribbon=(L,w,h,cap=true)=>{const m=Math.ceil(w/.12),mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m];for(let i=0;i<L.length-1;i++){const [a,b]=side(L,i,w/2),[d,e]=side(L,i+1,w/2);for(let k=0;k<m;k++)quad(mix(a,b,k),mix(a,b,k+1),mix(d,e,k+1),mix(d,e,k),h)}if(cap)for(const p of [L[0],L[L.length-1]])blob(p,w/2,w/2,h)};
 const dash=(L,w,h,on,off)=>{for(let i=0;i+on<L.length;i+=on+off)ribbon(L.slice(i,i+on+1),w,h,false)};
 paintAs(LOOK.path);for(const r of PLAN.roads)ribbon(curve(r),.2,.008);
 paintAs(LOOK.street);const S=curve(PLAN.street);ribbon(S,.34,.012);
 paintAs('#ffe08a');dash(S,.028,.016,1,1);
 paintAs('#ffffff');for(const v of PLAN.zebra){let i=0;S.forEach((p,k)=>{if(Math.abs(p[1]-v)<Math.abs(S[i][1]-v))i=k});const [x,y]=S[i],q=S[i+1],l=Math.hypot(q[0]-x,q[1]-y),t=[(q[0]-x)/l,(q[1]-y)/l],m=(a,b)=>[x-t[1]*a+t[0]*b,y+t[0]*a+t[1]*b];for(let k=-2;k<=2;k++){const a=k*.066;quad(m(a-.02,-.1),m(a+.02,-.1),m(a+.02,.1),m(a-.02,.1),.019)}}
 const [cu,cv]=PLAN.center,[rx,ry]=PLAN.ring,ring=[];for(let i=0;i<=96;i++){const t=i/96*PI*2-PI/2;ring.push([cu+Math.cos(t)*rx,cv+Math.sin(t)*ry])}
 const loop=(w,h,off=0)=>{for(let i=0;i<96;i++){const e=k=>{const t=k/96*PI*2,x=Math.cos(t),y=Math.sin(t);return[[cu+x*(rx+off-w/2),cv+y*(ry+off-w/2)],[cu+x*(rx+off+w/2),cv+y*(ry+off+w/2)]]},[a,b]=e(i),[d,f]=e(i+1);quad(a,b,f,d,h)}};
 paintAs(LOOK.track);loop(.22,.013);
 paintAs('#fff6e6');dash(ring,.022,.017,3,3);
 const [px,py,pa,pb]=PLAN.pond;paintAs(LOOK.path);blob([px,py],pa+.07,pb+.07,.008,.07);paintAs(LOOK.pond);blob([px,py],pa,pb,.013,.07);
 
 const g=new THREE.BufferGeometry();for(const [n,a] of [['position',P],['normal',N],['color',K]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,3));
 return new THREE.Mesh(g,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD}))}

/* ---------- 房子和车 ---------- 合成一块，省绘制次数 */
function build(root,keepAnims,land){const g=new THREE.Group();root.add(g);const mute=[],keep={A,CUR,R,bakeOL,cyl:G.cyl,sph:G.sph,ico:G.ico};
 A=mute;R=rng(610);
 // 星球上看得小：小零件少分几段，也不描边；大轮廓（碗、苹果）保持圆
 G.cyl=(a,b,h,n=8)=>keep.cyl(a,b,h,Math.min(n,Math.max(a,b)<.15?6:12));G.sph=(r,w=12,h=8)=>keep.sph(r,Math.min(w,r<.15?6:12),Math.min(h,r<.15?4:7));G.ico=(r,d=1)=>keep.ico(r,Math.min(d,r<.12?0:1));
 bakeOL=(B,to)=>{const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(B),VCF),big=B.filter(q=>{q.computeBoundingSphere();return q.boundingSphere.radius>.2});if(big.length)m.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(big),OUT));to.add(m);return m};
 const spot=(u,v,ry,s)=>{const d=dir(u,v),h=new THREE.Group(),i=new THREE.Group();h.position.copy(d).multiplyScalar(RAD+GY-.004);h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...(()=>{const z=SO.clone().addScaledVector(d,-SO.dot(d)).normalize();return[d.clone().cross(z),d,z]})()));i.rotation.y=ry;i.scale.setScalar(s);h.add(i);g.add(h);CUR=i;return i};
 rows(spot,land);
 // 停在路上的车
 {const S=new THREE.CatmullRomCurve3(PLAN.street.map(([x,y])=>V(x,0,y)),false,'centripetal');[[.2,1,'#ffc83d','taxi'],[.5,-1,'#4a90e2',''],[.8,1,'#ff6b62','']].forEach(([t,k,col,kind])=>{const p=S.getPointAt(t),q=S.getTangentAt(t);spot(p.x-q.z*k*.075,p.z+q.x*k*.075,Math.atan2(q.x*k,q.z*k),.27);cityCar(col,kind)})}
 // 太小的零件、转着的零件不描边；窗和灯改成普通亮黄，和房子合成同一块
 const lamp=tm('#ffe08a');g.updateMatrixWorld(true);
 {const x=[],w=new THREE.Vector3();g.traverse(o=>{o.castShadow=o.receiveShadow=false;if(o.material===GLOW)o.material=lamp;
   if(o.isPoints||o.isMesh&&o.material.transparent)x.push(o);else if(o.material===OUT){o.geometry.computeBoundingSphere();let spin=false;for(let q=o;q;q=q.parent)spin=spin||q.userData.spin;if(spin||o.geometry.boundingSphere.radius*o.getWorldScale(w).length()/1.732<.06)x.push(o)}});x.forEach(o=>o.parent.remove(o))}
 // 换色：地标往主色靠一点，仍认得出是什么
 {const done=new Set(),K=LOOK.keep;g.traverse(o=>{if(!o.isMesh||o.material===OUT)return;const at=o.geometry.attributes.color;if(o.material.vertexColors&&at){if(done.has(at))return;done.add(at);const c=new THREE.Color();for(let i=0;i<at.count;i++){unify(c.fromBufferAttribute(at,i),K);at.setXYZ(i,c.r,c.g,c.b)}}else if(o.material.isMeshToonMaterial)o.material=tm('#'+unify(o.material.color.clone(),K).getHexString())})}
 ({A,CUR,R}=keep);bakeOL=keep.bakeOL;G.cyl=keep.cyl;G.sph=keep.sph;G.ico=keep.ico;return g}

/* 联排街：沿着一圈圈的椭圆走，一栋挨一栋；每满几栋留一道巷子。墙浅、屋顶一圈一个深浅，远看是一条条整齐的色带 */
const ROOF=LOOK.roof,WALL=LOOK.wall;
function rows(spot,land){const [cu,cv]=PLAN.center,[px,py,pa,pb]=PLAN.pond,ways=[...PLAN.roads.map(l=>[l,.34]),[PLAN.street,.36]].map(([l,w])=>[new THREE.CatmullRomCurve3(l.map(([x,y])=>V(x,0,y)),false,'centripetal').getSpacedPoints(40),w]);
 const ok=(u,v)=>Math.hypot((u-px)/(pa+.28),(v-py)/(pb+.28))>1&&ways.every(([l,w])=>l.every(p=>Math.hypot(p.x-u,p.z-v)>w))&&PLAN.groves.every(([a,b,q])=>Math.hypot(u-a,v-b)>q+.2)&&[[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24],[.2,.2],[-.2,.2],[.2,-.2],[-.2,-.2]].every(([a,b])=>land(dir(u+a,v+b)));
 let count=0;PLAN.rows.forEach(([off,h0,dh],k)=>{const rx=PLAN.ring[0]+off,ry=PLAN.ring[1]+off,W=.36;let run=0;
  for(let t=0;t<PI*2;){const u=cu+Math.cos(t)*rx,v=cv+Math.sin(t)*ry,tx=-Math.sin(t)*rx,ty=Math.cos(t)*ry,l=Math.hypot(tx,ty);
   if(run<4&&ok(u,v)){run++;count++;const h=h0+dh*Math.sin(t*5+k*2);spot(u,v,Math.atan2(-ty,tx),1);
    mk(G.box(W,h,.24),WALL[(k+run)%2],{p:[0,h/2,0]});const roof=G.prism(.15,W+.01);roof.scale(1,.62,1);mk(roof,ROOF[k%4],{p:[0,h+.045,0]});mk(G.box(.06,.07,.25),'#ffd98a',{p:[0,h*.55,0],ol:false})}
   else run=0;
   t+=(run?W:.16)/l}});
 api.count=count}

/* 压进城的色系：按明暗换成主色由深到浅的一阶，再和原色掺一点，地标还认得出来 */
const RAMP=[0,.35,.62,.85,1].map((a,i)=>[a,new THREE.Color(LOOK.ramp[i])]);
function unify(c,k){const L=Math.min(1,c.r*.3+c.g*.59+c.b*.11),h={};let i=1;while(i<RAMP.length-1&&RAMP[i][0]<L)i++;const [a,p]=RAMP[i-1],[b,q]=RAMP[i],t=p.clone().lerp(q,(L-a)/(b-a));
 c.getHSL(h);const w=LOOK.warm(h);if(w)k*=w;else if(h.h>.2&&h.h<.45&&h.s>.2)k*=.4; // 暖黄留着当点缀；菜叶还是绿的
 return c.lerp(t,k)}

/* 树：成丛站，丛和丛之间留空 */
function trees(place){const r=rng(88);for(const [u,v,rad,n] of PLAN.groves)for(let i=0;i<n;i++){const a=i*2.4+u*3,q=n>1?rad*Math.sqrt((i+.4)/n):0;place('blossom',dir(u+Math.cos(a)*q,v+Math.sin(a)*q),GY,.85+r()*.4,r()*6)}}
const api={tree:LOOK.tree,count:0,unify,PLAN,frame,dir,plane,ground,flatwork,build,trees,get center(){return dir(...PLAN.center)}};
return api})();
