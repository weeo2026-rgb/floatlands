"""
星球地图绘制模板：输出分层透明 PNG（任意软件叠图层用）+ 总览图 + 分区图示例
运行：python3 tools/make_template.py  → 星球绘制模板/
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '星球绘制模板'); os.makedirs(OUT, exist_ok=True)
W, H = 4096, 2048
FONT = '/System/Library/Fonts/Hiragino Sans GB.ttc'
f = lambda s: ImageFont.truetype(FONT, s)
px = lambda lon, lat: ((lon + 180) / 360 * W, (90 - lat) / 180 * H)

# 分区配色（画分区图时用这五个纯色，白点标地标位置）
REGCOL = {'forest': ('翠影森林', (0, 255, 0)), 'desert': ('赤砂峡谷', (255, 128, 0)), 'plains': ('番茄平原', (255, 255, 0)),
          'town': ('云港新城', (255, 0, 255)), 'island': ('碧波海岛（全部海洋）', (0, 128, 255))}
ORDER = ['forest', 'desert', 'plains', 'town', 'island']

def layer(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def label(d, xy, text, size, fill, anchor='la', stroke=(255, 255, 255, 230)):
    d.text(xy, text, font=f(size), fill=fill, anchor=anchor, stroke_width=max(2, size // 9), stroke_fill=stroke)

# ---------- 01 经纬网格 + 接缝 ----------
g = layer(); d = ImageDraw.Draw(g)
for lat in range(-75, 90, 15):
    y = px(0, lat)[1]; eq = lat == 0
    d.line([(0, y), (W, y)], fill=(40, 30, 60, 230 if eq else 120), width=6 if eq else 2)
    label(d, (12, y - 6), ('赤道 0°' if eq else f'{abs(lat)}°{"N" if lat > 0 else "S"}'), 30, (40, 30, 60, 255), 'ld')
for lon in range(-180, 181, 30):
    x = min(W - 1, px(lon, 0)[0])
    d.line([(x, 0), (x, H)], fill=(40, 30, 60, 120), width=2)
    label(d, (x + 8, H / 2 + 8), f'{abs(lon)}°{"E" if lon > 0 else ("W" if lon < 0 else "")}', 26, (40, 30, 60, 255))
for x0, txt, an in [(0, '← 左边缘：和最右边无缝接上', 'la'), (W - 1, '右边缘：和最左边无缝接上 →', 'ra')]:
    for y in range(0, H, 40): d.line([(x0, y), (x0, y + 22)], fill=(220, 40, 60, 255), width=10)
    label(d, (x0 + (24 if an == 'la' else -24), 60), txt, 40, (200, 30, 50, 255), an)
g.save(os.path.join(OUT, '01_经纬网格.png'))

# ---------- 02 变形示意（球面上同样大的圆，展开后变成这样） ----------
t = layer(); d = ImageDraw.Draw(t)
def dirv(lon, lat):
    lo, la = math.radians(lon), math.radians(lat)
    return np.array([math.cos(la) * math.cos(lo), math.sin(la), -math.cos(la) * math.sin(lo)])
def tissot(lon0, lat0, r=7):
    c = dirv(lon0, lat0); up = np.array([0, 1, 0]) if abs(lat0) < 89 else np.array([1, 0, 0])
    e1 = np.cross(up, c); e1 /= np.linalg.norm(e1); e2 = np.cross(c, e1)
    pts = []
    for k in range(72):
        a = 2 * math.pi * k / 72; rr = math.radians(r)
        v = math.cos(rr) * c + math.sin(rr) * (math.cos(a) * e1 + math.sin(a) * e2)
        lat = math.degrees(math.asin(np.clip(v[1], -1, 1))); lon = math.degrees(math.atan2(-v[2], v[0]))
        if pts and abs(lon - pts[-1][2]) > 180: lon += 360 if lon < pts[-1][2] else -360
        pts.append((*px(lon, lat), lon))
    return [(x, y) for x, y, _ in pts]
for lat in (0, 30, -30, 50, -50, 65, -65, 78, -78):
    for lon in range(-165 if lat % 60 == 0 else -150, 180, 60):
        pg = tissot(lon, lat)
        col = (60, 170, 90) if abs(lat) <= 40 else ((230, 170, 30) if abs(lat) <= 60 else (220, 60, 60))
        d.polygon(pg, fill=(*col, 50), outline=(*col, 230), width=5)
label(d, px(-105, 52), '每个圈在球面上都是同样大的圆：越往两极，被拉得越宽', 30, (150, 100, 10, 255), 'mm')
t.save(os.path.join(OUT, '02_变形示意.png'))

# ---------- 03 安全区 ----------
s = layer(); d = ImageDraw.Draw(s)
bands = [(40, -40, (60, 170, 90, 40), '安全区 ±40°：地块、地标、细节都放这里（几乎不变形）'),
         (60, 40, (230, 170, 30, 55), '轻度拉伸 40°~60°：可放大片地形，图案要横向画宽'),
         (-40, -60, (230, 170, 30, 55), '轻度拉伸 40°~60°：可放大片地形，图案要横向画宽'),
         (90, 60, (220, 60, 60, 60), '严重拉伸 >60°：只放海洋/大色块，不放地标和文字'),
         (-60, -90, (220, 60, 60, 60), '严重拉伸 >60°：只放海洋/大色块，不放地标和文字')]
for a, b, col, txt in bands:
    y0, y1 = px(0, a)[1], px(0, b)[1]
    d.rectangle([0, y0, W, y1], fill=col)
    label(d, (W - 30, y0 + 46 if a > 0 else y1 - 46), txt, 34, (*col[:3], 255) if col[1] != 170 else (30, 110, 50, 255), 'rm')
s.save(os.path.join(OUT, '03_安全区.png'))

# ---------- 04 地块分布建议（取当前占位图的分区） ----------
reg = np.array(Image.open(os.path.join(ROOT, 'assets', 'planet', 'regions.png')))
rh, rw = reg.shape
lat_c = 90 - (np.arange(rh) + .5) / rh * 180
wgt = np.cos(np.radians(lat_c))[:, None] * np.ones((1, rw))
area = {k: float(wgt[reg == i * 40].sum() / wgt.sum()) for i, k in enumerate(ORDER)}
big = np.array(Image.fromarray(reg).resize((W, H), Image.NEAREST))
sug = np.zeros((H, W, 4), np.uint8)
for i, k in enumerate(ORDER):
    m = big == i * 40
    edge = m & ~(np.roll(m, 3, 0) & np.roll(m, -3, 0) & np.roll(m, 3, 1) & np.roll(m, -3, 1))
    c = REGCOL[k][1]
    sug[m] = (*c, 45 if k != 'island' else 25); sug[edge] = (*c, 255)
L = Image.fromarray(sug, 'RGBA'); d = ImageDraw.Draw(L)
CENT = {'forest': (-80, 20), 'desert': (-150, 20), 'plains': (-10, -4), 'town': (66, 16), 'island': (138, -14)}
TARGET = {'forest': 6, 'desert': 5, 'plains': 4, 'town': 6, 'island': 6}
for k, (lon, lat) in CENT.items():
    x, y = px(lon, lat)
    d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(255, 255, 255, 255), outline=(40, 30, 60, 255), width=6)
    nm = REGCOL[k][0]
    label(d, (x, y - 40), nm, 56, (40, 30, 60, 255), 'md')
    label(d, (x, y + 40), f'目前约占球面 {area[k]*100:.0f}% · 设定面积比 {TARGET[k]}{" + 远海" if k=="island" else ""}', 30, (40, 30, 60, 255), 'ma')
notes = [((-115, 38), '森林与峡谷之间：一道山脉隔开'), ((28, 32), '平原夹在森林和城市之间：农田→郊区'),
         ((96, 34), '城市临海（云港）：有海岸和港湾'), ((-150, -32), '峡谷西岸与东边城市隔海相望（接缝两侧）'),
         ((150, 18), '海岛：灯塔小岛 + 散落群岛，所有海都可点')]
for (lon, lat), txt in notes:
    x, y = px(lon, lat)
    label(d, (x, y), '◆ ' + txt, 32, (120, 40, 90, 255), 'mm')
x, y = px(-78.7, 23.8)
d.rectangle([x - 300, y - 230, x + 300, y + 230], outline=(30, 120, 220, 255), width=6)
label(d, (x - 290, y - 222), '开屏时正对镜头的区域（大约）', 30, (30, 100, 200, 255))
L.save(os.path.join(OUT, '04_地块分布建议.png'))

# ---------- 分区图示例（用户另画一张：五个纯色 + 白点） ----------
ex = np.zeros((H, W, 3), np.uint8)
for i, k in enumerate(ORDER): ex[big == i * 40] = REGCOL[k][1]
E = Image.fromarray(ex); d = ImageDraw.Draw(E)
for k, (lon, lat) in CENT.items():
    x, y = px(lon, lat + 15); d.ellipse([x - 14, y - 14, x + 14, y + 14], fill=(255, 255, 255))
E.save(os.path.join(OUT, '05_分区图示例.png'))

# ---------- 总览 ----------
base = Image.open(os.path.join(ROOT, 'assets', 'planet', 'map.jpg')).convert('RGBA')
base = Image.blend(base, Image.new('RGBA', (W, H), (245, 238, 222, 255)), .55)
for lay in (s, t, L, g): base.alpha_composite(lay)
base.convert('RGB').save(os.path.join(OUT, '00_模板总览.jpg'), quality=88)
base.convert('RGB').resize((2048, 1024), Image.LANCZOS).save(os.path.join(OUT, '00_模板总览_小图.jpg'), quality=86)
print({k: round(v * 100, 1) for k, v in area.items()})
