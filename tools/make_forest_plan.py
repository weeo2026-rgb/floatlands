"""情绪森林布局：一份数据，同时生成
  1. 草图   docs/地块草图/情绪森林_平面示意图.svg
  2. 游戏用  src/biomes/forest-plan.js（地形格子、树、道具位置）
改布局就改这里的坐标（u 向东、v 向南，1 = 游戏里 1 格），再跑：python3 tools/make_forest_plan.py"""
import math,random,os,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
random.seed(7)
P=62;OX,OY=40+7*P,150+7*P
X=lambda u:OX+u*P
Y=lambda v:OY+v*P
o=[]
def a(s):o.append(s)
FONT='font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,sans-serif"'
INK='#1f2a44'
def T(x,y,s,size=17,fill=INK,w=400,anchor='start',halo=False):
    h=''
    if halo:a(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" font-weight="{w}" text-anchor="{anchor}">{s}</text>')
    a(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" font-weight="{w}" text-anchor="{anchor}"{h}>{s}</text>')
cells=[(i-6.5,j-6.5) for i in range(14) for j in range(14)]
cells=[c for c in cells if abs(c[0])+abs(c[1])<=11]
def bez(p0,p1,p2,p3,n=40):
    return [tuple((1-t)**3*p0[k]+3*(1-t)**2*t*p1[k]+3*(1-t)*t*t*p2[k]+t**3*p3[k] for k in(0,1)) for t in [i/n for i in range(n+1)]]
Z={ # 中心、空地半径(x,y)、颜色
 'ebp':((1.0,.5),(1.95,1.8),'#ffe9a8'),
 'cbt':((-4.4,-.7),(1.5,1.35),'#cfe0ff'),
 'anx':((-3.6,-5.0),(1.35,1.1),'#e2d0f5'),
 'care':((5.0,-.9),(1.65,1.15),'#c5ecd9'),
 'talk':((-.4,5.0),(2.4,1.4),'#ffd9c2')}
stream=bez((1.4,-7.2),(.9,-4.6),(-1.5,-4.2),(-1.5,-1.4))+bez((-1.5,-1.4),(-1.5,2.2),(-3.4,2.5),(-7.2,2.5))
spring=(5.0,-3.0) # 露天温泉，2×2 格
SPR={(4.5,-3.5),(5.5,-3.5),(4.5,-2.5),(5.5,-2.5)}
volcano=(3.85,-5.35,1.3) # 温和的小火山：x,z,山脚半径
branch=bez((.35,-4.5),(1.6,-4.7),(2.6,-3.4),(4.6,-3.4))
water=[stream,branch]
trunk=bez((1.0,.5),(.2,.2),(-.4,-.5),(-1.5,-.5))+bez((-1.5,-.5),(-2.4,-.5),(-3.2,-.6),(-4.4,-.7))
maze=bez((-4.4,-.7),(-6.3,-.9),(-6.5,-1.5),(-6.45,-2.5))+bez((-6.45,-2.5),(-6.4,-3.8),(-4.9,-3.35),(-3.4,-3.45))+bez((-3.4,-3.45),(-2.2,-3.5),(-2.3,-4.3),(-3.2,-4.7))
care=bez((1.0,.5),(2.4,.6),(3.0,-.6),(4.2,-.7))
talk=bez((1.0,.5),(1.3,2.4),(-.4,2.8),(-.4,4.4))
gate=bez((1.0,.5),(2.4,1.4),(3.4,2.4),(4.7,3.5))
paths=[trunk,maze,care,talk,gate]
D=lambda p,q:math.hypot(p[0]-q[0],p[1]-q[1])
dp=lambda p,ln:min(D(p,q) for q in ln)
cl=lambda x:math.floor(x)+.5
S0=set(cells)
land=lambda p:(cl(p[0]),cl(p[1])) in S0
def raster(ln): # 折线 → 上下左右相连的格子
    out=[]
    for i in range(len(ln)-1):
        n=max(1,int(D(ln[i],ln[i+1])/.03))
        for k in range(n+1):
            c=(cl(ln[i][0]+(ln[i+1][0]-ln[i][0])*k/n),cl(ln[i][1]+(ln[i+1][1]-ln[i][1])*k/n))
            if c in S0 and (not out or out[-1]!=c):
                if out and out[-1][0]!=c[0] and out[-1][1]!=c[1]:out.append((out[-1][0],c[1]))
                out.append(c)
    return out
WC=set(raster(stream))|set(raster(branch))|SPR
def inz(p,k,m=0):
    (cx,cy),(rx,ry),_=Z[k];return ((p[0]-cx)/(rx+m))**2+((p[1]-cy)/(ry+m))**2<1
PC=set(c for l in paths for c in raster(l))-WC
ZC={c:k for k in Z for c in cells if c not in WC and inz(c,k)}
# 溪流以西（只能过桥进）：从左上角漫开
west={(-6.5,-.5)};q=[(-6.5,-.5)]
while q:
    x,y=q.pop()
    for d in((1,0),(-1,0),(0,1),(0,-1)):
        c=(x+d[0],y+d[1])
        if c in S0 and c not in WC and c not in west:west.add(c);q.append(c)
def height(c):
    u,v=c
    if c in WC:return 0
    if c in west:
        if v<-4:return 1.0
        if v<-2:return .75
        return .25 if u>-3 else .5          # 桥头低，往里一层层抬高
    if v<-5 and u>1:return .5
    if u<-4 and v>4:return .75 if u<-5 and v>4.9 else .5   # 西南角一个小坡
    return .25
# 道具。情绪树前 6 棵的顺序对应旧存档，别调换；后 6 棵是同样六种情绪的第二棵
EN=['开心','焦虑','生气','难过','平静','满足']
emo=list(zip(EN*2,[-.5,-2.0,-6.25,6.4,-5.35,-.65, 2.65,-5.35,-3.45,-3.55,6.5,6.4],[-1.75,-5.6,.45,.65,-5.5,2.5, 5.1,-4.1,4.35,.75,-3.2,-1.5]))
house=(-4.5,-1.6);tent=(2.0,-.6);fire=(1.0,.5);gateP=(4.7,3.5)
mush=[(-5.75,-2.35),(-4.9,-2.95),(-3.1,-2.9),(-4.8,-4.95),(-2.65,-5.3),(-4.4,-4.3)]
logs=[(-.29,4.68,-135),(-.97,5.36,-135)] # 剧场正前方并排两根，坐下面朝舞台
animals=[('长颈鹿',-1.9,5.55),('豺狗',.95,5.75),('豺狗',1.2,4.5)]
# 地标：山洞（焦虑应对）、大榕树（自我关怀）、关系剧场 + 金合欢（人际沟通）、悬赏板（情绪EBP）
cave=(-3.65,-6.0);banyan=(3.5,-2.4);hut=(-2.15,3.5);acacia=[(-3.15,5.75),(2.0,6.45)];board=(-.35,1.6)
marks=[(cave,1.7),(banyan,1.9),(hut,1.7),(board,1.5)]+[(p,1.5) for p in acacia]
# 种树：密区松树，中区稀疏圆树，空区不种
def dens(p):
    u,v=p
    if v<-2.2 and u<-.2:return 'D'          # 左上：焦虑应对四周
    if u<-4.6 and v<1.7:return 'D'
    if v<-4.4:return 'D'                    # 北边缘背景林
    return 'M'
trees=[];cand=[(random.uniform(-6.8,6.8),random.uniform(-6.8,6.8)) for _ in range(9000)]
for p in cand:
    if not all(land((p[0]+dx,p[1]+dy)) for dx in(-.25,.25) for dy in(-.25,.25)):continue
    if any(dp(p,l)<.72 for l in paths) or dp(p,stream)<.6:continue
    if (cl(p[0]),cl(p[1])) in WC|PC or any((cl(p[0]+dx),cl(p[1]+dy)) in WC for dx in(-.2,.2) for dy in(-.2,.2)):continue
    if any(inz(p,k,.25) for k in Z):continue
    if any(D(p,q[1:])<.95 for q in emo) or D(p,house)<1.05 or D(p,tent)<1 or D(p,gateP)<1.15 or any(D(p,m)<.5 for m in mush) or any(D(p,q)<r0 for q,r0 in marks):continue
    d=dens(p);gap=.86 if d=='D' else 1.75
    if any(D(p,q)<(gap if d==e else 1.0) for q,e in trees):continue
    trees.append((p,d))
# 大石头：挨着树脚，或者放在离什么都远的空草地上；不碰路、分区空地和道具
ST=[(u,v) for _,u,v in emo]+mush+[house,tent,fire,gateP]+[p for p,_ in marks]
rocks=[]
def rock_ok(p):
    c=(cl(p[0]),cl(p[1]))
    return c in S0 and c not in WC|PC and c not in ZC and all(land((p[0]+a1,p[1]+b1)) and (cl(p[0]+a1),cl(p[1]+b1)) not in WC for a1 in(-.32,.32) for b1 in(-.32,.32)) and all(dp(p,l)>.95 for l in paths) and all(D(p,q)>.95 for q in ST) and all(D(p,q)>1.5 for q,_ in rocks)
for _ in range(4000):
    if len(rocks)>=13:break
    (u,v),_d=random.choice(trees);a0=random.uniform(0,6.28);p=(u+math.cos(a0)*.5,v+math.sin(a0)*.5)
    if rock_ok(p) and all(D(p,q)>.42 for q,_ in trees):rocks.append((p,random.uniform(1.1,1.6)))
gaps=sorted(cand,key=lambda p:-min(D(p,q) for q in ST+[t for t,_ in trees]))
for p in gaps[:900]:
    if len(rocks)>=18:break
    if rock_ok(p):rocks.append((p,random.uniform(1.6,2.3)))
# 东北角原来的松林换成小火山（放在随机种树之后删，别处的树才不会跟着变）；山脚两边补两棵圆树
NE=lambda p:p[0]>1 and p[1]<-4.2
trees=[t for t in trees if not NE(t[0])]+[((2.05,-5.75),'M'),((6.15,-4.6),'M')]
rocks=[r for r in rocks if not(NE(r[0]) and D(r[0],volcano)<volcano[2]+.55) and all(D(r[0],t)>.42 for t in [(2.05,-5.75),(6.15,-4.6)])]
# 路面同色碎石、路边蒲公英和小野花
def along(ln,step):
    acc=0
    for i in range(1,len(ln)):
        l=D(ln[i-1],ln[i]);acc+=l
        if acc>=step:
            acc=0;n=l or 1;yield ln[i],(-(ln[i][1]-ln[i-1][1])/n,(ln[i][0]-ln[i-1][0])/n)
def side(p,n,d):return (p[0]+n[0]*d,p[1]+n[1]*d)
pebble=[];dande=[];wild=[]
for ln in paths:
    for p,n in along(ln,.24):
        q=side(p,n,random.choice((-1,1))*random.uniform(.12,.44));c=(cl(q[0]),cl(q[1]))
        if c in PC and random.random()<.8:pebble.append((*q,random.uniform(.028,.062)))
    for p,n in along(ln,.5):
        q=side(p,n,random.choice((-1,1))*random.uniform(.5,.68))
        if not land(q) or (cl(q[0]),cl(q[1])) in WC or any(D(q,o1)<.5 for o1 in ST):continue
        (dande if random.random()<.4 else wild).append(q)
# 人际沟通那片：普通圆树和情绪树都换成金合欢（前两棵是大的地标树）
savanna=lambda u,v:v>2.9 and u<3.3
acacia+=[p for p,d in trees if d=='M' and savanna(*p)];trees=[(p,d) for p,d in trees if d=='D' or not savanna(*p)]
# 自我关怀的「满足」「难过」往南挪一点，别挡住温泉（同样放在种树之后）
emo[11]=(emo[11][0],6.5,-.3);emo[3]=(emo[3][0],6.45,.85)
assert all(D(e[1:],t[0])>.9 for e in(emo[11],emo[3]) for t in trees)
emoAc=[i for i,(_,u,v) in enumerate(emo) if savanna(u,v)]
# 小溪里的浮萍叶子 (x,z,半径)、莲花 (x,z,大小)，只占一两格（温泉太烫，挪到榕树后面的小溪）
pads=[(1.45,-4.4,.17),(1.78,-4.22,.13),(1.72,-4.62,.14),(2.12,-4.3,.12),(1.2,-4.7,.09),(2.35,-4.55,.1)]
lotus=[(1.72,-4.62,1.15),(1.95,-4.2,.9)]
assert all((cl(u),cl(v)) in WC for u,v,_ in pads+lotus)
nD=sum(d=='D' for _,d in trees);nM=len(trees)-nD;total=len(trees)+len(emo)+len(acacia)
print('land',len(cells),'pine',nD,'round',nM,'total+emo',total)
W,H=1560,1110
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" {FONT}>')
a(f'<rect width="{W}" height="{H}" fill="#eaf6fb"/>')
T(40,58,'情绪森林 · 平面示意图',34,w=700)
T(40,94,'上方为北。绿色范围就是整块地，一小格 = 游戏里 1 格。虚线是推荐路线，游戏里不画线、不上锁。',18,'#52607a')
S=set(cells)
a('<g>')
for u,v in cells:a(f'<rect x="{X(u-.5)+0:.1f}" y="{Y(v-.5)+12:.1f}" width="{P}" height="{P}" fill="#9a7a56"/>')
for u,v in cells:a(f'<rect x="{X(u-.5):.1f}" y="{Y(v-.5):.1f}" width="{P}" height="{P}" fill="{"#c9e8a6" if (int(u+20.5)+int(v+20.5))%2 else "#c2e39d"}"/>')
a('</g>')
a('<clipPath id="land">'+''.join(f'<rect x="{X(u-.5):.1f}" y="{Y(v-.5):.1f}" width="{P+.5}" height="{P+.5}"/>' for u,v in cells)+'</clipPath>')
pl=lambda ln:'M'+' L'.join(f'{X(x):.1f} {Y(y):.1f}' for x,y in ln)
a('<g clip-path="url(#land)">')
# 密林底色
a(f'<path d="M{X(-7)} {Y(-7)} H{X(1.2)} C{X(1.1)} {Y(-5.5)} {X(1)} {Y(-4.4)} {X(.6)} {Y(-3.6)} C{X(-.4)} {Y(-2.6)} {X(-2)} {Y(-2.2)} {X(-2.8)} {Y(-1.9)} C{X(-4)} {Y(-1.6)} {X(-6)} {Y(-1.5)} {X(-6.2)} {Y(.2)} V{Y(1.7)} H{X(-7)} Z" fill="#7fb971" opacity=".55"/>')
a(f'<path d="{pl(stream)}" fill="none" stroke="#5cc3e8" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>')
a(f'<path d="{pl(branch)}" fill="none" stroke="#5cc3e8" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>')
a('</g>')
for k,((cx,cy),(rx,ry),c) in Z.items():a(f'<ellipse cx="{X(cx):.1f}" cy="{Y(cy):.1f}" rx="{rx*P:.1f}" ry="{ry*P:.1f}" fill="{c}" stroke="#fff" stroke-width="4"/>')
for l in paths:a(f'<path d="{pl(l)}" fill="none" stroke="#f3dfb0" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>')
for k in('ebp','care','talk','cbt','anx'):
    (cx,cy),(rx,ry),c=Z[k];a(f'<ellipse cx="{X(cx):.1f}" cy="{Y(cy):.1f}" rx="{rx*P-3:.1f}" ry="{ry*P-3:.1f}" fill="{c}"/>')
# 桥
bx,by,ang=-1.5,-.5,0
a(f'<g transform="translate({X(bx):.1f} {Y(by):.1f}) rotate({ang:.1f})"><rect x="-38" y="-28" width="76" height="56" rx="4" fill="#b9844b" stroke="#6b4526" stroke-width="3"/>'+''.join(f'<path d="M{x} -27 V27" stroke="#8a5e34" stroke-width="2"/>' for x in(-22,-7,8,23))+'</g>')
def off(ln,d):
    r=[]
    for i,(x,y) in enumerate(ln):
        q=ln[min(i+1,len(ln)-1)];p=ln[max(i-1,0)];dx,dy=q[0]-p[0],q[1]-p[1];n=math.hypot(dx,dy) or 1
        r.append((x-dy/n*d,y+dx/n*d))
    return r
CA,CB,CC,CD='#1f6fe0','#8a3fc0','#d85f22','#12855a'
def route(ln,c):a(f'<path d="{pl(ln)}" fill="none" stroke="{c}" stroke-width="5" stroke-dasharray="13 8" stroke-linecap="butt"/>')
route(off(trunk,.09),CA);route(off(trunk,-.09),CB);route(maze,CB);route(talk,CC);route(care,CD)
a(f'<path d="{pl(gate)}" fill="none" stroke="#8b7a55" stroke-width="3" stroke-dasharray="3 7"/>')
# 树
def pine(x,y,s=1):a(f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.2f})"><circle r="21" fill="#2f7d4b"/><circle r="13" fill="#46995e"/><circle r="5" fill="#74bf83"/></g>')
def rnd(x,y,s=1):a(f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.2f})"><circle r="20" fill="#86c24e"/><circle cx="-5" cy="-5" r="10" fill="#abdc72"/></g>')
for (u,v),d in sorted(trees,key=lambda t:t[0][1]):(pine if d=='D' else rnd)(X(u),Y(v),random.uniform(.9,1.1))
# 道具
hx,hy=X(house[0]),Y(house[1]);a(f'<g transform="translate({hx:.1f} {hy:.1f})"><rect x="-34" y="-28" width="68" height="56" rx="4" fill="#d6553f" stroke="#7a2c20" stroke-width="3"/><path d="M-34 0H34" stroke="#7a2c20" stroke-width="3"/></g>')
tx,ty=X(tent[0]),Y(tent[1]);a(f'<path d="M{tx:.1f} {ty-32:.1f} L{tx+34:.1f} {ty+22:.1f} H{tx-34:.1f} Z" fill="#f4a14a" stroke="#8f551b" stroke-width="3" stroke-linejoin="round"/>')
px,py=X(spring[0]),Y(spring[1]);a(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="60" ry="54" fill="#9be3d8"/>')
for i in range(20):
    t0=i/20*2*math.pi;a(f'<ellipse cx="{px+math.cos(t0)*60:.1f}" cy="{py+math.sin(t0)*54:.1f}" rx="{10+i%3*1.5:.1f}" ry="{8.5+i%2:.1f}" fill="{("#a9a7b3","#bdbac6","#9895a5")[i%3]}" stroke="#77758a" stroke-width="1.5"/>')
for dx in(-18,0,18):a(f'<path d="M{px+dx:.1f} {py-8:.1f} q-7 -8 0 -15 t0 -15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
vx,vy,vr=X(volcano[0]),Y(volcano[1]),volcano[2]*P
for k0,c0 in((1,'#8fc56a'),(.8,'#c99a80'),(.55,'#d9ab8d'),(.34,'#f0b99a'),(.24,'#ff9f5a'),(.13,'#ffd27a')):
    pts=' '.join(f'{vx+math.cos(t/40*2*math.pi)*vr*k0*(1+.035*math.sin(t/40*2*math.pi*5)):.1f},{vy+math.sin(t/40*2*math.pi)*vr*k0*(1+.035*math.sin(t/40*2*math.pi*5)):.1f}' for t in range(40))
    a(f'<polygon points="{pts}" fill="{c0}"/>')
T(vx,vy+vr*.72,'小火山',15,w=600,anchor='middle',halo=True)
fx,fy=X(fire[0]),Y(fire[1]);a(f'<circle cx="{fx:.1f}" cy="{fy:.1f}" r="24" fill="#8b8f99"/><circle cx="{fx:.1f}" cy="{fy:.1f}" r="17" fill="#ff8a2a"/><circle cx="{fx:.1f}" cy="{fy:.1f}" r="8" fill="#ffe066"/>')
for u,v in mush:a(f'<circle cx="{X(u):.1f}" cy="{Y(v):.1f}" r="12" fill="#e2473f" stroke="#fff" stroke-width="2"/><circle cx="{X(u)-4:.1f}" cy="{Y(v)-3:.1f}" r="3" fill="#fff"/><circle cx="{X(u)+4:.1f}" cy="{Y(v)+3:.1f}" r="2.5" fill="#fff"/>')
for (u,v),s0 in rocks:a(f'<ellipse cx="{X(u):.1f}" cy="{Y(v):.1f}" rx="{12*s0:.1f}" ry="{9.5*s0:.1f}" fill="#a9a7b3" stroke="#77758a" stroke-width="2"/>')
for u,v in dande:a(f'<circle cx="{X(u):.1f}" cy="{Y(v):.1f}" r="5" fill="#fff" stroke="#b9c3a0" stroke-width="1.5"/>')
for u,v in wild:a(f'<circle cx="{X(u):.1f}" cy="{Y(v):.1f}" r="4" fill="#ff8fb1"/>')
for i,(u,v) in enumerate(acacia):k0=1 if i<2 else .72;a(f'<ellipse cx="{X(u):.1f}" cy="{Y(v):.1f}" rx="{38*k0:.1f}" ry="{30*k0:.1f}" fill="#7c9a3c"/><ellipse cx="{X(u)-6*k0:.1f}" cy="{Y(v)-5*k0:.1f}" rx="{24*k0:.1f}" ry="{17*k0:.1f}" fill="#a3bd55"/>')
for u,v,r0 in pads:a(f'<circle cx="{X(u):.1f}" cy="{Y(v):.1f}" r="{r0*62:.1f}" fill="#4fa35a"/>')
for u,v,_ in lotus:a(f'<circle cx="{X(u):.1f}" cy="{Y(v):.1f}" r="6" fill="#ff9ec4" stroke="#fff" stroke-width="2"/>')
T(X(acacia[0][0]),Y(acacia[0][1])+5,'金合欢',14,w=600,anchor='middle',halo=True)
a(f'<circle cx="{X(hut[0]):.1f}" cy="{Y(hut[1]):.1f}" r="36" fill="#d9b264" stroke="#8a6a2c" stroke-width="3"/>');T(X(hut[0]),Y(hut[1])+6,'关系剧场',15,w=600,anchor='middle',halo=True)
a(f'<circle cx="{X(banyan[0]):.1f}" cy="{Y(banyan[1]):.1f}" r="58" fill="#4f9150"/><circle cx="{X(banyan[0])-10:.1f}" cy="{Y(banyan[1])-10:.1f}" r="36" fill="#6fb062"/>');T(X(banyan[0]),Y(banyan[1])+6,'树洞榕树',16,w=600,anchor='middle',halo=True)
a(f'<ellipse cx="{X(cave[0]):.1f}" cy="{Y(cave[1]):.1f}" rx="54" ry="34" fill="#8f8d9c" stroke="#5c5a6c" stroke-width="3"/><path d="M{X(cave[0])-20:.1f} {Y(cave[1])+30:.1f} a20 24 0 0 1 40 0Z" fill="#2b2838"/>');T(X(cave[0]),Y(cave[1])-6,'藤蔓山洞',15,w=600,anchor='middle',halo=True)
a(f'<rect x="{X(board[0])-24:.1f}" y="{Y(board[1])-13:.1f}" width="48" height="26" rx="4" fill="#b9844b" stroke="#6b4526" stroke-width="3"/>');T(X(board[0]),Y(board[1])-20,'悬赏板',15,w=600,anchor='middle',halo=True)
for u,v,d0 in logs:a(f'<rect transform="rotate({90-d0} {X(u):.1f} {Y(v):.1f})" x="{X(u)-8:.1f}" y="{Y(v)-22:.1f}" width="16" height="44" rx="8" fill="#a8743f" stroke="#6b4526" stroke-width="2"/>')
for n,u,v in animals:
    big=n=='长颈鹿';x,y=X(u),Y(v);R0=17 if big else 11
    a(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R0}" fill="{"#f2c14e" if big else "#b98a5a"}" stroke="#5b3a1e" stroke-width="2.5"/>')
    if big:
        for dx,dy in((-6,-4),(5,-6),(1,5)):a(f'<circle cx="{x+dx:.1f}" cy="{y+dy:.1f}" r="3.6" fill="#a8622a"/>')
    T(x,y+(35 if big else 28),n,15,w=600,anchor='middle',halo=True)
gx,gy=X(gateP[0]),Y(gateP[1]);a(f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="27" fill="#d9fbe6" stroke="#3a8f5c" stroke-width="8"/>')
def star(x,y,r=17):
    pts=' '.join(f'{x+(r if i%2==0 else r*.45)*math.sin(i*math.pi/5):.1f},{y-(r if i%2==0 else r*.45)*math.cos(i*math.pi/5):.1f}' for i in range(10))
    a(f'<polygon points="{pts}" fill="#ffd23f" stroke="#9a6b00" stroke-width="2" stroke-linejoin="round"/>')
for n,u,v in emo:
    rnd(X(u),Y(v),1.2);star(X(u),Y(v))
    T(X(u),Y(v)+41,n,16,w=600,anchor='middle',halo=True)
# 道具小字
T(hx,hy+20,'小木屋',16,'#fff',600,'middle');T(tx+36,ty-4,'帐篷',16,w=600,halo=True)
T(X(bx),Y(by)+50,'木桥',16,w=600,anchor='middle',halo=True)
T(gx,gy+52,'传送门',16,w=600,anchor='middle',halo=True)
T(px,py+24,'露天温泉',16,w=600,anchor='middle',halo=True)
# 分区名牌
def tag(x,y,s,c,w):
    a(f'<rect x="{x-w/2:.1f}" y="{y-19:.1f}" width="{w}" height="38" rx="19" fill="{c}" stroke="#fff" stroke-width="3"/>');T(x,y+7,s,20,'#fff',700,'middle')
tag(X(1.4),Y(1.65),'情绪 EBP',INK,122)
tag(X(-4.4),Y(-.3),'CBT 综合',CA,122)
tag(X(-3.6),Y(-5.0),'焦虑应对',CB,116)
tag(X(5.0),Y(-.55),'自我关怀',CD,116)
tag(X(-.5),Y(3.85),'人际沟通',CC,116)
# 边缘朝向
T(X(0),Y(7)+42,'↓ 南：靠近发展峡谷「有效努力」',18,'#8a4a1d',600,'middle')
a(f'<g transform="translate({X(7)+26:.1f} {Y(-1.7):.1f}) rotate(90)"><text text-anchor="middle" font-size="18" font-weight="600" fill="#17637f">东：靠近正念海岛</text></g>')
# 右栏
RX=1000
T(RX,58,'路线',24,w=700)
def dash(y,cs):
    for i,c in enumerate(cs):a(f'<path d="M{RX} {y-6+i*7-(len(cs)-1)*3.5} h54" stroke="{c}" stroke-width="5" stroke-dasharray="13 8"/>')
for i,(c,s) in enumerate([(CA,'A　情绪 EBP → CBT 综合'),(CB,'B　情绪 EBP → CBT 综合 → 焦虑应对'),(CC,'C　情绪 EBP → 人际沟通'),(CD,'D　情绪 EBP → 自我关怀')]):
    dash(96+i*32,[c]);T(RX+72,96+i*32,s,18)
T(RX,250,'每个分区放什么',24,w=700)
rows=[(INK,'情绪 EBP','最开阔，出生点在这里',['地标：帐篷；旁边有篝火和悬赏板','情绪树：开心、满足']),
(CA,'CBT 综合','过桥才到，中等疏密',['地标：小木屋（纸条：冯老师去采蘑菇了）','情绪树：生气、难过']),
(CB,'焦虑应对','林子最密，路最弯，尽头豁然开朗',['地标：藤蔓山洞；蘑菇一路引来，冯老师在其中','萤火虫；情绪树：焦虑 ×2、平静']),
(CD,'自我关怀','安静开阔，望向海的方向',['地标：露天温泉（背后小火山）、树洞榕树','情绪树：难过、平静、满足']),
(CC,'人际沟通','半开放，适合围坐聊天',['地标：关系剧场和金合欢；长颈鹿 1、豺狗 2','情绪树：生气、开心'])]
y=288
for c,n,f,ls in rows:
    a(f'<rect x="{RX}" y="{y}" width="520" height="112" rx="14" fill="#fff"/><rect x="{RX}" y="{y}" width="8" height="112" rx="4" fill="{c}"/>')
    T(RX+24,y+32,n,20,c,700);T(RX+128,y+32,f,17,'#52607a')
    T(RX+24,y+64,ls[0],17);T(RX+24,y+92,ls[1],17);y+=124
y+=34
T(RX,y,'疏密',24,w=700)
pine(RX+18,y+38,.8);T(RX+48,y+44,f'密：松树 {nD} 棵，集中在左上角',18)
rnd(RX+18,y+74,.8);T(RX+48,y+80,f'中：圆树 {nM} 棵；人际沟通一带是金合欢 {len(acacia)} 棵',18)
rnd(RX+18,y+110,.95);star(RX+18,y+110,13);T(RX+48,y+116,'情绪树 12 棵，每个分区 2～3 棵',18)
a('</svg>')
open(ROOT+'/docs/地块草图/情绪森林_平面示意图.svg','w').write('\n'.join(o))
# ---------- 游戏用的布局 ----------
KEY={'ebp':'E','cbt':'C','anx':'X','care':'S','talk':'T'}
rows=[]
for j in range(14):
    row=''
    for i in range(14):
        c=(i-6.5,j-6.5)
        row+=' ' if c not in S0 else 'o' if c in SPR else '~' if c in WC else KEY[ZC[c]] if c in ZC else '=' if c in PC else '#' if dens(c)=='D' and not NE(c) else '.'
    rows.append(row)
hs=[''.join(str(int(height((i-6.5,j-6.5))*4)) if (i-6.5,j-6.5) in S0 else ' ' for i in range(14)) for j in range(14)]
rd=lambda x:round(x,2)
P={'map':rows,'h':hs,'pine':[[rd(u),rd(v)] for (u,v),d in trees if d=='D'],'round':[[rd(u),rd(v)] for (u,v),d in trees if d!='D'],
 'emo':[[rd(u),rd(v)] for _,u,v in emo],'mush':mush,'house':house,'tent':tent,'fire':fire,'gate':gateP,'bridge':[bx,by],'logs':logs,
 'animals':[[rd(u),rd(v)] for _,u,v in animals],'cave':cave,'banyan':banyan,'spring':spring,'volcano':volcano,'hut':hut,'acacia':[[rd(u),rd(v)] for u,v in acacia],'emoAcacia':emoAc,'pads':pads,'lotus':lotus,'board':board,'rock':[[rd(p[0]),rd(p[1]),rd(s0)] for p,s0 in rocks],
 'pebble':[[rd(x) for x in p[:2]]+[round(p[2],3)] for p in pebble],'dande':[[rd(x) for x in p] for p in dande],'wild':[[rd(x) for x in p] for p in wild],'talk':[*Z['talk'][0],*Z['talk'][1]]}
js='/* 情绪森林布局数据：由 tools/make_forest_plan.py 生成，别手改（草图和游戏用的是同一份）\n   map：E 情绪EBP · C CBT综合 · X 焦虑应对 · S 自我关怀 · T 人际沟通 · = 路 · ~ 水 · o 温泉 · # 密林 · . 草地；h：高度（×0.25） */\nwindow.FOREST_PLAN={\n'+',\n'.join(f' {k}:'+('[\n'+',\n'.join('  '+json.dumps(x) for x in v)+']' if k in('map','h') else json.dumps(v,ensure_ascii=False,separators=(',',':'))) for k,v in P.items())+'\n};\n'
open(ROOT+'/src/biomes/forest-plan.js','w').write(js)
# ---------- 自检 ----------
print('\n'.join(rows));print('\n'.join(hs))
for n,u,v in emo:
    c=(cl(u),cl(v));assert c in S0 and c not in WC and c not in PC,('情绪树位置不对',n,u,v)
for l,n in zip(paths,'trunk maze care talk gate'.split()):
    cs=raster(l);w=[c for c in cs if c in WC];print(n,'水格',w);assert not w or n=='trunk' and w==[(bx,by)]
    g=[c for c in cs if c not in WC];assert all(abs(height(a1)-height(b1))<=.26 for a1,b1 in zip(g,g[1:])),n
bank=[(-2.5,-.5),(-.5,-.5)];assert all(height(c)==.25 for c in bank)
assert (.5,.5) not in west and (-3.5,-4.5) in west
print('西边格数',len(west),'石头',len(rocks),'碎石',len(pebble),'蒲公英',len(dande),'野花',len(wild))
