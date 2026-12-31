"""
给「手绘大地」总图和五张地块图加地名、分区名牌。无文字的原图不动，另存 _带文字 版。
文字沿用旧总图定好的那套；字体：中文用思源黑体 Bold，英文用 HarmonyOS Sans Bold，都转成矢量轮廓，换电脑不会变字。
改了画面要先重出原图（make_planet_handdrawn.py / make_tiles_handdrawn.py），再跑这个。
运行：python3 tools/add_labels_handdrawn.py [暂停星球|情绪森林|发展峡谷|番茄平原|好生活之城|正念海洋]
"""
import os,sys,subprocess
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.dont_write_bytecode=True
import handdrawn_kit as K
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
def font(chars,*names):                         # 找字体，并确认要用的字都有
    for n in names:
        p=os.path.expanduser('~/Library/Fonts/'+n)
        if os.path.exists(p):
            f=TTFont(p)
            if all(ord(c) in f.getBestCmap() for c in chars): return f
    sys.exit('缺字体：'+' / '.join(names))
SRC=font('暂停拖延睡眠锚点·','SourceHanSansSC-Bold.otf','SourceHanSansCN-Bold.otf')
HMN=font('EBPCTLive','HarmonyOS_Sans_Bold.ttf')
FT={id(f):(f.getBestCmap(),f.getGlyphSet(),f['head'].unitsPerEm) for f in(SRC,HMN)}
def line(t,s,sp=0):                             # 一行字 → [(字体, 字形, x)] 和总宽；英文用 HarmonyOS，中文用思源
    x=0;o=[]
    for ch in t:
        f=HMN if ch.isascii() and ch.isalnum() else SRC;cm,gs,u=FT[id(f)];g=cm[ord(ch)];w=gs[g].width*s/u
        if ch=='·': o.append((f,g,x-(w-s*.42)/2));w=s*.42
        else: o.append((f,g,x))
        x+=w+sp
    return o,x-sp
def glyphs(t,s,cx,base,sp=0,wob=0):
    o,w=line(t,s,sp);d=[]
    for i,(f,g,x) in enumerate(o):
        _,gs,u=FT[id(f)];k=s/u;p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}');gs[g].draw(TransformPen(p,(k,0,0,-k,cx-w/2+x,base+wob*(1 if i%2 else -1))));d.append(p.getCommands())
    return ''.join(d),w
def name(x,y,t,c,s=84,sp=6,wob=2):              # 地名：白字，深色粗描边
    d,_=glyphs(t,s,x,y+s*.36,sp,wob);b=s*.2
    K.raw(f'<path d="{d}" transform="translate(0 {s*.07:.1f})" fill="{c}" stroke="{c}" stroke-width="{b:.1f}" stroke-linejoin="round"/><path d="{d}" fill="{c}" stroke="{c}" stroke-width="{b:.1f}" stroke-linejoin="round"/><path d="{d}" fill="#fffdf2"/>')
def tag(x,y,t,s=60,up=1,sub=(),point=0):        # 名牌：手画的奶白纸牌，小尖角指着建筑。point：尖角左右偏移；up=0 不要尖角，-1 朝下
    ss=s*.66;ws=[line(t,s)[1]]+[line(q,ss)[1] for q in sub];w=max(ws)+s*.9;h=s*1.5+len(sub)*ss*1.35
    l,r_,a,b=x-w/2,x+w/2,y-s*.75,y-s*.75+h;c=s*.3;px=x+point;e=s*.3
    q=[(l+c,a)]+([(px-e,a),(px,a-e*1.1),(px+e,a)] if up==1 else [])+[(r_-c,a),(r_-c*.3,a+c*.3),(r_,a+c),(r_,b-c),(r_-c*.3,b-c*.3),(r_-c,b)]+([(px+e,b),(px,b+e*1.1),(px-e,b)] if up==-1 else [])+[(l+c,b),(l+c*.3,b-c*.3),(l,b-c),(l,a+c),(l+c*.3,a+c*.3)]
    K.fill([(u+4,v+s*.13) for u,v in q],K.INK,.28);K.fill(q,'#fffaea');K.ink(q+q[:2],s*.066,K.INK,.95)
    d,_=glyphs(t,s,x,y+s*.355);K.raw(f'<path d="{d}" fill="{K.INK}"/>')
    for i,z in enumerate(sub): d,_=glyphs(z,ss,x,y+s*.75+ss*(.62+i*1.35));K.raw(f'<path d="{d}" fill="#6a6470"/>')
