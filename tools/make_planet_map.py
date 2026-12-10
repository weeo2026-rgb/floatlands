"""
占位星球地图生成器（手绘地图风）
输出：
  assets/planet/map.jpg        4096×2048 等距圆柱投影（2:1），左右无缝，包到球上
  assets/planet/regions.png    1024×512 分区图（用户看不到），像素值 = 地块序号×40，255 = 不可点
  src/planet/planet-map-data.js  上面两张图的 base64 + 分区中心经纬度（双击 html 也能用）
  assets/planet/preview.png    预览小图

关键约定（以后换成手绘正式图时照这个来）：
  - 经度 -180→180 对应 x 0→W，纬度 90→-90 对应 y 0→H
  - 越靠近上下两端，图案要画得越"宽"（×1/cos纬度），包到球上才不变形
  - 地块和地标放在纬度 ±40° 以内；两极画冰原/大海
运行：python3 tools/make_planet_map.py
"""
import math, random, io, base64, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 4096, 2048
w, h = 1024, 512
K = W // w
rng = np.random.default_rng(7)
random.seed(7)

# ---------- 噪声（3D，用方向向量算 → 经度方向天然无缝） ----------
perm = np.arange(256); rng.shuffle(perm); perm = np.concatenate([perm, perm])
def vn(x, y, z):
    X, Y, Z = np.floor(x).astype(int), np.floor(y).astype(int), np.floor(z).astype(int)
    fx, fy, fz = x - X, y - Y, z - Z
    u, v, t = fx*fx*(3-2*fx), fy*fy*(3-2*fy), fz*fz*(3-2*fz)
    def g(i, j, k): return perm[(perm[(perm[(X+i) & 255] + Y + j) & 255] + Z + k) & 255] / 127.5 - 1
    L = lambda a, b, s: a + (b - a) * s
    return L(L(L(g(0,0,0), g(1,0,0), u), L(g(0,1,0), g(1,1,0), u), v),
             L(L(g(0,0,1), g(1,0,1), u), L(g(0,1,1), g(1,1,1), u), v), t)
def fbm(x, y, z, o=3):
    s, a, f = 0, .5, 1
    for _ in range(o):
        s = s + a * vn(x*f, y*f, z*f); a *= .5; f *= 2.03
    return s

def dir_of(lon, lat):  # 与 three.js SphereGeometry 的 uv 对应
    lo, la = np.radians(lon), np.radians(lat)
    return np.cos(lo)*np.cos(la), np.sin(la), -np.sin(lo)*np.cos(la)

# ---------- 分区（顺序与 BIOMES 一致） ----------
REG = [  # id, 经度, 纬度, 权重(越大越占地)
    ('forest', -80, 20, .06),
    ('desert', -150, 20, 0.0),
    ('plains', -10, -4, -.03),
    ('town', 66, 16, .03),
    ('island', 138, -14, .22),
]
FOREST, DESERT, PLAINS, TOWN, ISLAND = range(5)

ii, jj = np.meshgrid(np.arange(w), np.arange(h))
LON = (ii + .5) / w * 360 - 180
LAT = 90 - (jj + .5) / h * 180
x, y, z = dir_of(LON, LAT)
wx = x + .8*fbm(x*1.0+11, y*1.0, z*1.0, 4); wy = y + .8*fbm(x*1.0, y*1.0+23, z*1.0, 4); wz = z + .8*fbm(x*1.0, y*1.0, z*1.0+37, 4)
l = np.sqrt(wx*wx + wy*wy + wz*wz); wx, wy, wz = wx/l, wy/l, wz/l
ang = []
for _, lo, la, wt in REG:
    cx, cy, cz = dir_of(lo, la)
    ang.append(np.arccos(np.clip(wx*cx + wy*cy + wz*cz, -1, 1)) - wt)
ang = np.stack(ang)
order = np.argsort(ang, axis=0)
i1, i2 = order[0], order[1]
a1 = np.take_along_axis(ang, order[:1], 0)[0]; a2 = np.take_along_axis(ang, order[1:2], 0)[0]
BW = .1
t = np.clip((a2 - a1) / BW, 0, 1)
gap = a2 - a1

def center_ang(k):
    cx, cy, cz = dir_of(REG[k][1], REG[k][2])
    return np.arccos(np.clip(x*cx + y*cy + z*cz, -1, 1))

