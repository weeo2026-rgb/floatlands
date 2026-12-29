/* 正念海岛 18×18：月牙形主岛 + 两座小岛 + 藏在雾里的沙洲，海水按深度分层。
   位置全在 island-plan.js（和平面草图同一份数据，改布局先改 tools/make_tile_plans.py）。
   灯塔＝经典正念 Live，整块地的主角：登塔远望；光会停下来指着雾里的沙洲；船在雾里时光一直等着；伞下呼吸时光跟着明暗（后三样由 walk.js 接上）。
   右边小岛（正念专项·下）的海面先空着 */
BUILD.island=function(){const P=window.ISLAND_PLAN,zone=(u,v)=>(P.map[v+8.5]||'')[u+8.5]||'d',fogs=new Set(P.fog.map(c=>c+''));
 const SEA={a:[-.3,'#f3dc9e','#86e6f2',0],b:[-.5,'#6fd0bf','#43c4ea',1],c:[-.72,'#2f9bb5','#2394dc',2],d:[-.92,'#1f5f8a','#1a62b8',3]};
 terrain(18,(u,v)=>{const k=zone(u,v),ch=(Math.floor(u)+Math.floor(v))&1,s=SEA[k];
  if(s)return{h:s[0],water:.1,wcol:s[2],top:s[1],side:'#5f6f80',band:s[3],...(fogs.has(u+','+v)?{hid:'#43c4ea'}:{})};
  if(k==='g')return{h:.25,isl:0,top:ch?'#a9dc7c':'#9dd370',side:'#c9a46a'};
  return{h:.25,isl:'S12B'.indexOf(k),top:ch?'#f8e0a2':'#f2d690',side:'#c9a46a',...(k==='B'?{hid:'#43c4ea'}:{})} // hid：小地图上当成海，不提前露馅
 },{water:'#2fa6e6',wop:.7,under:'#6b5a4a'});
 const to=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),Y0=.25;
 lighthouse(P.lh[0],Y0,P.lh[1],.35,1.4,P.bar); // 门朝出生点那边
 umbrella(P.umb[0],Y0,P.umb[1],'#ff6b8b',to(P.umb,P.lh)); // 坐下正对灯塔
 dock(P.dock[0],P.dock[1],{d:[0,1],n:P.dock[2],boat:P.boat});boatSign(P.sign[0],Y0,P.sign[1],PI/4);
 P.palm.forEach(([x,z,s])=>palm(x,Y0,z,s));
 tiki(P.tiki[0],Y0,P.tiki[1],-PI/4);
 const hb=house(P.house[0],Y0,P.house[1],PI*.75,'#f6e3c4','#2f8f8a');smoke(hb.x,hb.y,hb.z,'#ffffff',4,.8);
 P.nh.forEach(([act,x,z,ry])=>naohua(x,Y0,z,ry,{act}));
 // 雾海和沙洲：宝箱在雾里
 chest(P.chest[0],Y0,P.chest[1],.5);mistCover(P.fog,.1,{cols:['#7f9fb2','#7092a6','#8fadbd'],k:1.3,y:.12});
 window.SURF=surfWaves(P.surf);
 sailboat(P.sail[2],.1,.35,0,false,P.sail[0],P.sail[1]);gulls();
 // 沙滩上的小东西：踩出来的脚印、贝壳、海星、矮草，合成一个网格，不挡路
 {const B=[],oval=new THREE.CircleGeometry(1,10).rotateX(-PI/2);
  for(const l of P.trail){let acc=0,k=0;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],q=Math.hypot(c-a,d-b);acc+=q;if(acc<.17)continue;acc=0;k++;const w=(k%2?1:-1)*.07,an=Math.atan2(c-a,d-b);bk(B,oval,zone(Math.floor(c)+.5,Math.floor(d)+.5)==='g'?'#86bd5c':'#dfbd74',c+Math.cos(an)*w,Y0+.006,d-Math.sin(an)*w,an,[.045,1,.075])}}
  const clear=(x,z)=>Math.hypot(x-P.lh[0],z-P.lh[1])>.8&&Math.hypot(x-P.umb[0],z-P.umb[1])>.5&&!P.trail.some(l=>l.some(([a,b])=>Math.hypot(a-x,b-z)<.22));
  for(const [u,v] of CELLS){const k=zone(u,v);if(!'Sg12'.includes(k))continue;for(let i=0;i<(k==='g'?4:2);i++){const x=u+(R()-.5)*.8,z=v+(R()-.5)*.8,r=R(),a=R()*6;if(!clear(x,z))continue;
   if(k==='g'){for(let j=0;j<4;j++)bk(B,G.sph(.05,6,4),j%2?'#8fcf66':'#7cc25a',x+Math.cos(a+j*1.6)*.05,Y0+.012,z+Math.sin(a+j*1.6)*.05,0,[1,.45,1])}
   else if(r<.22)bk(B,G.sph(.045,8,5),['#ffffff','#ffc9d6','#ffe2b8'][R()*3|0],x,Y0+.012,z,a,[1.2,.5,.9]);
   else if(r<.32)for(let j=0;j<5;j++)bk(B,G.box(.075,.016,.03),'#ff8f6b',x+Math.cos(a+j*1.257)*.035,Y0+.01,z-Math.sin(a+j*1.257)*.035,a+j*1.257)}}
  const m=bake(B);if(m)m.userData.noBlock=true}
 particles(70,'#ffffff',4,()=>({x:(R()-.5)*16,y:.13,z:(R()-.5)*16,ph:R()*6}),(d,t,dt)=>{d.x+=dt*.12;if(d.x>8)d.x=-8;d.y=.12+Math.max(0,Math.sin(t*2+d.ph))*.05},true);
 cloud(10,5,.07,0,1.3);cloud(9,6,.06,3,1.1);cloud(11,4.4,.05,1.6,1);
};
