"""
「手绘大地」画法的共用底子：扰动线条、颜色、小东西、从北往南逐行画的画家算法。
五块单独地图（make_tiles_handdrawn.py）用这里的；总图 make_planet_handdrawn.py 和第一张试样各自独立，不依赖这个文件。
"""
import math,random,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=48; C0=R0=0; NC=NR=40; W,H=2250,3000; OX=OY=0; IW=1.05; DEP=-78; UP=900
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
FACE='#ee8a4c';FACE2='#d9713e';MTOP='#ffe3a0';SEA='#2896db'

PL=['#d3ec5c','#cae552','#c0de49']; TN=['#c3f6e2','#b8f1da','#adebd1']
# ---------- 一块地的数据：高度、材质、树冠、水 ----------
G={};M={};T=set();TJ=set();CV={};water=set();objs={r:[] for r in range(-8,90)};after=[];COL={};CC={}   # COL：单格指定地面色；CC：单格指定树冠配色
GREEN={'grass','jg','plains','town','night','park','lawn','lav','cream','track'}
PL=['#d3ec5c','#cae552','#c0de49'];TN=['#c3f6e2','#b8f1da','#adebd1']
MORE={'lawn':'#b7e84f','lav':'#dcd6fb','cream':'#fff0cf','road':'#93a3b8','track':'#ffb48c','plaza':'#f7e6b4','isl':'#ffeab0','knoll':'#a5dd55','dune':'#ffe39a','frost':'#e4f7fb'}
def seg(p,q,c,r):
    dx,dy=q[0]-p[0],q[1]-p[1];t=max(0,min(1,((c-p[0])*dx+(r-p[1])*dy)/(dx*dx+dy*dy or 1)));return math.hypot(c-p[0]-t*dx,r-p[1]-t*dy)
def near(pl,c,r): return min(seg(a,b,c,r) for a,b in zip(pl,pl[1:]))
def nb(A,c,r): return sum((c+i,r+j) in A for i in(-1,0,1) for j in(-1,0,1) if i or j)
def top(c,r): return G[c,r]+CV.get((c,r),0) if (c,r) in G else DEP
def X(c): return OX+c*S
def Y(r): return OY+r*S
def put(c,r,fn,*a,**k): objs[max(-7,min(88,math.floor(r)))].append((r,c,fn,a,k))
def big(x,y,fn,k,*a,**kw):                     # 放大一件东西，线的粗细跟着放大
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
def brain(x,y,s=1): return                      # 用户决定地图上不放脑花（太小，认不出来）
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
    ell(x+12,y-7,13,4,'#d3f8f2');
    for i,(a,n) in enumerate([(-16,8),(16,9)]): smoke(x+a,y-24,n,.8,.7)