latn = LAT + 12*fbm(x*2.5, y*2.5+5, z*2.5, 4)
coast_lat = -36 + 16*fbm(x*2.2+50, y*2.2, z*2.2, 4)
f_south = (LAT - coast_lat) / 20
f_isl = np.where(i1 == ISLAND, -gap, gap) / .25
isl_m = fbm(x*3.6+9, y*3.6, z*3.6)
f_islet = np.maximum((isl_m - .33) * 3, (.1 - center_ang(ISLAND)) * 8)
f_islet = np.where(i1 == ISLAND, f_islet, -1)
lake = fbm(x*4+100, y*4, z*4)
f_lake = np.where(np.isin(i1, [FOREST, PLAINS, TOWN]) & (t > .4), (.36 - lake) * 4, 9)
NORTHF = (56 - latn) / 20       # 北边界：大陆在这里收成海岸（原雪原已去掉，用海填充）
LANDF = np.maximum(np.minimum(np.minimum(np.minimum(f_south, f_isl), f_lake), NORTHF), f_islet)
LAKE = (f_lake < 0) & (np.minimum(np.minimum(f_south, f_isl), NORTHF) > 0)
mtn_fd = ((i1 == FOREST) & (i2 == DESERT)) | ((i1 == DESERT) & (i2 == FOREST))
MTNF = np.where(mtn_fd, (1 - t) - .5, -1) + .12*fbm(x*6, y*6, z*6)

# 分区图
# 所有海洋都算碧波海岛；内陆湖算所在地块
reg = np.where((LANDF > 0) | LAKE, i1, ISLAND).astype(np.uint8)
reg = np.where(i1 == ISLAND, ISLAND, reg)
reg_img = np.where(reg == 255, 255, reg * 40).astype(np.uint8)

# ---------- 颜色 ----------
def hexc(s): s = s.lstrip('#'); return np.array([int(s[i:i+2], 16) for i in (0, 2, 4)], float)
LANDCOL = [hexc('#86ad55'), hexc('#e3b468'), hexc('#c4cc6c'), hexc('#d8c793'), hexc('#d9c98a')]
sm = lambda v: v*v*(3-2*v)
bl = (.5 + .5*sm(t))[..., None]
C1 = np.stack([LANDCOL[k] for k in range(5)])[i1]; C2 = np.stack([LANDCOL[k] for k in range(5)])[i2]
col_lo = C2 + (C1 - C2) * bl
col_lo *= (1 + .05*fbm(x*9, y*9, z*9))[..., None]

def up(a, order=1):
    return nd.zoom(a, K, order=order, mode='grid-wrap', grid_mode=True)

land = up(LANDF) > 0
north = up(NORTHF) < 0
img = np.zeros((H, W, 3), float)
for c in range(3):
    img[..., c] = up(col_lo[..., c])

# 海：按离岸距离分三层 + 一条浅色等深线
dsea = nd.distance_transform_edt(~land)
deep, mid, shal = hexc('#3d6e98'), hexc('#5590bd'), hexc('#82bcd9')
sea = np.where((dsea < 16)[..., None], shal, np.where((dsea < 40)[..., None], mid, deep))
ring = (dsea > 26) & (dsea < 29)
sea = np.where(ring[..., None], sea*.85 + 255*.15, sea)
img = np.where(land[..., None], img, sea)
# 海岸墨线
ink = hexc('#2b2433')
coast = land & ~nd.binary_erosion(land, iterations=3)
img[coast] = ink
# 纸张颗粒
grain = nd.gaussian_filter(rng.standard_normal((H, W)), 1.2)
img *= (1 + .035*grain)[..., None]
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
dr = ImageDraw.Draw(im)

# ---------- 采样辅助 ----------
def lo_at(X, Y):
    return min(w-1, max(0, int(X / K))), min(h-1, max(0, int(Y / K)))
def lat_of(Y): return 90 - (Y + .5) / H * 180
def sx_of(Y): return 1 / max(math.cos(math.radians(lat_of(Y))), .3)
def lonlat_px(lon, lat): return (lon + 180) / 360 * W, (90 - lat) / 180 * H
INK = '#2b2433'
G = 1.75
PAD = 220
stamps = []   # (y, fn) 按 y 排序后再画，下面的压住上面的
def stamp(Xp, Yp, fn):
    stamps.append((Yp, Xp, fn))

