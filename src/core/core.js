/* 核心：三渲二材质（色阶贴图 + 描边壳）、几何体工厂、场景构建状态、地块 terrain() */
const PI=Math.PI,Y=new THREE.Vector3(0,1,0);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- 三渲二材质 ---------- */
const GRAD=(()=>{const t=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const cache=new Map();
function tm(color,emi,ei){const k=color+'|'+(emi||'')+'|'+(ei||0);if(!cache.has(k)){const m=new THREE.MeshToonMaterial({color,gradientMap:GRAD});if(emi){m.emissive=new THREE.Color(emi);m.emissiveIntensity=ei||.5}m.flatShading=true;cache.set(k,m)}return cache.get(k)}
const OUT=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.042},c:{value:new THREE.Color('#2a1b33')}},
 vertexShader:`uniform float t;void main(){vec3 d=normalize(position+vec3(1e-4,2e-4,1e-4));vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*d)*t;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});
const GLOW=new THREE.MeshBasicMaterial({color:'#ffd76a'});
const DOT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();

const G={
 cyl:(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),
 cone:(r,h,n=7)=>new THREE.ConeGeometry(r,h,n),
 box:(x,y,z)=>new THREE.BoxGeometry(x,y,z),
 ico:(r,d=1)=>new THREE.IcosahedronGeometry(r,d),
 sph:(r,w=12,h=8)=>new THREE.SphereGeometry(r,w,h),
 dod:r=>new THREE.DodecahedronGeometry(r,0),
 oct:r=>new THREE.OctahedronGeometry(r,0),
 prism(r,len){const g=new THREE.CylinderGeometry(r,r,len,3);g.rotateZ(PI/2);g.rotateX(-PI/2);return g}
};

/* ---------- 每个场景构建时的共享状态 ---------- */
let CUR,A,R,CELLS=[],FITN=12;const H={};
const key=(u,v)=>Math.round(u*2)+','+Math.round(v*2);
const cell=(u,v)=>H[key(u,v)];
const topH=(u,v)=>{const c=cell(u,v);return c?c.h:0};
const used=new Set();const use=(u,v)=>used.add(key(u,v));
const free=(u,v)=>{const c=cell(u,v);return c&&!used.has(key(u,v))&&c.water==null&&!c.lava};
function mk(geo,color,o={}){
 const m=new THREE.Mesh(geo,o.mat||tm(color,o.emi,o.ei));
 if(o.p)m.position.set(...o.p);if(o.r)m.rotation.set(...o.r);
 if(o.s!=null)typeof o.s==='number'?m.scale.setScalar(o.s):m.scale.set(...o.s);
 m.castShadow=o.cast!==false;m.receiveShadow=true;
 if(o.ol!==false){const h=new THREE.Mesh(geo,OUT);m.add(h)}
 (o.to||CUR).add(m);return m}
function grp(x,y,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);CUR.add(g);return g}
const sway=(g,a=.035)=>{const ph=R()*6;A.push(t=>{g.rotation.z=Math.sin(t*1.3+ph)*a;g.rotation.x=Math.cos(t*1.1+ph)*a*.6})};
const jit=()=>(R()-.5)*.3;
function paint(g,col,dark,base){const c=new THREE.Color(col),d=c.clone().multiplyScalar(.55),p=g.attributes.position,a=new Float32Array(p.count*3);for(let k=0;k<p.count;k++){const cc=(dark&&p.getY(k)<base+.01)?d:c;a[k*3]=cc.r;a[k*3+1]=cc.g;a[k*3+2]=cc.b}g.setAttribute('color',new THREE.BufferAttribute(a,3))}

/* ---------- 地块：N×N 体素柱 + 草皮层 + 水体 + 浮岛底座 ----------
   面积比 6:5:4 → 边长 12:11:10，每角各切 3 格，格数 132:109:88 ≈ 6:5:4 */
function terrain(N,fn,o){
 FITN=N;const c=(N-1)/2,BASE=-1.2,CAP=.2,caps=[],lav=[],dirt=[],eds=[],wat=[];CELLS=[];
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  if(Math.min(i,N-1-i)+Math.min(j,N-1-j)<2)continue;
  const u=i-c,v=j-c,cc=fn(u,v);if(!cc)continue; // 返回空＝这格没有地（峡谷的外形不是方的）
  H[key(u,v)]=cc;CELLS.push([u,v]);
  const dh=cc.h-CAP-BASE;
  if(dh>.01){const g=G.box(1,dh,1);g.translate(u,BASE+dh/2,v);paint(g,cc.side,true,BASE);dirt.push(g);eds.push(new THREE.EdgesGeometry(g))}
  const g=G.box(1,CAP,1);g.translate(u,cc.h-CAP/2,v);paint(g,cc.top);(cc.lava?lav:caps).push(g);eds.push(new THREE.EdgesGeometry(g));
 }
 // 水面：每格顶面 + 朝外露出的侧面（做出微缩景观的水体截面）
 for(const [u,v] of CELLS){const cc=cell(u,v);if(cc.water==null)continue;
  const hh=cc.water-cc.h;
  const t=new THREE.PlaneGeometry(1,1);t.rotateX(-PI/2);t.translate(u,cc.water,v);paint(t,cc.wcol||o.water||'#4cc9f0');wat.push(t);
  [[1,0,PI/2],[-1,0,-PI/2],[0,1,0],[0,-1,PI]].forEach(([dx,dz,ry])=>{if(cell(u+dx,v+dz))return;
   const s=new THREE.PlaneGeometry(1,hh);s.rotateY(ry);s.translate(u+dx*.5,cc.h+hh/2,v+dz*.5);paint(s,cc.wcol||o.water||'#4cc9f0');wat.push(s)})}
 const vc=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});
 const add=(arr,mat,sh=true)=>{const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(arr),mat);m.castShadow=sh;m.receiveShadow=true;CUR.add(m);return m};
 add(dirt,vc);add(caps,vc);
 CUR.add(new THREE.LineSegments(THREE.BufferGeometryUtils.mergeBufferGeometries(eds),new THREE.LineBasicMaterial({color:'#22162e',transparent:true,opacity:.3})));
 if(wat.length){const wm=add(wat,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD,transparent:true,opacity:o.wop||.82,depthWrite:false}),false);A.push(t=>wm.position.y=Math.sin(t*1.6)*.025)}
 const u=o.under,k=N/9;
 mk(G.cone(4.1*k,3.3*k,8),u,{p:[0,BASE-1.65*k,0],r:[PI,PI/8,0]});
 mk(G.cone(2.1*k,2.4*k,7),u,{p:[1.6*k,BASE-2.6*k,-1.1*k],r:[PI,.3,0]});
 mk(G.cone(1.6*k,2*k,6),u,{p:[-1.5*k,BASE-2.3*k,1.3*k],r:[PI,.8,0]});
 [[5.4,-1.2,-2.2,.4],[-3.2,-2.4,5.4,.3],[2.6,-2.9,5,.22]].forEach(([x,y,z,s],q)=>{const r=mk(G.dod(s),u,{p:[x*k,y,z*k],r:[q,q*2,0]});A.push(t=>{r.position.y=y+Math.sin(t*.9+q*2)*.15;r.rotation.y+=.003})});
 return c}
