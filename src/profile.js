/* 玩家资料：名字、衣服颜色、引导进度。存在 localStorage，关掉页面再来还在。
   探索进度（探索分、发现过的点、拿到的道具）也搬到 localStorage（键 floatlands-explore，walk.js / cabin.js 读写）。
   这个文件要在 naohua.js、walk.js、cabin.js 之前加载。 */
(()=>{
const PK='floatlands-profile',XK='floatlands-explore',TK='floatlands-tut'; // 引导看过没有单独存：直接打开 walk.html（没捏脑花）也只教一次
// 衣服颜色：只换脑花的衣服（调色板第 1 号色），脑花本身的粉色不动。第一个是原稿的蓝
const CLOTHES=[
 {id:'blue',zh:'晴空蓝',hex:'#0280fb'},
 {id:'red',zh:'番茄红',hex:'#e8392c'},
 {id:'yellow',zh:'向日葵黄',hex:'#ffb703'},
 {id:'green',zh:'松林绿',hex:'#2a9d5c'},
 {id:'purple',zh:'晚霞紫',hex:'#8a5cf6'},
 {id:'teal',zh:'海浪青',hex:'#12b5b0'},
 {id:'ink',zh:'夜航黑',hex:'#3a3550'}
];
const NAMES=['小停','慢慢','发呆星人','暂停君','豆豆','软软','云朵','一口气','慢吞吞','小憩'];
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
// 旧版把探索进度存在 sessionStorage：有就搬过来
if(!ls.get(XK)){try{const s=sessionStorage.getItem(XK);if(s)localStorage.setItem(XK,s)}catch(e){}}

let P=ls.get(PK);if(P&&!P.name)P=null;
window.PROFILE={
 CLOTHES,
 get(){return P},
 has(){return !!P},
 cloth(){const c=P&&CLOTHES.find(c=>c.id===P.cloth);return(c||CLOTHES[0]).hex},
 randomName(){return NAMES[Math.random()*NAMES.length|0]},
 save(o){P=Object.assign({trips:0,born:Date.now()},P||{},o);ls.set(PK,P);return P},
 flag(k){return !!(ls.get(TK)||{})[k]},
 setFlag(k){const t=ls.get(TK)||{};t[k]=1;ls.set(TK,t)},
 explore(){const x=ls.get(XK)||{};x.score=x.score||0;x.seen=x.seen||{};x.items=x.items||{};return x},
 saveExplore(x){ls.set(XK,x)},
 // 重新开始：名字、衣服、探索进度全清
 reset(){P=null;ls.del(PK);ls.del(XK);ls.del(TK);try{sessionStorage.removeItem(XK);sessionStorage.removeItem('floatlands-trip')}catch(e){}}
};
})();
