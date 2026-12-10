/* 贴图星球：一张 2:1 手绘地图包在光滑球上 + 一张看不见的分区图负责点选和高亮
   绘制调用：球 1 + 描边 1 = 2 次
   换正式图：替换 assets/planet/map.jpg / regions.png 后跑 tools/make_planet_map.py 的打包段，
   或直接改 planet-map-data.js 里的两个地址 */
const PL=(()=>{
const RAD=4,D=PLANET_MAP;
const dirOf=(lon,lat)=>{const lo=lon*PI/180,la=lat*PI/180;return new THREE.Vector3(Math.cos(lo)*Math.cos(la),Math.sin(la),-Math.sin(lo)*Math.cos(la))};
const REG=D.regions.map(r=>({...r,v:dirOf(r.lon,r.lat)}));

function build(rend){
 const root=new THREE.Group(),anims=[],U={uSel:{value:-1},uTime:{value:0},regMap:{value:null}};
 const loader=new THREE.TextureLoader();
 const map=loader.load(D.map);map.anisotropy=rend?Math.min(8,rend.capabilities.getMaxAnisotropy()):4;
 const reg=loader.load(D.reg);reg.minFilter=reg.magFilter=THREE.NearestFilter;reg.generateMipmaps=false;U.regMap.value=reg;
 // 分区像素表（点选用）
 let regData=null;{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);regData={w:im.width,h:im.height,d:x.getImageData(0,0,im.width,im.height).data}};im.src=D.reg}

 const grad=new THREE.DataTexture(new Uint8Array([150,205,240,255]),4,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
 const mat=new THREE.MeshToonMaterial({map,gradientMap:grad});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSel,uTime;uniform sampler2D regMap;')
   .replace('#include <dithering_fragment>',`#include <dithering_fragment>
   if(uSel>-.5){float rid=floor(texture2D(regMap,vUv).r*255./${D.regScale}.+.5);
    if(abs(rid-uSel)<.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.97,.85),.12+.07*sin(uTime*3.5));else gl_FragColor.rgb*=.62;}`)};
 const geo=new THREE.SphereGeometry(RAD,128,80);
 const terrain=new THREE.Mesh(geo,mat);root.add(terrain);
 terrain.add(new THREE.Mesh(new THREE.SphereGeometry(RAD,64,40),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.05}},
  vertexShader:`uniform float t;void main(){vec4 w=modelMatrix*vec4(position+normalize(position)*t,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.165,.106,.2,1.);}`})));

 /* 名牌锚点：放在地标上方一点 */
 const anchors=REG.map(rg=>{const a=new THREE.Object3D();a.position.copy(dirOf(rg.labelLon??rg.lon,rg.labelLat??rg.lat+15)).multiplyScalar(RAD*1.01);root.add(a);return a});

 function pick(hit){if(!regData||!hit.uv)return -1;const x=Math.min(regData.w-1,Math.floor(hit.uv.x*regData.w)),y=Math.min(regData.h-1,Math.floor((1-hit.uv.y)*regData.h));
  const v=regData.d[(y*regData.w+x)*4];return v===255?-1:Math.round(v/D.regScale)}
 return{root,terrain,pick,anims,anchors,U,REG,props:0}}
return{build,REG,R:RAD,fitR:RAD*1.04}})();
