/* ---------- 脑花（迷你版，数据见 naohua-data.js） ----------
   naohua(x,y,z,ry,{s,act})：在 (x,y,z) 放一只脑花，面朝 ry
   act：'idle' 呼吸晃 · 'wave' 挥手 · 'hop' 原地蹦 · 'look' 左右张望
   cloth：衣服颜色（'#rrggbb'），不填就是原稿的蓝
   每只 3 个网格（身体、左臂、右臂）+ 3 个描边壳 = 6 次绘制，几何体所有脑花共用 */
const NH_H=.58; // 地块里的身高（1 格 = 1）
const NH_ALL=[]; // 所有脑花（按创建顺序）
const NH_SHADE='soft'; // 'soft' 轻微明暗（默认） · 'flat' 不受光平涂
const NH=(()=>{
 const D=NAOHUA_DATA,pal=D.palette.map(h=>new THREE.Color(h)),geo={},ol={};
 for(const k of ['body','armL','armR']){const d=D[k],g=new THREE.BufferGeometry(),n=d.c.length,col=new Float32Array(n*3);
  d.c.forEach((ci,j)=>{col[j*3]=pal[ci].r;col[j*3+1]=pal[ci].g;col[j*3+2]=pal[ci].b});
  g.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(d.n,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setIndex(d.i);geo[k]=g;
  const o=new THREE.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setIndex(d.o);ol[k]=o}
 // 受光：场景全局光偏亮，浅粉会被冲成白。脑花单独用一张很弱的色阶图，
 // 让受光面 ≈ 原色、背光面稍暗；NH_SHADE='flat' 则完全不受光（和 2D 原稿一样平涂）
 const ng=new THREE.DataTexture(new Uint8Array([80,110,135]),3,1,THREE.RedFormat);ng.minFilter=ng.magFilter=THREE.NearestFilter;ng.needsUpdate=true;
 const mat=NH_SHADE==='flat'?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ng});
 // 描边壳：沿法线往外推（世界空间固定粗细，不受脑花缩放影响）
 const out=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.011},c:{value:new THREE.Color('#262626')}},
  vertexShader:`uniform float t;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*normal)*t;vec4 v=viewMatrix*w;v.z-=.025;gl_Position=projectionMatrix*v;}`, // 壳往后推一点：只在轮廓露出，脑袋褶皱里不漏黑
  fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});
 // 换衣服颜色：只改调色板第 1 号色（衣服），脑花粉色不动。同一颜色的身体几何体缓存共用
 const cloth={};
 const bodyFor=hex=>{if(!hex||hex.toLowerCase()===D.palette[1].toLowerCase())return geo.body;if(cloth[hex])return cloth[hex];
  const g=geo.body.clone(),c=g.attributes.color.array.slice(),col=new THREE.Color(hex);
  D.body.c.forEach((ci,j)=>{if(ci===1){c[j*3]=col.r;c[j*3+1]=col.g;c[j*3+2]=col.b}});g.setAttribute('color',new THREE.BufferAttribute(c,3));return cloth[hex]=g};
 return{geo,ol,mat,out,bodyFor,piv:{armL:D.armL.pivot,armR:D.armR.pivot},sc:NH_H/D.height}})();

function naohua(x,y,z,ry=0,o={}){
 const s=NH.sc*(o.s||1),act=o.act||'idle',ph=(Math.sin(x*12.9898+z*78.233)*43758.5453%1+1)*6; // 不消耗 R()，免得打乱地块原来的随机布局
 const g=grp(x,y,z,ry,s),b=new THREE.Group();g.add(b);
 const part=(k,to)=>{const m=new THREE.Mesh(k==='body'?NH.bodyFor(o.cloth):NH.geo[k],NH.mat);m.castShadow=true;m.receiveShadow=false;/* 只往地上投影，不接收：阴影图太粗，会在脑袋褶皱里落黑块 */m.add(new THREE.Mesh(NH.ol[k],NH.out));to.add(m);return m};
 part('body',b);
 // 胳膊挂在肩膀转轴上：rotation.z 正 = 往身体外侧抬
 const arm=k=>{const p=new THREE.Group();p.position.set(...NH.piv[k]);b.add(p);part(k,p);return p};
 const aL=arm('armL'),aR=arm('armR'),side=x=>Math.sign(NH.piv[x][0]);
 const lift=(a,k,ang)=>a.rotation.z=side(k)*ang;
 // me：给录片等外部脚本遥控用。me.act 可换常态动作；me.face=朝向角（转身过去）；me.one={k:'wave'|'hop'|'startle',t0} 来一次性动作
 const me={g,b,x,y,z,ry,act,face:null,one:null};NH_ALL.push(me);
 const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
 A.push((t0,dt=1/60)=>{const t=t0+ph,act=me.act;
  b.position.y=0;b.rotation.z=0;
  const br=Math.sin(t*2.1);b.scale.set(1+br*.012,1-br*.015,1+br*.012); // 呼吸
  lift(aL,'armL',.06+br*.03);lift(aR,'armR',.06-br*.03);
  if(me.face!=null){let d=me.face-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*7)}
  const o=me.one,ot=o?t0-o.t0:-1;
  if(o&&o.k==='wave'&&ot>=0&&ot<2.4){const up=ease(ot/.3)*ease((2.4-ot)/.35);lift(aR,'armR',.06+up*(2.45+Math.sin(ot*10)*.35));b.rotation.z=-up*.06}
  else if(o&&(o.k==='hop'||o.k==='startle')&&ot>=0&&ot<(o.k==='hop'?.75:.5)){const D=o.k==='hop'?.75:.5,H=o.k==='hop'?.3:.16,k=ot/D,j=Math.sin(k*PI);
   b.position.y=j*H;lift(aL,'armL',.1+j*1.9);lift(aR,'armR',.1+j*1.9);b.scale.y*=1+j*.06}
  else if(act==='wave'){const w=(t*.5)%4<2.2;// 挥一阵、歇一阵
   lift(aR,'armR',w?2.5+Math.sin(t*9)*.35:.06)}
  else if(act==='hop'){const k=(t*1.6)%3,j=k<1?Math.sin(k*PI):0;b.position.y=j*.22;
   lift(aL,'armL',.1+j*1.6);lift(aR,'armR',.1+j*1.6);b.scale.y*=1-(k>=1&&k<1.15?Math.sin((k-1)/.15*PI)*.08:0)}
  else if(act==='look'){if(me.face==null)g.rotation.y=ry+Math.sin(t*.45)*.7;b.rotation.z=Math.sin(t*.45)*.05}
  else b.rotation.z=Math.sin(t*1.05)*.035});
 return g}

/* 在地块上找空地放一群脑花：acts 依次给每只的动作；靠近 (cu,cv) 优先，互相隔开 */
function naohuaCrew(acts,cu=0,cv=0,face){
 const picked=[],cand=CELLS.filter(([u,v])=>free(u,v)).sort((a,b)=>Math.hypot(a[0]-cu,a[1]-cv)-Math.hypot(b[0]-cu,b[1]-cv));
 for(const [u,v] of cand){if(picked.length>=acts.length)break;if(picked.some(([pu,pv])=>Math.hypot(pu-u,pv-v)<1.5))continue;picked.push([u,v])}
 picked.forEach(([u,v],k)=>{use(u,v);const ry=face!=null?face:Math.atan2(u-cu,v-cv)+PI+Math.sin(u*7+v*3)*.4;naohua(u,topH(u,v),v,ry,{act:acts[k]})});
 return picked}
