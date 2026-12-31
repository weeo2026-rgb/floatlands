"""
竖版地图「手绘大地」新风格试样（无文字）：情绪森林高地 → 断崖 → 发展峡谷（左岸沙漠岩台，对岸热带雨林）。
雨林内容照游戏里的地块（src/biomes/desert-plan.js）：望天树、椰子树、芭蕉、水豚、金刚鹦鹉、雾里的牛轭湖、青苔瀑布崖。
第一版试样在 make_land_sample.py，没动。
思路：地形是主角，成片铺开、有疏有密；地标很小，藏在里面；线是手绘的、会断；颜色很少。
做法：一张高度格子图，从北往南一行行画（南边的高东西自然挡住北边），所有点过同一个扰动函数，线条就像手画的。
运行：python3 tools/make_land_handdrawn.py   输出 docs/地块草图/手绘大地_森林到峡谷.svg/.png
"""
import math,random,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=48; NC,NR=39,57; W,H=2250,3300; OX,OY=188,262
R=random.Random(11); O=[]
INK='#2a2f3c'
def hsh(*a):
    n=0
    for v in a: n=(n*374761393+int(v)*668265263+1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffffff)/0xffffff
def noise(x,y,s=0):
    i,j=math.floor(x),math.floor(y);u,v=x-i,y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    a,b,c,d=(hsh(i+p,j+q,s) for p,q in((0,0),(1,0),(0,1),(1,1)));return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v
def warp(p,k=1):
    x,y=p;return (x+k*((noise(x/46,y/46,1)-.5)*9+(noise(x/11,y/11,2)-.5)*2.6),y+k*((noise(x/46,y/46,3)-.5)*9+(noise(x/11,y/11,4)-.5)*2.6))
def dens(pts,st=9,close=False):
    q=[];P=pts+[pts[0]] if close else pts
    for a,b in zip(P,P[1:]):
        n=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/st));q+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    return q if close else q+[P[-1]]
def d_(p): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in p)
def raw(s): O.append(s)
def fill(pts,c,op=1,k=1,w=.9): raw(f'<path d="{d_([warp(p,k) for p in dens(pts,12,True)])}Z" fill="{c}"'+(f' stroke="{c}" stroke-width="{w}"' if op==1 else f' opacity="{op}"')+'/>')
def ink(pts,w=2,c=INK,op=.85,brk=.0,k=1):       # 手绘线：粗细会变，两头收尖，偶尔断开
    p=[warp(q,k) for q in dens(pts,7)]
    if brk:
        out=[];cur=[]
        for q in p:
            if R.random()<brk: out.append(cur);cur=[]
            else: cur.append(q)
        for s in out+[cur]:
            if len(s)>1: _rib(s,w,c,op)
    else: _rib(p,w,c,op)
def _rib(p,w,c,op):
    n=len(p);A=[];B=[]
    for i,(x,y) in enumerate(p):
        a,b=p[max(0,i-1)],p[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
        t=w*.5*(.55+.8*noise(x/17,y/17,7))*(min(1,(i+.6)/2.2)*min(1,(n-i-.4)/2.2))
        A.append((x-dy/l*t,y+dx/l*t));B.append((x+dy/l*t,y-dx/l*t))
    raw(f'<path d="{d_(A+B[::-1])}Z" fill="{c}" opacity="{op}"/>')
def arc(x,y,rx,ry,a0=180,a1=360,n=8): return [(x+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),y+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def ell(x,y,rx,ry,c,op=1): fill(arc(x,y,rx,ry,0,345,14),c,op,.7)

# ---------- 颜色：少而准，红只留给人和人造物 ----------
GR=['#b3df52','#aad94c','#9fd146']; SA=['#ffdc85','#ffd578','#fbcb6b']; JG=['#7fd65a','#73cd54','#67c24f']
CAN='#23986c';CAN2='#1b8763';CDK='#105a4c';CMID='#187559';WATER='#5fd6dc';SNOW='#ffffff';ROCK='#a29a98'
JC='#3cb962';JC2='#2fab5b';JDK='#14694a';JMID='#229056'
FACE='#ee8a4c';FACE2='#d9713e';MTOP='#ffe3a0';SEA='#35b0d2'

# ---------- 地形 ----------
LANDR=[(0,1,14,24),(2,4,8,27),(5,8,5,27),(9,12,2,29),(13,17,1,32),(18,21,2,32),(22,27,1,34),(28,33,0,37),(34,41,2,38),(42,46,2,38),(47,50,5,37),(51,53,9,36),(54,56,14,32)]
def land(c,r): return any(a<=r<=b and p<=c<=q for a,b,p,q in LANDR)
def seg(p,q,c,r):
    dx,dy=q[0]-p[0],q[1]-p[1];t=max(0,min(1,((c-p[0])*dx+(r-p[1])*dy)/(dx*dx+dy*dy or 1)));return math.hypot(c-p[0]-t*dx,r-p[1]-t*dy)
def near(pl,c,r): return min(seg(a,b,c,r) for a,b in zip(pl,pl[1:]))
RIV=[(20.5,-1),(19.5,4),(23.5,8.5),(21.5,12.5),(24.6,17.5),(26.8,21),(25,24),(25,29),(21,32),(20.5,36),(24,39.5),(23.5,45),(27,49),(26.5,58)]
TR=[(33.5,29),(33.5,37.4),(28.6,38.6),(28.8,42.4),(34.6,43.4),(34.4,47.6),(30.5,48.6),(27,49.4)]
OX_=[(30.6,51),(33,51.4)]
def cliffrow(c): return 25 if 23<=c<=28 else 24+round(noise(c/3.6,3,23)*4.4)
UP=88
TRAIL=[(8.4,7.4),(8,10),(9.8,14.6),(13,16.6),(16.5,18.6),(21,17.4),(25,17.6),(27,16.4),(28.4,14.6)]
TRAIL2=[(16.5,18.6),(18.6,20.4),(17.4,23)]
CLEAR=[(8,8.2,2.6,1.5),(9.5,13.8,2.5,1.7),(17,18.6,5.2,3.2),(28,12.6,2.8,2.8),(17.5,23,6,3),(7.5,23.8,6.6,2.6),(31.5,23,3.6,2),(28.5,21.5,2.6,3),(14.8,5.6,1.1,.8),(25,4,1.8,1.6)]
water=set();G={};M={};CV={}
for r in range(NR):
    for c in range(NC):
        if not land(c,r): continue
        up=r<=cliffrow(c);G[c,r]=UP if up else 0;M[c,r]='grass' if up else 'sand'
        if near(RIV,c,r)<.93: water.add((c,r));M[c,r]='water'
# 峡谷：按“起伏场”切出几级台地，边线自然咬开；左边一座主岩台，右边只留两处低的，中间大片空
JL=lambda c,r: r>30.5+noise(c/3,r/3,51)*3.4 and c>=22 and not(r<34 and c<24)
for c,r in list(G):
    if G[c,r] or M[c,r]=='water': continue
    side=min(RIV[5:],key=lambda p:abs(p[1]-r))[0]
    rx=next(a[0]+(b[0]-a[0])*(r-a[1])/((b[1]-a[1]) or 1) for a,b in zip(RIV,RIV[1:]) if a[1]<=r<=b[1])
    if (c>rx and JL(c,r)) or (c>rx-5.5+noise(c/2,r/2,52)*4 and r>49): M[c,r]='jg'
# 青苔崖：瀑布从这里落下来
for r in range(32,36):
    for c in range(30,39):
        if (c,r) in G and not((c,r) in((30,32),(30,35),(31,35),(38,35))): G[c,r]=96 if 32<=c<=36 else 58;M[c,r]='moss'
for c,r in list(G):
    if r>=32 and (near(TR,c,r)<.95 or near(OX_,c,r)<1.0) and not(r<36 and abs(c-33.5)>.6): M[c,r]='water';water.add((c,r))
for (c,r) in [k for k in G if M[k]=='jg' and sum((k[0]+i,k[1]+j) in water for i,j in((0,1),(0,-1),(1,0),(-1,0)))>=3]: M[c,r]='water';water.add((c,r))
BARS=[(30.7,41.2,1.6,.9),(32.4,46.2,1.5,.9)]
for c,r in list(G):
    if M[c,r]=='jg' and any(((c-a)/p)**2+((r-b)/q)**2<1 for a,b,p,q in BARS): M[c,r]='bar'
def bump(c,r,a,b,p,q): return max(0,1-math.hypot((c-a)/p,(r-b)/q))
F0={}
for c,r in G:
    if M[c,r]!='sand': continue
    F0[c,r]=max(1.12*bump(c,r,5.5,33.2,11,7.6),.5*bump(c,r,9,49.5,7,3.6))+.2*(noise(c/2.6,r/2.2,33)-.5)+.12*(noise(c/1.1,r/1.1,34)-.5)
LV={k:sum(v>t for t in(.27,.45,.63,.8)) for k,v in F0.items()}
for _ in range(2):
    LV={(c,r):sorted(LV.get((c+i,r+j),v) for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)))[2] for (c,r),v in LV.items()}
