/* 海岛：外扩三圈远海（18×18），一座主岛 + 两座小岛，海水按深度分层 */
BUILD.island=function(){ 
 const IS=[{x:0,z:0,R:2.2,a:.35,p:1},{x:5,z:-4.6,R:1.25,a:.2,p:2},{x:-5.2,z:4.4,R:1.5,a:.25,p:3}];
 const BAND=[[-.3,'#f3dc9e','#86e6f2'],[-.5,'#6fd0bf','#43c4ea'],[-.72,'#2f9bb5','#2394dc'],[-.92,'#1f5f8a','#1a62b8']];
 terrain(18,(u,v)=>{
  let dm=1e9,id=0;IS.forEach((s,k)=>{const r=Math.hypot(u-s.x,v-s.z),d=r-(s.R+s.a*Math.sin(3*Math.atan2(v-s.z,u-s.x)+s.p));if(d<dm){dm=d;id=k}});
  const ch=(Math.floor(u)+Math.floor(v))&1;
  if(dm<0){if(dm>-1)return{h:.25,isl:id,top:ch?'#f8e0a2':'#f2d690',side:'#c9a46a'};
   return{h:dm<-1.8?1:dm<-1.35?.75:.5,isl:id,top:ch?'#7fd36a':'#73c75e',side:'#9a7a52'}}
  const b=dm<1.2?0:dm<2.8?1:dm<4.6?2:3;
  return{h:BAND[b][0],water:.1,wcol:BAND[b][2],top:BAND[b][1],side:'#5f6f80',band:b}
 },{water:'#2fa6e6',wop:.7,under:'#6b5a4a'});
 for(const [u,v] of CELLS){if(cell(u,v).water!=null)use(u,v)}
 const lh=beachAt(-2.4,0);lighthouse(lh[0],.25,lh[1],Math.atan2(-lh[0],-lh[1]));use(...lh); // 门朝岛中间
 const dk=beachAt(.35,0);dock(dk[0],dk[1]);use(...dk);
 {const d=Math.abs(dk[0])>Math.abs(dk[1])?[Math.sign(dk[0]),0]:[0,Math.sign(dk[1])];boatSign(dk[0]+d[0]*.15+d[1]*.42,.25,dk[1]+d[1]*.15+d[0]*.42,Math.atan2(d[0],d[1])-PI/4)} // 码头边的「叫船」牌
 chest(-.5,topH(-.5,.5),.6,.6);use(-.5,.5);
 tiki(5,topH(4.5,-4.5)||.25,-4.6,-PI/4); // 吧台朝主岛那边
use(4.5,-4.5);use(5.5,-4.5);
 const hb=house(-5.2,topH(-5.5,4.5)||.5,4.4,PI*.75,'#f6e3c4','#2f8f8a');smoke(hb.x,hb.y,hb.z,'#ffffff',4,.8);use(-5.5,4.5);use(-4.5,4.5);
 naohuaCrew(['wave','hop','idle'],dk[0]*.7,dk[1]*.7); // 脑花：码头边的沙滩
 for(const [u,v] of CELLS){if(!free(u,v))continue;const c=cell(u,v),r=R();
  if(c.h===.25){if(r<.38)palm(u+jit(),.25,v+jit(),.8+R()*.3);else if(r<.5)umbrella(u+jit()*.5,.25,v+jit()*.5,['#ff6b8b','#4cc9f0','#ffd166'][R()*3|0]);else if(r<.58)rock(u+jit(),.25,v+jit(),.8,'#b8b3a4')}
  else if(r<.5)roundTree(u+jit(),c.h,v+jit(),.85,'#5fbf5a');else if(r<.8)palm(u+jit(),c.h,v+jit(),.9)}
 for(const [u,v] of CELLS){const c=cell(u,v);if(c.band>=1&&R()<.04)mk(G.dod(.3+R()*.15),'#8f8a80',{p:[u+jit(),.04,v+jit()],s:[1,.8,1],r:[0,R()*3,0]})}
 sailboat(3.7,.1,.13,0);sailboat(0,.1,0,0,true);gulls();
 particles(70,'#ffffff',4,()=>({x:(R()-.5)*16,y:.13,z:(R()-.5)*16,ph:R()*6}),(d,t,dt)=>{d.x+=dt*.12;if(d.x>8)d.x=-8;d.y=.12+Math.max(0,Math.sin(t*2+d.ph))*.05},true);
 cloud(10,5,.07,0,1.3);cloud(9,6,.06,3,1.1);cloud(11,4.4,.05,1.6,1);
};