def stage(x,y):                                 # 关系剧场：圆拱门脸的小戏台，拉开的红幕，门头挂一哭一笑两张面具（别画大屋檐，会像庙）
    sh(x+6,y,46,8);f=sp(x,y);f(box(-46,-9,46,0),'#c58a4c');ink([(x-44,y-5),(x+44,y-5)],1.2,INK,.35)
    f([(-42,-9),(-42,-54)]+arc(0,-54,42,25,180,360,14)+[(42,-54),(42,-9)],'#fff1cf',2.2)
    f([(-32,-9),(-32,-45)]+arc(0,-45,32,12,180,360,12)+[(32,-45),(32,-9)],'#ffd98a',1.8)
    fill([(x-7,y-55),(x+7,y-55),(x+21,y-10),(x-21,y-10)],'#fff6cf',.95)
    for d in(-1,1):
        f([(d*32,-47),(d*5,-55),(d*8,-42),(d*17,-30),(d*25,-24),(d*24,-9),(d*32,-9)],'#f0483c',1.7);ink([(x+d*15,y-48),(x+d*21,y-34),(x+d*28,y-25)],1.2,'#9c2430',.7);f(box(min(d*23,d*33),-26,max(d*23,d*33),-22),'#ffc94a',1)
        f(box(min(d*7,d*15),-17,max(d*7,d*15),-14),'#8a5a34',1);stick(x+d*8.5,y-9,6,2,'#8a5a34');stick(x+d*13.5,y-9,6,2,'#8a5a34')
    for i in range(5): f(arc(-25.6+i*12.8,-52-(3.4 if i in(1,3) else 5 if i==2 else 0),7,8,0,180,7),'#d93a35',1.3)
    for a,b,c,k in((-13,-73,'#ffd23f',1),(14,-71,'#7fb6f2',-1)):
        q=[(-11,-10),(0,-13),(11,-10),(11,2),(6,11),(0,14),(-6,11),(-11,2)];f([(a+u,b+v) for u,v in q],c,2)
        for e in(-1,1): ell(x+a+e*4.6,y+b-3,1.9,2.6,INK)
        ink([(x+a-5,y+b+(3 if k>0 else 8)),(x+a,y+b+(8 if k>0 else 3.5)),(x+a+5,y+b+(3 if k>0 else 8))],2.2,INK,1,0,.2)
    for i in(-30,-10,10,30): f(arc(i,-9,4,4.5,180,360,6),'#ffe27a',1.1)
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
def kayak(x,y,s=1): fill([(x-26*s,y-4*s),(x,y+4*s),(x+26*s,y-5*s),(x,y-9*s)],'#ffc13b',1,.4);ink([(x-26*s,y-4*s),(x,y+5*s),(x+26*s,y-5*s)],2,INK,.85,0,.4);ink([(x-20*s,y-20*s),(x+18*s,y+3*s)],2.4,'#5a3f30',1,0,.3);ink([(x+8*s,y+12*s),(x+40*s,y+9*s)],1.4,'#ffffff',.8);ink([(x-44*s,y+7*s),(x-14*s,y+11*s)],1.4,'#ffffff',.8)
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
def cave(x,y): fill([(x-27,y),(x-25,y-26),(x-10,y-42),(x+11,y-40),(x+25,y-24),(x+28,y)],'#1e2027');ink([(x-27,y),(x-25,y-26),(x-10,y-42),(x+11,y-40),(x+25,y-24),(x+28,y)],2.2);[ink([(x+a,y-40),(x+a-2,y-40+b)],2.6,'#4d8a5f',1) for a,b in((-12,20),(-3,12),(8,24),(15,12))];[ell(x+a,y-17,1.7,1.9,'#ffffff') for a in(-5,5)]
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
    ell(x+16,y+58,20*s,4*s,INK,.16);a2,a3=('#ffffff','#fff257') if c=='#ffffff' else ('#ffd43b','#2f7fe8') if c!='#2f8cf0' else ('#5fc4ff','#ffd43b')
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
    f([(0,-92),(-30,-108),(-24,-94),(-40,-84),(-18,-84),(-6,-70),(4,-84),(28,-78),(20,-91),(34,-102)],'#3fb35a',1.8)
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
def food(x,y,part=0):                           # part：0 面碗 1 吐司 2 牛奶
    f=sp(x,y);x0=x;ell(x-60 if part==0 else x+20 if part==1 else x+80,y+2,(38,32,24)[part],7,INK,.17)
    if part==0:
        f(box(-92,-24,-28,0),'#fff0cf');f(box(-68,-18,-54,0),'#8a5540',1.5)
        for i in range(6): f([(-96+i*12,-24),(-84+i*12,-24),(-85+i*12,-12),(-95+i*12,-12)],['#fb4d38','#ffffff'][i%2],1.1)
        f([(-104,-52),(-16,-52),(-30,-26),(-46,-20),(-74,-20),(-90,-26)],'#2f8fe6',2.2);f(arc(-60,-53,44,13,0,345,20),'#ffffff',2);ell(x-70,y-55,17,6,'#fff3c9');ell(x-70,y-56,8,4.4,'#ffb927');ell(x-46,y-51,6,3,'#ff5a40');ell(x-36,y-56,5,2.6,'#3fb35a')
        for a,b in(((-50,-58),(-14,-94)),((-44,-56),(-5,-88))): ink([(x+a[0],y+a[1]),(x+b[0],y+b[1])],4,'#b0703f',1,0,.2)
    if part==1:
        t='#f7ab4c';f([(-6,0),(-6,-36),(-13,-46),(-9,-60),(8,-66),(32,-66),(49,-60),(53,-46),(46,-36),(46,0)],t,2.1);f([(0,-4),(0,-38),(-5,-47),(-1,-55),(10,-59),(30,-59),(41,-55),(45,-47),(40,-38),(40,-4)],'#ffe2a6',1.3);f(box(12,-22,28,0),'#8a5540',1.5);f(arc(20,-40,8,7,0,345,12),'#ffd23f',1.2)
    if part==2:
        f(box(62,-56,98,0),'#ffffff');f(box(62,-38,98,-20),'#2f8fe6',1.5);f([(62,-56),(98,-56),(90,-76),(70,-76)],'#eaf6ff');f(box(70,-86,90,-76),'#2f8fe6',1.5);f(box(74,-14,86,0),'#8a5540',1.4)
