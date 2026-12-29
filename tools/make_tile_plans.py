"""另外四块地的分区草图：番茄平原 / 好生活之城 / 正念海岛 / 发展峡谷
四块都已经搭好，跑它们会同时重写 src/biomes/ 下的 desert-plan.js、island-plan.js、plains-plan.js、town-plan.js（草图和游戏同一份数据）。坐标和游戏一致（u 向东、v 向南，1 = 1 格），确认后按这份坐标搭。
改布局就改各地块函数里的坐标，再跑：python3 tools/make_tile_plans.py
输出 docs/地块草图/<地块>_分区草图.svg / .png，并在终端打印自检（路通不通、宽敞地面估算）"""
import math,random,os,subprocess,json,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK='#1f2a44';GREY='#52607a'
D=lambda p,q:math.hypot(p[0]-q[0],p[1]-q[1])
def bez(p0,p1,p2,p3,n=40):
    return [tuple((1-t)**3*p0[k]+3*(1-t)**2*t*p1[k]+3*(1-t)*t*t*p2[k]+t**3*p3[k] for k in(0,1)) for t in [i/n for i in range(n+1)]]
def line(*ps):
    o=[]
    for p,q in zip(ps,ps[1:]):
        n=max(2,int(D(p,q)/.1));o+=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(n+1)]
    return o
def spline(ps,n=14): # 过点曲线；每个点可带附加值（半宽）
    o=[]
    for i in range(len(ps)-1):
        a,b,c,d=ps[max(i-1,0)],ps[i],ps[i+1],ps[min(i+2,len(ps)-1)]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in range(len(b))))
    return o+[tuple(ps[-1])]
def inpoly(p,q):
    c=False;j=len(q)-1
    for i in range(len(q)):
        if (q[i][1]>p[1])!=(q[j][1]>p[1]) and p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0]:c=not c
        j=i
    return c
def shade(c,k):
    if len(c)==4:c='#'+''.join(x*2 for x in c[1:])
    v=[int(c[i:i+2],16) for i in(1,3,5)];return '#'+''.join(f'{max(0,min(255,int(x*k))):02x}' for x in v)

