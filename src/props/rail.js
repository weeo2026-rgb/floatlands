/* ---------- 悬崖铁路：沿 3D 曲线铺轨，隧道段藏在地块内部 ---------- */
// o.open：不闭合的线（番茄平原：从地下坡道开出来、过桥开进云里）。两头之间留一段 gap，车开到那里就藏起来（at().hid），再从起点出来；埋在地里的那段不铺轨
function track3(pts,o={}){const open=!!o.open,gap=open?1.4:0,cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),!open,'centripetal'),L1=cv.getLength(),L=L1+gap;
 const at=d=>{let q=((d%L)+L)%L;const hid=q>L1;if(hid)q=q<L1+gap/2?L1:0;const u=q/L1,p=cv.getPointAt(u),t=cv.getTangentAt(u);return{x:p.x,y:p.y,z:p.z,tx:t.x,ty:t.y,tz:t.z,hid}};
 const S=[];for(let d=0;d<L1;d+=.1)S.push(at(d));const buried=p=>open&&solidAt(p.x,p.y,p.z);
 for(const sd of [-.11,.11]){const ps=S.filter((p,k)=>k%2===0&&!buried(p)).map(p=>{const l=Math.hypot(p.tx,p.tz)||1;return new THREE.Vector3(p.x+p.tz/l*sd,p.y+.07,p.z-p.tx/l*sd)});
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps,!open),ps.length*2,.022,5,!open),tm('#9a9cab'));m.castShadow=true;CUR.add(m)}
 const B=[];for(let d=0;d<L1;d+=.22){const p=at(d);if(buried(p))continue;const ry=Math.atan2(p.tx,p.tz);bk(B,G.box(.36,.045,.09),'#6b4024',p.x,p.y+.03,p.z,ry);if(p.y>.2)bk(B,G.box(.5,.03,.26),'#c2b9aa',p.x,p.y+.012,p.z,ry)}bake(B);
 return{L,L1,at,near:(u,v,th)=>S.some(p=>p.y>.2&&Math.hypot(p.x-u,p.z-v)<th),closest:(x,z)=>{let bd=1e9,bi=0;S.forEach((p,k)=>{const q=Math.hypot(p.x-x,p.z-z);if(q<bd){bd=q;bi=k}});return bi*.1}}}
function solidAt(x,y,z){const c=cell(Math.floor(x)+.5,Math.floor(z)+.5);return !!c&&c.h>y+.2}
function portal(x,y,z,ry){const g=grp(x,y,z,ry),st='#bdb6a8';
 mk(G.box(.44,.46,.03),'#1c1820',{p:[0,.23,.005],to:g,ol:false,cast:false});
 [-.27,.27].forEach(a=>mk(G.box(.11,.5,.14),st,{p:[a,.25,.03],to:g}));
 mk(G.box(.68,.13,.16),st,{p:[0,.55,.03],to:g});mk(G.box(.12,.15,.17),'#ddd6c8',{p:[0,.56,.04],to:g});
 mk(G.box(.5,.04,.1),'#6cc35a',{p:[.05,.635,.0],to:g,ol:false})}
function crossing(x,y,z,ry=0){const g=grp(x,y,z,ry);mk(G.cyl(.015,.018,.52,5),'#f4f4f0',{p:[0,.26,0],to:g});
 [.6,-.6].forEach((r,k)=>mk(G.box(.28,.045,.015),k?'#d62828':'#ffffff',{p:[0,.44,.01*k],r:[0,0,r],to:g,ol:false}));
 mk(G.box(.16,.06,.04),'#2a2230',{p:[0,.3,0],to:g,ol:false});[-.05,.05].forEach((a,k)=>mk(G.sph(.022,6,4),'',{p:[a,.3,.025],to:g,ol:false,mat:k?BLINK:GLOW}))}
function trackStation(x,y,z,B){const g=grp(x,y,z);
 mk(G.box(1.4,.14,.42),'#d8d2c8',{p:[0,.07,0],to:g});mk(G.box(1.4,.02,.05),'#ffd166',{p:[0,.15,.19],to:g,ol:false});
 [-.55,0,.55].forEach(xx=>mk(G.cyl(.022,.022,.48,6),'#3b3a4a',{p:[xx,.38,-.08],to:g}));mk(G.box(1.5,.04,.46),'#d62828',{p:[0,.63,0],r:[-.12,0,0],to:g});
 mk(G.box(.46,.12,.03),'#ffffff',{p:[.35,.5,-.07],to:g});mk(G.box(.36,.06,.035),'#d62828',{p:[.35,.5,-.068],to:g,ol:false});
 mk(G.box(.62,.38,.3),'#f6e3c4',{p:[-.2,.19,-.45],to:g});mk(G.prism(.2,.68),'#d62828',{p:[-.2,.48,-.45],to:g});
 mk(G.box(.14,.13,.02),'',{p:[-.05,.2,-.295],to:g,ol:false,mat:GLOW});
 crate(B,x+.5,y+.14,z-.06);crate(B,x+.5,y+.26,z-.06);bench(x-.4,y+.14,z-.08,0)}
