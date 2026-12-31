/* 地块元数据 + 卡片外壳渲染。theme 主题 / can 在这里可以做什么（星球页卡片用）；res / d / area 是早期领地版留下的，只有 旧版/gallery.html 还在用 */
window.BIOMES=[
 {id:"forest",theme:"认识情绪",can:["篝火边记心情","摇树收集情绪卡","蘑菇里找冯老师"],area:6,zh:"情绪森林",en:"Whisperwood",tag:"溪水穿过松林，小木屋的烟囱冒着炊烟，萤火虫在蘑菇丛里打转。",d:2,s1:"#b9e6ff",s2:"#e8f8e2",dk:"#2d5a2c",acc:"#7cd05a",res:[["木材","#b5793f"],["浆果","#e2476b"],["蘑菇","#f0e2c8"]]},
 {id:"desert",theme:"朝目标爬一爬",can:["爬上峰顶插小旗","坐皮艇在雨林河里拐几个弯","看大象去浅滩喝水"],area:5,zh:"发展峡谷",en:"Redsand Canyon",tag:"红岩台地层层叠起，三只大象在沙地上溜达，脚下一条雨林河从瀑布里流出来，拐着弯一直落下浮岛。椰子树中间停着一只皮艇，听说瀑布后面透着光。",d:3,s1:"#ffcf8f",s2:"#fff0d6",dk:"#8a3f1d",acc:"#f0915a",res:[["铜矿","#e07a3f"],["仙人掌果","#ff7aa8"],["清水","#4cc9f0"]]},
 {id:"plains",theme:"专注一会儿",can:["番茄钟","坐小火车","骑羊","池塘钓鱼"],area:4,zh:"番茄平原",en:"Tomato Fields",tag:"一座番茄种植基地：红彤彤的番茄田和温室，八节红色铁皮小火车穿过田野，钻进山洞，沿崖壁栈道绕过悬崖，再从另一座山里钻出来。",d:1,s1:"#a5d8ff",s2:"#eaf7ff",dk:"#2f5a86",acc:"#ffd166",res:[["番茄","#e8392c"],["番茄苗","#3f9a45"],["货运","#d62828"]]},
 {id:"town",theme:"找回生活节奏",can:["坐摩天轮看全城","跑道跑一圈","好食友街区习惯打卡","长椅发呆看报"],area:6,zh:"好生活之城",en:"Skyport City",tag:"摩天轮立在城中心，一条跑道绕着它跑一圈；西边是好睡楼、月亮池塘和社区公园，东边和南边是好食友街区，房子都长成吃的，番茄列车从地下经过。",d:2,s1:"#ffd2b0",s2:"#fff3e6",dk:"#8a4a3a",acc:"#f2a07a",res:[["金币","#ffd166"],["咖啡","#a8743f"],["居民","#ff8fa3"]]},
 {id:"island",theme:"练习正念",can:["沙滩伞下呼吸","叫船划船","渴求冲浪","开宝箱"],area:"6 + 远海",zh:"正念海洋",en:"Coral Cove",tag:"三座小岛散落在层层变深的海面上，灯塔光束扫过浅滩，帆船在近海和远海间穿行。",d:3,s1:"#78ccff",s2:"#dcf6ff",dk:"#1f5a86",acc:"#4cc9f0",res:[["珍珠","#f4f0ff"],["椰子","#a8743f"],["鲜鱼","#4cc9f0"]]}
];
// 卡片只在有可见 #grid 的页面画（旧版/gallery.html）；别的页面只用上面的 BIOMES 数据
if(document.getElementById('grid')&&!document.getElementById('grid').hidden){
 const I={
  rot:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/></svg>',
  reset:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  big:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
 };
 document.getElementById('grid').innerHTML=BIOMES.map(b=>`
 <article class="card" id="c-${b.id}" style="--s1:${b.s1};--s2:${b.s2};--dk:${b.dk};--acc:${b.acc}">
  <div class="stage">
   <canvas aria-label="${b.zh} 3D 地块，可拖拽旋转"></canvas>
   <div class="load">地块生成中…</div>
   <div class="hud"><b>${b.zh}</b><i>${b.en}</i></div>
   <div class="tools">
    <button class="tool" data-a="rot" aria-pressed="true" title="自动旋转" aria-label="自动旋转">${I.rot}</button>
    <button class="tool" data-a="reset" title="重置视角" aria-label="重置视角">${I.reset}</button>
    <button class="tool" data-a="big" aria-pressed="false" title="放大查看" aria-label="放大查看">${I.big}</button>
   </div>
   <div class="hint">拖拽旋转 · 滚轮缩放</div>
  </div>
  <div class="info">
   <p>${b.tag}</p>
   <div class="meta">
    <span class="area" title="地块面积比例">面积 ${b.area}</span>
    <ul class="res">${b.res.map(r=>`<li style="--c:${r[1]}">${r[0]}</li>`).join('')}</ul>
    <span class="stars" aria-label="难度 ${b.d} / 5">${'★'.repeat(b.d)}<s>${'★'.repeat(5-b.d)}</s></span>
   </div>
  </div>
 </article>`).join('');
}
