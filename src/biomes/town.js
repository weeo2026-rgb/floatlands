/* 好生活之城 14×14：全平。位置全在 town-plan.js（和平面草图同一份数据，改布局先改 tools/make_tile_plans.py）。
   摩天轮在正中，是整座城的主角；一条跑道绕着它，从北边健身房门口出发，把四个分区串起来（踩上去跑得快，walk.js 接上）。
   马路只拐一个弯：北边进、南边出，三条斑马线都有红绿灯，西边和南边没有车。镜头在东南，所以高楼只放西北（喷泉那边），东、南只放矮房。
   西边睡眠：好睡楼（钟指着十点半）、小屋、月亮池塘、暖灯，树后睡着三只羊；它北边是社区公园。
   东边和南边是好食友街区：房子都长成吃的（food-street.js），吐司那栋是习惯打卡；中间一张一起吃的长桌。
   地铁口：真能走下去的楼梯，底下透光＝传送门（walk.js 接上）。番茄列车走地下，地面上没有铁轨 */
BUILD.town=function(){const P=window.TOWN_PLAN,Y0=.3,zone=(u,v)=>(P.map[v+6.5]||'')[u+6.5]||'.';
 const [mx0,mz0,mx1,mz1]=P.metro,TOP={R:['#5e5d66','#58575f'],F:['#f6d6b2','#eecaa3'],S:['#b9b8e4','#adacd9'],O:['#ece1d1','#e2d5c3'],H:['#93d889','#87cd7d'],P:['#a4dc7a','#97d06e'],'.':['#b5de6e','#a8d462']};
 terrain(14,(u,v)=>{const k=zone(u,v),ch=(Math.floor(u)+Math.floor(v))&1,side='#7d6a5c';
  if(Math.abs(u)+Math.abs(v)>11)return null;
  if(u>mx0&&u<mx1&&v>mz0&&v<mz1)return{h:-.9,top:'#8f8371',side}; // 地铁口的槽
  if(k==='W')return{h:0,water:.2,top:'#8f9ac4',side,wcol:'#5f8fd6'};
  return{h:k==='R'?.25:Y0,top:TOP[k][ch?0:1],side}
 },{water:'#5f8fd6',under:'#6e5d58'});
 const B=[];
 // 中心：摩天轮、旋转木马、喷泉、地铁口
 ferris(P.ferris[0],Y0,P.ferris[1]);carousel(P.carousel[0],Y0,P.carousel[1]);fountain(P.fountain[0],Y0,P.fountain[1]);
 metroMouth(mx0,mx1,(mz0+mz1)/2,Y0);
 // 老城：高楼靠着喷泉，越往外越矮
 {const [a,b,c]=P.tower;glassTower(B,a[0],Y0,a[1],{fl:a[2],w:.9,d:.9,glass:'#8fd0c4',crown:'spire'});stepped(B,b[0],Y0,b[1],{fl:b[2],glass:'#a6d8c8'});terrace(B,c[0],Y0,c[1],{fl:c[2],wall:'#f2d3bd'})}
 // 健康生活
 gym(P.gym[0],Y0,P.gym[1],0,1.5);slide(P.slide[0],Y0,P.slide[1],0,1.35);swing(P.swing[0],Y0,P.swing[1],0,1.35);
 // 睡眠：钟楼朝东，正对东西大路
 church(P.clock[0],Y0,P.clock[1],PI/2,1.4);P.cottage.forEach(([x,z,ry],i)=>cottage(x,Y0,z,ry,i?'#8f7cc4':'#7c8fcf'));
 moonOnWater(P.moon[0],.2,P.moon[1]);bench(P.bench[0],Y0,P.bench[1],-PI/2);bench(P.parkBench[0],Y0,P.parkBench[1],-PI/2);P.lantern.forEach(([x,z])=>lantern(x,Y0,z));
 P.sheep.forEach(([x,z])=>sheep(x,Y0,z,.85));
 // 社区公园
 gazebo(P.gazebo[0],Y0,P.gazebo[1]);P.flowerbed.forEach(([x,z])=>flowerBed(x,Y0,z));seesaw(P.seesaw[0],Y0,P.seesaw[1]);sandpit(P.sandpit[0],Y0,P.sandpit[1]);
 // 好食友街区
 {const F={riceBowl,toastHouse,onigiriHouse,milkHouse,appleHouse,puddingHouse};P.food.forEach(([k,x,z,ry,s])=>F[k](x,Y0,z,ry,s))}longTable(P.longTable[0],Y0,P.longTable[1]);iceCream(P.ice[0],Y0,P.ice[1]);
 P.table.forEach(([x,z],i)=>cafeTable(x,Y0,z,['#ff8a7a','#ffd166','#3aa59a'][i%3]));vegBed(B,P.garden[0],Y0,P.garden[1]);
 P.tree.forEach(([x,z,k],i)=>roundTree(x,Y0,z,k*1.05,zone(Math.floor(x)+.5,Math.floor(z)+.5)==='S'?(i%2?'#4fa588':'#6bbd98'):i%2?'#6cc35a':'#8bd05f'));
 P.nh.forEach(([act,x,z,ry])=>naohua(x,Y0,z,ry,{act}));
 bake(B);
 // 贴地的：步道、跑道、斑马线、道路中线、野花，合成一个网格，不挡路
 {const F=[],RW=.27,seg=(a,b,c,d,w,col,y)=>{const l=Math.hypot(c-a,d-b);bk(F,G.box(l+.03,.01,w),col,(a+c)/2,y,(b+d)/2,-Math.atan2(d-b,c-a))};
  // 直路：跨过马路的那几格断开，路面留给斑马线
  const strip=(a,b,c,d,w,col,y)=>{const hz=b===d,p0=Math.min(hz?a:b,hz?c:d)-(w<.5&&!hz?0:w/2),p1=Math.max(hz?a:b,hz?c:d)+(w<.5&&!hz?0:w/2),R0=t=>hz?zone(Math.floor(t)+.5,Math.floor(b)+.5)==='R':zone(Math.floor(a)+.5,Math.floor(t)+.5)==='R';
   let s=p0;while(s<p1-1e-6){let e=Math.min(p1,Math.floor(s+1e-6)+1);if(R0((s+e)/2)){s=e;continue}while(e<p1-1e-6&&!R0(e+.01))e=Math.min(p1,Math.floor(e+1e-6)+1);bk(F,hz?G.box(e-s,.01,w):G.box(w,.01,e-s),col,hz?(s+e)/2:a,y,hz?b:(s+e)/2);s=e}};
  P.road.forEach(q=>strip(...q,RW*2,'#f6e3b8',Y0+.001));
  const loop=townTrack(P.track);loop.forEach((p,i)=>{const q=loop[(i+1)%loop.length];seg(...p,...q,.46,'#ee8f6c',Y0+.006)});strip(...P.spur[0],...P.spur[1],.46,'#ee8f6c',Y0+.005);
  loop.forEach((p,i)=>{const o=loop[(i+loop.length-1)%loop.length],q=loop[(i+1)%loop.length];if(Math.abs((p[0]-o[0])*(q[1]-p[1])-(p[1]-o[1])*(q[0]-p[0]))>1e-4)bk(F,G.cyl(.23,.23,.01,16),'#ee8f6c',p[0],Y0+.006,p[1])}); // 弯角补圆，外缘不留豁口
  for(let i=0;i<loop.length;i+=2){const p=loop[i],q=loop[(i+1)%loop.length];seg(p[0]+(q[0]-p[0])*.1,p[1]+(q[1]-p[1])*.1,p[0]+(q[0]-p[0])*.75,p[1]+(q[1]-p[1])*.75,.03,'#fff6e6',Y0+.01)}
  for(let i=0;i+1<P.street.length;i++){const [a,b]=P.street[i],[c,d]=P.street[i+1],l=Math.hypot(c-a,d-b),n=Math.round(l/.5);
   for(let k=0;k<n;k++){const f=(k+.5)/n,x=a+(c-a)*f,z=b+(d-b)*f;if(Math.abs(x)>6.9||Math.abs(z)>6.9||P.zebra.some(([u,v])=>Math.hypot(x-u,z-v)<.62))continue;bk(F,c===a?G.box(.035,.012,.26):G.box(.26,.012,.035),'#ffd166',x,.251,z)}}
  P.zebra.forEach(([x,z,t])=>{for(const k of [-1,1])bk(F,t?G.box(.42,.012,.05):G.box(.05,.012,.42),'#f4f4f0',x-k*(t?TRAFFIC.lane:.5),.256,z-k*(t?.5:-TRAFFIC.lane)); // 停车线
   for(let k=-2;k<=2;k++)bk(F,t?G.box(.72,.012,.09):G.box(.09,.012,.72),'#f4f4f0',x+(t?0:k*.17),.256,z+(t?k*.17:0))});
  const near=(x,z,r)=>P.road.some(([a,b,c,d])=>x>Math.min(a,c)-r&&x<Math.max(a,c)+r&&z>Math.min(b,d)-r&&z<Math.max(b,d)+r)||loop.some(([a,b])=>Math.hypot(a-x,b-z)<r)||(Math.abs(x-P.spur[0][0])<r&&z<-2.4&&z>-4.6);
  const COL={'.':['#ff6b8b','#ffd23f','#ffffff'],H:['#ffffff','#ffd23f'],S:['#8f7cd8','#e7dcff']};
  for(const [u,v] of CELLS){const c=COL[zone(u,v)];if(!c||cell(u,v).h<0||R()>.5)continue;for(let i=0;i<3;i++){const x=u+(R()-.5)*.9,z=v+(R()-.5)*.9,k=c[R()*c.length|0];if(!near(x,z,.4)&&!(Math.abs(x-P.ferris[0])<1.8&&Math.abs(z-P.ferris[1])<.85))bk(F,G.sph(.045,6,4),k,x,Y0+.03,z)}}
  const m=bake(F);if(m)m.userData.noBlock=true}
 // 路灯只沿马路外侧放几盏
 [[-1.4,-4.12,-PI/2],[1.9,-4.12,-PI/2],[4.12,-1.6,PI],[4.12,2.85,PI],[4.12,6.3,PI]].forEach(([x,z,ry])=>lamp2(x,Y0,z,ry));
 cityTraffic(P.street,.25,P.zebra);heli();balloon(7.8,6.6,.1,1,'#ff8a7a','#ffd166');
 cloud(8.8,6.8,.08,1,1);cloud(8,7.6,.06,3.4,.8);
};
