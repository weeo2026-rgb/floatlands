"""
把星球展示页打成一个独立的 html（代码、图片、镜头视频全在里面），双击就能开，方便发给别人看。
运行：python3 tools/pack_show.py   输出 out/暂停星球_展示页.html
"""
import re,os,base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));rd=lambda p:open(os.path.join(ROOT,p),encoding='utf-8').read()
T='assets/planet/tiles/';MIME={'webp':'image/webp','mp4':'video/mp4'}
data=','.join(f'"{f}":["{MIME[f.split(".")[-1]]}","{base64.b64encode(open(os.path.join(ROOT,T,f),"rb").read()).decode()}"]' for f in sorted(os.listdir(os.path.join(ROOT,T))) if f.split('.')[-1] in MIME)
# 用到哪个才解开哪个；视频走 blob 地址，苹果手机不认 data: 视频
head='const TILE=(()=>{const D={'+data+'},U={};return f=>{if(!U[f]){const [t,b]=D[f],s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);U[f]=URL.createObjectURL(new Blob([a],{type:t}))}return U[f]}})();\n'
def js(m):
    p=m[1].split('?')[0];s=rd(p)
    if p.endswith('show-labels.js'):
        s,n=re.subn(r'`assets/planet/tiles/(\$\{id\}-\w+\.\w+)\?v=\d+`',r'TILE(`\1`)',s);assert n==3,n;s=head+s
    assert 'assets/' not in re.sub(r'/\*.*?\*/','',s,flags=re.S) or p.endswith('.min.js'),p
    return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="([^"]+)"></script>',js,rd('planet-show.html'));assert '<script src' not in h
os.makedirs(ROOT+'/out',exist_ok=True);o=ROOT+'/out/暂停星球_展示页.html';open(o,'w',encoding='utf-8').write(h);print(o,round(os.path.getsize(o)/1e6,1),'MB')