def stop(x,y): f=sp(x,y);f(box(-56,-10,56,0),'#fff0cf');stick(x-42,y-9,28,4,INK);stick(x+42,y-9,28,4,INK);f([(-60,-34),(60,-34),(50,-50),(-50,-50)],'#f87c9d',2.1);fill([(x-60,y-34),(x+60,y-34),(x+58,y-38),(x-58,y-38)],'#d95f82',.8,.3);f(box(-20,-18,20,-13),'#b0703f',1.3)
def beam(x,y):                                  # 灯塔的光：朝下照向另外两座岛（按用户改的总图）
    raw(f'<defs><linearGradient id="bm" gradientUnits="userSpaceOnUse" x1="{x}" y1="{y-126}" x2="{x+199}" y2="{y+376}"><stop offset="0" stop-color="#fff6b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff6b8" stop-opacity="0"/></linearGradient></defs><path d="M{x} {y-126}L{x-31} {y+467}L{x+345} {y+317}Z" fill="url(#bm)"/>')
def light(x,y):
    f=sp(x,y);ell(x+12,y,34,7,INK,.17);f(box(-30,-8,30,2),'#fff1cf')
    f([(-22,-6),(-14,-104),(14,-104),(22,-6)],'#ffffff',2.1)
    for a,b in((30,56),(80,103)): g=lambda h:22-8*(h-6)/98;f([(-g(a),-a),(-g(b),-b),(g(b),-b),(g(a),-a)],'#fb4d38',1.6)
    fill([(x+5,y-6),(x+4,y-104),(x+14,y-104),(x+22,y-6)],'#51609a',.22,.3);f(box(-21,-112,21,-104),INK,1);f(box(-12,-136,12,-112),'#ffe27a',1.8);f([(-18,-135),(18,-135),(0,-156)],'#fb4d38',2);f(box(-6,-24,6,-6),'#8a5540',1.5)
def hut(x,y): f=sp(x,y);ell(x+8,y+1,38,6,INK,.17);f(box(-34,-6,34,2),'#d99b5e');f([(-28,-6),(28,-6),(0,-66)],'#fffaf0');f([(-36,-6),(-24,-6),(3,-62),(0,-72)],'#1fa6a0');f([(36,-6),(24,-6),(-3,-62),(0,-72)],'#148a88');f(box(-7,-24,7,-6),'#3f6fa0',1.5);f(arc(0,-36,5,5,0,340,10),'#ffe07a',1.3)
def tiki(x,y):
    f=sp(x,y);ell(x+8,y+1,46,7,INK,.17);[stick(x+a,y,34,5,'#a3683f') for a in(-32,32)];f(box(-32,-18,32,0),'#d99b5e');f(box(-36,-22,36,-16),'#fff0cf',1.6);brain(x-4,y-18,.8);f([(-50,-32),(50,-32),(12,-74),(-12,-74)],'#ffc94a',2.2);fill([(x+10,y-72),(x+50,y-32),(x+18,y-32)],'#dd9a2c',.6,.3)
    for a,b in((-30,-6),(-10,-2),(12,3),(32,8)): ink([(x+a,y-34),(x+b,y-66)],1.4,'#a8701f',.8,0,.3)