for k,v in LV.items():
    if v and near([(18.5,25),(18.5,33),(17.5,37),(17.5,44),(19,57)],*k)>1.6: G[k]=(0,40,96,150,216)[v];M[k]='mesa'
for k,h in{(13,45):30}.items():
    if k not in water: G[k]=h;M[k]='mesa'
# 洞穴的石包
for c,r,h in[(6,6,44),(7,6,78),(8,6,92),(9,6,58),(7,5,92),(8,5,70),(10,6,30)]: G[c,r]=UP+h;M[c,r]='rock0'
PEAKS=[(3.2,22.6,.8),(5.2,23.4,1.25),(7.6,22.5,1.0),(8.9,24.1,1.7),(11.6,23.2,1.05),(6.6,25.0,.8),(12.9,24.5,.7),(2.6,24.4,.95),(32.6,23.2,.75),(31.2,24.2,.55)]
# 树冠：密林是一整片，边缘被空地、河、小路咬开
def free(c,r):
    if M.get((c,r))!='grass': return False
    return all(((c-a)/p)**2+((r-b)/q)**2>1.05+.5*(noise(c/2.1,r/2.1,9)-.5) for a,b,p,q in CLEAR) and near(RIV,c,r)>1.7+noise(c/3,r/3,12)*1.6
T=set((c,r) for c,r in G if free(c,r) and noise(c/6.5,r/6.5,14)+.3*(1-r/26)+(.13 if c<18 else -.02)>.47)
for _ in range(2):
    nb=lambda c,r: sum((c+i,r+j) in T or not land(c+i,r+j) for i in(-1,0,1) for j in(-1,0,1) if i or j)
    T={(c,r) for c,r in G if free(c,r) and nb(c,r)>=(4 if (c,r) in T else 6)}
JCLR=[(26.6,34.6,3.2,1.5),(26.4,41,1.3,2.6),(27.6,54,2,1.3),(33,39.8,1.8,1.2),(36.1,36.6,1.6,1.1),(28,32,2.1,1.7)]
TJ={(c,r) for c,r in G if (M[c,r]=='jg' and near(TR,c,r)>1.4 and near(RIV,c,r)>1.35 and near(OX_,c,r)>1.35 and noise(c/2.6,r/2.6,53)>.2 or M[c,r]=='moss' and abs(c-33.5)>1.6) and all(((c-a)/p)**2+((r-b)/q)**2>1 for a,b,p,q in JCLR)}
for _ in range(2):
    nb=lambda c,r: sum((c+i,r+j) in TJ for i in(-1,0,1) for j in(-1,0,1) if i or j)
    TJ={k for k in TJ if nb(*k)>=2 and not(k[1]<34.5 and hsh(*k)<.3)}
T|=TJ
for c,r in T:
    deep=all((c+i,r+j) in T or not land(c+i,r+j) for i in(-2,-1,0,1,2) for j in(-2,-1,0,1,2));CV[c,r]=74 if deep else 46
def top(c,r): return G[c,r]+CV.get((c,r),0) if (c,r) in G else -78
def X(c): return OX+c*S
def Y(r): return OY+r*S
objs={r:[] for r in range(-1,NR+1)}
def put(c,r,fn,*a,**k): objs[max(0,min(NR-1,int(r)))].append((r,c,fn,a,k))