class Plan:
    def __init__(s,name,N,cells,h,water=lambda u,v:False):
        s.name=name;s.N=N;s.P=868/N;s.cells=cells;s.S=set(cells);s.h=h;s.water=water
        s.o=[];s.ob=[];s.paths=[];s.labels=[];s.ox=40+434;s.oy=150+434;s.k=s.P/62;s.stairs=[];s.decks=[]
    X=lambda s,u:s.ox+u*s.P
    Y=lambda s,v:s.oy+v*s.P
    cl=lambda s,x:math.floor(x+.5) if s.N%2 else math.floor(x)+.5
    def cell(s,p):return (s.cl(p[0]),s.cl(p[1]))
    def deck(s,p):return any(abs(p[0]-u)<=w/2 and abs(p[1]-v)<=h/2 for u,v,w,h in s.decks)
    rivp=None
    def land(s,p):c=s.cell(p);return c in s.S and ((not s.water(*c) and not(s.rivp and s.rivp(p))) or s.deck(p))
    def hp(s,p):return .25 if s.deck(p) else s.h(*s.cell(p))
    def a(s,x):s.o.append(x)
    def T(s,x,y,t,size=17,fill=INK,w=400,anchor='start',halo=False):
        if halo:s.a(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" font-weight="{w}" text-anchor="{anchor}">{t}</text>')
        s.a(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" font-weight="{w}" text-anchor="{anchor}">{t}</text>')
    def lab(s,u,v,t,dy=0,size=15,anchor='middle'):s.labels.append((s.X(u),s.Y(v)+dy,t,size,anchor))
    # —— 底 ——
    def begin(s,sub,ground,side='#9a7a56',depth=12):
        s.a('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1560 1110" width="1560" height="1110" font-family="PingFang SC,Hiragino Sans GB,Microsoft YaHei,sans-serif"><rect width="1560" height="1110" fill="#eaf6fb"/>')
        s.T(40,58,f'{s.name} · 分区草图',34,w=700);s.T(40,94,sub,18,GREY)
        P=s.P
        for u,v in s.cells:s.a(f'<rect x="{s.X(u-.5):.1f}" y="{s.Y(v-.5)+depth:.1f}" width="{P+.4:.1f}" height="{P:.1f}" fill="{side}"/>')
        for u,v in s.cells:
            c=ground(u,v);ch=(math.floor(u)+math.floor(v))&1;s.a(f'<rect x="{s.X(u-.5):.1f}" y="{s.Y(v-.5):.1f}" width="{P+.4:.1f}" height="{P+.4:.1f}" fill="{c if ch else shade(c,.972)}"/>')
        s.a('<clipPath id="land">'+''.join(f'<rect x="{s.X(u-.5):.1f}" y="{s.Y(v-.5):.1f}" width="{P+.5:.1f}" height="{P+.5:.1f}"/>' for u,v in s.cells)+'</clipPath>')
    def edges(s,color='#5b4630',lim=.2): # 高低差：台阶边画一道阴影
        P=s.P
        for u,v in s.cells:
            if s.water(u,v):continue
            for du,dv in((1,0),(-1,0),(0,1),(0,-1)):
                c=(u+du,v+dv)
                if c not in s.S or s.water(*c):continue
                d=s.h(u,v)-s.h(*c)
                if d<lim:continue
                w=min(9,3+d*6);x,y=s.X(u-.5),s.Y(v-.5)
                r={(1,0):(x+P,y,w,P),(-1,0):(x-w,y,w,P),(0,1):(x,y+P,P,w),(0,-1):(x,y-w,P,w)}[(du,dv)]
                s.a(f'<rect x="{r[0]:.1f}" y="{r[1]:.1f}" width="{r[2]:.1f}" height="{r[3]:.1f}" fill="{color}" opacity="{.5 if d>.46 else .22}"/>')
    def zone(s,c,r,col):s.a(f'<ellipse clip-path="url(#land)" cx="{s.X(c[0]):.1f}" cy="{s.Y(c[1]):.1f}" rx="{r[0]*s.P:.1f}" ry="{r[1]*s.P:.1f}" fill="{col}" fill-opacity=".85" stroke="#fff" stroke-width="4"/>')
    def poly(s,ps,col,op=.85):s.a(f'<g clip-path="url(#land)"><polygon points="{" ".join(f"{s.X(u):.1f},{s.Y(v):.1f}" for u,v in ps)}" fill="{col}" fill-opacity="{op}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>')
    def d(s,ln):return 'M'+' L'.join(f'{s.X(x):.1f} {s.Y(y):.1f}' for x,y in ln)
    def road(s,name,ln,w=50,col='#f3dfb0',check=True):
        s.a(f'<path d="{s.d(ln)}" fill="none" stroke="{col}" stroke-width="{w*s.k:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        if check:s.paths.append((name,ln))
    def rail(s,ln,dash=False):
        if dash:s.a(f'<path d="{s.d(ln)}" fill="none" stroke="#7a5a3a" stroke-width="5" stroke-dasharray="4 8" opacity=".75"/>');return
        s.a(f'<path d="{s.d(ln)}" fill="none" stroke="#8a6a48" stroke-width="{24*s.k:.1f}" stroke-dasharray="6 9"/>')
        for o in(-.11,.11):s.a(f'<path d="{s.d([(x,y+o) for x,y in ln])}" fill="none" stroke="#5b5560" stroke-width="3"/>')
    # —— 道具（同时登记挡路范围）——
    def C(s,u,v,r):s.ob.append(('c',u,v,r))
    def R(s,u,v,w,h):s.ob.append(('r',u,v,w/2,h/2))
    def pine(s,u,v,k=1):s.C(u,v,.1);x,y=s.X(u),s.Y(v);k*=s.k;s.a(f'<g transform="translate({x:.1f} {y:.1f}) scale({k:.2f})"><circle r="21" fill="#2f7d4b"/><circle r="13" fill="#46995e"/><circle r="5" fill="#74bf83"/></g>')
    def tree(s,u,v,k=1):s.C(u,v,.1);x,y=s.X(u),s.Y(v);k*=s.k;s.a(f'<g transform="translate({x:.1f} {y:.1f}) scale({k:.2f})"><circle r="20" fill="#86c24e"/><circle cx="-5" cy="-5" r="10" fill="#abdc72"/></g>')
    def palm(s,u,v,k=1):
        s.C(u,v,.1);x,y=s.X(u),s.Y(v);s.a(f'<g transform="translate({x:.1f} {y:.1f}) scale({k*s.k:.2f})">'+''.join(f'<ellipse transform="rotate({i*60})" cx="13" rx="15" ry="6" fill="{("#3f9d5a","#5bb56a")[i%2]}"/>' for i in range(6))+'<circle r="5" fill="#8a5a32"/></g>')
    def cactus(s,u,v):s.C(u,v,.14);x,y=s.X(u),s.Y(v);s.a(f'<g transform="translate({x:.1f} {y:.1f}) scale({s.k:.2f})" fill="#4f9d5a" stroke="#2f6f3c" stroke-width="2"><rect x="-5" y="-15" width="10" height="30" rx="5"/><rect x="-14" y="-6" width="10" height="7" rx="3"/><rect x="4" y="-1" width="10" height="7" rx="3"/></g>')
    def rock(s,u,v,k=1):s.C(u,v,.2*k);s.a(f'<ellipse cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" rx="{14*k*s.k:.1f}" ry="{11*k*s.k:.1f}" fill="#a9a7b3" stroke="#77758a" stroke-width="2"/>')
    def box(s,u,v,w,h,col,t=None,sub=None,size=15,fg='#fff',solid=True):
        if solid:s.R(u,v,w,h)
        x,y,W,H=s.X(u-w/2),s.Y(v-h/2),w*s.P,h*s.P
        s.a(f'<rect x="{x+3:.1f}" y="{y+5:.1f}" width="{W:.1f}" height="{H:.1f}" rx="6" fill="#1f2a44" opacity=".18"/><rect x="{x:.1f}" y="{y:.1f}" width="{W:.1f}" height="{H:.1f}" rx="6" fill="{col}" stroke="{shade(col,.6)}" stroke-width="3"/>')
        if t:s.T(s.X(u),s.Y(v)+(0 if sub else 5),t,size,fg,600,'middle')
        if sub:s.T(s.X(u),s.Y(v)+17,sub,13,fg,400,'middle')
    def disc(s,u,v,r,col,solid=None,inner=None):
        if solid!=0:s.C(u,v,solid or r)
        s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="{r*s.P:.1f}" fill="{col}" stroke="{shade(col,.6)}" stroke-width="3"/>')
        if inner:s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="{r*s.P*.55:.1f}" fill="{inner}"/>')
    def gate(s,u,v,t='传送门'):s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="{27*max(s.k,.8):.1f}" fill="#d9fbe6" stroke="#3a8f5c" stroke-width="8"/>');s.lab(u,v,t,50*max(s.k,.8)+2,16)
    def board(s,u,v):s.R(u,v,.7,.3);s.a(f'<rect x="{s.X(u)-24*s.k:.1f}" y="{s.Y(v)-13*s.k:.1f}" width="{48*s.k:.1f}" height="{26*s.k:.1f}" rx="4" fill="#b9844b" stroke="#6b4526" stroke-width="3"/>');s.lab(u,v,'悬赏板',-20*s.k)
    def spawn(s,u,v):s.sp=(u,v);x,y=s.X(u),s.Y(v);s.a(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="#ff9fb8" stroke="#fff" stroke-width="4"/>');s.lab(u,v,'出生点',30,14)
    def star(s,u,v,r=15):
        x,y=s.X(u),s.Y(v);pts=' '.join(f'{x+(r if i%2==0 else r*.45)*math.sin(i*math.pi/5):.1f},{y-(r if i%2==0 else r*.45)*math.cos(i*math.pi/5):.1f}' for i in range(10));s.a(f'<polygon points="{pts}" fill="#ffd23f" stroke="#9a6b00" stroke-width="2" stroke-linejoin="round"/>')
    def tag(s,u,v,t,c):
        w=26+sum(20 if ord(ch)>255 else 11 for ch in t);x,y=s.X(u),s.Y(v)
        s.tags.append(f'<rect x="{x-w/2:.1f}" y="{y-19:.1f}" width="{w}" height="38" rx="19" fill="{c}" stroke="#fff" stroke-width="3"/><text x="{x:.1f}" y="{y+7:.1f}" font-size="20" fill="#fff" font-weight="700" text-anchor="middle">{t}</text>')
    tags=None
    def scatter(s,n,gap,ok,kinds,seed,clear=.5,road=.75): # 撒树：避开路、道具、分区空地
        rnd=random.Random(seed);out=[]
        for _ in range(9000):
            if len(out)>=n:break
            u,v=rnd.uniform(-s.N/2,s.N/2),rnd.uniform(-s.N/2,s.N/2);p=(u,v)
            if not all(s.land((u+a,v+b)) for a in(-.28,.28) for b in(-.28,.28)) or not ok(u,v):continue
            if any(D(p,q)<road for _,l in s.paths for q in l) or s.hit(p,clear) or any(D(p,q)<gap for q in out):continue
            if any(abs(s.h(*s.cell((u+a,v+b)))-s.h(*s.cell(p)))>.1 for a in(-.2,.2) for b in(-.2,.2)):continue
            out.append(p)
        for p in sorted(out,key=lambda p:p[1]):kinds(*p,rnd.uniform(.9,1.1))
        return out
    def hit(s,p,m):
        for o in s.ob:
            if o[0]=='c':
                if D(p,o[1:3])<o[3]+m:return True
            elif math.hypot(max(0,abs(p[0]-o[1])-o[3]),max(0,abs(p[1]-o[2])-o[4]))<m:return True
        return False
    # —— 右栏 + 收尾 ——
    def finish(s,rows,dens,edge,compare,mine):
        for x,y,t,z,an in s.labels:s.T(x,y,t,z,w=600,anchor=an,halo=True)
        for t in s.tags:s.a(t)
        for side,t,c in edge:
            if side=='S':s.T(s.X(0),s.Y(s.N/2)+42,t,18,c,600,'middle')
            if side=='N':s.T(s.X(0),s.Y(-s.N/2)-16,t,18,c,600,'middle')
            if side=='E':s.a(f'<g transform="translate({s.X(s.N/2)+30:.1f} {s.Y(0):.1f}) rotate(90)"><text text-anchor="middle" font-size="18" font-weight="600" fill="{c}">{t}</text></g>')
            if side=='W':s.a(f'<g transform="translate({s.X(-s.N/2)-14:.1f} {s.Y(0):.1f}) rotate(-90)"><text text-anchor="middle" font-size="18" font-weight="600" fill="{c}">{t}</text></g>')
        RX=1000;s.T(RX,58,'每个分区放什么',24,w=700);y=80
        for c,n,f,ls in rows:
            H=48+28*len(ls);s.a(f'<rect x="{RX}" y="{y}" width="520" height="{H}" rx="14" fill="#fff"/><rect x="{RX}" y="{y}" width="8" height="{H}" rx="4" fill="{c}"/>')
            s.T(RX+24,y+32,n,20,c,700);s.T(RX+36+sum(20 if ord(q)>255 else 12 for q in n),y+32,f,16,GREY)
            for i,l in enumerate(ls):s.T(RX+24,y+62+28*i,l,17)
            y+=H+12
        y+=30;s.T(RX,y,'疏密',24,w=700);y+=34
        for k,t in dens:
            s.a(f'<rect x="{RX}" y="{y-19}" width="34" height="26" rx="13" fill="{ {"密":"#2f7d4b","中":"#86c24e","空":"#f3dfb0"}[k]}"/>');s.T(RX+17,y,k,16,INK if k=="空" else "#fff",700,'middle');s.T(RX+46,y,t,17);y+=33
        y+=26;s.T(RX,y,'和现在比',24,w=700);y+=34
        for t in compare:s.T(RX,y,t,17);y+=30
        y+=26;s.T(RX,y,'这几处是我定的，重点看看',24,w=700);y+=34
        for t in mine:s.a(f'<circle cx="{RX+6}" cy="{y-6}" r="4" fill="#d85f22"/>');s.T(RX+20,y,t,17);y+=30
        s.a('</svg>')
        assert y<1100,(s.name,'右栏超出',y)
        f=f'{ROOT}/docs/地块草图/{s.name}_分区草图';open(f+'.svg','w').write('\n'.join(s.o))
        subprocess.run(['sips','-s','format','png',f+'.svg','--out',f+'.png'],check=True,stdout=subprocess.DEVNULL)
    # —— 自检：和游戏里同一种量法（八分之一格一个点；宽敞 = 周围 0.38 格都能站）——
    def measure(s):
        n=s.N*8;g=[[0]*n for _ in range(n)];L=0;pos=lambda i:-s.N/2+(i+.5)/8
        for j in range(n):
            for i in range(n):
                p=(pos(i),pos(j))
                if not s.land(p):continue
                L+=1;h=s.hp(p)
                if s.hit(p,.13):continue
                if not all(s.land((p[0]+a,p[1]+b)) and abs(s.hp((p[0]+a,p[1]+b))-h)<=.46 for a in(-.13,.13) for b in(-.13,.13)) and not s.onstair(p):continue
                g[j][i]=1
        ds=[(a,b) for a in range(-3,4) for b in range(-3,4) if a*a+b*b<=9.1];ok=sum(map(sum,g))
        wide=sum(1 for j in range(n) for i in range(n) if g[j][i] and all(0<=i+a<n and 0<=j+b<n and g[j+b][i+a] for a,b in ds))
        idx=lambda p:(min(n-1,max(0,int((p[0]+s.N/2)*8))),min(n-1,max(0,int((p[1]+s.N/2)*8))))
        i0,j0=idx(s.sp);assert g[j0][i0],(s.name,'出生点站不了');seen={(i0,j0)};q=[(i0,j0)]
        while q:
            i,j=q.pop();h=s.hp((pos(i),pos(j)))
            for a,b in((1,0),(-1,0),(0,1),(0,-1)):
                c=(i+a,j+b)
                if c in seen or not(0<=c[0]<n and 0<=c[1]<n) or not g[c[1]][c[0]]:continue
                p=(pos(c[0]),pos(c[1]))
                if abs(s.hp(p)-h)>.46 and not s.onstair(p):continue
                seen.add(c);q.append(c)
        bad=[]
        for name,ln in s.paths:
            m=[p for p in ln if s.land(p) and idx(p) not in seen]
            if m:bad.append((name,len(m),tuple(round(x,2) for x in m[0])))
        far=[t for t,p in s.goals if not any((idx(p)[0]+a,idx(p)[1]+b) in seen for a in range(-6,7) for b in range(-6,7))]
        print(f'{s.name}: 陆地 {L/64:.0f} 格 · 能走 {ok/L:.0%} · 宽敞约 {wide/L:.0%} · 走不到的路 {bad} · 走不到的点 {far}')
        return L/64,ok/L,wide/L
    def onstair(s,p):return any(abs(p[0]-u)<w/2+.2 and abs(p[1]-v)<h/2+.2 for u,v,w,h in s.stairs)
CAL=.77 # 平面估算偏乐观：同一算法在峡谷上得 43%，游戏里实测 33%，其余三块按这个比例往下校准
SUB='上方为北，一小格 = 游戏里 1 格。这是草图，游戏里还没动。'

# ═════════ 番茄平原 10×10 → 14×14 ═════════
# 叙事（用户 2026-12-29 定）：做番茄钟＝乘坐列车，在车站发车；大番茄是整块地的象征，立在出生点。番茄田和列车什么关系，不许提
# 铁轨走向照星球展示页（planet-train.js 的 WAY）：东南从地下坡道出来 → 贴着地块边往西、往北 → 北边过红拱桥去发展峡谷；没有山
def plains():
    cells=[(i-6.5,j-6.5) for i in range(14) for j in range(14)];cells=[c for c in cells if abs(c[0])+abs(c[1])<=11]
    RAMP=[(2.5,5.5),(3.5,5.5),(4.5,5.5)] # 下沉坡道占的三格
    KNOLL=[(-4.5,2.5),(-3.5,2.5),(-4.5,3.5),(-3.5,3.5)] # 风车脚下垫高的四格（.45，一步能迈上去）
    s=Plan('番茄平原',14,cells,lambda u,v:.7 if (u,v) in KNOLL else .25);s.tags=[] # 除了风车那一小块，全平
    farm={(u,-4.5) for u in(-3.5,-2.5,-1.5)}|{(u,-3.5) for u in(-3.5,-2.5,-1.5)}|{(u,-2.5) for u in(-4.5,-3.5,-2.5,-1.5)}|{(u,-1.5) for u in(-4.5,-3.5,-2.5)}|{(u,-.5) for u in(-4.5,-3.5,-2.5)}|{(-3.5,.5)}
    s.begin('上方为北，一小格 = 游戏里 1 格。已搭进游戏，和游戏用同一份数据。',lambda u,v:'#b98a5c' if (u,v) in farm else '#c9e8a6')
    SP=(-.1,1.4);TOM=(-.1,-.55)
    # 路：横平竖直。东西向一条大路，往北两条（冻库、大棚），往南一条到站台；大番茄、出生点、站台、冻库门在同一条直线上
    ROAD=[]
    def road(n,ps):
        for (x0,z0),(x1,z1) in zip(ps,ps[1:]):ROAD.append([x0,z0,x1,z1])
        s.road(n,[(x0+(x1-x0)*i/16,z0+(z1-z0)*i/16) for (x0,z0),(x1,z1) in zip(ps,ps[1:]) for i in range(17)],30,'#ecd9a4')
    road('去番茄田',[SP,(-2.45,1.4)]);road('去大棚',[SP,(3.8,1.4),(3.8,-1.0)])
    road('去冻库',[(1.2,1.4),(1.2,-4.35),(-.1,-4.35)]);road('去车站',[SP,(-.1,3.4)])
    PZ=[-1.6,3.05,1.35,4.6] # 站前小广场：西边是车站，南边是站台，路从北边直着进来
    s.a(f'<rect x="{s.X(PZ[0]):.1f}" y="{s.Y(PZ[1]):.1f}" width="{(PZ[2]-PZ[0])*s.P:.1f}" height="{(PZ[3]-PZ[1])*s.P:.1f}" rx="6" fill="#ecd9a4"/>')
    # 铁轨
    TR=[(6.5,-.55,2.2),(6.5,-.55,3.8),(6.1,-.53,4.9),(5.3,-.47,5.42),(4.9,-.42,5.5),(4.0,-.2,5.5),(3.0,.05,5.5),(2.0,.22,5.5),(1.2,.25,5.5),(-.4,.25,5.5),(-2.0,.25,5.5),(-3.5,.25,5.5),(-4.75,.25,5.2),(-5.7,.25,4.4),(-6.3,.25,3.1),(-6.45,.25,1.0),(-6.45,.25,-2.6),(-6.05,.25,-4.25),(-5.2,.25,-5.2),(-4.6,.25,-6.2),(-4.45,.25,-7.4),(-4.45,.25,-10.4)] # x, 高, z：贴着地块边走。前五点在地下，最后两点在桥上，末端藏进云里
    tr=[p for p in spline([(x,z) for x,y,z in TR[7:]]) if p[1]>-7.65]
    P=s.P;s.a(f'<rect x="{s.X(-4.47)-19:.1f}" y="{s.Y(-7.72):.1f}" width="38" height="{1.1*P:.1f}" fill="#b92f2c"/>')
    s.rail(tr)
    s.a(f'<path d="M{s.X(-4.47)-19:.1f} {s.Y(-7.72):.1f} v{1.1*P:.1f} M{s.X(-4.47)+19:.1f} {s.Y(-7.72):.1f} v{1.1*P:.1f}" stroke="#e23b30" stroke-width="7" stroke-linecap="round"/>');s.lab(-3.95,-7.22,'红拱桥：往发展峡谷',0,15,'start')
    # 下沉坡道：和地面齐平，铁轨慢慢没进去
    s.R(3.5,5.5,3.0,1.0)
    for i in range(12):s.a(f'<rect x="{s.X(2+i*.25):.1f}" y="{s.Y(5.2):.1f}" width="{.26*P:.1f}" height="{.6*P:.1f}" fill="{shade("#b99a74",1-i*.075)}"/>')
    s.a(f'<rect x="{s.X(2):.1f}" y="{s.Y(5.17):.1f}" width="{3*P:.1f}" height="{.66*P:.1f}" fill="none" stroke="#8aa968" stroke-width="5"/>');s.lab(3.6,5.5,'地下坡道',38,15)
    s.a(f'<path d="M{s.X(1.6):.1f} {s.Y(6.05):.1f} h-60 m10 -7 l-10 7 l10 7 M{s.X(-5.75):.1f} {s.Y(-.6):.1f} v-60 m-7 10 l7 -10 l7 10" fill="none" stroke="#1f6fe0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    s.box(-.1,4.9,2.85,.6,'#c9b8a0','长站台',size=14,fg=INK,solid=False)
    HS=(-2.15,3.55);s.box(*HS,.62,.95,'#d6553f','车站',size=15);s.lab(-.1,3.75,'站前小广场',0,14)
    s.a(f'<rect x="{s.X(.78)-9:.1f}" y="{s.Y(4.98)-7:.1f}" width="18" height="14" rx="2" fill="#fff" stroke="#c0392b" stroke-width="3"/>');s.lab(1.45,4.98,'列车手册',5,14,'start')
    # 露天番茄田（初级）
    def tom(u,v,r=8.5):s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="{r}" fill="#5fae4c"/><circle cx="{s.X(u)+2:.1f}" cy="{s.Y(v)+1:.1f}" r="{r*.53:.1f}" fill="#e8392c"/>')
    for u,v in sorted(farm):
        for a1 in(-.25,.25):
            for b1 in(-.25,.25):s.C(u+a1,v+b1,.07);tom(u+a1,v+b1)
    s.lab(-2.75,-3,'露天番茄田',5,17)
    SC=(-2.45,.35);s.C(*SC,.1);s.a(f'<path d="M{s.X(SC[0]):.1f} {s.Y(SC[1])+14:.1f} v-30 M{s.X(SC[0])-15:.1f} {s.Y(SC[1])-4:.1f} h30" stroke="#8a5a32" stroke-width="5" stroke-linecap="round"/><circle cx="{s.X(SC[0]):.1f}" cy="{s.Y(SC[1])-16:.1f}" r="9" fill="#f2c94c" stroke="#8a5a32" stroke-width="2.5"/>');s.lab(*SC,'稻草人',30,14)
    # 番茄大棚（进阶）：玻璃的，门开着，能走进去
    G0,G1,G2,G3=1.6,-5.8,5.9,-1.2;s.a(f'<rect x="{s.X(G0):.1f}" y="{s.Y(G1):.1f}" width="{(G2-G0)*P:.1f}" height="{(G3-G1)*P:.1f}" rx="8" fill="#c9eef0"/>')
    RACK=[];DOOR=(3.35,4.25) # 五排长槽，中间一条宽过道直通大门
    for v in(-5.35,-4.45,-3.5,-2.6,-1.75):
        for u0 in(2.0,4.5):
            s.a(f'<rect x="{s.X(u0-.16):.1f}" y="{s.Y(v)-12:.1f}" width="{1.44*P:.1f}" height="24" rx="5" fill="#a97a50"/>')
            for i in range(5):u=u0+i*.28;s.C(u,v,.1);tom(u,v,8.5);RACK.append([round(u,2),v])
    for a,b in(((G0,G1),(G2,G1)),((G2,G1),(G2,G3)),((G0,G1),(G0,G3)),((G0,G3),(DOOR[0],G3)),((DOOR[1],G3),(G2,G3))):
        s.a(f'<path d="M{s.X(a[0]):.1f} {s.Y(a[1]):.1f} L{s.X(b[0]):.1f} {s.Y(b[1]):.1f}" stroke="#4f9ea3" stroke-width="7" stroke-linecap="round"/>');s.R((a[0]+b[0])/2,(a[1]+b[1])/2,abs(a[0]-b[0])+.06,abs(a[1]-b[1])+.06)
    s.lab(3.75,-3.05,'番茄大棚（能走进去）',5,16)
    # 番茄冻库：传送门藏在门里
    s.box(-.1,-5.55,1.7,1.25,'#7fb2d6',None);s.T(s.X(-.1),s.Y(-5.6),'番茄冻库',17,'#fff',700,'middle')
    s.a(f'<rect x="{s.X(-.1)-17:.1f}" y="{s.Y(-4.95)-8:.1f}" width="34" height="13" rx="3" fill="#eafaff" stroke="#3a6d92" stroke-width="3"/>')
    for i in range(5):s.a(f'<circle cx="{s.X(-.1)-22+i*11:.1f}" cy="{s.Y(-4.72)+(i%2)*4:.1f}" r="{8-(i%2)*2}" fill="#fff" opacity=".85"/>')
    s.lab(-.1,-4.72,'门缝冒冷气＝传送门',27,14)
    # 大番茄：整块地的象征
    s.a(f'<ellipse cx="{s.X(TOM[0]):.1f}" cy="{s.Y(TOM[1])+6:.1f}" rx="{.98*P:.1f}" ry="{.95*P:.1f}" fill="#f4efe6" stroke="#c9b8a0" stroke-width="3"/>')
    s.disc(*TOM,.8,'#e8392c',solid=.72);x,y=s.X(TOM[0]),s.Y(TOM[1]);s.a(f'<path d="M{x-26:.1f} {y-27:.1f} l26 13 26-13-14 24h-24Z" fill="#4c9a3f"/>');s.lab(*TOM,'大番茄',20,20)
    # 风车 + 羊
    W=(-4.0,3.0);s.a(f'<rect x="{s.X(-5):.1f}" y="{s.Y(2):.1f}" width="{2*P:.1f}" height="{2*P:.1f}" rx="8" fill="#dcf2bd" stroke="#8aa968" stroke-width="4"/>');s.disc(*W,.52,'#f4efe6');s.a(f'<g transform="translate({s.X(W[0]):.1f} {s.Y(W[1]):.1f}) rotate(20)" stroke="#d6553f" stroke-width="6" stroke-linecap="round"><path d="M-58 0H58M0-58V58"/></g>');s.lab(*W,'风车（垫高一级）',52,14)
    HID=(5.05,-4.9);s.a(f'<circle cx="{s.X(HID[0]):.1f}" cy="{s.Y(HID[1]):.1f}" r="25" fill="#f8e6a8" stroke="#a8740a" stroke-width="3" stroke-dasharray="6 6"/>')
    def sheep(u,v):s.a(f'<ellipse cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" rx="15" ry="11" fill="#fff" stroke="#8a8a96" stroke-width="2.5"/><circle cx="{s.X(u)+13:.1f}" cy="{s.Y(v)-3:.1f}" r="5.5" fill="#4a4550"/>')
    sheep(*HID);s.lab(4.9,-4.9,'溜进来睡觉的羊',38,14)
    x0,y0,x1,y1=4.3,1.0,6.6,3.1
    s.a(f'<rect x="{s.X(x0):.1f}" y="{s.Y(y0):.1f}" width="{(x1-x0)*P:.1f}" height="{(y1-y0)*P:.1f}" rx="8" fill="#d3efb0"/>')
    PEN=(((x0,y0),(5.2,y0)),((6.0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x0,y1),(x1,y1)),((x0,y0),(x0,1.6)),((x0,2.4),(x0,y1)))
    for a,b in PEN:
        s.a(f'<path d="M{s.X(a[0]):.1f} {s.Y(a[1]):.1f} L{s.X(b[0]):.1f} {s.Y(b[1]):.1f}" stroke="#a87b4a" stroke-width="6" stroke-linecap="round"/>');s.R((a[0]+b[0])/2,(a[1]+b[1])/2,abs(a[0]-b[0])+.06,abs(a[1]-b[1])+.06)
    HOOF=spline([(5.6,1.4),(5.45,.4),(4.7,-.45),(3.95,-1.0),(3.8,-2.4),(3.85,-4.2),(4.5,-4.85)],5)
    for u,v in HOOF:s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="3.6" fill="#8a6a3a"/>')
    for u,v in((5.0,1.8),(5.95,2.25)):s.C(u,v,.2);sheep(u,v)
    s.lab(5.45,2.85,'羊圈',5);s.lab(5.6,.35,'缺口、蹄印',5,13,'start')
    s.spawn(*SP)
    big=[(-4.5,-3.6),(-5.5,-1.75),(-5.45,.15),(-1.7,-5.6),(-2.75,-5.65),(6.5,.05),(5.3,4.1),(6.5,4.0)] # 只留露天番茄田旁边和羊圈旁边的，中间空出来
    for i,(u,v) in enumerate(big):s.tree(u,v,.95+(i%3)*.07)
    s.tag(-3.9,1.4,'拖延改善·基础','#c8452f');s.tag(3.75,-6.35,'拖延改善·进阶','#a8740a');s.tag(-1.45,2.65,'番茄列车','#1f6fe0')
    NH=[['hop',.85,2.2,.6],['wave',-1.2,2.3,.9],['idle',.85,3.9,.5]]
    s.goals=[('大番茄',(-.1,.6)),('车站',(-1.5,3.55)),('稻草人',(-2.2,.7)),('大棚最里面',(3.8,-5.3)),('大棚侧道',(2.4,-4.0)),('冻库门',(-.1,-4.5)),('风车',(-3.2,2.3)),('羊圈',(4.7,2.0)),('大棚里的羊',(4.4,-4.9)),('站台',(.3,4.4)),('坡道边',(3.6,4.7))]
    # —— 写进游戏：src/biomes/plains-plan.js ——
    z=lambda c:'F' if c in farm else 'R' if c in RAMP else 'H' if c in KNOLL else '.'
    DP=dict(track=TR,stop=[-1.93,5.5],spawn=SP,tomato=TOM,house=HS,road=ROAD,plaza=PZ,
        glass=[G0,G1,G2,G3],door=DOOR,rack=RACK,cold=[-.1,-5.55],crow=SC,mill=W,hid=HID,pen=PEN,sheep=[[5.0,1.8],[5.95,2.25]],hoof=[[round(c,2) for c in p] for p in HOOF],
        tree=[[round(u,2),round(v,2)] for u,v in big],nh=NH)
    js=['/* 番茄平原布局数据：由 tools/make_tile_plans.py plains 生成，别手改（草图和游戏用的是同一份）','   map：F 番茄田 · R 下沉坡道 · H 风车脚下垫高的草地 · . 草地 */','window.PLAINS_PLAN={',' map:[']
    js+=['  '+json.dumps(''.join(z((i-6.5,j-6.5)) for i in range(14)))+',' for j in range(14)]+[' ],']
    js+=[f' {k}:{json.dumps(v,separators=(",",":"))},' for k,v in DP.items()]
    with open(os.path.join(ROOT,'src/biomes/plains-plan.js'),'w') as f:f.write('\n'.join(js)[:-1]+'\n};\n')
    m=s.measure()
    s.finish([('#c8452f','拖延改善·基础','出门左手边',['露天番茄田，田边立着稻草人']),
      ('#a8740a','拖延改善·进阶','沿小路往东北',['室内番茄大棚：双连栋，五排长槽，走进去摘','羊圈篱笆缺一截，蹄印一路通进大棚','最里面两排番茄之间睡着一只羊']),
      ('#1f6fe0','番茄列车','铁轨走向和星球上一致',['车站：在这里做番茄钟＝乘坐列车','车站、站台围着一块站前小广场','东南从地下开出来，沿西边往北，过桥去峡谷'])],
     [('密',f'露天番茄田 {len(farm)*4} 株、大棚里 {len(RACK)} 株'),('中',f'圆树 {len(big)} 棵，只在番茄田和羊圈旁边'),('空','大番茄到站台之间一整片草地')],
     [('E','→ 东：地下通好生活之城','#8a4a1d')],
     ['地块 10×10 → 14×14，隧道山和池塘拿掉','大番茄搬到出生点放大，只当象征，番茄钟移到车站','谷仓 → 番茄冻库',f'宽敞好走的地面 17% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['传送门藏进冻库：门缝冒冷气当线索，推门就传送','铁轨过桥后伸出地块，列车开进云里再从地下回来','风车挪到西南空地，垫高一级、放大一半'])

# ═════════ 好生活之城 12×12 → 14×14（2026-12-29 按新原则重画）═════════
# 思路：马路只拐一个弯，北边进、南边出，西、南两边没有车；四个分区围着摩天轮，一条跑道串起来；镜头在东南，所以高楼全放西北、东南只放矮房
def town():
    cells=[(i-6.5,j-6.5) for i in range(14) for j in range(14)];cells=[c for c in cells if abs(c[0])+abs(c[1])<=11]
    ROAD={(-2.5,v) for v in(-6.5,-5.5,-4.5,-3.5)}|{(u,-3.5) for u in(-1.5,-.5,.5,1.5,2.5,3.5)}|{(3.5,v-.5) for v in range(-2,8)}
    POND={(-4.5,2.5),(-4.5,3.5),(-5.5,3.5)}
    OLD={(u,v) for u in(-5.5,-4.5,-3.5,-6.5) for v in(-5.5,-4.5,-3.5,-2.5)}-{(-6.5,-2.5)}|{(-3.5,-1.5),(-2.5,-1.5),(-2.5,-.5),(-3.5,-6.5),(-4.5,-6.5),(-4.5,-1.5)}
    PARK={(u,-2.5) for u in(-6.5,-5.5,-4.5,-3.5)}|{(u,-1.5) for u in(-6.5,-5.5,-4.5,-3.5)};OLD-=PARK
    FOOD={(u,v) for u in(-1.5,-.5,.5,1.5,2.5) for v in(3.5,4.5,5.5)}|{(u,v) for u in(4.5,5.5,6.5) for v in(-1.5,-.5,.5,1.5,2.5,3.5)}|{(4.5,5.5),(5.5,4.5),(.5,6.5),(1.5,6.5),(2.5,6.5),(2.5,2.5),(4.5,-2.5)}
    SLEEP={(u,v) for u in(-6.5,-5.5,-4.5,-3.5) for v in(-.5,.5,1.5,2.5,3.5,4.5,5.5,6.5)}|{(-2.5,1.5),(-2.5,3.5),(-2.5,4.5),(-2.5,5.5),(-2.5,6.5),(-1.5,6.5)}
    HEAL={(u,v) for u in(-1.5,-.5,.5,1.5,2.5,3.5,4.5,5.5,6.5) for v in(-6.5,-5.5,-4.5)}|{(5.5,-3.5),(6.5,-3.5),(5.5,-2.5),(1.5,-2.5),(2.5,-2.5),(-.5,-2.5),(2.5,-1.5)}
    s=Plan('好生活之城',14,cells,lambda u,v:.25 if (u,v) in ROAD else .3,lambda u,v:(u,v) in POND);s.tags=[]
    def g(u,v):
        c=(u,v)
        return '#8b8994' if c in ROAD else '#6cc3ea' if c in POND else '#f8dfc4' if c in FOOD else '#c9cbe6' if c in SLEEP else '#c4e59a' if c in PARK else '#ebe1d2' if c in OLD else '#bfe6b4' if c in HEAL else '#d6eeaa'
    s.begin('上方为北，一小格 = 游戏里 1 格。已搭进游戏，和游戏用同一份数据。',g,side='#8d7a6c');P=s.P
    s.a(f'<path clip-path="url(#land)" d="{s.d([(-2.5,-7),(-2.5,-3.5),(3.5,-3.5),(3.5,7)])}" fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="14 12"/>')
    for x,y,r in((-2.5,-6.1,180),(3.5,6.1,180)):s.a(f'<path transform="translate({s.X(x)-15:.1f} {s.Y(y):.1f})" d="M0 -14V14M-6 7L0 14L6 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    # 步道：横平竖直。南北一条正对摩天轮，东西一条从好睡楼到饭碗屋
    SP=(.5,2.0);LN='#f3dfb0'
    s.road('正中南北路',line((.5,-.38),(.5,4.1)),30,LN);s.road('东西大路',line((-4.35,.9),(5.2,.9)),30,LN)
    s.road('去喷泉、社区公园',line((-2.1,.9),(-2.1,-.7))+line((-2.1,-.7),(-3.0,-.7),(-4.3,-.7),(-4.3,-1.6)),26,LN);s.road('去健身房',line((.5,-2.6),(.5,-4.45)),26,'#e9967a');s.road('去东南角',line((.5,4.1),(4.7,4.1)),26,LN)
    # 跑道：圆角长方形，绕中心一圈，西边探进睡眠区、南边贴着美食广场
    a,b,c,d,r=-3.3,-2.6,2.7,3.35,.75;arc=lambda x,y,t:[(x+r*math.cos(math.radians(t+i*9)),y+r*math.sin(math.radians(t+i*9))) for i in range(11)]
    run=arc(c-r,b+r,-90)+arc(c-r,d-r,0)+arc(a+r,d-r,90)+arc(a+r,b+r,180);run=line(*run,run[0])
    s.road('跑道',run,25,'#e9967a');s.a(f'<path d="{s.d(run)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>')
    for u,v,rot in((.5,-3.5,0),(3.5,.9,1),(3.5,4.1,1)): # 斑马线
        for i in range(-2,3):
            w,hh=(8,46) if not rot else (46,8);x=s.X(u)+(0 if rot else i*13);y=s.Y(v)+(i*13 if rot else 0);s.a(f'<rect x="{x-w/2:.1f}" y="{y-hh/2:.1f}" width="{w}" height="{hh}" fill="#fff"/>')
    # 中心：摩天轮（轮子立着、朝南）
    fx,fy=.5,-1.3;s.R(fx,fy,3.4,1.5);x,y,q=s.X(fx),s.Y(fy),.8*P
    s.a(f'<rect x="{x-1.7*P:.1f}" y="{y-.75*P:.1f}" width="{3.4*P:.1f}" height="{1.5*P:.1f}" rx="8" fill="#e6dccf" stroke="#a99a88" stroke-width="3"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="#fff" opacity=".6"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="none" stroke="#ee5f8c" stroke-width="7"/>')
    for i in range(10):
        cx,cy=x+q*math.cos(i*math.pi/5),y+q*math.sin(i*math.pi/5);s.a(f'<path d="M{x:.1f} {y:.1f} L{cx:.1f} {cy:.1f}" stroke="#f59bb6" stroke-width="3"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="9" fill="{("#ffd166","#7fc8f0","#ff8a7a","#7bd389","#b79cf0")[i%5]}" stroke="#fff" stroke-width="2"/>')
    s.lab(-.75,fy,'摩天轮',6,16)
    s.disc(1.75,2.0,.4,'#f7b6c8',inner='#fff');s.lab(1.75,2.0,'旋转木马',42,14)
    s.disc(-2.1,-1.3,.46,'#9fdcf2',inner='#e8f8ff');s.lab(-2.1,-1.3,'喷泉',5,15)
    # 地铁口：占两格，真的能走下去；楼梯口朝东正对南北路，底下透光 = 传送门
    MET=[-2,2,0,3];s.R(-1,2.12,2,.24);s.R(-1,2.88,2,.24);s.R(-1.6,2.5,.8,1) # 两边矮墙；底下那段到传送点为止
    s.a(f'<rect x="{s.X(-2):.1f}" y="{s.Y(2.04):.1f}" width="{2*P:.1f}" height="{.92*P:.1f}" rx="5" fill="#f3e4cb" stroke="#8a6f58" stroke-width="3"/>')
    for i in range(9):s.a(f'<rect x="{s.X(-.2-i*.2):.1f}" y="{s.Y(2.24):.1f}" width="{.21*P:.1f}" height="{.52*P:.1f}" fill="{("#cdb79c","#b9a48b","#a5917a","#90806b","#7a6c5c","#655a4e","#55493f","#f7c65a","#ffe08a")[i]}"/>')
    s.a(f'<circle cx="{s.X(-.12):.1f}" cy="{s.Y(1.85):.1f}" r="8" fill="#e8392c" stroke="#fff" stroke-width="2"/>');s.C(-.12,1.85,.05);s.lab(-1,2.5,'地铁口＝传送门',-32,14)
    # 老城：高楼挨着喷泉，越往外越矮
    s.box(-3.75,-3.75,.95,.95,'#7f97b3','13 层',size=15);s.box(-4.95,-3.75,.9,.9,'#93a7bd','8 层',size=15);s.box(-3.75,-5.05,.9,.9,'#a7b7c9','6 层',size=15,fg=INK)
    # 社区公园：凉亭在中间，能走进去；四周长椅、花坛、跷跷板、沙坑
    GZ=(-4.55,-2.4);s.disc(*GZ,.5,'#f4e6cf',solid=.01,inner='#e58f6b')
    for i in range(6):s.C(GZ[0]+.46*math.cos(i*math.pi/3+math.pi/6),GZ[1]+.46*math.sin(i*math.pi/3+math.pi/6),.05)
    s.lab(*GZ,'凉亭',5,14);BD=((-3.82,-2.75),(-5.0,-1.4))
    for u,v in BD:s.disc(u,v,.26,'#ff9ad0',inner='#ffd166')
    s.box(-5.75,-1.7,.75,.2,'#ffb04a','跷跷板',size=12,fg=INK);s.disc(-5.6,-2.6,.36,'#f5dc9c',solid=.01,inner='#ffeec0');s.lab(-5.6,-2.6,'沙坑',5,13)
    s.R(-3.78,-1.35,.2,.5);s.a(f'<rect x="{s.X(-3.78)-6:.1f}" y="{s.Y(-1.35)-16:.1f}" width="12" height="32" rx="3" fill="#a8743f"/>')
    # 健康生活
    s.box(.5,-5.2,1.3,1.1,'#2f9a78','健身房');s.C(1.5,-4.75,.12);s.a(f'<circle cx="{s.X(1.5):.1f}" cy="{s.Y(-4.75):.1f}" r="10" fill="#ffb24a" stroke="#fff" stroke-width="3"/>');s.lab(1.62,-4.75,'冯老师',-14,14)
    s.box(3.2,-5.45,.62,.36,'#3aa59a','滑梯',size=13);s.box(4.4,-5.5,.62,.36,'#ffd166','秋千',size=13,fg=INK);s.lab(3.8,-4.75,'活动场地',4,14)
    # 睡眠：树最多，灯是暖的，路上没车
    s.box(-5.15,.9,1.25,.95,'#7a68b8','好睡楼');s.box(-6.1,2.35,.75,.75,'#b9aedd','小屋',size=14,fg=INK);s.box(-3.45,5.45,.85,.75,'#b9aedd','小屋',size=14,fg=INK)
    x,y=s.X(-4.5),s.Y(3.05);s.a(f'<path transform="translate({x:.1f} {y:.1f})" d="M5 -15A15 15 0 1 0 15 7A12 12 0 0 1 5 -15Z" fill="#fff3b8"/>');s.lab(-4.95,3.5,'月亮池塘',8,14)
    s.R(-3.8,3.75,.2,.5);s.a(f'<rect x="{s.X(-3.8)-6:.1f}" y="{s.Y(3.75)-16:.1f}" width="12" height="32" rx="3" fill="#a8743f"/>');s.lab(-3.62,3.75,'长椅',5,14,'start')
    for u,v in((-4.1,.35),(-3.85,1.5),(-3.9,4.55),(-5.1,2.0)):s.C(u,v,.05);s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="17" fill="#ffe79a" opacity=".6"/><circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="5" fill="#ffb52e" stroke="#fff" stroke-width="1.5"/>')
    SH=((-6.25,-.75),(-5.55,5.0),(-2.2,6.0))
    for u,v in SH:s.C(u,v,.18);s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="22" fill="none" stroke="#5d4aa6" stroke-width="2.5" stroke-dasharray="5 5"/><ellipse cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" rx="13" ry="10" fill="#fff" stroke="#8a8a96" stroke-width="2.5"/><circle cx="{s.X(u)+11:.1f}" cy="{s.Y(v)-2:.1f}" r="5" fill="#4a4550"/>')
    s.lab(-5.55,5.0,'睡着的羊',37,13)
    # 饮食
    # 好食友街区：房子都长成吃的，主食、蔬果、甜点挨在一起，不分好坏；[道具函数,x,z,朝向,大小,草图名字,草图颜色,占地半径]
    FD=[['riceBowl',5.45,-.6,0,1.35,'饭碗','#4f86c6',.84],['toastHouse',4.95,2.45,0,1.05,'吐司·打卡','#d98a45',.42],['onigiriHouse',6.2,2.4,0,1,'饭团','#5b6470',.42],
        ['milkHouse',5.35,-2.55,0,1,'牛奶盒','#6aaede',.38],['appleHouse',4.85,5.75,0,1,'苹果','#e4483c',.46],['puddingHouse',-1.0,5.05,1.571,1,'布丁','#e0a52c',.46]]
    for f in FD:s.disc(f[1],f[2],f[7],f[6],inner=None);s.lab(f[1],f[2],f[5],5,13)
    LT=(1.1,5.25);s.box(*LT,1.8,.5,'#fff3dc','一起吃的长桌',size=13,fg=INK)
    for i in(-.55,0,.55):
        for k in(-.42,.42):s.C(LT[0]+i,LT[1]+k,.07);s.a(f'<circle cx="{s.X(LT[0]+i):.1f}" cy="{s.Y(LT[1]+k):.1f}" r="6" fill="#c98b55"/>')
    s.box(2.55,5.75,.6,.4,'#ff9ad0','冰淇淋',size=12,fg=INK);TB=((.3,6.4),(1.6,6.45))
    for u,v in TB:s.C(u,v,.2);s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="13" fill="#ffd166" stroke="#fff" stroke-width="3"/>')
    s.R(5.4,4.4,1.0,.8);s.a(f'<rect x="{s.X(4.9):.1f}" y="{s.Y(4.0):.1f}" width="{P:.1f}" height="{.8*P:.1f}" rx="4" fill="#a97a50"/>')
    for i in range(3):
        for j in range(4):s.a(f'<circle cx="{s.X(5.1+i*.3):.1f}" cy="{s.Y(4.12+j*.19):.1f}" r="5" fill="{("#7bd389","#5fae4c","#ff8a7a")[i]}"/>')
    s.lab(5.4,4.4,'社区菜园',40,14)
    # 红绿灯：每条斑马线两边各一根，立在来车方向的右手边
    SG=[]
    for u,v,rot in((.5,-3.5,0),(3.5,.9,1),(3.5,4.1,1)):
        for k in(-1,1):
            q=(u-k*.6,v+k*.6) if not rot else (u-k*.56,v-k*.95);s.C(*q,.04);s.a(f'<rect x="{s.X(q[0])-5:.1f}" y="{s.Y(q[1])-13:.1f}" width="10" height="26" rx="4" fill="#3b4152"/>'+''.join(f'<circle cx="{s.X(q[0]):.1f}" cy="{s.Y(q[1])-8+j*8:.1f}" r="3" fill="{c}"/>' for j,c in enumerate(('#ff5a4a','#ffd23f','#4fd07a'))))
    T=[(-6.4,.75,.75),(-5.75,-.6,.85),(-6.35,1.55,.8),(-4.9,-.75,.7),(-6.4,4.35,.9),(-5.1,5.25,.85),(-4.85,4.35,.6),(-4.55,5.6,.9),(-2.75,6.2,.8),(-2.5,5.05,.8),(-1.7,6.3,.75),(-3.0,4.2,.65),(-2.45,1.55,.6), # 睡眠
       (-1.2,-5.9,.8),(-1.45,-4.7,.7),(2.35,-6.0,.8),(5.35,-4.7,.85),(3.85,-6.15,.7),(5.7,-3.6,.7),(2.35,-4.6,.65), # 健康
       (-6.4,-2.6,.75),(6.4,1.4,.7),(6.35,3.4,.7),(2.1,.2,.55)]
    for u,v,k in T:s.tree(u,v,k)
    s.spawn(*SP)
    s.tag(.5,-.2,'生活锚点 Live','#c43a6b');s.tag(.5,-6.15,'健康生活','#12855a');s.tag(-5.15,.1,'睡眠 EBP','#5d4aa6');s.tag(5.35,-1.55,'饮食 EBP','#c8611a')
    s.goals=[('摩天轮',(.5,-.3)),('喷泉',(-2.1,-.6)),('凉亭',GZ),('公园长椅',(-4.1,-1.35)),('沙坑',(-5.4,-2.2)),('健身房',(.5,-4.4)),('活动场地',(3.8,-4.7)),('好睡楼',(-4.3,.9)),('池塘边',(-3.6,3.2)),('饭碗',(5.45,.5)),('布丁',(-.3,5.05)),('吐司',(4.95,3.1)),('饭团',(6.2,3.05)),('牛奶盒',(4.7,-2.4)),('苹果',(4.85,6.4)),('冰淇淋',(2.5,5.2)),('菜园',(4.7,4.4)),('地铁口',(-.4,2.5)),('旋转木马',(1.75,1.4))]+[('羊%d'%(i+1),p) for i,p in enumerate(SH)]
    # —— 写进游戏：src/biomes/town-plan.js ——
    z=lambda c:'R' if c in ROAD else 'W' if c in POND else 'F' if c in FOOD else 'S' if c in SLEEP else 'P' if c in PARK else 'O' if c in OLD else 'H' if c in HEAL else '.'
    rd=lambda L:[[round(q,2) if isinstance(q,float) else q for q in p] for p in L]
    DP=dict(spawn=SP,street=[[-2.5,-7],[-2.5,-3.5],[3.5,-3.5],[3.5,7]],
        road=[[.5,-.38,.5,4.1],[-4.35,.9,5.2,.9],[-2.1,-.7,-2.1,.9],[-4.3,-.7,-2.1,-.7],[-4.3,-1.6,-4.3,-.7],[.5,4.1,4.7,4.1]],
        zebra=[[.5,-3.5,0],[3.5,.9,1],[3.5,4.1,1]],track=[a,b,c,d,r],spur=[[.5,-2.6],[.5,-4.45]],
        ferris=[fx,fy],carousel=[1.75,2.0],fountain=[-2.1,-1.3],metro=MET,
        tower=[[-3.75,-3.75,13],[-4.95,-3.75,8],[-3.75,-5.05,6]],gazebo=list(GZ),flowerbed=rd(BD),seesaw=[-5.75,-1.7],sandpit=[-5.6,-2.6],parkBench=[-3.78,-1.35],
        gym=[.5,-5.2],cat=[1.5,-4.75],slide=[3.2,-5.45],swing=[4.4,-5.5],
        clock=[-5.15,.9],cottage=[[-6.1,2.35,1.571],[-3.45,5.45,0]],moon=[-4.5,3.05],bench=[-3.8,3.75],lantern=[[-4.1,.35],[-3.85,1.5],[-3.9,4.55],[-5.1,2.0]],sheep=rd(SH),
        food=[f[:5] for f in FD],longTable=list(LT),ice=[2.55,5.75],table=rd(TB),garden=[5.4,4.4],
        tree=rd(T),
        nh=[['wave',1.2,1.45,.9],['idle',2.3,5.1,-1.4],['hop',3.2,-4.75,.5],['look',-4.5,1.75,2.6],['idle',4.5,.35,.6]])
    js=['/* 好生活之城布局数据：由 tools/make_tile_plans.py town 生成，别手改（草图和游戏用的是同一份）','   map：R 马路 · W 池塘 · F 饮食 · S 睡眠 · H 健康 · P 社区公园 · O 老城 · . 中心草地 */','window.TOWN_PLAN={',' map:[']
    js+=['  '+json.dumps(''.join(z((i-6.5,j-6.5)) for i in range(14)))+',' for j in range(14)]+[' ],']
    js+=[f' {k}:{json.dumps(v,separators=(",",":"),ensure_ascii=False)},' for k,v in DP.items()]
    with open(os.path.join(ROOT,'src/biomes/town-plan.js'),'w') as f:f.write('\n'.join(js)[:-1]+'\n};\n')
    m=s.measure()
    s.finish([('#c43a6b','生活锚点 Live','正中央，一出地铁就看见',['摩天轮，坐上去看全城；旁边旋转木马']),
      ('#12855a','健康生活','北边，过马路就到',['健身房、冯老师、滑梯秋千','跑道从门口出发，绕城中心一圈']),
      ('#5d4aa6','睡眠 EBP','西边，没有车，树和暖灯最多',['好睡楼（钟指十点半）、小屋、月亮池塘、长椅']),
      ('#c8611a','饮食 EBP','好食友街区，房子都是食物造型',['饭碗、吐司（习惯打卡）、饭团、牛奶盒、苹果、布丁','一起吃的长桌、冰淇淋车、社区菜园'])],
     [('密','西北角 3 栋高楼靠着喷泉，越往外越矮'),('中',f'圆树 {len(T)} 棵，一半以上在睡眠区'),('空','摩天轮前面的草地、南边的美食广场')],
     [('N','↑ 北：靠近发展峡谷','#8a4a1d')],
     ['地块 12×12 → 14×14，全平；十字马路改成只拐一个弯','没功能的楼约 22 栋 → 3 栋高楼','宽敞好走的地面 12% → 35%（游戏里实测）'],
     ['旧馆 → 社区公园：凉亭、长椅、花坛、跷跷板、沙坑','汽车放大到和脑花相称，三条斑马线都有红绿灯','传送门藏进地铁口：楼梯底下透光，走下去就传送','不放悬赏板：坐完摩天轮，小地图铺开全城提示','踩上跑道，脑花跑得更快','睡眠区藏三只睡着的羊，数齐了好睡楼的钟敲一下'])

# ═════════ 正念海岛 18×18（大小不变，主岛扩大成月牙形，灯塔是主角）═════════
def island():
    MAIN=[(-.7,-.6,2.75),(-1.9,1.7,1.9),(1.5,-1.4,1.75)];BAY=(1.75,2.05,1.75) # 月牙：三团沙滩并起来，东南挖一个海湾
    IS=[(-6.0,5.2,1.45,.2,3),(5.9,-5.5,1.35,.2,2)];BAR=[(-1.5,-6.5),(-.5,-6.5)] # 沙洲：藏在雾里
    LH=(-.6,-1.1)
    def near(u,v):
        b=(max(min(D((u,v),m)-m[2] for m in MAIN),BAY[2]-D((u,v),BAY)),0)
        for i,(x,z,R,a,p) in enumerate(IS):
            d=math.hypot(u-x,v-z)-(R+a*math.sin(3*math.atan2(v-z,u-x)+p))
            if d<b[0]:b=(d,i+1)
        d=min(D((u,v),c) for c in BAR)-.5
        return (d,3) if d<b[0] else b
    cells=[(i-8.5,j-8.5) for i in range(18) for j in range(18)];sea=lambda u,v:near(u,v)[0]>=0
    h=lambda u,v:.1 if sea(u,v) else .25 # 全平：没有坡和台阶
    s=Plan('正念海岛',18,cells,h,sea);s.tags=[]
    def gr(u,v):
        d,i=near(u,v)
        if d>=0:return '#a9e6ef' if d<1.2 else '#7fd0ee' if d<2.8 else '#5bb6e6'
        return '#b5df8e' if i==0 and D((u,v),(-1.1,-1.4))<1.75 else '#f8e6b4'
    s.begin('上方为北，一小格 = 游戏里 1 格。已搭进游戏，和游戏用同一份数据。',gr,side='#4a90bd')
    seaZ=lambda c,r,col:s.a(f'<ellipse cx="{s.X(c[0]):.1f}" cy="{s.Y(c[1]):.1f}" rx="{r[0]*s.P:.1f}" ry="{r[1]*s.P:.1f}" fill="none" stroke="{col}" stroke-width="4" stroke-dasharray="12 9"/>')
    seaZ((-.2,.2),(4.6,4.35),'#0f7d8c');seaZ((-5.4,5.75),(3.4,2.9),'#6a3fc0');seaZ((5.85,-5.5),(2.9,2.8),'#1f6fe0')
    # 踩出来的沙径：不铺环路
    def trail(n,ps):s.road(n,spline(ps),24,'#ecd193')
    trail('海湾到灯塔',[(-.75,1.55),(-.85,.7),(-.5,-.35)]);trail('去伞',[(-.75,1.55),(-1.5,1.9),(-2.2,1.75)]);trail('去码头',[(-.5,-.35),(.7,-.75),(1.9,-.75)])
    # 灯塔光：扫过雾海，指着沙洲
    beam=lambda a,b,o:s.a(f'<path d="{s.d([LH,a,b])}Z" fill="#fff0a0" opacity="{o}"/>')
    # 雾海
    for dx,dy,rx,ry in((0,0,2.3,1.25),(-1.45,.3,1.2,.85),(1.4,-.25,1.25,.9),(.3,.65,1.5,.8)):
        s.a(f'<ellipse cx="{s.X(-1+dx):.1f}" cy="{s.Y(-6.45+dy):.1f}" rx="{rx*s.P:.1f}" ry="{ry*s.P:.1f}" fill="#f4f8fb" opacity=".5"/>')
    beam((-2.1,-7.4),(.2,-7.4),.6)
    s.box(-1.15,-6.55,.5,.36,'#8a5a32');s.a(f'<rect x="{s.X(-1.15)-4:.1f}" y="{s.Y(-6.55)-4:.1f}" width="8" height="8" fill="#ffd23f"/>')
    s.lab(-1,-6.55,'雾里的沙洲（宝箱）',34,14);s.lab(-3.55,-7.35,'雾海',0,17)
    s.a(f'<circle cx="{s.X(LH[0]):.1f}" cy="{s.Y(LH[1]):.1f}" r="{.98*s.P:.1f}" fill="#fff0a0" opacity=".6"/>')
    s.disc(*LH,.55,'#ffffff',inner='#e2473f');s.lab(*LH,'灯塔',50,20)
    # 呼吸伞
    U=(-2.45,1.35);x,y=s.X(U[0]),s.Y(U[1]);s.C(*U,.08);s.a(''.join(f'<path d="M{x:.1f} {y:.1f} L{x+25*math.cos(i*math.pi/4):.1f} {y+25*math.sin(i*math.pi/4):.1f} A25 25 0 0 1 {x+25*math.cos((i+1)*math.pi/4):.1f} {y+25*math.sin((i+1)*math.pi/4):.1f}Z" fill="{("#ff6b8b","#fff")[i%2]}" stroke="#c43a6b" stroke-width="1.5"/>' for i in range(8)));s.lab(*U,'呼吸伞',42,15)
    # 海湾、码头、小船
    s.box(2.0,.15,.42,1.3,'#b9844b',solid=False);s.lab(2.35,.35,'码头',0,15,'start')
    def boat(u,v,c='#e08a4f'):X,Y=s.X(u),s.Y(v);s.a(f'<ellipse cx="{X:.1f}" cy="{Y:.1f}" rx="19" ry="10" fill="{c}" stroke="#6b4526" stroke-width="2.5"/><ellipse cx="{X:.1f}" cy="{Y:.1f}" rx="10" ry="4" fill="#f6d9b0"/>')
    boat(1.35,1.1);s.lab(1.35,1.1,'小船',28,14);s.lab(1.6,2.6,'月牙海湾',0,16)
    s.R(2.75,-.75,.3,.12);s.a(f'<rect x="{s.X(2.75)-12:.1f}" y="{s.Y(-.75)-8:.1f}" width="24" height="16" rx="3" fill="#7fc8f0" stroke="#2b6f97" stroke-width="2"/>');s.lab(2.75,-.75,'叫船牌',-14,14)
    s.spawn(-.75,1.55)
    PALM=[(-2.75,-1.5),(-2.45,-2.35),(1.3,-2.55),(2.5,-2.1),(-3.3,2.4),(-1.6,3.05)]
    for u,v in PALM:s.palm(u,v,1.1)
    # 专项·上：念头冲浪。浪从外海一道道推向小岛
    s.box(-6.15,4.95,1.1,.9,'#2f8f8a','小屋',size=14);s.palm(-6.95,5.9,1.05);s.palm(-5.2,4.4,.95)
    for j,u in enumerate((-4.35,-3.75,-3.15)):
        s.a(f'<path d="M{s.X(u):.1f} {s.Y(4.75):.1f} q{-20-4*j} {.9*s.P:.1f} 0 {1.8*s.P:.1f}" fill="none" stroke="#fff" stroke-width="{5+2*j}" stroke-linecap="round"/>')
    boat(-3.45,5.65);s.a(f'<path d="M{s.X(-3.2):.1f} {s.Y(7.0):.1f} H{s.X(-4.6):.1f} m11 -8 l-11 8 l11 8" fill="none" stroke="#6a3fc0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>');s.lab(-3.9,7.0,'念头冲浪',26,15)
    X,Y=s.X(-6.1),s.Y(7.65);s.a(f'<path d="M{X-20:.1f} {Y+8:.1f} h40 l-9 13 h-22Z" fill="#c9855a" stroke="#6b4526" stroke-width="2"/><path d="M{X:.1f} {Y+5:.1f} v-36 l22 31Z" fill="#fff" stroke="#8a93a6" stroke-width="2"/>');s.lab(-6.1,7.65,'帆船',38,14)
    # 专项·下
    s.box(5.9,-5.6,1.1,.8,'#c98b55','椰子小屋',size=13);s.palm(5.2,-4.3,1.05);s.palm(5.0,-6.2,.95)
    s.gate(5.3,4.7,'漩涡（传送）')
    s.tag(-.2,4.3,'经典正念 Live','#0f7d8c');s.tag(-6.0,3.0,'正念专项·上','#6a3fc0');s.tag(5.85,-7.55,'正念专项·下','#1f6fe0')
    s.goals=[('灯塔',(-.5,-.35)),('伞',(-2.2,1.75)),('码头',(2.0,-.4)),('叫船',(2.6,-.4))]
    # —— 写进游戏：src/biomes/island-plan.js（游戏和草图同一份数据）——
    def z(u,v):
        d,i=near(u,v)
        if d<0:return 'g' if gr(u,v)=='#b5df8e' else 'S12B'[i]
        return 'abcd'[0 if d<1.2 else 1 if d<2.8 else 2 if d<4.6 else 3]
    fog=[c for c in cells if ((c[0]+1)/2.75)**2+((c[1]+6.45)/1.75)**2<1]
    DP=dict(lh=LH,umb=U,spawn=[-.75,1.55],dock=[2.0,-.5,7],boat=[1.35,1.1],sign=[2.75,-.75],
        palm=[[*q,1.1] for q in PALM]+[[-6.95,5.9,1.0],[-5.2,4.4,.9],[5.2,-4.3,1.0],[5.0,-6.2,.9]],
        house=[-6.15,4.95],tiki=[5.9,-5.6],bar=[-1,-6.5],chest=[-1.15,-6.6],fog=fog,
        surf=dict(x0=-1.7,x1=-4.35,z=5.65,w=1.25),sail=[-5.9,7.95,.42],gate=[5.3,4.7],
        trail=[[[round(c,2) for c in q] for q in l] for _,l in s.paths],nh=[['wave',.4,-1.75,.5],['idle',-1.6,.45,.9],['hop',-2.65,3.2,.8]])
    wet=[q for q in DP['palm']+[n[1:3] for n in DP['nh']]+[DP[k] for k in('lh','umb','spawn','sign','house','tiki','bar','chest')] if near(*s.cell(q[:2]))[0]>=0];assert not wet,('站在水里',wet)
    js=['/* 正念海岛布局数据：由 tools/make_tile_plans.py island 生成，别手改（草图和游戏用的是同一份）',
        '   map：S 沙滩 · g 灯塔下的草地 · 1 左边小岛 · 2 右边小岛 · B 雾里的沙洲 · a~d 由浅到深的海 */','window.ISLAND_PLAN={',' map:[']
    js+=['  '+json.dumps(''.join(z(i-8.5,j-8.5) for i in range(18)))+',' for j in range(18)]+[' ],']
    js+=[f' {k}:{json.dumps(v,separators=(",",":"))},' for k,v in DP.items()]
    with open(os.path.join(ROOT,'src/biomes/island-plan.js'),'w') as f:f.write('\n'.join(js)[:-1]+'\n};\n')
    m=s.measure();n0=sum(near(*c)[0]<0 and near(*c)[1]==0 for c in cells)
    s.finish([('#0f7d8c','经典正念 Live','灯塔主岛，整块地的主角',['看得更辽阔：登塔远望，三座岛尽收眼底','找到安定：划进雾海看不清路，跟着塔光走','对所有人开放：塔门常开，不设任何条件','呼吸伞：坐下正对灯塔，塔光随呼吸明暗']),
      ('#6a3fc0','正念专项·上','左边小岛和周边近海',['念头冲浪：浪一道道来，划船迎上去','不躲也不追，浪托起船，再自己过去','小屋留漂流瓶；帆船留渴求冲浪音频']),
      ('#1f6fe0','正念专项·下','另一座小岛和周边近海',['只放椰子小屋，海面先留白'])],
     [('密','没有密区，海岛整体走「空」'),('中','椰子树 10 棵，都靠岸边，不挡灯塔'),('空','月牙沙滩、海湾，外加大片海面')],
     [('W','← 西：靠近情绪森林「自我关怀」','#2f7d4b')],
     [f'大小不变，主岛 16 格 → {n0} 格，全部压平',f'宽敞好走的地面 3% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['不放悬赏板：登塔后，小地图铺开全岛提示','宝箱藏在雾里的沙洲上，划近了雾才散','灯塔比现在放大约 1.4 倍，在哪都看得见'])

# ═════════ 发展峡谷（蜿蜒版）：画草图，同时写 src/biomes/desert-plan.js ═════════
def desert():
    up=['   EEEEEEMMMMM   ','  EEEEEEEMMMMMM  ',' EEEEEEEEMMMMMMM ',' EEEEEEEEMMMMMMM ',' EEEEEEEEMMMMMMM ','EEEEEEEEEMMMMMMMM','EEEEEEEEEMMMMMMMM','EEEEEEEEEMMMMMMMM','='*17]
    low=['CR=bbgggg=ggggggg','CCggggggggggggggg','CCggggggggggggggg','CCggggggggggggggg',' Cggggggggggggggg',' Cggggggggggggggg','  ggggggggggggg  ','   gggg     gg   ']
    assert all(len(r)==17 for r in up+low)
    riv=spline([(-6.4,2.5),(-5.6,2.6),(-5.5,4.4),(-4.9,6.1),(-3.5,6.5),(-2.1,6),(-1.5,4.5),(-1,3),(.5,2.5),(2,3),(2.5,4.5),(3.1,6),(4.3,6.5),(5.5,6.3),(6.4,5.6),(7.4,5.5),(8.5,5.5)])
    Z={(i-8,j-8):r[i] for j,r in enumerate(up+low) for i in range(17) if r[i]!=' '}
    # 分界不走直线：横路弯着走，雨林的草往沙漠里长，沙地和台地往雨林里伸。y＝半干的草地（过渡带）
    for z,cs in {'E':[(-8,0),(3,1),(2,1),(8,2),(6,3),(7,3),(8,3)],'=':[(-8,-1),(-7,-1),(-6,-1),(-6,0),(-5,0),(-4,0),(-4,-1),(-3,-1),(-2,-1),(-1,-1),(0,-1),(0,0),(1,0),(2,0),(3,0),(4,0),(4,1),(5,1),(5,2),(6,2),(7,2)],
        'M':[(5,0),(6,0),(7,0),(8,0),(6,1),(7,1),(8,1)],'g':[(-3,0),(-2,0),(-2,-2)],
        'y':[(-7,0),(-1,0),(-3,-2),(-1,-2),(-2,-3),(-7,-2),(-8,-2),(-6,-3),(-5,-1),(0,1),(-3,1),(4,2),(5,3),(6,4),(8,4)]}.items():
        for c in cs:Z[c]=z
    for c in list(Z):
        if c[1]>=2 and Z[c]=='g' and min(D(c,q) for q in riv)<.92:Z[c]='~'
    for c in((-6,2),(-6,3),(-5,2),(-5,3)):Z[c]='~'          # 瀑布潭
    for c in((0,6),(1,6),(0,7),(1,7),(2,7)):Z[c]='o'          # 牛轭湖：从 (2,7) 那条窄水道划进去，口上垂着藤帘
    for c in((-4,5),(-3,5),(0,4),(1,4),(4,5),(5,5)):
        if Z[c]=='g':Z[c]='s'                                 # 弯内侧的沙滩
    cells=list(Z);W=lambda u,v:Z[u,v] in '~o'
    def h(u,v):
        z=Z[u,v]
        if z in '~o':return -.6
        if z=='b':return 0
        if z=='s':return .1
        if z=='C':return (1.95 if u==-8 else 1.55) if v in(2,3) else 1.65 if u==-8 else .95
        m=max(1,min(u,-v)) if z=='M' else 0
        if m>=1:lv=min(4,m);return round(.25+lv*.7-(.25 if (u*7)%3==0 and lv<4 else 0),2)
        return .25
    s=Plan('发展峡谷',17,cells,h,W);s.tags=[];P=s.P;A=s.a;X=s.X;Y=s.Y
    COL={'E':'#f6dc9c','=':'#fbeac0','g':'#6fae5a','y':'#c3c873','b':'#e9cf9a','s':'#f0dfae','~':'#46b9b0','o':'#58a88a','R':'#e9a878'}
    def gr(u,v):
        z=Z[u,v]
        if z=='M':return ['#f3c08e','#eda878','#e59266','#dc7f56'][max(1,min(4,min(u,-v)))-1]
        if z=='C':return '#5d9450' if u>-8 else '#4d8245'
        return COL[z]
    s.begin('游戏里就是照这张搭的。上方为北，一小格 = 游戏里 1 格。',gr,side='#c98a4e');s.edges('#7a3f22')
    q=random.Random(5)
    for u,v in cells:
        if not W(u,v):continue
        x,y=X(u-.5),Y(v-.5)
        for du,dv in((0,-1),(-1,0),(1,0),(0,1)):
            c=(u+du,v+dv)
            if c not in s.S or W(*c):continue
            sand=Z[c] in 'bs'
            for w,col in(((9,'#d9c48c'),(4,'#f0dfae')) if sand else ((10,'#4f4a5c'),(5,'#7f8a68'))):
                r={(1,0):(x+P-w,y,w,P),(-1,0):(x,y,w,P),(0,1):(x,y+P-w,P,w),(0,-1):(x,y,P,w)}[(du,dv)];A(f'<rect x="{r[0]:.1f}" y="{r[1]:.1f}" width="{r[2]:.1f}" height="{r[3]:.1f}" fill="{col}"/>')
    A(f'<path d="{s.d(riv[8:-26])}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="16 12" opacity=".7"/>')
    # —— 有效努力 ——
    # 过渡带：半干草地上撒草点，靠边的沙地也冒几撮，雨林边上落一点沙
    for u,v in cells:
        z=Z[u,v];nb=[Z.get((u+a,v+b)) for a,b in((1,0),(-1,0),(0,1),(0,-1))]
        n,col=(9,'#8db555') if z=='y' else (4,'#a9bd62') if z in 'E=' and ('y' in nb or 'g' in nb) else (4,'#d9cf8c') if z=='g' and v<=2 and any(q and q in 'E=y' for q in nb) else (0,'')
        for _ in range(n):
            x,y=X(u+q.uniform(-.42,.42)),Y(v+q.uniform(-.4,.42))
            A(f'<path d="M{x-5:.1f} {y-5:.1f} L{x:.1f} {y+2:.1f} L{x+5:.1f} {y-5:.1f} M{x:.1f} {y-8:.1f} V{y+2:.1f}" fill="none" stroke="{col}" stroke-width="2.5" stroke-linecap="round"/>' if z!='g' else f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="6" ry="3.5" fill="{col}"/>')
    roam={c for c in cells if Z[c] in 'Ey=b' and c[0]<=3 and c not in((1,1),(2,1),(3,1),(0,1),(-3,1),(-6,1),(-1,0))}
    A('<path d="'+' '.join(f'M{X(u+a*.44+(-.5 if b else 0)):.1f} {Y(v+b*.44+(-.5 if a else 0)):.1f} '+(f'h{P:.1f}' if b else f'v{P:.1f}') for u,v in sorted(roam) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if (u+a,v+b) not in roam)+'" fill="none" stroke="#5f667d" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>')
    s.stairs=[(2,-.62,.6,.75),(4,-2.62,.6,.75),(3,-2,.9,.9),(2.5,-1.5,1.6,.8),(3.5,-2,1.4,.8),(4,-3.5,.6,.9)]
    for u,v in((2,-.72),(4,-2.72)):
        for i in range(4):A(f'<rect x="{X(u)-20:.1f}" y="{Y(v)-14+i*9:.1f}" width="40" height="6" fill="#fff" stroke="#b8663c" stroke-width="1.5"/>')
    s.lab(2,-1.12,'台阶',-4,14);s.lab(4.85,-2.72,'台阶',5,14)
    s.disc(4,-4.15,.17,'#8a5a32');x,y=X(4),Y(-4.15);A(f'<path d="M{x:.1f} {y:.1f} v-44" stroke="#6b4526" stroke-width="5"/><path d="M{x+2:.1f} {y-44:.1f} h36 l-9 11 9 11 h-36Z" fill="#3fae5a"/>');s.lab(4,-4.15,'峰顶大旗',27,15)
    for u,v,k in((-4.2,-3.6,.95),(-1.8,-5,.88),(-3.2,-2.6,.55)):A(f'<g transform="translate({X(u):.1f} {Y(v):.1f}) scale({k})" stroke="#5f667d" stroke-width="2.5"><ellipse cx="-8" rx="27" ry="19" fill="#a7aec4"/><ellipse cx="17" cy="-14" rx="9" ry="12" fill="#c0c6d8"/><ellipse cx="17" cy="14" rx="9" ry="12" fill="#c0c6d8"/><circle cx="23" r="13" fill="#a7aec4"/><path d="M34 0 q12 -1 15 8" fill="none" stroke-width="8" stroke-linecap="round"/><path d="M34 0 q12 -1 15 8" fill="none" stroke="#a7aec4" stroke-width="4" stroke-linecap="round"/></g>')
    s.lab(-5.2,-4.6,'大象的活动范围',0,14);s.lab(-4.5,1,'浅滩·大象喝水',4,13)
    for u,v in((-5.7,-3.3),(-4.6,-6.6),(-.3,-7.8),(.72,-4.4),(3.1,-3.1),(5.6,-1.9),(.72,-7),(6.9,-3.2)):s.cactus(u,v)
    for u,v in((-6.7,-4.9),(-2.2,-7.4),(2.9,-6.4)):s.C(u,v,.2);A(f'<rect x="{X(u)-13:.1f}" y="{Y(v)-10:.1f}" width="26" height="20" rx="4" fill="#c98a5a" stroke="#7f3a20" stroke-width="2"/>')
    s.board(-.1,-1.85);s.spawn(-1.1,-1)
    for x,z,k in((7.55,2.75,.7),(6.9,3.1,.45)):s.C(x,z,.3*k);A(f'<rect x="{X(x)-17*k:.1f}" y="{Y(z)-17*k:.1f}" width="{34*k:.1f}" height="{34*k:.1f}" fill="#d9855a" stroke="#7f3a20" stroke-width="2.5"/>')
    s.lab(7.3,2.9,'风化石柱',30,13)
    # —— 雨林的零件 ——
    def ashore(x,z,m=.2):  # 种在水里或地外的，挪到最近的岸上（离边 m 格）
        ok=lambda a,b:all(s.land((a+i,b+j)) for i in(-m,m) for j in(-m,m)) and Z[s.cell((a,b))] in 'gyC'
        return min(((x+i*.05,z+j*.05) for i in range(-24,25) for j in range(-24,25) if ok(x+i*.05,z+j*.05)),key=lambda q:D(q,(x,z)))
    PL={k:[] for k in('mid','giant','fern','banana','pads','lotus','liana')};keep=lambda k,*v:PL[k].append([round(q,2) for q in v]) # 种下去的都记一份，写进游戏数据
    def under(x,z,k=1):  # 林下密丛：蕨和芭蕉叠在一起
        x,z=ashore(x,z)
        s.C(x,z,.13*k);keep('fern',x,z,k)
        for i,(a,b,r) in enumerate(((-10,4,11),(9,5,12),(0,-7,12),(1,3,9))):A(f'<circle cx="{X(x)+a*k:.1f}" cy="{Y(z)+b*k:.1f}" r="{r*k:.1f}" fill="{("#2f7a45","#3b8c4e","#4a9d58","#79bf63")[i]}"/>')
    def banana(x,z,k=1,rot=0):
        x,z=ashore(x,z)
        s.C(x,z,.1);keep('banana',x,z,k)
        for i in range(5):A(f'<g transform="translate({X(x):.1f} {Y(z):.1f}) rotate({rot+i*72}) scale({k})"><path d="M0 0 Q12 -14 34 0 Q12 14 0 0Z" fill="{("#7ccf5f","#5cb455")[i%2]}" stroke="#2f7a45" stroke-width="1.5"/><path d="M3 0 H30" stroke="#d8f2b8" stroke-width="1.5"/></g>')
    def giant(x,z,k=1):  # 望天树：板状根 + 高出一层的大伞冠
        s.C(x,z,.3*k);keep('giant',x,z,k)
        for i in range(6):A(f'<path d="M0 0 L46 -5 L46 5Z" transform="translate({X(x):.1f} {Y(z):.1f}) rotate({i*60+15}) scale({k})" fill="#8a5a3a" stroke="#5a3620" stroke-width="1.5"/>')
        for a,b,r,c in((4,8,38,'#1f5f38'),(-12,-3,25,'#2f7d4b'),(13,-6,23,'#3a8f55'),(0,-15,18,'#5fb062')):A(f'<circle cx="{X(x)+a*k:.1f}" cy="{Y(z)+b*k:.1f}" r="{r*k:.1f}" fill="{c}"/>')
    def mid(x,z,k=1):  # 中层树冠：一片连一片
        x,z=ashore(x,z)
        if any(D((x,z),q)<.35 for q in PL['mid']):return
        s.C(x,z,.14*k);keep('mid',x,z,k)
        for a,b,rr,c in((3,5,25,'#2a7142'),(-9,-3,17,'#3f9455'),(9,-6,15,'#57aa5d'),(-2,-11,9,'#86c96a')):A(f'<circle cx="{X(x)+a*k:.1f}" cy="{Y(z)+b*k:.1f}" r="{rr*k:.1f}" fill="{c}"/>')
    def lily(x,z,k=1,fl=False):
        keep('pads',x,z,.27*k)
        if fl:keep('lotus',x,z,.95)
        A(f'<g transform="translate({X(x):.1f} {Y(z):.1f}) scale({k})"><circle r="15" fill="#8ed06a" stroke="#3f8f4d" stroke-width="3.5"/><path d="M0 0 L15 -4 L15 4Z" fill="#46b9b0"/><path d="M-11 0H8M-5 -9L3 6M-5 9L3 -6" stroke="#5fae55" stroke-width="1.5"/></g>')
        if fl:A(f'<g transform="translate({X(x)-3:.1f} {Y(z)-3:.1f})">'+''.join(f'<ellipse cx="6" rx="6" ry="3" fill="#ffb3d1" stroke="#e2709f" stroke-width="1" transform="rotate({i*60})"/>' for i in range(6))+'<circle r="3" fill="#ffe27a"/></g>')
    def liana(a,b,sag=16):
        keep('liana',*a,*b)
        x0,y0,x1,y1=X(a[0]),Y(a[1]),X(b[0]),Y(b[1]);A(f'<path d="M{x0:.1f} {y0:.1f} Q{(x0+x1)/2:.1f} {(y0+y1)/2+sag:.1f} {x1:.1f} {y1:.1f}" fill="none" stroke="#2c6b3c" stroke-width="4" stroke-linecap="round"/>')
        for i in(1,2,3,4):
            t=i/5;A(f'<circle cx="{(1-t)**2*x0+2*(1-t)*t*(x0+x1)/2+t*t*x1:.1f}" cy="{(1-t)**2*y0+2*(1-t)*t*((y0+y1)/2+sag)+t*t*y1+3:.1f}" r="4" fill="#7ccf5f"/>')
    # 瀑布：从岩壁落进水潭
    x,y=X(-6.5),Y(1.62);A(f'<rect x="{x-46:.1f}" y="{y:.1f}" width="62" height="{1.72*P:.1f}" rx="8" fill="#a9ebe6"/>'+''.join(f'<path d="M{x-40:.1f} {y+10+i*15:.1f} h50" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' for i in range(6))+''.join(f'<circle cx="{x+18+(i%2)*7:.1f}" cy="{y+6+i*15:.1f}" r="9" fill="#fff" opacity=".9"/>' for i in range(6)))
    s.lab(-6.0,3.3,'瀑布·撞进去就传送',18,14)
    for x,z,k in((-3.4,1.75,.8),(-2.3,3.3,.85),(-1.45,1.05,.7),(4.1,2.9,.8),(3.6,2.0,.7),(-2.6,.1,.75),(-1.2,6.6,.75),(-2.2,7.85,.8),(-5.2,7.9,.75),(2.25,5.4,.7),(5.3,7.85,.75),(7.75,4.1,.6),(6.3,7.2,.75),(-6.35,5.2,.8)):mid(x,z,k)
    for x,z,k in((-7.75,4.1,1.05),(-7.05,5.6,.9),(-5.9,7.3,.85),(.5,5.35,.72)):giant(x,z,k)
    for x,z,k,r in((-3.6,2.2,.75,10),(-2.6,1.2,.7,40),(-.8,1.05,0,0),(3.8,2.1,.8,20),(4.9,3.3,.7,50),(-.95,6.1,.65,15),(2.1,5.9,.65,30),(4.9,7.95,.7,0),(7.3,4.1,.7,35),(-7.2,3.6,.6,10),(-3.2,7.75,.7,60)):
        if k:banana(x,z,k,r)
    for x,z,k in((-4.3,2.7,.9),(-2.4,2.3,1),(-3.1,3.4,1),(-4.1,3.9,.9),(-2.7,4.1,.8),(-6.3,4.6,1),(-6.2,5.9,.95),(-4.6,7.8,.85),(-1.9,7.4,1),(-1.05,7.2,.8),(-1.4,6.9,.8),(-.2,5.0,.8),(1.5,5.1,.85),(3.6,3.4,.95),(5.0,3.7,.8),(5.7,3.9,.6),(4.6,7.75,.85),(6.7,4.15,.65),(6.0,7.1,.8),(-6.6,6.6,.8),(-1.8,.15,.75),(-1.9,1.0,.7),(-3.4,2.8,.8),(4.35,2.3,.7),(-1.75,-1.85,.6),(-1.2,5.5,.7),(-3.9,7.9,.7),(-3.1,.2,.7),(-6.3,-2.2,.5),(8.1,4.2,.6)):under(x,z,k)
    for a,b in(((-6.6,5.6),(-6.1,7.0)),((.1,5.4),(-1.0,6.2)),((3.7,3.3),(5.0,3.3)),((-3.9,2.4),(-2.6,2.3))):liana(a,b)
    for x,z,k,f in((.15,6.85,.95,1),(1.05,6.95,1.05,0),(.95,6.1,.85,1),(-4.35,6.75,.8,0),(-2.5,6.7,.7,1),(4.0,7.05,.75,0),(5.6,5.75,.6,1),(1.8,2.35,.7,0)):lily(x,z,k,f)
    # 倒木、水豚、鹦鹉
    A(f'<g transform="translate({X(4.5):.1f} {Y(4.35):.1f}) rotate(-8)"><rect x="-27" y="-8" width="54" height="16" rx="8" fill="#8a5a3a" stroke="#5a3620" stroke-width="2.5"/><path d="M-20 -7 q8 -6 16 0 q8 -5 14 0" fill="#7ccf5f"/><circle cx="23" r="6" fill="#d8b182"/></g>');s.R(4.5,4.35,.8,.25);s.lab(4.5,4.35,'青苔倒木·能坐',-14,13)
    for x,z,k in((-3.75,5.0,1),(-3.15,5.15,.72)):A(f'<g transform="translate({X(x):.1f} {Y(z):.1f}) scale({k})" stroke="#5a3620" stroke-width="2"><ellipse rx="17" ry="11" fill="#a8744a"/><rect x="10" y="-8" width="17" height="14" rx="6" fill="#b98255"/><circle cx="13" cy="-8" r="3" fill="#8a5a3a"/></g>')
    s.lab(-3.5,5,'沙滩·水豚',26,13)
    for x,z,c in((-7.2,4.75,'#e8392c'),(.95,5.0,'#2f7de0')):A(f'<g transform="translate({X(x):.1f} {Y(z):.1f})"><path d="M0 0 Q-16 -14 -24 -4 Q-12 0 0 5Z M0 0 Q16 -14 24 -4 Q12 0 0 5Z" fill="{c}" stroke="#fff" stroke-width="1.5"/><path d="M-3 2 L0 20 L3 2Z" fill="#ffc93c"/><circle cy="-2" r="5" fill="{c}"/></g>')
    s.lab(.6,7,'藤帘后的牛轭湖（盖着雾）',36,13)
    # 崖居
    for x0,z0,x1,z1,c in((-7.42,.62,-7.05,.95,'#e8bd8c'),(-7.42,1.0,-6.95,1.35,'#f0cfa0'),(-7.0,.7,-6.7,1.05,'#e8bd8c')):A(f'<rect x="{X(x0):.1f}" y="{Y(z0):.1f}" width="{(x1-x0)*P:.1f}" height="{(z1-z0)*P:.1f}" fill="{c}" stroke="#7f3a20" stroke-width="2.5"/>')
    s.R(-7.1,1,.8,.8);s.lab(-7.1,.62,'崖居',-4,14)
    # 皮艇出发点 + 椰子树 + 漩涡
    s.palm(-.25,1.1,1.05);s.palm(2.3,1.1,1.05);s.palm(-2.1,-2.25,.9);s.palm(-6.75,-2.1,.8);s.cactus(3.2,1.15);s.cactus(6.2,3.3);s.cactus(8.1,1.9);s.cactus(-7.6,.1)
    for i,(a,b,c) in enumerate(((-24,44,'#7fae5c'),(-19,42,'#8b8498'),(-22,37,'#8b8498'))):A(f'<rect x="{X(1)+a:.1f}" y="{Y(1.5)+i*10:.1f}" width="{b}" height="10" rx="2" fill="{c}" stroke="#4f4a5c" stroke-width="2"/>')
    A(f'<g transform="translate({X(.75):.1f} {Y(2.45):.1f})"><path d="M-36 0 Q0 -18 36 0 Q0 18 -36 0Z" fill="#f7cf45" stroke="#6b4526" stroke-width="2.5"/><path d="M-22 20 L22 -20" stroke="#e2389a" stroke-width="5" stroke-linecap="round"/></g>');s.lab(.75,2.5,'皮艇出发点',32,14)
    # 河尾：水从浮岛边缘落下去，横一根倒木拦船
    for i in range(7):A(f'<path d="M{X(8.5)-16:.1f} {Y(4.62)+i*15:.1f} h24" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    A(f'<g transform="translate({X(7.65):.1f} {Y(5.5):.1f}) rotate(84)"><rect x="-50" y="-8" width="100" height="16" rx="8" fill="#8a5a3a" stroke="#5a3620" stroke-width="2.5"/><path d="M-36 -7 q8 -6 16 0 q8 -5 14 0 M8 -7 q8 -6 18 0" fill="#7ccf5f"/></g>');s.lab(7.3,6.55,'河水落下浮岛',8,13)
    for u,v in((0,6),(1,6),(0,7),(1,7),(2,7)):  # 雾：半透明画，看得到底下有什么
        for a,b,r in((-.24,-.2,17),(.24,-.18,16),(0,.2,19)):A(f'<circle cx="{X(u+a):.1f}" cy="{Y(v+b):.1f}" r="{r}" fill="#f4fffb" opacity=".5"/>')
    # 藤帘：遮住牛轭湖的入口
    for i in range(6):
        y=Y(6.58)+i*9;A(f'<path d="M{X(2.5)-9:.1f} {y:.1f} q9 6 18 0" fill="none" stroke="#2c6b3c" stroke-width="4" stroke-linecap="round"/><circle cx="{X(2.5)-5+(i%2)*9:.1f}" cy="{y+3:.1f}" r="4.5" fill="#7ccf5f"/>')
    # 瀑布后面的传送门：水帘中间透一点光
    for rr,op in((.62,.25),(.44,.4),(.26,.75)):A(f'<ellipse cx="{X(-6.75):.1f}" cy="{Y(2.5):.1f}" rx="{rr*P*.8:.1f}" ry="{rr*P:.1f}" fill="#fff3b0" opacity="{op}"/>')
    s.tag(-3,-7,'有效努力','#c4461f');s.tag(-1.9,8.35,'优势探索','#12855a')
    s.paths=[('横路',line((-7.8,-1),(-6,-1),(-6,0),(-4,0),(-4,-1),(0,-1),(0,0),(4,0),(4,1),(5,1),(5,2),(7,2))),('去崖居',line((-6,0),(-6,1))),('去石阶',line((1,0),(1,1.2)))]
    s.goals=[('倒木',(4.5,4)),('水豚沙滩',(-3.5,5)),('崖居',(-6.1,1)),('石阶',(1,1.2)),('悬赏板',(-.1,-1.4))]
    inw=[o[1:3] for o in s.ob if o[0]=='c' and not s.land(o[1:3])];assert not inw,inw
    # 自检：船沿中心线走，身宽 .32 处处是水；河长、面积
    wet=lambda x,z:(s.cell((x,z)) in s.S) and W(*s.cell((x,z)))
    run=[q for q in riv if -5.6<=q[0]<=7.4];tight=[tuple(round(c,2) for c in q) for q in run if not all(wet(q[0]+.32*math.cos(a*.785),q[1]+.32*math.sin(a*.785)) for a in range(8))]
    L=sum(D(a,b) for a,b in zip(run,run[1:]));n1=sum(1 for c in cells if Z[c] in 'EM');n2=sum(1 for c in cells if Z[c] not in 'EM=y');n3=len(cells)-n1-n2;nw=sum(1 for c in cells if W(*c))
    side=line((3.3,7),(.6,7));t2=[q for q in side if not all(wet(q[0]+.3*math.cos(b*.785),q[1]+.3*math.sin(b*.785)) for b in range(8))];assert not t2,('藤帘水道太窄',t2[:3])
    dk=min(range(len(run)),key=lambda i:D(run[i],(.75,2.5)));print('出发点到瀑布 %.0f 秒'%(sum(D(a,b) for a,b in zip(run[:dk],run[1:dk+1]))/1.75))
    print('蜿蜒版：有效努力',n1,'格 · 优势探索',n2,'格（水',nw,'）· 路和过渡带',n3,'· 河长 %.1f 格，一趟约 %.0f 秒'%(L,L/1.75),'· 船过不去的点',tight)
    s.finish([('#c4461f','有效努力',f'上半：沙漠和台地，{n1} 格',['沙地往北多两排，大象和以后的道具更宽松','峰顶大旗、台阶、悬赏板照旧','东边整片往南扩：台地、沙地一直到河边']),
      ('#12855a','优势探索',f'下半：雨林和河，{n2} 格',['河从西边瀑布流出来，拐三个大弯，东南角落下浮岛','弯内侧是沙滩，弯外侧是密林','草和椰子树往沙漠里长，越往北越稀','林子分三层：望天树、中层树冠、芭蕉和蕨丛'])],
     [('密','河的外弯、西边岩壁：三层林子叠在一起'),('中','两个北岸半岛：走路就能进的林子'),('空','大象沙地、弯内侧的沙滩')],
     [('N','↑ 北：靠近情绪森林「人际沟通」','#2f7d4b'),('E','东：番茄列车从平原过桥，接到「有效努力」','#1f6fe0')],
     [f'上下面积：86 比 159 格 → {n1} 比 {n2} 格，中间过渡 {n3} 格',f'河：一个方环 → 一条 S 形弯河，划到底约 {L/1.75:.0f} 秒','分界：一条直路 → 弯路加半干草地，两边互相咬进去'],
     ['传送门藏在瀑布后面，划皮艇撞进去；漩涡撤掉','留的线索：水帘后透光，小地图画问号圈','高树只放西边和南岸小岛，不挡河和沙漠','牛轭湖盖着雾：穿过藤帘划进去雾才散，离开又合拢','水豚、鹦鹉是新加的，不喜欢可以拿掉','南岸的小半岛要划船才能上去'])
    # —— 写进游戏：src/biomes/desert-plan.js（游戏和草图同一份数据）——
    DP=dict(road=0,weed=[[-8.4,-1],[-6,-1],[-5.6,0],[-4.4,0],[-4,-1],[-.3,-1],[.2,0],[4,0]], # 风滚草沿着横路滚
        fall=[-6.5,2.5,1.9],                              # 瀑布（后面是传送门）：岩壁面 x、中心 z、宽
        gate=[-6.1,2.5,-1,0],                             # 船撞到哪儿算进去：x, z, 朝里的方向
        tail=[8.5,5.5,2],log=[7.6,5.5,1.9],               # 河尾落下浮岛的地方；拦船的倒木
        curtain=[2.5,7,1],                              # 藤帘：x, z, 宽（后面的牛轭湖 o 格盖着雾）
        flow=[[round(c,2) for c in q] for q in riv[::3]]+[[8.5,5.5]],
        board=[-.1,-1.85],home=[-7,1],flag=[4,-4.15],dock=[1,1.5],boat=[1,2.5,-1.571],
        pillar=[[7.55,2.75,.7],[6.9,3.1,.45]],seat=[4.5,4.35,0],
        palm=[[-.25,1.1],[2.3,1.1],[-2.1,-2.25],[-6.75,-2.1]],
        cactus=[[-5.7,-3.3],[-4.6,-6.6],[-.3,-7.8],[.72,-4.4],[3.1,-3.1],[5.6,-1.9],[.72,-7],[6.9,-3.2],[3.2,1.15],[6.2,3.3],[8.1,1.9],[-7.6,.1]],
        rock=[[-6.7,-4.9,1.1],[-2.2,-7.4,1.3],[2.9,-6.4,1.1]],
        capy=[[-3.75,5.0,.6,1],[-3.15,5.15,2.6,.72]],macaw=[[-7.05,5.6,0],[.5,5.35,1]],
        nh=[['wave',-1.6,-2.6,.7],['idle',5.4,3.4,-.4]],herd=[[-4,-4],[-2,-5],[-3,-3]],roam=sorted(map(list,roam)),**PL)
    js=['/* 发展峡谷布局数据：由 tools/make_tile_plans.py desert 生成，别手改（草图和游戏用的是同一份）',
        '   map：E 沙地 · = 路 · M 台地 · y 半干草地 · g 雨林 · b 浅滩 · s 河滩 · ~ 河 · o 牛轭湖 · C 岩壁 · R 崖居；h：每格高度 */','window.DESERT_PLAN={',' map:[']
    js+=['  '+json.dumps(''.join(Z.get((u,v),' ') for u in range(-8,9)))+',' for v in range(-8,9)]+[' ],',' h:[']
    js+=['  '+json.dumps([h(u,v) if (u,v) in Z else 0 for u in range(-8,9)],separators=(',',':'))+',' for v in range(-8,9)]+[' ],']
    js+=[f' {k}:{json.dumps(v,separators=(",",":"))},' for k,v in DP.items()]
    bad=[c for c in cells if 16-abs(c[0])-abs(c[1])<2];assert not bad,bad # 四角 terrain() 会切掉
    with open(os.path.join(ROOT,'src/biomes/desert-plan.js'),'w') as f:f.write('\n'.join(js)[:-1]+'\n};\n')
    return s.measure()

for n,f in dict(plains=plains,town=town,island=island,desert=desert).items():
    if len(sys.argv)<2 or n in sys.argv[1:]:f()
