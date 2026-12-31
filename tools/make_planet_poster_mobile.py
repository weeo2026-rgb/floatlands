"""
暂停星球 · 竖版平面地图的手机版：一屏正好装下（390×844 的比例），不用放大就能读。
图标借 make_planet_poster.py；地块关系、分区名字和它一致，只重排：两侧的海裁窄、陆地竖向拉开、字和图标放大。
字号按 390 宽的手机算：1 像素 ≈ 4.5 单位。分区名 56（约 12px）、地块名 74（约 16px）、最小的字 46（约 10px）。
运行：python3 tools/make_planet_poster_mobile.py   输出 docs/地块草图/暂停星球_竖版地图_手机版.svg 和 .png
"""
import os,sys,random,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_planet_poster as M
from make_planet_poster import *
O=M.O; O.clear(); rnd=random.Random(5)
W,H=1760,3808; X0=40            # 画面取 x 40..1800
def V(y): return y*1.25-30      # 总图的 y → 这张图的 y（只拉开间距，图标不变形）
def T(pts): return [(x,V(y)) for x,y in pts]
def at(fn,x,y,k=1.2,*a): grp(x,y,k);fn(0,0,*a);end()
def zoneT(pts,c): zone(T(pts),c,40)

add(f'<g transform="translate({-X0} 0)">')
add(f'<rect x="0" width="1900" height="{H}" fill="#4fa6dc"/>')
P('M-20 2900C300 3130 700 3330 1080 3230S1700 2780 2020 2840V3900H-20Z','#4599d4','#4599d4',2)
P('M-20 3330C400 3480 860 3590 1260 3530S1820 3390 2020 3410V3900H-20Z','#3b8cc9','#3b8cc9',2)
for x,y in [(1700,1290),(1560,2420),(130,2560),(1480,3080),(1700,3400),(200,3400)]: wave(x,y,1.3)

# ---------- 陆地 ----------
LD=T(LAND)
P(path([(x,y+22) for x,y in LD],30),'#74c3ea','#74c3ea',58)
P(path([(x,y+22) for x,y in LD],30),'#9adcf2','#9adcf2',28)
cliff(LD,64,'#9a6a48')
add(f'<clipPath id="land"><path d="{path(LD,14)}"/></clipPath><g clip-path="url(#land)">')
add(f'<rect width="1900" height="{H}" fill="{G["town"]}"/>')
poly(T([(0,0),(1200,0)]+B2[::-1]+B1[::-1]),G['forest'],0)
poly(T(B1+RV[1:]+B3[::-1][1:]),G['desert'],0)
poly(T(B2+[(1800,915)]+B4[::-1]+RV[::-1][1:-1]),G['plains'],0)
zoneT([(280,130),(610,130),(610,420),(540,520),(440,600),(280,600)],'#58b95c')
zoneT([(690,480),(980,480),(1030,540),(1030,760),(780,760),(690,720)],'#8edb9a')
zoneT([(530,840),(730,840),(810,920),(810,1000),(530,1000),(490,960),(490,880)],'#cfdf86')
zoneT([(60,1440),(250,1410),(420,1440),(600,1410),(790,1440),(850,1470),(850,1670),(350,1680),(300,1760),(60,1760)],'#74c766')
zoneT([(280,1780),(550,1780),(600,1830),(600,2120),(550,2170),(280,2170)],'#a8dde8')
zoneT([(1000,1735),(1230,1735),(1270,1775),(1270,1945),(1230,1985),(1000,1985),(970,1955),(970,1765)],'#94dcc9')
zoneT([(985,2045),(1025,2010),(1300,2010),(1300,2250),(1025,2250),(985,2215)],'#d6f7ea')
zoneT([(340,2300),(620,2300),(690,2370),(690,2490),(600,2600),(430,2600),(340,2480)],'#94dcc9')
for _ in range(300):
    x,y=rnd.uniform(110,1630),rnd.uniform(170,3150)
    add(f'<path d="M{x:.0f} {y:.0f}l12 7" stroke="#ffffff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>')
