/* 面积 5 · 11×11 */
BUILD.desert=function(){ 
 terrain(11,(u,v)=>{
  if((u+2)**2+(v-2)**2<=1.6)return{h:0,water:.18,top:'#e8c27a',side:'#c98a4e'};
  const m=Math.min(u,-v);
  if(m>=1){const lv=Math.min(4,m);return{h:.25+lv*.7-((u*7+v*3)%3===0&&lv<4?.25:0),top:lv%2?'#e8925f':'#f0a46c',side:lv%2?'#c4613c':'#d0703f'}}
  const n=(Math.sin(u*.8+1)+Math.sin(v*1.3))/2;
  return{h:n>.45?.5:.25,top:(u+v)&1?'#f4cf7c':'#efc46c',side:'#d39a55'}
 },{water:'#3fd0e8',under:'#b5653f'});
 saloon(2,topH(2,2),2.1,-.83,'#c98b55','#b8723f');[[2,2],[1,2],[3,2],[1,3]].forEach(c=>use(...c)); // 门朝南边的传送门（约在 -0.9, 4.8）
 saloon(4,topH(4,4),4,-1.41,'#9fb6c9','#6f8fa8');use(4,4);use(3,4);use(4,3);use(3,3); // 门也朝传送门
 waterTower(3,topH(3,0),0);use(3,0);
 const PALMS=[],OB=[]; // OB：大象要绕开的东西 [x,z,半径]
 [[-3,1],[-1,3],[-3,3],[-1,1],[-4,2]].forEach(([u,v],k)=>{const x=u+jit()*.5,z=v+jit()*.5;PALMS.push([x,z]);palm(x,topH(u,v),z,.9+k*.06);use(u,v)});
 [[-2,2],[-2,1],[-2,3]].forEach(c=>use(...c));
 for(const [u,v] of CELLS)if(v===0)use(u,v); // 风滚草的路，脑花别站上去
 naohuaCrew(['look','wave','idle'],.5,2); // 脑花：酒馆和绿洲之间
 use(2,-1);use(4,-3);use(4,-4); // 台阶和峰顶留空，别长仙人掌
 for(const [u,v] of CELLS){if(!free(u,v)||v===0)continue;const r=R(),y=topH(u,v);
  if(r<.22){const x=u+jit(),z=v+jit(),sc=.8+R()*.4;OB.push([x,z,.2*sc]);cactus(x,y,z,sc)}else if(r<.32){const x=u+jit(),z=v+jit();OB.push([x,z,.2]);rock(x,y,z,.8,'#c98a5a')}}
 cactus(3.1,topH(3,-3),-3,1);OB.push([3.1,-3,.2]);flag(4,topH(4,-4),-4,'#3fae5a'); // 小旗插在峰顶
 // 台阶：一层台地到二层、三层到峰顶（二三层之间本来就有 0.45 的矮坎能上）。每级 0.175 高、0.18 深，贴着上一层的边往下铺
 const stairs=(u,v)=>{const y0=topH(u,v),z0=v-.5,rise=(topH(u,v-1)-y0)/4;use(u,v);
  for(let i=1;i<=3;i++){const top=y0+rise*i,s=mk(G.box(.6,top-y0+.02,.18),i&1?'#e8925f':'#f0a46c',{p:[u,(top+y0)/2-.01,z0+(3.5-i)*.18]});s.userData.walkFloor=true}};
 stairs(2,-1);stairs(4,-3);
 const tw=mk(G.ico(.15,0),'#b88a4e',{});
 A.push((t,dt)=>{const p=((t*.16)%1)*10-5,uu=Math.max(-5,Math.min(5,Math.round(p)));tw.position.set(p,topH(uu,0)+.15+Math.abs(Math.sin(t*4))*.18,Math.sin(t*.7)*.15);tw.rotation.z-=dt*4;tw.rotation.x+=dt*1.3});
 // 水池边长草：一圈小草丛 + 几根水边芦苇（水只在池心和上下左右四格）
 const PX=-2,PZ=2,wet=(x,z)=>{const u=Math.round(x),v=Math.round(z);return(u+2)**2+(v-2)**2<=1.6},gy=(x,z)=>topH(Math.round(x),Math.round(z));
 for(let k=0;k<110;k++){const a=R()*PI*2,r=1.52+R()*.95,x=PX+Math.cos(a)*r,z=PZ+Math.sin(a)*r;if(wet(x,z)||Math.round(z)===0)continue;const y=gy(x,z),s=.9+R()*.8;
  [0,1,2].forEach(i=>mk(G.cone(.03,.16+R()*.08,4),['#7cc25a','#93d364','#5fae4c'][i],{p:[x+(i-1)*.035*s,y+.07,z+(R()-.5)*.05],r:[(R()-.5)*.4,0,(i-1)*.35],s,ol:false,cast:false}))}
 for(let k=0;k<9;k++){const a=R()*PI*2,x=PX+Math.cos(a)*1.56,z=PZ+Math.sin(a)*1.56;if(wet(x,z))continue;const y=gy(x,z);
  mk(G.cyl(.012,.014,.42,4),'#6fae4c',{p:[x,y+.21,z],r:[(R()-.5)*.25,0,(R()-.5)*.25],ol:false,cast:false});mk(G.cyl(.026,.026,.09,6),'#8a5a32',{p:[x,y+.4,z],ol:false,cast:false})}
 // 三只大象：两大一小，在整块低地上溜达（台地上不去、水里不进、房子 / 椰子树 / 仙人掌 / 石头所在的格子不走）。
 // 走法：随机挑一个能到的格子，按格子中心一格一格走过去（只走上下左右，不斜穿）；到了就停一会儿，挨着水池就朝水低头喝水。
 // 路上前面有脑花 / 主角 / 别的大象就停下等，等久了换个地方去；身子贴到树、仙人掌也会被轻轻推开。小象跟着第一只大象。
 if(typeof elephant==='function'){PALMS.forEach(([x,z])=>OB.push([x,z,.22]));
  const K=(u,v)=>u+','+v,cell=new Map(CELLS.map(([u,v])=>[K(u,v),[u,v]])),BLD=new Set([[2,2],[1,2],[3,2],[1,3],[4,4],[3,4],[4,3],[3,3],[3,0]].map(c=>K(...c)));
  const ok=new Set();for(const [u,v] of CELLS){if(wet(u,v)||topH(u,v)>.6||BLD.has(K(u,v)))continue;if(OB.some(([x,z])=>Math.round(x)===u&&Math.round(z)===v))continue;ok.add(K(u,v))}
  const NHS=()=>typeof NH_ALL!=='undefined'?NH_ALL:[]; // 脑花们（NH_ALL 是 const，不在 window 上）
  {let best=null;const seen=new Set();for(const k0 of ok){if(seen.has(k0))continue;const comp=[k0];seen.add(k0); // 只留最大的一片连在一起的空地，别把大象放进出不来的小角落
    for(let i=0;i<comp.length;i++){const [u,v]=comp[i].split(',').map(Number);for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=K(u+du,v+dv);if(ok.has(n)&&!seen.has(n)&&Math.abs(topH(u+du,v+dv)-topH(u,v))<=.3){seen.add(n);comp.push(n)}}}
    if(!best||comp.length>best.length)best=comp}if(best)for(const k of [...ok])if(!best.includes(k))ok.delete(k)}
  const blockNH=()=>{for(const n of NHS()){const k=K(Math.round(n.g.position.x),Math.round(n.g.position.z));if(n.home==null)n.home=k}}; // 站桩的脑花所在格也别走
  const okNow=k=>ok.has(k)&&!NHS().some(n=>n.home===k&&!n.isMe);
  const bfs=(from,to,ban)=>{const prev=new Map([[from,null]]),q=[from];while(q.length){const c=q.shift();if(c===to)break;const [u,v]=c.split(',').map(Number);
    for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=K(u+du,v+dv);if(prev.has(n)||!okNow(n)||(ban&&ban.has(n)&&n!==to))continue;if(Math.abs(topH(u+du,v+dv)-topH(u,v))>.3)continue;prev.set(n,c);q.push(n)}}
   if(!prev.has(to))return null;const out=[];for(let c=to;c&&c!==from;c=prev.get(c))out.unshift(c.split(',').map(Number));return out};
  const starts=[[-2,4],[0,1],[-3,4]].map(([u,v])=>{if(ok.has(K(u,v)))return[u,v];let best=null,bd=1e9;for(const k of ok){const [a,b]=k.split(',').map(Number),d=Math.hypot(a-u,b-v);if(d<bd){bd=d;best=[a,b]}}return best});
  window.HERD=null;const herd=[{s:1.3},{s:1.2,col:'#9ea6bd'},{s:.72,baby:true,col:'#b4b9cc'}].map((o,i)=>{const e=elephant(PX,0,PZ,o.s,o.col);const [u,v]=starts[i];
   return{...o,...e,x:u+(i===2?.3:0),z:v,y:null,rad:.3*o.s,path:[],st:'rest',tm:1+i,wait:0,ph:R()*6,face:0,drink:false,repath:0}});
  window.HERD=herd;herd.OB=OB;herd.ok=ok;herd.bfs=bfs; /* 调试用 */window.MOVERS=herd.map(h=>({g:h.g,r:h.rad*.9})); // 自由行走页：主角也撞不进大象
  const cur=h=>K(Math.round(h.x),Math.round(h.z));herd.cur=cur;
  const nearWater=([u,v])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>wet(u+a,v+b));
  const pickGoal=(h,bx,bz)=>{const all=[...ok],near=all.filter(k=>nearWater(k.split(',').map(Number)));
   for(let t=0;t<12;t++){const k=Math.random()<.4&&near.length?near[Math.random()*near.length|0]:all[Math.random()*all.length|0];const [u,v]=k.split(',').map(Number);
    if(Math.hypot(u-h.x,v-h.z)<2.5)continue;const ban=new Set(herd.filter(o=>o!==h&&!o.baby).map(cur));if(bx!=null)for(const k of ok){const [a,b]=k.split(',').map(Number);if(Math.hypot(a-bx,b-bz)<.95)ban.add(k)}/* 挡路的人那几格先别走 */const p=bfs(cur(h),k,ban);if(p&&p.length){h.path=p;h.st='walk';h.wait=0;return}}h.st='rest';h.tm=1.5};
  const obstacles=h=>{const L=[];for(const n of NHS())L.push([n.g.position.x,n.g.position.z,.22]);if(window.WALK&&WALK.pos){const p=WALK.pos;L.push([p[0],p[2],.24])}
   for(const o of herd)if(o!==h&&!o.baby&&!(h.baby&&o===herd[0]))L.push([o.x,o.z,o.rad]);return L}; // 大象不等小象：小象自己让开
  A.push((t,dt)=>{dt=Math.min(dt||0,.05);blockNH();
   for(const h of herd){const mom=herd[0];let vx=0,vz=0;
    if(h.baby&&(h.repath-=dt)<=0){h.repath=1.2;const d=Math.hypot(mom.x-h.x,mom.z-h.z);
     if(d>1.1){const ban=new Set([cur(herd[1])]);const p=bfs(cur(h),cur(mom),ban);if(p&&p.length){p.pop();h.path=p;h.st=p.length?'walk':'rest';h.tm=.5}}else if(h.st==='walk'&&!h.path.length)h.st='rest'}
    if(h.st==='walk'){let wp=h.path[0];if(!wp){h.st='rest';h.tm=h.baby?.6:2.5+Math.random()*3.5;const c=[Math.round(h.x),Math.round(h.z)];h.drink=nearWater(c);
      if(h.drink){const w=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>wet(c[0]+a,c[1]+b));h.face=Math.atan2(-w[1],w[0])}}
     else{const dx=wp[0]-h.x,dz=wp[1]-h.z,d=Math.hypot(dx,dz),sp=(h.baby?.36:.26)*Math.min(1,h.s)*1.0;
      const ux=dx/(d||1),uz=dz/(d||1);let blocked=null;
      for(const [ox,oz,r] of obstacles(h)){const ex=ox-h.x,ez=oz-h.z,od=Math.hypot(ex,ez);if(od<h.rad+r+.25&&(ex*ux+ez*uz)>.45*od){blocked=[ox,oz];break}} // 正前方有人 / 有象：停下等
      if(blocked){h.wait+=dt;if(h.wait>2.5&&!h.baby)pickGoal(h,...blocked)}
      else{h.wait=0;const st=Math.min(d,sp*dt);vx=ux;vz=uz;h.x+=ux*st;h.z+=uz*st;if(d<.04)h.path.shift();h.face=Math.atan2(-uz,ux)}}}
    else if((h.tm-=dt)<=0&&!h.baby)pickGoal(h);
    for(const n of NHS()){const ex=h.x-n.g.position.x,ez=h.z-n.g.position.z,d=Math.hypot(ex,ez),m=h.rad+.22;if(d<m&&d>1e-4){h.x+=ex/d*(m-d);h.z+=ez/d*(m-d)}} /* 脑花（含主角）身边：直接让开，不重叠 */
    for(const [ox,oz,r] of OB){const ex=h.x-ox,ez=h.z-oz,d=Math.hypot(ex,ez),m=h.rad+r;if(d<m&&d>1e-4){h.x+=ex/d*(m-d)*Math.min(1,dt*8);h.z+=ez/d*(m-d)*Math.min(1,dt*8)}} // 贴到树 / 仙人掌：推开一点
    for(const o of herd){if(o===h||!(h.baby||(!o.baby&&herd.indexOf(o)<herd.indexOf(h))))continue;const ex=h.x-o.x,ez=h.z-o.z,d=Math.hypot(ex,ez),m=h.rad+o.rad;if(d<m+.05&&d>1e-4){const k=m+.05-d;h.x+=ex/d*k;h.z+=ez/d*k}} // 挨太近：小的 / 后来的那只往旁边挪
    const yy=gy(h.x,h.z);h.y=h.y==null?yy:h.y+(yy-h.y)*Math.min(1,dt*6);
    const walking=vx!==0||vz!==0;h.ph+=dt*(walking?(h.baby?9:6):0);h.g.position.set(h.x,h.y+(walking?Math.abs(Math.sin(h.ph))*.02*h.s:0),h.z);
    let df=h.face-h.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));h.g.rotation.y+=df*Math.min(1,dt*3);
    h.legs.forEach((l,i)=>{l.rotation.z=walking?Math.sin(h.ph+(i===0||i===3?0:PI))*.4:l.rotation.z*.85});
    const drink=h.st==='rest'&&h.drink,c2=drink?(Math.sin(t*1.4+h.ph)*.5+.5):0; // 喝水：鼻子垂下去再卷起来
    h.trunk.forEach((g,i)=>{g.rotation.z=drink?(i===0?.45:c2*.55):(i===0?.15:.22+Math.sin(t*2+h.ph+i)*.12)});
    h.ears.forEach(e=>{e.rotation.x=e.userData.k*(.15+Math.max(0,Math.sin(t*1.8+h.ph))**3*.45)});h.tail.rotation.x=Math.sin(t*3+h.ph)*.4}})}
 cloud(7,4.8,.09,1,1);
};
