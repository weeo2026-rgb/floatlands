/* ---------- 道具 ---------- */
/* 树冠单独一组：风吹、摇树都只晃它，树干不动（walk.js 的 wiggle 会找 userData.crown） */
const crownOf=(g,y)=>{const c=new THREE.Group();c.position.y=y;g.add(c);g.userData.crown=c;return c};
function pine(x,y,z,s=1,snow=false){const g=grp(x,y,z,R()*6,s);mk(G.cyl(.07,.1,.32,6),'#7a4a2a',{p:[0,.16,0],to:g});
 const c=crownOf(g,.3),gr=snow?['#3c8a6c','#469878','#53a684']:['#3a944c','#47a752','#58ba5a'];
 for(let k=0;k<3;k++){const r=.42-k*.11,yy=.5+k*.27;mk(G.cone(r,.5,7),gr[k],{p:[0,yy-.3,0],to:c});if(snow)mk(G.cone(r*.6,.2,7),'#ffffff',{p:[0,yy-.13,0],to:c})}
 sway(c)}
function roundTree(x,y,z,s=1,col='#6cc35a'){const g=grp(x,y,z,R()*6,s);mk(G.cyl(.06,.09,.44,6),'#7a4a2a',{p:[0,.22,0],to:g});
 const c=crownOf(g,.42);mk(G.ico(.34,1),col,{p:[0,.28,0],to:c});mk(G.ico(.22,1),col,{p:[.2,.14,.1],to:c});sway(c,.025)}
function mushroom(x,y,z,s=1){const g=grp(x,y,z,R()*6,s);mk(G.cyl(.045,.055,.14,8),'#f5e9d3',{p:[0,.07,0],to:g});
 mk(new THREE.SphereGeometry(.13,10,6,0,2*PI,0,PI/2),'#e8473c',{p:[0,.12,0],to:g});
 [[.06,.2,.04],[-.05,.21,-.05],[0,.24,0],[-.07,.17,.07]].forEach(p=>mk(G.sph(.022,6,4),'#fff',{p,to:g,ol:false,cast:false}))}
function rock(x,y,z,s=1,col='#9a98ab'){mk(G.dod(.2),col,{p:[x,y+.07*s,z],s:[s,s*.7,s],r:[0,R()*3,0]})}
function smoke(x,y,z,col,n=5,sc=1,spd=.3){const P=CUR,ps=[];for(let k=0;k<n;k++){const m=new THREE.Mesh(G.ico(.5,1),new THREE.MeshToonMaterial({color:col,gradientMap:GRAD,transparent:true,depthWrite:false}));P.add(m);ps.push(m)}
 A.push(t=>ps.forEach((m,k)=>{const p=(t*spd+k/n)%1;m.position.set(x+(Math.sin(p*3+k)*.12+p*.35)*sc,y+p*1.7*sc,z+p*.12*sc);m.scale.setScalar((.1+p*.28)*sc);m.material.opacity=Math.min(1,(1-p)*1.8)}))}
function house(x,y,z,ry,wall,roof,chim=true){const g=grp(x,y,z,ry);
 mk(G.box(1,.6,.78),wall,{p:[0,.3,0],to:g});
 [.12,.3,.48].forEach(h=>mk(G.box(1.01,.035,.79),shade(wall,.82),{p:[0,h,0],to:g,ol:false,cast:false}));
 mk(G.prism(.56,1.16),roof,{p:[0,.88,0],to:g});
 if(chim)mk(G.box(.15,.45,.15),'#8d8a99',{p:[.28,1.15,-.12],to:g});
 mk(G.box(.2,.32,.03),'#5a3420',{p:[0,.16,.4],to:g,ol:false});
 [-.3,.3].forEach(xx=>mk(G.box(.16,.14,.03),'',{p:[xx,.36,.4],to:g,ol:false,mat:GLOW}));
 return new THREE.Vector3(.28,1.4,-.12).applyAxisAngle(Y,ry).add(new THREE.Vector3(x,y,z))}
function shade(c,f){return '#'+new THREE.Color(c).multiplyScalar(f).getHexString()}
function cloud(r,y,spd,ph,s=1,col='#ffffff'){const g=new THREE.Group();CUR.add(g);
 [[0,0,0,.45],[.46,-.06,.1,.33],[-.44,-.08,-.05,.3],[.14,.2,-.08,.3]].forEach(([a,b,c,rr])=>mk(G.ico(rr,1),col,{p:[a,b,c],to:g}));
 g.scale.setScalar(s);A.push(t=>{const a=ph+t*spd;g.position.set(Math.cos(a)*r,y+Math.sin(t*.8+ph)*.15,Math.sin(a)*r);g.rotation.y=-a})}
function particles(n,col,size,init,upd,add){const pos=new Float32Array(n*3),D=[];for(let k=0;k<n;k++)D.push(init(k));
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:col,size,map:DOT,transparent:true,depthWrite:false,sizeAttenuation:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
 pts.frustumCulled=false;CUR.add(pts);
 A.push((t,dt)=>{for(let k=0;k<n;k++){const d=D[k];upd(d,t,dt);pos[k*3]=d.x;pos[k*3+1]=d.y;pos[k*3+2]=d.z}geo.attributes.position.needsUpdate=true})}
function fence(x1,z1,x2,z2,y,col='#f3e6cf'){const L=Math.hypot(x2-x1,z2-z1),a=-Math.atan2(z2-z1,x2-x1),n=Math.max(1,Math.round(L/.45));
 for(let k=0;k<=n;k++){const f=k/n;mk(G.box(.07,.32,.07),col,{p:[x1+(x2-x1)*f,y+.16,z1+(z2-z1)*f],to:CUR})}
 [.12,.24].forEach(h=>mk(G.box(L,.045,.03),col,{p:[(x1+x2)/2,y+h,(z1+z2)/2],r:[0,a,0],ol:false}))}
function flowers(x,y,z,n=4,sp=.7){for(let k=0;k<n;k++)mk(G.sph(.05,6,4),['#ff6b8b','#ffd23f','#ffffff','#b28dff'][R()*4|0],{p:[x+(R()-.5)*sp,y+.05,z+(R()-.5)*sp],ol:false,cast:false})}
function beam(a,b,r,col){const dir=b.clone().sub(a),L=dir.length(),m=mk(G.cyl(r,r,L,6),col,{p:[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2]});m.quaternion.setFromUnitVectors(Y,dir.normalize());return m}
