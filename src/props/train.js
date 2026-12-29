/* ---------- 红色铁皮列车：车头 + 4 节客车 + 3 节番茄货车，沿任意轨道对象 T 行驶，到站停靠 ---------- */
function train(T,y,stop){const red='#d62828',dk='#3b2f3a',cars=[];
 const wheels=(g,zs)=>zs.forEach(z=>[-.17,.17].forEach(x=>mk(G.cyl(.07,.07,.04,10),'#2a2230',{p:[x,.07,z],r:[0,0,PI/2],to:g,ol:false})));
 const L0=new THREE.Group();CUR.add(L0);cars.push(L0);
 mk(G.box(.32,.08,.72),dk,{p:[0,.12,0],to:L0});mk(G.cyl(.13,.13,.44,12),red,{p:[0,.29,.12],r:[PI/2,0,0],to:L0});
 mk(G.cyl(.135,.135,.03,12),dk,{p:[0,.29,.35],r:[PI/2,0,0],to:L0,ol:false});mk(G.sph(.035,6,4),'',{p:[0,.29,.37],to:L0,ol:false,mat:GLOW});
 mk(G.cyl(.045,.06,.16,8),dk,{p:[0,.48,.24],to:L0});mk(G.cyl(.08,.05,.05,8),dk,{p:[0,.58,.24],to:L0});mk(G.sph(.06,8,6),'#ffd166',{p:[0,.43,.04],to:L0});
 mk(G.box(.34,.32,.26),red,{p:[0,.34,-.2],to:L0});mk(G.box(.35,.1,.14),'',{p:[0,.42,-.2],to:L0,ol:false,mat:WIN});mk(G.box(.4,.04,.32),dk,{p:[0,.52,-.2],to:L0});
 mk(G.box(.3,.06,.08),'#ffd166',{p:[0,.08,.4],to:L0,ol:false});wheels(L0,[.22,.02,-.2]);
 const coach=()=>{const c=new THREE.Group();CUR.add(c);cars.push(c);
  mk(G.box(.32,.06,.6),dk,{p:[0,.1,0],to:c});mk(G.box(.34,.28,.56),red,{p:[0,.27,0],to:c});
  mk(G.box(.35,.09,.46),'#fff1d6',{p:[0,.31,0],to:c,ol:false});[-.14,0,.14].forEach(z=>mk(G.box(.355,.07,.09),'',{p:[0,.31,z],to:c,ol:false,mat:WIN}));
  mk(G.box(.38,.05,.6),'#8a2424',{p:[0,.44,0],to:c});wheels(c,[.18,-.18])};
 const wagon=()=>{const W=new THREE.Group();CUR.add(W);cars.push(W);
  mk(G.box(.32,.06,.6),dk,{p:[0,.1,0],to:W});mk(G.box(.34,.15,.56),'#b8312f',{p:[0,.2,0],to:W});
  for(let k=0;k<9;k++)mk(G.sph(.055,8,6),'#e8392c',{p:[((k%3)-1)*.09,.3+(k===4?.04:0),(Math.floor(k/3)-1)*.16],to:W,ol:false});wheels(W,[.18,-.18])};
 coach();coach();coach();coach();wagon();wagon();wagon();
 const ps=[];for(let k=0;k<6;k++){const m=new THREE.Mesh(G.ico(.5,1),new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:GRAD,transparent:true,depthWrite:false}));CUR.add(m);ps.push({m,sp:new THREE.Vector3(),pp:1})}
 const M4=new THREE.Matrix4(),V1=new THREE.Vector3(),V2=new THREE.Vector3(),gap=cars.map((c,k)=>k?.8+(k-1)*.68:0),PG=CUR,sd=T.closest(stop[0],stop[1]);let d=sd+.01,wait=0;const tmp=new THREE.Vector3();
 A.push((t,dt)=>{
  if(wait>0)wait-=dt;else{const ahead=(sd-d+T.L*2)%T.L,behind=(d-sd+T.L*2)%T.L,sp=Math.min(1,Math.max(.18,ahead/1.6),Math.max(.25,behind/1.2));const nd=d+dt*sp;
   if(ahead>0&&ahead<=dt*sp+1e-6){d=sd;wait=3}else d=nd%T.L}
  cars.forEach((c,k)=>{const p=T.at(d-gap[k]);c.visible=!p.hid;c.position.set(p.x,(p.y!=null?p.y:y)+.05,p.z);if(p.ty!=null){M4.lookAt(V1.set(p.x+p.tx,p.y+p.ty,p.z+p.tz),V2.set(p.x,p.y,p.z),Y);c.quaternion.setFromRotationMatrix(M4)}else c.rotation.y=Math.atan2(p.tx,p.tz)});
  L0.updateMatrixWorld();
  ps.forEach((q,k)=>{const p=(t*(wait>0?.35:.9)+k/6)%1;if(p<q.pp){L0.localToWorld(q.sp.set(0,.6,.24));PG.updateMatrixWorld(true);PG.worldToLocal(q.sp);q.hide=!L0.visible||solidAt(L0.position.x,L0.position.y,L0.position.z)}q.pp=p;q.m.position.copy(q.sp).add(tmp.set(-.1*p,p*.6,0));q.m.scale.setScalar(.05+p*.16);q.m.material.opacity=q.hide?0:Math.min(1,(1-p)*1.6)})})}