def P(cx, cy, pts, sx):  # 局部坐标 → 像素，横向按纬度拉宽
    return [(cx + px*sx, cy + py) for px, py in pts]

def tree(cx, cy, s, sx, c):
    s *= G
    dr.line([(cx, cy), (cx, cy - 5*s)], fill=INK, width=max(2, int(1.6*s)))
    dr.ellipse([cx - 7*s*sx, cy - 19*s, cx + 7*s*sx, cy - 4*s], fill=c, outline=INK, width=max(2, int(1.3*s)))
def pine(cx, cy, s, sx, c):
    s *= G
    dr.polygon(P(cx, cy, [(-6*s, 0), (0, -20*s), (6*s, 0)], sx), fill=c, outline=INK, width=max(2, int(1.2*s)))
def mountain(cx, cy, s, sx, snow=False):
    s *= G
    L, T, Rr = (-15*s, 0), (0, -22*s), (15*s, 0)
    dr.polygon(P(cx, cy, [L, T, Rr], sx), fill='#c7ae86')
    dr.polygon(P(cx, cy, [T, Rr, (2*s, 0)], sx), fill='#9a8262')
    if snow:
        dr.polygon(P(cx, cy, [(-6*s, -13*s), (0, -22*s), (6*s, -13*s), (2*s, -11*s), (-2*s, -14*s)], sx), fill='#ffffff')
    dr.line(P(cx, cy, [L, T, Rr], sx), fill=INK, width=max(2, int(1.5*s)), joint='curve')
def dune(cx, cy, s, sx):
    s *= G
    dr.arc([cx - 12*s*sx, cy - 6*s, cx + 12*s*sx, cy + 6*s], 200, 340, fill='#b9824a', width=max(2, int(1.3*s)))
def cactus(cx, cy, s, sx):
    s *= G
    g = '#5aa35a'
    dr.rounded_rectangle([cx - 2*s*sx, cy - 14*s, cx + 2*s*sx, cy], radius=2*s, fill=g, outline=INK, width=3)
    dr.rounded_rectangle([cx + 2*s*sx, cy - 10*s, cx + 6*s*sx, cy - 7*s], radius=s, fill=g, outline=INK, width=3)
    dr.rounded_rectangle([cx + 4*s*sx, cy - 14*s, cx + 6*s*sx, cy - 8*s], radius=s, fill=g, outline=INK, width=3)
def mesa(cx, cy, s, sx):
    s *= G
    dr.polygon(P(cx, cy, [(-16*s, 0), (-11*s, -11*s), (11*s, -11*s), (16*s, 0)], sx), fill='#d98a55', outline=INK, width=max(2, int(1.3*s)))
    dr.line(P(cx, cy, [(-13*s, -5*s), (13*s, -5*s)], sx), fill='#b5653f', width=3)
def house(cx, cy, s, sx, roof='#c9533f', wall='#f2e3c6'):
    s *= G
    dr.rectangle([cx - 5*s*sx, cy - 7*s, cx + 5*s*sx, cy], fill=wall, outline=INK, width=3)
    dr.polygon(P(cx, cy, [(-7*s, -7*s), (0, -13*s), (7*s, -7*s)], sx), fill=roof, outline=INK, width=3)
def field(cx, cy, s, sx, c):
    s *= G
    pts = P(cx, cy, [(-14*s, 0), (-8*s, -9*s), (14*s, -9*s), (8*s, 0)], sx)
    dr.polygon(pts, fill=c, outline='#8a7a45', width=3)
    for k in range(1, 4):
        f = k / 4
        a = (pts[0][0] + (pts[1][0] - pts[0][0]) * f, pts[0][1] + (pts[1][1] - pts[0][1]) * f)
        b = (pts[3][0] + (pts[2][0] - pts[3][0]) * f, pts[3][1] + (pts[2][1] - pts[3][1]) * f)
        dr.line([a, b], fill='#9aa848', width=3)