// 沿轨道的长站台：正对停车时 4 节客车，站台边离轨道中心 0.3（车身半宽 0.17，留 0.13 空隙），矮台阶一迈就上；
// 前半是候车区（黄线 + 空地），后半才是雨棚柱子、长椅；站房放在站台西头外面，不占候车区
// o.side 站台在轨道哪一侧（-1 行车方向右手边 / 1 左手边）· o.house:false 不要自带的小站房
function trackPlatform(T,sd,B,o={}){const d0=sd-3.25,d1=sd-.4,red='#d62828',side=o.side||-1;
 const N=d=>{const p=T.at(d),l=Math.hypot(p.tx,p.tz)||1;return{p,nx:p.tz/l*side*-1,nz:-p.tx/l*side*-1,ry:Math.atan2(p.tx,p.tz)}};
 for(let d=d0;d<=d1;d+=.1){const {p,nx,nz,ry}=N(d),o=(r)=>[p.x+nx*r,p.z+nz*r];
  let [x,z]=o(.6);bk(B,G.box(.6,.1,.12),'#d8d2c8',x,p.y+.05,z,ry); // 台面
  [x,z]=o(.37);bk(B,G.box(.05,.012,.12),'#ffd166',x,p.y+.106,z,ry); // 黄线
  [x,z]=o(.31);bk(B,G.box(.025,.02,.12),'#f4f4f0',x,p.y+.1,z,ry)} // 白边
 // 雨棚：柱子在站台最后面，棚顶只盖后半
 for(let d=d0+.25;d<=d1;d+=.7){const {p,nx,nz,ry}=N(d);bk(B,G.cyl(.022,.022,.6,6),'#3b3a4a',p.x+nx*.84,p.y+.4,p.z+nz*.84,ry)}
 for(let d=d0+.1;d<=d1-.05;d+=.1){const {p,nx,nz,ry}=N(d);const g=grp(p.x+nx*.72,p.y+.72,p.z+nz*.72,ry);mk(G.box(.36,.035,.11),red,{p:[0,0,0],r:[0,0,0],to:g,ol:false})}
 // 长椅（面朝轨道）、站牌、行李箱
 [.95,2.3].forEach(k=>{const {p,nx,nz}=N(sd-k);bench(p.x+nx*.74,p.y+.1,p.z+nz*.74,Math.atan2(-nx,-nz))});
 {const {p,nx,nz,ry}=N(sd-1.62),g=grp(p.x+nx*.8,p.y+.1,p.z+nz*.8,ry);mk(G.cyl(.02,.02,.45,6),'#3b3a4a',{p:[0,.22,0],to:g});mk(G.box(.03,.13,.46),'#ffffff',{p:[0,.5,0],to:g});mk(G.box(.035,.065,.36),red,{p:[0,.5,0],to:g,ol:false})}
 {const {p,nx,nz}=N(sd-3.05);crate(B,p.x+nx*.78,p.y+.1,p.z+nz*.78)}
 // 站房：站台西头外面
 if(o.house!==false){const {p,nx,nz,ry}=N(d0-.35),g=grp(p.x+nx*.62,p.y,p.z+nz*.62,ry);mk(G.box(.3,.4,.62),'#f6e3c4',{p:[0,.2,0],to:g});mk(G.prism(.2,.68),red,{p:[0,.5,0],r:[0,PI/2,0],to:g});
  mk(G.box(.02,.14,.14),'',{p:[.16,.2,.14],to:g,ol:false,mat:GLOW});mk(G.box(.02,.24,.12),'#8a4a2a',{p:[.16,.12,-.12],to:g,ol:false})}} // 窗 + 门：朝站台外侧的空地
function cliffGallery(T){const B=[];let k=0;
 for(let d=0;d<T.L;d+=.2){const p=T.at(d);if(p.z<4.99||p.y>0)continue;const ry=Math.atan2(p.tx,p.tz);
  bk(B,G.box(.64,.05,.21),(k&1)?'#a8743f':'#b9844b',p.x,p.y-.012,p.z,ry);
  if(k%3===0){const ox=p.tz*.3,oz=-p.tx*.3,sg=(p.z+oz>p.z-oz)?1:-1;const ex=p.x+ox*sg,ez=p.z+oz*sg;
   bk(B,G.box(.035,.26,.035),'#7a4a2a',ex,p.y+.11,ez);
   if(k%6===0)beam(new THREE.Vector3(ex,p.y-.04,ez),new THREE.Vector3(p.x,p.y-.55,5),.03,'#7a4a2a');
   if(k%9===0)mk(G.sph(.04,6,4),'',{p:[ex,p.y+.27,ez],ol:false,cast:false,mat:GLOW})}
  k++}
 bake(B)}
/* 下沉坡道：地面上挖开的一条槽（槽是地块里挖低的格子），底下一整块斜坡，边上压一圈薄石条，和草地齐平，不起土堆。
   x0 浅的那头 → x1 深的那头（钻进地里），prof 坡面 [[x,y]…] */
