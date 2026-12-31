"""
暂停星球 · 竖版总图「手绘大地」风格（无文字）。五块地的位置和旧总图一致，内容照游戏里的地块。
比例按手机竖屏定：整张 1980×4285，缩到 390×844 一屏看全；每个训练营一个放大的地标，每块地留一两处小线索。
单独地块的细密画法见 make_land_handdrawn.py。
运行：python3 tools/make_planet_handdrawn.py   输出 docs/地块草图/暂停星球_手绘大地.svg/.png
"""
import math,random,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=48; C0=-3; NC,NR=37,66; W,H=1980,4285; OX,OY=174,520; IW=1.45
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
    w*=IW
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

PL=['#d3ec5c','#cae552','#c0de49']; TN=['#c3f6e2','#b8f1da','#adebd1']
# ---------- 地形：五块地的位置和定好的总图一致，整张 36×66 格，手机竖屏一屏装下 ----------
LANDR=[(0,1,11,17),(2,4,6,18),(5,7,4,20),(8,10,2,20),(11,14,-1,19),(15,20,-2,20),(21,21,-2,21),(22,23,-2,32),(24,31,-2,34),(32,36,-2,33),(37,39,-2,34),(40,41,-2,32),(42,43,0,27),(44,45,0,25),(46,56,1,25),(57,60,1,24),(61,61,2,24),(62,63,2,23),(64,65,3,12),(64,64,17,22)]
ISLE=[(7,7,26,28),(8,9,25,28),(13,13,26,28),(14,15,25,28),(12,12,32,34),(13,15,31,35),(16,16,32,34)]
def land(c,r): return any(a<=r<=b and p<=c<=q for a,b,p,q in LANDR)
def isle(c,r): return any(a<=r<=b and p<=c<=q for a,b,p,q in ISLE)
def seg(p,q,c,r):
    dx,dy=q[0]-p[0],q[1]-p[1];t=max(0,min(1,((c-p[0])*dx+(r-p[1])*dy)/(dx*dx+dy*dy or 1)));return math.hypot(c-p[0]-t*dx,r-p[1]-t*dy)
def near(pl,c,r): return min(seg(a,b,c,r) for a,b in zip(pl,pl[1:]))
RIV=[(14,-1),(13,4),(15,8.5),(13.6,12.5),(15.4,17),(16.6,20.5),(15.6,24),(15.4,30),(16.4,35),(15.8,41)]
JR=[(2.4,32),(2.4,37.6),(6,38.6),(6.4,35.8),(9.6,35.6),(10.2,39),(15,40.4)]
RAIL=[(12.8,25.3),(12.8,30),(12.8,36),(12.8,43),(14.4,46.4),(17.3,46.4),(19.2,44),(19.2,38),(19.2,35.8),(21.6,33.6),(29.4,33.6),(31.9,35.8),(31.9,40.2)]
TRAIL=[(7.6,6),(8.2,8),(9.4,11.4),(9.2,14),(10.6,17),(14,17.4),(16.4,17.2),(17.4,14.6)];TRAIL2=[(10.6,17),(12.2,19),(12,21.4)]
STREET=[[(16.4,47.6),(16.4,49.4),(7.4,49.6),(6.4,54.2)],[(15.4,49.45),(22.4,49.4)],[(20.6,49.4),(20.6,57.4),(22.6,57.4)],[(6.6,54.4),(8.6,59.7),(20.6,59.7),(20.6,56)]]
UP=84
def cliffrow(c): return 20 if c>=18 else 24 if 11<=c<=17 else 22+round(noise(c/3.2,3,23)*2)
def rx(r): return next((a[0]+(b[0]-a[0])*(r-a[1])/((b[1]-a[1]) or 1) for a,b in zip(RIV,RIV[1:]) if a[1]<=r<=b[1]),16)
water=set();G={};M={};CV={}
for r in range(NR):
    for c in range(C0,NC):
        if isle(c,r): G[c,r]=-44;M[c,r]='bar';continue
        if not land(c,r): continue
        up=r<=cliffrow(c) and c<=21;G[c,r]=UP if up else 0
        if up: m='grass'
        elif r>=43+(1 if noise(c/3,r/3,61)>.62 else 0) and not(r<46 and c<3+(r<45)): m='town'
        elif c>rx(r): m='plains'
        else: m='jg' if r>33.2+noise(c/2.6,3,51)*2.2 else 'sand'
        M[c,r]=m
        if near(RIV,c,r)<.9 and r<42 or ((c-16)/2.1)**2+((r-41.2)/1.25)**2<1: water.add((c,r));M[c,r]='water'
for c,r in [(27,8),(28,8)]: M[c,r]='jg'
# 雨林：青苔瀑布崖和弯河
for r in range(32,35):
    for c in range(-2,6):
        if (c,r) in G and not((c,r) in((5,32),(5,34),(-2,32),(-1,32))): G[c,r]=92;M[c,r]='moss'
for c,r in list(G):
    if r>=32 and c<15 and near(JR,c,r)<.8 and not(r<35 and c!=2): M[c,r]='water';water.add((c,r))
for (c,r) in [k for k in G if M[k]=='jg' and k[1]>30 and sum((k[0]+i,k[1]+j) in water for i,j in((0,1),(0,-1),(1,0),(-1,0)))>=3]: M[c,r]='water';water.add((c,r))
for k in [(7,38),(8,38)]:
    if k not in water: M[k]='bar'
# 峡谷主岩台
F0={(c,r):1.15*max(0,1-math.hypot((c-5)/8.4,(r-28.2)/4.6))+.2*(noise(c/2.6,r/2.2,33)-.5)+.1*(noise(c/1.1,r/1.1,34)-.5) for c,r in G if M[c,r]=='sand'}
LV={k:sum(v>t for t in(.22,.42,.62,.82)) for k,v in F0.items()}
LV={(c,r):sorted(LV.get((c+i,r+j),v) for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)))[2] for (c,r),v in LV.items()}
for k,v in LV.items():
    if v and k[0]<11: G[k]=(0,38,82,128,180)[v];M[k]='mesa'
