/* 发展峡谷 · 17×17 · 上半 沙漠台地（有效努力，大象的地盘），下半 蜿蜒的雨林河（优势探索，设定是亚马逊雨林）
   位置都在 desert-plan.js（由 tools/make_tile_plans.py 生成，和草图同一份数据）
   河从西边瀑布流出来，拐三个大弯，到东南角落下浮岛；河道、岩壁全用方块，岸是平的。上下两半之间是半干草地，互相咬进去，没有直线。
   两处藏起来的：传送门在瀑布后面（坐皮艇撞进去），牛轭湖在一道藤帘后面，盖着一团雾。南岸没有桥，只能划船上去 */
BUILD.desert=function(){const P=window.DESERT_PLAN,WL=-.3,V0=P.road,zone=(u,v)=>((P.map[v+8]||'')[u+8]||' ').replace('o','~'),Z=(x,z)=>zone(Math.round(x),Math.round(z));
 const TOP={E:['#f4cf7c','#efc46c'],'=':['#fae0a4','#f6d897'],y:['#d3cc78','#cbc570'],s:['#f0dcaa','#ead39c'],g:['#7fc05a','#7fc05a'],b:['#efd79a','#e8cc8c'],R:['#e8a878','#e8a878'],'~':['#4f8f7c','#4a8876']};
 terrain(17,(u,v)=>{const z=zone(u,v),h=P.h[v+8][u+8],ch=(u+v)&1;if(z===' ')return null;
  if(z==='~')return{h,water:WL,wcol:P.map[v+8][u+8]==='o'?'#4fae8c':undefined,top:TOP[z][ch],side:'#5d566a',zone:z};
  if(z==='C')return{h,top:h>1?'#5fa04e':'#6fb052',side:h>1?'#5d566a':'#6b6479',zone:z};
  if(z==='M'){const lv=Math.max(1,Math.min(4,u,V0-v));return{h,top:lv%2?'#e8925f':'#f0a46c',side:lv%2?'#c4613c':'#d0703f',zone:z}}
  return{h,top:TOP[z][ch],side:v>V0&&z!=='E'&&z!=='='?'#6b6479':'#d39a55',zone:z}
 },{water:'#2fb9a8',under:'#b5653f'});
 const gy=(x,z)=>topH(Math.round(x),Math.round(z)),take=(x,z)=>use(Math.round(x),Math.round(z)),wet=(x,z)=>Z(x,z)==='~';
 for(const [u,v] of CELLS)if('=bCR'.includes(zone(u,v)))use(u,v); // 路、浅滩、岩壁：脑花和碎石别占
 use(2,V0-1);use(4,V0-3);use(4,V0-4); // 台阶和峰顶留空

 // 水流：几十条小白条顺着河往下漂（一次绘制）
 {const L=P.flow.map(([a,b])=>new THREE.Vector3(a,0,b)),D=[0];for(let i=1;i<L.length;i++)D.push(D[i-1]+L[i].distanceTo(L[i-1]));
  const n=34,T=D[D.length-1],im=new THREE.InstancedMesh(G.box(.26,.012,.035),new THREE.MeshBasicMaterial({color:'#e6fbfb'}),n),o=new THREE.Object3D(),F=[];for(let k=0;k<n;k++)F.push([k/n+R()*.04,(R()-.5)*.5,.6+R()*.7]);im.frustumCulled=false;im.userData.noBlock=true;CUR.add(im);
  A.push(t=>{F.forEach(([p,w,s],k)=>{const d=((t*.26/T+p)%1)*T;let i=1;while(D[i]<d)i++;const q=(d-D[i-1])/(D[i]-D[i-1]),a=L[i-1],b=L[i],x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);
    o.position.set(a.x+x*q-z/l*w,WL+.018+Math.sin(t*1.6)*.025,a.z+z*q+x/l*w);const on=wet(o.position.x-x/l*.16,o.position.z-z/l*.16)&&wet(o.position.x+x/l*.16,o.position.z+z/l*.16)&&!wetEdge(o.position.x,o.position.z);
    o.rotation.y=-Math.atan2(z,x);o.scale.setScalar(on?s*Math.min(1,(p*7+t)%3+.4):.0001);o.updateMatrix();im.setMatrixAt(k,o.matrix)});im.instanceMatrix.needsUpdate=true});
  var wetEdge=(x,z)=>[[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([a,b])=>{const c=Z(x+a,z+b);return c&&c!=='~'&&c!==' '})}

 // 地标：崖居（优势探索）· 皮艇出发点 · 北岸木头凳 · 悬赏板 · 峰顶大旗（有效努力）
 {const [x,z]=P.home;cliffHome(x,gy(x,z),z,PI/2,1.22)}
 {const [x,z]=P.dock,[a,b,r]=P.boat;riverSteps(x,.25,z);use(Math.round(a),Math.round(b));kayak(a,WL,b,r)} // 皮艇出发点：两棵椰子树中间
 P.pillar.forEach(([x,z,s],i)=>{rockPillar(x,gy(x,z),z,s,i);take(x,z)});
 // 雨林三层：望天树（最高，只在西边和南岸小半岛）→ 中层树冠 → 芭蕉和蕨丛（在下面和绿带一起合并）
 {const B=[];P.giant.forEach(([x,z,s],k)=>{giantTree(B,x,gy(x,z),z,s,k);take(x,z)});P.mid.forEach(([x,z,s],k)=>{midTree(B,x,gy(x,z),z,s*1.05,k);take(x,z)});bakeOL(B,CUR,.011)}
 {const [x,z,ry]=P.seat;logSeat(x,gy(x,z),z,ry,true);take(x,z)}
 P.capy.forEach(([x,z,ry,s])=>{capybara(x,gy(x,z),z,ry,s);take(x,z)});
 P.macaw.forEach(([x,z,k])=>{const T=P.giant.find(g=>Math.hypot(g[0]-x,g[1]-z)<.1),s=T?T[2]:1;macaw(x+.05,gy(x,z)+2.98*s,z,k)});
 // 水：头是瀑布（后面藏着传送门，walk.js 接上），尾落下浮岛，一根倒木拦着船；藤帘挡住牛轭湖的口，湖面盖着雾，船划进去才散（walk.js 接上）
 {const [x,z,w]=P.fall;waterfall(x,z,topH(-7,2),WL,w,true)}
 {const [x,z,w]=P.tail;waterfall(x-.04,z,WL+.02,-1.75,w)}
 {const [x,z,l]=P.log,B=[];bk(B,G.cyl(.13,.15,l,9),'#8a5f3c',x,WL+.07,z,.12,[1,1,1],PI/2);[-.55,.05,.5].forEach((a,i)=>bk(B,G.sph(.13,8,6),i%2?'#7ccf5f':'#5fb04e',x+a*.1,WL+.18,z+a,0,[.8,.4,1.5]));bk(B,G.cyl(.03,.045,.3,6),'#8a5f3c',x-.05,WL+.27,z-.3,0,[1,1,1],0,.5);bakeOL(B,CUR,.011)}
 {const [x,z,w]=P.curtain;vineCurtain(x,WL,z,w,.95);mistCover(CELLS.filter(([u,v])=>P.map[v+8][u+8]==='o'),WL)}
 {const [x,z]=P.board;questBoard(x,gy(x,z),z,PI/4);take(x,z)}
 {const [x,z]=P.flag;flag(x,gy(x,z),z,'#3fae5a')}
 const OB=[]; // 大象要绕开的东西 [x,z,半径]
 P.palm.forEach(([x,z],k)=>{palm(x,gy(x,z),z,.9+k*.06);take(x,z);OB.push([x,z,.22])});
 P.cactus.forEach(([x,z],k)=>{const s=.85+k*7%5*.09;cactus(x,gy(x,z),z,s);take(x,z);OB.push([x,z,.2*s])});
 {const B=[];P.rock.forEach(([x,z,s],k)=>{const y=gy(x,z),c=[['#c4613c','#e8925f'],['#d0703f','#f0a46c']],w=.19*s;take(x,z);OB.push([x,z,.24*s]); // 散落的红岩块
   B.push([x-w,x+w*.9,y,y+.26*s,z-w*.8,z+w*.85,...c[k%2]],[x+w*.5,x+w*1.6,y,y+.13*s,z+w*.1,z+w*1.2,...c[1-k%2]]);if(k%3===0)B.push([x-w*.6,x+w*.4,y+.26*s,y+.4*s,z-w*.6,z+w*.3,...c[1-k%2]])});rockStack(B,CUR)}
 P.nh.forEach(([act,x,z,ry])=>{naohua(x,gy(x,z),z,ry,{act});take(x,z)});
 // 台阶：一层台地到二层、三层到峰顶（二三层之间本来就有 0.45 的矮坎能上）。每级 0.175 高、0.18 深，贴着上一层的边往下铺
 const stairs=(u,v)=>{const y0=topH(u,v),z0=v-.5,rise=(topH(u,v-1)-y0)/4;use(u,v);
  for(let i=1;i<=3;i++){const top=y0+rise*i,s=mk(G.box(.6,top-y0+.02,.18),i&1?'#e8925f':'#f0a46c',{p:[u,(top+y0)/2-.01,z0+(3.5-i)*.18]});s.userData.walkFloor=true}};
 stairs(2,V0-1);stairs(4,V0-3);
 const tw=mk(G.ico(.15,0),'#b88a4e',{});
 A.push((t,dt)=>{const f=((t*.105)%1)*(P.weed.length-1),i=f|0,[a,b]=P.weed[i],[c,d]=P.weed[i+1],p=a+(c-a)*(f-i),q=b+(d-b)*(f-i);tw.position.set(p,.4+Math.abs(Math.sin(t*4))*.18,q+Math.sin(t*.7)*.1);tw.rotation.z-=dt*4;tw.rotation.x+=dt*1.3});
 // 沿河的绿带：草地上的伏地藤蔓和小花、水边芦苇，合成一个网格不挡路；圆灌木另合一个（带描边）；河里几片睡莲
 {const B=[],S=[],GC=['#7cc25a','#93d364','#5fae4c'],leafG=new THREE.CircleGeometry(.5,6).rotateX(-PI/2),stemG=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
  // 伏地藤蔓：一根细茎贴着地面弯弯地爬，两边是平铺的小圆叶；颜色和草地接近，不抢眼。爬到格子边（岸边、坡边）就停
  const creep=(x,z,n)=>{let a=R()*PI*2;const y=gy(x,z)+.008,tn=(R()-.5)*.7,l=.1;for(let k=0;k<n;k++){const nx=x+Math.cos(a)*l,nz=z+Math.sin(a)*l;if(Z(nx,nz)!==Z(x,z)||Math.abs(gy(nx,nz)+.008-y)>.01)return;
    bk(B,stemG,'#5fae4c',(x+nx)/2,y+.004,(z+nz)/2,-a,[l*1.12,1,.016]);
    const s=k%2?1:-1,r=.055+R()*.03;bk(B,leafG,GC[k%3?0:2],nx-Math.sin(a)*s*.055,y+.007+k*.0006,nz+Math.cos(a)*s*.055,-a+s*.6,[r*2,1,r*1.35]);x=nx;z=nz;a+=tn+(R()-.5)*.5}};
  for(const [u,v] of CELLS){const zn0=zone(u,v);if(zn0==='y'&&R()<.75||zn0==='E'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>'yg'.includes(zone(u+a,v+b)))&&R()<.35)creep(u+(R()-.5)*.6,v+(R()-.5)*.6,4+(R()*4|0));if(zn0!=='g')continue;if(R()<.8)creep(u+(R()-.5)*.7,v+(R()-.5)*.7,6+(R()*5|0));
   if(R()<.4)wildflower(B,u+(R()-.5)*.7,topH(u,v),v+(R()-.5)*.7,['#ffffff','#ff9ab5','#ffd23f'][R()*3|0]);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(zone(u+a,v+b)==='~'&&R()<.45){const w=(R()-.5)*.7,x=u+a*.42+(a?0:w),z=v+b*.42+(b?0:w);for(let k=0;k<3;k++){const h=.32+R()*.16,p=x+(a?0:(k-1)*.07),q=z+(b?0:(k-1)*.07);bk(B,G.cyl(.012,.014,h,4),'#6fae4c',p,.25+h/2,q);bk(B,G.cyl(.026,.026,.09,6),'#8a5a32',p,.25+h,q)}}}
  P.banana.forEach(([x,z,s],k)=>bananaPlant(B,x,gy(x,z),z,s*1.15,k,k%2===0));
  P.fern.forEach(([x,z,s],k)=>{if(k%2)broadLeaf(B,x+.1,gy(x,z),z+.06,s*.9,k)});
  P.liana.forEach(([a,b,c,d])=>lianaRope(B,a,b,c,d,gy(a,b)+1.05));
  // 藤蔓：从岩壁和地块外沿垂下来
  {const vine=(x,y,z,len,ax)=>{bk(B,G.box(.022,len,.022),'#4b8a45',x,y-len/2,z);for(let h=.06;h<len;h+=.11){const o=(R()-.5)*.09;bk(B,G.box(ax?.03:.09,.055,ax?.09:.03),GC[R()*3|0],x+(ax?0:o),y-h,z+(ax?o:0))}};
   for(const [u,v] of CELLS){const zn=zone(u,v),y=topH(u,v);if(zn!=='g'&&zn!=='C'||u===-7&&(v===2||v===3))continue; // 瀑布那两格不挂藤

    for(const [a,b] of [[1,0],[0,1]]){const c=cell(u+a,v+b),drop=c?y-Math.max(c.h,c.water==null?-9:c.water):.95;if(drop<.5||zn==='g'&&c||R()<.25)continue;
     for(let k=0,n=1+(R()*2.4|0);k<n;k++){const w=(R()-.5)*.8;vine(u+(a?.515:w),y-.02,v+(b?.515:w),Math.min(drop-.08,.25+R()*.6),a)}}}}
  const m=bake(B);if(m)m.userData.noBlock=true;
  P.fern.forEach(([x,z,s],k)=>{const y=gy(x,z);[[0,.14,0,.2],[.15,.1,.05,.14],[-.14,.1,.06,.13]].forEach(([a,b,c,r],i)=>bk(S,G.ico(r*s,1),GC[(k+i)%3],x+a*s,y+b*s,z+c*s,0,[1,.9,1]))});bakeOL(S,CUR,.009,'#4a7a48');
  pondPlants(P.pads,P.lotus,WL+.02).traverse(o=>o.userData.noBlock=true)}
 // 三只大象：两大一小，是「有效努力」的代表，只在上半块的沙地和浅滩溜达（台地上不去、水里不进、过不了河，椰子树 / 仙人掌 / 石头所在的格子不走）。
 // 走法：随机挑一个能到的格子，按格子中心一格一格走过去（只走上下左右，不斜穿）；到了就停一会儿，挨着河就朝水低头喝水。
 // 路上前面有脑花 / 主角 / 别的大象就停下等，等久了换个地方去；身子贴到树、仙人掌也会被轻轻推开。小象跟着第一只大象。
 if(typeof elephant==='function'){
  const K=(u,v)=>u+','+v,BLD=new Set([K(Math.round(P.board[0]),Math.round(P.board[1]))]),ROAM=new Set(P.roam.map(([u,v])=>K(u,v)));
  const ok=new Set();for(const [u,v] of CELLS){if(!ROAM.has(K(u,v))||BLD.has(K(u,v)))continue;if(OB.some(([x,z,r])=>Math.round(x)===u&&Math.round(z)===v||Math.hypot(x-u,z-v)<r+.42))continue;/* 格子中心离石头、树太近，大象会顶在那儿过不去，也不走 */ok.add(K(u,v))}
  const NHS=()=>typeof NH_ALL!=='undefined'?NH_ALL:[]; // 脑花们（NH_ALL 是 const，不在 window 上）
  {let best=null;const seen=new Set();for(const k0 of ok){if(seen.has(k0))continue;const comp=[k0];seen.add(k0); // 只留最大的一片连在一起的空地，别把大象放进出不来的小角落
    for(let i=0;i<comp.length;i++){const [u,v]=comp[i].split(',').map(Number);for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=K(u+du,v+dv);if(ok.has(n)&&!seen.has(n)&&Math.abs(topH(u+du,v+dv)-topH(u,v))<=.3){seen.add(n);comp.push(n)}}}
    if(!best||comp.length>best.length)best=comp}if(best)for(const k of [...ok])if(!best.includes(k))ok.delete(k)}
  const blockNH=()=>{for(const n of NHS()){const k=K(Math.round(n.g.position.x),Math.round(n.g.position.z));if(n.home==null)n.home=k}}; // 站桩的脑花所在格也别走
  const okNow=k=>ok.has(k)&&!NHS().some(n=>n.home===k&&!n.isMe);
  const bfs=(from,to,ban)=>{const prev=new Map([[from,null]]),q=[from];while(q.length){const c=q.shift();if(c===to)break;const [u,v]=c.split(',').map(Number);
    for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=K(u+du,v+dv);if(prev.has(n)||!okNow(n)||(ban&&ban.has(n)&&n!==to))continue;if(Math.abs(topH(u+du,v+dv)-topH(u,v))>.3)continue;prev.set(n,c);q.push(n)}}
   if(!prev.has(to))return null;const out=[];for(let c=to;c&&c!==from;c=prev.get(c))out.unshift(c.split(',').map(Number));return out};
  const starts=P.herd.map(([u,v])=>{if(ok.has(K(u,v)))return[u,v];let best=null,bd=1e9;for(const k of ok){const [a,b]=k.split(',').map(Number),d=Math.hypot(a-u,b-v);if(d<bd){bd=d;best=[a,b]}}return best});
  window.HERD=null;const herd=[{s:1.3},{s:1.2,col:'#9ea6bd'},{s:.72,baby:true,col:'#b4b9cc'}].map((o,i)=>{const e=elephant(starts[i][0],.25,starts[i][1],o.s,o.col);const [u,v]=starts[i];
   return{...o,...e,x:u+(i===2?.3:0),z:v,y:null,rad:.3*o.s,path:[],st:'rest',tm:1+i,wait:0,ph:R()*6,face:0,drink:false,repath:0}});
  window.HERD=herd;herd.OB=OB;herd.ok=ok;herd.bfs=bfs; /* 调试用 */window.MOVERS=herd.map(h=>({g:h.g,r:h.rad*.9})); // 自由行走页：主角也撞不进大象
  const cur=h=>K(Math.round(h.x),Math.round(h.z));herd.cur=cur;
  const nearWater=([u,v])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>wet(u+a,v+b));
  const pickGoal=(h,bx,bz)=>{const all=[...ok],near=all.filter(k=>nearWater(k.split(',').map(Number)));
   for(let t=0;t<12;t++){const k=Math.random()<.4&&near.length?near[Math.random()*near.length|0]:all[Math.random()*all.length|0];const [u,v]=k.split(',').map(Number);
    if(Math.hypot(u-h.x,v-h.z)<2.5)continue;const ban=new Set(herd.filter(o=>o!==h&&!o.baby).map(cur));if(bx!=null)for(const k of ok){const [a,b]=k.split(',').map(Number);if(Math.hypot(a-bx,b-bz)<h.rad+.34)ban.add(k)}/* 挡路的人那几格先别走（按大象身宽算，挤得过去的不算堵） */const p=bfs(cur(h),k,ban);if(p&&p.length){const cx=Math.round(h.x),cz=Math.round(h.z);h.path=bx!=null&&Math.hypot(cx-bx,cz-bz)>Math.hypot(h.x-bx,h.z-bz)?[[cx,cz],...p]:p;/* 绕路先退回格子中间（中间离挡路的更远才退） */h.st='walk';h.wait=0;return}}h.st='rest';h.tm=1.5};
  const obstacles=h=>{const L=[];for(const n of NHS())L.push([n.g.position.x,n.g.position.z,.22]);if(window.WALK&&WALK.pos){const p=WALK.pos;L.push([p[0],p[2],.24])}
   for(const o of herd)if(o!==h&&!o.baby&&!(h.baby&&o===herd[0]))L.push([o.x,o.z,o.rad]);return L}; // 大象不等小象：小象自己让开
  A.push((t,dt)=>{dt=Math.min(dt||0,.05);blockNH();
   for(const h of herd){const mom=herd[0],x0=h.x,z0=h.z;let vx=0,vz=0;
    if(h.baby&&(h.repath-=dt)<=0){h.repath=1.2;const d=Math.hypot(mom.x-h.x,mom.z-h.z);
     if(d>1.1){const ban=new Set([cur(herd[1])]);const p=bfs(cur(h),cur(mom),ban);if(p&&p.length){p.pop();h.path=p;h.st=p.length?'walk':'rest';h.tm=.5}}else if(h.st==='walk'&&!h.path.length)h.st='rest'}
    if(h.st==='walk'){let wp=h.path[0];if(!wp){h.st='rest';h.tm=h.baby?.6:2.5+Math.random()*3.5;const c=[Math.round(h.x),Math.round(h.z)];h.drink=nearWater(c);
      if(h.drink){const w=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>wet(c[0]+a,c[1]+b));h.face=Math.atan2(-w[1],w[0])}}
     else{const dx=wp[0]-h.x,dz=wp[1]-h.z,d=Math.hypot(dx,dz),sp=(h.baby?.36:.26)*Math.min(1,h.s)*1.0;
      const ux=dx/(d||1),uz=dz/(d||1);let blocked=null;
      if(!h.force)for(const [ox,oz,r] of obstacles(h)){const ex=ox-h.x,ez=oz-h.z,od=Math.hypot(ex,ez);if(od<h.rad+r+.25&&(ex*ux+ez*uz)>.45*od){blocked=[ox,oz];break}} // 正前方有人 / 有象：停下等
      if(blocked){h.wait+=dt;if(h.wait>2.5&&!h.baby)pickGoal(h,...blocked)}
      else{h.wait=0;const st=Math.min(d,sp*dt);vx=ux;vz=uz;h.x+=ux*st;h.z+=uz*st;if(d<.04)h.path.shift();h.face=Math.atan2(-uz,ux)}}}
    else if((h.tm-=dt)<=0&&!h.baby)pickGoal(h);
    for(const n of NHS()){const ex=h.x-n.g.position.x,ez=h.z-n.g.position.z,d=Math.hypot(ex,ez),m=h.rad+.22;if(d<m&&d>1e-4){h.x+=ex/d*(m-d);h.z+=ez/d*(m-d)}} /* 脑花（含主角）身边：直接让开，不重叠 */
    for(const [ox,oz,r] of OB){const ex=h.x-ox,ez=h.z-oz,d=Math.hypot(ex,ez),m=h.rad+r;if(d<m&&d>1e-4){h.x+=ex/d*(m-d)*Math.min(1,dt*8);h.z+=ez/d*(m-d)*Math.min(1,dt*8)}} // 贴到树 / 仙人掌：推开一点
    for(const o of herd){if(o===h||!(h.baby||(!o.baby&&herd.indexOf(o)<herd.indexOf(h))))continue;const ex=h.x-o.x,ez=h.z-o.z,d=Math.hypot(ex,ez),m=h.rad+o.rad;if(d<m+.05&&d>1e-4){const k=m+.05-d;h.x+=ex/d*k;h.z+=ez/d*k}} // 挨太近：小的 / 后来的那只往旁边挪
    if(!ok.has(cur(h))&&ok.has(K(Math.round(x0),Math.round(z0)))){h.x=x0;h.z=z0} // 被挤的时候也不出活动范围（不下水、不上台地）
    if(!h.baby){if(!h.an||Math.hypot(h.x-h.an[0],h.z-h.an[1])>.3){h.an=[h.x,h.z];h.stk=0}else h.stk+=dt;h.force=Math.max(0,(h.force||0)-dt); // 兜底：12 秒没挪窝（正常歇脚最多 6 秒），多半是被人或别的大象夹住了 → 换个去处，3 秒内不等人，贴着边挤过去
     if(h.stk>12){h.stk=0;h.force=3;pickGoal(h)}}
    const yy=gy(h.x,h.z);h.y=h.y==null?yy:h.y+(yy-h.y)*Math.min(1,dt*6);
    const walking=vx!==0||vz!==0;h.ph+=dt*(walking?(h.baby?9:6):0);h.g.position.set(h.x,h.y+(walking?Math.abs(Math.sin(h.ph))*.02*h.s:0),h.z);
    let df=h.face-h.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));h.g.rotation.y+=df*Math.min(1,dt*3);
    h.legs.forEach((l,i)=>{l.rotation.z=walking?Math.sin(h.ph+(i===0||i===3?0:PI))*.4:l.rotation.z*.85});
    const drink=h.st==='rest'&&h.drink,c2=drink?(Math.sin(t*1.4+h.ph)*.5+.5):0; // 喝水：鼻子垂下去再卷起来
    h.trunk.forEach((g,i)=>{g.rotation.z=drink?(i===0?.45:c2*.55):(i===0?.15:.22+Math.sin(t*2+h.ph+i)*.12)});
    h.ears.forEach(e=>{e.rotation.x=e.userData.k*(.15+Math.max(0,Math.sin(t*1.8+h.ph))**3*.45)});h.tail.rotation.x=Math.sin(t*3+h.ph)*.4}})}
 cloud(8,5,.09,1,1);
};