def palm(cx, cy, s, sx):
    s *= G
    dr.line([(cx, cy), (cx + 2*s*sx, cy - 8*s), (cx + 3*s*sx, cy - 15*s)], fill='#8a5a33', width=max(2, int(1.8*s)))
    tx, ty = cx + 3*s*sx, cy - 15*s
    for a in (-160, -120, -60, -20, 30, 150):
        r = math.radians(a)
        dr.line([(tx, ty), (tx + math.cos(r)*9*s*sx, ty + math.sin(r)*6*s + 3*s)], fill='#3f9a4a', width=max(2, int(2*s)))
def wave(cx, cy, s, sx, c='#a9d3ea'):
    s *= G
    for k in (0, 1):
        dr.arc([cx + (k*10 - 10)*s*sx, cy - 4*s, cx + k*10*s*sx, cy + 4*s], 200, 340, fill=c, width=3)

# ---------- 河流：从山里/林子里出发，沿"离海距离"一路往低处走，直到入海 ----------
land_lo = LANDF > 0
dist_lo = nd.distance_transform_edt(land_lo)
dist_lo = dist_lo + 5*fbm(x*5, y*5, z*5)
def walk(si, sj):
    path = [(si, sj)]; vis = {(si, sj)}
    for _ in range(400):
        i, j = path[-1]
        if not land_lo[j, i]: break
        best = None
        for di, dj in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
            ni, nj = (i + di) % w, min(h-1, max(0, j + dj))
            if (ni, nj) in vis: continue
            v = dist_lo[nj, ni] + random.uniform(-.25, .25)
            if best is None or v < best[0]: best = (v, ni, nj)
        if best is None: break
        path.append((best[1], best[2])); vis.add((best[1], best[2]))
    return path if not land_lo[path[-1][1], path[-1][0]] else None
river_mask = np.zeros((H, W), bool)
starts = []
cand = np.argwhere((MTNF > .05) & land_lo & (NORTHF > 0))
random.shuffle(cand_list := [tuple(c) for c in cand])
for j0, i0 in cand_list:
    if len(starts) >= 5: break
    if all(abs(i0 - a) + abs(j0 - b) > 40 for a, b in starts): starts.append((i0, j0))
for k, (lon, lat) in enumerate([(-60, 28), (-95, 4), (10, 22), (-20, -10), (80, -4)]):
    px, py = lonlat_px(lon, lat); starts.append((int(px / K), int(py / K)))
rivers = []
for si, sj in starts:
    p = walk(si, sj)
    if p and len(p) > 12: rivers.append(p)
for p in rivers:
    pts = [(i*K + K/2, j*K + K/2) for i, j in p]
    # 平滑
    for _ in range(3):
        pts = [pts[0]] + [((a[0]+2*b[0]+c[0])/4, (a[1]+2*b[1]+c[1])/4) for a, b, c in zip(pts, pts[1:], pts[2:])] + [pts[-1]]
    segs = [pts[0]]
    for q in pts[1:]:
        if abs(q[0] - segs[-1][0]) > W/2:  # 跨越接缝就断开
            break
        segs.append(q)
    n = len(segs)
    for k in range(n - 1):
        wd = 6 + 10 * k / n
        dr.line([segs[k], segs[k+1]], fill=INK, width=int(wd + 6))
    for k in range(n - 1):
        wd = 6 + 10 * k / n
        dr.line([segs[k], segs[k+1]], fill='#5590bd', width=int(wd))
    for X, Y in segs:
        river_mask[int(min(H-1, Y)), int(X) % W] = True
river_lo = nd.binary_dilation(np.zeros((h, w), bool), iterations=1)
for p in rivers:
    for i, j in p: river_lo[j, i] = True
river_lo = nd.binary_dilation(river_lo, iterations=2)

# ---------- 道路：地标之间的虚线 ----------
def gc_path(a, b, n=240):
    A = np.array(dir_of(*a)); B = np.array(dir_of(*b))
    om = math.acos(np.clip(A @ B, -1, 1)); out = []
    for k in range(n + 1):
        f = k / n; v = (math.sin((1-f)*om)*A + math.sin(f*om)*B) / math.sin(om)
        lat = math.degrees(math.asin(v[1])); lon = math.degrees(math.atan2(-v[2], v[0]))
        out.append(lonlat_px(lon, lat))
    return out
