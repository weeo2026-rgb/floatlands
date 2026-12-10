/* 面积 6 · 12×12 */
BUILD.forest=function(){ 
 const sv=u=>Math.round(Math.sin(u*.6)*1.6-.5)+.5;
 terrain(12,(u,v)=>{
  if(v===sv(u))return{h:0,water:.18,top:'#cdb67f',side:'#7a5236'};
  const n=(Math.sin(u*1.1)+Math.cos(v*.9+.5)+2)/4;
  return{h:.25+Math.round(n*3)*.25,top:(Math.floor(u)+Math.floor(v))&1?'#7bcb5b':'#70be50',side:'#7a5236'}
 },{water:'#56c9ec',under:'#6a4a36'});
 const ch=house(-3.5,topH(-3.5,-3.5),-3.5,Math.atan2(3.5+3.5,-2.5+3.5),'#b97a4b','#d6553f'); // 门朝东边的篝火（3.5, -2.5）smoke(ch.x,ch.y,ch.z,'#f4f1ff');
 [[-3.5,-3.5],[-2.5,-3.5],[-4.5,-3.5],[-3.5,-4.5],[-3.5,-2.5]].forEach(c=>use(...c));
 // 帐篷 + 篝火
 tent(2.5,topH(2.5,-3.5),-3.5,-.4);use(2.5,-3.5);campfire(3.5,topH(3.5,-2.5),-2.5);use(3.5,-2.5);use(3.5,-3.5);
 // 木桥：在 u=1.5 跨过溪流
 const bv=sv(1.5),by=Math.max(topH(1.5,bv-1),topH(1.5,bv+1))+.04;
 for(let k=0;k<6;k++)mk(G.box(.7,.06,.17),k%2?'#a8743f':'#b9844b',{p:[1.5,by,bv-.55+k*.22],r:[0,0,(k%2-.5)*.04]});
 [[-.38,-.6],[.38,-.6],[-.38,.6],[.38,.6]].forEach(([x,z])=>mk(G.cyl(.04,.04,.3,6),'#7a4a2a',{p:[1.5+x,by+.12,bv+z]}));
 [-.38,.38].forEach(x=>mk(G.box(.04,.04,1.25),'#7a4a2a',{p:[1.5+x,by+.24,bv],ol:false}));
 use(1.5,bv-1);use(1.5,bv+1);
 naohuaCrew(['wave','idle','hop'],3,-3); // 脑花：围着篝火
 for(const [u,v] of CELLS){if(!free(u,v))continue;const r=R(),y=topH(u,v),x=u+jit(),z=v+jit();
  if(r<.42)pine(x,y,z,.85+R()*.4);else if(r<.6)roundTree(x,y,z,.9+R()*.3,R()<.5?'#6cc35a':'#8fd35c');
  else if(r<.72){mushroom(x,y,z,1);mushroom(x+.22,y,z+.12,.7)}else if(r<.8)rock(x,y,z,.9);
  else if(r<.9)[0,1,2].forEach(k=>mk(G.sph(.05,6,4),['#e2476b','#ffd23f','#ffffff'][k],{p:[u+jit(),y+.05,v+jit()],ol:false,cast:false}))}
 const fl=[];for(let k=0;k<36;k++){const [u,v]=CELLS[R()*CELLS.length|0];fl.push({bx:u+jit(),by:topH(u,v)+.4+R()*.8,bz:v+jit(),ph:R()*6})}
 particles(36,'#fff27a',8,k=>({...fl[k],x:0,y:0,z:0}),(d,t)=>{d.x=d.bx+Math.sin(t*.7+d.ph)*.3;d.y=d.by+Math.sin(t*1.3+d.ph)*.18;d.z=d.bz+Math.cos(t*.6+d.ph)*.3},true);
 cloud(7.4,4.4,.12,0,1.1);cloud(6.8,5.2,.1,3,.9);
};
