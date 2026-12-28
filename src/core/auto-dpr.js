/* 自动降清晰度：手机跑不动时，把画布的渲染像素调低一点（画面稍软、更流畅），造型和颜色都不变。
   用法：const tick=autoDpr(rend); 每帧渲染前调 tick(now)。
   - 看一小段时间里每帧间隔的中位数，偶尔卡一下不算；连续两段都慢（低于约 38 帧/秒）才降一档
   - 降到底也没变快，说明不是像素太多的问题（比如手机省电模式锁 30 帧），就恢复原来的清晰度，不白白变糊
   - 只降不来回跳；结果记在 sessionStorage，这次打开期间从地块回来不用重新试
   - 屏幕本来就是 1 倍像素的（多数电脑外接屏）没有可降的档，什么都不做 */
function autoDpr(rend,{key='floatlands-dpr',slow=26}={}){
 const max=Math.min(devicePixelRatio||1,2),LV=[max,...[1.5,1.25,1].filter(v=>v<max-.01)];
 let i=0,done=LV.length<2,from=null,strikes=0,buf=[],sum=0,prev=0,wait=1200; // from＝这一轮开始降之前的档位和帧间隔
 try{const s=JSON.parse(sessionStorage.getItem(key));if(s&&s.max===max){i=Math.max(0,Math.min(LV.length-1,s.i|0));done=done||!!s.done}}catch(e){}
 rend.setPixelRatio(LV[i]);
 const clear=()=>{buf=[];sum=0};
 const go=(k,end)=>{i=k;if(end)done=true;rend.setPixelRatio(LV[i]);clear();wait=400;
  try{sessionStorage.setItem(key,JSON.stringify({max,i,done}))}catch(e){}};
 const tick=now=>{const d=now-prev;prev=now;if(done)return;
  if(d>250||d<=0){clear();wait=Math.max(wait,400);return} // 刚打开、切到后台又回来、被系统限速（一秒不到 4 帧，那不是画面太重）
  if(wait>0){wait-=d;return}
  buf.push(d);sum+=d;if(sum<1200||buf.length<8)return;
  const ms=buf.sort((a,b)=>a-b)[buf.length>>1];clear();
  if(ms<=slow){strikes=0;from=null;return}
  if(!from&&++strikes<2)return;
  if(!from)from={i,ms};
  if(i<LV.length-1)return go(i+1);
  if(from.i<i&&ms>from.ms*.9)go(from.i,true);else go(i,true)};
 tick.state=()=>({ratio:LV[i],levels:LV,done});
 return tick}
