/* 番茄平原 14×14：只有风车脚下垫高一级，其余全平。大番茄是整块地的象征，立在出生点；做番茄钟在车站（番茄列车）。
   位置全在 plains-plan.js（和平面草图同一份数据，改布局先改 tools/make_tile_plans.py）。
   西边露天番茄田（拖延改善·基础，稻草人站在田边）、东北能走进去的玻璃大棚（进阶）、北边番茄冻库＝传送门（walk.js 接上）。
   列车走向和星球一致：东南从地下坡道开出来，贴着地块边往西、往北，过红拱桥开进云里，再从地下回来。
   路横平竖直；树只留在番茄田和羊圈旁边，中间空着。有只羊溜进大棚，睡在最里面两排番茄之间（walk.js 接上）。
   池塘、钓鱼点、隧道山、崖壁栈道、告示牌、谷仓这块地不用了，道具代码都还在 src/props/ */
BUILD.plains=function(){const P=window.PLAINS_PLAN,Y0=.25,zone=(u,v)=>(P.map[v+6.5]||'')[u+6.5]||'.';
 terrain(14,(u,v)=>{const k=zone(u,v),ch=(Math.floor(u)+Math.floor(v))&1,side='#8a6040';
  if(Math.abs(u)+Math.abs(v)>11)return null;
  if(k==='R')return{h:-.55,lava:true,top:'#6a4c38',side}; // 坡道的槽：不能走进去
  if(k==='H')return{h:.7,top:ch?'#b4e27a':'#a6d86c',side};
  if(k==='F')return{h:Y0,top:(Math.floor(v)&1)?'#8e5f37':'#9c6a3f',side};
  return{h:Y0,top:ch?'#a9dc6c':'#9dd161',side}
 },{under:'#7a5a3f'});
 const B=[],T=track3(P.track,{open:true}),sd=T.closest(...P.stop),RC=CELLS.filter(([u,v])=>zone(u,v)==='R'),R3=RC.map(c=>c[0]),RZ=RC[0][1];
 const near=(x,z,r)=>P.road.some(([a,b,c,d])=>x>Math.min(a,c)-r&&x<Math.max(a,c)+r&&z>Math.min(b,d)-r&&z<Math.max(b,d)+r)||x>P.plaza[0]-r&&x<P.plaza[2]+r&&z>P.plaza[1]-r&&z<P.plaza[3]+r||T.near(x,z,r);
 // 铁路
 {const x0=Math.min(...R3)-.5,x1=Math.max(...R3)+.5,prof=[];for(let i=0;i<=6;i++){const x=x0+(x1-x0)*i/6;let b=null;for(let d=0;d<9;d+=.05){const p=T.at(d);if(p.x<x1+.2&&Math.abs(p.z-RZ)<.4&&(!b||Math.abs(p.x-x)<Math.abs(b.x-x)))b=p}prof.push([x,Math.min(Y0-.01,b.y-.01)])}sunkRamp(x0,x1,RZ,1,Y0,prof)}
 trackPlatform(T,sd,B,{side:1,house:false});railHouse(P.house[0],Y0,P.house[1],PI/2);
 {const p=T.at(sd-2.7),l=Math.hypot(p.tx,p.tz)||1;magazine(p.x-p.tz/l*.52,p.y+.1,p.z+p.tx/l*.52,.5)} // 站台上丢着一本《番茄列车手册》
 {const e=P.track[P.track.length-1];archBridge(e[0],Y0-.02,-7,e[2]+.1);cloudBank(e[0],Y0,e[2]-.05)}
 // 大番茄
 mascot(P.tomato[0],Y0,P.tomato[1],1.7,.42);
 // 番茄：露天一格四株；大棚里十条种植槽，株高一截
 for(const [u,v] of CELLS)if(zone(u,v)==='F')for(const dz of [-.25,.25])for(const dx of [-.25,.25])tomatoPlant(B,u+dx,Y0,v+dz);
 scarecrow(P.crow[0],Y0,P.crow[1],PI/4);
 glassHouse(Y0,P.glass,P.door);
 {let i=0;while(i<P.rack.length){let j=i;while(j+1<P.rack.length&&P.rack[j+1][1]===P.rack[i][1]&&P.rack[j+1][0]-P.rack[j][0]<.4)j++;plantBed(B,P.rack[i][0],P.rack[j][0],Y0,P.rack[i][1]);i=j+1}}
 P.rack.forEach(([x,z])=>tomatoPlant(B,x,Y0+.15,z,1.25));
 coldStore(P.cold[0],Y0,P.cold[1],0);
 // 风车、羊圈。最后一只羊溜进了大棚
 windmill(P.mill[0],.7,P.mill[1],.6,1.5);
 P.pen.forEach(([a,b])=>penFence(B,a,b,Y0));P.sheep.forEach(([x,z])=>sheep(x,Y0,z));sheep(P.hid[0],Y0,P.hid[1],.85);
 P.tree.forEach(([x,z],i)=>roundTree(x,Y0,z,.85+(i%4)*.07,i%2?'#6cc35a':'#8bd05f'));
 P.nh.forEach(([act,x,z,ry])=>naohua(x,Y0,z,ry,{act}));
 bake(B);
 // 贴地的小东西：土路、蹄印、花，合成一个网格，不挡路
 {const F=[],RW=.3,oval=new THREE.CircleGeometry(1,8).rotateX(-PI/2);
  P.road.forEach(([a,b,c,d])=>bk(F,G.box(Math.abs(c-a)+RW*2,.01,Math.abs(d-b)+RW*2),'#ecd6a0',(a+c)/2,Y0+.003,(b+d)/2)); // 直路，拐角是方的
  {const [a,b,c,d]=P.plaza;bk(F,G.box(c-a,.01,d-b),'#ecd6a0',(a+c)/2,Y0+.004,(b+d)/2)} // 站前小广场：车站在西、站台在南
  {const [a,b,c,d]=P.glass;bk(F,G.box(c-a,.01,d-b),'#e8dcc4',(a+c)/2,Y0+.004,(b+d)/2)} // 大棚里的地面
  P.hoof.forEach(([x,z],i)=>[-.035,.035].forEach(a=>bk(F,oval,z<P.glass[3]?'#c2a87c':'#6f8f42',x+a+(i%2?.07:-.07),Y0+.014,z,0,[.026,1,.045])));
  const col=['#ff6b8b','#ffd23f','#ffffff','#b28dff'];
  for(const [u,v] of CELLS){if(zone(u,v)!=='.'||R()>.5)continue;for(let i=0;i<3;i++){const x=u+(R()-.5)*.9,z=v+(R()-.5)*.9,c=col[R()*4|0];if(!near(x,z,.38)&&!(x>P.glass[0]-.1&&x<P.glass[2]+.1&&z>P.glass[1]-.1&&z<P.glass[3]+.1))bk(F,G.sph(.045,6,4),c,x,Y0+.03,z)}}
  const m=bake(F);if(m)m.userData.noBlock=true}
 train(T,0,P.stop);
 cloud(9,4.8,.08,0,1.1);cloud(8.4,5.6,.1,2.1,.8);
};
