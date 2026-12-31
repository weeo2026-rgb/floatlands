"""
五块地各自的单独地图（无文字），用试样那种细密画法。
外形直接取自总图 make_planet_handdrawn.py 的轮廓，摆放也写总图坐标（a 往东、b 往南），所以两边位置对得上。
内容照游戏里的分区（src/biomes/*-plan.js、docs/地块草图/*_分区草图.png）。藏起来的出口和宝箱不画。
运行：python3 tools/make_tiles_handdrawn.py            五张都画
      python3 tools/make_tiles_handdrawn.py 番茄平原    只画一张
输出 docs/地块草图/手绘大地_<地名>.svg/.png（2250×3000）
"""
import sys,os,math,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.dont_write_bytecode=True
import handdrawn_kit as K
from handdrawn_kit import *
# ---------- 总图的轮廓（改总图时这里一起改） ----------
LANDR=[(0,1,11,17),(2,4,6,18),(5,7,4,20),(8,10,2,20),(11,14,-1,19),(15,20,-2,20),(21,21,-2,21),(22,23,-2,32),(24,31,-2,34),(32,36,-2,33),(37,39,-2,34),(40,41,-2,32),(42,43,0,27),(44,45,0,25),(46,56,1,25),(57,60,1,24),(61,61,2,24),(62,63,2,23),(64,65,3,12),(64,64,17,22)]
ISLE=[(7,7,26,28),(8,9,25,28),(13,13,26,28),(14,15,25,28),(12,12,32,34),(13,15,31,35),(16,16,32,34)]
RIV=[(14,-1),(13,4),(15,8.5),(13.6,12.5),(15.4,17),(16.6,20.5),(15.6,24)]
def inside(rects,a,b): return any(p<=math.floor(b)<=q and x<=math.floor(a)<=y for p,q,x,y in rects)
A={};V=[0,0,1]
def shape(rects,a0,b0,k,nc,nr,cond=lambda a,b:True,rough=.34,r0=0):
    V[:]=[a0,b0,k];K.C0=-1;K.NC=nc+1;K.NR=nr+1;K.R0=r0-1 if r0 else 0
    f=lambda a,b: inside(rects,a,b) and cond(a,b)
    L=set()
    for r in range(r0,nr):
        for c in range(nc):
            a,b=a0+(c+.5)/k,b0+(r+.5)/k
            if sum(f(a+i*.42,b+j*.42) for i in(-1,0,1) for j in(-1,0,1))/9+(noise(c/2.4,r/2.4,5)-.5)*rough>.5: L.add((c,r))
    for _ in range(3): L={k_ for k_ in L if sum((k_[0]+i,k_[1]+j) in L for i,j in((1,0),(-1,0),(0,1),(0,-1)))>=2}
    L|={(c,r) for c in range(nc) for r in range(r0,nr) if (c,r) not in L and (c-1,r) in L and (c+1,r) in L}
    for c,r in L: A[c,r]=(a0+(c+.5)/k,b0+(r+.5)/k);G[c,r]=0
    cs=[c for c,_ in L];rs=[r for _,r in L]
    K.OX=(K.W-(min(cs)+max(cs)+1)*S)/2;K.OY=(K.H-(min(rs)+max(rs)+1)*S)/2+40
def coast(pts):                                  # 一条海岸线：给几个点，中间连起来
    return lambda a: next((p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]) for p,q in zip(pts,pts[1:]) if p[0]<=a<=q[0]),pts[0][1] if a<pts[0][0] else pts[-1][1])
def cr(a,b): return (a-V[0])*V[2],(b-V[1])*V[2]
def P(a,b,fn,*z,**k): c,r=cr(a,b);put(c,r,fn,*z,**k)
def B(a,b,fn,s,*z,**k): c,r=cr(a,b);put(c,r,big,fn,s,*z,**k)
def way(pts,fn,st): onground([cr(*p) for p in pts],fn,st)
def straight(q,e=.5):                            # 直路：只在拐角处稍微圆一点
    o=[q[0]]
    for i in range(1,len(q)-1):
        for w in(q[i-1],q[i+1]):
            l=math.dist(q[i],w);t=min(.45,e/l);p=(q[i][0]+(w[0]-q[i][0])*t,q[i][1]+(w[1]-q[i][1])*t);o+=[p,p] if w is q[i-1] else [p,p]
    return o+[q[-1]]
def road(q): way(straight(q),street,9)
def rise(ok,seed,hs=(26,54),cut=(.5,.68)):       # 缓坡：一两级矮台地
    for h,t in zip(hs,cut):
        z={k for k in G if ok(k) and k not in water and noise(k[0]/5,k[1]/4,seed)>t}
        for _ in range(3): z={k for k in z if nb(z,*k)>=5 and any((k[0]+i,k[1]) in z and (k[0]+i,k[1]+j) in z and (k[0],k[1]+j) in z for i in(-1,1) for j in(-1,1))}
        for k in z: G[k]=h
def ellipse(p,c): a,b=A[p];return ((a-c[0])/c[2])**2+((b-c[1])/c[3])**2
def setw(ks):
    for k in ks:
        if k in G: M[k]='water';water.add(k)
def ravine(pl,w,jag=.35): return {k for k,(a,b) in A.items() if near(pl,a,b)<w+(noise(k[0]/2,k[1]/2,31)-.5)*jag/2}
def canopy(ok,bias,seed=14,J=False,tall=(46,72),pal=None):
    t={k for k in G if ok(k) and noise(k[0]/5.5,k[1]/5.5,seed)+bias(k)>.5}
    for _ in range(2): t={k for k in G if ok(k) and nb(t,*k)+(1.5 if any((k[0]+i,k[1]) not in G for i in(-1,1)) else 0)>=(3 if k in t else 6)}
    T.update(t)
    if J: TJ.update(t)
    if pal: CC.update({k:pal for k in t})
    for k in t: CV[k]=tall[1] if nb(t,*k)==8 else tall[0]
def scatter(n,ok,fn,gap,lo,hi,*z,**kw):         # 撒小东西，互相让开
    done=[]
    for _ in range(n):
        c,r=R.uniform(0,K.NC),R.uniform(0,K.NR);k=(int(c),int(r))
        if k not in G or k in T or k in water or not ok(k,V[0]+c/V[2],V[1]+r/V[2]): continue
        if any(abs(c-a)<gap and abs(r-b)<gap*.8 for a,b in done): continue
        done.append((c,r));put(c,r,fn,R.uniform(lo,hi),*z,**kw)
def away(pts,a,b): return all(not(abs(a-x)<w and -h<b-y<.5) for x,y,w,h in pts)
# ---------- 只在单块图里出现的小东西 ----------
def f2(x,y,s=1,d=1): return lambda a:[(x+u*s*d,y+v*s) for u,v in a]
def shroom(x,y,s=1): sh(x,y,7*s,3);stick(x,y,8*s,4.4*s,'#fff4da');f=sp(x,y);f([(-9*s,-7*s),(-6*s,-15*s),(0,-18*s),(6*s,-15*s),(9*s,-7*s)],'#f4533c',1.5);ell(x-3*s,y-12*s,1.8*s,1.8*s,'#fff');ell(x+4*s,y-10*s,1.5*s,1.5*s,'#fff')
def fly(x,y,s=1): ell(x,y,7*s,7*s,'#fff08a',.35);ell(x,y,2.8*s,2.8*s,'#fff6b0')
def moodtree(x,y,s=1):                          # 情绪树：圆树上挂一颗星
    tree(x,y,s*1.25,0,'#5cc05a');p=[(x+(7.5 if i%2==0 else 3.4)*s*math.cos(-1.57+i*math.pi/5),y-31*s+(7.5 if i%2==0 else 3.4)*s*math.sin(-1.57+i*math.pi/5)) for i in range(10)];fill(p,'#ffd83f',1,.1);ink(p+[p[0]],1.2,INK,.8,0,.1)
