/* 情绪森林 · 14×14 · 五个分区（训练营）：情绪EBP 居中，西北 CBT综合 → 焦虑应对（过桥才到），东 自我关怀，南 人际沟通
   位置都在 forest-plan.js（由 tools/make_forest_plan.py 生成，和草图同一份数据） */
BUILD.forest=function(){const P=window.FOREST_PLAN,at=(M,u,v)=>(M[v+6.5]||'')[u+6.5];
 const TOP={E:'#e6cd7c',C:'#8fb58f',X:'#a996c9',S:'#7cc79a',T:'#e3a77c','=':'#ecd6a0','#':'#62b04c','.':'#86cf5e'};
 terrain(14,(u,v)=>{const c=at(P.map,u,v),ch=(Math.floor(u)+Math.floor(v))&1;
  if(c==='~'||c==='o')return{h:0,water:.18,wcol:c==='o'?'#8fe0d4':null,top:'#cdb67f',side:'#7a5236'};
  return{h:+at(P.h,u,v)*.25,top:ch?TOP[c]:shade(TOP[c],.965),side:'#7a5236',zone:c}
 },{water:'#56c9ec',under:'#6a4a36'});
 const mid=x=>Math.floor(x)+.5,hy=(x,z)=>topH(mid(x),mid(z)),take=(x,z)=>use(mid(x),mid(z));
 for(const [u,v] of CELLS)if(cell(u,v).zone==='='||cell(u,v).zone==='T')use(u,v); // 路和动物活动的地方，脑花别站上去

 // 桥、房子、帐篷、篝火
 {const [x,z]=P.bridge;woodBridge(x,.29,z,PI/2)}
 {const [x,z]=P.house,c=house(x,hy(x,z),z,0,'#b97a4b','#d6553f');take(x,z);smoke(c.x,c.y,c.z,'#f4f1ff')} // 门朝南，对着 CBT综合 的空地
 {const [x,z]=P.tent;tent(x,hy(x,z),z,-.5);take(x-.4,z);take(x+.4,z)}
 {const [x,z]=P.fire;campfire(x,hy(x,z),z);take(x-.1,z);take(x+.1,z)}
 // 每个分区一个地标：藤蔓山洞（焦虑应对）· 露天温泉和树洞大榕树（自我关怀）· 关系剧场和金合欢（人际沟通）；悬赏板立在篝火旁
 const near=(x,z,r)=>{for(const [u,v] of CELLS)if(Math.hypot(u-x,v-z)<r)use(u,v)};
 {const [x,z]=P.cave;vineCave(x,hy(x,z),z);near(x,z,1.1)}
 {const [x,z]=P.banyan;banyan(x,hy(x,z),z,PI/4,1.15);near(x,z,.8)}
 {const [x,z]=P.hut;talkHut(x,hy(x,z),z,PI/4);near(x,z,.8)}
 {const [x,z]=P.board;questBoard(x,hy(x,z),z,PI/4);near(x,z,.7)}
 P.acacia.forEach(([x,z],i)=>{acacia(x,hy(x,z),z,[1.15,.95][i]||.7+R()*.14);take(x,z)});
 naohuaCrew(['wave','idle','hop'],...P.fire); // 脑花：围着篝火

 // 路面：和泥土同色的碎石；路边：蒲公英和小野花（都不挡路）
 {const B=[],PB=['#dcc48e','#d0b680','#f4e6c0','#c8b088'],FL=['#ff9ab5','#ffffff','#b79cf0','#ffb86b'];
  P.pebble.forEach(([x,z,r],i)=>bk(B,G.dod(r),PB[i%4],x,hy(x,z)+.008,z,i*1.7,[1.2,.45,1]));
  P.dande.forEach(([x,z],i)=>dandelion(B,x,hy(x,z),z,i%3));P.wild.forEach(([x,z],i)=>wildflower(B,x,hy(x,z),z,FL[i%4]));
  const m=bake(B);if(m)m.userData.noBlock=true}
 P.rock.forEach(([x,z,s])=>boulder(x,hy(x,z),z,s)); // 树脚下和空草地上的大石头

 // 树：密林松树在北边和西北，圆树散在分区之间；情绪树 12 棵（名单给 walk.js）
 P.pine.forEach(([x,z])=>pine(x,hy(x,z),z,.9+R()*.35));
 P.round.forEach(([x,z])=>roundTree(x,hy(x,z),z,.85+R()*.25,R()<.5?'#6cc35a':'#8fd35c'));
 P.emo.forEach(([x,z],i)=>P.emoAcacia.includes(i)?acacia(x,hy(x,z),z,.88):roundTree(x,hy(x,z),z,1.05,'#a4dc62'));
 pondPlants(P.pads,P.lotus,.18);{const [x,z]=P.spring,[a,b,r]=P.volcano;hotSpring(x,.18,z,PI/4);volcano(a,.25,b,r);near(a,b,r+.3);smoke(x-.45,.3,z-.2,'#ffffff',4,.75,.15);smoke(x+.4,.3,z+.3,'#ffffff',4,.65,.13);smoke(a,2,b,'#fff1e6',4,1.25,.1)} // 小溪里的浮萍莲花（.18＝水面高度）；自我关怀：露天温泉 + 背后的小火山，冒着热气
 P.mush.forEach(([x,z])=>mushroom(x,hy(x,z),z,1.15)); // 屋后到焦虑应对的一路蘑菇：找冯老师的线索
 for(const [u,v] of CELLS){const c=cell(u,v).zone;if((c==='.'||c==='S')&&R()<.3)flowers(u,topH(u,v),v,3,.7)}
 // 萤火虫：大多聚在焦虑应对那片密林里
 const fl=[];for(let k=0;k<36;k++){const n=k<24,x=n?-6+R()*4.5:-6+R()*12,z=n?-6+R()*3.6:-5+R()*11;fl.push({bx:x,by:hy(x,z)+.4+R()*.8,bz:z,ph:R()*6})}
 particles(36,'#fff27a',8,k=>({...fl[k],x:0,y:0,z:0}),(d,t)=>{d.x=d.bx+Math.sin(t*.7+d.ph)*.3;d.y=d.by+Math.sin(t*1.3+d.ph)*.18;d.z=d.bz+Math.cos(t*.6+d.ph)*.3},true);
 cloud(8.6,4.6,.12,0,1.1);cloud(8,5.4,.1,3,.9);

 // 人际沟通：两根相对的木头凳 + 长颈鹿、豺狗在空地里溜达（避开木头、树、脑花和主角，彼此也让着）
 P.logs.forEach(([x,z,d])=>logSeat(x,hy(x,z),z,d*PI/180));
 const [TX,TZ,RX,RZ]=P.talk,OB=[...P.logs.map(([x,z])=>[x,z,.34]),[...P.hut,.8],...P.acacia.map(([x,z])=>[x,z,.14]),...[...P.round,...P.emo].filter(([x,z])=>Math.hypot(x-TX,z-TZ)<4).map(([x,z])=>[x,z,.2])];
 const herd=P.animals.map(([x,z],i)=>{const big=i===0,a=big?giraffe(x,hy(x,z),z,1.12):jackal(x,hy(x,z),z,1.15);
  return{...a,big,x,z,rad:big?.27:.2,sp:big?.3:.5,face:R()*6,tm:.2+i*.3,go:null,wait:0,mv:0,ph:R()*6}});
 window.MOVERS=herd.map(h=>({g:h.g,r:h.rad}));window.HERD=herd;
 const inside=(x,z,m)=>((x-TX)/(RX+m))**2+((z-TZ)/(RZ+m))**2<1;
 const clear=(h,x,z)=>OB.every(([a,b,r])=>Math.hypot(a-x,b-z)>r+h.rad)&&herd.every(o=>o===h||Math.hypot(o.x-x,o.z-z)>o.rad+h.rad+.05);
 const lineOk=(h,x,z)=>{const d=Math.hypot(x-h.x,z-h.z),n=Math.ceil(d/.12);for(let i=1;i<=n;i++)if(!clear(h,h.x+(x-h.x)*i/n,h.z+(z-h.z)*i/n))return false;return true};
 const people=()=>{const L=(typeof NH_ALL!=='undefined'?NH_ALL:[]).filter(n=>!n.isMe).map(n=>[n.g.position.x,n.g.position.z]);if(window.WALK&&WALK.pos)L.push([WALK.pos[0],WALK.pos[2]]);return L};
 A.push((t,dt)=>{dt=Math.min(dt||0,.05);const folk=people();
  for(const h of herd){let step=0;
   if(h.go){const dx=h.go[0]-h.x,dz=h.go[1]-h.z,d=Math.hypot(dx,dz),st=Math.min(d,h.sp*dt),nx=h.x+dx/(d||1)*st,nz=h.z+dz/(d||1)*st;
    const stop=!clear(h,nx,nz)||folk.some(([a,b])=>{const e=Math.hypot(a-nx,b-nz);return e<h.rad+.38&&e<Math.hypot(a-h.x,b-h.z)}); // 前面有人 / 有伙伴：停下等，等久了换个方向
    if(stop){if((h.wait+=dt)>1.5){h.go=null;h.tm=.4;h.wait=0}}
    else{h.wait=0;h.x=nx;h.z=nz;step=1;const f=Math.atan2(-dz,dx);h.face+=Math.atan2(Math.sin(f-h.face),Math.cos(f-h.face))*Math.min(1,dt*6);if(d<.05){h.go=null;h.tm=1.5+Math.random()*3}}}
   else if((h.tm-=dt)<=0){h.tm=.5;for(let k=0;k<14;k++){const a=Math.random()*PI*2,r=Math.sqrt(Math.random()),x=TX+Math.cos(a)*r*RX,z=TZ+Math.sin(a)*r*RZ;
     if(inside(x,z,-.15)&&Math.hypot(x-h.x,z-h.z)>.7&&lineOk(h,x,z)){h.go=[x,z];break}}}
   h.mv+=(step-h.mv)*Math.min(1,dt*8);const w=t*(h.big?5:11)+h.ph;
   h.g.position.set(h.x,hy(h.x,h.z)+Math.abs(Math.sin(w))*.015*h.mv,h.z);h.g.rotation.y=h.face;
   h.legs.forEach((l,i)=>l.rotation.z=Math.sin(w+(i===0||i===3?0:PI))*(h.big?.32:.5)*h.mv);
   h.neck.rotation.z=h.neck0+Math.sin(t*(h.big?.9:1.6)+h.ph)*(h.big?.09:.12);h.tail.rotation.x=Math.sin(t*(h.big?2:5)+h.ph)*.3}});
};
