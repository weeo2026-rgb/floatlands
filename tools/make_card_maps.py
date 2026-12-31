"""
星球展示页信息卡用的五张地图：取「手绘大地」单独地块图（无文字版），去掉大标题（卡片上已经有地名）、名牌放大到手机上看得清，裁成卡片比例存 webp。
地块图改了，重跑这个就跟着更新；名牌的字和位置在 add_labels_handdrawn.py 里改。旧风格那版在 git 历史里。
运行：python3 tools/make_card_maps.py   输出 assets/planet/tiles/<id>-map.webp
"""
import os,sys,subprocess,tempfile
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import add_labels_handdrawn as A
from PIL import Image
K=A.K;OUT=os.path.join(K.ROOT,'assets/planet/tiles');SIZE=(1080,1148);SEA='#2896db'
# 每张取景：中心 x、上边 y、高（地块图坐标 2250×3000）；宽按卡片比例算，超出原图的地方补海
VIEW={'forest':('情绪森林',1125,455,2290),'desert':('发展峡谷',1125,165,2760),'plains':('番茄平原',1125,390,2400),'town':('好生活之城',1125,410,2350),'island':('正念海洋',1125,235,2810)}
NUDGE={'情绪EBP':-140,'人际沟通':75}   # 字放大后会挤在一起的牌子左右错开，尖角还指着原来的建筑
tag0=A.tag
def card(id,d):
    n,cx,top,h=VIEW[id];w=h*SIZE[0]/SIZE[1];s2=w*.036   # 放大看时图宽约 370，字约 13px
    def tag(x,y,t,s=66,up=1,sub=(),point=0):
        if sub: sub=('备考 · 学术研究','职业发展 · 通用')     # 一行太长，拆两行
        m=NUDGE.get(t,0);tag0(x+m,y+(s2-s)*(1.08 if up==1 else -1.08 if up==-1 else 0),t,s2,up,sub,point-m)   # 尖角的位置不动，只往外长
    A.tag=tag;A.name=lambda *a,**k:None;K.O.clear();K.IW=1;A.JOBS[n][0]()
    s=open(f'{K.ROOT}/docs/地块草图/手绘大地_{n}.svg',encoding='utf-8').read();s=s[s.index('<svg'):]
    p=f'{d}/{id}';W,H=SIZE[0]*2,SIZE[1]*2;k=H/h
    open(p+'.html','w',encoding='utf-8').write(f'<!DOCTYPE html><meta charset="utf-8"><style>body{{margin:0;overflow:hidden;background:{SEA}}}svg{{position:absolute;left:{(w/2-cx)*k:.2f}px;top:{-top*k:.2f}px;width:{2250*k:.2f}px;height:{3000*k:.2f}px}}</style>'+s[:s.rindex('</svg>')]+'<g>'+'\n'.join(K.O)+'</g></svg>')
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={W},{H}',f'--screenshot={p}.png','file://'+p+'.html'],check=True,capture_output=True,timeout=120)
    o=f'{OUT}/{id}-map.webp';Image.open(p+'.png').convert('RGB').resize(SIZE,Image.LANCZOS).save(o,quality=82,method=6);print(id,os.path.getsize(o)//1024,'KB')
with tempfile.TemporaryDirectory() as d:
    for i in sys.argv[1:] or VIEW: card(i,d)
