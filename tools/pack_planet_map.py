"""
把手绘正式图打包进星球
放这两张图到 星球绘制模板/交付/：
  地图.png 或 地图.jpg      2:1（建议 4096×2048 或 8192×4096），左右无缝
  分区图.png                同尺寸或任意 2:1 尺寸；五个纯色 + 每块一个白点（名牌位置）
运行：python3 tools/pack_planet_map.py
"""
import os, sys, json, base64, math
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '星球绘制模板', '交付')
ORDER = ['forest', 'desert', 'plains', 'town', 'island']
COL = {'forest': (0, 255, 0), 'desert': (255, 128, 0), 'plains': (255, 255, 0), 'town': (255, 0, 255), 'island': (0, 128, 255)}
NAMES = {'forest': '翠影森林', 'desert': '赤砂峡谷', 'plains': '番茄平原', 'town': '云港新城', 'island': '碧波海岛'}

def find(name):
    for ext in ('.png', '.jpg', '.jpeg', '.webp'):
        p = os.path.join(SRC, name + ext)
        if os.path.exists(p): return p
    sys.exit(f'找不到 {SRC}/{name}.png（或 .jpg）')

mp = Image.open(find('地图')).convert('RGB')
if abs(mp.width / mp.height - 2) > .01: sys.exit(f'地图比例应为 2:1，现在是 {mp.width}×{mp.height}')
if mp.width > 4096: mp = mp.resize((4096, 2048), Image.LANCZOS)
rg = np.array(Image.open(find('分区图')).convert('RGB').resize((1024, 512), Image.NEAREST)).astype(int)

# 白点 = 名牌位置
white = (rg.min(axis=2) > 230)
pal = np.array([COL[k] for k in ORDER])
d2 = ((rg[:, :, None, :] - pal[None, None]) ** 2).sum(-1)
ids = d2.argmin(-1)
ids[white] = -1
# 白点所在处按周围颜色补上
from scipy import ndimage as nd
lab, n = nd.label(white)
centers = {}
H, W = ids.shape
for c in range(1, n + 1):
    ys, xs = np.nonzero(lab == c)
    ring = nd.binary_dilation(lab == c, iterations=3) & ~white
    vals = ids[ring]
    if not len(vals): continue
    k = ORDER[np.bincount(vals, minlength=5).argmax()]
    cx, cy = xs.mean(), ys.mean()
    centers[k] = ((cx + .5) / W * 360 - 180, 90 - (cy + .5) / H * 180)
fill = nd.distance_transform_edt(ids < 0, return_distances=False, return_indices=True)
ids = ids[tuple(fill)]
# 没点白点的地块：用面积重心
lat_c = 90 - (np.arange(H) + .5) / H * 180
for i, k in enumerate(ORDER):
    if k in centers: continue
    m = ids == i
    if not m.any(): sys.exit(f'分区图里没有 {NAMES[k]} 的颜色 {COL[k]}')
    ys, xs = np.nonzero(m)
    lo, la = np.radians((xs + .5) / W * 360 - 180), np.radians(lat_c[ys])
    v = np.stack([np.cos(la) * np.cos(lo), np.sin(la), -np.cos(la) * np.sin(lo)], 1) * np.cos(la)[:, None]
    v = v.sum(0); v /= np.linalg.norm(v)
    centers[k] = (math.degrees(math.atan2(-v[2], v[0])), math.degrees(math.asin(v[1])))
    print(f'提示：{NAMES[k]} 没有白点，名牌放在面积重心')

out = os.path.join(ROOT, 'assets', 'planet'); os.makedirs(out, exist_ok=True)
mp.save(os.path.join(out, 'map.jpg'), quality=86, optimize=True)
Image.fromarray((ids * 40).astype(np.uint8)).save(os.path.join(out, 'regions.png'), optimize=True)
mp.resize((1024, 512), Image.LANCZOS).save(os.path.join(out, 'preview.png'))
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
meta = [{'id': k, 'lon': round(centers[k][0], 2), 'lat': round(centers[k][1], 2), 'labelLon': round(centers[k][0], 2), 'labelLat': round(centers[k][1], 2)} for k in ORDER]
js = ('/* 自动生成：tools/pack_planet_map.py（手绘正式图） */\n'
      f'window.PLANET_MAP={{map:"data:image/jpeg;base64,{b64(os.path.join(out, "map.jpg"))}",'
      f'reg:"data:image/png;base64,{b64(os.path.join(out, "regions.png"))}",regions:{json.dumps(meta)},regScale:40}};\n')
open(os.path.join(ROOT, 'src', 'planet', 'planet-map-data.js'), 'w').write(js)
lat_w = np.cos(np.radians(lat_c))[:, None]
tot = (lat_w * np.ones_like(ids)).sum()
for i, k in enumerate(ORDER):
    print(f'{NAMES[k]}：占球面 {((ids == i) * lat_w).sum() / tot * 100:.1f}%，名牌在 经{centers[k][0]:.0f}° 纬{centers[k][1]:.0f}°')
print('完成：刷新 planet.html 即可看到')
