"""A ROUPA DO ESCRIVÃO COM VIDA (DESIGN.md §114): põe "ossos de pano" no Escrivão animado e tira a chave do cinto.

O Escrivão (o de antes, da folha do Pedro; `tools/escrivao_base.glb` é o arquivo dele antes deste passo) tinha a roupa inteira grudada nos ossos
do corpo: a túnica e o casaco iam com o quadril como uma peça dura, o capuz não mexia, a manga era um tubo preso ao braço. Aqui:

· cada peça solta ganha uma CORRENTE DE OSSOS que o jogo simula como mola com peso (`src/scene/scribeRig.ts`, `ClothSim`):
  - a barra (túnica, casaco e a estola de baixo juntos): 8 correntes de dois ossos em volta do corpo, do cinto ao joelho e do joelho à barra;
  - a capa curta: 8 ossos dos ombros até a barra dela;
  - o capuz: dois ossos até a ponta;
  - as mangas em sino: um osso do cotovelo à boca da manga;
  - a ponta da estola, na frente e atrás: um osso cada, filho da corrente da barra;
  cada corrente termina num osso "_fim" (sem peso), que diz ao jogo onde fica a ponta em repouso;
· a CHAVE sai do cinto e vira um objeto à parte ("Chave", pendurada num osso de pêndulo): o jogo a esconde até o capítulo 4 (decisão do Pedro,
  HISTORIA.md: a chave no cinto não aparece antes disso).

Uso:
    blender -b --python tools/escrivao_pano.py -- tools/escrivao_base.glb escrivao_raw.glb
    npx @gltf-transform/cli prune escrivao_raw.glb e1.glb && npx @gltf-transform/cli quantize e1.glb public/models/escrivao.glb
"""
import bpy, bmesh, sys, math
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
BASE, OUT = ARGS[0], ARGS[1]
TAU = math.tau


