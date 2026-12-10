/* 本地静态服务器（预览用）+ 风格调试台的保存接口
   node tools/serve.cjs [端口]   默认 8731，只监听本机
   POST /__save_style  把 JSON 写进 src/core/style-params.js，写之前把旧的备份到 tools/style/history/ */
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),PORT=+process.env.PORT||+process.argv[2]||8731;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.cjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.json':'application/json','.mp4':'video/mp4','.md':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
const PARAMS=path.join(ROOT,'src/core/style-params.js'),HIST=path.join(ROOT,'tools/style/history');
http.createServer((q,s)=>{
 if(q.method==='POST'&&q.url==='/__save_style'){let body='';q.on('data',d=>{body+=d;if(body.length>2e4)q.destroy()});
  q.on('end',()=>{try{const o=JSON.parse(body);if(!o||typeof o!=='object'||Array.isArray(o))throw 0;
   fs.mkdirSync(HIST,{recursive:true});if(fs.existsSync(PARAMS))fs.copyFileSync(PARAMS,path.join(HIST,'style-params_'+new Date().toISOString().replace(/[:.]/g,'-')+'.js'));
   fs.writeFileSync(PARAMS,'/* 正式风格参数：由风格调试台 tools/style/lab.html 「设为正式风格」写入。手改也行，缺的项用 style.js 里的默认值 */\nwindow.STYLE_PARAMS='+JSON.stringify(o)+';\n');
   s.writeHead(200,{'Content-Type':'application/json'});s.end('{"ok":true}')}catch(e){s.writeHead(400);s.end('{"ok":false}')}});return}
 let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';
 const fp=path.join(ROOT,u);if(!fp.startsWith(ROOT))return s.writeHead(403).end();
 fs.readFile(fp,(e,d)=>{if(e)return s.writeHead(404).end('404');s.writeHead(200,{'Content-Type':TYPES[path.extname(fp)]||'application/octet-stream','Cache-Control':'no-store'});s.end(d)});
}).listen(PORT,'127.0.0.1',()=>console.log('floatlands serving http://localhost:'+PORT));
