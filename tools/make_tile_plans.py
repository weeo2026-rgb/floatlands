"""另外四块地的分区草图：番茄平原 / 好生活之城 / 正念海岛 / 发展峡谷
前三块只画图，不改游戏；发展峡谷已经搭好，跑它会同时重写 src/biomes/desert-plan.js（草图和游戏同一份数据）。坐标和游戏一致（u 向东、v 向南，1 = 1 格），确认后按这份坐标搭。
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
def plains():
    cells=[(i-6.5,j-6.5) for i in range(14) for j in range(14)];cells=[c for c in cells if abs(c[0])+abs(c[1])<=11]
    pond={(u,v) for u in(1.5,2.5,3.5) for v in(4.5,5.5)}
    def h(u,v):
        if (u,v) in pond:return 0
        if u<=-3.5 and v<=-3.5 and -u-v>=9:return .75+.5*(-u-v-9)+.25     # 西北群山
        if v==-6.5 and u<0:return .75
        if abs(u)>=5.5 and 1.5<=v<=3.5:return 1.25 if abs(u)==5.5 else 1.75  # 两座隧道山
        if u>=3.5 and v<=-4.5:return 1.0                                       # 风车坡
        if u>=2.5 and v<=-3.5:return .6
        return .25
    s=Plan('番茄平原',14,cells,h,lambda u,v:(u,v) in pond);s.tags=[]
    farm={(u,v) for u in(-3.5,-2.5,-1.5,-.5) for v in(-4.5,-3.5)}|{(u,v) for u in(-5.5,-4.5) for v in(-.5,.5)}
    def gr(u,v):
        if (u,v) in pond:return '#5cc3e8'
        if (u,v) in farm:return '#b98a5c'
        k=h(u,v);return '#c9e8a6' if k<.3 else '#b4da8c' if k<.7 else '#a3cd7c' if k<1.1 else '#8fbd6c' if k<1.6 else '#7dab60'
    s.begin(SUB,gr);s.edges()
    s.zone((-2.7,-.9),(1.7,1.35),'#ffd3c4');s.zone((3.2,-1.4),(1.35,1.3),'#ffe39a');s.zone((.4,1.0),(2.3,.85),'#cfe0ff')
    c=(.2,-.6)
    s.road('去基础',bez(c,(-.8,-.6),(-1.6,-.8),(-2.6,-.8)));s.road('去进阶',bez(c,(1.2,-.6),(2.0,-1.0),(3.2,-1.3)))
    s.road('去站台',line(c,(.3,1.2)));s.road('去番茄田',bez((-1.6,-.7),(-2.0,-1.4),(-2.0,-2.0),(-2.0,-2.7)))
    s.road('上风车坡',bez((3.2,-1.3),(3.0,-2.4),(3.3,-3.2),(3.9,-4.3)))
    s.road('西道口',bez((-2.6,-.8),(-3.4,.4),(-3.3,1.6),(-3.0,2.6))+bez((-3.0,2.6),(-2.8,3.8),(-2.6,4.4),(-1.9,4.9)))
    s.road('东道口',bez((3.2,-1.3),(4.1,-.2),(4.1,1.4),(3.9,2.6))+bez((3.9,2.6),(3.7,3.6),(2.2,3.6),(.9,3.7))+bez((.9,3.7),(-.2,3.9),(-1.0,4.3),(-1.9,4.9)))
    for z,r,col in(((-2.7,-.9),(1.66,1.31),'#ffd3c4'),((3.2,-1.4),(1.31,1.26),'#ffe39a')):s.a(f'<ellipse cx="{s.X(z[0])}" cy="{s.Y(z[1])}" rx="{r[0]*62}" ry="{r[1]*62}" fill="{col}" opacity=".7"/>')
    tr=bez((-5.05,2.55),(-2,2.75),(2,2.75),(5.05,2.55));s.rail(tr)
    s.rail(line((-5.6,3.9),(-4.7,5.9),(-3.6,6.8),(3.6,6.8),(4.7,5.9),(5.6,3.9)),True);s.lab(0,6.72,'崖壁栈道（铁轨走在草地下面的悬崖上）',5,14)
    for u in(-5.05,5.05):s.a(f'<path d="M{s.X(u)-15:.1f} {s.Y(2.95):.1f} v-26 a15 15 0 0 1 30 0 v26Z" fill="#3b3340" stroke="#fff" stroke-width="2"/>');s.lab(u*1.17,2.1,'隧道山')
    for u in(-3.05,3.92):s.a(f'<rect x="{s.X(u)-24:.1f}" y="{s.Y(2.66)-17:.1f}" width="48" height="34" fill="#d9b98a" stroke="#8a6a48" stroke-width="2"/>');s.lab(u,2.66,'道口',5,14)
    s.box(.4,2.06,3.6,.42,'#c9b8a0','长站台',size=14,fg=INK,solid=False);s.box(2.5,1.35,.8,.6,'#d6553f','站房',size=14)
    s.a(f'<rect x="{s.X(-.75)-9:.1f}" y="{s.Y(1.55)-7:.1f}" width="18" height="14" rx="2" fill="#fff" stroke="#c0392b" stroke-width="3"/>');s.lab(-.75,1.55,'列车手册',-13,14)
    s.R(-4.35,1.75,.5,.2);s.a(f'<rect x="{s.X(-4.35)-15:.1f}" y="{s.Y(1.75)-8:.1f}" width="30" height="16" rx="3" fill="#b9844b" stroke="#6b4526" stroke-width="2"/>');s.lab(-4.35,1.75,'告示牌',-13,14)
    for u,v in sorted(farm):
        for a1 in(-.25,.25):
            for b1 in(-.25,.25):s.C(u+a1,v+b1,.07);s.a(f'<circle cx="{s.X(u+a1):.1f}" cy="{s.Y(v+b1):.1f}" r="8.5" fill="#5fae4c"/><circle cx="{s.X(u+a1)+2:.1f}" cy="{s.Y(v+b1)+1:.1f}" r="4.5" fill="#e8392c"/>')
    s.lab(-2,-4,'大番茄田',5);s.lab(-5,0,'小番茄田',5)
    s.box(-5.2,-1.85,1.5,.8,'#8fcfd0','温室',fg=INK)
    s.disc(-3.1,-1.45,.5,'#e8392c');s.a(f'<path d="M{s.X(-3.1)-14:.1f} {s.Y(-1.45)-16:.1f} l14 8 14-8-8 14h-12Z" fill="#4c9a3f"/>');s.lab(-3.1,-1.45,'大番茄',8)
    s.box(1.3,-3.2,1.3,1.1,'#c0483a','谷仓')
    s.disc(4.9,-5.1,.45,'#f4efe6');s.a(f'<g transform="translate({s.X(4.9):.1f} {s.Y(-5.1):.1f}) rotate(20)" stroke="#d6553f" stroke-width="7" stroke-linecap="round"><path d="M-40 0H40M0-40V40"/></g>');s.lab(4.9,-5.1,'大风车',58)
    x0,y0,x1,y1=4.75,-1.9,6.6,.3
    s.a(f'<rect x="{s.X(x0):.1f}" y="{s.Y(y0):.1f}" width="{(x1-x0)*62:.1f}" height="{(y1-y0)*62:.1f}" rx="8" fill="#d3efb0" stroke="#a87b4a" stroke-width="5" stroke-dasharray="14 5"/>')
    for w in((x0+x1)/2,y0,x1-x0,.06),((x0+x1)/2,y1,x1-x0,.06),(x1,(y0+y1)/2,.06,y1-y0),(x0,-1.35,.06,1.1):s.R(*w)
    for u,v in((5.3,-1.2),(6.0,-.4)):s.C(u,v,.2);s.a(f'<ellipse cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" rx="17" ry="13" fill="#fff" stroke="#8a8a96" stroke-width="2.5"/><circle cx="{s.X(u)+15:.1f}" cy="{s.Y(v)-3:.1f}" r="6" fill="#4a4550"/>')
    s.lab(5.7,-.75,'羊圈',5)
    s.a(f'<path d="M{s.X(.85):.1f} {s.Y(5.0):.1f} L{s.X(1.7):.1f} {s.Y(4.85):.1f}" stroke="#6b4526" stroke-width="5" stroke-linecap="round"/>');s.lab(.55,5.0,'钓鱼',5);s.lab(2.5,5,'池塘',5,16)
    s.board(-.85,-1.55);s.spawn(.2,-.45);s.gate(-1.95,5.0)
    for u,v,k in((-5.7,-4.0,1),(-5.0,-5.0,1.1),(-4.2,-5.6,1),(-3.1,-6.4,.9),(-1.3,-6.45,.9),(-6.4,-3.3,.8),(6.3,1.75,.9),(5.7,3.2,.8),(6.4,3.3,.9),(-6.3,1.75,.9),(-6.4,3.2,.9)):s.pine(u,v,k)
    big=s.scatter(11,1.7,lambda u,v:not((u+2.7)**2/3.6+(v+.9)**2/2.6<1 or (u-3.2)**2/2.6+(v+1.4)**2/2.6<1 or abs(v-2.6)<.75 or (abs(u-.4)<2.6 and .3<v<2.2)) and v>-6 and h(*s.cell((u,v)))<.7 and s.cell((u,v)) not in farm and not(x0<u<x1 and y0<v<y1),s.tree,5,.55)
    s.lab(-5.0,-4.55,'西北群山',5,16)
    s.tag(-2.35,-.35,'拖延改善·基础','#c8452f');s.tag(3.25,-1.75,'拖延改善·进阶','#a8740a');s.tag(.45,.72,'番茄列车','#1f6fe0')
    s.goals=[('大番茄',(-2.9,-.7)),('风车',(4.5,-4.6)),('谷仓',(1.3,-2.3)),('温室',(-5,-1.2)),('羊圈',(5.2,-.4)),('钓鱼',(.7,4.9)),('传送门',(-1.95,5.0)),('手册',(-.75,1.4)),('告示牌',(-4.3,2))]
    m=s.measure()
    s.finish([('#c8452f','拖延改善·基础','出门就到，最好走',['地标：大番茄（番茄钟）','旁边：大小两片番茄田、温室']),
      ('#a8740a','拖延改善·进阶','要往坡上走一段',['地标：大风车，立在坡顶，老远就能看见','旁边：谷仓、羊圈']),
      ('#1f6fe0','番茄列车','横穿整块地',['地标：车站和站台；手册、告示牌都在沿线','南边过了道口是池塘钓鱼，专门用来歇脚'])],
     [('密','西北群山和两座隧道山，松树都在山上'),('中',f'田边、池塘边散种圆树 {len(big)} 棵'),('空','三个分区、一圈环路、整片南边草地')],
     [('W','← 西：铁轨过桥接到发展峡谷「有效努力」','#8a4a1d')],
     ['地块 10×10 → 14×14，西北有群山，东西两头是隧道山，南边敞开','番茄 66 株 → 48 株，垄间留出走道',f'宽敞好走的地面 17% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['风车当「进阶」的地标，大番茄当「基础」的地标','羊、谷仓归进阶，温室和两片田归基础','北边只留矮丘和缓坡，不把四面围死'])

# ═════════ 好生活之城 12×12（不扩）═════════
def town():
    cells=[(i-5.5,j-5.5) for i in range(12) for j in range(12)];cells=[c for c in cells if abs(c[0])+abs(c[1])<=9]
    road=lambda u,v:max(abs(u),abs(v))==3.5 or (u==.5 and v>3.5)
    s=Plan('好生活之城',12,cells,lambda u,v:.25 if road(u,v) else .3);s.tags=[]
    s.begin(SUB,lambda u,v:'#8b8994' if road(u,v) else '#c9e8a6' if max(abs(u),abs(v))<3 else '#efe5d6',side='#8d7a6c')
    s.poly([(-2,-6),(6,-6),(6,-3.0-1.05),(-2,-4.05)],'#c5ecd9');s.poly([(-6,-1.6),(-4.05,-1.6),(-4.05,6),(-6,6)],'#d9d3f5')
    s.poly([(4.05,-2.2),(6,-2.2),(6,6),(1.05,6),(1.05,4.05),(4.05,4.05)],'#ffd9c2');s.poly([(-2.95,-2.95),(2.95,-2.95),(2.95,2.95),(-2.95,2.95)],'#fff0b8',.75)
    for x in(-3.5,3.5):s.a(f'<path d="{s.d([(x,-3.5),(x,3.5)])}" stroke="#ffd166" stroke-width="4" stroke-dasharray="16 14"/>')
    for y in(-3.5,3.5):s.a(f'<path d="{s.d([(-3.5,y),(3.5,y)])}" stroke="#ffd166" stroke-width="4" stroke-dasharray="16 14"/>')
    # 斑马线 + 广场步道
    f=(.7,1.1)
    out=lambda ln:[p for p in ln if D(p,f)>.7]
    s.road('北步道',out(bez(f,(2.0,.9),(2.75,.2),(2.7,-1.4))+line((2.7,-1.4),(2.6,-4.05))),40);s.road('西步道',out(bez(f,(-.6,1.0),(-1.6,.6),(-2.8,.5))+line((-2.8,.5),(-4.2,.5))),40)
    s.road('东步道',out(bez(f,(1.6,1.2),(2.2,.9),(2.8,.8))+line((2.8,.8),(4.2,.8))),40);s.road('南步道',out(line(f,(.5,2.8),(.5,5.1))),40)
    for u,v,r in((2.65,-3.5,0),(.5,3.5,0),(-3.5,.5,1),(3.5,.8,1)):
        for i in range(-2,3):
            w,hh=(9,50) if not r else (50,9);x=s.X(u)+(i*15 if not r else 0);y=s.Y(v)+(i*15 if r else 0);s.a(f'<rect x="{x-w/2:.1f}" y="{y-hh/2:.1f}" width="{w}" height="{hh}" fill="#fff"/>')
    s.a(f'<circle cx="{s.X(f[0]):.1f}" cy="{s.Y(f[1]):.1f}" r="{1.05*s.P:.1f}" fill="#f3dfb0"/>')
    # 中心：摩天轮
    fx,fy=-.25,-1.55;s.R(fx,fy,3.4,1.5);x,y,r=s.X(fx),s.Y(fy),.92*s.P
    s.a(f'<rect x="{x-2.6*s.P:.1f}" y="{y-.42*s.P:.1f}" width="{5.2*s.P:.1f}" height="{.84*s.P:.1f}" rx="30" fill="#ee5f8c" opacity=".28"/><rect x="{x-1.7*s.P:.1f}" y="{y-.75*s.P:.1f}" width="{3.4*s.P:.1f}" height="{1.5*s.P:.1f}" rx="8" fill="#e6dccf" stroke="#a99a88" stroke-width="3"/>')
    s.a(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#fff" opacity=".55"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="none" stroke="#ee5f8c" stroke-width="8"/>'+''.join(f'<path d="M{x:.1f} {y:.1f} L{x+r*math.cos(i*math.pi/5):.1f} {y+r*math.sin(i*math.pi/5):.1f}" stroke="#f59bb6" stroke-width="3"/><circle cx="{x+r*math.cos(i*math.pi/5):.1f}" cy="{y+r*math.sin(i*math.pi/5):.1f}" r="12" fill="{("#ffd166","#7fc8f0","#ff8a7a","#7bd389","#b79cf0")[i%5]}" stroke="#fff" stroke-width="2"/>' for i in range(10)))
    s.lab(fx-1.85,fy,'摩天轮',6,18)
    s.disc(*f,.48,'#9fdcf2',inner='#e8f8ff');s.lab(*f,'喷泉',6)
    s.disc(-2.3,-.05+.0,.38,'#f7b6c8',inner='#fff');s.lab(-2.3,-.05,'旋转木马',-26,14)
    s.box(-2.35,2.3,.75,.6,'#4b6a9b','地铁口',size=14);s.board(-.75,2.35);s.spawn(.65,2.15)
    for u,v in((-2.5,1.4),(2.45,2.4)):s.R(u,v,.5,.2);s.a(f'<rect x="{s.X(u)-18:.1f}" y="{s.Y(v)-6:.1f}" width="36" height="12" rx="3" fill="#a8743f"/>')
    s.lab(-2.5,1.4,'长椅',-11,14);s.lab(2.45,2.4,'长椅',22,14)
    # 健康生活
    s.box(.1,-5.05,1.3,1.0,'#2f9a78','健身房');s.C(1.05,-4.6,.12);s.a(f'<circle cx="{s.X(1.05):.1f}" cy="{s.Y(-4.6):.1f}" r="11" fill="#ffb24a" stroke="#fff" stroke-width="3"/>');s.lab(1.12,-4.62,'冯老师',-15,14)
    s.a(f'<ellipse cx="{s.X(2.95):.1f}" cy="{s.Y(-4.95):.1f}" rx="{1.05*s.P:.1f}" ry="{.62*s.P:.1f}" fill="none" stroke="#e58a6a" stroke-width="12"/>')
    for u,v,k in((2.65,-5.0,.5),(3.3,-4.9,.5)):s.C(u,v,.2);s.a(f'<rect x="{s.X(u)-13:.1f}" y="{s.Y(v)-9:.1f}" width="26" height="18" rx="3" fill="#ffd166" stroke="#b98a1a" stroke-width="2"/>')
    s.lab(2.95,-4.95,'社区公园：跑道、滑梯秋千',64,14)
    # 睡眠
    s.box(-5.0,.5,1.0,1.1,'#7a68b8','钟楼');s.box(-5.2,-.95,.8,.7,'#b9aedd','小屋',size=14,fg=INK);s.box(-5.2,2.15,.8,.7,'#b9aedd','小屋',size=14,fg=INK)
    s.R(-4.45,2.75,.5,.2);s.a(f'<rect x="{s.X(-4.45)-18:.1f}" y="{s.Y(2.75)-6:.1f}" width="36" height="12" rx="3" fill="#a8743f"/>');s.lab(-4.45,2.75,'长椅',22,14)
    # 饮食
    s.box(5.1,.9,1.1,1.7,'#e8833a','超市');s.box(5.05,-1.35,1.0,.9,'#ef9f6a','咖啡店 2',size=14);s.box(2.7,5.05,1.2,.9,'#d9534f','咖啡店');s.box(4.55,3.0,.6,.5,'#ff9ad0','冰淇淋',size=13,fg=INK)
    for u,v in((4.0,4.75),(4.55,4.35)):s.C(u,v,.22);s.a(f'<circle cx="{s.X(u):.1f}" cy="{s.Y(v):.1f}" r="15" fill="#ffd166" stroke="#fff" stroke-width="3"/>')
    s.lab(4.3,4.55,'露天餐桌',38,14)
    # 背景楼
    for u,v,w,hh,t in((-4.45,-4.4,.9,.9,'9 层'),(-3.0,-5.0,.9,.9,'7 层'),(-5.05,-2.95,.9,.9,'6 层')):s.box(u,v,w,hh,'#93a7bd',t,size=14)
    s.box(4.9,-3.1,.8,.8,'#c9b9a4','2 层',size=14,fg=INK);s.box(-3.0,4.95,1.2,.9,'#a98d6c','老市政厅',size=14);s.box(-1.4,5.1,.9,.8,'#c9b9a4','2 层',size=14,fg=INK)
    for u,v,k in((-2.6,-2.65,.7),(1.95,.1,.7),(1.3,-5.55,.7),(4.45,-4.4,.8),(-5.6,1.35,.7),(-4.5,1.45,.7),(-4.45,-.25,.6),(-5.55,3.25,.8),(-4.45,3.7,.7),(-4.4,4.5,.7),(5.6,2.4,.7),(5.6,-.25,.6),(1.6,5.6,.6),(-2.1,-5.6,.7)):s.tree(u,v,k)
    s.gate(.5,5.35,'传送门')
    s.tag(-.25,-.36,'生活锚点 Live','#c43a6b');s.tag(-.05,-4.17,'健康生活','#12855a');s.tag(-4.95,-1.75,'睡眠 EBP','#5d4aa6');s.tag(4.85,2.25,'饮食 EBP','#c8611a')
    s.goals=[('摩天轮',(-.25,-.5)),('健身房',(.1,-4.3)),('公园',(2.95,-4.5)),('钟楼',(-4.2,.5)),('超市',(4.3,.9)),('咖啡店',(2.7,4.4)),('冰淇淋',(4.5,3.4)),('老市政厅',(-3,4.3)),('咖啡店2',(4.4,-1.3)),('传送门',(.5,5.1)),('地铁口',(-2.3,1.8))]
    m=s.measure()
    s.finish([('#c43a6b','生活锚点 Live','整座城的中心，一进城就看见',['地标：摩天轮；前面是喷泉广场，四周草地']),
      ('#12855a','健康生活','在北边',['地标：健身房，冯老师在门口；旁边社区公园']),
      ('#5d4aa6','睡眠 EBP','在西边，全城最安静、树最多',['地标：钟楼（晚安钟）；旁边两间小屋、长椅']),
      ('#c8611a','饮食 EBP','在东南，低矮热闹',['地标：超市；旁边两家咖啡店、冰淇淋、露天餐桌'])],
     [('密','高楼只留 3 栋，都在西北角当背景'),('中','店铺沿环路排开，东、南两边都是矮房'),('空','中间 6×6 的广场和草地；路边不塞楼')],
     [('N','↑ 北：靠近发展峡谷','#8a4a1d')],
     ['地块大小不变，十字马路改成一圈环路','没功能的背景楼 约 22 栋 → 7 栋（含两间小屋）','地面没有铁轨，只有一个地铁口（列车走地下）',f'宽敞好走的地面 12% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['摩天轮放正中；高楼从喷泉边移到西北角，不抢戏','教堂改当「钟楼」，做睡眠的地标','老市政厅（留言簿）不归任何分区'])

# ═════════ 正念海岛 18×18（大小不变，主岛扩大）═════════
def island():
    IS=[(0,.1,3.25,.3,1),(-6.0,5.2,1.45,.2,3),(5.9,-5.5,1.35,.2,2)]
    def near(u,v):
        b=(9,0)
        for i,(x,z,R,a,p) in enumerate(IS):
            d=math.hypot(u-x,v-z)-(R+a*math.sin(3*math.atan2(v-z,u-x)+p))
            if d<b[0]:b=(d,i)
        return b
    cells=[(i-8.5,j-8.5) for i in range(18) for j in range(18)];sea=lambda u,v:near(u,v)[0]>=0
    def h(u,v):
        d,i=near(u,v)
        if d>=0:return .1
        if i==0:return .5 if math.hypot(u+1,v+1)<.85 else .25
        return .5 if d<-1 else .25
    s=Plan('正念海岛',18,cells,h,sea);s.tags=[]
    def gr(u,v):
        d,i=near(u,v)
        if d>=0:return '#a9e6ef' if d<1.2 else '#7fd0ee' if d<2.8 else '#5bb6e6'
        return '#f8e6b4' if h(u,v)<.3 else '#a9dc84' if h(u,v)<.6 else '#8fcb70'
    s.begin(SUB,gr,side='#4a90bd');s.edges(lim=.2)
    seaZ=lambda c,r,col:s.a(f'<ellipse cx="{s.X(c[0]):.1f}" cy="{s.Y(c[1]):.1f}" rx="{r[0]*s.P:.1f}" ry="{r[1]*s.P:.1f}" fill="none" stroke="{col}" stroke-width="4" stroke-dasharray="12 9"/>')
    seaZ((0,.1),(4.5,4.35),'#0f7d8c');seaZ((-5.2,5.5),(3.55,2.9),'#6a3fc0');seaZ((5.85,-5.5),(2.9,2.8),'#1f6fe0')
    s.road('环岛路',[(.0+2.4*math.cos(t/60*2*math.pi),.2+2.1*math.sin(t/60*2*math.pi)) for t in range(61)],44,'#eccf8c')
    s.road('上灯塔',line((.5,.7),(-.3,-.25)),40,'#eccf8c');s.road('去码头',line((1.7,1.1),(2.75,.9)),44,'#eccf8c')
    s.a(f'<ellipse cx="{s.X(.9):.1f}" cy="{s.Y(1.05):.1f}" rx="{1.45*s.P:.1f}" ry="{1.15*s.P:.1f}" fill="#fff4d2" stroke="#fff" stroke-width="4"/>')
    s.disc(-.95,-.95,.45,'#ffffff',inner='#e2473f');s.a(f'<path d="M{s.X(-.95):.1f} {s.Y(-.95):.1f} L{s.X(1.0):.1f} {s.Y(-3.9):.1f} L{s.X(2.0):.1f} {s.Y(-3.0):.1f}Z" fill="#ffe88a" opacity=".45"/>');s.lab(-.95,-.95,'灯塔',40,16)
    x,y=s.X(1.2),s.Y(.6);s.C(1.2,.6,.08);s.a(''.join(f'<path d="M{x:.1f} {y:.1f} L{x+27*math.cos(i*math.pi/4):.1f} {y+27*math.sin(i*math.pi/4):.1f} A27 27 0 0 1 {x+27*math.cos((i+1)*math.pi/4):.1f} {y+27*math.sin((i+1)*math.pi/4):.1f}Z" fill="{("#ff6b8b","#fff")[i%2]}" stroke="#c43a6b" stroke-width="1.5"/>' for i in range(8)));s.lab(1.25,.6,'呼吸伞',42,16)
    s.box(3.75,.9,1.5,.42,'#b9844b',solid=False);s.lab(3.9,.9,'码头',5);s.R(2.85,1.7,.3,.12);s.a(f'<rect x="{s.X(2.85)-12:.1f}" y="{s.Y(1.7)-8:.1f}" width="24" height="16" rx="3" fill="#7fc8f0" stroke="#2b6f97" stroke-width="2"/>');s.lab(2.95,1.7,'叫船牌',24,14)
    s.box(-2.25,-2.1,.5,.38,'#8a5a32');s.a(f'<rect x="{s.X(-2.25)-4:.1f}" y="{s.Y(-2.1)-4:.1f}" width="8" height="8" fill="#ffd23f"/>');s.lab(-2.25,-2.1,'宝箱',-14,14)
    s.board(-1.1,1.0);s.spawn(.25,1.5)
    for u,v in((-2.85,.75),(-1.75,2.6),(1.6,-2.6),(2.85,-1.3),(.9,3.0)):s.palm(u,v,1.15)
    s.rock(.1,-2.95,.8)
    # 专项·上
    s.box(-6.1,4.95,1.1,.9,'#2f8f8a','小屋',size=14);s.palm(-6.95,5.9,1.05);s.palm(-5.2,4.4,.95)
    for j,(u,v) in enumerate(((-3.9,5.1),(-3.3,5.75),(-3.9,6.4),(-3.3,7.05),(-4.6,7.3))):
        X,Y=s.X(u),s.Y(v);s.a(f'<path d="M{X-34:.1f} {Y:.1f} q11 -16 22 0 t22 0 t22 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    X,Y=s.X(-3.0),s.Y(6.35);s.a(f'<path d="M{X-20:.1f} {Y+8:.1f} h40 l-9 13 h-22Z" fill="#c9855a" stroke="#6b4526" stroke-width="2"/><path d="M{X:.1f} {Y+5:.1f} v-36 l22 31Z" fill="#fff" stroke="#8a93a6" stroke-width="2"/>');s.lab(-3.25,7.05,'冲浪帆船',20,14)
    # 专项·下
    s.box(5.9,-5.6,1.1,.8,'#c98b55','椰子小屋',size=13);s.palm(6.75,-4.85,1.05);s.palm(5.0,-6.2,.95)
    s.gate(5.3,4.7,'漩涡（传送）')
    s.tag(0,3.95,'经典正念 Live','#0f7d8c');s.tag(-6.0,3.05,'正念专项·上','#6a3fc0');s.tag(5.85,-7.55,'正念专项·下','#1f6fe0')
    s.goals=[('灯塔',(-.35,-.35)),('伞',(1.0,1.2)),('宝箱',(-1.9,-1.6)),('叫船',(2.7,1.4))]
    m=s.measure();n0=sum(near(*c)[0]<0 and near(*c)[1]==0 for c in cells)
    s.finish([('#0f7d8c','经典正念 Live','灯塔主岛和周边近海，风平浪静',['地标：灯塔，立在西北小坡上','呼吸伞挪到空沙滩正中，一上岛就看见','宝箱藏到灯塔背后，绕过去才找得到']),
      ('#6a3fc0','正念专项·上','左边小岛和周边近海',['岛上只放小屋（漂流瓶）和两棵椰子树','近海做「念头冲浪」：现有帆船的渴求冲浪挪过来']),
      ('#1f6fe0','正念专项·下','另一座小岛和周边近海',['岛上只放椰子小屋；海面先留白'])],
     [('密','没有密区，海岛整体走「空」'),('中','椰子树 9 棵，全靠岛边，不挡中间'),('空','主岛中间整片沙滩，外加大片海面')],
     [('W','← 西：靠近情绪森林「自我关怀」','#2f7d4b')],
     [f'整块地大小不变，主岛 16 格 → {n0} 格','主岛多一圈环岛路，沿着走一圈就能逛完',f'宽敞好走的地面 3% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['帆船从主岛附近改到「专项·上」的海面绕圈','主岛的大树和坡减掉大半，换成空沙滩','两座小岛只放一栋小屋，不再加东西'])

# ═════════ 发展峡谷 11×11 → 17×17：上半 沙漠台地（有效努力，大象），下半 峡谷河道（优势探索）═════════
# 全部用方块搭，和别的地块一套风格：河道的自然感靠一格一格错落（忽宽忽窄、岸有高有低），不用曲面。
# 这份数据同时写成 src/biomes/desert-plan.js，游戏和草图用的是同一份
# 地图：E 沙地 · = 路 · M 台地 · X 沙岸 · g 绿地 · b 浅滩 · ~ 河 · C 西岸岩壁 · R 崖居凹进去的那格
DMAP=['   EEEEEEMMMMM   ',
      '  EEEEEEEMMMMMM  ',
      ' EEEEEEEEMMMMMMM ',
      ' EEEEEEEEMMMMMMM ',
      ' EEEEEEEEMMMMMMM ',
      'EEEEEEEEEMMMMMMMM',
      '=================',
      'CC=gggbbgg=gggggg',
      'CR=gg~~~~~~~ggggg',
      'CCg~~~~~~~~~~~~gg',
      'CCg~~ggggggg~~~gg',
      'CCg~~gggggggg~~~~',
      'CCg~~~ggggggg~~~~',
      ' Cgg~~ggggggg~~gg',
      '  gg~~~~~~~~~~~gg',
      '  gggg~~~~~~~ggg ',
      '   gggggggggggg  '] # 从上到下 v=-8…8，从左到右 u=-8…8；空格＝没有地
# 岸和岩壁的高低（没写的：沙地/岸 .25，河床 -.6，台地按台阶公式）
DH={(-1,-1):0,(-2,-1):0,**{(-8,v):1.65 for v in range(-1,5) if v!=0},(-8,0):1.65,**{(-7,v):.95 for v in(-1,1,2,3,4,5)}}
DP=dict(road=-2,       # 横贯的路在哪一行（上面是沙漠，下面是雨林）
    whirl=[[7.5,3.5,1,0]], # 漩涡传送门，只有一个：东边岔出去的小河口。x, z, 朝外的方向
    flow=[[-4.1,1],[-1,.55],[2,.5],[4.6,1.15],[5.5,2.6],[5.6,4.6],[4.9,6.2],[2.8,6.6],[-.6,6.55],[-3,6],[-3.6,4.7],[-4.4,3.2],[-4.5,1.7],[-4.1,1]], # 环形河道的中心线，水纹顺着它绕圈
    board=[-.1,-3.85],home=[-7,0],flag=[4,-6.15],
    dock=[2,-.38],     # 皮艇出发点：小木台中心（两棵椰子树中间）
    boat=[2,.5,1.571], # 皮艇停的地方：x, z, 船头朝向
    pillar=[[6.6,-2.1,.8],[7.3,-1.75,.5]],
    seat=[4.6,.1,0],   # 北岸看河的木头凳：x, z, 朝向（朝河）
    tree=[[-7.95,-.9,.95],[-7.9,1.5,1.1],[-7.9,3.7,1],[-6.95,3,.85],[-5.7,6.2,.75],[.6,3.4,.7],[-1.55,4.6,.64],[3.25,4.3,.62],[7.9,.1,.6]], # 雨林大树：高的都靠西边岩壁，不挡河
    palm=[[-3.2,-.85],[.2,-.85],[3.75,-.7],[7.7,1.7]],
    leaf=[[-4.1,.15,.8],[1.25,-.65,.8],[6.1,-.7,.9],[-6.1,1.25,1],[-5.85,2.5,1],[-7.1,1.15,.9],
      [-2.7,1.95,.9],[-1.2,2.05,1],[.5,1.95,.9],[2.1,2.05,1],[3.1,2.75,1],[-2.5,3.1,1],[-1,3.3,1.1],[1.9,3.4,1.1],[3.95,3.2,.9],[-1.6,5.2,1],[.1,4.7,1.1],[1.4,4.9,1],[2.6,5.2,1],[4.1,4.7,.9],
      [-4.6,7.1,1],[-3.3,7.95,1],[-1.5,8.1,.9],[.3,8,1],[1.9,8.1,.9],[3.6,8,1],[5.4,7.6,1],[6.7,6.3,1],[7.6,5.35,.9],[-5.5,5.2,.9],[7.1,.6,.9]],
    bush=[[-4.7,-.6,1],[3.1,-.4,.9],[-6.1,3.9,1.1],[-2.1,2.4,.9],[.9,2.5,1],[2.6,3.7,1],[-.4,4.2,.9],[3.6,5.15,.9],[-5.5,7,1],[-.6,8.15,.9],[2.85,8.1,1],[6.9,5.4,1],[8,1.1,.9]],
    pads=[[.95,-.25,.2],[1.4,-.32,.15],[-4.75,1.8,.18],[-4.7,3.35,.15],[-2.7,5.7,.17],[1.2,7.25,.2],[3.4,5.72,.16],[6.25,2.1,.17],[-1,1.27,.16]],
    lotus=[[1,-.25,1],[1.22,7.25,.9],[6.25,2.1,.8],[-4.72,3.35,.8]],
    stone=[[-3.15,-.2,.7],[-5.1,.85,.9],[-4.2,6.2,.9],[4.15,7.25,.8]], # 河里长青苔的石头：都贴着外侧拐角，不挡船
    cactus=[[-5.7,-5.3],[-4.6,-7],[-.3,-7.9],[.72,-5.2],[3.1,-5.1],[5.6,-3.9],[.72,-7.3],[6.9,-4.2]],
    rock=[[-5.6,-3.2,1.1],[-2.2,-7.6,1.3],[2.9,-7.2,1.1],[-7.6,-3.1,1]],
    nh=[['wave',-1.35,-3.3,.7],['idle',5.7,.05,-.4]],
    herd=[[-3,-5],[-2,-6],[-4,-5]])
def desert():
    rows=DMAP
    cells=[(i-8,j-8) for j in range(17) for i in range(17) if rows[j][i]!=' ']
    Z={(u,v):rows[v+8][u+8] for u,v in cells};bad=[c for c in cells if 16-abs(c[0])-abs(c[1])<2];assert not bad,bad # 四角 terrain() 会切掉
    def h(u,v):
        if (u,v) in DH:return DH[u,v]
        if Z[u,v]=='~':return -.6
        m=min(u,-2-v)
        if m>=1:lv=min(4,m);return round(.25+lv*.7-(.25 if (u*7+v*3)%3==0 and lv<4 else 0),2)
        return .25
    js=['/* 发展峡谷布局数据：由 tools/make_tile_plans.py desert 生成，别手改（草图和游戏用的是同一份）',
        '   map：E 沙地 · = 路 · M 台地 · X 沙岸 · g 绿地 · b 浅滩 · ~ 河 · C 西岸岩壁 · R 崖居；h：每格高度 */','window.DESERT_PLAN={',' map:[']
    js+=['  '+json.dumps(r)+',' for r in rows]+[' ],',' h:[']
    js+=['  ['+','.join(f'{h(i-8,j-8):g}' if (i-8,j-8) in Z else '0' for i in range(17))+'],' for j in range(17)]+[' ],']
    js+=[f' {k}:{json.dumps(v,separators=(",",":"))},' for k,v in DP.items()]
    open(os.path.join(ROOT,'src/biomes/desert-plan.js'),'w').write('\n'.join(js)[:-1]+'\n};\n')
    s=Plan('发展峡谷',17,cells,h,lambda u,v:Z[u,v]=='~');s.tags=[];P=s.P
    COL={'E':'#f6dc9c','=':'#fbeac0','X':'#f6dc9c','g':'#8fc46a','b':'#e9cf9a','~':'#46b9b0','C':'#8c8598','R':'#e9a878'}
    def gr(u,v):
        z=Z[u,v]
        if z=='M':return ['#f3c08e','#eda878','#e59266','#dc7f56'][min(4,min(u,-2-v))-1]
        if z=='C':return '#7fae66' if h(u,v)<1 else '#6b9a5c'
        return COL[z]
    s.begin('上方为北，一小格 = 游戏里 1 格。游戏已按这份数据搭好。',gr,side='#c98a4e');s.edges('#7a3f22')
    # 岸：水边每格露出两层岩壁（方块台阶），越往下越深
    q=random.Random(5)
    for u,v in cells:
        if Z[u,v]!='~':continue
        x,y=s.X(u-.5),s.Y(v-.5)
        for du,dv in((0,-1),(-1,0),(1,0),(0,1)):
            c=(u+du,v+dv)
            if c not in s.S or s.water(*c):continue
            for w,col in((11,'#5d566a'),(5,'#8c8598')):
                r={(1,0):(x+P-w,y,w,P),(-1,0):(x,y,w,P),(0,1):(x,y+P-w,P,w),(0,-1):(x,y,P,w)}[(du,dv)];s.a(f'<rect x="{r[0]:.1f}" y="{r[1]:.1f}" width="{r[2]:.1f}" height="{r[3]:.1f}" fill="{col}"/>')
        for _ in range(2):a=q.uniform(.25,.6);s.a(f'<rect x="{x+a*P:.1f}" y="{y+q.uniform(.3,.7)*P:.1f}" width="{q.choice((14,20))}" height="4" fill="#d8f5f3" opacity=".8"/>')
    s.a(f'<path d="{s.d([(-4.4,-8.4),(.4,-8.4),(.4,-2.5),(4.4,-2.5),(4.4,-1.55),(-.55,-1.55),(-.55,-.58),(-2.45,-.58),(-2.45,-1.55),(-8.4,-1.55),(-8.4,-3.4),(-7.4,-3.4),(-7.4,-6.4),(-6.4,-6.4),(-6.4,-7.4),(-5.4,-7.4),(-5.4,-8.4),(-4.4,-8.4)])}" fill="#fff" fill-opacity=".16" stroke="#5f667d" stroke-width="3.5" stroke-dasharray="4 8" stroke-linecap="round"/>')
    s.stairs=[(2,-2.62,.6,.75),(4,-4.62,.6,.75),(3,-4,.9,.9),(2.5,-3.5,1.6,.8),(3.5,-4,1.4,.8),(4,-5.5,.6,.9)]
    s.paths+=[('风滚草路',line((-7.6,-2),(5.8,-2))),('去木台',line((2,-2),(2,-.8))),('去木头凳',line((4.6,-2),(4.6,-.25))),('西岸路',line((-6,-2),(-6,0)))]
    for u,v in((2,-2.72),(4,-4.72)):
        for i in range(4):s.a(f'<rect x="{s.X(u)-22:.1f}" y="{s.Y(v)-15+i*10:.1f}" width="44" height="7" fill="#fff" stroke="#b8663c" stroke-width="1.5"/>')
    s.lab(2.0,-3.12,'台阶',-6,14);s.lab(4.85,-4.72,'台阶',5,14)
    def blk(x0,z0,x1,z1,c):s.a(f'<rect x="{s.X(x0)+5:.1f}" y="{s.Y(z0)+9:.1f}" width="{(x1-x0)*P:.1f}" height="{(z1-z0)*P:.1f}" fill="#1f2a44" opacity=".18"/><rect x="{s.X(x0):.1f}" y="{s.Y(z0):.1f}" width="{(x1-x0)*P:.1f}" height="{(z1-z0)*P:.1f}" fill="{c}" stroke="#7f3a20" stroke-width="2.5"/>')
    hx,hz=DP['home']
    for b in((-.45,-.42,-.05,-.08,'#e8bd8c'),(-.45,-.02,.0,.4,'#f0cfa0'),(-.02,-.36,.28,-.02,'#e8bd8c')):blk(hx+b[0],hz+b[1],hx+b[2],hz+b[3],b[4])
    s.R(hx-.1,hz,.8,.9);s.lab(hx,hz,'崖居',46,15)
    s.disc(4,-6.15,.17,'#8a5a32');X,Y=s.X(4),s.Y(-6.15);s.a(f'<path d="M{X:.1f} {Y:.1f} v-44" stroke="#6b4526" stroke-width="5"/><path d="M{X+2:.1f} {Y-44:.1f} h36 l-9 11 9 11 h-36Z" fill="#3fae5a"/>');s.lab(4,-6.15,'峰顶大旗',27,16)
    for u,v,k in((-3.8,-4.6,.9),(-1.6,-5.6,.85),(-3,-3.7,.55)):
        X,Y=s.X(u),s.Y(v);s.a(f'<g transform="translate({X:.1f} {Y:.1f}) scale({k})" stroke="#5f667d" stroke-width="2.5"><ellipse cx="-8" rx="27" ry="19" fill="#a7aec4"/><ellipse cx="17" cy="-14" rx="9" ry="12" fill="#c0c6d8"/><ellipse cx="17" cy="14" rx="9" ry="12" fill="#c0c6d8"/><circle cx="23" r="13" fill="#a7aec4"/><path d="M34 0 q12 -1 15 8" fill="none" stroke="#5f667d" stroke-width="8" stroke-linecap="round"/><path d="M34 0 q12 -1 15 8" fill="none" stroke="#a7aec4" stroke-width="4" stroke-linecap="round"/></g>')
    s.lab(-5.2,-5.5,'大象的活动范围',-10,15);s.lab(-1.5,-1.0,'浅滩·大象喝水',4,13)
    for x,z,r in DP['pads']:s.a(f'<circle cx="{s.X(x):.1f}" cy="{s.Y(z):.1f}" r="{r*P:.1f}" fill="#5fb765"/>')
    for x,z,k in DP['bush']:
        s.C(x,z,.17*k)
        for a,b,r in((0,0,12),(9,3,8),(-8,4,8)):s.a(f'<circle cx="{s.X(x)+a*k:.1f}" cy="{s.Y(z)+b*k:.1f}" r="{r*k:.1f}" fill="{"#5fa84c" if r>9 else "#7cc25a"}"/>')
    x,z,_=DP['seat'];s.R(x,z,.4,.3);s.a(f'<rect x="{s.X(x)-15:.1f}" y="{s.Y(z)-8:.1f}" width="30" height="16" rx="7" fill="#a8743f" stroke="#6b4526" stroke-width="2.5"/>');s.lab(x,z,'木头凳',28,14)
    for x,z,k in DP['stone']:X,Y=s.X(x),s.Y(z);r=13*k;s.a(f'<rect x="{X-r:.1f}" y="{Y-r*.7:.1f}" width="{2*r:.1f}" height="{1.4*r:.1f}" rx="4" fill="#7fae66" stroke="#4d4759" stroke-width="2.5"/>')
    for x,z,k in DP['leaf']:
        for i in range(6):s.a(f'<ellipse cx="{s.X(x):.1f}" cy="{s.Y(z)-10*k:.1f}" rx="{4.5*k:.1f}" ry="{11*k:.1f}" fill="{("#3f9a55","#57b062")[i%2]}" transform="rotate({i*60} {s.X(x):.1f} {s.Y(z):.1f})"/>')
    dx,dz=DP['dock'];s.a(f'<rect x="{s.X(dx)-21:.1f}" y="{s.Y(dz)-24:.1f}" width="42" height="48" fill="#b9844b" stroke="#6b4526" stroke-width="2.5"/>');X,Y=s.X(DP['boat'][0]),s.Y(DP['boat'][1]);s.a(f'<g transform="translate({X:.1f} {Y:.1f})"><path d="M-40 0 Q0 -20 40 0 Q0 20 -40 0Z" fill="#f7cf45" stroke="#6b4526" stroke-width="2.5"/><path d="M-26 24 L26 -24" stroke="#e2389a" stroke-width="5" stroke-linecap="round"/></g>');s.lab(2,.5,'皮艇出发点',32,14)
    for u,v in DP['palm']:s.palm(u,v,.95)
    for x,z,k in DP['tree']:
        s.C(x,z,.16*k)
        for a,b,r,c in((3,5,34,'#2c7a45'),(-9,-5,24,'#3c9354'),(10,-8,20,'#57ae5e')):s.a(f'<circle cx="{s.X(x)+a*k:.1f}" cy="{s.Y(z)+b*k:.1f}" r="{r*k:.1f}" fill="{c}"/>')
    for u,v in DP['cactus']:s.cactus(u,v)
    for u,v,k in DP['rock']:s.C(u,v,.16*k);X,Y=s.X(u),s.Y(v);r=11*k;s.a(f'<rect x="{X-r:.1f}" y="{Y-r*.8:.1f}" width="{2*r:.1f}" height="{1.6*r:.1f}" rx="4" fill="#c98a5a" stroke="#7f3a20" stroke-width="2"/>')
    s.board(*DP['board']);s.spawn(-.4,-2.6)
    for x,z,k in DP['pillar']:s.C(x,z,.3*k);blk(x-.34*k,z-.32*k,x+.34*k,z+.32*k,'#c4603a');blk(x-.26*k,z-.28*k,x+.3*k,z+.22*k,'#eda878')
    s.lab(6.9,-2,'风化石柱',36,14)
    for x,z,_,_ in DP['whirl']:
        for r,c in((.84,'#c4efe6'),(.66,'#8fdccf'),(.48,'#5cc4b5'),(.3,'#2f9c8f'),(.14,'#1c6f68')):s.a(f'<circle cx="{s.X(x):.1f}" cy="{s.Y(z):.1f}" r="{r*P:.1f}" fill="{c}"/>')
        s.lab(x,z,'漩涡传送门',52,15)
    fl=DP['flow'];s.a(f'<path d="{s.d(spline(fl))}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="16 12" opacity=".75"/>')
    s.tag(-3.2,-7,'有效努力','#c4461f');s.tag(.9,3.9,'优势探索','#12855a')
    s.goals=[('木头凳',(4.6,-.3)),('崖居',(-6.1,0)),('皮艇出发点',(2,-.8)),('悬赏板',(-.1,-3.4))]
    m=s.measure()
    real='33%' # 游戏里实测的宽敞比例；改了布局要重新量（填 None 就显示估算）
    s.finish([('#c4461f','有效努力','整个上半部分：沙漠和台地',['代表：三只大象，只在这一带溜达，去浅滩喝水','地标：峰顶大旗，爬两段台阶才到','沙地留空，以后摆四个板块的道具']),
      ('#12855a','优势探索','整个下半部分：亚马逊雨林河道',['代表：皮艇，从两棵椰子树中间出发，能绕一整圈','地标：西岸长满青苔的岩壁，里面是崖居','漩涡传送门一个，在东边岔出去的小河口'])],
     [('密','河中间的雨林岛、西边岩壁'),('中','河两岸：雨林大树 9 棵、大叶子 31 丛；沙漠仙人掌 8 棵'),('空','大象那片沙地、北岸草地')],
     [('N','↑ 北：靠近情绪森林「人际沟通」','#2f7d4b'),('E','东：番茄列车从平原过桥，接到「有效努力」','#1f6fe0')],
     ['地块 11×11 → 17×17，台地和台阶保留','两间酒馆、水塔、小绿洲拿掉，换成环形河道和岩石',f'宽敞好走的地面 33% → {real}（游戏里实测）' if real else f'宽敞好走的地面 33% → 约 {m[2]*CAL:.0%}（估算，搭好后实测）'],
     ['河绕着中间的雨林岛转一圈，两格宽','传送门不在圈上，绕圈时不会误入','上岸后皮艇漂远了，回到木台会自己回来','高树都靠西，岛上和南岸只放矮的，不挡河','酒馆的「登顶悬赏」并进悬赏板，放映搬进崖居'])

for n,f in dict(plains=plains,town=town,island=island,desert=desert).items():
    if len(sys.argv)<2 or n in sys.argv[1:]:f()
