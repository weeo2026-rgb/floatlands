/* ---------- 合并烘焙（大量小物件合成一个网格） ---------- */
const VCF=(()=>{const m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});m.flatShading=true;return m})();
const WIN=tm('#a6daf2');
function bk(B,geo,col,x,y,z,ry=0,s=[1,1,1],rx=0,rz=0){const g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(...s)));paint(g,col);B.push(g)}
function bake(B){if(!B.length)return;const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(B),VCF);m.castShadow=m.receiveShadow=true;CUR.add(m);return m}