river(T([(210,1540),(330,1540),(370,1490),(520,1490),(590,1550),(590,1610),(640,1650),(830,1650)]),42,46)
river(T([(650,100),(650,400),(715,465),(715,800),(830,888)]+RV[1:-1]+[(830,1650)]),42,46)
circ(835,V(1655),74,'#6fd0f0',4,INK,40);add(f'<ellipse cx="835" cy="{V(1652)}" rx="48" ry="19" fill="#a9e6f7"/>')
add('</g>')
P(path(LD,14),'none',INK,6)

# ---------- 路 ----------
def road(pts): line(pts,'#c79a5c',24,40);line(pts,ROAD,16,40)
road([(560,890),(500,730),(425,640),(415,410)])
road([(560,890),(845,890),(845,775)])
road([(560,890),(640,1050),(640,1230),(682,1290),(682,1525),(635,1575),(430,1575)]);road([(430,1575),(430,1925)])
road([(1110,1655),(1040,1600),(1040,1420)]);road([(1110,1655),(1400,1655),(1430,1625),(1430,1505)])
road([(832,2290),(832,2345),(640,2385),(640,2668),(1110,2668)]);road([(470,2512),(640,2512)]);road([(1100,2335),(930,2335),(930,2668)])
def rail(pts,r=50):
    line(pts,INK,34,r);line(pts,'#f5e4c4',24,r);line(pts,'#8a5a44',24,r,'stroke-dasharray="7 16" style="stroke-linecap:butt"');line(pts,'#e8503f',7,r)
rail([(1540,1985),(1540,1715),(940,1715),(940,2225),(725,2225),(725,1352),(634,1352)],105)
rect(1509,1978,62,32,INK,10,4)

# ---------- 小景物：比总图少放一些，让字透气 ----------
for x,y,s in [(570,300,1.05),(575,470,.95),(345,640,.95),(800,430,1),(910,450,1),(345,960,1.1),(330,1085,1.1),(425,1100,1.15),(390,1190,1)]: pine(x,y,s)
for x,y,s in [(890,990,1),(985,1080,1),(880,1110,.95)]: tree(x,y,s)
for x in (285,390): mount(x,1290,.95)
for x,y,s in [(150,1680,1.2)]: cactus(x,y,s)
for x,y,s in [(145,2010,1.1),(230,2060,1.1),(640,1860,1),(655,2010,.95)]: tree(x,y,s,'#3fa457')
for x,y,s in [(1190,1270,1),(1600,1420,1),(1040,2030,.95),(1290,2030,.95)]: tree(x,y,s,'#8bd05f')
for x,y,s in [(355,2270,1),(370,2750,1),(500,2790,1.05),(420,2960,1.1),(560,2950,1.05),(480,3100,1.1),(1160,2860,1),(1040,2900,.95)]: tree(x,y,s,'#4fbfa6')

# ---------- 地标 ----------
at(cave,410,392);at(cabin,505,682);at(tentfire,545,900)
for a in(-15,0,15): P(f'M682 {890+a}h66','none',INK,22);P(f'M682 {890+a}h66','none','#c98b55',13)
at(spring,865,757);at(theatre,640,1185,1.15)
at(mesa,425,1553,1.08);at(elephant,215,1540,1.1);at(fall,190,1905,1.15);at(kayak,325,1912,1.1)
for a in(-17,0,17): P(f'M{430+a} {1833-36}v72','none',INK,24);P(f'M{430+a} {1833-36}v72','none','#c98b55',14)
at(field,1030,1385,1.15);at(green,1430,1482);at(tomato,1165,1985,1.1);at(mill,1400,1985,1.2);at(sheep,1285,1890,1.1);at(sheep,1020,1905,1.1)
at(station,1110,1698,1.2);at(train,1340,1719,1.15);at(tunnel,592,1369,1.1)
at(gym,1100,2310);at(sleep,450,2486);at(ferris,785,2705,1.1);at(food,1120,2605,1);at(stop,832,2292,1.15)