def giraffe(x,y,s=1,d=1):
    f=f2(x,y,s,d);sh(x,y,20*s,4)
    for u in(-13,-7,8,13): stick(x+u*s*d,y,20*s,3.4*s,'#e0a63c')
    b=f([(-17,-17),(-17,-31),(-4,-36),(8,-36),(17,-70),(15,-78),(22,-82),(34,-76),(33,-71),(25,-69),(18,-30),(14,-17)]);fill(b,'#ffc94a',1,.3);ink(b+[b[0]],1.6,INK,.85,.02,.3)
    for u,v in((-10,-26),(0,-24),(6,-31),(13,-42),(17,-56),(-3,-32)): ell(x+u*s*d,y+v*s,3*s,2.6*s,'#c67a30')
    ell(x+26*s*d,y-77*s,1.4,1.6,INK);stick(x+19*s*d,y-81*s,6*s,1.8,'#c67a30')
def jackal(x,y,s=1,d=1):
    f=f2(x,y,s,d);sh(x,y,16*s,3)
    for u in(-10,-5,6,10): stick(x+u*s*d,y,9*s,2.8*s,'#0f7079')
    b=f([(-26,-20),(-14,-15),(-12,-8),(11,-8),(13,-15),(24,-17),(25,-21),(17,-26),(16,-33),(11,-27),(6,-19),(-12,-20)]);fill(b,'#17929a',1,.3);ink(b+[b[0]],1.5,INK,.85,.02,.3);ell(x+17*s*d,y-22*s,1.3,1.4,'#fff')
def deer(x,y,s=1,d=1):
    f=f2(x,y,s,d);sh(x,y,14*s,3)
    for u in(-9,-5,6,9): stick(x+u*s*d,y,12*s,2.4*s,'#a5693d')
    b=f([(-14,-11),(-14,-21),(6,-21),(11,-34),(20,-32),(19,-27),(14,-26),(11,-11)]);fill(b,'#d08d55',1,.3);ink(b+[b[0]],1.5,INK,.85,0,.3);ink(f([(12,-34),(9,-44),(4,-47)]),1.6,'#6d4630',1,0,.2);ink(f([(9,-42),(14,-47)]),1.6,'#6d4630',1,0,.2)
def banyan(x,y,s=1):
    f=f2(x,y,s);sh(x,y,42*s,8);t=f([(-30,3),(-18,-14),(-17,-50),(17,-50),(18,-14),(32,3),(10,-3),(-8,-3)]);fill(t,'#a97650',1,.5);ink(t+[t[0]],2,INK,.85,.02,.5);h=f(arc(0,-16,9,13,0,345,14));fill(h,'#3d2b28',1,.3);ell(x+1*s,y-12*s,4*s,5*s,'#ffd76a',.9)
    for a,b in((-46,30),(-32,40),(36,36),(50,24)): ink(f([(a,-56),(a+1,-56+b)]),2.6*s,'#4c8f4d',1,0,.4)
    for cx,cy,rx,ry,c in((-32,-64,38,24,'#2ea873'),(34,-66,38,25,'#26965f'),(2,-82,46,28,'#45b86a')): b=f(arc(cx,cy,rx,ry,0,345,18));fill(b,c,1,1);ink(b+[b[0]],2,INK,.8,.04,1)
    fill(f(arc(-6,-90,28,12,0,345,14)),'#7bd77a',1,1)
def board_(x,y): f=sp(x,y);sh(x,y,16,4);stick(x-13,y,30,3.4,'#8a5a40');stick(x+13,y,30,3.4,'#8a5a40');f(box(-19,-34,19,-12),'#d99b5e',1.7);f(box(-13,-31,-2,-18),'#fff8e4',1);f(box(2,-29,12,-16),'#fff8e4',1)
def seat(x,y,w=22): ink([(x-w/2,y),(x+w/2,y-1)],9,INK,.8,0,.2);ink([(x-w/2+1,y-1),(x+w/2-1,y-2)],6,'#a9744c',1,0,.2)
def freezer(x,y):
    f=sp(x,y);sh(x,y,46,7);f(box(-42,-44,42,0),'#a8dcf2',2);f([(-46,-42),(46,-42),(38,-60),(-38,-60)],'#ffffff',2);[ink([(x+a,y-40),(x+a,y-2)],1.1,'#5fa6cc',.8) for a in(-28,-14,14,28)]
    f(box(-11,-28,11,0),'#5fb1dc',1.7);ell(x+7,y-13,2,2,INK);f(arc(0,-70,9,8,0,345,14),'#fb4a38',1.6);f([(-6,-77),(0,-74),(6,-77),(0,-82)],'#3fb35a',1.1);[ell(x+a,y+4,12,6,'#ffffff',.9) for a in(-14,0,15)]
def platform(x,y): f=sp(x,y);f(box(-88,-8,88,3),'#fff0cf',1.8);[stick(x+a,y-8,30,4,'#c93c30') for a in(-70,-24,24,70)];f([(-80,-34),(80,-34),(72,-50),(-72,-50)],'#fb4d38',2);fill([(x-80,y-34),(x+80,y-34),(x+78,y-38),(x-78,y-38)],'#c93c30',.8,.3);seat(x-46,y-9);seat(x+46,y-9)
def crate(x,y): f=sp(x,y);sh(x,y,12,3);f(box(-12,-13,12,0),'#d99b5e',1.5);[ell(x+a,y-15,4.6,4.4,'#fb4a38') for a in(-7,0,7)]
def hoof(a,b,i): ell(a[0]+(5 if i%2 else -5),a[1]+(3 if i%2 else -3),3,2,'#6f8f2c',.75)
def bloom(x,y,s=1):
    c=['#ffffff','#ffd43b','#ff9fbf'][int(hsh(x,y)*3)]
    for i in range(4+int(hsh(y,x)*4)): u,v=(hsh(x,i)-.5)*46,(hsh(y,i)-.5)*28;ell(x+u,y+v,2.6*s,2.3*s,c)