function sunkRamp(x0,x1,z,w,y,prof){const s=new THREE.Shape();prof.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.lineTo(x1,-.75);s.lineTo(x0,-.75);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:1});g.translate(0,0,z-w/2);mk(g,'#a98463',{ol:false,cast:false});
 const B=[],st='#d9d0c0',yb=prof[prof.length-1][1];
 bk(B,G.box(.02,.72,.6),'#2b2230',x1-.012,yb+.36,z);                                    // 尽头黑洞洞的口子
 for(const k of [-1,1])bk(B,G.box(x1-x0+.12,.05,.12),st,(x0+x1)/2+.06,y+.025,z+k*(w/2+.06));
 bk(B,G.box(.12,.05,w+.24),st,x1+.06,y+.025,z);return bake(B)}
/* 红拱桥：架在地块外面的半空，两边各一道红拱 + 吊杆；z0 靠地块那头 → z1 远的那头 */
function archBridge(x,y,z0,z1){const B=[],red='#d8402f',L=Math.abs(z1-z0),c=(z0+z1)/2,R1=L/2,H1=.95;
 bk(B,G.box(.78,.1,L),'#b9b2a6',x,y-.06,c);
 for(const k of [-1,1]){const X=x+k*.37;bk(B,G.box(.07,.14,L),red,X,y-.01,c);
  const a=new THREE.TorusGeometry(1,.034,6,22,PI);a.scale(R1,H1,1.1);bk(B,a,red,X,y,c,PI/2);
  for(let i=1;i<7;i++){const q=(i/7-.5)*2,h=H1*Math.sqrt(1-q*q);bk(B,G.box(.03,h,.03),'#f3e3d2',X,y+h/2,c+q*R1)}}
 for(const q of [-.3,.3])bk(B,G.box(.74,.05,.05),red,x,y+H1*Math.sqrt(1-q*q*.4),c+q*R1*.62);
 return bake(B)}
/* 停着不动的一团云：桥伸进去，列车开进去就看不见了 */
function cloudBank(x,y,z){const B=[];[[0,.3,0,.72],[.42,.2,.35,.5],[-.45,.18,.3,.52],[.5,.22,-.4,.55],[-.5,.25,-.35,.56],[0,.1,-.8,.6],[.05,.62,-.2,.5],[0,-.15,.2,.62],[0,.28,.55,.5]].forEach(([a,b,c,r],i)=>bk(B,G.ico(r,1),'#ffffff',x+a,y+b,z+c,i));
 const m=bake(B);m.castShadow=m.receiveShadow=false;m.userData.noBlock=true;m.raycast=()=>{};return m}
/* 车站：奶油色小房子、红屋顶，屋檐上一只走着的圆钟。正面朝本地 +z */
function railHouse(x,y,z,ry=0){const g=grp(x,y,z,ry),P=CUR,B=[],red='#d62828',W=.95,D=.62,Hh=.56;CUR=g;
 bk(B,G.box(W+.12,.06,D+.14),'#d8d2c8',0,.03,0);
 bk(B,G.box(W,Hh,D),'#f6e3c4',0,.06+Hh/2,0);bk(B,G.box(W+.02,.09,D+.02),'#c9775a',0,.105,0);
 bk(B,G.prism(.47,W+.16),red,0,.06+Hh+.235,0);
 bk(B,G.box(.2,.34,.03),'#8a4a2a',.27,.23,D/2+.005);bk(B,G.sph(.018,6,4),'#ffd166',.33,.23,D/2+.03);
 bk(B,G.box(.4,.03,.12),'#8a4a2a',-.18,.24,D/2+.05);                                    // 售票窗的窗台
 bk(B,G.box(.46,.04,.2),'#ffffff',-.18,.5,D/2+.09,0,[1,1,1],.35);bk(B,G.box(.15,.042,.202),red,-.18,.5,D/2+.09,0,[1,1,1],.35);
 bk(B,G.box(.34,.38,.2),'#f6e3c4',0,.82,D/2-.12);bk(B,G.prism(.21,.26),red,0,1.1,D/2-.12,PI/2); // 屋檐上的钟楼
 bk(B,G.cyl(.13,.13,.03,18),'#3b3a4a',0,.86,D/2-.01,0,[1,1,1],PI/2);bk(B,G.cyl(.105,.105,.034,18),'#ffffff',0,.86,D/2-.008,0,[1,1,1],PI/2);
 bake(B);CUR=P;
 mk(G.box(.3,.17,.02),'',{p:[-.18,.36,D/2+.005],to:g,ol:false,cast:false,mat:GLOW});
 const hands=[[.075,.014],[.05,.02]].map(([l,w])=>{const h=new THREE.Group();h.position.set(0,.86,D/2+.012);g.add(h);mk(G.box(w,l,.008),'#2b2140',{p:[0,l/2,0],to:h,ol:false,cast:false});return h});
 A.push(t=>{hands[0].rotation.z=-t*.5;hands[1].rotation.z=-t*.5/12});
 return g}
