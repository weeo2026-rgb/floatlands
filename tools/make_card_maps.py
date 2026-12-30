"""
星球展示页信息卡用的五张地图：借 make_planet_tiles.py 的单独地图，去掉顶上的大标题、名牌放大（手机上看得清），裁好存 webp。
单独地图改了，重跑这个就跟着更新。运行：python3 tools/make_card_maps.py   输出 assets/planet/tiles/<id>-map.webp
"""
import os,sys,subprocess,tempfile
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_planet_tiles as T
from PIL import Image
OUT=os.path.join(T.ROOT,'assets/planet/tiles');SIZE=(1080,1148)
def tag(x,y,t,sub=None,c='#ffffff'):  # 原来字号 31，这里 50；副标题拆两行
    s,ss=50,35;lines=[] if not sub else [' · '.join(sub.split(' · ')[i:i+2]) for i in(0,2)]
    wd=lambda q,f:sum(f if ord(k)>255 else f*.6 for k in q)
    w=max([wd(t,s)]+[wd(q,ss) for q in lines])+44;h=76+len(lines)*44
    T.add(f'<rect x="{x-w/2+3:.0f}" y="{y+6}" width="{w:.0f}" height="{h}" rx="20" fill="{T.INK}" opacity=".35"/>');T.rect(x-w/2,y,round(w),h,c,20,5);T.text(x,y+56,t,s,T.INK,'middle',700)
    for i,q in enumerate(lines): T.text(x,y+100+i*42,q,ss,'#5f5270','middle',600)
def save(name,w,h,items):
    items=[q for q in items if 'letter-spacing="10"' not in q]  # 大标题：卡片上已经有地块名
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="\'PingFang SC\',\'Hiragino Sans GB\',sans-serif">'+'\n'.join(items)+'</svg>'
    with tempfile.TemporaryDirectory() as d:
        open(d+'/m.svg','w').write(svg)
        subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={w},{h}',f'--screenshot={d}/m.png','file://'+d+'/m.svg'],check=True,capture_output=True,timeout=60)
        im=Image.open(d+'/m.png').convert('RGB').crop((0,CROP,1600,CROP+1700)).resize(SIZE,Image.LANCZOS)
    im.save(f'{OUT}/{ID}-map.webp',quality=82,method=6);print(ID,os.path.getsize(f'{OUT}/{ID}-map.webp')//1024,'KB')
T.tag=tag;T.save=save
for ID,fn,CROP in(('forest',T.forest,272),('desert',T.canyon,290),('plains',T.plains,290),('town',T.town,290),('island',T.island,290)): fn()