# ---------- 小东西（脚底 x,y） ----------
def sh(x,y,w,h=5): ell(x+w*.55,y+1,w,h,INK,.17)
def stick(x,y,h,w,c): raw(f'<path d="M{x:.1f} {y:.1f}v{-h:.1f}" stroke="{c}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
def tree(x,y,s=1,kind=0,c=None):
    c=c or [CAN,'#2ea873','#45b066'][int(hsh(x,y)*3)];sh(x,y,12*s)
    stick(x,y,14*s,3.6*s,'#4a382c')
    if kind: b=[(x-11*s,y-9*s),(x-7*s,y-22*s),(x,y-46*s),(x+7*s,y-22*s),(x+11*s,y-9*s),(x,y-6*s)]
    else: b=arc(x,y-25*s,12*s,18*s,100,440,12)
    fill(b,c,1,.6);fill([(x+2*s,y-(42 if kind else 40)*s),(x+(7 if kind else 11)*s,y-26*s),(x+10*s,y-11*s),(x+1*s,y-8*s),(x+5*s,y-24*s)],CDK,.42,.6)
    ink(b[2:]+b[:2] if kind else b,1.7,INK,.8,.05,.6)
def bush(x,y,s=1): sh(x,y,8*s,3);fill(arc(x,y,10*s,11*s),CMID,1,.6);ink(arc(x,y,10*s,11*s),1.5,INK,.75,.08,.6)
def tuft(x,y,c=INK,op=.42):
    for i in range(1+int(hsh(x,y,2)*3)): ink(arc(x+i*9,y+hsh(x,i)*5,4,3.6,190,340,4),1.2,c,op,0,.4)
def stone(x,y,s=1,c='#c9b79c'): sh(x,y,9*s,3);fill([(x-9*s,y),(x-7*s,y-9*s),(x+1*s,y-13*s),(x+8*s,y-8*s),(x+10*s,y)],c,1,.5);fill([(x+1*s,y-13*s),(x+8*s,y-8*s),(x+10*s,y),(x+3*s,y)],'#8f7f70',.6,.5);ink([(x-9*s,y),(x-7*s,y-9*s),(x+1*s,y-13*s),(x+8*s,y-8*s),(x+10*s,y),(x-9*s,y)],1.4,INK,.75,.05,.5)
def cactus(x,y,s=1):
    sh(x,y,8*s,3)
    for w,c in((8.5,INK),(5.5,'#4fb06a')):
        for p in([(x,y),(x,y-32*s)],[(x,y-12*s),(x-10*s,y-13*s),(x-10*s,y-23*s)],[(x,y-16*s),(x+9*s,y-17*s),(x+9*s,y-27*s)]): raw(f'<path d="{d_(p)}" fill="none" stroke="{c}" stroke-width="{w*s}" stroke-linecap="round" stroke-linejoin="round"/>')
def smoke(x,y,n=7,s=1,drift=1):
    raw('<g opacity=".82">')
    for j in range(n*2): i=j/2;ell(x+drift*(i**1.45)*3.4*s+math.sin(i*1.3)*3,y-i*12*s,(3.6+i*1.5)*s*(1 if j<n*1.5 else .75),(3.6+i*1.2)*s*(1 if j<n*1.5 else .75),'#fbf6e6')
    raw('</g>')
def brain(x,y,s=1):                             # 主角：很小，但全图唯一的粉
    sh(x,y,8*s,3);stick(x-3.4*s,y+1,7*s,2.4*s,'#7a2f4a');stick(x+3.4*s,y+1,7*s,2.4*s,'#7a2f4a')
    b=arc(x,y-12*s,10*s,9*s,0,345,14);fill(b,'#ff93ad',1,.3);ink(b+[b[0]],1.6,'#7a2f4a',.95,0,.3);ink([(x,y-20*s),(x-2*s,y-14*s),(x+1*s,y-9*s)],1.4,'#a8505f',.9,0,.3);ink(arc(x-5*s,y-13*s,3*s,3*s,200,380,4),1.2,'#a8505f',.8,0,.3);ink(arc(x+5*s,y-14*s,3*s,3*s,170,340,4),1.2,'#a8505f',.8,0,.3)
def cabin(x,y):
    sh(x+6,y,34,8);fill([(x-26,y),(x+26,y),(x+26,y-22),(x-26,y-22)],'#e0aa6c');fill([(x+4,y),(x+26,y),(x+26,y-22),(x+4,y-22)],'#bf8855',.5)
    for h in(7,14): ink([(x-26,y-h),(x+26,y-h)],1,INK,.4,.12)
    fill([(x-34,y-20),(x+34,y-20),(x+24,y-48),(x-24,y-48)],'#f4533c');fill([(x-34,y-20),(x+34,y-20),(x+32,y-26),(x-32,y-26)],'#c93c30',.7)
    ink([(x-34,y-20),(x-24,y-48),(x+24,y-48),(x+34,y-20),(x-34,y-20)],2.2);ink([(x-26,y-20),(x-26,y),(x+26,y),(x+26,y-20)],2);fill([(x-9,y),(x+2,y),(x+2,y-14),(x-9,y-14)],'#4b342b');fill([(x+10,y-6),(x+19,y-6),(x+19,y-14),(x+10,y-14)],'#ffdf87')
    fill([(x+10,y-40),(x+19,y-40),(x+19,y-60),(x+10,y-60)],'#8d7a70');ink([(x+10,y-40),(x+10,y-60),(x+19,y-60),(x+19,y-40)],1.6);smoke(x+15,y-66,8,1)
    for i in range(5): stone(x-58+i*2,y+8-i*7,.45) if i%2 else None
def tent(x,y):
    raw(f'<radialGradient id="fg"><stop offset="0" stop-color="#ffd778" stop-opacity=".55"/><stop offset="1" stop-color="#ffd778" stop-opacity="0"/></radialGradient><ellipse cx="{x+46}" cy="{y+2}" rx="64" ry="30" fill="url(#fg)"/>')
    sh(x+4,y,28,7);fill([(x-26,y),(x-4,y-40),(x+26,y)],'#ffab4a');fill([(x-4,y-40),(x+18,y-46),(x+42,y-8),(x+26,y)],'#e47e36');fill([(x-11,y),(x-4,y-30),(x+7,y)],'#46302c');ink([(x-27,y+1),(x-4,y-42),(x+27,y+1)],2.2);ink([(x-4,y-42),(x+18,y-47),(x+43,y-8),(x+26,y)],2)
    fx=x+62;ink([(fx-11,y+3),(fx+11,y-2)],4,'#5a3f30',1);ink([(fx-11,y-2),(fx+11,y+3)],4,'#5a3f30',1);fill([(fx-7,y-2),(fx-3,y-12),(fx+1,y-23),(fx+5,y-11),(fx+7,y-3)],'#ee6b35',1,.4);fill([(fx-3,y-2),(fx+1,y-12),(fx+4,y-3)],'#ffd76a',1,.4)
    ink([(fx+22,y+9),(fx+40,y+6)],6,'#6d4c39',1)
def spring(x,y):
    ell(x,y-6,52,25,'#d8d0bc');b=arc(x,y-7,42,18,0,350,20);ell(x,y-7,42,18,'#7be4e4');ell(x-10,y-10,20,7,'#d3f8f2',.9);ink(b,2.2,INK,.8,.06)
    for i in range(13):
        a=i*2*math.pi/13;stone(x+math.cos(a)*49,y-2+math.sin(a)*23,.55+.35*hsh(i,3))
    ell(x+12,y-7,13,4,'#d3f8f2');fill(arc(x+12,y-7,8,9),'#ff93ad',1,.3);ink(arc(x+12,y-7,8,9),1.5,'#7a2f4a',.9,0,.3)
    for i,(a,n) in enumerate([(-24,8),(-2,10),(22,7)]): smoke(x+a,y-24,n,.8,.7)
def stage(x,y):
    sh(x+4,y,48,8);fill([(x-46,y),(x+46,y),(x+46,y-10),(x-46,y-10)],'#a87950');fill([(x-46,y-10),(x+46,y-10),(x+40,y-20),(x-40,y-20)],'#dcb784');ink([(x-46,y-10),(x-46,y),(x+46,y),(x+46,y-10),(x-46,y-10)],1.8)
    fill([(x-36,y-14),(x+36,y-14),(x+36,y-50),(x-36,y-50)],'#3d2b38');fill([(x-36,y-14),(x-20,y-14),(x-28,y-50),(x-36,y-50)],'#e0483c');fill([(x+36,y-14),(x+20,y-14),(x+28,y-50),(x+36,y-50)],'#e0483c')
    fill([(x-46,y-48),(x+46,y-48),(x+32,y-74),(x-32,y-74)],'#ffc94a');fill([(x-46,y-48),(x+46,y-48),(x+43,y-54),(x-43,y-54)],'#d99a30',.8);ink([(x-46,y-48),(x-32,y-74),(x+32,y-74),(x+46,y-48),(x-46,y-48)],2.2);ink([(x-36,y-48),(x-36,y-14)],2);ink([(x+36,y-48),(x+36,y-14)],2)
    for i in range(3): ink([(x-34+i*26,y+22),(x-18+i*26,y+22)],5,'#7a5641',1)
def peak(x,y,s=1,volc=0):
    f=lambda a:[(x+u*s,y+v*s) for u,v in a];q=lambda i:(hsh(x,y,i)-.5)*9
    A,B=('#dc8250','#ad5a3c') if volc else ('#b3b2c4','#7d7d9c');T=[(-5,-84),(7,-83)] if volc else [(q(1),-104+q(2))]
    ell(x+26*s,y+1,50*s,8*s,INK,.17);L=[(-52,2),(-36,-24+q(3)),(-27,-42),(-15,-68+q(4))];Rr=[(14,-74+q(5)),(24,-48),(39,-26+q(6)),(54,2)]
    rid=[(T[-1][0]+2,-70),(-3,-48+q(7)),(9,-26),(3,3)]
    fill(f(L+T+rid),A,1,.7);fill(f([T[-1]]+Rr+rid[::-1]),B,1,.7)
    if volc: ell(x+1*s,y-84*s,7*s,3*s,'#f0a04b');ink(f([(3,-83),(6,-66),(3,-55)]),4*s,'#f0a04b',1);smoke(x+2*s,y-92*s,6,.8,1)
    else: fill(f([(-15,-68+q(4))]+T+[(14,-74+q(5)),(17,-62),(10,-66),(6,-54),(0,-64),(-7,-52),(-11,-60),(-20,-56)]),SNOW,1,.5);fill(f([T[0],(14,-74+q(5)),(17,-62),(10,-66),(6,-54),(2,-70)]),'#d3e4f3',1,.5)
    ink(f(L+T+Rr),2.3,INK,.85,.02,.7);ink(f(rid),1.5,INK,.5,.06,.7);ink(f([(-26,-22),(-20,-10)]),1.4,INK,.45,0,.7);ink(f([(24,-30),(30,-14)]),1.4,INK,.45,0,.7)
def flag(x,y): ink([(x,y),(x+1,y-62)],3,INK,1,0,.3);fill([(x+2,y-62),(x+36,y-52),(x+2,y-40)],'#f4533c',1,.6);ink([(x+2,y-62),(x+36,y-52),(x+2,y-40)],1.8,INK,.9,0,.6)
def elephant(x,y,s=1):
    f=lambda a:[(x+u*s,y+v*s) for u,v in a];sh(x,y,26*s,5);c='#a4abc0'
    for u in(-17,-8,8,15): ink(f([(u,0),(u,-14)]),8*s,'#858ca6',1,0,.3)
    b=f([(-26,-12),(-27,-28),(-16,-39),(4,-40),(14,-44),(27,-41),(31,-30),(33,-14),(38,-6),(33,-3),(27,-10),(23,-20),(14,-16),(-10,-11)]);fill(b,c,1,.3);ink(b+[b[0]],1.8,INK,.85,.03,.3)
    e=f([(6,-38),(0,-28),(5,-17),(14,-21),(15,-34)]);fill(e,'#c6cbda',1,.3);ink(e,1.5,INK,.8,0,.3);ink(f([(-27,-27),(-32,-16)]),1.8,INK,.8,0,.3);ell(x+22*s,y-33*s,1.6,1.8,INK)
def kayak(x,y,s=1): fill([(x-26*s,y-4*s),(x,y+4*s),(x+26*s,y-5*s),(x,y-9*s)],'#ffc13b',1,.4);ink([(x-26*s,y-4*s),(x,y+5*s),(x+26*s,y-5*s)],2,INK,.85,0,.4);fill(arc(x,y-4*s,8*s,11*s),'#ff93ad',1,.3);ink(arc(x,y-4*s,8*s,11*s),1.5,'#7a2f4a',.9,0,.3);ink([(x-20*s,y-20*s),(x+18*s,y+3*s)],2.4,'#5a3f30',1,0,.3);ink([(x+8*s,y+12*s),(x+40*s,y+9*s)],1.4,'#ffffff',.8);ink([(x-44*s,y+7*s),(x-14*s,y+11*s)],1.4,'#ffffff',.8)
def bridge(x,y,w):
    ell(x,y+12,w*.5,6,INK,.2);n=int(w/10)
    for i in range(n): u=x-w/2+i*w/(n-1);v=y-8*math.sin(math.pi*i/(n-1));fill([(u-4,v-13),(u+4,v-13),(u+4,v+11),(u-4,v+11)],['#c08a5b','#b27c50'][i%2],1,.4)
    for o in(-13,11): ink([(x-w/2+i*w/8,y+o-9-8*math.sin(math.pi*i/8)) for i in range(9)],2.4,INK,.9)
def train(x,y):
    for i,o in enumerate((-64,-32,0)):
        v=y+o;c='#f4533c' if i==2 else '#e0483c';fill([(x-13,v),(x+13,v),(x+13,v-15),(x-13,v-15)],'#b03330',1,.3);fill([(x-13,v-15),(x+13,v-15),(x+12,v-34),(x-12,v-34)],c,1,.3);ink([(x-13,v),(x+13,v),(x+13,v-15),(x+12,v-34),(x-12,v-34),(x-13,v-15),(x-13,v)],1.8,INK,.9,0,.3);ink([(x-13,v-15),(x+13,v-15)],1.3)
    ell(x,y-8,4.5,4.5,'#ffe08a');fill([(x-4,y-26),(x+4,y-26),(x+4,y-40),(x-4,y-40)],INK,1,.3);smoke(x+2,y-48,9,.95,1.2)
def tunnel(x,y):
    fill([(x-30,y),(x-30,y-34)]+arc(x,y-34,30,26)+[(x+30,y)],'#e7d5b0');fill([(x-20,y),(x-20,y-32)]+arc(x,y-32,20,18)+[(x+20,y)],'#241f25');ink([(x-30,y),(x-30,y-34)]+arc(x,y-34,30,26)+[(x+30,y)],2.2)
    for a in range(200,350,28): p,q=math.radians(a),1;ink([(x+21*math.cos(p),y-33+19*math.sin(p)),(x+29*math.cos(p),y-34+25*math.sin(p))],1.2,INK,.6)
def cave(x,y): fill([(x-27,y),(x-25,y-26),(x-10,y-42),(x+11,y-40),(x+25,y-24),(x+28,y)],'#1e2027');ink([(x-27,y),(x-25,y-26),(x-10,y-42),(x+11,y-40),(x+25,y-24),(x+28,y)],2.2);[ink([(x+a,y-40),(x+a-2,y-40+b)],2.6,'#4d8a5f',1) for a,b in((-12,20),(-3,12),(8,24),(15,12))]
def eyes(x,y): ell(x-4,y,2.4,3,'#ffe48a');ell(x+5,y,2.4,3,'#ffe48a')
def birds(x,y):
    for i,(a,b) in enumerate([(0,0),(-26,14),(-50,30),(24,16),(46,36),(-76,42),(70,50)]):
        s=1-.05*i;ink([(x+a-9*s,y+b-4*s),(x+a-3*s,y+b-6*s),(x+a,y+b),(x+a+4*s,y+b-6*s),(x+a+10*s,y+b-3*s)],2.8,'#fbf6e6',1,0,.2)

def leaf(x,y,a,l,w,c,edge=1):
    ca,sa=math.cos(a),math.sin(a);f=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca+(u/l)**2*l*.32);b=[f(0,0),f(l*.3,-w),f(l*.7,-w*.8),f(l,0),f(l*.7,w*.8),f(l*.3,w)]
    fill(b,c,1,.3);ink(b+[b[0]],1.3,INK,.75,.02,.3);ink([f(l*.1,0),f(l*.85,0)],1,INK,.35,0,.3) if edge else None