# 森林里的石洞
for c,r,h in[(5,5,44),(6,5,84),(7,5,96),(8,5,62),(6,4,70),(7,4,96),(9,5,34)]: G[c,r]=UP+h;M[c,r]='rock0'
PEAKS=[(4.6,20.6,1.1),(6.6,21.5,1.75),(9.0,20.9,1.05),(4.9,22.3,.95),(9.2,22.5,.8),(18.9,19.6,.95)]
# 平原：一整块番茄田
for c,r in G:
    if M[c,r]=='plains' and ((c-21.6)/4.3)**2+((r-26)/2.7)**2<1.06+.3*(noise(c/1.7,r/1.7,71)-.5) and c>17: M[c,r]='crop';G[c,r]=12
# 城：同色的联排小屋，围着摩天轮
for c0,c1,r in[(7,10,46),(5,6,47),(2,4,49),(21,24,44),(22,24,51),(2,4,58),(22,24,60),(18,20,62),(13,15,62)]:
    for c in range(c0,c1+1):
        if M.get((c,r))=='town': M[c,r]='hs';G[c,r]=36+(10 if hsh(c0,r,c//2)>.5 else 0)
for c,r in G:
    if M[c,r]=='town' and ((c-5.4)/4.6)**2+((r-53.6)/3.2)**2<1: M[c,r]='night'
    if M[c,r]=='town' and c<13 and r>59-(c%3==0): M[c,r]='park'
for k in [(2,54),(3,54),(2,55),(3,55),(4,55)]: M[k]='water';water.add(k)
# 树冠
CLEAR=[(1.2,17.2,1.9,1.25),(7.2,6.8,2.7,1.5),(9.3,11,2.9,1.9),(10.6,16.6,4,2.5),(17,13,2.6,2.6),(12,20.6,4,2.6),(7,21.6,4.8,2.2),(18.6,18.8,2.4,2.2),(16.2,3,1.2,1.2)]
def free(c,r): return M.get((c,r))=='grass' and near(RIV,c,r)>1.4+noise(c/3,r/3,12)*.9 and all(((c-a)/p)**2+((r-b)/q)**2>1.02+.5*(noise(c/2.1,r/2.1,9)-.5) for a,b,p,q in CLEAR)
T={(c,r) for c,r in G if free(c,r) and noise(c/6.5,r/6.5,14)+(.2 if c<13 else .02)>.34}
nb=lambda A,c,r: sum((c+i,r+j) in A for i in(-1,0,1) for j in(-1,0,1) if i or j)
for _ in range(2): T={(c,r) for c,r in G if free(c,r) and nb(T,c,r)+(1.5 if not land(c-1,r) or not land(c+1,r) else 0)>=(3 if (c,r) in T else 6)}
TJ={(c,r) for c,r in G if (M[c,r]=='jg' and r>30 and near(JR,c,r)>1.25 and near(RIV,c,r)>1.3 and abs(c-12.3)>1.1 and r<43 or M[c,r]=='moss' and abs(c-2)>1) and noise(c/2.6,r/2.6,53)>.2}
TJ={k for k in TJ if not(6<=k[0]<=10 and k[1]<=40) and nb(TJ,*k)>=2 and k not in((4,35),(5,35),(4,34))}
T|=TJ
for c,r in T: CV[c,r]=70 if nb(T,c,r)==8 else 46
def top(c,r): return G[c,r]+CV.get((c,r),0) if (c,r) in G else -78
def X(c): return OX+c*S
def Y(r): return OY+r*S
objs={r:[] for r in range(-1,NR+1)}
def put(c,r,fn,*a,**k): objs[max(0,min(NR-1,int(r)))].append((r,c,fn,a,k))
def big(x,y,fn,k,*a,**kw):                     # 地标统一放大：总图上要在手机上认得出
    global IW
    q=IW;IW=.95;raw(f'<g transform="translate({x*(1-k):.1f} {y*(1-k):.1f}) scale({k})">');fn(x,y,*a,**kw);raw('</g>');IW=q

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
# ---------- 平原、城、海岛的东西 ----------
def sp(x,y):                                    # 相对坐标画一块：填色加描边
    def f(pts,c,w=1.9,o=1,cl=1):
        q=[(x+u,y+v) for u,v in pts];fill(q,c,o,.35)
        if w: ink(q+([q[0]] if cl else []),w,INK,.85,0,.35)
    return f
def box(l,t,r,b): return [(l,b),(r,b),(r,t),(l,t)]
def tomato(x,y):
    f=sp(x,y);ell(x+14,y+2,62,12,INK,.17);f(box(-50,-10,50,2),'#fff4d8');f([(-50,-10),(50,-10),(40,-20),(-40,-20)],'#ffffff')
    b=arc(0,-56,57,45,0,345,24);f(b,'#fb4a38',2.3);fill([(x+u,y+v) for u,v in [(28,-95),(48,-84),(57,-58),(46,-30),(18,-13),(38,-38),(40,-68)]],'#cf3030',.7,.3)
    ink([(x-46,y-70),(x-38,y-84),(x-26,y-92)],6,'#ffc4ae',1,0,.3)
    f([(0,-92),(-30,-108),(-24,-94),(-40,-84),(-18,-84),(-6,-70),(4,-84),(28,-78),(20,-91),(34,-102)],'#3fb35a',1.8);ink([(x,y-94),(x+2,y-106),(x+9,y-113)],5,'#2d8a48',1,0,.3)
def crop(x,y,k):
    ell(x+26,y+34,19,7,'#8f5636',.6);ell(x+24,y+24,19,17,'#2fa85a');ell(x+20,y+19,11,8,'#55c873')
    for u,v in((15,28),(31,19),(29,33)): ell(x+u,y+v,6.2,6.2,'#ff4a36')
def scare(x,y): stick(x,y,44,4,'#9a6a45');stick(x-16,y-28,0,4,INK);ink([(x-18,y-28),(x+18,y-28)],4,'#9a6a45',1);f=sp(x,y);f([(-9,-32),(9,-32),(12,-10),(-12,-10)],'#3f8fe0',1.6);f(arc(0,-39,8,8,0,340,10),'#ffe0ae',1.5);f([(-16,-43),(16,-43),(7,-47),(3,-57),(-3,-57),(-7,-47)],'#ffc53b',1.6)
def green(x,y):
    f=sp(x,y);ell(x+12,y+1,96,9,INK,.16);f(box(-88,-44,88,0),'#d6f8f6')
    for i in range(7): ell(x-72+i*24,y-11,10,11,'#35ae5e');ell(x-75+i*24,y-10,3.6,3.6,'#ff4a36');ell(x-68+i*24,y-16,3.4,3.4,'#ff4a36')
    ell(x+30,y-9,11,8,'#ffffff');ell(x+20,y-10,4,4.6,'#4a4560');f([(-94,-42),(94,-42),(70,-92),(-70,-92)],'#eefdfb',2.2);fill([(x-94,y-42),(x-20,y-42),(x+4,y-92),(x-70,y-92)],'#ffffff',.7,.3)
    for a,b in((-60,-46),(-28,-22),(0,0),(28,22),(60,46)): ink([(x+a,y-42),(x+b,y-92)],1.7,'#8ccfd2',1,0,.3)
    ink([(x-82,y-67),(x+82,y-67)],1.6,'#8ccfd2',1,0,.3)
    for a in(-60,-28,0,28,60): ink([(x+a,y-42),(x+a,y)],1.7,'#8ccfd2',1,0,.3)
    ink([(x-88,y-42),(x-88,y),(x+88,y),(x+88,y-42)],2);f(box(-9,-30,9,0),'#ffffff',1.6);ink([(x,y-30),(x,y)],1.4)
def station(x,y):
    f=sp(x,y);ell(x+10,y,48,6,INK,.17);f(box(-44,-30,44,0),'#fff6e2');f([(-52,-28),(52,-28),(42,-54),(-42,-54)],'#fb4d38',2.2);fill([(x-52,y-28),(x+52,y-28),(x+50,y-34),(x-50,y-34)],'#c93c30',.8,.3)
    f(box(-14,-70,14,-34),'#fff6e2');f([(-20,-68),(20,-68),(0,-92)],'#fb4d38',2);f(arc(0,-54,9,9,0,345,14),'#ffffff',1.7);ink([(x,y-60),(x,y-54),(x+4,y-52)],1.7);f(box(-7,-19,7,0),'#8a5540',1.6)
    for a in(-34,-20,16,30): f(box(a-4,-19,a+5,-8),'#7fd3ee',1.3)
def trainh(x,y):
    f=sp(x,y)
    for a in(4,64): f(box(a,-30,a+54,-7),'#fb4d38');f([(a,-30),(a+54,-30),(a+49,-41),(a+5,-41)],'#ff7c62',1.7);[f(box(a+6+i*16,-26,a+16+i*16,-15),'#fff0bf',1.2) for i in range(3)];[ell(x+a+b,y-5,6,6,INK) for b in(12,42)]
    f(box(-52,-30,-4,-7),'#fb4d38');f(box(-26,-48,-4,-7),'#d93b30');f([(-31,-48),(0,-48),(-4,-57),(-27,-57)],INK,1);f(box(-21,-42,-9,-30),'#fff0bf',1.3);f(box(-46,-44,-36,-30),INK,1);ell(x-41,y-46,8,4,INK);f([(-64,-3),(-52,-14),(-52,-3)],'#ffc53b',1.3);[ell(x+b,y-5,6.4,6.4,INK) for b in(-42,-26,-11)];smoke(x-40,y-52,8,1.1,1.5)
def mill(x,y):
    f=sp(x,y);ell(x+12,y,34,7,INK,.17);f([(-24,0),(-16,-66),(16,-66),(24,0)],'#fffaf0',2);fill([(x+4,y),(x+4,y-66),(x+16,y-66),(x+24,y)],'#d8dcea',.9,.3);f([(-21,-64),(21,-64),(0,-92)],'#fb4d38',2);f(box(-7,-20,7,0),'#8a5540',1.6)
    for a in(25,115,205,295):
        p=math.radians(a);ca,sa=math.cos(p),math.sin(p);g=lambda u,v:(u*ca-v*sa,-70+u*sa+v*ca);ink([(x,y-70),(x+g(56,0)[0],y+g(56,0)[1])],3,'#9a6a45',1,0,.3);f([g(16,2),g(56,2),g(56,16),g(16,14)],'#ffffff',1.6);ink([(x+g(36,2)[0],y+g(36,2)[1]),(x+g(36,15)[0],y+g(36,15)[1])],1.2)
    ell(x,y-70,4.5,4.5,INK)
def sheep(x,y,d=1):
    sh(x,y,16,4)
    for u in(-9,-3,7,12): stick(x+u,y,7,3,INK)
    b=[(x+u,y+v) for u,v in[(-17,-8),(-19,-17),(-11,-24),(-2,-26),(8,-25),(17,-19),(17,-9),(6,-5),(-8,-5)]];fill(b,'#ffffff',1,.5);ink(b+[b[0]],1.7,INK,.85,0,.5);ell(x-18*d,y-17,5.5,6.5,'#4a4560')
def fence(x,y,w,h):
    f=lambda a,b: ink([a,b],2.6,'#fffaf0',1,0,.3)
    for yy in(y-h,y): f((x-w/2,yy-7),(x+w/2,yy-7));f((x-w/2,yy-13),(x+w/2,yy-13));[stick(x-w/2+i*w/5,yy,17,3,'#fffaf0') for i in range(6)]
    for xx in(x-w/2,x+w/2): f((xx,y-h-9),(xx,y-9))
def ferris(x,y):
    f=sp(x,y);R=112;cy=-134;ell(x+20,y+2,92,12,INK,.17);sg='#eafdf6'
    f(box(-64,-8,64,4),'#d3f3e6')
    for i in range(12): a=(i+.5)*math.pi/6;ink([(x,y+cy),(x+math.cos(a)*R,y+cy+math.sin(a)*R)],2.2,'#ff9fb4',1,0,.2)
    for q,w,c in((R,9,INK),(R,5.4,'#ff6f8f'),(R-18,2.6,'#ff6f8f')): raw(f'<circle cx="{x}" cy="{y+cy}" r="{q}" fill="none" stroke="{c}" stroke-width="{w}"/>')
    for w,c in((13,INK),(8,sg)): raw(f'<path d="M{x-48} {y-4}L{x} {y+cy}L{x+48} {y-4}M{x-27} {y-60}h54" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    f(arc(0,cy,11,11,0,345,14),'#ffc53b',2)
    for i in range(12):
        a=(i+.5)*math.pi/6;u,v=math.cos(a)*R,cy+math.sin(a)*R;c=['#ffc53b','#ffffff','#38c3b0'][i%3];f([(u-12,v-3),(u+12,v-3),(u+10,v+11),(u-10,v+11)],c,1.7);f([(u-13,v-3),(u-8,v-13),(u+8,v-13),(u+13,v-3)],'#ff6f8f',1.6)
def sleep(x,y):
    f=sp(x,y);w='#f6f5ff';a='#8c95ee';ell(x+12,y+1,62,8,INK,.17);f(box(10,-86,42,0),w);f([(4,-84),(48,-84),(26,-124)],a,2.1);fill([(x+27,y-122),(x+48,y-84),(x+30,y-84)],'#6a72cc',.6,.3)
    f(box(-52,-34,16,0),w);f([(-60,-32),(20,-32),(8,-62),(-46,-62)],a,2.1);fill([(x-60,y-32),(x+20,y-32),(x+18,y-38),(x-57,y-38)],'#6a72cc',.7,.3)
    f(arc(26,-64,9,9,0,345,14),'#ffffff',1.7);ink([(x+26,y-70),(x+26,y-64),(x+30,y-62)],1.6)
    for u,v in((-40,-22),(-2,-22),(20,-38)): f(box(u,v,u+12,v+12),'#ffe07a',1.3)
    f(box(-22,-22,-10,0),'#6a72cc',1.5);m=arc(26,-140,15,15,50,310,12)+arc(32,-140,11,12,290,70,8);f(m,'#ffd23f',1.7)
def gym(x,y):
    f=sp(x,y);b='#2f8fe6';ell(x+10,y+1,54,7,INK,.17);f(box(-50,-40,50,0),b);f([(-54,-38),(54,-38),(46,-58),(-46,-58)],'#63b3f7',2)
    for u in(-42,-22,24): f(box(u,-30,u+16,-12),'#d5f3ff',1.4)
    f(box(0,-28,17,0),'#1f5fa8',1.6);ink([(x-30,y-68),(x+30,y-68)],6,INK,1,0,.2)
    for u,h,c in((-34,11,INK),(-25,16,'#ffc53b'),(25,16,'#ffc53b'),(34,11,INK)): f(arc(u,-68,6,h,0,340,12),c,1.6)
def food(x,y):
    f=sp(x,y);ell(x+4,y+2,96,8,INK,.17)
    f(box(-92,-24,-28,0),'#fff0cf');f(box(-68,-18,-54,0),'#8a5540',1.5)
    for i in range(6): f([(-96+i*12,-24),(-84+i*12,-24),(-85+i*12,-12),(-95+i*12,-12)],['#fb4d38','#ffffff'][i%2],1.1)
    f([(-104,-52),(-16,-52),(-30,-26),(-46,-20),(-74,-20),(-90,-26)],'#2f8fe6',2.2);f(arc(-60,-53,44,13,0,345,20),'#ffffff',2);ell(x-70,y-55,17,6,'#fff3c9');ell(x-70,y-56,8,4.4,'#ffb927');ell(x-46,y-51,6,3,'#ff5a40');ell(x-36,y-56,5,2.6,'#3fb35a')
    for a,b in(((-50,-58),(-14,-94)),((-44,-56),(-5,-88))): ink([(x+a[0],y+a[1]),(x+b[0],y+b[1])],4,'#b0703f',1,0,.2)
    t='#f7ab4c';f([(-6,0),(-6,-36),(-13,-46),(-9,-60),(8,-66),(32,-66),(49,-60),(53,-46),(46,-36),(46,0)],t,2.1);f([(0,-4),(0,-38),(-5,-47),(-1,-55),(10,-59),(30,-59),(41,-55),(45,-47),(40,-38),(40,-4)],'#ffe2a6',1.3);f(box(12,-22,28,0),'#8a5540',1.5);f(arc(20,-40,8,7,0,345,12),'#ffd23f',1.2)
    f(box(62,-56,98,0),'#ffffff');f(box(62,-38,98,-20),'#2f8fe6',1.5);f([(62,-56),(98,-56),(90,-76),(70,-76)],'#eaf6ff');f(box(70,-86,90,-76),'#2f8fe6',1.5);f(box(74,-14,86,0),'#8a5540',1.4)
def stop(x,y): f=sp(x,y);f(box(-56,-10,56,0),'#fff0cf');stick(x-42,y-9,28,4,INK);stick(x+42,y-9,28,4,INK);f([(-60,-34),(60,-34),(50,-50),(-50,-50)],'#fb4d38',2.1);fill([(x-60,y-34),(x+60,y-34),(x+58,y-38),(x-58,y-38)],'#c93c30',.8,.3);f(box(-20,-18,20,-13),'#b0703f',1.3)
def light(x,y):
    raw(f'<defs><linearGradient id="bm"><stop offset="0" stop-color="#fff6b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff6b8" stop-opacity="0"/></linearGradient></defs><path d="M{x} {y-126}L{x+235} {y-172}L{x+235} {y-84}Z" fill="url(#bm)"/>');f=sp(x,y);ell(x+12,y,34,7,INK,.17);f(box(-30,-8,30,2),'#fff1cf')
    f([(-22,-6),(-14,-104),(14,-104),(22,-6)],'#ffffff',2.1)
    for a,b in((30,56),(80,103)): g=lambda h:22-8*(h-6)/98;f([(-g(a),-a),(-g(b),-b),(g(b),-b),(g(a),-a)],'#fb4d38',1.6)
    fill([(x+5,y-6),(x+4,y-104),(x+14,y-104),(x+22,y-6)],'#51609a',.22,.3);f(box(-21,-112,21,-104),INK,1);f(box(-12,-136,12,-112),'#ffe27a',1.8);f([(-18,-135),(18,-135),(0,-156)],'#fb4d38',2);f(box(-6,-24,6,-6),'#8a5540',1.5)
def hut(x,y): f=sp(x,y);ell(x+8,y+1,38,6,INK,.17);f(box(-34,-6,34,2),'#d99b5e');f([(-28,-6),(28,-6),(0,-66)],'#fffaf0');f([(-36,-6),(-24,-6),(3,-62),(0,-72)],'#1fa6a0');f([(36,-6),(24,-6),(-3,-62),(0,-72)],'#148a88');f(box(-7,-24,7,-6),'#3f6fa0',1.5);f(arc(0,-36,5,5,0,340,10),'#ffe07a',1.3)
def tiki(x,y):
    f=sp(x,y);ell(x+8,y+1,46,7,INK,.17);[stick(x+a,y,34,5,'#a3683f') for a in(-32,32)];f(box(-32,-18,32,0),'#d99b5e');f(box(-36,-22,36,-16),'#fff0cf',1.6);brain(x-4,y-18,.8);f([(-50,-32),(50,-32),(12,-74),(-12,-74)],'#ffc94a',2.2);fill([(x+10,y-72),(x+50,y-32),(x+18,y-32)],'#dd9a2c',.6,.3)
    for a,b in((-30,-6),(-10,-2),(12,3),(32,8)): ink([(x+a,y-34),(x+b,y-66)],1.4,'#a8701f',.8,0,.3)
def umb(x,y,c): ell(x+10,y,18,4,INK,.17);stick(x,y,40,3,'#8a5a40');f=sp(x,y);f([(-25,-34),(-18,-50),(0,-58),(18,-50),(25,-34),(12,-38),(0,-34),(-12,-38)],c,1.8);fill([(x-9,y-36),(x-4,y-56),(x+4,y-56),(x+9,y-36),(x,y-34)],'#ffffff',1,.3)
def board(x,y,c): f=sp(x,y);f([(-6,0),(-10,-26),(0,-54),(10,-26),(6,0)],c,1.8);ink([(x,y-4),(x,y-46)],2.2,'#ffffff',1,0,.2)
def ring(x,y): raw(f'<ellipse cx="{x}" cy="{y}" rx="15" ry="10" fill="none" stroke="#fff" stroke-width="8"/><ellipse cx="{x}" cy="{y}" rx="15" ry="10" fill="none" stroke="#fb4d38" stroke-width="8" stroke-dasharray="10 10"/>');fill(arc(x,y-4,8,9),'#ff93ad',1,.3);ink(arc(x,y-4,8,9),1.5,'#7a2f4a',.9,0,.3)
def sail(x,y): f=sp(x,y);ink([(x-34,y+7),(x+30,y+8)],2,'#ffffff',.9);stick(x,y-4,50,3,'#8a5a40');f([(3,-52),(30,-12),(3,-10)],'#ffffff',1.8);f([(-3,-46),(-22,-12),(-3,-10)],'#ffd9df',1.7);f([(-28,-6),(28,-6),(18,6),(-18,6)],'#e98a48',2)
def balloon(x,y): f=sp(x,y);ell(x+40,y+120,30,7,INK,.13);f([(-8,16),(8,16),(7,28),(-7,28)],'#c98a55',1.7);ink([(x-16,y-6),(x-7,y+16)],1.4);ink([(x+16,y-6),(x+7,y+16)],1.4);f([(-34,-42),(-24,-66),(0,-76),(24,-66),(34,-42),(20,-12),(8,-2),(-8,-2),(-20,-12)],'#ff9a6e',2.1);fill([(x-10,y-74),(x+10,y-74),(x+14,y-42),(x+5,y-3),(x-5,y-3),(x-14,y-42)],'#fff0cf',1,.3);ink([(x-10,y-74),(x-14,y-42),(x-5,y-3)],1.3,INK,.6);ink([(x+10,y-74),(x+14,y-42),(x+5,y-3)],1.3,INK,.6)
def arch(x,y,w):                                # 双子岛之间的跨岛桥
    n=12;h=30;p=[(x-w/2+i*w/n,y-h*math.sin(math.pi*i/n)) for i in range(n+1)];ell(x,y+26,w*.36,7,INK,.15)
    q=[(a,b-9) for a,b in p]+[(a,b+10) for a,b in p[::-1]];fill(q,'#d99b5e',1,.3);ink(q+[q[0]],2)
    for a,b in p[1:-1]: ink([(a,b-8),(a,b+9)],1.3,'#8a5a40',.9,0,.2)
    for o in(-9,10):
        for a,b in p[::2]: stick(a,b+o,15,3,'#c93c30')
        ink([(a,b+o-15) for a,b in p],4.4,'#fb4d38',1,0,.2)
def fog(x,y): mist(x,y+58)

def ramp(x,y):                                  # 列车从地下开出来的坡道口
    f=sp(x,y);f(box(-34,-84,34,4),'#fff0cf',2.2)
    for i,c in enumerate(('#a98a6a','#7f6552','#54453f','#2a2529')): fill([(x-23,y-84+i*20),(x+23,y-84+i*20),(x+23,y-5),(x-23,y-5)],c,1,.2)
    ink([(x-23,y-84),(x-23,y-5),(x+23,y-5),(x+23,y-84)],1.6)
# ---------- 地面上的线：小路、铁轨、脚印，按行切开放进去 ----------
def smooth(pl,k=3):
    for _ in range(k): pl=[pl[0]]+[q for a,b in zip(pl,pl[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[pl[-1]]
    return pl
gl={r:[] for r in range(NR)}
def onground(pl,fn,st):
    q=dens([(a*S,b*S) for a,b in smooth(pl)],st)
    for i,(a,b) in enumerate(zip(q,q[1:])):
        c,r=a[0]/S,a[1]/S;ci,ri=math.floor(c),int(r)
        if (ci,ri) in G and (M[ci,ri]!='water' or fn is rail):
            g=G[ci,ri]
            if M[ci,ri]=='water': gl[ri].append((deck,(OX+a[0],OY+a[1]-g),(OX+b[0],OY+b[1]-g),i))
            gl[ri].append((fn,(OX+a[0],OY+a[1]-g),(OX+b[0],OY+b[1]-g),i))
def trail(a,b,i): _rib([warp(a),warp(((a[0]+b[0])/2,(a[1]+b[1])/2)),warp(b)],20,'#f3df9c',1) if hsh(i,44)>.1 else None
def rail(a,b,i):
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l,dx/l
    if i%2==0: raw(f'<path d="M{a[0]-nx*15:.1f} {a[1]-ny*15:.1f}L{a[0]+nx*15:.1f} {a[1]+ny*15:.1f}" stroke="#8a5d42" stroke-width="6" stroke-linecap="round"/>')
    for s in(-8,8): raw(f'<path d="M{a[0]+nx*s:.1f} {a[1]+ny*s:.1f}L{b[0]+nx*s:.1f} {b[1]+ny*s:.1f}" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>')
def foot(a,b,i): ell(a[0]+(4 if i%2 else -4),a[1]+(3 if i%2 else -3),3.4,2.2,'#a8703f',.7)
def street(a,b,i):
    p,q=warp(a),warp(b);raw(f'<path d="M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" stroke="#fffbe6" stroke-width="30" stroke-linecap="round"/>')
def trail(a,b,i):
    if i%5==4: return
    p,q=warp(a),warp(b);raw(f'<path d="M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" stroke="#f6e6ac" stroke-width="{17+4*hsh(i,3):.1f}" stroke-linecap="round"/>')
def deck(a,b,i): raw(f'<path d="M{a[0]:.1f} {a[1]-1:.1f}L{b[0]:.1f} {b[1]+1:.1f}" stroke="{INK}" stroke-width="47"/><path d="M{a[0]:.1f} {a[1]-1:.1f}L{b[0]:.1f} {b[1]+1:.1f}" stroke="#e3ab6c" stroke-width="42"/>')
# ---------- 摆放 ----------
onground(TRAIL,trail,10);onground(TRAIL2,trail,10)
for s in STREET: onground(s,street,10)
onground(RAIL,rail,9)
onground([(1.4,32.9),(4,32.6),(7.4,33.0)],foot,15) if 0 else None
L=1.75
put(7.5,6.02,big,cave,1.25);put(9.4,11.5,big,cabin,L);put(9.4,16.9,big,tent,1.6);put(17.4,14.3,big,spring,1.45);put(18.3,11.2,peak,1.05,1);put(12.0,22.4,big,stage,1.55)
for c,r,z in PEAKS: put(c,r,peak,z)
k=max((k for k in G if M[k]=='mesa'),key=lambda k:(G[k],k[1],-abs(k[0]-5)));put(k[0]+.5,k[1]+.5,big,flag,1.6)
put(12.8+0,25.02,big,tunnel,1.35);put(15.9,17.75,big,bridge,1.25,130);put(13.4,4.6,big,kayak,1.5)
put(13.4,19.6,brain,1.7) if 0 else put(14.4,21.2,brain,1.6)
put(9.6,32.6,big,elephant,1.55);put(11.55,33.0,big,elephant,.95)
for c,r,s in[(10.9,28.6,1.5),(-1.2,27.4,1.25)]: put(c,r,cactus,s)
# 雨林
for c,r,z in[(-.7,39.2,1.15),(9.3,43.0,1.05),(4.3,42.9,1.3),(.9,44.9,1.1)]: put(c,r,giant,z)
for c,r,z,d in[(4.6,35.8,1.4,1),(8.2,34.6,1.25,-1),(11.0,35.4,1.3,1),(13.9,37.4,1.25,1),(10.6,42.6,1.25,-1)]: put(c,r,palm,z,d)
for c,r,z in[(3.9,37.6,1.3),(8.9,39.6,1.2)]: put(c,r,banana,z)
put(8.0,38.8,big,capy,1.5);put(7.6,36.4,big,macaw,1.6,'#f4433a');put(10.6,37.9,big,kayak,1.35)
# 平原
put(24.3,29.4,big,scare,1.5);put(29.6,29.4,big,green,1.95);put(25.2,33.15,big,station,1.85);put(28.3,33.82,big,trainh,1.35);put(25.3,40.0,big,tomato,1.7);put(29.4,40.2,big,mill,1.5);put(31.9,41.6,big,ramp,1.2)
put(21.7,37.4,big,fence,1.0,150,80);put(21.0,37.0,big,sheep,1.35);put(22.4,36.5,big,sheep,1.2,-1)
put(28.2,36.4,brain,1.5)
for c,r,s in[(33.2,26.4,1.3),(32.6,25.2,1.1),(33.6,31.4,1.2),(18.4,23.9,1.2),(26.8,23.7,1.2),(21.4,41.4,1.2),(33.9,39.6,1.1),(27.4,42.2,1.1)]: put(c,r,tree,s,0,'#4cc05f')
# 城
put(16.0,47.1,big,stop,1.35);put(6.2,54.2,big,sleep,1.6);put(15.3,59.2,big,ferris,1.72);put(22.4,48.9,big,gym,1.5);put(22.95,56.7,big,food,1.3)
put(13.0,60.8,brain,1.5);put(18.6,60.9,brain,1.4)
for c,r,s in[(3.2,60.6,1.25),(5.4,60.3,1.35),(7.6,61.4,1.2),(9.8,60.6,1.25),(4.4,62.5,1.3),(6.4,63.4,1.2),(9.2,63.4,1.35),(11.6,62.4,1.2),(5.0,65.1,1.25),(8.2,65.2,1.2),(11.4,64.9,1.25),(2.3,51.6,1.25),(1.8,56.8,1.15),(3.4,47.8,1.15),(8.8,56.9,1.1),(24.6,53.4,1.1),(19.6,64.3,1.2),(21.4,64.2,1.1),(24.4,46.8,1.1),(13.4,49.0,1.05)]: put(c,r,tree,s,0,['#3cc3a0','#55cfae','#2fb394'][int(hsh(c*9,r)*3)])
# 海岛
put(27.2,9.1,big,light,1.22);put(25.6,9.4,palm,.98,-1);put(28.55,9.2,palm,.85);put(26.2,9.75,brain,1.0)
put(27.0,15.05,big,hut,1.15);put(25.6,15.55,palm,.9,-1);put(27.9,15.85,brain,.9)
put(33.3,14.5,big,tiki,1.25);put(35.3,14.2,palm,1.05);put(31.8,13.9,palm,.9,-1);put(35.2,15.6,umb,'#2f9fe6');put(34.75,15.1,board,'#ff9a3d');put(34.4,15.05,board,'#ff6f8f');put(33.9,16.35,brain,1.05);put(32.8,16.5,brain,.95)
put(30.0,14.9,big,arch,1.0,176)
put(1.1,17.9,brain,1.4);put(2.3,17.7,tree,1.4,0,'#ff8b3d')
done=[]
for _ in range(2600):
    c,r=R.uniform(-1.9,22),R.uniform(0,24);k=(math.floor(c),int(r))
    if M.get(k)!='grass' or k in T or near(TRAIL,c,r)<.8 or near(TRAIL2,c,r)<.8 or near(RIV,c-.5,r-.5)<1.35: continue
    if any(abs(c-a)<b and -d<r-e<.9 for a,e,b,d in[(9.4,11.5,2.2,2.6),(9.8,16.9,3,2.4),(17.4,14.3,2.2,4),(12,22.4,2.4,3),(7.5,6,1.4,2),(8,18.6,1,1),(6.6,21.8,4.4,2.6),(18.9,19.6,1.6,2)]): continue
    dt=min((math.hypot(c-.5-a,r-.5-b) for a,b in T if abs(a-c)<5 and abs(b-r)<5),default=9)
    if any(abs(c-a)<.62 and abs(r-b)<.55 for a,b in done): continue
    if R.random()<.35*math.exp(-(dt-.7)*.7): put(c,r,tree,R.uniform(.95,1.3),int(noise(c/3,r/3,17)>.52));done.append((c,r))
put(19.3,16.4,tree,1.4,0,'#ff8b3d')

# ---------- 开画 ----------
raw(f'<rect width="{W}" height="{H}" fill="{SEA}"/>')
# 海：只有贴岸的浅水和几道浪
def slab(off,dy,c,op=1):
    for a,b,p,q in LANDR+ISLE: x0,x1,y0,y1=X(p)-off,X(q+1)+off,Y(a)+((44 if (a,b,p,q) in ISLE else -UP if a<21 else 0))-off*.7,Y(b+1)+dy+off*.7;raw(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="{off*.8}" fill="{c}"/>')
slab(58,98,'#53c3dc');slab(27,90,'#86dde2')
for _ in range(60):
    x,y=R.uniform(20,W-90),R.uniform(20,H-30);c,r=(x-OX)/S,(y-OY+60)/S
    if any(land(math.floor(c)+i,int(r)+j) or isle(math.floor(c)+i,int(r)+j) for i in range(-1,3) for j in range(-3,3)): continue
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
    row=[c for c in range(C0,NC) if (c,r) in G]
    for c in row:                                 # 顶面
        g=G[c,r];m=M[c,r];x,y=X(c),Y(r)-g;t=noise(c/4.2,r/4.2,40);n3=0 if t>.6 else 1 if t>.38 else 2
        if m=='water':
            fill([(x,y+9),(x+S,y+9),(x+S,y+S+9),(x,y+S+9)],WATER)
            if (c,r-1) in G and (c,r-1) not in water and top(c,r-1)<=g+2: fill([(x,y-1),(x+S,y-1),(x+S,y+10),(x,y+10)],'#a8733c' if g else '#d97b42');ink([(x,y),(x+S,y)],1.8);ink([(x,y+10),(x+S,y+10)],1.4,'#e9f7ef',.8,.1)
            for d,xx in((-1,x),(1,x+S)):
                if (c+d,r) in G and (c+d,r) not in water: ink([(xx,y+4),(xx,y+S+4)],2,INK,.75,.04);ink([(xx-d*6,y+8),(xx-d*6,y+S+8)],1.6,'#dff2ea',.75,.12)
            if hsh(c,r,50)<.4: ink([(x+8,y+28),(x+8+20*hsh(c,r),y+30)],1.8,'#d9f0ea',.85)
        else:
            col={'grass':GR[n3],'sand':SA[n3],'mesa':MTOP,'jg':JG[n3],'bar':'#ffeab0','moss':'#5cc15a','plains':PL[n3],'crop':'#b9774a','town':TN[n3],'night':'#a5e0ee','park':'#8fe6bd','hs':['#5fd0b2','#76dabf','#8be3cb'][int(hsh(c//2,r)*3)],'rock0':'#b7b5c6','volc':'#c98357'}.get(m) or (SNOW if g>=UP+100 else '#b9b1ac')
            if (c,r) not in T: fill([(x,y),(x+S,y),(x+S,y+S),(x,y+S)],col)
            if m in('grass','sand','jg','plains','town') and (c,r) not in T:
                if hsh(c,r,60)<.42: ink([(x+4,y+S-1),(x+S-6,y+S-1)],1.1,INK,.2,.12)
                if hsh(c,r,61)<.42: ink([(x+S-1,y+5),(x+S-1,y+S-7)],1.1,INK,.2,.12)
                if (m=='grass' and noise(c/3,r/3,62)>.5 and hsh(c,r,63)<.6) or (m=='jg' and hsh(c,r,63)<.7) or (m=='sand' and r>27 and c>24 and hsh(c,r,63)<.5): tuft(x+6+28*hsh(c,r,64),y+10+30*hsh(c,r,65))
                if m=='jg' and hsh(c,r,67)<.16: ell(x+12+22*hsh(c,r,68),y+14+22*hsh(c,r,69),2.8,2.4,['#ff7fa6','#ffffff','#ffd43b'][int(hsh(c,r,6)*3)])
                if m=='sand' and hsh(c,r,63)<.13: ink([(x+4,y+24),(x+18,y+20),(x+34,y+23)],1.4,'#a8703f',.6)
            elif m=='crop': crop(x,y,0)
            elif m=='hs': ink([(x+3,y+22),(x+S-3,y+22)],1.6,'#1f8f7c',.7);ink([(x+S*.5,y+24),(x+S*.5+2,y+S-5)],1.1,'#1f8f7c',.5)
            elif m=='mesa' and hsh(c,r,66)<.3: ink([(x+10,y+18),(x+18,y+25),(x+16,y+36)],1.3,'#a8703f',.7)
        # 影子：西边、北边高的东西落下来
        if (c,r) not in T:
            dw=top(c-1,r)-g if (c-1,r) in G else 0
            if dw>12: w=min(S,8+dw*.3);fill([(x,y),(x+w,y+4),(x+w,y+S),(x,y+S)],'#1c4a78',.22)
            if (c,r-1) in G and top(c,r-1)-g>12: fill([(x,y-1),(x+S,y-1),(x+S,y+11),(x,y+11)],'#1c4a78',.22)
    for fn,a,b,i in gl[r]:
        if (math.floor((a[0]-OX)/S),r) not in T: fn(a,b,i)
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
            elif m=='hs':
                fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#f2fff9');fill([(x,yt-1),(x+S,yt-1),(x+S,yt+7),(x,yt+7)],'#2fa58e');[fill([(x+a,yb-(0 if a==29 and c%2 else 8)),(x+a+9,yb-(0 if a==29 and c%2 else 8)),(x+a+9,yb-21),(x+a,yb-21)],'#ffd866' if hsh(c,r,a)<.35 else '#4bb9a6') for a in(9,29)]
            elif m in('rock','rock0'):
                fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#8d8ba6');fill([(x+S*.55,yt),(x+S,yt),(x+S,yb),(x+S*.4,yb)],'#77759a',.6)
                if g>=UP+100: [fill([(x+i*16-1,yt-2),(x+i*16+17,yt-2),(x+i*16+8,yt+8+14*hsh(c,r,i))],SNOW) for i in range(3)]
                ink([(x+S*hsh(c,r,12),yt+6),(x+S*hsh(c,r,13),yb-3)],1.4,INK,.5)
            else:
                strata(x,x+S,yt,yb,g+90,FACE if g>0 and (c,r+1) in G else '#d19355',FACE2 if (c,r+1) in G else '#b3743f') if m!='bar' else (fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#f0b566'),fill([(x,yb-14),(x+S,yb-14),(x+S,yb),(x,yb)],'#d9954c'))
                if m in('grass','jg','plains','town','night','park'): fill([(x,yt-1),(x+S,yt-1),(x+S,yt+9),(x,yt+9)],'#7cc63c');[ink(arc(x+8+i*12,yt+8,6,4+3*hsh(x,i),180,0,4),1.4,INK,.55) for i in range(4)]
            ink([(x,yt),(x+S,yt)],2.2,INK,.85,.03)
            if (c,r+1) in G or 1: ink([(x,yb),(x+S,yb)],2,INK,.7,.05)
        if (c,r) not in T and m!='water':         # 顶面边线
            if G.get((c,r-1),-78)<g-3 and (c,r-1) not in T: ink([(x,y-g),(x+S,y-g)],2,INK,.8,.04)
            for d,xx in((-1,x),(1,x+S)):
                o=G.get((c+d,r),-78)
                if o<g-3: ink([(xx,y-g),(xx,y-g+S+max(0,g-max(sg,o)))],2.1,INK,.8,.03)
    for rr_,c,fn,a,k in sorted(objs[r],key=lambda t:t[0]):
        ci=(max(C0,min(NC-1,math.floor(c))),r);g=G.get(ci,0)
        if fn in(tree,stone,cactus,palm,banana,giant) and ci in water: continue
        if ci not in G: g=-44 if r<21 else -78
        if fn is giant and ci in T: g+=CV[ci]
        if fn in(palm,banana) and ci in T: continue
        fn(X(0)+c*S,Y(0)+rr_*S-g,*a,**k)
        if fn is giant and ci in T:
            for j in(-20,0,20): b=arc(X(0)+c*S+j,Y(0)+rr_*S-g+5,13,9);fill(b+[(b[-1][0],b[-1][1]+5),(b[0][0],b[0][1]+5)],JC if noise(ci[0]/5,ci[1]/5,41)>.45 else JC2);ink(b,1.6,JDK,.8)
0
big(X(31.6),Y(6.9),fog,.8);big(X(31.6),Y(9.4),sail,1.0);big(X(29.9),Y(17.0),ring,.9);big(X(30.6),Y(52.2),balloon,1.7);0
for x,y in((X(24.2),Y(19.6)),(X(26.4),Y(20.1))): ink(arc(x,y,44,15,200,320,9),4,'#ffffff',.9)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'+'\n'.join(O)+'</svg>'
out=os.path.join(ROOT,'docs/地块草图/暂停星球_手绘大地');open(out+'.svg','w').write(svg)
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={W},{H}',f'--screenshot={out}.png','file://'+out+'.svg'],check=True,capture_output=True,timeout=120)
print(len(O),len(svg)//1024,'KB')