HERO = {r[0]: (r[1], r[2]) for r in REG}
for a, b in [('forest', 'plains'), ('plains', 'town'), ('desert', 'forest')]:
    pts = gc_path(HERO[a], HERO[b])
    for k in range(0, len(pts) - 1, 3):
        p, q = pts[k], pts[k+1]
        if abs(p[0] - q[0]) > W/2: continue
        li, lj = lo_at(*p)
        if not land_lo[lj, li] or NORTHF[lj, li] < 0 or MTNF[lj, li] > 0: continue
        dr.line([p, q], fill='#6b4a2e', width=4)

# ---------- 撒图案 ----------
def heroang_px(Xp, Yp, k):
    lon = Xp / W * 360 - 180; lat = lat_of(Yp)
    a = np.array(dir_of(lon, lat)); b = np.array(dir_of(REG[k][1], REG[k][2]))
    return math.acos(max(-1, min(1, float(a @ b))))
FIELDC = ['#e6cf6a', '#b9d466', '#d7b45c', '#cfd879', '#e07a5a']
GREENS = ['#4f8f3f', '#5ea04a', '#3f7f3a', '#6aab4f']
N = 26000
for _ in range(N):
    Xp, Yp = random.uniform(0, W), random.uniform(H*.05, H*.95)
    li, lj = lo_at(Xp, Yp)
    lat = lat_of(Yp)
    # 极地按面积稀疏采样
    if random.random() > math.cos(math.radians(lat)): continue
    sx = sx_of(Yp)
    r = random.random()
    if not land_lo[lj, li]:
        if r < .008 and reg[lj, li] != ISLAND or r < .014:
            stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: wave(X, Y, 1.2, s))
        continue
    if river_lo[lj, li]: continue
    k = i1[lj, li]; tt = t[lj, li]
    near_hero = any(heroang_px(Xp, Yp, q) < .2 for q in range(5))
    if near_hero: continue
    if NORTHF[lj, li] < 0:
        if r < .05: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: mountain(X, Y, 1.4, s, True))
        elif r < .08: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: pine(X, Y, 1, s, '#4f8a6a'))
        continue
    if MTNF[lj, li] > 0:
        if r < .13: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, sn=MTNF[lj, li] > .25: mountain(X, Y, 1.5 + .5*random.random(), s, sn))
        continue
    if k == FOREST:
        if r < .055 * (.3 + .7*tt):
            c = random.choice(GREENS)
            fn = tree if random.random() < .7 else pine
            stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, c=c, fn=fn: fn(X, Y, 1.2 + .3*random.random(), s, c))
    elif k == DESERT:
        if r < .02: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: dune(X, Y, 1.4, s))
        elif r < .028: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: cactus(X, Y, 1.2, s))
        elif r < .032 and tt > .4: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: mesa(X, Y, 1.5, s))
    elif k == PLAINS:
        if r < .012: c = random.choice(FIELDC); stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, c=c: field(X, Y, 1.3, s, c))
        elif r < .022: c = random.choice(GREENS); stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, c=c: tree(X, Y, 1, s, c))
    elif k == TOWN:
        if r < .025 * (.2 + .8*tt):
            roof = random.choice(['#c9533f', '#d9763f', '#7c8fb0', '#c9533f'])
            stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, rf=roof: house(X, Y, 1.3, s, rf))
        elif r < .03: c = random.choice(GREENS); stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx, c=c: tree(X, Y, .9, s, c))
    elif k == ISLAND:
        if r < .05: stamp(Xp, Yp, lambda X=Xp+PAD, Y=Yp, s=sx: palm(X, Y, 1.2, s))

# ---------- 地标（每块地中心，画大一号） ----------
def lm_forest(X, Y, sx):
    s = 3.2
    for dx, dy, c in [(-26, 6, '#3f7f3a'), (24, 8, '#4f8f3f'), (-8, 14, '#5ea04a')]:
        tree(X + dx*sx, Y + dy, 1.6, sx, c)
    dr.line([(X, Y), (X, Y - 12*s)], fill='#6b4a2e', width=10)
    for dx, dy, r_, c in [(-9, -20, 12, '#3f7f3a'), (9, -22, 12, '#4f8f3f'), (0, -30, 13, '#5ea04a')]:
        dr.ellipse([X + (dx - r_)*s*sx, Y + (dy - r_)*s, X + (dx + r_)*s*sx, Y + (dy + r_)*s], fill=c, outline=INK, width=4)
    house(X + 30*sx, Y + 22, 2.4, sx, '#d6553f', '#c99a6a')