def umb(x,y,c): ell(x+10,y,18,4,INK,.17);stick(x,y,40,3,'#8a5a40');f=sp(x,y);f([(-25,-34),(-18,-50),(0,-58),(18,-50),(25,-34),(12,-38),(0,-34),(-12,-38)],c,1.8);fill([(x-9,y-36),(x-4,y-56),(x+4,y-56),(x+9,y-36),(x,y-34)],'#ffffff',1,.3)
def board(x,y,c): f=sp(x,y);f([(-6,0),(-10,-26),(0,-54),(10,-26),(6,0)],c,1.8);ink([(x,y-4),(x,y-46)],2.2,'#ffffff',1,0,.2)
def ring(x,y): raw(f'<ellipse cx="{x}" cy="{y}" rx="15" ry="10" fill="none" stroke="#fff" stroke-width="8"/><ellipse cx="{x}" cy="{y}" rx="15" ry="10" fill="none" stroke="#fb4d38" stroke-width="8" stroke-dasharray="10 10"/>')
def sail(x,y): f=sp(x,y);ink([(x-34,y+7),(x+30,y+8)],2,'#ffffff',.9);stick(x,y-4,50,3,'#8a5a40');f([(3,-52),(30,-12),(3,-10)],'#ffffff',1.8);f([(-3,-46),(-22,-12),(-3,-10)],'#ffd9df',1.7);f([(-28,-6),(28,-6),(18,6),(-18,6)],'#e98a48',2)
def balloon(x,y): f=sp(x,y);ell(x+40,y+120,30,7,INK,.13);f([(-8,16),(8,16),(7,28),(-7,28)],'#c98a55',1.7);ink([(x-16,y-6),(x-7,y+16)],1.4);ink([(x+16,y-6),(x+7,y+16)],1.4);f([(-34,-42),(-24,-66),(0,-76),(24,-66),(34,-42),(20,-12),(8,-2),(-8,-2),(-20,-12)],'#ea739d',2.1);fill([(x-10,y-74),(x+10,y-74),(x+14,y-42),(x+5,y-3),(x-5,y-3),(x-14,y-42)],'#ffffff',1,.3);ink([(x-10,y-74),(x-14,y-42),(x-5,y-3)],1.3,INK,.6);ink([(x+10,y-74),(x+14,y-42),(x+5,y-3)],1.3,INK,.6)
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
gl={r:[] for r in range(-8,90)}
def onground(pl,fn,st):
    q=dens([(a*S,b*S) for a,b in smooth(pl)],st)
    for i,(a,b) in enumerate(zip(q,q[1:])):
        c,r=a[0]/S,a[1]/S;ci,ri=math.floor(c),math.floor(r)
        if (ci,ri) in G and M[ci,ri]!='rock0' and (M[ci,ri]!='water' or fn is rail):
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
def render(name):
    # ---------- 开画 ----------
    raw(f'<rect width="{W}" height="{H}" fill="{SEA}"/>')
    # 海：只有贴岸的浅水和几道浪
    edge=[k for k in G if any((k[0]+a,k[1]+b) not in G for a in(-1,0,1) for b in(-1,0,1))]
    for off,dy,c in((62,-DEP+22,'#53c3dc'),(29,-DEP+13,'#86dde2')):
        for a,b in edge: x0,y0=X(a)-off,Y(b)-G[a,b]*0-off*.75;raw(f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{S+2*off}" height="{S+dy+off*1.5:.0f}" rx="{off*.8:.0f}" fill="{c}"/>')
    for _ in range(46):
        x,y=R.uniform(20,W-90),R.uniform(20,H-30);c,r=(x-OX)/S,(y-OY+60)/S
        if any((math.floor(c)+i,int(r)+j) in G for i in range(-1,3) for j in range(-3,3)): continue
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
    for r in range(R0,NR):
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
                col=COL.get((c,r)) or {'grass':GR[n3],'sand':SA[n3],'mesa':MTOP,'jg':JG[n3],'bar':'#ffeab0','moss':'#5cc15a','plains':PL[n3],'crop':'#b9774a','town':TN[n3],'night':'#a5e0ee','park':'#8fe6bd',**MORE,'hs':['#5fd0b2','#76dabf','#8be3cb'][int(hsh(c//2,r)*3)],'rock0':'#b7b5c6','volc':'#c98357'}.get(m) or (SNOW if g>=UP+100 else '#b9b1ac')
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
            g=G[c,r];m=M[c,r];h=top(c,r);x,y=X(c),Y(r);sg=G.get((c,r+1),DEP);st=top(c,r+1) if (c,r+1) in G else DEP
            if (c,r) in T:
                yt=y-h;t=noise(c/5,r/5,41);J=(c,r) in TJ;cc=(JC if t>.45 else JC2) if J else CAN if t>.45 else CAN2;DK_,MD_=(JDK,JMID) if J else (CDK,CMID);nn=3 if J else 4
                if (c,r) in CC: a_,b_,DK_,MD_=CC[c,r];cc=a_ if t>.45 else b_
                fill([(x,yt),(x+S,yt),(x+S,yt+S),(x,yt+S)],cc)
                if top(c,r-1)<h-6 : scal(x,x+S,yt+1,1,cc,True,nn)
                for d,xx in((-1,x),(1,x+S)):
                    if top(c+d,r)<h-6:
                        for i in range(3): yy=yt+S*(i+.5)/3;a=arc(xx,yy,5+4*hsh(xx,yy),S/5.4,90 if d<0 else -90,270 if d<0 else 90);fill(a,cc);ink(a,1.7,INK,.72,.05)
                for i in range(3):
                    if hsh(c,r,70+i)<.5: u,v=x+S*hsh(c,r,80+i),yt+S*hsh(c,r,90+i);ink(arc(u,v,6+3*hsh(u,v),5,185,355,5),1.5,CDK,.75)
                if J and hsh(c,r,95)<.16: b=arc(x+24,yt+26,17,13,0,345,14);fill(b,'#5fd070');ink(b+[b[0]],1.6,JDK,.8,.05)
                if J and hsh(c,r,94)<.1: ell(x+16,yt+20,3.2,2.8,'#ff7fa6');ell(x+24,yt+25,2.8,2.4,'#ffb3cb')
                if not J and hsh(c,r,99)<.055: tree(x+24,yt+34,.95,0 if (c,r) in CC else 1,CC[c,r][0] if (c,r) in CC else '#35ae78')
                if not J and hsh(c,r,98)<.07: ell(x+22,yt+20,10,8,'#ffffff' if (c,r) in CC else '#4cba7a',.22 if (c,r) in CC else .9);ink(arc(x+22,yt+21,10,9),1.4,CDK,.8)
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
                    strata(x,x+S,yt,yb,g+90,FACE if g>0 and (c,r+1) in G else '#d19355',FACE2 if (c,r+1) in G else '#b3743f') if m not in('bar','isl') else (fill([(x,yt),(x+S,yt),(x+S,yb),(x,yb)],'#f0b566'),fill([(x,yb-14),(x+S,yb-14),(x+S,yb),(x,yb)],'#d9954c'))
                    if m in GREEN: fill([(x,yt-1),(x+S,yt-1),(x+S,yt+9),(x,yt+9)],'#7cc63c');[ink(arc(x+8+i*12,yt+8,6,4+3*hsh(x,i),180,0,4),1.4,INK,.55) for i in range(4)]
                ink([(x,yt),(x+S,yt)],2.2,INK,.85,.03)
                if (c,r+1) in G or 1: ink([(x,yb),(x+S,yb)],2,INK,.7,.05)
            if (c,r) not in T and m!='water':         # 顶面边线
                if G.get((c,r-1),DEP)<g-3 and (c,r-1) not in T: ink([(x,y-g),(x+S,y-g)],2,INK,.8,.04)
                for d,xx in((-1,x),(1,x+S)):
                    o=G.get((c+d,r),DEP)
                    if o<g-3: ink([(xx,y-g),(xx,y-g+S+max(0,g-max(sg,o)))],2.1,INK,.8,.03)
        for rr_,c,fn,a,k in sorted(objs[r],key=lambda t:t[0]):
            ci=(max(C0,min(NC-1,math.floor(c))),r);g=G.get(ci,0)
            if fn in(tree,stone,cactus,palm,banana,giant) and ci in water: continue
            if ci not in G: g=DEP
            if fn is giant and ci in T: g+=CV[ci]
            if fn in(palm,banana) and ci in T: continue
            fn(X(0)+c*S,Y(0)+rr_*S-g,*a,**k)
            if fn is giant and ci in T:
                for j in(-20,0,20): b=arc(X(0)+c*S+j,Y(0)+rr_*S-g+5,13,9);fill(b+[(b[-1][0],b[-1][1]+5),(b[0][0],b[0][1]+5)],JC if noise(ci[0]/5,ci[1]/5,41)>.45 else JC2);ink(b,1.6,JDK,.8)
    for f in after: f()
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'+'\n'.join(O)+'</svg>'
    out=os.path.join(ROOT,'docs/地块草图/手绘大地_'+name);open(out+'.svg','w').write(svg)
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--window-size={W},{H}',f'--screenshot={out}.png','file://'+out+'.svg'],check=True,capture_output=True,timeout=120)
    print(name,len(O),len(svg)//1024,'KB')
