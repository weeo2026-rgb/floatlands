"""
暂停星球 · 竖版平面地图：把球面展开成一整块竖着的陆地，看清五块地谁挨着谁、每块地里有哪些分区。
排版参考 2D_ref/1.jpg（一整块陆地、切角海岸、崖壁厚度、小路串站点）和 2.jpg（海面空处放图例）。
位置关系和 src/planet/planet-gen.js 的 REG、planet-train.js 的路线一致；分区名字按策划，不自己另编。
运行：python3 tools/make_planet_poster.py   输出 docs/地块草图/暂停星球_竖版地图.svg 和 .png（用本机 Chrome 截图）
"""
import math, random, subprocess, os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W,H=2000,3200
INK='#3d3150'; O=[]; rnd=random.Random(5)
def add(s): O.append(s)
def path(pts,r=16,close=True):
    n=len(pts); d=''
    for i,p in enumerate(pts):
        if not close and i in(0,n-1): d+=('M' if i==0 else 'L')+f'{p[0]:.1f} {p[1]:.1f}'; continue
        a,b=pts[i-1],pts[(i+1)%n]
        def tow(q):
            l=math.hypot(q[0]-p[0],q[1]-p[1]) or 1; k=min(r,l/2)/l; return p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k
        s,e=tow(a),tow(b); d+=('M' if not d else 'L')+f'{s[0]:.1f} {s[1]:.1f}Q{p[0]} {p[1]} {e[0]:.1f} {e[1]:.1f}'
    return d+('Z' if close else '')