def sstep(e0, e1, x):
    t = np.clip((np.asarray(x, float) - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 60  # (os tempos das animações ficam idênticos aos do arquivo: quadros 1..177, passo 2)
bpy.ops.import_scene.gltf(filepath=BASE)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'):
        bpy.data.objects.remove(o, do_unlink=True)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
esc = [o for o in bpy.data.objects if o.type == 'MESH' and o.name == 'Escrivao'][0]
MW = arm.matrix_world
MWI = MW.inverted()
B = {b.name.replace('mixamorig:', ''): (np.array(MW @ b.head_local), np.array(MW @ b.tail_local)) for b in arm.data.bones}

# ══ 1. as peças da malha (ela é toda em triângulos soltos, por causa do sombreado facetado: as peças saem soldando os vértices iguais) ══
me = esc.data
P = np.array([tuple(esc.matrix_world @ v.co) for v in me.vertices])
key = np.round(P / 2e-4).astype(np.int64)
_, vid = np.unique(key, axis=0, return_inverse=True)
vid = vid.ravel()
parent = np.arange(vid.max() + 1)


def find(a):
    while parent[a] != a:
        parent[a] = parent[parent[a]]
        a = parent[a]
    return a


for poly in me.polygons:
    vs = [vid[i] for i in poly.vertices]
    r0 = find(vs[0])
    for x in vs[1:]:
        r = find(x)
        if r != r0:
            parent[r] = r0
isl_v = np.array([find(vid[i]) for i in range(len(P))])
ISL = {}
for i, r in enumerate(isl_v):
    ISL.setdefault(r, []).append(i)


def bbox(ix):
    q = P[ix]
    return q.min(0), q.max(0)


# classificação pela caixa de cada peça (medida no arquivo; ver DESIGN.md §114)
part_of = np.full(len(P), '', dtype=object)
for r, ix in ISL.items():
    lo, hi = bbox(ix)
    c = (lo + hi) / 2
    n = len(ix)
    if hi[2] > 2.1:
        name = 'capuz'
    elif lo[2] < 0.1 and hi[2] < 0.12:
        name = 'sapato'
    elif lo[2] < 0.1 and hi[2] > 0.9:
        name = 'tunica'
    elif 0.2 < lo[2] < 0.32 and hi[2] > 0.9 and hi[0] - lo[0] > 0.8:
        name = 'casaco'
    elif hi[2] < 1.04 and lo[2] < 0.5 and abs(c[0]) < 0.05:
        name = 'estolaF' if c[1] < 0 else 'estolaC'
    elif -0.3 < c[0] < -0.08 and -0.32 < c[1] < -0.24 and 0.6 < lo[2] and hi[2] < 0.96 and hi[0] - lo[0] < 0.16:
        name = 'chave'  # (a alça, a argola em losango, a haste e os dois dentes; o nó do cinto, mais alto, fica)
    elif 1.1 < lo[2] < 1.2 and hi[2] > 1.4 and hi[0] - lo[0] > 0.7:
        name = 'capa'
    elif abs(c[0]) > 0.45 and lo[2] < 0.9 and hi[2] > 1.2 and n >= 18:
        name = 'manga' + ('L' if c[0] > 0 else 'R')
    elif abs(c[0]) > 0.55 and hi[1] - lo[1] > 0.3 and lo[2] > 0.8 and hi[2] < 1.2:
        name = 'mangaIn' + ('L' if c[0] > 0 else 'R')  # (o escuro de dentro da boca da manga)
    else:
        name = ''
    for i in ix:
        part_of[i] = name
for nm in ('capuz', 'tunica', 'casaco', 'estolaF', 'estolaC', 'chave', 'capa', 'mangaL', 'mangaR', 'mangaInL', 'mangaInR', 'sapato'):
    print(f'  {nm:9s} {int((part_of == nm).sum()):5d} vértices')
assert (part_of == 'chave').sum() > 40, 'a chave não foi achada'
# (as 5 peças da chave: a alça, a argola, a haste e os dois dentes)
assert len({isl_v[i] for i in np.where(part_of == 'chave')[0]}) == 5, 'a chave deveria ter 5 peças'

# ══ 2. os ossos de pano ══
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
NEW = {}


def bone(name, head, tail, parent):
    b = eb.new(name)
    b.head = MWI @ Vector(head)
    b.tail = MWI @ Vector(tail)
    b.parent = eb[parent if parent.startswith('pano_') else 'mixamorig:' + parent]
    b.use_connect = False
    b.use_deform = True
    NEW[name] = (np.array(head, float), np.array(tail, float))
    return name


def chain(prefix, pts, parent):
    """uma corrente: pts = [cabeça, junta, ..., ponta]; o último osso é o "_fim" (sem peso), na ponta"""
    names = []
    par = parent
    for k in range(len(pts) - 1):
        names.append(bone(f'{prefix}_{k + 1}', pts[k], pts[k + 1], par))
        par = names[-1]
    tip = np.array(pts[-1], float)
    d = tip - np.array(pts[-2], float)
    bone(f'{prefix}_fim', tip, tip + d / np.linalg.norm(d) * 0.05, par)
    return names


def ell(th, rx, ry, z, cy=0.0):
    return [rx * math.sin(th), cy - ry * math.cos(th), z]


# a barra: 8 correntes, uma a cada 45° (0 = a frente, no meio, onde pende a estola)
K = 8
SAIA_TH = [k * TAU / K for k in range(K)]
SAIA_Z = (0.97, 0.55, 0.05)
for k, th in enumerate(SAIA_TH):
    chain(f'pano_saia{k}', [ell(th, 0.21, 0.19, SAIA_Z[0]), ell(th, 0.33, 0.3, SAIA_Z[1]), ell(th, 0.43, 0.41, SAIA_Z[2])], 'Hips')
# a ponta da estola: filha do 2º osso da corrente da frente (e da de trás)
chain('pano_estolaF', [[0, -0.36, 0.72], [0, -0.42, 0.42]], 'pano_saia0_2')
chain('pano_estolaC', [[0, 0.4, 0.68], [0, 0.47, 0.34]], f'pano_saia{K // 2}_2')
# a capa: 8 ossos dos ombros à barra dela
CAPA_Z = (1.42, 1.17)
for k, th in enumerate(SAIA_TH):
    chain(f'pano_capa{k}', [ell(th, 0.19, 0.17, CAPA_Z[0]), ell(th, 0.42, 0.37, CAPA_Z[1])], 'Spine2')
# o capuz: dois ossos até a ponta
TIP = np.array([0.015, -0.006, 2.243])
HOOD_Z0 = 1.93
chain('pano_capuz', [[0.0, 0.02, HOOD_Z0], [0.008, 0.01, 2.09], TIP.tolist()], 'Head')
# as mangas: do cotovelo à boca
for side, s in (('Left', 'L'), ('Right', 'R')):
    el = B[f'{side}ForeArm'][0]
    wr = B[f'{side}Hand'][0]
    fa = (wr - el) / np.linalg.norm(wr - el)
    chain(f'pano_manga{s}', [el.tolist(), (wr + fa * 0.03).tolist()], f'{side}ForeArm')
# a chave: um pêndulo preso ao cinto
kix = np.where(part_of == 'chave')[0]
klo, khi = P[kix].min(0), P[kix].max(0)
KPIV = np.array([(klo[0] + khi[0]) / 2, (klo[1] + khi[1]) / 2, khi[2]])
chain('pano_chave', [KPIV.tolist(), [KPIV[0], KPIV[1] - 0.01, klo[2]]], 'Hips')
bpy.ops.object.mode_set(mode='OBJECT')
print('ossos de pano:', len(NEW))

# ══ 3. os pesos ══
GN = {g.index: g.name for g in esc.vertex_groups}
NB = len(arm.data.bones)
names_all = [b.name for b in arm.data.bones]
idx_of = {n: i for i, n in enumerate(names_all)}
Wt = np.zeros((len(P), NB))
for v in me.vertices:
    for g in v.groups:
        Wt[v.index, idx_of[GN[g.group]]] += g.weight
Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-9)
HIPS = idx_of['mixamorig:Hips']
LEGS = [i for n, i in idx_of.items() if any(n.endswith(s) for s in ('UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End')) and n.startswith('mixamorig:')]


def ang(x, y):
    return np.arctan2(x, -y) % TAU


def ring_w(th):
    """o peso de cada uma das K correntes para o ângulo th (interpolação entre as duas vizinhas)"""
    f = th / (TAU / K)
    k0 = np.floor(f).astype(int) % K
    t = f - np.floor(f)
    return k0, (k0 + 1) % K, t


def put(rows, bone_name, w):
    Wt[rows, idx_of[bone_name]] += w


# a barra: túnica, casaco e a estola de baixo
sk = np.where(np.isin(part_of, ['tunica', 'casaco', 'estolaF', 'estolaC']))[0]
x, y, z = P[sk, 0], P[sk, 1], P[sk, 2]
t = (SAIA_Z[0] - z) / (SAIA_Z[0] - SAIA_Z[2])
w_hips = 1 - sstep(0.0, 0.22, t)
w2 = sstep(0.32, 0.6, t)
w1 = 1 - w_hips - w2
Wt[sk] = 0  # (o pano da barra não vai mais com as pernas: §81; quem o mexe agora é a corrente, empurrada pelas pernas no jogo)
Wt[sk, HIPS] = w_hips
k0, k1, f = ring_w(ang(x, y))
for k in range(K):
    a = np.where(k0 == k, 1 - f, 0) + np.where(k1 == k, f, 0)
    put(sk, f'pano_saia{k}_1', a * w1)
    put(sk, f'pano_saia{k}_2', a * w2)
# a ponta da estola balança um pouco à parte
for nm, bn, z0, z1 in (('estolaF', 'pano_estolaF_1', 0.75, 0.5), ('estolaC', 'pano_estolaC_1', 0.7, 0.45)):
    rows = np.where(part_of == nm)[0]
    k = sstep(z0, z1, P[rows, 2]) * 0.85
    Wt[rows] *= (1 - k)[:, None]
    put(rows, bn, k)

# a capa: do pescoço (preso) até a barra (solta), metade do que o Mixamo deu continua (ela ainda acompanha os braços)
cp = np.where(part_of == 'capa')[0]
x, y, z = P[cp, 0], P[cp, 1], P[cp, 2]
k = sstep(CAPA_Z[0], CAPA_Z[1] + 0.02, z) * 0.8
Wt[cp] *= (1 - k)[:, None]
k0, k1, f = ring_w(ang(x, y))
for kk in range(K):
    a = np.where(k0 == kk, 1 - f, 0) + np.where(k1 == kk, f, 0)
    put(cp, f'pano_capa{kk}_1', a * k)

# o capuz: só a parte de cima, atrás da aba (a moldura do rosto fica firme)
hd = np.where(part_of == 'capuz')[0]
x, y, z = P[hd, 0], P[hd, 1], P[hd, 2]
t = (z - HOOD_Z0) / (TIP[2] - HOOD_Z0)
back = sstep(-0.24, -0.12, y)
w1 = (sstep(0.0, 0.35, t) * (1 - sstep(0.45, 0.8, t))) * back
w2 = sstep(0.45, 0.8, t) * back
Wt[hd] *= (1 - w1 - w2)[:, None]
put(hd, 'pano_capuz_1', w1)
put(hd, 'pano_capuz_2', w2)

# as mangas em sino: a metade de baixo vai com a mola
for side, s in (('Left', 'L'), ('Right', 'R')):
    el = B[f'{side}ForeArm'][0]
    wr = B[f'{side}Hand'][0]
    L = np.linalg.norm(wr - el)
    rows = np.where(np.isin(part_of, [f'manga{s}', f'mangaIn{s}']))[0]
    t = ((P[rows] - el) @ ((wr - el) / L)) / L
    k = sstep(0.15, 0.85, t) * 0.9
    Wt[rows] *= (1 - k)[:, None]
    put(rows, f'pano_manga{s}_1', k)

# no máximo 4 ossos por vértice
order = np.argsort(-Wt, 1)[:, 4:]
np.put_along_axis(Wt, order, 0, 1)
Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-9)
for g in list(esc.vertex_groups):
    esc.vertex_groups.remove(g)
