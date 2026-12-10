/* 面积 4 · 10×10 · 番茄种植基地 + 悬崖铁路：地面穿行 → 钻进山洞 → 崖壁栈道 → 从另一座山钻出 */
BUILD.plains=function(){ 
 const pond=[[1.5,2.5],[2.5,2.5],[1.5,3.5],[2.5,3.5]],fu=[-3.5,-2.5,-1.5,-.5];
 const ridge=(u,v)=>v===-1.5&&fu.includes(u); // 田埂：横穿番茄田，连通西边那条草地和中间的土路
 const isFarm=(u,v)=>fu.includes(u)&&fu.includes(v)&&!(u===-3.5&&v===-3.5)&&!ridge(u,v);
 const hillA=(u,v)=>u>=3.5&&v>=.5&&v<=2.5,hillB=(u,v)=>u<=-3.5&&v>=1.5&&v<=2.5;
 terrain(10,(u,v)=>{
  const ch=(Math.floor(u)+Math.floor(v))&1;
  if(hillA(u,v)||hillB(u,v))return{h:Math.abs(u)===4.5?1.5:1,top:ch?'#8fd062':'#84c558',side:'#8a6040'};
  if(pond.some(([a,b])=>a===u&&b===v))return{h:0,water:.18,top:'#d8c48a',side:'#8a6040'};
  if(u===.5||ridge(u,v))return{h:.25,top:'#ecd6a0',side:'#8a6040'};
  if(isFarm(u,v))return{h:.25,top:(Math.floor(v)&1)?'#8e5f37':'#9c6a3f',side:'#8a6040'};
  return{h:.25,top:ch?'#a9dc6c':'#9dd161',side:'#8a6040'}
 },{water:'#5ccff0',under:'#7a5a3f'});
 const T=track3([[-3,.25,1.6],[-2,.25,1.5],[-1,.25,1.15],[0,.25,1.1],[1,.25,1.25],[2,.25,1.6],[3,.25,1.6],
  [3.7,.25,1.7],[3.92,-.14,2.3],[3.6,-.5,2.95],[3.05,-.76,3.6],[2.55,-.72,4.25],[2.2,-.55,5],[1.5,-.55,5.32],[0,-.55,5.36],[-1.5,-.55,5.32],[-2.2,-.55,5],[-2.55,-.72,4.25],[-3.05,-.76,3.6],[-3.6,-.5,2.95],[-3.92,-.14,2.3],[-3.7,.25,1.7]]);
 // ↑ 山洞到崖壁这段：出山之前先降到车顶低于草地，再从池塘底下、地块切角内侧绕过去（以前车顶冒出草地、擦到切角）
 for(const [u,v] of CELLS){if(u===.5||ridge(u,v)||hillA(u,v)||hillB(u,v)||T.near(u,v,.62))use(u,v)}
 // 隧道口：两座山的侧面 + 崖壁上两个
 portal(3,.25,1.6,-PI/2);portal(-3,.25,1.6,PI/2);portal(2.2,-.55,5,0);portal(-2.2,-.55,5,0);
 crossing(.05,.25,1.75,PI); // 北边那个道口牌被站台占了，只留南边
 const B=[];
 for(const u of fu)for(const v of fu){if(!isFarm(u,v))continue;use(u,v);for(const dz of [-.22,.22])for(const dx of [-.3,0,.3])tomatoPlant(B,u+dx,.25,v+dz)}
 greenhouse(-3,.25,.5,B);use(-3.5,.5);use(-2.5,.5);
 barn(2.5,.25,-2.7,-PI/2); // 门朝西边的土路
[[2.5,-2.5],[1.5,-2.5],[3.5,-2.5],[2.5,-3.5]].forEach(c=>use(...c));
 [[1.4,-3.45],[1.66,-3.45],[1.53,-3.62],[1.53,-3.28]].forEach(([x,z])=>crate(B,x,.25,z));crate(B,1.53,.39,-3.45);
 const fy=.25;fence(1.05,-1.95,3.95,-1.95,fy);fence(3.95,-1.95,3.95,-.1,fy);fence(3.95,-.1,1.05,-.1,fy);fence(1.05,-.1,1.05,-1.2,fy);
 for(const u of [1.5,2.5,3.5])for(const v of [-1.5,-.5])use(u,v);
 sheep(2,fy,-1.2);sheep(3.1,fy,-.7);
 // 车站：火车头停在东边，4 节客车正好排在北侧长站台前
 const STOP=[1.8,1.5],sd=T.closest(...STOP);trackPlatform(T,sd,B);[-1.5,-.5,.5,1.5].forEach(u=>use(u,.5));
 {const p=T.at(sd-1.3),l=Math.hypot(p.tx,p.tz)||1;magazine(p.x+p.tz/l*.56,p.y+.1,p.z-p.tx/l*.56,Math.atan2(p.tx,p.tz)+.5)} // 站台上丢着一本《番茄列车手册》
 noticeBoard(-2.55,.25,2.2,PI*.35); // 西边隧道口旁的告示牌
 fishingSpot(.82,.25,3,PI/2);use(.5,3.5); // 池塘西岸（土路边）的钓鱼点，鱼竿伸向池塘
 mascot(-1.6,.25,3);use(-1.5,2.5);use(-1.5,3.5);
 naohuaCrew(['hop','wave'],-1.6,3); // 脑花：陪番茄吉祥物
 // 山顶：东山一片松林，西山上是风车
 windmill(-4.25,1.5,2,.6);pine(-3.5,1,1.4,.7);pine(-3.6,1,2.6,.6);
 [[3.4,1,.5],[3.5,1,2.6],[4.4,1.5,.4],[4.5,1.5,1.4],[4.3,1.5,2.5]].forEach(([x,y,z],k)=>pine(x+jit()*.5,y,z+jit()*.5,.65+k*.05));
 cliffGallery(T);
 bake(B);
 for(const [u,v] of CELLS){if(!free(u,v))continue;if(R()<.6)[0,1,2].forEach(()=>mk(G.sph(.05,6,4),['#ff6b8b','#ffd23f','#ffffff','#e8392c'][R()*4|0],{p:[u+jit()*1.6,topH(u,v)+.05,v+jit()*1.6],ol:false,cast:false}));
  else if(R()<.35)roundTree(u+jit(),topH(u,v),v+jit(),.8,R()<.5?'#6cc35a':'#8bd05f')}
 train(T,0,STOP);
 cloud(6.4,4.6,.1,0,1);cloud(5.8,5.4,.13,2.1,.75);
};
