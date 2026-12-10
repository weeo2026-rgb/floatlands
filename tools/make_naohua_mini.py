# 从「代码映画」的脑花主模型减面，做出地块用的迷你脑花
# 用法（在 floatlands/ 下）：
#   /Applications/Blender.app/Contents/MacOS/Blender -b ~/Desktop/代码映画/brainrig/blender/brain3d.blend --python tools/make_naohua_mini.py
# 只读主模型，不保存 .blend；输出：
#   src/props/naohua-data.js     地块直接用的数据（经典脚本，双击 index.html 也能加载）
#   assets/naohua/naohua_mini.glb 同一份减面模型，给工程部 / 其他工具用
#
# 分组：body（头+躯干+腿+脚，一块）、armL、armR（单独留着，好挥手）
# 每组一个网格 + 顶点色；脸上的眼白/眼珠/腮红/嘴不进描边壳（原稿五官没有外描边）
import bpy, bmesh, os, json, math

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_JS = os.path.join(ROOT, 'src/props/naohua-data.js')
OUT_GLB = os.path.join(ROOT, 'assets/naohua/naohua_mini.glb')
PALETTE = ['ffb8d4', '0280fb', 'ffffff', '262626', 'ff9cb0', '515151']

# 每个零件减到多少面（按原面数 × 比例，但不少于下限）
def target_faces(name, n):
    if name.startswith('head_1'): return 1400          # 脑袋主体：21 万 → 1400
    if name.startswith('head_8'): return n            # 嘴本来就只有 104 面
    if name.startswith('head_'): return 72            # 眼白、眼珠、腮红：小圆片
    if name.startswith('torso'): return 260
    if name.startswith('foot') and n > 1000: return 140
    if name.startswith('foot'): return 40
    return 48                                         # 胳膊腿的管子、关节球

GROUP = {'head': 'body', 'torso': 'body', 'leg.L': 'body', 'leg.R': 'body',
         'foot.L': 'body', 'foot.R': 'body', 'arm.L': 'armL', 'arm.R': 'armR'}

dg = bpy.context.evaluated_depsgraph_get()
groups = {g: {'p': [], 'n': [], 'c': [], 'i': [], 'o': []} for g in ('body', 'armL', 'armR')}
minis = []

for ob in list(bpy.data.objects):
    if ob.type != 'MESH' or not ob.parent or ob.parent.name not in GROUP:
        continue
    hexs = ob.name.split('_')[-1].split('.')[0]
    ci = PALETTE.index(hexs)
    # 取当前（站姿）形状，烘成世界坐标
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    me.transform(ob.matrix_world)
    tmp = bpy.data.objects.new('mini_' + ob.name, me)
    bpy.context.scene.collection.objects.link(tmp)
    n = len(me.polygons)
    t = target_faces(ob.name, n)
    # 先合并重叠点，再减面
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(me); bm.free()
    if t < len(me.polygons):
        mod = tmp.modifiers.new('dec', 'DECIMATE'); mod.ratio = t / len(me.polygons)
        bpy.context.view_layer.update()
        me2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        tmp.modifiers.clear(); tmp.data = me2; me = me2
    me.materials.clear(); me.materials.append(ob.data.materials[0])
    for p in me.polygons: p.use_smooth = True
    minis.append(tmp)

    # 写进分组：Blender z 朝上、-y 朝前 → three.js y 朝上、+z 朝前
    g = groups[GROUP[ob.parent.name]]
    base = len(g['p']) // 3
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)   # 减面偶尔翻面，统一朝外
    bm.normal_update()
    for v in bm.verts:
        g['p'] += [v.co.x, v.co.z, -v.co.y]
        g['n'] += [v.normal.x, v.normal.z, -v.normal.y]
        g['c'].append(ci)
    face = ob.parent.name == 'head' and hexs != 'ffb8d4'
    for f in bm.faces:
        tri = [base + v.index for v in f.verts]
        g['i'] += tri
        if not face: g['o'] += tri
    bm.free()

# 胳膊的转轴 = 肩膀（胳膊最高点那一圈的中心），顶点改成相对转轴
for k in ('armL', 'armR'):
    g = groups[k]; P = g['p']
    ys = P[1::3]; top = max(ys)
    near = [j for j in range(0, len(P), 3) if P[j + 1] > top - 0.02]
    px = sum(P[j] for j in near) / len(near); pz = sum(P[j + 2] for j in near) / len(near)
    piv = [px, top - 0.012, pz]
    for j in range(0, len(P), 3):
        P[j] -= piv[0]; P[j + 1] -= piv[1]; P[j + 2] -= piv[2]
    g['pivot'] = [round(v, 4) for v in piv]

out = {'palette': ['#' + h for h in PALETTE]}
tris = 0
for k, g in groups.items():
    tris += len(g['i']) // 3
    out[k] = {'p': [round(v, 4) for v in g['p']], 'n': [round(v, 3) for v in g['n']],
              'c': g['c'], 'i': g['i'], 'o': g['o']}
    if 'pivot' in g: out[k]['pivot'] = g['pivot']
ys = groups['body']['p'][1::3]
out['height'] = round(max(ys) - min(ys), 4)

os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)
with open(OUT_JS, 'w') as f:
    f.write('/* 迷你脑花模型数据：由 tools/make_naohua_mini.py 从 代码映画/brainrig/blender/brain3d.blend 减面生成，别手改 */\n')
    f.write('const NAOHUA_DATA=' + json.dumps(out, separators=(',', ':')) + ';\n')

# 同一份减面模型另存 glb
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
# 主模型是自发光平涂材质，直接导出会变成「底色黑 + 发光色」；换成普通底色材质，别的软件打开颜色才对
def base_mat(hexs):
    m = bpy.data.materials.new('naohua_' + hexs); m.use_nodes = True
    lin = [(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(hexs[i:i + 2], 16) / 255 for i in (0, 2, 4))]
    nt = m.node_tree; nt.nodes.clear(); bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(bsdf.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs[0]); bsdf.inputs['Base Color'].default_value = (*lin, 1); bsdf.inputs['Roughness'].default_value = 1
    m.diffuse_color = (*lin, 1); return m
mats = {h: base_mat(h) for h in PALETTE}
for o in minis:
    h = o.data.materials[0].name.split('_')[-1].split('.')[0]
    o.data.materials[0] = mats[h]
for o in bpy.context.view_layer.objects: o.select_set(False)
for o in minis: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT_GLB, use_selection=True, export_apply=True, export_animations=False)
print('NAOHUA tris', tris, 'height', out['height'], 'js KB', os.path.getsize(OUT_JS) // 1024, 'glb KB', os.path.getsize(OUT_GLB) // 1024)