def lm_desert(X, Y, sx):
    s = 3
    house(X - 16*sx, Y + 10, 3, sx, '#b8723f', '#e2b07a')
    bx = X + 22*sx
    for lx in (-8, 8):
        dr.line([(bx + lx*sx, Y + 8), (bx + lx*.6*sx, Y - 20*s / 3 * 2)], fill=INK, width=4)
    dr.rounded_rectangle([bx - 12*sx, Y - 26*s / 3 * 2 - 24, bx + 12*sx, Y - 26*s / 3 * 2 + 4], radius=6, fill='#c95b3c', outline=INK, width=4)
    cactus(X - 40*sx, Y + 18, 2, sx); cactus(X + 46*sx, Y + 22, 1.6, sx)
def lm_plains(X, Y, sx):
    s = 3
    dr.polygon(P(X - 18*sx, Y, [(-7*s, 0), (-4*s, -20*s), (4*s, -20*s), (7*s, 0)], sx), fill='#f4ead7', outline=INK, width=4)
    hx, hy = X - 18*sx, Y - 20*s
    dr.polygon(P(hx, hy, [(-6*s, 0), (0, -6*s), (6*s, 0)], sx), fill='#d9483b', outline=INK, width=4)
    for a in (20, 110, 200, 290):
        r = math.radians(a)
        ex, ey = hx + math.cos(r)*16*s*sx, hy + math.sin(r)*16*s
        dr.line([(hx, hy), (ex, ey)], fill='#7a4a2a', width=6)
        dr.polygon([(ex, ey), (hx + math.cos(r + .25)*14*s*sx, hy + math.sin(r + .25)*14*s), (hx + math.cos(r + .12)*6*s*sx, hy + math.sin(r + .12)*6*s)], fill='#ffffff', outline=INK, width=3)
    tx = X + 26*sx
    dr.ellipse([tx - 13*s*sx, Y - 22*s, tx + 13*s*sx, Y], fill='#e8392c', outline=INK, width=4)
    dr.polygon(P(tx, Y - 22*s, [(-5*s, 1*s), (0, -4*s), (5*s, 1*s), (0, 3*s)], sx), fill='#3f9a45', outline=INK, width=3)
    for dx in (-50, -30, 50, 64):
        field(X + dx*sx, Y + 24, 1.6, sx, random.choice(FIELDC))
def lm_town(X, Y, sx):
    s = 3
    cy = Y - 22*s
    dr.line([(X - 10*s*sx, Y), (X, cy), (X + 10*s*sx, Y)], fill=INK, width=6)
    dr.ellipse([X - 18*s*sx, cy - 18*s, X + 18*s*sx, cy + 18*s], outline='#e2608a', width=8)
    for k in range(10):
        r = math.radians(k * 36)
        ex, ey = X + math.cos(r)*18*s*sx, cy + math.sin(r)*18*s
        dr.line([(X, cy), (ex, ey)], fill='#f7f3ea', width=3)
        c = ['#ff9f6b', '#7cc4e8', '#ffd166', '#a8d86a', '#e8a0c8'][k % 5]
        dr.rectangle([ex - 4*s*sx/1.5, ey - 3*s, ex + 4*s*sx/1.5, ey + 3*s], fill=c, outline=INK, width=3)
    for dx, dy, rf in [(-70, 20, '#c9533f'), (-52, 30, '#7c8fb0'), (60, 22, '#d9763f'), (78, 32, '#c9533f'), (-30, 40, '#d9763f'), (40, 42, '#7c8fb0')]:
        house(X + dx*sx, Y + dy, 2.2, sx, rf)
    # 教堂尖塔
    chx = X - 95*sx
    dr.rectangle([chx - 10*sx, Y - 30, chx + 10*sx, Y + 20], fill='#efe3cf', outline=INK, width=3)
    dr.polygon(P(chx, Y - 30, [(-12, 0), (0, -46), (12, 0)], sx), fill='#5b6b8c', outline=INK, width=3)