groups = {n: esc.vertex_groups.new(name=n) for n in names_all}
for bi, n in enumerate(names_all):
    nz = np.where(Wt[:, bi] > 1e-4)[0]
    for vi in nz:
        groups[n].add([int(vi)], float(Wt[vi, bi]), 'REPLACE')

# ══ 4. a chave sai do Escrivão e vira um objeto à parte ══
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active = esc
esc.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='DESELECT')
bpy.ops.object.mode_set(mode='OBJECT')
for poly in me.polygons:
    poly.select = all(part_of[i] == 'chave' for i in poly.vertices)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.separate(type='SELECTED')
bpy.ops.object.mode_set(mode='OBJECT')
chave = [o for o in bpy.context.selected_objects if o is not esc][0]
chave.name = 'Chave'
chave.data.name = 'Chave'
for g in list(chave.vertex_groups):
    chave.vertex_groups.remove(g)
gk = chave.vertex_groups.new(name='pano_chave_1')
gk.add([v.index for v in chave.data.vertices], 1.0, 'REPLACE')
for o in (esc, chave):
    if not any(m.type == 'ARMATURE' for m in o.modifiers):
        o.modifiers.new('esqueleto', 'ARMATURE').object = arm
print('Escrivão:', len(esc.data.vertices), 'vértices; chave:', len(chave.data.vertices))

# ══ 5. as animações (como no arquivo) e a exportação ══
ad = arm.animation_data
ad.action = None
for tr in list(ad.nla_tracks):
    ad.nla_tracks.remove(tr)
for nm in ('andar', 'olhar'):
    ac = [x for x in bpy.data.actions if x.name.startswith(nm)][0]
    tr = ad.nla_tracks.new()
    tr.name = nm
    tr.strips.new(nm, int(ac.frame_range[0]), ac)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_frame_step=2,
    export_force_sampling=True, export_skins=True, export_morph=False, export_yup=True, export_apply=False,
)
print('OK', OUT)
