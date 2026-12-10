/* ---------- 悬崖铁路：沿 3D 曲线铺轨，隧道段藏在地块内部 ---------- */
function track3(pts){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),true,'centripetal'),L=cv.getLength();
 const at=d=>{const u=(((d%L)+L)%L)/L,p=cv.getPointAt(u),t=cv.getTangentAt(u);return{x:p.x,y:p.y,z:p.z,tx:t.x,ty:t.y,tz:t.z}};
 const S=[];for(let d=0;d<L;d+=.1)S.push(at(d));
 for(const sd of [-.11,.11]){const ps=S.filter((_,k)=>k%2===0).map(p=>{const l=Math.hypot(p.tx,p.tz)||1;return new THREE.Vector3(p.x+p.tz/l*sd,p.y+.07,p.z-p.tx/l*sd)});
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps,true),ps.length*2,.022,5,true),tm('#9a9cab'));m.castShadow=true;CUR.add(m)}
 const B=[];for(let d=0;d<L;d+=.22){const p=at(d),ry=Math.atan2(p.tx,p.tz);bk(B,G.box(.36,.045,.09),'#6b4024',p.x,p.y+.03,p.z,ry);if(p.y>.2)bk(B,G.box(.5,.03,.26),'#c2b9aa',p.x,p.y+.012,p.z,ry)}bake(B);
 return{L,at,near:(u,v,th)=>S.some(p=>p.y>.2&&Math.hypot(p.x-u,p.z-v)<th),closest:(x,z)=>{let bd=1e9,bi=0;S.forEach((p,k)=>{const q=Math.hypot(p.x-x,p.z-z);if(q<bd){bd=q;bi=k}});return bi*.1}}}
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
function trackPlatform(T,sd,B){const d0=sd-3.25,d1=sd-.4,red='#d62828',side=-1;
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
 {const {p,nx,nz,ry}=N(d0-.35),g=grp(p.x+nx*.62,p.y,p.z+nz*.62,ry);mk(G.box(.3,.4,.62),'#f6e3c4',{p:[0,.2,0],to:g});mk(G.prism(.2,.68),red,{p:[0,.5,0],r:[0,PI/2,0],to:g});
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