# 各地名的描边色
CF,CC,CP,CT,CI='#1b6b4c','#b14e26','#4a8420','#17796c','#1a6a9c'
def planet():
    name(1690,215,'暂停星球','#1d4f78',178,16,4)
    name(313,640,'情绪森林',CF);name(363,1618,'发展峡谷',CC);name(1671,1648,'番茄平原',CP);name(1850,2960,'好生活之城',CT);name(1995,630,'正念海洋',CI)
    tag(645,800,'焦虑应对');tag(733,1056,'CBT综合');tag(795,1318,'情绪EBP');tag(1121,1196,'自我关怀');tag(861,1574,'人际沟通')
    tag(535,1856,'有效努力',sub=('备考·学术研究','职业发展·通用'));tag(611,2480,'优势探索')
    tag(1261,1778,'拖延改善·基础',up=0);tag(1775,1985,'拖延改善·进阶',point=-20);tag(1535,2212,'番茄列车',point=-40)
    tag(680,3195,'睡眠EBP');tag(1318,2940,'健康生活',point=-30);tag(1410,3400,'饮食EBP');tag(1006,3350,'生活锚点Live')
    tag(1600,815,'经典正念Live',point=40);tag(2010,1120,'正念专项·上');tag(1754,1474,'正念专项·下')
q=lambda x,y:(x*5/3,y*5/3)                       # 地块图坐标按 1350 宽的预览量的
def at(x,y,t,**k): tag(*q(x,y),t,**{'s':66,**k})
def forest(): name(1125,290,'情绪森林',CF,180,16,4);at(588,700,'焦虑应对');at(675,932,'CBT综合');at(690,1180,'情绪EBP');at(800,1262,'人际沟通',up=-1);at(1020,1068,'自我关怀',point=40)
def canyon(): name(880,178,'发展峡谷',CC,166,16,4);at(505,500,'有效努力',sub=('备考 · 学术研究 · 职业发展 · 通用',));at(762,1262,'优势探索')
def plains(): name(1125,290,'番茄平原',CP,180,16,4);at(390,762,'拖延改善·基础');at(985,772,'拖延改善·进阶');at(640,1072,'番茄列车',point=-20)
def town(): name(1125,330,'好生活之城',CT,180,16,4);at(318,1012,'睡眠EBP');at(908,606,'健康生活',up=-1,point=-20);at(1163,1100,'饮食EBP',point=-20);at(743,1256,'生活锚点Live')
def island(): name(1125,165,'正念海洋',CI,160,16,4);at(300,592,'经典正念Live');at(1065,1055,'正念专项·上');at(530,1717,'正念专项·下')
JOBS={'暂停星球':(planet,'暂停星球_手绘大地_删减'),**{n:(f,'手绘大地_'+n) for n,f in {'情绪森林':forest,'发展峡谷':canyon,'番茄平原':plains,'好生活之城':town,'正念海洋':island}.items()}}
def shot(p,w,h): subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={w},{h}',f'--screenshot={p}.png','file://'+p+'.svg'],check=True,capture_output=True,timeout=120)
if __name__=='__main__':
    todo=[]
    for n in (sys.argv[1:] or JOBS):
        f,b=JOBS[n];base=os.path.join(K.ROOT,'docs/地块草图',b);s=open(base+'.svg').read();w,h=(str(round(float(v))) for v in s.split('viewBox="0 0 ',1)[1].split('"')[0].split())
        K.O.clear();K.IW=1;f();open(base+'_带文字.svg','w').write(s[:s.rindex('</svg>')]+'\n<g id="labels">'+'\n'.join(K.O)+'</g></svg>');todo.append((base+'_带文字',w,h))
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda t:shot(*t),todo))
    print('好了：',len(todo),'张')