def lm_island(X, Y, sx):
    s = 3
    dr.polygon(P(X, Y, [(-7*s, 0), (-5*s, -30*s), (5*s, -30*s), (7*s, 0)], sx), fill='#ffffff', outline=INK, width=4)
    for k in range(3):
        y0 = Y - (6 + k*9)*s
        dr.polygon(P(X, y0, [(-6.6*s + k*.6*s, 0), (-6.2*s + k*.6*s, -4*s), (6.2*s - k*.6*s, -4*s), (6.6*s - k*.6*s, 0)], sx), fill='#e63946')
    top = Y - 30*s
    dr.rectangle([X - 4*s*sx, top - 7*s, X + 4*s*sx, top], fill='#ffd76a', outline=INK, width=3)
    dr.polygon(P(X, top - 7*s, [(-6*s, 0), (0, -6*s), (6*s, 0)], sx), fill='#e63946', outline=INK, width=3)
    for a in (-12, 12):
        r = math.radians(a)
        dr.polygon([(X + 4*s*sx, top - 4*s), (X + 34*s*sx, top - 4*s + math.tan(r)*34*s - 6*s), (X + 34*s*sx, top - 4*s + math.tan(r)*34*s + 6*s)], fill=(255, 236, 160))
    palm(X - 30*sx, Y + 10, 2, sx); palm(X + 34*sx, Y + 14, 1.8, sx)
LM = [lm_forest, lm_desert, lm_plains, lm_town, lm_island]
LMG = 2.0
def draw_lm(k, X, Y):
    global dr, G
    keep = dr; T = 800; tile = Image.new('RGBA', (T, T), (0, 0, 0, 0)); dr = ImageDraw.Draw(tile)
    g0 = G; G = 1
    LM[k](T/2, T*.62, 1)
    G = g0
    dr = keep
    sx = sx_of(Y); tw, th = int(T*LMG*sx), int(T*LMG)
    big = tile.resize((tw, th), Image.LANCZOS)
    layer_img.alpha_composite(big, (int(X - tw/2), int(Y - th*.62)))
for k, (_, lon, lat, _) in enumerate(REG):
    X, Y = lonlat_px(lon, lat)
    stamp(X, Y, lambda X=X+PAD, Y=Y, k=k: draw_lm(k, X, Y))

PAD = 220
layer_img = Image.new('RGBA', (W + 2*PAD, H), (0, 0, 0, 0))
dr = ImageDraw.Draw(layer_img)
stamps.sort(key=lambda s: s[0])
for Yp, Xp, fn in stamps:
    fn()
layer = layer_img
# 接缝：越过右边界的图案折回左侧，越过左边界的折回右侧
la = np.array(layer)
def comp(dst, src):
    a = src[..., 3:4] / 255.
    dst[..., :3] = (src[..., :3] * a + dst[..., :3] * (1 - a)).astype(np.uint8)
    dst[..., 3] = np.maximum(dst[..., 3], src[..., 3])
comp(la[:, PAD:2*PAD], la[:, W+PAD:W+2*PAD].copy())
comp(la[:, W:W+PAD], la[:, 0:PAD].copy())
layer = Image.fromarray(la[:, PAD:W+PAD])
im = im.convert('RGBA'); im.alpha_composite(layer); im = im.convert('RGB')
out = os.path.join(ROOT, 'assets', 'planet'); os.makedirs(out, exist_ok=True)
im.save(os.path.join(out, 'map.jpg'), quality=86, optimize=True)
Image.fromarray(reg_img, 'L').save(os.path.join(out, 'regions.png'), optimize=True)
im.resize((1024, 512), Image.LANCZOS).save(os.path.join(out, 'preview.png'))

def b64(path): return base64.b64encode(open(path, 'rb').read()).decode()
meta = [{'id': r[0], 'lon': r[1], 'lat': r[2], 'labelLon': r[1], 'labelLat': r[2] + 15} for r in REG]
js = ('/* 自动生成：tools/make_planet_map.py。星球贴图（base64，双击 html 也能加载）+ 分区中心经纬度 */\n'
      f'window.PLANET_MAP={{map:"data:image/jpeg;base64,{b64(os.path.join(out, "map.jpg"))}",'
      f'reg:"data:image/png;base64,{b64(os.path.join(out, "regions.png"))}",regions:{json.dumps(meta)},regScale:40}};\n')
open(os.path.join(ROOT, 'src', 'planet', 'planet-map-data.js'), 'w').write(js)
print('ok', os.path.getsize(os.path.join(out, 'map.jpg')) // 1024, 'KB', 'rivers', len(rivers), 'stamps', len(stamps))