def tower(x,y,h,c='#8fe3cc'):
    f=sp(x,y);sh(x+8,y,34,6);f(box(-26,-h,26,0),c,2);fill([(x+8,y),(x+26,y),(x+26,y-h),(x+8,y-h)],'#55b9a2',.55,.4);f([(-26,-h),(26,-h),(20,-h-9),(-20,-h-9)],'#e9fff8',1.7);stick(x,y-h-9,16,2.4,INK)
    for i in range(int(h//17)):
        for a in(-19,-6,10): f(box(a,-h+7+i*17,a+8,-h+16+i*17),'#fff0a8' if hsh(x,i,a)<.3 else '#eafffb',.9)
def car(x,y,c): f=sp(x,y);sh(x,y,16,4);f(box(-15,-15,15,-3),c,1.6);f([(-12,-15),(12,-15),(9,-27),(-9,-27)],'#d5f3ff',1.5);f([(-10,-26),(10,-26),(8,-30),(-8,-30)],c,1.3);ell(x-10,y-10,2.6,2.6,'#fff3b0');ell(x+10,y-10,2.6,2.6,'#fff3b0');ell(x-10,y-1,4,3.4,INK);ell(x+10,y-1,4,3.4,INK)
def tlight(x,y): stick(x,y,40,3.4,INK);f=sp(x,y);f(box(-6,-58,6,-36),'#3a4152',1.5);[ell(x,y-54+i*7,2.5,2.5,c) for i,c in enumerate(('#ff5a45','#ffd23f','#4fd06a'))]
def zebra(x,y): [raw(f'<rect x="{x-48+i*17}" y="{y-18}" width="10" height="36" rx="2" fill="#ffffff"/>') for i in range(6)]
def dash(x,y): raw(f'<rect x="{x-2.5}" y="{y-13}" width="5" height="26" rx="2" fill="#fff3b0"/>')
def fountain(x,y): sh(x,y,34,6);ell(x,y-6,34,16,'#eafdf6');ell(x,y-8,28,12,'#6fdde8');ink(arc(x,y-6,34,16,0,350,22),2);stick(x,y-8,20,7,'#d3f3e6');[ink([(x,y-30),(x+a*.6,y-40),(x+a,y-12)],2.6,'#ffffff',1,0,.3) for a in(-18,-8,8,18)]
def carousel(x,y): f=sp(x,y);sh(x,y,36,6);f(box(-32,-7,32,2),'#fff0cf',1.8);[stick(x+a,y-6,30,2.6,'#d8a24a') for a in(-24,-8,8,24)];[(ell(x+a,y-16,7,4.6,'#ffffff'),ell(x+a+6,y-21,3,3.6,'#ffffff')) for a in(-17,1,17)];f([(-38,-34),(38,-34),(0,-62)],'#ff8fae',2);fill([(x-13,y-34),(x+13,y-34),(x,y-62)],'#fff0cf',1,.3);f(arc(0,-65,4,4,0,340,10),'#ffd23f',1.3)
def pavilion(x,y): f=sp(x,y);sh(x,y,34,6);f(box(-32,-5,32,2),'#f7e6b4',1.7);[stick(x+a,y-4,30,4,'#c98a55') for a in(-25,-9,9,25)];f([(-40,-30),(40,-30),(14,-54),(-14,-54)],'#ff9a6e',2);f([(-14,-54),(14,-54),(0,-66)],'#ffb48c',1.7)
def slide(x,y): f=sp(x,y);sh(x,y,24,4);[stick(x+a,y,34,3.4,'#38a3b8') for a in(-20,-8)];[ink([(x-20,y-8-i*8),(x-8,y-8-i*8)],2.4,'#38a3b8',1) for i in range(4)];f([(-8,-36),(0,-36),(16,-8),(28,-4),(28,1),(12,-1),(-8,-28)],'#ffd23f',1.7)
def swing(x,y): sh(x,y,22,4);[ink([(x+a,y),(x+a*.7,y-38)],3.6,'#e98a48',1,0,.2) for a in(-24,24)];ink([(x-18,y-38),(x+18,y-38)],3.6,'#e98a48',1,0,.2);[(ink([(x+a,y-37),(x+a+2,y-13)],1.4,INK,.8,0,.2),ink([(x+a-5,y-12),(x+a+9,y-12)],3.6,'#38a3b8',1,0,.2)) for a in(-9,7)]
def seesaw(x,y): sh(x,y,20,3);f=sp(x,y);f([(-6,0),(6,0),(0,-11)],'#38a3b8',1.4);ink([(x-26,y-5),(x+26,y-18)],4.6,'#ff8a4c',1,0,.2)
def sandpit(x,y): ell(x,y,38,18,'#e6b765');ell(x,y-2,33,14,'#ffeab0');f=sp(x,y);f([(-12,2),(-8,-10),(0,-10),(4,2)],'#f7d388',1.3);stick(x+15,y+2,12,2.4,'#ff5a45')
def lamp(x,y): ell(x,y-28,17,17,'#fff3b0',.45);stick(x,y,26,3,INK);ell(x,y-29,5.4,5.4,'#ffe27a')
def zsheep(x,y): sh(x,y,16,3);ell(x,y-8,15,10,'#ffffff');ink(arc(x,y-8,15,10,0,345,16),1.5,INK,.8,0,.3);ell(x-13,y-5,5.6,4.8,'#4a4560');[ink([(x+4+i*8,y-24-i*9),(x+10+i*8,y-24-i*9),(x+4+i*8,y-18-i*9),(x+10+i*8,y-18-i*9)],1.8,'#7d86dd',1,0,.1) for i in(0,1)]
def annex(x,y): f=sp(x,y);sh(x+4,y,44,6);f(box(6,-26,42,0),'#f6f5ff',1.8);f(box(6,-34,42,-24),'#8c95ee',1.8);f(box(-42,-50,8,0),'#f6f5ff',1.8);f(box(-42,-60,8,-48),'#8c95ee',1.8);f(box(-22,-16,-9,0),'#ffe07a',1.4);f(box(20,-17,30,-7),'#ffe07a',1.3)
def nap(x,y): f=sp(x,y);sh(x,y,24,5);f(box(-20,-20,20,0),'#f6f5ff',1.8);f([(-26,-18),(26,-18),(0,-44)],'#a7aef5',2);f(box(-5,-13,5,0),'#6a72cc',1.4);f(box(9,-15,16,-8),'#ffe07a',1.1)
def moon(x,y): f=sp(x,y);f(arc(0,0,13,9,50,310,12)+arc(5,0,9.5,7,290,70,8),'#ffe27a',1.3)
def pudding(x,y): f=sp(x,y);sh(x,y,26,5);ell(x,y-1,30,8,'#ffffff');f([(-23,-2),(-16,-30),(16,-30),(23,-2)],'#ffd874',1.9);f([(-17,-28),(17,-28),(18,-20),(9,-16),(3,-21),(-6,-15),(-18,-20)],'#a5613a',1.4);f(arc(0,-35,5,5,0,340,10),'#ff4a45',1.3);f(box(-5,-12,5,-1),'#a5613a',1.2)
def onigiri(x,y): f=sp(x,y);sh(x,y,24,5);f([(-26,0),(-24,-10),(-6,-42),(6,-42),(24,-10),(26,0)],'#ffffff',1.9);f(box(-10,-20,10,0),'#3b4456',1.5);f(box(-4,-12,4,0),'#ffe07a',1.1)
def table(x,y):
    sh(x,y,70,7);[stick(x+a,y,16,4,'#a5693d') for a in(-54,0,54)];f=sp(x,y);f([(-66,-12),(66,-12),(58,-28),(-58,-28)],'#ffffff',1.8);[(ell(x+a,y-21,6,3,c)) for a,c in((-44,'#ffd23f'),(-20,'#ff6a4a'),(4,'#5cc86a'),(28,'#ffb06a'),(46,'#ff93ad'))]
    [brain(x+a,y+14,.9) for a in(-36,22)]
def apple(x,y): f=sp(x,y);sh(x,y,26,5);f([(-14,0),(-27,-14),(-26,-34),(-12,-43),(0,-38),(12,-43),(26,-34),(27,-14),(14,0)],'#f4453a',2);ink([(x,y-39),(x+3,y-51)],3.4,'#7a4b33',1);f([(4,-48),(15,-56),(20,-48),(11,-44)],'#4fc05a',1.2);f(box(-6,-16,6,0),'#fff0cf',1.4)
def cart(x,y): f=sp(x,y);sh(x,y,22,4);f(box(-20,-22,20,-5),'#ffc1d6',1.7);stick(x,y-22,24,2.6,'#8a5a40');f([(-24,-42),(24,-42),(0,-58)],'#ffffff',1.7);[ell(x+a,y-3,5,5,INK) for a in(-11,11)];f([(-5,-22),(5,-22),(0,-10)],'#e2a55a',1)
def garden(x,y):
    f=sp(x,y)
    for i in range(3): f(box(-34,-34+i*16,34,-23+i*16),'#a4683f',1.3);[ell(x-26+j*13,y-31+i*16,5,5,['#6fd15a','#ff6a4a','#4bb85a'][(i+j)%3]) for j in range(5)]
def dock(x,y):
    f=sp(x,y);[stick(x+a,y+20,24,4,'#7d5140') for a in(4,34,66,92)]
    for i in range(10): f(box(i*10-4,-9,i*10+5,7),['#d9a062','#c98d52'][i%2],1.1)
def boat(x,y): f=sp(x,y);ell(x,y+7,30,5,INK,.15);f([(-28,-8),(28,-8),(19,6),(-19,6)],'#ff9a4c',1.8);f([(-24,-8),(24,-8),(18,-3),(-18,-3)],'#8a5140',1.2);ink([(x-34,y-14),(x+8,y+3)],2.6,'#fff0cf',1,0,.2)
def surfer(x,y):
    f=sp(x,y);w=[(-70,14),(-46,-2),(-14,-30),(18,-38),(40,-28),(44,-14),(32,-20),(20,-14),(22,2),(48,14)];fill([(x+a,y+b) for a,b in w],'#a9f0ee',1,.6);ink([(x+a,y+b) for a,b in w[:-1]],3.4,'#ffffff',1,0,.6)
    ink([(x-30,y+4),(x+6,y-8)],7,INK,.9,0,.2);ink([(x-28,y+3),(x+4,y-8)],4.6,'#ffcf3f',1,0,.2);brain(x-12,y-6,1.1)
def ball(x,y): sh(x,y,8,2);ell(x,y-8,8,8,'#ffffff');fill([(x-3,y-16),(x+3,y-16),(x+3,y),(x-3,y)],'#ff5a45',1,.2);ink(arc(x,y-8,8,8,0,345,14),1.5,INK,.85,0,.2)
def towel(x,y,c): f=sp(x,y);f([(-22,2),(16,-8),(24,0),(-14,11)],c,1.4);brain(x+4,y+4,.85)
def shell(x,y,s=1): ell(x,y,4.4*s,3.4*s,'#ffb9a0');ink([(x-3*s,y+1),(x,y-3*s),(x+3*s,y+1)],1,INK,.5)
def shoal(x,y): [fill([(x+a-9,y+b),(x+a,y+b-4),(x+a+7,y+b),(x+a+13,y+b-5),(x+a+13,y+b+5),(x+a+7,y+b),(x+a,y+b+4)],'#1f86ad',.55,.3) for a,b in((0,0),(26,-14),(34,10),(58,-3))]
def whale(x,y):
    f=sp(x,y);ell(x,y+6,64,8,'#ffffff',.5);f([(-52,6),(-50,-16),(-26,-32),(8,-30),(34,-14),(46,6)],'#4a83b8',2);fill([(x-50,y+5),(x-40,y-4),(x-10,y+1),(x+20,y+5)],'#dff3fa',1,.3);ell(x-36,y-10,2,2.4,INK);f([(62,4),(66,-18),(52,-32),(68,-28),(76,-38),(82,-26),(98,-26),(80,-14),(76,4)],'#4a83b8',1.8);[ink([(x-16,y-34),(x-16+a,y-54),(x-16+a*2,y-46)],3,'#ffffff',1,0,.3) for a in(-9,9)]
def bell(x,y): f=sp(x,y);stick(x,y,36,4,'#8a5a40');f(box(-14,-40,22,-24),'#7fd3ee',1.6);sh(x,y,10,3)
def net(x,y): [stick(x+a,y,34,3.4,'#8a5a40') for a in(-40,40)];[ink([(x-40,y-32+i*6),(x+40,y-32+i*6)],1.3,'#ffffff',1,0,.3) for i in range(4)];[ink([(x-36+i*9,y-32),(x-36+i*9,y-14)],1.2,'#ffffff',1,0,.3) for i in range(9)]
def bonfire(x,y): ink([(x-11,y+3),(x+11,y-2)],4,'#5a3f30',1);ink([(x-11,y-2),(x+11,y+3)],4,'#5a3f30',1);fill([(x-8,y-2),(x-3,y-13),(x+1,y-25),(x+5,y-12),(x+8,y-3)],'#ee6b35',1,.4);fill([(x-3,y-2),(x+1,y-13),(x+4,y-3)],'#ffd76a',1,.4)
def meadow(x,y,s=1):                            # 高草丛
    for i in range(7): u=(hsh(x,i)-.5)*44;v=(hsh(y,i)-.5)*22;ink([(x+u,y+v),(x+u+2,y+v-9*s),(x+u+7,y+v-14*s)],2.2,'#8fb52e',.9,0,.3)
def lane(a,b,i):                                # 跑道
    raw(f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="#ffa87e" stroke-width="46" stroke-linecap="round"/>')
def lane2(a,b,i):
    if i%4<2: raw(f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="#fff4e6" stroke-width="3.4" stroke-linecap="round"/>')
def coral(x,y,s=1):
    raw(f'<ellipse cx="{x}" cy="{y}" rx="{64*s}" ry="{26*s}" fill="#5cc9dd"/><ellipse cx="{x+6}" cy="{y+2}" rx="{40*s}" ry="{14*s}" fill="#86dde2"/>')
    for i in range(4): u=(i-1.5)*18*s;c=['#ff8fa8','#ffb35c','#ff8fa8','#c79bf0'][i];[ink([(x+u,y+6),(x+u+a,y-9*s)],3.6,c,1,0,.3) for a in(-6,0,6)]

def weights(x,y): f=sp(x,y);sh(x,y,26,4);[stick(x+a,y,20,3,INK) for a in(-16,16)];ink([(x-30,y-20),(x+30,y-20)],4,INK,1,0,.2);[f(arc(u,-20,4.6,h_,0,340,12),c,1.4) for u,h_,c in((-25,12,'#2f8fe6'),(25,12,'#2f8fe6'),(-32,8,'#ffc53b'),(32,8,'#ffc53b'))]
def mat(x,y,c): f=sp(x,y);f([(-26,3),(-20,-9),(26,-9),(20,3)],c,1.4);brain(x,y-1,1)
def hoop(x,y): f=sp(x,y);sh(x,y,12,3);stick(x,y,52,4,'#5b6478');f(box(-17,-66,17,-44),'#ffffff',1.7);f(box(-6,-58,6,-49),'#ffffff',1.1);ink([(x-9,y-44),(x+9,y-44)],3.6,'#ff5a45',1,0,.2);[ink([(x+a,y-43),(x+a*.6,y-34)],1.3,INK,.7,0,.2) for a in(-8,0,8)];ball(x+22,y+2)
# ---------- 情绪森林 ----------
def forest():
    cliff=lambda a: 21.4 if a>=18 else 25 if 9.6<=a<=17.9 else 23.6+(noise(a/3.2,3,23)-.5)*2
    shape(LANDR,-2,0,1.62,39,41,lambda a,b:a<22 and b<cliff(a))
    for k in G: M[k]='grass'
    setw(ravine(RIV,.95))
    C=[(7.3,6.9,3,1.8),(9.4,11.3,2.3,1.5),(11,16.4,3.9,2.3),(17.2,13.6,2.5,2.4),(12.6,21.6,4.6,3),(6.6,21.6,4.6,2.3),(18.8,18.6,2.2,2.2),(16.3,5.6,1.3,.9),(.9,17.0,1.7,1.35),(18.9,15.4,1.6,1.2),(3.2,12.4,.8,.6)]
    PATH=[(7.4,6.4),(6.7,8.4),(8.6,10.0),(9.4,11.9),(9.2,14.2),(10.6,17),(13.2,17.6),(15.9,17.3),(17.3,16.4),(17.4,14.9)];P2=[(10.7,17),(12.0,19),(12.1,21.4)];P3=[(1.2,17.2),(4.4,17.8),(9.5,16.9)]
    for c0,r0,h in[(-2,0,52),(-1,0,96),(0,0,118),(1,0,118),(2,0,70),(-1,-1,84),(0,-1,120),(1,-1,100),(3,0,38),(-3,0,30)]:
        c,r=cr(7.4,5.9);k=(int(c)+c0,int(r)+r0)
        if k in G: G[k]=h;M[k]='rock0'
    ok=lambda k: M[k]=='grass' and near(RIV,*A[k])>1.35+noise(k[0]/3,k[1]/3,12)*.7 and all(ellipse(k,e)>1.02+.5*(noise(k[0]/2.1,k[1]/2.1,9)-.5) for e in C)
    canopy(ok,lambda k:.34 if A[k][0]<12.5 or (A[k][0]>16 and A[k][1]<11.5) else .14)
    way(PATH,trail,9);way(P2,trail,9)
    B(7.5,6.45,cave,1.5);B(9.4,11.7,cabin,1.65);B(9.6,17.0,tent,1.6);B(17.5,14.4,spring,1.55);P(18.6,11.6,peak,1.15,1);B(12.1,22.5,stage,1.7);B(15.9,17.6,bridge,1.25,150)
    for a,b,z in[(3.4,20.3,1.0),(5.6,21.0,1.35),(7.6,20.4,.95),(3.9,22.0,.8),(6.9,22.4,1.6)] : P(a,b,peak,z)
    B(19.3,16.3,banyan,1.05);B(12.9,15.6,board_,1.05)
    B(14.6,22.3,giraffe,1.25,1,-1);B(10.4,23.5,jackal,1.15);B(14.0,23.6,jackal,1.05,1,-1)
    for a,b in[(11.0,23.3),(12.2,23.6),(13.2,23.2)]: P(a,b,seat,28)
    for a,b in[(11.5,24.0),(12.9,24.1)]: P(a,b,brain,1.0)
    for a,b in[(6.0,7.6),(7.5,8.2),(8.3,9.2),(7.9,10.4),(5.6,7.0),(9.2,7.4),(3.5,12.6)]: P(a,b,shroom,R.uniform(.9,1.35))
    for a,b in[(5.9,6.9),(9.1,6.9),(10.9,11.2),(8.4,12.4),(12.2,16.0),(7.9,16.9),(16.1,13.2),(10.3,20.8),(14.4,20.6)]: P(a,b,moodtree,1.1)
    P(.8,17.0,brain,1.1);B(1.7,17.3,tree,1.25,1,0,'#ff8b3d') if 0 else [P(a,b,tree,z,0,'#9fd146') for a,b,z in((.5,17.3,1.15),(1.3,16.8,1.3),(1.95,17.4,1.4))];P(13.6,19.6,brain,1.15);P(16.2,5.7,deer,1.25);P(16.9,5.95,deer,.9,-1)
    for a,b,z in[(12.9,18.4,.9),(17.0,19.1,1),(9.6,9.6,.5)]: P(a,b,stone,z,'#d5d3dc')
    keep=[(16.5,5.8,1.2,1),(7.5,6.5,2.2,2),(9.5,11.7,1.6,2),(10,17,2.2,1.6),(17.5,14.4,1.7,2),(18.5,11.4,1.2,2),(12.1,22.5,1.5,2.4),(12.2,23.8,3.6,1.4),(6.2,21.6,4,2.6),(19,19.8,1.4,1.8),(19.3,16.3,1.4,2.4),(14.6,22.3,.9,1.8),(12.9,15.6,.7,1),(1.3,17.3,1.4,1),(15.9,17.6,1.7,1),(13.6,19.6,.6,.8)]
    def tk(k,a,b):
        if M[k]!='grass' or not away(keep,a,b) or min(near(PATH,a,b),near(P2,a,b))<.55 or near(RIV,a-.3,b)<1.2: return False
        d=min((math.hypot(k[0]-x,k[1]-y) for x,y in T if abs(x-k[0])<5 and abs(y-k[1])<5),default=9);return R.random()<.75*math.exp(-(d-1)*.55)+.03
    for i in range(3): scatter(600,tk,tree,.8,.8,1.12,i%2)
    scatter(60,lambda k,a,b:M[k]=='grass' and away(keep,a,b),bloom,2.4,.8,1.1)
    c,r=cr(7.4,7.4);after.append(lambda:[fly(X(c)+u,Y(r)+v,.9) for u,v in((-90,-10),(-46,30),(38,16),(80,-24),(112,34))]);c2,r2=cr(4.4,9.3);after.append(lambda:birds(X(c2),Y(r2)))
# ---------- 发展峡谷 ----------
def canyon():
    south=lambda a: 44.9 if a<2.4 else 44.2+(noise(a/2.1,9,7)-.5)*1.6
    shape(LANDR,-2,22,2.12,38,51,lambda a,b:a<14.9+(noise(b/2.4,1,3)-.5)*1.4 and b<south(a) and b>22+(1.2 if a<.5 else 0))
    J=[(2.4,31.6),(2.4,37.4),(4.6,38.7),(6.2,37.6),(6.6,35.6),(9.4,35.4),(10.3,37.4),(10.0,39.4),(12,40.6),(13.7,41.4),(13.8,47)]
    for k,(a,b) in A.items(): M[k]='jg' if b>33.4+(noise(a/2.2,3,51)-.4)*2.6 else 'sand'
    # 北边一道岩墙，山洞嵌在上面
    for k,(a,b) in A.items():
        if a>9.6 and b<24.4+(noise(k[0]/3,2,8)-.5)*.6: G[k]=132 if a>11+(noise(b*2,4,2)-.5)*2 and b<23.6 else 88;M[k]='mesa'
    # 大岩台
    F={k:max(1.12*max(0,1-(abs((a-3.6)/5.4)**2.6+abs((b-26.8)/4.3)**2.6)**.5),.62*max(0,1-math.hypot((a-7.2)/3.2,(b-29.4)/2.6)),.8*max(0,1-math.hypot((a-.6)/2.6,(b-29)/2.4)))+.46*(noise(k[0]/4.4,k[1]/3.4,37)-.5)+.08*(noise(k[0]/1.1,k[1]/1.1,34)-.5) for k,(a,b) in A.items() if M[k]=='sand'}
    L={k:sum(v>t for t in(.2,.44,.64,.84,9)) for k,v in F.items()}
    L={(c,r):sorted(L.get((c+i,r+j),v) for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)))[2] for (c,r),v in L.items()}
    for k,v in L.items():
        if v: G[k]=(0,42,92,146,204,204)[v];M[k]='mesa'
    for k,(a,b) in A.items():
        if 31.4<b<34.6 and a<5.6-(b<32.2)*(a>3.6)*1.4 and not(b<32.4 and a<-.8): G[k]=104;M[k]='moss'
    jw=ravine(J,.62,.5)
    setw({k for k in jw if (A[k][1]>34.6 or abs(A[k][0]-2.4)<.62) and A[k][1]>32})
    ox=(8.3,42.0,1.6,.62);setw({k for k in G if ellipse(k,ox)<1.05})
    for k,(a,b) in A.items():
        if k not in water and M[k]=='jg' and (((a-8)/1.5)**2+((b-37.7)/.95)**2<1 or ((a-3.6)/.9)**2+((b-36.6)/.6)**2<1 or ((a-11.6)/.9)**2+((b-39.2)/.55)**2<1): M[k]='bar'
    RAIL=[(12.4,24.6),(12.4,30),(12.2,34),(12.3,38),(12.2,42),(12.6,45)]
    CL=[(8,37.8,2.3,1.8),(8.3,42,2.2,1.25),(11.4,36.4,1.5,2.4),(1.2,35.6,1.2,.8),(5.2,35.2,1.6,.9)]
    ok=lambda k: (M[k]=='jg' and near(J,*A[k])>.95 and near(RAIL,*A[k])>.75 and all(ellipse(k,e)>1 for e in CL) and A[k][1]>34.4) or (M[k]=='moss' and abs(A[k][0]-2.4)>1.0)
    canopy(ok,lambda k:.3 if A[k][1]>38.5 or A[k][0]<2 else .1,53,True)
    way(RAIL,rail,9)
    way([(9.9,33.2),(10.0,31.6),(9.4,30.2),(10.4,27.6),(11.7,26.0)],trail,9)
    way([(-1.4,32.0),(.6,31.3)],foot,15);way([(13.8,31.4),(11.6,32.6),(9.4,32.5),(7.6,32.2)],foot,15)
    k=max((k for k in G if M[k]=='mesa' and A[k][0]<9),key=lambda k:(G[k],-abs(A[k][0]-3.8)-abs(A[k][1]-26.8)));put(k[0]+.5,k[1]+.7,big,flag,1.25)
    B(12.4,24.7,tunnel,1.3);P(12.42,29.4,big,train,1.15);B(8.0,32.1,elephant,.72);B(9.4,32.6,elephant,.8);B(6.6,31.7,elephant,1.0,1) if 0 else B(14.0,31.2,elephant,.75,1)
    B(10.9,31.2,board_,1.05);P(10.2,31.5,brain,1.15)
    for a,b,z in[(13.7,26.4,1.1),(10.4,26.0,.9),(-.9,25.4,1.05),(.2,30.6,.9),(14.2,34.0,.9),(10.0,29.0,.75),(-1.3,29.0,.8)]: P(a,b,cactus,z)
    for a,b,z in[(14.0,29.0,1.15),(13.4,28.7,.75),(14.4,28.4,.6)]: P(a,b,pillar,z)
    B(.6,35.35,dwelling,1.1)
    for a,b,z in[(-.8,37.9,1.0),(.9,40.8,1.05),(4.2,42.4,1.1),(6.4,40.9,.9),(10.7,43.4,.95),(14.2,38.6,.85),(4.3,40.2,.8)]: P(a,b,giant,z)
    for a,b,z,d in[(5.3,35.3,1.05,1),(7.3,34.6,.95,-1),(10.9,34.7,1,1),(9.0,34.1,.8,1),(13.6,36.2,1,-1),(11.0,38.4,.9,1),(6.9,37.0,.85,-1),(3.4,35.7,.9,1),(14.0,40.0,.85,1),(10.2,41.8,.85,1),(11.5,33.6,.8,-1),(7.2,43.1,.85,1)]: P(a,b,palm,z,d)
    for a,b,z in[(4.7,35.9,.9),(8.6,36.4,.85),(9.0,39.0,.9),(7.0,39.4,.85),(3.6,39.7,.9),(10.0,43.6,.85),(11.4,35.9,.8),(9.6,40.7,.85),(13.3,39.1,.8),(6.4,42.8,.8)]: P(a,b,banana,z)
    P(7.9,37.9,capy,1.15);P(8.7,38.15,capy,.8,-1);P(3.6,36.8,capy,.9)
    P(5.4,37.9,macaw,'#ffffff',1.2);P(9.3,35.6,macaw,'#ffffff',1.0,-1);P(12.9,40.4,log);B(7.6,35.75,kayak,1.1)
    for a,b,f in[(2.7,36.1,1),(4.2,38.6,0),(6.3,36.6,1),(10.2,38.4,0),(10.6,40.0,1),(13.9,42.6,1),(2.2,37.1,0),(7.4,42.1,1),(9.3,42.2,0)]: P(a,b,pad,f)
    B(8.4,43.0,mist,1.05)
    scatter(90,lambda k,a,b:M[k]=='sand' and near(RAIL,a,b)>.7 and not(6<a<15 and 30.8<b<33),stone,1.7,.45,1.05,'#efb06f')
    scatter(120,lambda k,a,b:M[k]=='jg' and near(RAIL,a,b)>.5,bloom,2,.8,1.1)
# ---------- 番茄平原 ----------
def plains():
    # 北边在总图上和森林接壤，是直的；单独成图时改成有岬角和小湾的海岸
    N=coast([(16.4,24.6),(17.3,23.5),(18.5,23.1),(19.2,22.1),(21.0,21.9),(21.8,21.0),(24.4,20.8),(25.2,21.8),(26.6,22.1),(27.6,22.9),(29.4,22.8),(30.1,22.0),(31.9,21.8),(32.6,22.9),(33.6,23.3),(34.2,24.7),(35,25.2)])
    shape(LANDR+[(18,24,16,34)],16,21.6,1.98,39,46,lambda a,b:a>16.7+(noise(b/2,2,4)-.5)*1.2 and N(a)<b<42.6,r0=-5)
    for k,(a,b) in A.items():
        M[k]='plains'
        if ((a-21)/3.7)**2+((b-26)/2.75)**2<1.02+.3*(noise(k[0]/2,k[1]/2,71)-.5): M[k]='crop';G[k]=10
        if ((a-29.4)/1.75)**2+((b-39.6)/1.15)**2<1: M[k]='knoll';G[k]=34
        if 22.7<a<29.6 and 31.3<b<33.3: M[k]='plaza'
        if ((a-19.2)/1.5)**2+((b-31.9)/.8)**2<1.1+.3*(noise(k[0]/2,k[1]/2,73)-.5): M[k]='crop';G[k]=10
        if M[k]=='plains' and noise(a/2.6+3,b/1.7,77)>.63: COL[k]='#b4d63c'
    GREEN.add('knoll')
    RAIL=[(19.2,43.4),(19.2,38),(19.2,35.6),(21.6,33.7),(29.4,33.7),(32.0,35.6),(32.0,40.4)]
    roads=[[(21.2,30.4),(32.6,30.4)],[(25.6,30.4),(25.6,24.9),(27.6,24.9)],[(30.6,28.8),(30.6,30.6)],[(24.7,30.6),(24.7,31.4)],[(22.9,34.5),(22.9,36.4),(26.9,36.4),(26.9,41.4),(22.2,41.4)]]
    for q in roads: road(q)
    way(RAIL,rail,9);way([(22.7,37.9),(23.8,35.6),(26.6,32.2),(28.6,29.6),(30.2,28.9)],hoof,13)
    B(27.8,24.5,freezer,1.35);B(31.1,28.5,green,1.7);B(24.2,29.0,scare,1.35);B(24.7,33.0,station,1.4);B(28.0,33.28,platform,1.0);B(27.0,33.98,trainh,1.15)
    B(24.7,40.1,tomato,1.85);B(29.4,39.7,mill,1.5);B(32.0,41.5,ramp,1.2)
    B(21.7,39.0,fence,1.0,190,90);B(21.0,38.6,sheep,1.15);B(22.3,38.2,sheep,1.05,-1);B(21.7,37.95,sheep,.9)
    for a,b in[(21.1,32.0),(21.3,30.9),(24.7,27.6)]: B(a,b,crate,1.1)
    P(23.4,31.9,brain,1.2);P(26.2,32.0,brain,1.0);P(20.6,33.2,brain,1.1);P(26.9,38.4,brain,1.25);P(25.8,26.4,brain,1.0);P(23.0,31.3,seat,30)
    scatter(26,lambda k,a,b:M[k]=='crop',crate,9,1,1) if 0 else None
    rd=lambda a,b:min([near(q,a,b) for q in roads]+[near(RAIL,a,b)])
    PG=('#5fc852','#4fbb4b','#2c8740','#3da44a')
    KP=[(27.8,24.5,1.7,1.7),(31,28,2.6,2.6),(24.2,28.6,1,1.5),(24.7,39.4,2.1,2.6),(29.4,39.2,2.4,2.4),(32,41.2,1,1.4),(21.7,38.4,1.9,1.5),(26,32.8,4.4,1.8)]
    edge_=lambda a,b:min(a-16.8,34.8-a,b-N(a),42.4-b)
    canopy(lambda k:M[k]=='plains' and rd(*A[k])>1.0 and all(ellipse(k,e)>1 for e in KP) and edge_(*A[k])<2.6 and all(M.get((k[0],k[1]+j))!='crop' for j in(-1,0,1,2)),lambda k:.33-.17*edge_(*A[k]),21,False,(40,60),PG)
    rise(lambda k:M[k]=='plains' and k not in T and rd(*A[k])>.9 and all(ellipse(k,e)>1.15 for e in KP) and 1.2<edge_(*A[k]) and not any(M.get((k[0]+i,k[1]+j))=='crop' for i in range(-2,3) for j in range(-2,3)),29,(18,36),(.56,.72))
    scatter(110,lambda k,a,b:M[k]=='plains' and COL.get(k),meadow,.9,.9,1.3)
    keep=[(27.8,24.5,1.3,1.4),(31,28.5,2.6,2.8),(24.2,29,.8,1.4),(26,33.6,5,2),(24.7,40.1,1.8,3),(29.4,39.7,2.2,3),(32,41.5,1,1.6),(21.7,39,1.6,1.6),(23.4,31.9,1,1),(27,38.4,.6,.6)]
    def tk(k,a,b):                                # 树只沿着岛边和羊圈、菜田旁边长，中间留空
        d=min(a-16.8,34.6-a,b-N(a),42-b);return M[k]=='plains' and rd(a,b)>.6 and away(keep,a,b) and noise(k[0]/3,k[1]/3,8)>.42 and R.random()<math.exp(-max(0,d-.5)*1.2)
    scatter(900,tk,tree,1.0,.85,1.25,0,'#4cc05f');scatter(130,lambda k,a,b:M[k]=='plains' and rd(a,b)>.6 and away(keep,a,b),bloom,1.9,.8,1.15)
    0
# ---------- 好生活之城 ----------
def town():
    ZONE={'gym':('#ffc09a','#ffb78f','#ffae84'),'mid':('#d9f57e','#cff06f','#c5e963'),'lav':('#cfc6fb','#c6bcf8','#bdb2f4'),'cream':('#ffeaa6','#ffe497','#ffdd88'),'park':('#86e39a','#7bdc90','#70d486')}
    GREEN.update(ZONE)
    # 北边在总图上和平原、峡谷接壤，是直的；单独成图时改成有岬角和小湾的海岸
    N=coast([(.4,46.4),(1.4,44.6),(3.2,43.9),(4.6,42.3),(6.6,41.0),(8.4,41.4),(9.6,43.0),(11.0,43.5),(12.0,42.2),(13.6,40.7),(16.2,40.4),(18.2,41.2),(19.3,42.7),(20.8,43.3),(22.4,42.9),(23.4,41.5),(24.8,41.3),(25.6,42.9),(26.2,45)])
    shape(LANDR+[(39,43,0,26)],.6,42.6,1.6,42,39,lambda a,b:b>N(a) and 0<=a<26 and (a>1 or b>46),r0=-5)
    RT=(15.2,56.4,4.7,4.3)
    for k,(a,b) in A.items():
        M[k]='town'
        if ((a-5.2)/4.5)**2+((b-54)/3.5)**2<1+.3*(noise(k[0]/2,k[1]/2,3)-.5): M[k]='lav'
        if a<12.6 and b>59.4+(noise(k[0]/2,3,3)-.5)*1.2: M[k]='park'
        if a>22.4 and 53.4<b<63: M[k]='cream'
        if 15.6<a<21.05 and 47.2+(noise(k[0]/2,6,3)-.5)*.5<b<52.2: M[k]='gym'
        if abs((a-RT[0])/(RT[2]*.93))**3.6+abs((b-RT[1]-.5)/(RT[3]*.95))**3.6<1.02: M[k]='mid'
        # 地块图里每个分区一块明显的底色（总图才需要收着，免得和别的地块花在一起）
        n=noise(k[0]/3.8,k[1]/3.8,44);n=0 if n>.6 else 1 if n>.4 else 2
        if M[k] in ZONE: COL[k]=ZONE[M[k]][n]
        if 21<a<22.35: M[k]='road'
        0
    roofs=[(5.4,9.2,46.2),(2.6,4.6,48.2),(8.0,11.2,49.4),(23.0,25.4,48.7),(23.0,25.4,51.9),(1.8,4.4,45.0),(14.6,16.9,62.3),(18.6,20.4,61.8)]
    for a0,a1,b in roofs:
        c0,r0=cr(a0,b);c1,_=cr(a1,b);r0=int(r0)
        for c in range(int(c0),int(c1)+1):
            if M.get((c,r0)) in('town','park'):    # 房顶粉和黄，一栋里可以拼两色
                M[c,r0]='hs';G[c,r0]=36+(12 if hsh(int(c0),r0,(c-int(c0))//2)>.5 else 0);i=roofs.index((a0,a1,b));COL[c,r0]=('#f87c9d','#ffc53b')[(i in(1,5,6))^(c-c0>=(int(c1)-int(c0)+1)*(.34,2,.6,2,2,.5,2,.55)[i])]
    way([(12.9,42.9),(12.9,44.4),(14.0,46.0),(15.6,46.4),(17.0,45.6),(18.8,43.9),(19.2,42.8)] if 0 else [(12.7,40.4),(12.6,43.4),(12.9,45.4),(14.7,46.2),(16.7,46.0),(18.1,44.8),(18.3,43.0),(18.2,40.4)],rail,9)
    for q in[[(14.8,46.9),(14.8,51.9)],[(14.8,49.7),(12.6,50.4),(6.4,50.6),(6.0,53.9)],[(10.4,55.6),(6.3,55.4)],[(20,56.6),(25,56.8)],[(14.8,50.55),(24.8,50.55)],[(12.4,60.6),(9.6,62.0),(5.4,62.0)]]: road(q)
    ring_=[(RT[0]+RT[2]*.93*math.copysign(abs(math.cos(t))**.55,math.cos(t)),RT[1]+.5+RT[3]*.95*math.copysign(abs(math.sin(t))**.55,math.sin(t))) for t in [i*math.pi/24 for i in range(49)]]
    way(ring_,lane,9);way(ring_,lane2,9)
    MP=('#4ec9a4','#40bc98','#1f8d78','#2fa58c')
    KT=[(9.2,58.9,1.5,1.3),(6.3,60.4,1.9,1.5),(3.6,61.3,1.4,.9),(8.7,63.2,1.3,1),(5.6,63.6,1.4,.9),(10.8,62.2,1.2,.9),(9,61.8,4,.7),(2.7,52.7,1.3,1),(6.4,53.4,2.6,2.4),(8.4,57,1.4,1),(4.6,57.9,1.5,1.1),(8.5,51.8,1.1,.8),(3,56.4,1.8,1.3),(24.2,46.2,1.9,1.6)]
    canopy(lambda k:M[k] in('town','park','lav') and (A[k][0]<12.4 and A[k][1]>50 and (A[k][1]>58.4 or A[k][0]<3.4 or A[k][1]<52.6) or A[k][1]<45.6 and not 11<A[k][0]<20.6) and near(ring_,*A[k])>1 and all(ellipse(k,e)>1 for e in KT) and all(M.get((k[0],k[1]+j))!='hs' for j in(-1,0,1,2)) and near([(14.8,49.7),(12.6,50.4),(6.4,50.6)],*A[k])>.7,lambda k:.2 if M[k]=='park' else .13,9,False,(38,56),MP)
    for i in range(12): P(21.65,44.4+i*1.72,dash)
    P(21.65,56.7,zebra);P(21.65,50.5,zebra)
    B(21.35,47.3,car,1.15,'#ff6a4a');B(21.95,52.6,car,1.15,'#ffd23f');B(21.35,60.2,car,1.15,'#38b6c8');B(20.7,57.4,tlight,1.0);B(22.65,51.35,tlight,1.0)
    B(14.7,47.0,stop,1.15);B(15.2,59.5,ferris,2.05);B(6.0,54.2,sleep,1.75);B(18.35,50.0,gym,2.6);B(16.4,51.72,weights,1.25);B(17.6,51.55,mat,1.2,'#5cc8e0');B(18.8,51.7,mat,1.2,'#ffe27a');B(20.2,51.7,hoop,1.25);P(19.55,51.6,brain,1.15)
    for a,b,z in[(14.4,42.3,1.2),(15.2,42.9,1.35),(16.4,42.1,1.1),(10.6,44.4,1.1)]: P(a,b,tree,z,0,['#3cc3a0','#55cfae','#2fb394'][int(a*3)%3])
    P(15.9,43.6,brain,1.1);P(14.9,41.6,bloom,1);P(16.6,43.0,bloom,1)
    P(24.6,45.6,tower,92);P(23.6,46.1,tower,60,'#a5ecd8')
    B(12.7,48.7,fountain,1.1);B(18.1,60.0,carousel,1.05) if 0 else B(16.9,49.0,carousel,1.15) if 0 else B(9.2,59.2,carousel,1.1)
    B(2.9,56.9,annex,1.15)
    B(2.7,53.0,nap,1.15);B(8.4,57.3,nap,1.1);B(4.6,57.9,zsheep,1.0);B(8.5,52.0,zsheep,.9)
    for a,b in[(4.3,55.7),(7.9,55.0),(5.0,51.6)]: P(a,b,lamp)
    B(24.05,55.9,food,1.2,0);B(23.95,55.95,food,1.15,2);B(23.55,58.9,food,1.3,1);B(23.2,60.6,pudding,1.25);B(24.5,60.8,onigiri,1.2);B(23.5,62.3,garden,.95);B(23.4,53.9,cart,.9) if 0 else B(20.2,63.2,cart,1.0);B(17.4,64.3,table,1.0) if 0 else B(24.6,62.9,apple,1.0) if 0 else B(24.6,54.3,apple,1.2)
    B(18.9,63.6,table,.95)
    B(6.3,60.9,pavilion,1.2);B(3.6,61.4,sandpit,1.0);B(8.7,63.5,slide,1.1);B(5.6,63.9,swing,1.1);B(10.8,62.4,seesaw,1.0)
    for a,b,z in[(13.4,61.7,1.2),(17.0,63.6,1.1),(7.4,62.4,1.05),(13.6,48.0,1.05),(23.1,57.4,1.0),(9.9,54.6,1.0),(9.9,57.0,1.1)]: P(a,b,brain,z)
    keep=[(14.7,47,1.6,1.4),(15.2,59.5,5.2,8.2),(6,54.2,1.9,3.2),(18.3,51.9,3,5),(24.2,46,1.4,2),(2.7,53,.9,1),(8.4,57.3,.9,1),(4.6,57.9,.7,1),(8.5,52,.7,1),(24,56.2,2.4,2.2),(24,59.2,1.6,1.4),(23.6,61.6,1,1.2),(20.2,63.2,.8,1.2),(24.6,54.3,.8,1.2),(18.9,63.6,1.6,.9),(6.3,60.9,1.1,1.6),(3.6,61.4,1,.7),(8.7,63.5,.8,1),(5.6,63.9,.8,1),(10.8,62.4,.7,.7),(14.8,50,.6,5),(9.2,59.2,1.1,1.7),(7.4,62.4,.6,1),(9.9,54.6,.7,1),(11,58.6,.7,1),(12.7,48.7,1,1.2),(13.6,48,.6,.8)]
    st=lambda a,b:min(near(q,a,b) for q in[[(14.8,46.9),(14.8,51.9)],[(12.6,50.4),(6.4,50.6),(6.0,53.9)],[(14.8,50.55),(24.8,50.55)],[(12.4,60.6),(9.6,62),(5.4,62)]])
    MG=['#3cc3a0','#55cfae','#2fb394']
    def tk(k,a,b):
        m=M[k];return m in('town','park','lav') and away(keep,a,b) and st(a,b)>.7 and all(M.get((k[0],k[1]+q))!='hs' for q in(1,2)) and b>45.4 and R.random()<{'park':.7,'lav':.28,'town':.16}[m]
    for c_ in MG: scatter(110,tk,tree,1.7,.9,1.25,0,c_)
    scatter(70,lambda k,a,b:M[k] in('park','town','lav','mid') and away(keep,a,b) and st(a,b)>.6,bloom,2.4,.8,1.05)
    after.append(lambda:big(X(1.6),Y(-3.2),balloon,1.35))
# ---------- 正念海洋 ----------
def island():
    K.DEP=-36;global cr
    MOVE=((-4.2,3.7),(-.2,-.2),(7.2,-1.6))       # 照用户改的总图：灯塔在西北，专项上（尖顶屋）在东，专项下（草棚）在南
    which=lambda a,b:1 if a<30.6 and b<12 else 2 if a>31.6 and b<14.9 else 0
    old=lambda a,b:(lambda m:(a-m[0],b-m[1]))(MOVE[which(a,b)])
    home=lambda a,b:0 if a>29.9 else 1 if b<11 else 2
    raw_cr=cr;cr=lambda a,b:(lambda m:raw_cr(a+m[0],b+m[1]))(MOVE[home(a,b)])
    isle=lambda a,b:inside(ISLE,*old(a,b)) and home(*old(a,b))==which(a,b) and (lambda p,q:math.hypot((p-29.1)/.75,(q-10.0)/.62)>1 and not(p>28.6 and q<8.2))(*old(a,b))
    shape([(0,99,0,99)],24.4,6.1,3.55,43,53,isle,.42)
    for k in A: A[k]=old(*A[k])
    for k,(a,b) in A.items():
        M[k]='isl';n=noise(k[0]/3.6,k[1]/2.6,40);COL[k]='#fff0c2' if n>.62 else '#ffe6a4' if n<.36 else '#ffebb3'
        if ((a-27.3)/1.0)**2+((b-8.45)/.62)**2<1+.4*(noise(k[0]/2,k[1]/2,3)-.5): M[k]='knoll';G[k]=26;COL.pop(k)
        if ((a-33.4)/1.15)**2+((b-13.9)/.55)**2<1+.4*(noise(k[0]/2,k[1]/2,4)-.5) or ((a-26.7)/.85)**2+((b-14.7)/.5)**2<1: M[k]='lawn';COL.pop(k,None)
    setw({k for k in G if ((A[k][0]-32.25)/.62)**2+((A[k][1]-16.0)/.3)**2<1 or ((A[k][0]-26.0)/.5)**2+((A[k][1]-15.45)/.22)**2<1})
    GREEN.add('knoll')
    way([(27.3,8.75),(27.2,9.2),(27.9,9.35),(28.6,9.05)],trail,9);way([(26.9,15.1),(27.6,15.3),(28.8,14.9)],trail,9);way([(31.3,14.9),(32.4,15.0),(33.3,14.7)],trail,9);way([(33.3,14.8),(33.5,16.2)],trail,9)
    IK=[(27.3,8.6,1.25,1.0),(33.4,14.1,1.45,.75),(26.8,14.8,1.0,.8),(34.95,14.6,.9,.5),(27.4,9.5,2,.6)]
    canopy(lambda k:M[k] in('isl','lawn') and all(ellipse(k,e)>1 for e in IK) and (A[k][1]<8.35 or 12.6<A[k][1]<(14.25 if A[k][0]>30 else 14.3)) ,lambda k:.3 if A[k][1]<(13.4 if A[k][0]>30 else 13.9) else .1,33,True,(40,60))
    B(26.0,9.4,umb,1.25,'#ff6f8f');P(26.35,9.55,brain,1.3);P(27.6,9.75,brain,1.1);B(28.55,8.95,bell,1.0);B(28.75,9.2,dock,1.1)
    for a,b,z,d in[(25.5,9.0,1.45,-1),(26.3,8.1,1.15,-1),(28.3,8.3,1.35,1),(28.2,9.75,1.1,1),(25.9,14.6,1.35,-1),(28.4,14.1,1.2,1),(25.6,15.8,1.1,-1),(31.9,13.5,1.4,-1),(35.2,13.8,1.5,1),(35.6,15.2,1.15,1),(32.1,16.0,1.0,-1),(34.7,13.1,1.05,1)]: P(a,b,palm,z,d) if (int(cr(a,b)[0]),int(cr(a,b)[1])) not in T else 0
    B(26.8,14.95,hut,1.75);B(27.9,15.7,towel,1.15,'#8fd6e8');P(26.75,15.75,brain,1.15)
    for a,b,z in[(27.2,15.85,1),(27.35,15.7,.7),(25.4,15.2,.8),(28.7,15.6,.8),(31.4,15.8,.9),(35.4,15.8,.8)]: P(a,b,stone,z,'#e9dcc0')
    B(33.4,14.35,tiki,1.85);B(35.0,14.75,board,1.35,'#ff9a3d');B(34.72,14.7,board,1.35,'#ff6f8f');B(35.25,14.82,board,1.3,'#38b6e8')
    B(32.1,15.55,net,1.15);B(32.7,15.35,ball,1.1);P(31.45,15.6,brain,1.2);P(33.15,16.0,brain,1.2)
    B(34.75,15.85,umb,1.25,'#2f9fe6');B(34.35,15.98,towel,1.1,'#ffd23f');B(33.9,15.45,bonfire,1.15);P(33.55,15.55,brain,1.15);P(34.25,15.3,brain,1.05);B(33.0,16.7,umb,1.25,'#fb4d38');B(33.5,16.8,towel,1.1,'#ff9fbf')
    scatter(60,lambda k,a,b:M[k]=='isl',shell,3,.9,1.3);scatter(60,lambda k,a,b:M[k] in('lawn','knoll'),bloom,1.8,.8,1.1)
    at=lambda a,b,fn,s,*z:after.append(lambda:big(X(raw_cr(a,b)[0]),Y(raw_cr(a,b)[1]),fn,s,*z))   # 海里的东西直接写新位置
    at(25.9,13.2,sail,1.5);at(33.9,8.7,whale,1.15);at(31.1,10.9,ring,1.2);at(34.3,17.4,surfer,1.55);at(25.3,16.6,coral,1.4);at(33.9,19.9,coral,1.3);at(31.6,7.6,coral,1.2)
    at(35.0,10.0,shoal,1.1);at(25.6,19.6,shoal,1.0);at(33.4,15.9,shoal,1.0);at(35.6,18.9,boat,1.2);at(25.7,14.9,birds,1.1)
    lx,ly=cr(27.3,8.72);after.append(lambda:big(X(lx),Y(ly)-26,beam,2.0));after.append(lambda:big(X(lx),Y(ly)-26,light,2.0))   # 光盖在两座岛上面，塔身再画一遍压住光
# ---------- 出图：每块地单开一个进程，互不影响 ----------
TILES={k:globals().get(v) for k,v in {'情绪森林':'forest','发展峡谷':'canyon','番茄平原':'plains','好生活之城':'town','正念海洋':'island'}.items()}
if __name__=='__main__':
    if len(sys.argv)==2: TILES[sys.argv[1]]();render(sys.argv[1])
    else:
        ps=[subprocess.Popen([sys.executable,__file__,n]) for n in TILES]   # 五张同时画
        if any([p.wait() for p in ps]): sys.exit(1)