def palm(x,y,s=1,d=1):
    sh(x,y,16*s,4);t=(x+9*s*d,y-52*s);p=[(x,y),(x-1*d,y-20*s),(x+3*s*d,y-38*s),t]
    for w,c in((8*s,INK),(5.2*s,'#c08a55')): raw(f'<path d="{d_(p)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
    for i,a in enumerate((-2.5,-.65,-1.6,2.85,.3,2.2,.95)): leaf(t[0],t[1],a,30*s,6*s,['#2f9d58','#48bd66','#56c96b'][i%3],0)
    ell(t[0]-3,t[1]+5,3.4*s,3.6*s,'#8a5638');ell(t[0]+4,t[1]+6,3.4*s,3.6*s,'#8a5638')
def banana(x,y,s=1):
    sh(x,y,14*s,4)
    for i,a in enumerate((-2.75,-.4,-2.2,-.95,-1.57)): leaf(x,y-4*s,a,30*s,6.5*s,['#4fc25c','#7ddb62','#5fcd5f'][i%3])
def giant(x,y,s=1):
    sh(x+6,y,40*s,8);f=lambda a:[(x+u*s,y+v*s) for u,v in a];t=f([(-20,3),(-9,-16),(-8,-92),(9,-92),(9,-18),(23,3),(6,-4),(1,4),(-6,-4)])
    fill(t,'#a97650',1,.5);fill(f([(3,-92),(9,-92),(9,-18),(23,3),(6,-4),(4,-20)]),'#7d5140',.8,.5);ink(t+[t[0]],2,INK,.85,.02,.5)
    for a,b in((-46,30),(-30,46),(34,40),(50,24)): ink(f([(a,-96),(a+2,-96+b)]),3*s,'#2f9d58',1,0,.5)
    for cx,cy,rx,ry,c in((-26,-104,40,24,'#239653'),(30,-106,42,25,'#1f8d50'),(2,-122,50,29,'#37b45f')):
        b=arc(x+cx*s,y+cy*s,rx*s,ry*s,0,345,18);fill(b,c,1,1.1);ink(b+[b[0]],2,INK,.8,.04,1.1)
    fill(arc(x-6*s,y-131*s,34*s,14*s,0,345,14),'#6bd66f',1,1.1)
    for u,v in((-34,-104),(18,-112),(38,-104),(-4,-116)): ink(arc(x+u*s,y+v*s,8*s,6*s,190,350,5),1.5,JDK,.7)
def capy(x,y,s=1,d=1):
    f=lambda a:[(x+u*s*d,y+v*s) for u,v in a];sh(x,y,17*s,4)
    for u in(-11,-4,6,11): stick(x+u*s*d,y,6*s,3.4*s,'#7c4f34')
    b=f([(-16,-5),(-16,-16),(-6,-21),(6,-20),(10,-26),(22,-25),(25,-17),(21,-13),(13,-11),(12,-4)]);fill(b,'#c28552',1,.3);ink(b+[b[0]],1.6,INK,.85,.02,.3);ell(x+16*s*d,y-21*s,1.4,1.6,INK);ell(x+9*s*d,y-26*s,2.4*s,2.4*s,'#9c6440')
def macaw(x,y,c,s=1,d=1):                       # 从上往下看，张着翅膀飞过河面
    t=.6*d;ca,sa=math.cos(t),math.sin(t);f=lambda a:[(x+(u*ca-v*sa)*s,y+(u*sa+v*ca)*s) for u,v in a]
    ell(x+16,y+58,20*s,4*s,INK,.16);a2,a3=('#ffd43b','#2f7fe8') if c!='#2f8cf0' else ('#5fc4ff','#ffd43b')
    q=f([(-3,6),(0,36),(4,6)]);fill(q,c,1,.2);ink(q,1.3,INK,.8,0,.2)
    for m in(-1,1):
        w=[(2,-7),(16,-14),(30,-9),(37,4),(25,3),(13,5),(2,5)];g=lambda a:f([(u*m,v) for u,v in a])
        fill(g(w),c,1,.2);fill(g([(17,-13),(30,-9),(37,4),(25,3),(15,4)]),a2,1,.2);fill(g([(26,-10),(30,-9),(37,4),(27,2)]),a3,1,.2);ink(g(w+[w[0]]),1.5,INK,.85,0,.2)
    b=arc(0,-2,5.5,12,0,345,12);fill(f(b),c,1,.2);ink(f(b+[b[0]]),1.5,INK,.85,0,.2);fill(f([(-3,-13),(0,-19),(3,-13)]),'#fff4da',1,.2)
def pad(x,y,fl=0):
    ell(x,y+8,10,5.5,'#5fce62');ink([(x,y+8),(x+9,y+5)],1.3,INK,.5,0,.2)
    if fl:
        for a in(-2.4,-1.57,-.7): leaf(x-1,y+7,a,10,3,'#ff9fc0',0)
def log(x,y):
    a=[(x-52,y-8),(x+48,y-22),(x+52,y-8),(x-48,y+7)];ell(x,y+10,50,6,INK,.16);fill(a,'#a26a45');fill([(x-52,y-8),(x+48,y-22),(x+49,y-17),(x-51,y-2)],'#5fc05a');ell(x+50,y-15,5.5,7.5,'#e2b07a');ink(a+[a[0]],2,INK,.85,.02)
def mist(x,y):
    y-=58
    raw('<g opacity=".78">')
    for a,b,rx,ry in((-74,-4,40,16),(-36,-18,50,21),(20,-22,56,23),(70,-10,46,18),(0,2,64,16),(48,10,40,11),(-44,14,38,10)): ell(x+a,y+b,rx,ry,'#f4fffb')
    raw('</g>');[ink(arc(x+a,y+b,18,7,190,340,6),1.8,'#9fd9cf',.9) for a,b in((-40,-20),(24,-26),(64,-10),(-8,0))]
def dwelling(x,y):
    for a,b,w in((-20,0,24),(6,0,22),(-10,-18,24)): fill([(x+a,y+b),(x+a+w,y+b),(x+a+w,y+b-19),(x+a,y+b-19)],'#ffb871');ink([(x+a,y+b),(x+a,y+b-19),(x+a+w,y+b-19),(x+a+w,y+b),(x+a,y+b)],1.7);fill([(x+a+8,y+b),(x+a+15,y+b),(x+a+15,y+b-11),(x+a+8,y+b-11)],'#5a3540')
def pillar(x,y,s=1):
    sh(x,y,16*s,5)
    for a,b,w,h,c in((0,0,24,14,'#e07b45'),(2,-13,17,16,'#f0935a'),(-1,-28,27,11,'#d86f3e'),(1,-38,16,12,'#f29a5e')): q=[(x+(a-w/2)*s,y+b*s),(x+(a+w/2)*s,y+b*s),(x+(a+w/2)*s,y+(b-h)*s),(x+(a-w/2)*s,y+(b-h)*s)];fill(q,c,1,.5);ink(q+[q[0]],1.7,INK,.8,.02,.5)
# ---------- 地面上的线：小路、铁轨、脚印，按行切开放进去 ----------
def smooth(pl,k=3):
    for _ in range(k): pl=[pl[0]]+[q for a,b in zip(pl,pl[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[pl[-1]]
    return pl
gl={r:[] for r in range(NR)}
def onground(pl,fn,st):
    q=dens([(a*S,b*S) for a,b in smooth(pl)],st)
    for i,(a,b) in enumerate(zip(q,q[1:])):
        c,r=a[0]/S,a[1]/S;ci,ri=int(c),int(r)
        if (ci,ri) in G and M[ci,ri]!='water': g=G[ci,ri];gl[ri].append((fn,(OX+a[0],OY+a[1]-g),(OX+b[0],OY+b[1]-g),i))
def trail(a,b,i): _rib([warp(a),warp(((a[0]+b[0])/2,(a[1]+b[1])/2)),warp(b)],21,'#f3df9c',1) if hsh(i,44)>.1 else None
def rail(a,b,i):
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l,dx/l
    if i%2==0: raw(f'<path d="M{a[0]-nx*11:.1f} {a[1]-ny*11:.1f}L{a[0]+nx*11:.1f} {a[1]+ny*11:.1f}" stroke="#8a5d42" stroke-width="4" stroke-linecap="round"/>')
    for s in(-6,6): raw(f'<path d="M{a[0]+nx*s:.1f} {a[1]+ny*s:.1f}L{b[0]+nx*s:.1f} {b[1]+ny*s:.1f}" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>')
def foot(a,b,i): ell(a[0]+(4 if i%2 else -4),a[1]+(3 if i%2 else -3),3.4,2.2,'#a8703f',.7)
onground(TRAIL,trail,10);onground(TRAIL2,trail,10)
rt=18.5;rr=cliffrow(18)+1
onground([(rt,rr),(rt,30),(rt,33),(17,37),(17.5,44),(19,50),(19,57)],rail,7)
onground([(1.2,43.5),(5,42.4),(9,43.6),(11.4,43.1)],foot,13)

# ---------- 放东西 ----------
put(8.45,7.02,cave);put(9.9,14.2,cabin);put(15.4,18.9,tent);put(28.3,14.0,spring);put(16.6,23.9,stage)
k=max((k for k in G if M[k]=='mesa' and k[0]<12),key=lambda k:(G[k],k[1],-abs(k[0]-6)));put(k[0]+.5,k[1]+.6,flag)
for c,r,z in PEAKS: put(c,r,peak,z)
put(28.3,11.75,peak,.66,1)
put(rt,rr+.02,tunnel);put(rt+.02,31.9,train);put(25.05,17.95,bridge,140);put(20.4,3.4,kayak)
put(20.4,21.3,brain,1.15);put(12.3,43.2,elephant,1);put(14.0,43.45,elephant,.6);put(15.9,24.45,brain,.75);put(16.9,24.55,brain,.75)
for c,r,s in[(14.3,52.2,1),(28.2,30.2,.8),(35.6,29.6,.95),(12.2,40.4,.75),(4.6,46.2,.8),(21.6,43.2,.7)]: put(c,r,cactus,s)
put(27.6,44.9,brain,.01) if 0 else None
for c,r,z in[(37.6,39.4,1),(31.6,36.9,.0),(29.7,46.0,.95),(37.2,46.4,.95),(26.6,46.6,.85),(35.6,51.2,1.05),(29.6,54.9,1)]:
    if z: put(c,r,giant,z)
for c,r,z,d in[(25.6,34.1,1,1),(29.2,33.0,.9,-1),(23.2,34.6,.85,-1),(27.6,36.9,1,1),(25.6,41.4,.95,-1),(33.6,40.7,.85,1),(28.6,51.4,.85,1),(24.6,30.6,.8,1),(35.8,31.4,.8,1)]: put(c,r,palm,z,d)
for c,r,z in[(26.4,36.3,.9),(30.8,37.9,.8),(27.4,43.6,.95),(33.4,41.9,.9),(36.4,43.4,.85),(29.2,46.4,.95),(32.4,49.9,.9),(35.4,49.4,.85),(25.4,52.4,.9),(29.4,52.6,.85),(35.2,38.4,.9),(24.6,37.4,.8),(26.6,39.2,.75)]: put(c,r,banana,z)
put(31.0,41.35,capy,1);put(31.9,41.6,capy,.7,-1);put(32.6,46.35,capy,.85,-1);put(32.4,53.02,mist)
put(28.4,40.4,macaw,'#f4433a',1.15);put(32.6,42.6,macaw,'#2f8cf0',.95,-1);put(33.6,45.4,log)
put(26.2,35.0,brain,1.05);put(28.7,30.9,pillar,.0) if 0 else put(27.4,31.4,pillar,1);put(28.5,31.7,pillar,.7)
put(35.8,36.02,dwelling)
for c,r,f in[(29.0,40.2,1),(29.3,41.9,0),(33.3,43.6,1),(34.8,46.0,0),(31.4,48.9,1),(24.2,44.0,0),(26.9,53.5,1),(20.9,35.0,0)]: put(c,r,pad,f)
done=[(9.9,14.2),(15.8,18.9),(28.3,13.7),(16.6,23.9),(20.4,21.3),(8.4,7.4),(25,18)]+[(c,r) for c,r,z in PEAKS]+[(28.3,11.8),(27.3,11.6)]
for _ in range(5200):
    c,r=R.uniform(0,NC),R.uniform(0,NR);k=(int(c),int(r))
    if k not in G or M[k]!='grass' or k in T or any(abs(c-a)<1.9 and -1.9<r-b<1.5 for a,b in done): continue
    if near(TRAIL,c,r)<.55 or near(TRAIL2,c,r)<.55 or near(RIV,c-.5,r-.5)<1.35: continue
    dt=min((math.hypot(c-.5-a,r-.5-b) for a,b in T if abs(a-c)<5 and abs(b-r)<5),default=9)
    if R.random()<(.85*math.exp(-(dt-.7)*.5) if noise(c/2.4,r/2.4,18)>.42 else .05*math.exp(-dt*.5))+.004: put(c,r,tree,R.uniform(.72,1.05),int(noise(c/3,r/3,17)>.52));done.append((c,r)) if 0 else None
# 稀疏化：树不要叠得太挤
for r in objs:
    keep=[]
    for o in sorted(objs[r],key=lambda t:hsh(t[0]*99,t[1]*99)):
        if o[2] is tree and any(q[2] is tree and abs(q[1]-o[1])<.5 and abs(q[0]-o[0])<.42 for q in keep): continue
        keep.append(o)
    objs[r]=keep
put(29.6,20.2,tree,1.15,0,'#ff8b3d')
for _ in range(46):
    c,r=R.uniform(0,NC),R.uniform(27,NR);k=(int(c),int(r))
    if k in G and M[k]=='sand' and near([(18.5,25),(18.5,33),(17,37),(17.5,44),(19,50),(19,57)],c,r)>1.4 and not(0<c<17 and 42<r<44.4): put(c,r,stone,R.uniform(.45,1.1),'#efb06f')

# ---------- 开画 ----------
raw(f'<rect width="{W}" height="{H}" fill="{SEA}"/>')
# 海：只有贴岸的浅水和几道浪
def slab(off,dy,c,op=1):
    for a,b,p,q in LANDR: x0,x1,y0,y1=X(p)-off,X(q+1)+off,Y(a)-(UP if a<26 else 0)-off*.7,Y(b+1)+dy+off*.7;raw(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="{off*.8}" fill="{c}"/>')
slab(58,98,'#53c3dc');slab(27,90,'#86dde2')
for _ in range(34):
    x,y=R.uniform(20,W-90),R.uniform(20,H-30);c,r=(x-OX)/S,(y-OY+60)/S
    if any(land(int(c)+i,int(r)+j) for i in range(-1,3) for j in range(-3,3)): continue
    ink([(x,y),(x+R.uniform(24,60),y-1)],2.4,'#c9f3f5',.9)
def scal(x0,x1,y,up,c,line=True,n=4):              # 树冠的波浪边
    st=(x1-x0)/n
    for i in range(n):
        x=x0+st*(i+.5);h=(5+7*hsh(x,y,6))*(1 if up else .9);a=arc(x,y,st*.56,h) if up else arc(x,y,st*.56,h,180,0)
        fill(a,c)
        if line: ink(a,1.7,INK,.72,.05)
def strata(x0,x1,yt,yb,h,base,dark,seed=0):
    fill([(x0,yt),(x1,yt),(x1,yb),(x0,yb)],base)
    z=(int(h//15))*15
    while z>h-(yb-yt)+3:
        yy=yt+(h-z);b=int(z//15)
        if b%3==0 and yy+7<yb: fill([(x0,yy),(x1,yy),(x1,yy+7),(x0,yy+7)],dark)
        if yy>yt+4 and hsh(x0,z,8)<.62: ink([(x0+hsh(x0,z)*14,yy),(x1-hsh(z,x0)*16,yy+1)],1.3,'#6e3b28',.6)
        z-=15
    if hsh(x0,yt,9)<.4: xx=x0+S*hsh(x0,yb,3);ink([(xx,yt+3),(xx+3,yt+min(yb-yt-4,26))],1.4,'#6e3b28',.65)
for r in range(NR):
    row=[c for c in range(NC) if (c,r) in G]
    for c in row:                                 # 顶面
        g=G[c,r];m=M[c,r];x,y=X(c),Y(r)-g;t=noise(c/4.2,r/4.2,40);n3=0 if t>.6 else 1 if t>.38 else 2
        if m=='water':
            fill([(x,y+9),(x+S,y+9),(x+S,y+S+9),(x,y+S+9)],WATER)
            if (c,r-1) in G and (c,r-1) not in water and top(c,r-1)<=g+2: fill([(x,y-1),(x+S,y-1),(x+S,y+10),(x,y+10)],'#a8733c' if g else '#d97b42');ink([(x,y),(x+S,y)],1.8);ink([(x,y+10),(x+S,y+10)],1.4,'#e9f7ef',.8,.1)
            for d,xx in((-1,x),(1,x+S)):
                if (c+d,r) in G and (c+d,r) not in water: ink([(xx,y+4),(xx,y+S+4)],2,INK,.75,.04);ink([(xx-d*6,y+8),(xx-d*6,y+S+8)],1.6,'#dff2ea',.75,.12)
            if hsh(c,r,50)<.4: ink([(x+8,y+28),(x+8+20*hsh(c,r),y+30)],1.8,'#d9f0ea',.85)
        else:
            col={'grass':GR[n3],'sand':SA[n3],'mesa':MTOP,'jg':JG[n3],'bar':'#ffeab0','moss':'#5cc15a','rock0':'#b7b5c6','volc':'#c98357'}.get(m) or (SNOW if g>=UP+100 else '#b9b1ac')
            if (c,r) not in T: fill([(x,y),(x+S,y),(x+S,y+S),(x,y+S)],col)
            if m in('grass','sand','jg') and (c,r) not in T:
                if hsh(c,r,60)<.42: ink([(x+4,y+S-1),(x+S-6,y+S-1)],1.1,INK,.2,.12)
                if hsh(c,r,61)<.42: ink([(x+S-1,y+5),(x+S-1,y+S-7)],1.1,INK,.2,.12)
                if (m=='grass' and noise(c/3,r/3,62)>.5 and hsh(c,r,63)<.6) or (m=='jg' and hsh(c,r,63)<.7) or (m=='sand' and r>27 and c>24 and hsh(c,r,63)<.5): tuft(x+6+28*hsh(c,r,64),y+10+30*hsh(c,r,65))
                if m=='jg' and hsh(c,r,67)<.16: ell(x+12+22*hsh(c,r,68),y+14+22*hsh(c,r,69),2.8,2.4,['#ff7fa6','#ffffff','#ffd43b'][int(hsh(c,r,6)*3)])
                if m=='sand' and hsh(c,r,63)<.13: ink([(x+4,y+24),(x+18,y+20),(x+34,y+23)],1.4,'#a8703f',.6)
            elif m=='mesa' and hsh(c,r,66)<.3: ink([(x+10,y+18),(x+18,y+25),(x+16,y+36)],1.3,'#a8703f',.7)
        # 影子：西边、北边高的东西落下来
        if (c,r) not in T:
            dw=top(c-1,r)-g if (c-1,r) in G else 0
            if dw>12: w=min(S,8+dw*.3);fill([(x,y),(x+w,y+4),(x+w,y+S),(x,y+S)],'#1c4a78',.22)
            if (c,r-1) in G and top(c,r-1)-g>12: fill([(x,y-1),(x+S,y-1),(x+S,y+11),(x,y+11)],'#1c4a78',.22)
    for fn,a,b,i in gl[r]:
        if (int((a[0]-OX)/S),r) not in T: fn(a,b,i)
    for c in row:                                 # 树冠顶面、立面、边线
        g=G[c,r];m=M[c,r];h=top(c,r);x,y=X(c),Y(r);sg=G.get((c,r+1),-78);st=top(c,r+1) if (c,r+1) in G else -78
        if (c,r) in T:
            yt=y-h;t=noise(c/5,r/5,41);J=(c,r) in TJ;cc=(JC if t>.45 else JC2) if J else CAN if t>.45 else CAN2;DK_,MD_=(JDK,JMID) if J else (CDK,CMID);nn=3 if J else 4
            fill([(x,yt),(x+S,yt),(x+S,yt+S),(x,yt+S)],cc)
            if top(c,r-1)<h-6 : scal(x,x+S,yt+1,1,cc,True,nn)
            for d,xx in((-1,x),(1,x+S)):
                if top(c+d,r)<h-6:
                    for i in range(3): yy=yt+S*(i+.5)/3;a=arc(xx,yy,5+4*hsh(xx,yy),S/5.4,90 if d<0 else -90,270 if d<0 else 90);fill(a,cc);ink(a,1.7,INK,.72,.05)
            for i in range(3):
                if hsh(c,r,70+i)<.5: u,v=x+S*hsh(c,r,80+i),yt+S*hsh(c,r,90+i);ink(arc(u,v,6+3*hsh(u,v),5,185,355,5),1.5,CDK,.75)
            if J and hsh(c,r,95)<.16: b=arc(x+24,yt+26,17,13,0,345,14);fill(b,'#5fd070');ink(b+[b[0]],1.6,JDK,.8,.05)
            if J and hsh(c,r,94)<.1: ell(x+16,yt+20,3.2,2.8,'#ff7fa6');ell(x+24,yt+25,2.8,2.4,'#ffb3cb')
            if not J and hsh(c,r,99)<.055: tree(x+24,yt+34,.95,1,'#35ae78')
            if not J and hsh(c,r,98)<.07: ell(x+22,yt+20,10,8,'#4cba7a',.9);ink(arc(x+22,yt+21,10,9),1.4,CDK,.8)
            if (c,r+1) not in T or st<h-6:
                fb=y+S-(max(g,st) if (c,r+1) in T else g);ft=yt+S
                fill([(x,ft),(x+S,ft),(x+S,fb),(x,fb)],DK_)
                for i in range(4):
                    u=x+6+i*12;q=hsh(u,r,71);fill(arc(u,ft+(fb-ft)*.42,7,(fb-ft)*(.36+.14*q),0,340,10),MD_ if q>.35 else DK_,1,.5)
                    if (c,r+1) not in T: ink([(u,fb-1),(u,fb-13)],3,'#5b4636',1)
                scal(x,x+S,ft-1,0,cc,True,nn)
                if hsh(c,r,97)<.045 and (c,r+1) not in T: eyes(x+26,fb-19)
        if sg<g-3 or (c,r+1) not in G:            # 崖壁
            yt=y+S-g;yb=y+S-sg
            if m=='water':
                if (c,r+1) in water:
                    fill([(x,yt+9),(x+S,yt+9),(x+S,yb+9),(x,yb+9)],'#a9f0ee')
                    for i in range(5): u=x+5+i*10;ink([(u,yt+8+8*hsh(u,1)),(u,yb-4-20*hsh(u,2))],3,'#ffffff',.95)
                    for i in range(4): put(c+.12+.25*i,r+1.02,lambda x,y:[ell(x+(hsh(x,j)-.5)*22,y+12+j*7,(8+7*hsh(x,j,2))*(1-.2*j),(5+3*hsh(j,x))*(1-.2*j),'#ffffff') for j in range(3)])
                else: fill([(x,yt+8),(x+S,yt+8),(x+S,yb),(x,yb)],'#8ecdcd');[ink([(x+6+i*12,yt+8),(x+6+i*12,yb-14*hsh(c,i))],3,'#ffffff',.9) for i in range(4)]
            elif m=='moss':
                fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#7a7391');fill([(x+S*.5,yt),(x+S,yt),(x+S,yb),(x+S*.38,yb)],'#696284',.6);scal(x,x+S,yt+1,0,'#4bb255',True,3)
                for i in range(3):
                    if hsh(c,r,i,4)<.6: ink([(x+8+i*15,yt+4),(x+7+i*15,yt+14+34*hsh(c,r,i))],3.2,'#3da455',1)
            elif m in('rock','rock0'):
                fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#8d8ba6');fill([(x+S*.55,yt),(x+S,yt),(x+S,yb),(x+S*.4,yb)],'#77759a',.6)
                if g>=UP+100: [fill([(x+i*16-1,yt-2),(x+i*16+17,yt-2),(x+i*16+8,yt+8+14*hsh(c,r,i))],SNOW) for i in range(3)]
                ink([(x+S*hsh(c,r,12),yt+6),(x+S*hsh(c,r,13),yb-3)],1.4,INK,.5)
            else:
                strata(x,x+S,yt,yb,g+90,FACE if g>0 and (c,r+1) in G else '#d19355',FACE2 if (c,r+1) in G else '#b3743f')
                if m in('grass','jg'): fill([(x,yt-1),(x+S,yt-1),(x+S,yt+9),(x,yt+9)],'#7cc63c');[ink(arc(x+8+i*12,yt+8,6,4+3*hsh(x,i),180,0,4),1.4,INK,.55) for i in range(4)]
            ink([(x,yt),(x+S,yt)],2.2,INK,.85,.03)
            if (c,r+1) in G or 1: ink([(x,yb),(x+S,yb)],2,INK,.7,.05)
        if (c,r) not in T and m!='water':         # 顶面边线
            if G.get((c,r-1),-78)<g-3 and (c,r-1) not in T: ink([(x,y-g),(x+S,y-g)],2,INK,.8,.04)
            for d,xx in((-1,x),(1,x+S)):
                o=G.get((c+d,r),-78)
                if o<g-3: ink([(xx,y-g),(xx,y-g+S+max(0,g-max(sg,o)))],2.1,INK,.8,.03)
    for rr_,c,fn,a,k in sorted(objs[r],key=lambda t:t[0]):
        ci=(max(0,min(NC-1,int(c))),r);g=G.get(ci,0)
        if fn in(tree,stone,cactus,palm,banana,giant) and ci in water: continue
        if fn is giant and ci in T: g+=CV[ci]
        if fn in(palm,banana) and ci in T: continue
        fn(X(0)+c*S,Y(0)+rr_*S-g,*a,**k)
        if fn is giant and ci in T:
            for j in(-20,0,20): b=arc(X(0)+c*S+j,Y(0)+rr_*S-g+5,13,9);fill(b+[(b[-1][0],b[-1][1]+5),(b[0][0],b[0][1]+5)],JC if noise(ci[0]/5,ci[1]/5,41)>.45 else JC2);ink(b,1.6,JDK,.8)
birds(900,540)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'+'\n'.join(O)+'</svg>'
out=os.path.join(ROOT,'docs/地块草图/手绘大地_森林到峡谷');open(out+'.svg','w').write(svg)
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={W},{H}',f'--screenshot={out}.png','file://'+out+'.svg'],check=True,capture_output=True,timeout=120)
print(len(O),len(svg)//1024,'KB')