# ---------- 站点、名牌 ----------
def N(x,y,c='#ffcf3f'): at(node,x,y,1.3,c)
FS=56
def width(t,s): return sum(s if ord(q)>255 else s*.36 if q=='·' else s*.64 for q in t)
def tag(x,y,t,sub=(),s=FS):
    ss=46;w=round(max([width(t,s)]+[width(q,ss) for q in sub])+44);h=82+len(sub)*58
    add(f'<rect x="{x-w/2+4:.0f}" y="{y+7}" width="{w}" height="{h}" rx="22" fill="{INK}" opacity=".35"/>');rect(x-w/2,y,w,h,'#ffffff',22,5)
    text(x,y+61,t,s,INK,'middle',700)
    for i,q in enumerate(sub): text(x,y+121+i*58,q,ss,'#5f5270','middle',600)
def spot(x,y,t,c='#ffcf3f',dx=0,**k): N(x,y,c);tag(x+dx,y+24,t,**k)
spot(415,404,'焦虑应对',dx=10);spot(490,697,'CBT综合',dx=-10);spot(845,775,'自我关怀',dx=48);spot(640,1204,'人际沟通',dx=-15)
tag(545,918,'情绪EBP');grp(428,890,1.35);poly([(math.cos(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13),math.sin(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13)) for k in range(10)],'#ffd93b');end()
spot(430,1575,'有效努力',dx=30,sub=('备考 · 学术研究','职业发展 · 通用'));spot(430,1922,'优势探索')
spot(1040,1405,'拖延改善·基础');spot(1430,1503,'拖延改善·进阶');N(1110,1715);tag(1110,1750,'番茄列车')
spot(450,2512,'睡眠EBP');spot(1100,2335,'健康生活');spot(1110,2632,'饮食EBP');spot(785,2728,'生活锚点Live','#f0503f')
def big(x,y,t,c,s=74): add(f'<text x="{x}" y="{y}" font-size="{s}" font-weight="800" text-anchor="middle" fill="#ffffff" stroke="{c}" stroke-width="20" stroke-linejoin="round" paint-order="stroke" letter-spacing="3">{t}</text>')
big(850,325,'情绪森林','#23754a');big(275,1390,'发展峡谷','#b8532f');big(1420,1275,'番茄平原','#4d8a2c');big(930,2995,'好生活之城','#1f857b')

# ---------- 正念海岛 ----------
def dots(d): P(d,'none','#ffffff',9,'stroke-dasharray="1 24"')
dots('M1050 790Q1130 860 1310 800');dots('M1545 800L1625 910')
M.isle('down',1665,1000,.72,M._down);isle('main',1430,775,.78,M._main);isle('up',1205,565,.72,M._up)
tag(1205,632,'正念专项·上');tag(1390,862,'经典正念Live');tag(1600,1068,'正念专项·下')
big(1540,500,'正念海岛','#1c6ca8')
for x,y,k in [(130,560,1.2),(1700,2130,1.2),(1500,2680,1.3),(140,2850,1.1),(1640,3240,1.2)]: cloud(x,y,k)

# ---------- 标题、图例 ----------
add(f'<text x="1425" y="310" font-size="148" font-weight="900" text-anchor="middle" fill="#ffffff" stroke="{INK}" stroke-width="28" stroke-linejoin="round" paint-order="stroke" letter-spacing="6">暂停星球</text>')
rect(110,3485,1620,230,'#fff8e8',28,5)
def lt(x,y,t): text(x,y+17,t,48,INK,'start',600)
a,b=3545,3655
grp(170,a,1.1);poly([(math.cos(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13),math.sin(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13)) for k in range(10)],'#ffd93b');end()
lt(225,a,'起点');N(530,a);lt(580,a,'训练营分区');N(1020,a,'#f0503f');lt(1070,a,'Live')
line([(1370,a),(1450,a)],'#c79a5c',24);line([(1370,a),(1450,a)],ROAD,16);lt(1485,a,'小路')
rail([(155,b),(235,b)]);lt(275,b,'列车')
rect(575,b-18,66,36,INK,10,4);lt(675,b,'列车洞口')
rect(1150,b-26,120,52,'#4fa6dc',16,4);line([(1172,b),(1255,b)],'#ffffff',10,0,'stroke-dasharray="1 25"');lt(1305,b,'坐船')
end()
if __name__=='__main__': save('暂停星球_竖版地图_手机版',W,H,O)