def P(d,fill='none',st=INK,sw=4,x=''): add(f'<path d="{d}" fill="{fill}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {x}/>')
def poly(pts,fill,sw=4,st=INK,r=0): P(path(pts,r) if r else 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z',fill,st,sw)
def rect(x,y,w,h,fill,r=0,sw=4,st=INK): add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round"/>')
def circ(x,y,r,fill,sw=4,st=INK,ry=None): add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r}" ry="{ry or r}" fill="{fill}" stroke="{st}" stroke-width="{sw}"/>')
def line(pts,st,sw,r=26,x=''): P(path(pts,r,False),'none',st,sw,x)
def text(x,y,t,s,fill=INK,a='middle',w=600,x2=''): add(f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="{a}" fill="{fill}" font-weight="{w}" {x2}>{t}</text>')
def grp(x,y,s=1): add(f'<g transform="translate({x} {y}) scale({s})">')
def end(): add('</g>')

# ---------- 陆地 ----------
# 形状按用户草图：森林和城竖着拉长，峡谷和平原横着拉宽，合成一个十字；右上角空出来给海岛
LAND=[(360,210),(560,210),(620,150),(840,150),(900,210),(960,210),(1010,260),(1010,520),(970,560),(970,740),(1020,790),(1020,890),(1080,950),(1540,950),(1640,1050),(1640,1320),(1590,1370),(1590,1480),(1640,1530),(1640,1580),(1550,1670),(1330,1670),(1270,1730),(1270,2200),(1210,2260),(1210,2400),(1090,2520),(900,2520),(850,2470),(690,2470),(620,2540),(450,2540),(360,2450),(360,2270),(310,2220),(310,1760),(220,1670),(170,1670),(90,1590),(90,1330),(130,1290),(130,1090),(220,1000),(340,1000),(300,960),(300,640),(330,610),(330,420),(300,390),(300,270)]
ISLES={'up':[(1080,730),(1130,690),(1230,690),(1270,730),(1270,790),(1230,825),(1120,825),(1080,790)],
 'main':[(1210,530),(1260,480),(1330,480),(1360,455),(1440,455),(1500,515),(1500,590),(1450,635),(1270,635),(1210,590)],
 'down':[(1330,225),(1370,190),(1480,190),(1520,225),(1520,275),(1480,310),(1370,310),(1330,275)]}
def cliff(pts,d,side,n=0):
    for i,p in enumerate(pts):
        q=pts[(i+1)%len(pts)]
        if q[0]<p[0] or (q[0]==p[0]): poly([p,q,(q[0],q[1]+d),(p[0],p[1]+d)],side,4)
add(f'<rect width="{W}" height="{H}" fill="#4fa6dc"/>')
# 海：上陆下海，下半幅整片留空；只用三层深浅和很少的浪，不放无关的东西
def sea(d,c): P(d,c,c,2)
sea('M-20 2330C300 2560 700 2740 1080 2640S1700 2200 2020 2260V3220H-20Z','#4599d4')
sea('M-20 2700C400 2840 860 2960 1260 2900S1820 2760 2020 2780V3220H-20Z','#3b8cc9')
def wave(x,y,k=1):
    grp(x,y,k)
    for a,b in [(0,0),(34,0),(17,15)]: P(f'M{a-14} {b}q7 -9 14 0q7 -9 14 0','none','#bfe6f7',4)
    end()
for x,y in [(130,760),(1800,1180),(1560,2000),(120,2300),(1500,2480),(760,2740),(300,2900),(1660,2900)]: wave(x,y)
grp(0,0)
P(path([(x,y+22) for x,y in LAND],30),'#74c3ea','#74c3ea',58)
P(path([(x,y+22) for x,y in LAND],30),'#9adcf2','#9adcf2',28)
cliff(LAND,58,'#9a6a48')
add(f'<clipPath id="land"><path d="{path(LAND,14)}"/></clipPath>')
G=dict(forest='#6fcb66',desert='#ffd97d',plains='#aee06a',town='#bdeee1')
add('<g clip-path="url(#land)">')
add(f'<rect width="{W}" height="{H}" fill="{G["town"]}"/>')
B1=[(0,985),(330,985),(400,1010),(780,1010),(830,960)]                    # 森林 | 峡谷
B2=[(830,960),(1000,960),(1060,915),(1200,915)]                           # 森林 | 平原
RV=[(830,960),(830,1080),(790,1120),(790,1350),(850,1410),(850,1560),(830,1580),(830,1660)]  # 界河
B3=[(0,1760),(300,1760),(340,1680),(760,1680),(830,1660)]                # 峡谷 | 城
B4=[(830,1660),(920,1660),(980,1700),(1290,1700),(1340,1760),(1800,1760)] # 平原 | 城
poly([(0,0),(1200,0)]+B2[::-1]+B1[::-1],G['forest'],0)
poly(B1+RV[1:]+B3[::-1][1:],G['desert'],0)
poly(B2+[(1800,915)]+B4[::-1]+RV[::-1][1:-1],G['plains'],0)
# 分区底色
def zone(pts,c,r=34): P(path(pts,r),c,c,2)
zone([(280,130),(610,130),(610,420),(540,520),(440,600),(280,600)],'#58b95c')          # CBT、焦虑：密林
zone([(740,480),(980,480),(1030,540),(1030,760),(780,760),(740,720)],'#8edb9a')        # 自我关怀
zone([(530,840),(730,840),(810,920),(810,1000),(530,1000),(490,960),(490,880)],'#cfdf86') # 人际沟通
zone([(60,1400),(250,1370),(420,1400),(600,1370),(790,1400),(850,1450),(850,1670),(350,1680),(300,1760),(60,1760)],'#74c766') # 雨林
zone([(280,1780),(550,1780),(600,1830),(600,2120),(550,2170),(280,2170)],'#a8dde8')     # 睡眠（城和星球一样一个主色：薄荷青，分区只分深浅）
zone([(1000,1735),(1230,1735),(1270,1775),(1270,1905),(1230,1945),(1000,1945),(970,1915),(970,1765)],'#94dcc9') # 健康
zone([(960,2010),(1010,1960),(1300,1960),(1300,2250),(1010,2250),(960,2210)],'#d6f7ea') # 饮食
zone([(340,2300),(680,2300),(760,2380),(760,2490),(620,2600),(430,2600),(340,2480)],'#94dcc9')     # 公园
# 草纹
for _ in range(380):
    x,y=rnd.uniform(110,1630),rnd.uniform(170,2530)
    add(f'<path d="M{x:.0f} {y:.0f}l10 6" stroke="#ffffff" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>')
# 水
def river(pts,w=30,r=36): line(pts,INK,w+8,r);line(pts,'#6fd0f0',w,r);
river([(210,1540),(330,1540),(370,1490),(520,1490),(590,1550),(590,1610),(640,1650),(830,1650)],34,40)
river([(700,100),(700,420),(742,465),(742,800),(830,888)]+RV[1:-1]+[(830,1650)],34,34)
circ(835,1655,62,'#6fd0f0',4,INK,32); add('<ellipse cx="835" cy="1652" rx="40" ry="15" fill="#a9e6f7"/>')
circ(556,2000,32,'#7fa6e8',4,INK,17)
add('</g>')
P(path(LAND,14),'none',INK,5)

# ---------- 路 ----------
ROAD='#fff3cf'
def road(pts): line(pts,'#c79a5c',17,30);line(pts,ROAD,11,30)
def ferry(pts): line(pts,'#ffffff',8,40,'stroke-dasharray="2 20"')
road([(640,730),(575,610),(490,580),(425,560),(415,350)])
road([(640,730),(845,730),(845,645)]);road([(845,645),(975,645)])
road([(640,730),(640,1000),(690,1050),(690,1250),(645,1298),(440,1298)]);road([(430,1298),(430,1560)])
road([(1240,1300),(1015,1300),(1015,1170)]);road([(1240,1300),(1460,1300),(1460,1190)])
road([(832,1845),(832,1885),(640,1915),(640,2135),(1110,2135)]);road([(470,2035),(640,2035)]);road([(1080,1868),(930,1868),(930,2135)])
# 列车：红白轨
def rail(pts,r=40):
    line(pts,INK,26,r);line(pts,'#f5e4c4',18,r);line(pts,'#8a5a44',18,r,'stroke-dasharray="5 13" style="stroke-linecap:butt"');line(pts,'#e8503f',5,r)
# 路线和星球一致：平原东南的洞口出来 → 绕大番茄和风车 → 城北绕湖划个弧、停一站 → 往北开进雪山脚下的山洞；地下那段不画
rail([(1540,1600),(1540,1350),(930,1350),(930,1790),(735,1790),(735,1116),(636,1116)],95)
rect(1515,1594,50,26,INK,8,4)

# ---------- 小景物 ----------
def pine(x,y,s=1,c='#2f9255'):
    grp(x,y,s);rect(-6,-14,12,18,'#8a5a3c',2);poly([(0,-84),(24,-48),(14,-48),(32,-12),(-32,-12),(-14,-48),(-24,-48)],c);P('M-12 -34h16M-6 -24h22','none','#57b874',4);end()
def tree(x,y,s=1,c='#58b85c'):
    grp(x,y,s);rect(-6,-22,12,26,'#8a5a3c',2);rect(-24,-76,48,60,c,22);P('M-10 -58q6 -8 14 -6','none','#ffffff',4,'opacity=".6"');end()
def bush(x,y,s=1,c='#46a552'): grp(x,y,s);P('M-20 0a13 13 0 0 1 6 -20a14 14 0 0 1 26 0a12 12 0 0 1 8 20z',c);end()
def cactus(x,y,s=1): grp(x,y,s);rect(-9,-58,18,60,'#4fb96a',9);P('M-9 -22h-10v-16M9 -30h10v-14','none',INK,17);P('M-9 -22h-10v-16M9 -30h10v-14','none','#4fb96a',9);end()
def palm(x,y,s=1): grp(x,y,s);P('M0 0q-4 -34 8 -62','none',INK,15);P('M0 0q-4 -34 8 -62','none','#b9824f',8);[P(f'M8 -62q{a} {b} {c} {d}q{-c*.5} {-6} {-c} {-d}z','#4fbf62') for a,b,c,d in[(20,-26,46,-4),(-20,-26,-46,-4),(26,0,36,26),(-26,0,-34,28)]];end()
def rock(x,y,s=1,c='#e39a5f'): grp(x,y,s);poly([(-26,0),(-18,-22),(4,-30),(24,-14),(28,0)],c);P('M4 -30l-4 30','none',INK,3);end()
def mount(x,y,s=1): grp(x,y,s);poly([(-62,0),(-14,-88),(4,-70),(20,-96),(66,0)],'#a88f7d');poly([(-14,-88),(4,-70),(20,-96),(36,-62),(22,-52),(8,-62),(-10,-48),(-28,-62)],'#ffffff');end()
def cloud(x,y,s=1): grp(x,y,s);add('<ellipse cx="4" cy="34" rx="34" ry="6" fill="#2f7fb4" opacity=".45"/>');P('M-34 14a16 16 0 0 1 4 -32a24 24 0 0 1 44 -6a18 18 0 0 1 22 20a10 10 0 0 1 -4 18z','#ffffff','#ffffff',4);end()
def house(w,h,wall,roof): rect(-w/2,-h,w,h,wall);poly([(-w/2-12,-h),(-w/4,-h-w*.42),(w/4,-h-w*.42),(w/2+12,-h)],roof)
def door(x,w,h,c='#7a4a36'): rect(x-w/2,-h,w,h,c,4,3)

for x,y,s in [(355,500,.85),(570,270,.9),(610,340,.8),(790,380,.9),(850,420,.8),(950,390,.8),(345,800,.95),(430,790,1),(350,900,.9),(420,890,1),(490,850,.85),(390,960,.9),(480,940,.75)]: pine(x,y+20,s)
for x,y,s in [(400,690,.8),(470,700,.75),(960,820,.85),(985,900,.8),(870,800,.75),(910,870,.75)]: tree(x,y+15,s)
for x in (285,380,475,766): mount(x,1050+(x%7)*2,.86 if x<700 else .55)
for x,y,s in [(195,1230,1),(160,1370,.75)]: cactus(x,y,s)
for x,y in [(600,1375)]: rock(x,y,.9)
for x,y,s in [(145,1620,.9),(210,1655,.9),(270,1625,.95),(320,1670,.85),(540,1450,.75),(650,1460,.8),(660,1590,.8),(545,1660,.8),(320,1450,.7),(660,1370,.0)]:
    if s: tree(x,y,s,'#3fa457')
for x,y in [(230,1590),(640,1530)]: bush(x,y,1,'#2f9255')
for x,y,s in [(920,1060,.8),(1150,1130,.75),(1590,1120,.8),(1600,1300,.8),(1590,1570,.0),(1310,1640,.75),(1060,1640,.75),(1480,1640,.7)]:
    if s: tree(x,y,s,'#8bd05f')
for x,y,s in [(355,1860,.75),(370,2230,.8),(560,2220,.8),(470,2270,.85),(410,2400,.85),(510,2370,.8),(580,2460,.85),(680,2400,.8),(1180,2340,.8),(1060,2330,.75),(480,2500,.8),(620,2290,.75),(1150,2430,.0)]:
    if s: tree(x,y,s,'#4fbfa6')

# ---------- 地标（脚底在 0,0） ----------
def cabin(x,y): grp(x,y,1.05);house(92,56,'#d99a62','#e2604c');rect(18,-96,14,26,'#9a6a48',0,3);P('M26 -106q-10 -12 2 -22','none','#ffffff',6);door(-18,24,36);rect(8,-42,24,20,'#ffe38a',2,3);end()
def cave(x,y): grp(x,y,1.05);P('M-72 0q-6 -52 26 -72q38 -30 74 0q38 22 36 72z','#8f86a8');P('M-32 0v-26q4 -30 32 -30q30 0 32 30v26z','#2f2740');[P(f'M{a} -56q-5 14 0 {b}','none','#57b874',6) for a,b in[(-20,22),(-6,32),(10,26),(24,20)]];end()
def tentfire(x,y): grp(x,y,1.1);poly([(-60,0),(-18,-70),(24,0)],'#ffa25c');poly([(-30,0),(-18,-70),(-6,0)],'#8a4a3a');P('M40 -4q-18 -20 2 -44q4 14 12 14q8 18 -4 30z','#ff7a45');P('M43 -5q-7 -10 2 -20q8 12 2 20z','#ffe066','#ffe066',1);P('M24 2l38 -8M24 -6l38 8','none',INK,9);P('M24 2l38 -8M24 -6l38 8','none','#a5714a',4);end()
def spring(x,y): grp(x,y,1.05);poly([(10,-30),(42,-92),(66,-92),(102,-30)],'#e08a5f');poly([(42,-92),(66,-92),(72,-80),(58,-70),(50,-78),(38,-82)],'#ffcf5a');circ(-20,-6,64,'#b9b1c6',4,INK,30);circ(-20,-9,48,'#8fe6ee',4,INK,20);[P(f'M{a} -34q-9 -11 0 -21q9 -10 0 -21','none','#ffffff',6) for a in(-42,-20,2)];circ(-20,-15,13,'#ffb3cf',4,INK,11);end()
def theatre(x,y): grp(x,y,1.05);rect(-58,-58,116,58,'#c98b55');rect(-46,-52,92,50,'#d9534a',0,3);[P(f'M{a} -52v50','none','#a83a38',4) for a in(-28,-10,10,28)];poly([(-76,-58),(-44,-86),(44,-86),(76,-58)],'#f2d06b');poly([(-40,-86),(0,-112),(40,-86)],'#e0b04a');circ(-14,-70,11,'#ffe66b',3);circ(14,-70,11,'#8fd3ff',3);P('M-18 -69q4 5 8 0M10 -66q4 -5 8 0','none',INK,3);end()
def mesa(x,y):
    grp(x,y,1.05);poly([(-110,0),(-110,-42),(-60,-42),(-60,-84),(-10,-84),(-10,-126),(74,-126),(74,-60),(112,-60),(112,0)],'#e8925f')
    for a,b,c in[(-110,-60,-42),(-60,-10,-84),(-10,74,-126),(74,112,-60)]: rect(a,c-2,b-a,15,'#ffbe7a',0,4)
    P('M34 -126v-66','none',INK,7);poly([(36,-192),(82,-176),(36,-158)],'#48b96b');[P(f'M{a} {b}h12v12h12v12','none',INK,3) for a,b in[(-54,-40),(-104,-24)] if 0];end()
def elephant(x,y,s=1): grp(x,y,s);rect(-34,-26,14,28,'#a9adbd',4);rect(10,-26,14,28,'#a9adbd',4);P('M-44 -18q-4 -46 38 -46h20q34 4 34 40v22h-12v-20q-70 14 -80 4z','#b7bbca');circ(18,-40,13,'#f3b0b8',4,INK,17);circ(36,-44,2.5,INK,0);end()
def fall(x,y): grp(x,y,1);poly([(-52,0),(-52,-104),(-30,-124),(40,-124),(60,-100),(60,0)],'#8a7f98');P('M-52 -104l22 -20h70l20 24q-60 14 -112 -4z','#4fae5c');rect(-24,-108,54,112,'#8fe0f5',4);[P(f'M{a} -94v{b}','none','#ffffff',6) for a,b in[(-10,50),(6,76),(20,44)]];circ(3,4,42,'#e9fbff',3,INK,10);end()
def kayak(x,y): grp(x,y,1);P('M-46 -8q46 26 92 0q-10 -14 -46 -14q-36 0 -46 14z','#ffcf4a');P('M-28 -8q28 12 56 0','none','#e8503f',6);circ(0,-26,15,'#ffb3cf');P('M-30 -34l58 26','none',INK,6);end()
def tomato(x,y,s=1): grp(x,y,s);circ(0,-46,60,'#f0503f',5,INK,48);poly([(0,-88),(-34,-100),(-14,-84),(-26,-66),(0,-78),(26,-66),(14,-84),(34,-100)],'#4fae5c');rect(-3,-108,7,22,'#4fae5c',2,3);circ(-18,-46,5,INK,0);circ(18,-46,5,INK,0);P('M-9 -32q9 10 18 0','none',INK,4);circ(-34,-36,8,'#ff9d8f',0);circ(34,-36,8,'#ff9d8f',0);end()
def field(x,y):
    grp(x,y,1);rect(-72,-104,130,100,'#a8713f',12)
    for j in range(3):
        P(f'M-60 {-76+j*30}h106','none','#8a5830',6)
        for i in range(4):
            a,b=-52+i*31,-82+j*30;circ(a,b,12,'#57b85c',3);circ(a+4,b+2,5,'#f0503f',0)
    P('M66 6v-74M42 -44h48','none',INK,12);P('M66 6v-74M42 -44h48','none','#c99a5c',5);rect(52,-54,28,34,'#5b9be6',5,3);circ(66,-68,13,'#ffe0b0',3);poly([(46,-76),(58,-94),(74,-94),(86,-76)],'#ffd24a',3);end()
def green(x,y): grp(x,y,1.05);poly([(-84,0),(-84,-52),(-42,-92),(42,-92),(84,-52),(84,0)],'#d8f6f4');[circ(a,-16,14,'#57b85c',3) for a in(-60,-30,30,60)];[circ(a+4,-14,5,'#f0503f',0) for a in(-60,-30,30,60)];P('M-84 -52h168M-42 -92v92M0 -92v92M42 -92v92','none','#ffffff',6);P('M-84 0v-52l42 -40h84l42 40v52z','none',INK,4);rect(-13,-38,26,38,'#ffffff',2,3);end()
def station(x,y): grp(x,y,1);house(66,46,'#fff0d2','#e8503f');circ(0,-60,13,'#ffffff',3);P('M0 -67v7h6','none',INK,3);door(0,18,28);end()
def train(x,y):
    grp(x,y,1)
    for a in(0,62): rect(a,-40,54,32,'#e8503f',5);[rect(a+6+k*16,-34,11,12,'#fff0d2',2,3) for k in range(3)];circ(a+13,-6,7,INK,0);circ(a+41,-6,7,INK,0)
    rect(-50,-34,44,26,'#e8503f',6);rect(-26,-56,24,48,'#c93c33',4);rect(-44,-54,11,22,INK,2,2);circ(-38,-6,8,INK,0);circ(-14,-6,8,INK,0);[circ(a,b,r,'#ffffff',3) for a,b,r in[(-38,-68,8),(-22,-80,11)]];end()
def mill(x,y): grp(x,y,.95);poly([(-26,0),(-16,-76),(16,-76),(26,0)],'#fff6e6');poly([(-20,-76),(0,-98),(20,-76)],'#e8503f');door(0,16,26);[add(f'<g transform="rotate({a} 0 -72)"><rect x="-7" y="-126" width="15" height="48" fill="#ffffff" stroke="{INK}" stroke-width="3.5"/></g>') for a in(35,125,215,305)];circ(0,-72,6,'#e8503f',3);end()
def sheep(x,y): grp(x,y,.9);P('M-14 0v-10M12 0v-10','none',INK,7);P('M-26 -12a12 12 0 0 1 4 -20a14 14 0 0 1 24 -6a13 13 0 0 1 22 10a10 10 0 0 1 -4 16z','#ffffff');rect(-36,-30,17,18,INK,6);end()
def ferris(x,y):
    grp(x,y,1.12);P('M-52 0L0 -112L52 0','none',INK,15);P('M-52 0L0 -112L52 0','none','#fff0dc',8);circ(0,-112,82,'none',13);circ(0,-112,82,'none',6,'#f0708a')
    for k in range(8):
        a=k*math.pi/4;u,v=math.cos(a)*82,math.sin(a)*82;P(f'M0 -112L{u:.1f} {v-112:.1f}','none','#f0708a',4);rect(u-13,v-122,26,24,['#ffcf4a','#7cc4e8','#8fd67a','#c9a8ef'][k%4],8,4)
    circ(0,-112,13,'#ffffff');end()
def gym(x,y): grp(x,y,1);rect(-54,-62,108,62,'#3f7fe0',4);rect(-60,-74,120,14,'#ffcf4a',3);P('M-26 -92h52','none',INK,12);P('M-26 -92h52','none','#ffffff',5);[rect(a,-106,14,28,'#5a5f8a',4) for a in(-40,26)];text(0,-34,'GYM',26,'#ffffff','middle',800);door(0,24,26,'#2f5aa8');end()
def track(x,y): circ(x,y,58,'none',22,INK,26);circ(x,y,58,'#b9e39a',15,'#f2895f',26);circ(x,y,58,'none',2,'#ffffff',26)
def sleep(x,y): grp(x,y,1.08);rect(-62,-44,74,44,'#efe9ff');poly([(-74,-44),(-50,-76),(0,-76),(24,-44)],'#8f78d8');rect(12,-98,40,98,'#f7f3ff');poly([(4,-98),(32,-150),(60,-98)],'#8f78d8');circ(32,-72,13,'#ffffff',3);P('M32 -80v8h6','none',INK,3);rect(-50,-34,18,18,'#ffe38a',2,3);door(-12,18,30,'#6a55b0');P('M32 -164a17 17 0 1 0 17 22a14 14 0 0 1 -17 -22z','#ffd84a');text(78,-110,'z',30,'#6a55b0');text(98,-136,'z',40,'#6a55b0');end()
def food(x,y):
    grp(x,y,1.05);P('M-122 -46h92q-4 46 -46 46q-42 0 -46 -46z','#5b9be6');P('M-118 -48q6 -34 42 -34q38 0 44 34z','#ffffff');circ(-88,-62,8,'#f0503f',3);circ(-64,-66,8,'#8fd67a',3);P('M-46 -76l30 -38M-58 -80l26 -40','none',INK,8);P('M-46 -76l30 -38M-58 -80l26 -40','none','#c99a5c',4)
    P('M-14 0v-52q-16 -26 12 -34h44q28 8 12 34v52z','#f2b867');rect(8,-28,24,28,'#8a5a3c',4,3);rect(-4,-62,48,18,'#ffe9c4',5,3)
    poly([(74,0),(74,-62),(88,-84),(116,-84),(130,-62),(130,0)],'#ffffff');rect(74,-42,56,20,'#5b9be6',0,3);end()
def metro(x,y): grp(x,y,.95);rect(-34,-30,68,30,'#5a5470',4);[P(f'M-24 {-24+k*8}h48','none','#cdb79c',4) for k in range(3)];rect(-44,-66,88,14,'#e8503f',4);P('M-36 -52v22M36 -52v22','none',INK,6);circ(0,-82,15,'#f0503f',4);P('M-8 -94h16','none','#4fae5c',7);end()
def stop(x,y): grp(x,y,1);rect(-62,-14,124,16,'#efe0c6',5);P('M-40 -14v-34M40 -14v-34','none',INK,6);rect(-54,-62,108,18,'#e8503f',6);P('M-40 -53h80','none','#fff0d2',5);end()
def tunnel(x,y): grp(x,y,1);poly([(-78,0),(-62,-52),(-34,-64),(-14,-104),(34,-98),(56,-58),(64,0)],'#e8925f');poly([(-34,-64),(-14,-104),(34,-98),(44,-80),(12,-76),(-6,-58)],'#ffbe7a');P('M6 0v-30q0 -24 26 -24q26 0 26 24v30z','#ffd9a8');P('M15 0v-28q0 -17 17 -17q17 0 17 17v28z',INK,INK,2);end()
def light(x,y): grp(x,y,1.15);add('<path d="M0 -128L-170 -176L-170 -96Z" fill="#fff3a8" opacity=".75"/>');poly([(-26,0),(-17,-104),(17,-104),(26,0)],'#ffffff');poly([(-24,-24),(-21,-54),(21,-54),(24,-24)],'#ee4f4a',3);poly([(-19,-78),(-17,-104),(17,-104),(19,-78)],'#ee4f4a',3);rect(-25,-112,50,10,INK,3,2);rect(-13,-138,26,26,'#ffe066',2);poly([(-20,-138),(0,-160),(20,-138)],'#ee4f4a');door(0,16,20);end()
def hut(x,y,roof,s=1): grp(x,y,s);house(60,36,'#fff3dc',roof);door(0,16,26);end()
def tiki(x,y): grp(x,y,1);rect(-26,-36,52,36,'#c98b55');poly([(-46,-34),(0,-76),(46,-34)],'#e9bd5c');P('M-24 -42l10 -12M0 -40v-20M24 -42l-10 -12','none','#b98a3a',4);door(0,16,24);end()
def surf(x,y): grp(x,y,1);P('M-60 16q4 -46 44 -42q-16 8 -8 24q30 18 76 10l0 10h-112z','#7fd4f2');P('M-56 10q8 -34 38 -34','none','#ffffff',7);end()

cave(410,335);cabin(505,565);tentfire(618,742);[(P(f'M716 {730+a}h52','none',INK,18),P(f'M716 {730+a}h52','none','#c98b55',10)) for a in(-12,0,12)];spring(855,628);theatre(640,968)
mesa(408,1278);elephant(605,1215,.8);fall(190,1545);kayak(330,1552);[(P(f'M{430+a} 1462v58','none',INK,20),P(f'M{430+a} 1462v58','none','#c98b55',12)) for a in(-14,0,14)]
field(1005,1145);green(1460,1170);tomato(1190,1600,1);mill(1410,1590);sheep(1010,1500);sheep(1050,1545);station(1240,1336);train(1390,1352);tunnel(598,1130)
gym(1080,1850);sleep(460,2010);ferris(790,2180);food(1100,2105);stop(832,1845)

# ---------- 站点 ----------
def node(x,y,c='#ffcf3f'): rect(x-23,y-15,46,30,ROAD,15,0);rect(x-17,y-11,34,22,c,11,4)
NODES=[(415,347),(490,580),(845,642),(640,985),(440,1298),(430,1562),(1015,1163),(1460,1190),(1240,1350),(460,2032),(1080,1868),(1110,2130)]
for x,y in NODES: node(x,y)
node(790,2197,'#f0503f')
grp(530,752,1);poly([(math.cos(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13),math.sin(-math.pi/2+k*math.pi/5)*(27 if k%2==0 else 13)) for k in range(10)],'#ffd93b');end()

# ---------- 名牌 ----------
def tag(x,y,t,sub=None,c='#ffffff',s=31):
    w=max(sum(s if ord(q)>255 else s*.6 for q in t),sum(20 if ord(q)>255 else 12 for q in sub or ''))+34;h=78 if sub else 50
    add(f'<rect x="{x-w/2+3:.0f}" y="{y+5}" width="{w:.0f}" height="{h}" rx="15" fill="{INK}" opacity=".35"/>');rect(x-w/2,y,round(w),h,c,15,4);text(x,y+36,t,s,INK,'middle',700)
    if sub: text(x,y+64,sub,20,'#7d6f8c','middle',500)
tag(410,366,'焦虑应对');tag(470,600,'CBT综合');tag(640,764,'情绪EBP');tag(860,662,'自我关怀');tag(640,1005,'人际沟通')
tag(390,1318,'有效努力','备考 · 学术研究 · 职业发展 · 通用');tag(430,1580,'优势探索')
tag(1010,1182,'拖延改善·基础');tag(1460,1210,'拖延改善·进阶');tag(1240,1376,'番茄列车')
tag(455,2052,'睡眠EBP');tag(1080,1886,'健康生活');tag(1110,2150,'饮食EBP');tag(790,2217,'生活锚点Live')
# 地块名
def big(x,y,t,c,s=62): add(f'<text x="{x}" y="{y}" font-size="{s}" font-weight="800" text-anchor="middle" fill="#ffffff" stroke="{c}" stroke-width="16" stroke-linejoin="round" paint-order="stroke" letter-spacing="4">{t}</text>')
big(865,315,'情绪森林','#23754a');big(275,1135,'发展峡谷','#b8532f');big(1310,1045,'番茄平原','#4d8a2c');big(980,2435,'好生活之城','#1f857b')
end()

# ---------- 正念海岛：缩小，放右上角的海里，离森林的自我关怀最近；三座岛按 \\ 方向排（用户定的，和海岛地块里的方位不同） ----------
def dots(d): P(d,'none','#ffffff',7,'stroke-dasharray="1 19"')
dots('M1040 645Q1190 745 1345 685');dots('M1338 578L1372 606');dots('M1562 708L1622 752')
def isle(k,X,Y,s,fn):
    ps=ISLES[k];cx=sum(p[0] for p in ps)/len(ps);cy=sum(p[1] for p in ps)/len(ps)
    add(f'<g transform="translate({X} {Y}) scale({s}) translate({-cx:.1f} {-cy:.1f})">')
    for w,c in [(84,'#74c3ea'),(40,'#9adcf2')]: P(path([(x,y+18) for x,y in ps],30),c,c,w)
    cliff(ps,36,'#d9a85f');P(path(ps,14),'#ffe6a3',INK,5);fn();end()
def _main():
    P(path([(1290,510),(1370,485),(1440,490),(1470,540),(1440,580),(1300,575)],30),'#8edb74','#8edb74',1)
    add('<g transform="translate(1375 578) scale(-1 1)">');light(0,0);end();palm(1275,592,.8);node(1375,600,'#f0503f')
def _up(): hut(1175,778,'#4f9f9a',1.15);node(1175,800)
def _down(): tiki(1425,275);node(1425,297)
isle('down',1680,800,.6,_down);isle('main',1460,660,.66,_main);isle('up',1270,540,.6,_up)
tag(1680,864,'正念专项·下',s=25);tag(1470,752,'经典正念Live',s=25);tag(1270,604,'正念专项·上',s=25)
big(1490,490,'正念海岛','#1c6ca8',54)
for x,y,k in [(1850,640,1),(150,480,1),(1810,1440,1),(1500,2200,1.1),(160,2020,.9),(1780,2640,1),(420,2760,1)]: cloud(x,y,k)

# ---------- 标题、图例 ----------
add(f'<text x="1160" y="270" font-size="140" font-weight="900" fill="#ffffff" stroke="{INK}" stroke-width="24" stroke-linejoin="round" paint-order="stroke" letter-spacing="10">暂停星球</text>')
LX,LY=0,0
grp(304,3060,.95)
rect(LX-10,LY-8,1480,100,'#fff8e8',20,4)
x=LX+20;y=LY+42
poly([(x+20+math.cos(-math.pi/2+k*math.pi/5)*(22 if k%2==0 else 10),y+math.sin(-math.pi/2+k*math.pi/5)*(22 if k%2==0 else 10)) for k in range(10)],'#ffd93b',3);text(x+54,y+10,'起点',28,INK,'start')
node(x+185,y);text(x+216,y+10,'训练营分区',28,INK,'start');node(x+410,y,'#f0503f');text(x+441,y+10,'Live',28,INK,'start')
line([(x+545,y),(x+605,y)],'#c79a5c',17);line([(x+545,y),(x+605,y)],ROAD,11);text(x+624,y+10,'小路',28,INK,'start')
rail([(x+735,y),(x+800,y)]);text(x+824,y+10,'列车',28,INK,'start')
rect(x+935,y-14,54,28,INK,8,4);text(x+1006,y+10,'列车洞口',28,INK,'start')
rect(x+1196,y-20,92,40,'#4fa6dc',12,3);line([(x+1212,y),(x+1275,y)],'#ffffff',8,0,'stroke-dasharray="1 20"');text(x+1302,y+10,'坐船',28,INK,'start')

end()
def save(name,w,h,items):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="\'PingFang SC\',\'Hiragino Sans GB\',sans-serif">'+'\n'.join(items)+'</svg>'
    out=os.path.join(ROOT,'docs/地块草图/'+name);open(out+'.svg','w').write(svg)
    chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    if os.path.exists(chrome): subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={w},{h}',f'--screenshot={out}.png','file://'+out+'.svg'],check=True,capture_output=True,timeout=60)
if __name__=='__main__': save('暂停星球_竖版地图',W,H,O)
