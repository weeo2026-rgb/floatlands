/* 面积 6 · 12×12 · 宜居都市：暖色中高层 + 老城建筑 + 超市咖啡店 + 摩天轮公园 */
BUILD.town=function(){ 
 const RU=[.5,-3.5],RV=[.5,3.5],road=(u,v)=>RU.includes(u)||RV.includes(v),park=(u,v)=>u>=1.5&&v<=-.5;
 const pond=[[1.5,-5.5],[2.5,-5.5]],isPond=(u,v)=>pond.some(([a,b])=>a===u&&b===v);
 const pocket=[[-.5,-.5],[1.5,1.5],[-.5,1.5],[-2.5,4.5],[-4.5,-1.5],[3.5,4.5],[-1.5,-4.5],[-5.5,-.5],[4.5,1.5],[-1.5,1.5],[-4.5,4.5]];
 const isPocket=(u,v)=>pocket.some(([a,b])=>a===u&&b===v);
 // 12-10 降密度：以喷泉广场为中心，越往外楼越矮、绿地越多。BIG＝社区公园（2×2），FIX＝已经定好的店 / 地标格子
 const FX=1.5,FZ=1.5,dF=(u,v)=>Math.hypot(u-FX,v-FZ),hs=(u,v)=>{const x=Math.sin(u*12.9898+v*78.233)*43758.5453;return x-Math.floor(x)};
 const BIG=[[-2.5,-1.5],[-1.5,-1.5],[-2.5,-2.5],[-1.5,-2.5]],isBig=(u,v)=>BIG.some(([a,b])=>a===u&&b===v);
 const FIX=[[-5.5,2.5],[-4.5,2.5],[-2.5,1.5],[3.5,1.5],[-.5,2.5],[-2.5,-3.5],[-4.5,-.5],[1.5,2.5],[2.5,2.5],[2.5,1.5],[1.5,1.5],[-1.5,2.5]],isFix=(u,v)=>FIX.some(([a,b])=>a===u&&b===v);
 const autoGreen=(u,v)=>{if(road(u,v)||park(u,v)||isPond(u,v)||isFix(u,v)||isBig(u,v)||isPocket(u,v))return false;const d=dF(u,v);return d>=2.2&&hs(u,v)<Math.min(.6,.2+.11*(d-2))};
 const isGreen=(u,v)=>isPocket(u,v)||autoGreen(u,v);
 terrain(12,(u,v)=>{
  const ch=(Math.floor(u)+Math.floor(v))&1;
  if(isPond(u,v))return{h:0,water:.2,top:'#cdb67f',side:'#7d6a5c'};
  if(road(u,v))return{h:.25,top:ch?'#5e5d66':'#58575f',side:'#7d6a5c'};
  if(park(u,v)||isGreen(u,v)||isBig(u,v))return{h:.3,top:ch?'#a5da6c':'#98cf60',side:'#7d6a5c'};
  return{h:.3,top:ch?'#ece1d1':'#e2d5c3',side:'#7d6a5c'}
 },{water:'#5ccff0',under:'#6e5d58'});
 const B=[];
 for(const [u,v] of CELLS){if(!road(u,v))continue;use(u,v);
  const iu=RU.includes(u),iv=RV.includes(v);if(iu&&iv)continue;
  const rv=RV.find(r=>Math.abs(v-r)===1),ru=RU.find(r=>Math.abs(u-r)===1);
  if(iu&&rv!=null)for(let k=-2;k<=2;k++)bk(B,G.box(.07,.012,.18),'#f4f4f0',u+k*.15,.256,v+(rv>v?.3:-.3));
  else if(iv&&ru!=null)for(let k=-2;k<=2;k++)bk(B,G.box(.18,.012,.07),'#f4f4f0',u+(ru>u?.3:-.3),.256,v+k*.15);
  else iu?bk(B,G.box(.035,.012,.32),'#ffd166',u,.256,v):bk(B,G.box(.32,.012,.035),'#ffd166',u,.256,v)}
 // 摩天轮公园：转轮下花坛与步道，旁边旋转木马、小池塘、冰淇淋车
 ferris(3.5,.3,-3);for(const [u,v] of CELLS)if(park(u,v))use(u,v);
 for(let x=1.4;x<=5.6;x+=.3)bk(B,G.box(.26,.012,.3),'#efe3cc',x,.306,-1.9);
 for(let z=-1.9;z<=-.5;z+=.3)bk(B,G.box(.3,.012,.26),'#efe3cc',3.5,.306,z);
 [[2,-4.3],[5,-4.3],[2.1,-1.3],[4.9,-1.3]].forEach(([x,z])=>flowerBed(x,.3,z));
 [[1.5,-4.8],[5.5,-4.6],[1.4,-2.4],[5.6,-2.5]].forEach(([x,z])=>roundTree(x,.3,z,.7,R()<.5?'#6cc35a':'#8bd05f'));
 carousel(4.6,.3,-.55);
 naohua(3.5,.3,-1.15,PI/4,{act:'wave'});naohua(2.75,.3,-1.9,PI*.6,{act:'look'});naohua(4.35,.3,-1.9,-PI*.3,{act:'hop'}); // 脑花：摩天轮公园步道
iceCream(2.4,.3,-.7);bench(5.5,.3,-1.3,PI/2);bench(1.5,.3,-1.3,-PI/2);
 for(const [u,v] of pond)[0,1].forEach(()=>mk(G.cyl(.07,.07,.01,8),'#5fae5b',{p:[u+jit()*1.5,.215,v+jit()*1.5],ol:false,cast:false}));
 [[3.5,-5.5],[4.5,-5.5],[1.5,-.5+0]].forEach(([u,v])=>{if(cell(u,v)&&!(u===1.5&&v===-.5))roundTree(u+jit(),.3,v+jit(),.75)});
 fountain(1.5,.3,1.5);use(1.5,1.5);
 // 小绿地（口袋公园）：草坪树荫长椅 / 花坛 / 小露台 / 松树花丛 / 小滑梯 / 社区菜园，按格子轮换
 const slide=(x,z,ry)=>{const g=grp(x,.3,z,ry);mk(G.box(.05,.34,.05),'#ff8a7a',{p:[-.12,.17,-.06],to:g});mk(G.box(.05,.34,.05),'#ff8a7a',{p:[-.12,.17,.06],to:g});
  mk(G.box(.12,.03,.16),'#ffd166',{p:[-.12,.34,0],to:g});mk(G.box(.36,.025,.14),'#3aa59a',{p:[.06,.2,0],r:[0,0,-.62],to:g})};
 const swing=(x,z,ry)=>{const g=grp(x,.3,z,ry);[-.2,.2].forEach(o=>{mk(G.cyl(.018,.018,.42,5),'#5b6b8a',{p:[o,.2,-.08],r:[.25,0,0],to:g});mk(G.cyl(.018,.018,.42,5),'#5b6b8a',{p:[o,.2,.08],r:[-.25,0,0],to:g})});
  mk(G.cyl(.02,.02,.44,5),'#5b6b8a',{p:[0,.4,0],r:[0,0,PI/2],to:g});[-.08,.08].forEach(o=>{mk(G.cyl(.005,.005,.24,4),'#3b2f3a',{p:[o-.03,.27,0],to:g,ol:false});mk(G.cyl(.005,.005,.24,4),'#3b2f3a',{p:[o+.03,.27,0],to:g,ol:false});mk(G.box(.09,.015,.05),'#ffd166',{p:[o,.15,0],to:g})})};
 const garden=(a,b)=>{mk(G.box(.66,.03,.66),'#c99a6a',{p:[a,.315,b],ol:false});[-.2,0,.2].forEach((o,i)=>{mk(G.box(.16,.06,.56),'#8a5a32',{p:[a+o,.34,b]});for(let k=-2;k<=2;k++)mk(G.sph(.045,6,4),['#7bd389','#5fae4c','#ff8a7a'][i],{p:[a+o,.39,b+k*.11],ol:false,cast:false})})};
 for(const [a,b] of CELLS){if(!isGreen(a,b)||!free(a,b))continue;use(a,b);const k=Math.floor(hs(a+.3,b-.7)*6);
  if(k===0){roundTree(a-.2,.3,b-.15,.7,'#6cc35a');roundTree(a+.22,.3,b+.2,.55,'#8bd05f');bench(a+.18,.3,b-.25,0)}
  else if(k===1){flowerBed(a,.3,b);[-.32,.32].forEach(o=>roundTree(a+o,.3,b+o,.5,'#6cc35a'))}
  else if(k===2){mk(G.box(.6,.04,.6),'#e9c79a',{p:[a,.32,b],ol:false});[[-.2,-.2],[.2,.2]].forEach(([x,z])=>mk(G.box(.1,.12,.1),'#ff8a7a',{p:[a+x,.4,b+z]}));roundTree(a+.25,.3,b-.25,.6)}
  else if(k===3){pine(a-.15,.3,b,.6);pine(a+.2,.3,b+.2,.5);flowers(a,.3,b,5,.6)}
  else if(k===4){slide(a-.08,b+.05,hs(a,b)*6);roundTree(a+.26,.3,b-.26,.5,'#8bd05f');flowers(a-.2,.3,b-.25,3,.3)}
  else{garden(a,b);roundTree(a+.32,.3,b+.32,.42,'#6cc35a')}}
 // 社区公园（2×2，中心 -2,-2）：一圈石子步道、中间大树、滑梯秋千、野餐垫、长椅、花丛
 {const cx=-2,cz=-2;BIG.forEach(c=>use(...c));
  for(let k=0;k<22;k++){const a=k/22*PI*2;bk(B,G.box(.14,.012,.14),'#efe3cc',cx+Math.cos(a)*.62,.306,cz+Math.sin(a)*.62)}
  roundTree(cx,.3,cz,1.05,'#6cc35a');flowers(cx,.3,cz,6,.5);
  [[-.72,-.72],[.74,-.7],[-.7,.72]].forEach(([x,z],i)=>roundTree(cx+x,.3,cz+z,.75-i*.08,i&1?'#8bd05f':'#6cc35a'));pine(cx+.78,.3,cz+.78,.7);
  slide(cx+.55,cz-.05,PI/2);swing(cx-.05,cz+.6,0);
  mk(G.box(.34,.012,.26),'#ff8a7a',{p:[cx-.55,.31,cz-.05],r:[0,.3,0],ol:false});mk(G.box(.1,.013,.26),'#fffaf0',{p:[cx-.55,.312,cz-.05],r:[0,.3,0],ol:false}); // 野餐垫
  bench(cx+.05,.3,cz-.85,0);bench(cx-.85,.3,cz+.2,-PI/2);flowerBed(cx+.3,.3,cz+.35)}
 // 生活配套 + 老城
 supermarket(-5,.3,2.5);use(-5.5,2.5);use(-4.5,2.5);
 cafe(-2.5,.3,1.5,PI,'#d9534f');use(-2.5,1.5);cafe(3.5,.3,1.5,PI,'#3aa59a');use(3.5,1.5);
 gym(-.5,.3,2.5,0);use(-.5,2.5); // 健身房：主路十字口西北角，正面朝 v=3.5 主路
 church(-2.5,.3,-3.5,-PI/2);use(-2.5,-3.5);oldHall(-4.5,.3,-.5,0);use(-4.5,-.5);
 // 地标：暖色调高层
 glassTower(B,1.5,.3,2.5,{fl:13,w:.74,d:.74,glass:'#8fd0c4',crown:'spire'});use(1.5,2.5); // 地标塔挪到喷泉广场边上
 terrace(B,-1.5,.3,2.5,{fl:6,wall:'#f2d3bd'});use(-1.5,2.5);
 stepped(B,2.5,.3,2.5,{fl:10,glass:'#a6d8c8'});use(2.5,2.5);
 terrace(B,2.5,.3,1.5,{fl:8,wall:'#f6e6cf',ry:PI});use(2.5,1.5);
 const CW=['#f6e6cf','#f2d3bd','#e9dcc6','#dfe8d6','#f7efe3','#f0c9a8'],OF=['#e7c7a5','#cfe0d2','#e9d6c3','#f3e3c3'],BR=['#c9775a','#d98b6a','#b8664c'],AC=['#ff8a7a','#ffd166','#3aa59a','#7bd389','#f28f5c'];
 let i=0;
 for(const [u,v] of CELLS){if(!free(u,v))continue;
  const d=dF(u,v),fl=Math.max(1,Math.min(9,Math.round(1.4+7.6*Math.exp(-d*d/7))+[0,1,-1,1,0,-1][i%6])); // 喷泉边最高，往外一圈圈矮下去
  const du=Math.min(...RU.map(r=>Math.abs(u-r))),dv=Math.min(...RV.map(r=>Math.abs(v-r)));
  const ry=du<dv?(u<RU.reduce((a,r)=>Math.abs(u-r)<Math.abs(u-a)?r:a)?PI/2:-PI/2):(v<RV.reduce((a,r)=>Math.abs(v-r)<Math.abs(v-a)?r:a)?0:PI);
  if(fl>=7)terrace(B,u,.3,v,{fl,wall:CW[i%CW.length],ry});
  else if(fl>=4)(i%3===1?office:i%3===2?brick:slab)(B,u,.3,v,ry,{fl,w:.78,d:.74,wall:i%3===1?OF[i%4]:i%3===2?BR[i%3]:CW[i%CW.length]});
  else lowrise(B,u,.3,v,ry,{fl,w:.8,d:.76,wall:CW[(i+2)%CW.length],acc:AC[i%AC.length],roof:2-(i%2)});
  i++}
 for(let k=-5.5;k<=5.5;k++){for(const ru of RU){if(cell(ru,k)&&!RV.includes(k)){if(ru===.5&&k===2.5)continue;if((k+.5)%2===0)lamp2(ru+.44,.25,k,PI);else roundTree(ru-.44,.25,k,.45,'#6cc35a')}}
  for(const rv of RV){if(cell(k,rv)&&!RU.includes(k)){if(rv===3.5&&k===-.5)continue;if((k+.5)%2===0)lamp2(k,.25,rv-.44,PI/2);else roundTree(k,.25,rv+.44,.45,'#6cc35a')}}}
 bake(B);
 cars(RU,RV);heli();balloon(6.6,6.6,.1,1,'#ff8a7a','#ffd166');
 cloud(7.5,6.8,.08,1,1);cloud(6.6,7.6,.06,3.4,.8);
};
