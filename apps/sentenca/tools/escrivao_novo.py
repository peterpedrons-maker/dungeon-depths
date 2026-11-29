"""O Escrivão NOVO (DESIGN.md §113): o mesmo personagem da folha do Pedro, refeito peça por peça no Blender com pano de verdade.

NÃO É USADO NO JOGO: o Pedro preferiu o Escrivão de antes (mais "do jogo"); o que ele queria era a roupa com vida, que veio em
`tools/escrivao_pano.py`. Fica como ferramenta.

O de antes era o Escrivão de código assado numa malha só (facetas chapadas, ~5,8 mil vértices, pano duro como papel). Este é construído aqui,
por código, em volta do MESMO esqueleto do Mixamo e com as MESMAS animações (andar e olhar), lidos do arquivo de base:

    blender -b --python tools/escrivao_novo.py -- tools/escrivao_base.glb escrivao_raw.glb [prefixo_das_fotos]
    npx @gltf-transform/cli prune escrivao_raw.glb e1.glb && npx @gltf-transform/cli quantize e1.glb public/models/escrivao.glb

(`tools/escrivao_base.glb` é o arquivo antigo do jogo: dele saem o esqueleto, as duas animações e os PESOS do pano, passados da malha antiga
para a nova pelo vizinho mais perto.)

O que muda no desenho (as cores, as peças e a silhueta são as da folha):
· pano com DOBRAS de verdade (a túnica de baixo e o casaco abrem em sino a partir do cinto, com pregas que crescem até a barra; a barra do casaco
  em pontas macias), espessura nas bordas e forro escuro por dentro;
· capuz pontudo de duas bandas costuradas (a costura corre pelo alto até a ponta, que cai um pouco para trás), aba enrolada com debrum de ouro, e
  só escuro lá dentro;
· gola em duas voltas caídas na frente; capa curta em V na frente e nas costas; mangas em sino com duas faixas de ouro;
· luvas com cinco dedos (os quatro seguem a corrente de ossos do indicador), pontas sujas de GIZ (é ele quem dá o giz, no capítulo 2);
· estola vermelha com o glifo bordado (haste, travessas e losango), por baixo do cinto de corda dupla com nó e borlas; a chave de ouro de um lado
  e, do outro, a bolsa de couro com os tocos de giz;
· textura pintada aqui mesmo (1024 px): sarja do pano, bordado de ouro com os PONTOS DO DADO (1 a 6) e losangos, poeira e barra gasta perto do
  chão, sombra das dobras e das camadas assada (oclusão do Cycles).
"""
import bpy, bmesh, sys, math
import numpy as np
from mathutils import Vector, kdtree

ARGS = sys.argv[sys.argv.index('--') + 1:]
BASE, OUT = ARGS[0], ARGS[1]
PREV = ARGS[2] if len(ARGS) > 2 else None
TEX = 1024
AO_RES = 512
TAU = math.tau
ROBE_SWAY = 0.22  # (o mesmo de scribeRig.ts antes: quanto do pano abaixo da cintura acompanha a coxa do mesmo lado)


def sstep(e0, e1, x):
    t = np.clip((np.asarray(x, float) - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


# ── paleta (a da folha do Pedro, a mesma de scribe.ts, um pouco mais funda para o pano ter luz e sombra) ──
PURPLE = hexc('#4f2d6e')
PURPLE_HI = hexc('#6a4590')
PURPLE_IN = hexc('#33224d')
GOLD = hexc('#b4874f')
GOLD_HI = hexc('#d6b072')
GOLD_D = hexc('#6e4b2a')
RED = hexc('#9e3646')
RED_D = hexc('#62202f')
GLOVE = hexc('#36303f')
GLOVE_HI = hexc('#5a5064')
SHOE = hexc('#221d29')
ROPE = hexc('#b48c5a')
ROPE_D = hexc('#7a5a34')
DIRT = hexc('#5d5450')
CHALK = hexc('#e6e2d6')
LEATHER = hexc('#5a3a26')
VOID = hexc('#000000')

# ══ 1. a base: esqueleto, animações e a malha antiga (só para os pesos) ══
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 60  # (os tempos das animações ficam idênticos aos do arquivo: quadros 1..177, passo 2)
bpy.ops.import_scene.gltf(filepath=BASE)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'):
        bpy.data.objects.remove(o, do_unlink=True)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
old = [o for o in bpy.data.objects if o.type == 'MESH'][0]
BN = [b.name for b in arm.data.bones]
BI = {n.replace('mixamorig:', ''): i for i, n in enumerate(BN)}
B = {n.replace('mixamorig:', ''): (np.array(arm.matrix_world @ b.head_local), np.array(arm.matrix_world @ b.tail_local)) for n, b in zip(BN, arm.data.bones)}
NB = len(BN)

OP = np.array([tuple(old.matrix_world @ v.co) for v in old.data.vertices])
_gn = {g.index: g.name for g in old.vertex_groups}
OW = np.zeros((len(OP), NB))
for v in old.data.vertices:
    for g in v.groups:
        OW[v.index, BN.index(_gn[g.group])] += g.weight
OW /= np.maximum(OW.sum(1, keepdims=True), 1e-9)
KD = kdtree.KDTree(len(OP))
for i, p in enumerate(OP):
    KD.insert(Vector(p), i)
KD.balance()

# ══ 2. as peças (superfícies em grade: P[v][u] = ponto; u corre em volta, v desce) ══
PARTS = []


class Part:
    def __init__(self, name, P, closed=False, cloth=True, paint=None, imp=1.0, weights='transfer', out=None, weld=False, thick=1.0, mat=0, grp='corpo', **kw):
        self.name, self.P, self.closed, self.cloth, self.paint, self.imp = name, np.asarray(P, float), closed, cloth, paint, imp
        self.weights, self.out, self.weld, self.thick, self.mat, self.grp, self.kw = weights, out, weld, thick, mat, grp, kw
        self.rot = False
        nv, nu, _ = self.P.shape
        Pe = np.concatenate([self.P, self.P[:, :1]], 1) if closed else self.P
        self.Pe = Pe
        du = np.linalg.norm(np.diff(Pe, axis=1), axis=2)
        dv = np.linalg.norm(np.diff(Pe, axis=0), axis=2)
        self.A = np.concatenate([np.zeros((nv, 1)), np.cumsum(du, 1)], 1)  # comprimento ao longo de u (m)
        self.Bv = np.concatenate([np.zeros((1, Pe.shape[1])), np.cumsum(dv, 0)], 0)  # comprimento ao longo de v (m)
        self.Um = max(float(self.A[:, -1].max()), 0.01)
        self.Vm = max(float(self.Bv[-1, :].max()), 0.01)
        PARTS.append(self)

    def uv(self, i, j):
        nv, nue = self.Pe.shape[0], self.Pe.shape[1]
        x0, y0, w, h = self.rect
        u = i / (nue - 1)
        v = j / (nv - 1)
        if self.rot:  # (deitado no atlas: u desce, v corre para a direita)
            u, v = v, u
        return ((x0 + u * w) / TEX, 1 - (y0 + v * h) / TEX)


def ring_ellipse(cx, cy, z, rx, ry, th):
    X, Y, Z = np.broadcast_arrays(cx + rx * np.sin(th), cy - ry * np.cos(th), z)
    return np.stack([X, Y, Z], -1)


def fold_wave(th, v, seed, n=(9, 14, 5), amp=(0.55, 0.3, 0.3)):
    r = np.random.default_rng(seed)
    f = np.zeros(np.broadcast(th, v).shape)
    for k, a in zip(n, amp):
        ph = r.uniform(0, TAU)
        drift = r.uniform(-0.8, 0.8)
        f += a * np.sin(k * th + ph + drift * v)
    # pregas: crista redonda, vale mais fundo e estreito
    return np.sign(f) * np.abs(f) ** 0.8 - 0.12 * f * f


# ── TÚNICA de baixo (até o chão) ──
NU, NV = 72, 24
th = np.linspace(0, TAU, NU, endpoint=False)
v = np.linspace(0, 1, NV)[:, None]
T_ZTOP = 1.05
hem_t = 0.04 + 0.025 * np.cos(th)
z = T_ZTOP + (hem_t - T_ZTOP) * v
T_RX = lambda vv: np.interp(vv, [0, 0.25, 0.55, 0.8, 1], [0.232, 0.27, 0.33, 0.39, 0.445])
T_AMP = lambda vv: 0.004 + 0.034 * np.asarray(vv) ** 1.3
rx = T_RX(v) + T_AMP(v) * fold_wave(th, v, 3)
z = z + 0.012 * np.sin(9 * th + 0.8) * v ** 4
P_tun = ring_ellipse(0.0, 0.015, z, rx, rx * 0.9, th)
Part('tunica', P_tun, closed=True, paint='tunica', imp=0.75)

# ── CASACO de fora (aberto na frente em V invertido abaixo do cinto; barra em pontas macias) ──
NU, NV = 88, 34
u = np.linspace(0, 1, NU)
v = np.linspace(0, 1, NV)[:, None]
C_Z = [1.43, 1.35, 1.24, 1.12, 1.03, 0.97, 0.82, 0.58, 0.34, 0.12]
C_RX = [0.20, 0.272, 0.28, 0.266, 0.255, 0.27, 0.315, 0.385, 0.455, 0.50]
C_RY = [0.16, 0.205, 0.218, 0.214, 0.212, 0.228, 0.262, 0.318, 0.372, 0.405]
CRX = lambda zz: np.interp(-np.asarray(zz), [-c for c in C_Z], C_RX)
CRY = lambda zz: np.interp(-np.asarray(zz), [-c for c in C_Z], C_RY)


def coat_open(zz):
    return 0.035 + 0.50 * np.clip((1.0 - np.asarray(zz)) / 0.8, 0, 1) ** 0.85


# a barra: mais alta nas bordas da frente, mais baixa atrás, com pontas
def coat_hem(thv):
    s = np.cos(thv)  # 1 na frente, -1 atrás
    base = 0.24 + 0.08 * np.clip(s, 0, 1) ** 1.5
    pts = (0.5 + 0.5 * np.cos(7 * (thv - math.pi))) ** 3  # pontas (uma bem atrás, no meio)
    return base - 0.06 * pts * (1 - 0.6 * np.clip(s, 0, 1))


# (z de cada linha: 0 em cima → barra; a abertura depende da altura)
zz = 1.43 + (0.3 - 1.43) * v  # aproximado só para a abertura
th0 = coat_open(zz)
thc = th0 + u * (TAU - 2 * th0)
hem_c = coat_hem(thc)
z = 1.43 + (hem_c - 1.43) * v ** 1.0
belt_k = np.exp(-(((z - 1.0) / 0.06) ** 2))
below = np.clip((1.0 - z) / 0.8, 0, 1)
amp = 0.004 + 0.042 * below ** 1.15 + 0.006 * belt_k
fw = fold_wave(thc, v, 5, n=(8, 13, 4), amp=(0.6, 0.3, 0.3))
fw += belt_k * 0.8 * np.sin(19 * thc)  # o franzido junto do cinto
rxx = CRX(z) + amp * fw
ryy = CRY(z) + amp * fw
P_coat = ring_ellipse(0.0, 0.012, z, rxx, ryy, thc)
Part('casaco', P_coat, closed=False, paint='casaco', imp=1.0)

# ── CAPA curta (em V na frente e nas costas) ──
NU, NV = 76, 14
th = np.linspace(0, TAU, NU, endpoint=False)
v = np.linspace(0, 1, NV)[:, None]
cap_hem = 1.12 - 0.09 * np.clip(np.cos(th), 0, 1) ** 6 - 0.15 * np.clip(-np.cos(th), 0, 1) ** 5
sideness = np.abs(np.sin(th))
z = 1.52 + (cap_hem - 1.52) * v
rxv = np.interp(v, [0, 0.15, 0.35, 0.6, 1], [0.165, 0.30, 0.43, 0.515, 0.575])
ryv = np.interp(v, [0, 0.15, 0.35, 0.6, 1], [0.155, 0.225, 0.275, 0.305, 0.325])
fold = fold_wave(th, v, 9, n=(7, 11, 3), amp=(0.5, 0.35, 0.2)) * (0.002 + 0.02 * v ** 1.2)
P_cap = ring_ellipse(0.0, 0.01, z, rxv + fold, ryv + fold * 0.8, th)
Part('capa', P_cap, closed=True, paint='capa', imp=1.1, weights='noarms')

# ── GOLA: duas voltas caídas na frente ──
def cowl(zc, rx, ry, tube, sag, seed, NU=56, NV=9):
    th = np.linspace(0, TAU, NU, endpoint=False)
    ph = np.linspace(0, TAU, NV + 1)[:, None]  # (a volta do tubo fecha: a última linha é a primeira, soldada)
    front = np.clip(np.cos(th), 0, 1) ** 2
    zc_ = zc - sag * front
    tb = tube * (1 + 0.22 * front) * (1 + 0.06 * np.sin(5 * th + seed))
    cx = rx * np.sin(th)
    cy = 0.01 - ry * np.cos(th)
    nx, ny = np.sin(th) * ry, -np.cos(th) * rx
    nn = np.sqrt(nx * nx + ny * ny)
    nx, ny = nx / nn, ny / nn
    # o tubo é achatado (pano dobrado), mais largo para fora
    X = cx + nx * tb * np.cos(ph) * 1.0
    Y = cy + ny * tb * np.cos(ph) * 1.0
    Z = zc_ + tb * 0.75 * np.sin(ph) + 0.005 * np.sin(11 * th + seed) * np.cos(ph)
    return np.stack([np.broadcast_to(X, Z.shape), np.broadcast_to(Y, Z.shape), Z], -1)


Part('gola1', cowl(1.475, 0.205, 0.185, 0.058, 0.06, 1.0), closed=True, cloth=False, paint='gola', imp=1.1, weld=True)
Part('gola2', cowl(1.545, 0.168, 0.152, 0.042, 0.04, 2.5), closed=True, cloth=False, paint='gola', imp=1.1, weld=True)

# ── CAPUZ: duas bandas costuradas pelo alto; a aba da frente enrolada ──
NU, NV = 58, 24
t = np.linspace(0, 1, NU)  # 0 = embaixo à esquerda (+x), 0,5 = o alto, 1 = embaixo à direita
s = np.linspace(0, 1, NV)[:, None]  # 0 = a aba da frente, 1 = a costura de trás
Y_FRONT = -0.29


def hood_pts(t, s):
    w = 0.255 * np.sqrt(np.clip(1 - ((s - 0.38) / 0.62) ** 2, 0, 1))
    w = np.maximum(w, 0.0)
    zt = 1.965 + 0.34 * s ** 1.8
    zb = 1.50 - 0.04 * s
    phi = (1 - np.abs(2 * t - 1)) * (math.pi / 2)  # 0 embaixo, π/2 no alto
    side = np.sign(0.5 - t)  # +x de um lado, −x do outro
    # (embaixo o capuz estreita e entra na gola; em volta da cabeça ele estufa)
    neck = 0.6 + 0.4 * sstep(0.0, 0.55, phi)
    x = side * w * neck * np.cos(phi) ** 0.95
    zz = zb + (zt - zb) * np.sin(phi) ** 0.8
    # a nuca arredonda atrás da cabeça e a ponta cai para trás
    yb = np.interp(zz, [1.40, 1.55, 1.72, 1.9, 2.05, 2.2, 2.33], [0.08, 0.2, 0.27, 0.265, 0.24, 0.27, 0.36])
    y = Y_FRONT + (yb - Y_FRONT) * s ** 0.85
    # a aba avança no alto (pende sobre a testa)
    y = y - 0.055 * np.exp(-s / 0.12) * sstep(1.62, 1.97, zz)
    return np.stack([x, y, zz], -1)


P_hood = hood_pts(t[None, :], s)
Part('capuz', P_hood, closed=False, paint='capuz', imp=1.6, weld=True, thick=1.1)


# um tubo ao longo de uma curva (n×3), raio r (escalar ou n), m lados
def tube(C, r, m=8, up=(0, 0, 1), fixed=False):
    C = np.asarray(C, float)
    n = len(C)
    r = np.broadcast_to(np.asarray(r, float), (n,))
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    up = np.array(up, float)
    out = []
    a = np.linspace(0, TAU, m, endpoint=False)
    prevN = None
    for k in range(n):
        Nk = up - T[k] * np.dot(up, T[k]) if (prevN is None or fixed) else prevN - T[k] * np.dot(prevN, T[k])
        if np.linalg.norm(Nk) < 1e-6:
            Nk = np.cross(T[k], [1, 0, 0])
        Nk /= np.linalg.norm(Nk)
        prevN = Nk
        Bk = np.cross(T[k], Nk)
        out.append(C[k] + r[k] * (np.cos(a)[:, None] * Nk + np.sin(a)[:, None] * Bk))
    P = np.array(out)
    return P


# a aba enrolada do capuz: um tubo ao longo da borda da frente
rim = hood_pts(np.linspace(0.0, 1.0, 48), np.array(0.0))
rim = rim + np.array([0, -0.004, 0])
Part('aba', tube(rim, 0.019, m=7), closed=True, cloth=False, paint='ouro', imp=1.3, out='keep')

# o escuro de dentro do capuz (ninguém vê o rosto)
NU, NV = 24, 14
th = np.linspace(0, TAU, NU, endpoint=False)
ph = np.linspace(0.02, math.pi - 0.02, NV)[:, None]
VOID_C = np.array([0.0, 0.0, 1.71])
P_void = np.stack([VOID_C[0] + 0.14 * np.sin(ph) * np.sin(th), VOID_C[1] - 0.145 * np.sin(ph) * np.cos(th), VOID_C[2] + 0.2 * np.cos(ph) + 0 * th], -1)
Part('vazio', P_void, closed=True, cloth=False, paint='vazio', imp=0.2, weights='head', mat=2, weld=True)


# ── MANGAS em sino (ao longo do braço e do antebraço da pose A) ──
def catmull(pts, n):
    pts = np.asarray(pts, float)
    P = np.concatenate([pts[:1] * 2 - pts[1:2], pts, pts[-1:] * 2 - pts[-2:-1]])
    out = []
    seg = len(pts) - 1
    for k in range(n):
        x = k / (n - 1) * seg
        i = min(int(x), seg - 1)
        tt = x - i
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * tt + (2 * p0 - 5 * p1 + 4 * p2 - p3) * tt * tt + (-p0 + 3 * p1 - 3 * p2 + p3) * tt ** 3))
    return np.array(out)


for side in ('Left', 'Right'):
    sh = B[f'{side}Arm'][0]
    el = B[f'{side}ForeArm'][0]
    wr = B[f'{side}Hand'][0]
    fa = (wr - el) / np.linalg.norm(wr - el)
    sgn = 1 if side == 'Left' else -1
    # (a boca da manga fica no pulso: a luva aparece inteira, e é nela que o dado pousa)
    path = catmull([sh + np.array([-0.05 * sgn, 0.0, 0.03]), (sh + el) / 2, el, wr - fa * 0.01], 26)
    n = len(path)
    vv = np.linspace(0, 1, n)
    r = np.interp(vv, [0, 0.3, 0.55, 0.75, 0.9, 1.0], [0.10, 0.108, 0.118, 0.138, 0.165, 0.185])
    P = tube(path, r, m=24)
    # pregas: no cotovelo (o pano junta) e na boca do sino
    m = P.shape[1]
    a = np.linspace(0, TAU, m, endpoint=False)
    ctr = path[:, None, :]
    rad = P - ctr
    k_el = np.exp(-((vv - 0.5) / 0.08) ** 2)[:, None]
    k_cf = sstep(0.7, 1.0, vv)[:, None]
    wob = 1 + 0.05 * k_el * np.sin(6 * a + 1.3)[None, :] + 0.07 * k_cf * np.sin(7 * a + 0.4 + sgn)[None, :]
    P = ctr + rad * wob[..., None]
    # a boca do sino: o lado de baixo (o de fora do braço) mais comprido
    lowv = np.array([0, 0, -1.0])
    tdir = fa
    for k in range(n - 4, n):
        kk = (k - (n - 4)) / 3
        d = P[k] - path[k]
        dn = d / np.linalg.norm(d, axis=1, keepdims=True)
        P[k] += tdir * (0.03 * kk * np.clip(dn @ lowv, 0, 1))[:, None]
    Part(f'manga{side}', P, closed=True, paint='manga', imp=1.5, thick=0.9, out='keep', grp='bracos')


# ── LUVAS (palma, quatro dedos que seguem a corrente do indicador, polegar) ──
def glove(side):
    W = B[f'{side}Hand'][0]
    K = B[f'{side}HandIndex1'][0]
    chain = [B[f'{side}HandIndex{k}'][0] for k in (1, 2, 3, 4)] + [B[f'{side}HandIndex4'][1]]
    d = (K - W) / np.linalg.norm(K - W)
    nrm = np.array([0, 1.0, 0])  # a palma olha para trás (+y) na pose A
    nrm = nrm - d * np.dot(nrm, d)
    nrm /= np.linalg.norm(nrm)
    wdir = np.cross(d, nrm)
    # o polegar fica do lado do corpo
    if np.dot(wdir, -np.sign(W[0]) * np.array([1, 0, 0])) < 0:
        wdir = -wdir
    parts = []
    L = np.linalg.norm(K - W)
    # punho da luva e palma: um tubo achatado do punho à base dos dedos
    # (o punho da luva: um cano de couro alargado que sai da manga; depois o pulso, a palma e os nós)
    ss = np.concatenate([[-0.1, -0.05, 0.0, 0.03], np.linspace(0.08, 1.0, 11), [1.035, 1.06]])
    C = W[None, :] + ss[:, None] * (K - W)[None, :]
    m = 16
    a = np.linspace(0, TAU, m, endpoint=False)
    kx = [-0.1, -0.05, 0.0, 0.03, 0.08, 0.15, 0.4, 0.8, 1.0, 1.035, 1.06]
    wid = np.interp(ss, kx, [0.05, 0.058, 0.06, 0.05, 0.043, 0.04, 0.047, 0.053, 0.05, 0.04, 0.012])
    thk = np.interp(ss, kx, [0.05, 0.056, 0.058, 0.048, 0.038, 0.033, 0.028, 0.025, 0.022, 0.017, 0.005])
    P = C[:, None, :] + (np.cos(a)[None, :, None] * wdir[None, None, :] * wid[:, None, None]) + (np.sin(a)[None, :, None] * nrm[None, None, :] * thk[:, None, None])
    parts.append(Part(f'palma{side}', P, closed=True, cloth=False, paint='luva', imp=2.2, weights=('hand', side), grp='bracos'))
    # os dedos: a mesma corrente, deslocada para o lado, com comprimentos diferentes, dobrando um pouco para a palma
    ch = np.array(chain)
    seglen = np.linalg.norm(np.diff(ch, axis=0), axis=1)
    for f, (off, sc_, curl) in enumerate([(-0.036, 0.8, 0.5), (-0.012, 1.0, 0.35), (0.012, 0.98, 0.3), (0.034, 0.9, 0.25)]):
        base = K + wdir * off - d * 0.012
        pts = [base]
        dirv = d.copy()
        for k in range(4):
            seg = (ch[k + 1] - ch[k]) / max(seglen[k], 1e-6)
            seg = seg + nrm * curl * (k + 1) * 0.18
            seg /= np.linalg.norm(seg)
            pts.append(pts[-1] + seg * seglen[k] * sc_ * 1.05)
        pc = catmull(pts, 10)
        rr = np.interp(np.linspace(0, 1, 10), [0, 0.5, 0.85, 1.0], [0.0125, 0.0105, 0.008, 0.0015])
        Pf = tube(pc, rr, m=7, up=nrm)
        parts.append(Part(f'dedo{side}{f}', Pf, closed=True, cloth=False, paint='luva_dedo', imp=2.6, weights=('finger', side, f), weld=True, out='keep', grp='bracos'))
    # o polegar
    tb = W + d * L * 0.28 + wdir * 0.045
    tdir = d * 0.55 + wdir * 0.55 + nrm * 0.35
    tdir /= np.linalg.norm(tdir)
    pts = [tb, tb + tdir * 0.04, tb + tdir * 0.07 + d * 0.02, tb + tdir * 0.095 + d * 0.035 + nrm * 0.01]
    pc = catmull(pts, 8)
    rr = np.interp(np.linspace(0, 1, 8), [0, 0.4, 0.85, 1.0], [0.016, 0.013, 0.009, 0.0015])
    parts.append(Part(f'polegar{side}', tube(pc, rr, m=7, up=nrm), closed=True, cloth=False, paint='luva_dedo', imp=2.6, weights=('hand', side), weld=True, out='keep', grp='bracos'))
    return parts


for side in ('Left', 'Right'):
    glove(side)


# ── SAPATOS (pontudos, escuros, só aparecem sob a barra) ──
def shoe(side):
    ank = B[f'{side}Foot'][0]
    ball = B[f'{side}ToeBase'][0]
    fwd = np.array([ball[0] - ank[0], ball[1] - ank[1], 0.0])
    fwd /= np.linalg.norm(fwd)
    lat = np.array([-fwd[1], fwd[0], 0.0])
    heel = np.array([ank[0], ank[1], 0.0]) - fwd * 0.07
    n = 14
    ss = np.linspace(0, 1, n)
    L = 0.37
    C = heel[None, :] + ss[:, None] * fwd[None, :] * L
    w = np.interp(ss, [0, 0.06, 0.15, 0.45, 0.75, 0.93, 1], [0.008, 0.042, 0.052, 0.056, 0.042, 0.016, 0.002])
    h = np.interp(ss, [0, 0.06, 0.15, 0.45, 0.75, 0.93, 1], [0.03, 0.085, 0.1, 0.085, 0.05, 0.025, 0.02])
    zb = np.interp(ss, [0, 0.85, 1], [0.0, 0.0, 0.025])
    m = 14
    a = np.linspace(0, TAU, m, endpoint=False)
    P = np.zeros((n, m, 3))
    for k in range(n):
        ca, sa = np.cos(a), np.sin(a)
        zz = zb[k] + h[k] * 0.5 * (1 + sa) * np.where(sa < 0, 0.15, 1.0)
        P[k] = C[k] + ca[:, None] * lat * w[k] + np.stack([0 * a, 0 * a, zz], -1)
    Part(f'sapato{side}', P, closed=True, cloth=False, paint='sapato', imp=0.8, weights=('foot', side), weld=True)


shoe('Left')
shoe('Right')


# ── ESTOLA (frente e costas), por cima do casaco e por baixo do cinto ──
def front_y(zv, xv, sgn):
    # a superfície (com as pregas mais altas) logo atrás da estola: o casaco acima do cinto; abaixo, o mais saliente entre a túnica e o casaco
    vv = np.clip((T_ZTOP - zv) / (T_ZTOP - 0.04), 0, 1)
    rt = T_RX(vv) * 0.9 + T_AMP(vv)
    rc = CRY(zv) + 0.004 + 0.042 * np.clip((1.0 - zv) / 0.8, 0, 1) ** 1.15
    above = sstep(0.94, 1.06, zv)
    r = above * (CRY(zv) + 0.008) + (1 - above) * np.maximum(rt, rc)
    return 0.013 - sgn * (r * np.sqrt(np.clip(1 - (xv / 0.3) ** 2, 0.2, 1)) + 0.012)


def stole(name, sgn, z0, z1, w):
    NU, NV = 7, 44
    xs = np.linspace(-w / 2, w / 2, NU)
    zs = np.linspace(z0, z1, NV)[:, None]
    # a ponta: em V
    tip = 0.085 * (1 - np.abs(xs) / (w / 2))
    zz = np.where(zs < z1 + 0.25, zs - tip[None, :] * ((z1 + 0.25 - zs) / 0.25).clip(0, 1), zs)
    X = np.broadcast_to(xs[None, :] * sgn * -1, zz.shape)
    Y = front_y(zz, X, sgn) + 0.004 * np.sin(zz * 9 + xs[None, :] * 20)
    P = np.stack([X, Y, zz], -1)
    Part(name, P, closed=False, paint='estola', imp=1.5, out=np.array([0, -sgn, 0.0]), thick=0.45, glyph=True)


stole('estolaF', 1, 1.30, 0.36, 0.15)
stole('estolaC', -1, 1.18, 0.33, 0.16)


# ── CINTO de corda (duas voltas), o nó, as borlas, a chave e a bolsa do giz ──
def belt_ring(zc, r_extra, seed):
    n = 72
    th = np.linspace(0, TAU, n, endpoint=False)
    rx = CRX(zc) + r_extra + 0.012 * np.clip(np.cos(th), 0, 1) ** 8  # (por cima da estola, na frente)
    ry = CRY(zc) + r_extra + 0.012 * np.clip(np.cos(th), 0, 1) ** 8 + 0.01 * np.clip(-np.cos(th), 0, 1) ** 8
    C = np.stack([rx * np.sin(th), 0.012 - ry * np.cos(th), zc + 0.006 * np.sin(3 * th + seed)], -1)
    C = np.concatenate([C, C[:1]])
    return tube(C, 0.0165, m=6, fixed=True)


Part('cinto1', belt_ring(1.012, 0.017, 0.3), closed=True, cloth=False, paint='corda', imp=1.4, weights='hips', out='keep', weld=2e-3)
Part('cinto2', belt_ring(0.976, 0.019, 1.7), closed=True, cloth=False, paint='corda', imp=1.4, weights='hips', out='keep', weld=2e-3)
KNOT = np.array([-0.15, 0.012 - CRY(0.99) * math.cos(math.asin(0.15 / CRX(0.99))) - 0.03, 0.99])


def blob(c, r, n=10, m=12, seed=0):
    th = np.linspace(0, TAU, m, endpoint=False)
    ph = np.linspace(0.05, math.pi - 0.05, n)[:, None]
    rr = np.random.default_rng(seed)
    bump = 1 + 0.15 * np.sin(3 * th + rr.uniform(0, 6)) * np.sin(2 * ph)
    return np.stack([c[0] + r[0] * np.sin(ph) * np.sin(th) * bump, c[1] - r[1] * np.sin(ph) * np.cos(th) * bump, c[2] + r[2] * np.cos(ph) + 0 * th], -1)


Part('no', blob(KNOT, (0.04, 0.028, 0.035), seed=2), closed=True, cloth=False, paint='corda', imp=1.4, weights='hips', weld=True)
for k, (dx, ln) in enumerate([(-0.012, 0.29), (0.016, 0.34)]):
    top = KNOT + np.array([dx, -0.005, -0.02])
    pts = [top, top + np.array([dx * 0.5, -0.02, -ln * 0.4]), top + np.array([dx, -0.025, -ln])]
    pc = catmull(pts, 10)
    Part(f'cordao{k}', tube(pc, 0.008, m=6), closed=True, cloth=False, paint='corda', imp=1.2, weights='hips', out='keep')
    end = pts[-1]
    # a borla: um cone de fios de ouro
    n = 8
    ss = np.linspace(0, 1, n)
    C = end[None, :] + ss[:, None] * np.array([0, 0, -0.085])
    rr = np.interp(ss, [0, 0.2, 0.35, 1], [0.009, 0.016, 0.02, 0.026])
    Part(f'borla{k}', tube(C, rr, m=10), closed=True, cloth=False, paint='borla', imp=1.2, weights='hips', out='keep')

# a chave de ouro, pendurada do lado direito (−x), presa por uma alça de corda
KEY = np.array([-0.205, 0.012 - CRY(0.97) * math.cos(math.asin(min(0.99, 0.205 / CRX(0.97)))) - 0.04, 0.955])


def torus(c, R, r, axis_u, axis_v, n=16, m=6, sides=None):
    th = np.linspace(0, TAU, sides or n, endpoint=False)
    ph = np.linspace(0, TAU, m + 1)[:, None]
    au, av = np.asarray(axis_u, float), np.asarray(axis_v, float)
    nrm = np.cross(au, av)
    ring = np.cos(th)[None, :, None] * au + np.sin(th)[None, :, None] * av
    P = c + R * ring + r * (np.cos(ph)[..., None] * ring + np.sin(ph)[..., None] * nrm)
    return P


ex, ez = np.array([1.0, 0, 0]), np.array([0, 0, 1.0])
Part('chave_alca', torus(KEY + [0, 0, -0.01], 0.022, 0.006, ex, ez, n=12, m=5), closed=True, cloth=False, paint='corda', imp=1.0, weights='hips', weld=True)
Part('chave_argola', torus(KEY + [0, -0.004, -0.075], 0.04, 0.009, ex, ez, sides=4, m=5), closed=True, cloth=False, paint='chave', imp=1.0, weights='hips', weld=True)
shaft = np.array([KEY + [0, -0.004, -0.11], KEY + [0, -0.004, -0.26]])
Part('chave_haste', tube(catmull(shaft, 6), 0.011, m=6), closed=True, cloth=False, paint='chave', imp=1.0, weights='hips', out='keep')
for k, (dz, wv) in enumerate([(-0.215, 0.05), (-0.245, 0.038)]):
    b0 = KEY + [0, -0.004, dz]
    Part(f'chave_dente{k}', tube(catmull(np.array([b0, b0 + [wv, 0, 0]]), 4), 0.009, m=4), closed=True, cloth=False, paint='chave', imp=1.0, weights='hips', out='keep')

# a bolsa de couro com os tocos de giz (lado esquerdo, +x)
POUCH = np.array([0.215, 0.012 - CRY(0.93) * math.cos(math.asin(0.215 / CRX(0.93))) - 0.035, 0.885])
Part('bolsa', blob(POUCH, (0.055, 0.03, 0.07), seed=5), closed=True, cloth=False, paint='couro', imp=1.2, weights='hips', weld=True)
Part('bolsa_aba', blob(POUCH + [0, -0.008, 0.045], (0.058, 0.033, 0.03), seed=6), closed=True, cloth=False, paint='couro', imp=1.2, weights='hips', weld=True)
for k, (dx, h, tilt) in enumerate([(-0.02, 0.06, -0.15), (0.012, 0.045, 0.2)]):
    b0 = POUCH + [dx, -0.004, 0.05]
    Part(f'giz{k}', tube(catmull(np.array([b0, b0 + [tilt * h, 0, h]]), 4), 0.008, m=6), closed=True, cloth=False, paint='giz', imp=1.0, weights='hips', out='keep')

# ══ 3. o atlas: um retângulo por peça (densidade por importância), em prateleiras ══
for p in PARTS:
    p.rot = p.Vm > p.Um * 1.2


def pack(k):
    rects = []
    x = y = rowh = 0
    PAD = 4
    for p in sorted(PARTS, key=lambda p: -(p.Um if p.rot else p.Vm) * p.imp):
        w = max(6, int(math.ceil(k * p.imp * (p.Vm if p.rot else p.Um))))
        h = max(6, int(math.ceil(k * p.imp * (p.Um if p.rot else p.Vm))))
        if w > TEX - 2 * PAD:
            return None
        if x + w + PAD > TEX:
            x, y, rowh = 0, y + rowh + PAD, 0
        if y + h + PAD > TEX:
            return None
        rects.append((p, (x + PAD, y + PAD, w, h)))
        x += w + PAD
        rowh = max(rowh, h)
    return rects


lo, hi = 10.0, 2000.0
for _ in range(30):
    mid = (lo + hi) / 2
    if pack(mid):
        lo = mid
    else:
        hi = mid
for p, r in pack(lo):
    p.rect = r
print(f'atlas: {lo:.0f} px/m (importância 1)')


# ══ 4. as malhas: pano (que ganha espessura e forro) e as peças sólidas ══
def make_object(name, parts):
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    pid = bm.faces.layers.int.new('part')
    for pi, p in enumerate(PARTS):
        if p not in parts:
            continue
        nv, nu, _ = p.P.shape
        vs = [bm.verts.new(tuple(q)) for q in p.P.reshape(-1, 3)]
        cols = nu if p.closed else nu - 1
        fl = []
        for j in range(nv - 1):
            for i in range(cols):
                i1 = (i + 1) % nu
                quad = [vs[j * nu + i], vs[j * nu + i1], vs[(j + 1) * nu + i1], vs[(j + 1) * nu + i]]
                ij = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                try:
                    f = bm.faces.new(quad)
                except ValueError:
                    continue
                for lp, (ii, jj) in zip(f.loops, ij):
                    lp[uvl].uv = p.uv(ii, jj)
                f[pid] = pi
                f.material_index = p.mat
                fl.append(f)
        # a frente das faces para fora
        bm.normal_update()
        if fl and not (isinstance(p.out, str) and p.out == 'keep'):
            cen = np.mean([tuple(v.co) for v in vs], 0)
            want = p.out
            score = 0.0
            for f in fl:
                c = np.array(tuple(f.calc_center_median()))
                dvec = want if want is not None else (c - cen)
                score += float(np.dot(np.array(tuple(f.normal)), dvec)) * f.calc_area()
            if score < 0:
                for f in fl:
                    f.normal_flip()
        if p.weld:
            bmesh.ops.remove_doubles(bm, verts=vs, dist=1e-5 if p.weld is True else float(p.weld))
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=1e-7)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    return ob


def mat_new(name, color=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 1.0
    bsdf.inputs['Metallic'].default_value = 0.0
    if color is not None:
        bsdf.inputs['Base Color'].default_value = (*color, 1)
    return m


# quatro objetos: pano e sólido, do corpo e dos braços (na pose A as mangas atravessam a capa; a oclusão do corpo é assada sem os braços,
# que no jogo ficam caídos por baixo dela)
GROUPS = {}
for cl in (True, False):
    for grp in ('corpo', 'bracos'):
        ps = [p for p in PARTS if p.cloth == cl and p.grp == grp]
        if ps:
            GROUPS[(cl, grp)] = (make_object(f"{'pano' if cl else 'solido'}_{grp}", ps), ps)
M_PANO = mat_new('pano')
M_FORRO = mat_new('forro')
M_VAZIO = mat_new('vazio', (0, 0, 0))
for ob, _ in GROUPS.values():
    for m in (M_PANO, M_FORRO, M_VAZIO):
        ob.data.materials.append(m)

# ══ 5. oclusão (Cycles) no atlas ══
ao_img = bpy.data.images.new('ao', AO_RES, AO_RES, alpha=False, float_buffer=True)
ao_img.colorspace_settings.name = 'Non-Color'
for m in (M_PANO, M_FORRO, M_VAZIO):
    n = m.node_tree.nodes.new('ShaderNodeTexImage')
    n.image = ao_img
    m.node_tree.nodes.active = n
sc.render.engine = 'CYCLES'
sc.cycles.samples = 64
sc.cycles.use_denoising = False
sc.world = bpy.data.worlds.new('w')
sc.world.light_settings.distance = 0.14
def bake(grp, clear):
    bpy.ops.object.select_all(action='DESELECT')
    act = None
    for (cl, g), (ob, _) in GROUPS.items():
        ob.hide_render = grp == 'corpo' and g == 'bracos'
        if g == grp:
            ob.select_set(True)
            act = ob
    bpy.context.view_layer.objects.active = act
    bpy.ops.object.bake(type='AO', margin=4, use_clear=clear)
    for ob, _ in GROUPS.values():
        ob.hide_render = False


old.hide_render = True  # (a malha antiga só serve para os pesos: não pode fazer sombra na nova)
bake('corpo', True)
bake('bracos', False)
AO = np.array(ao_img.pixels[:]).reshape(AO_RES, AO_RES, 4)[::-1, :, 0]
# para 1024 (bilinear) e um borrão leve (o ruído do Cycles)
k = TEX // AO_RES
AO = np.repeat(np.repeat(AO, k, 0), k, 1)
AOb = AO.copy()
for dy in (-2, -1, 1, 2):
    AOb += np.roll(AO, dy, 0)
for dx in (-2, -1, 1, 2):
    AOb += np.roll(AO, dx, 1)
AO = AOb / 9
if PREV:
    for p in PARTS:
        x0, y0, w, h = p.rect
        print(f'  {p.name:14s} rect {p.rect} rot {p.rot} AO médio {AO[y0:y0 + h, x0:x0 + w].mean():.2f}')
    _ai = bpy.data.images.new('ao_dbg', TEX, TEX, alpha=False)
    _ai.pixels.foreach_set(np.concatenate([np.repeat(AO[::-1, :, None], 3, 2), np.ones((TEX, TEX, 1))], -1).astype(np.float32).ravel())
    _ai.filepath_raw = PREV + '_ao.png'
    _ai.file_format = 'PNG'
    _ai.save()
for m in (M_PANO, M_FORRO, M_VAZIO):
    for n in list(m.node_tree.nodes):
        if n.type == 'TEX_IMAGE':
            m.node_tree.nodes.remove(n)


# ══ 6. a textura pintada ══
def vnoise(x, y, cell, seed):
    r = np.random.default_rng(seed)
    G = r.random((64, 64))
    gx, gy = x / cell, y / cell
    x0, y0 = np.floor(gx).astype(int), np.floor(gy).astype(int)
    fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = G[y0 % 64, x0 % 64]
    b = G[y0 % 64, (x0 + 1) % 64]
    c = G[(y0 + 1) % 64, x0 % 64]
    d = G[(y0 + 1) % 64, (x0 + 1) % 64]
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy)


def fbm(x, y, cell, seed, oct=3):
    s, a, tot = 0, 1.0, 0
    for o in range(oct):
        s = s + a * vnoise(x, y, cell / (2 ** o), seed + o)
        tot += a
        a *= 0.5
    return s / tot


def cloth(base, a, b, seed, hi=None):
    # sarja (diagonal fina), grão e manchas grandes de desbote
    tw = ((np.floor(a * 130) + np.floor(b * 130)) % 4 < 2).astype(float)
    n1 = fbm(a, b, 0.12, seed)
    n2 = vnoise(a, b, 0.012, seed + 9)
    col = base[None, None, :] * (0.9 + 0.2 * n1[..., None]) * (0.97 + 0.05 * tw[..., None]) * (0.96 + 0.08 * n2[..., None])
    if hi is not None:
        col = lerp(col, hi[None, None, :], (0.18 * sstep(0.55, 0.85, n1))[..., None])
    return col


def pip_face(k):
    P = {1: [(1, 1)], 2: [(0, 0), (2, 2)], 3: [(0, 0), (1, 1), (2, 2)], 4: [(0, 0), (2, 0), (0, 2), (2, 2)], 5: [(0, 0), (2, 0), (1, 1), (0, 2), (2, 2)], 6: [(0, 0), (0, 1), (0, 2), (2, 0), (2, 1), (2, 2)]}
    return P[k]


def trim(col, along, across, W, mask, seed=0, motif=True):
    """o debrum de ouro bordado: `along` corre ao longo da faixa, `across` de 0 a W (m), só onde `mask`."""
    g = cloth(GOLD, along, across, 50 + seed)
    # os fios do bordado (riscos finos ao longo)
    g *= (0.92 + 0.1 * ((np.floor(across * 160) % 2) == 0))[..., None]
    edge = np.minimum(across, W - across)
    g = np.where((edge < 0.0045)[..., None], GOLD_D[None, None, :], g)
    g = np.where(((edge >= 0.0045) & (edge < 0.008))[..., None], GOLD_HI[None, None, :] * 0.95, g)
    if motif and W > 0.03:
        P = W * 1.25
        cell = np.floor(along / P)
        fa = along - cell * P - P / 2
        fb = across - W / 2
        diamond = cell % 2 == 0
        dd = np.abs(fa) + np.abs(fb)
        dia = diamond & (dd < W * 0.3) & (dd > W * 0.17)
        face = (cell // 2) % 6 + 1
        pips = np.zeros(along.shape, bool)
        q = W * 0.12
        for k in range(1, 7):
            sel = (~diamond) & (face == k)
            for (i, j) in pip_face(k):
                cx, cy = (i - 1) * W * 0.22, (j - 1) * W * 0.22
                pips |= sel & (np.abs(fa - cx) < q / 2) & (np.abs(fb - cy) < q / 2)
        g = np.where((dia | pips)[..., None], RED_D[None, None, :] * 1.1, g)
    return np.where(mask[..., None], g, col)


def dirt(col, z, a, b, seed, top=0.32):
    k = (1 - sstep(0.0, top, z)) * (0.55 + 0.45 * fbm(a, b, 0.07, seed))
    return lerp(col, DIRT[None, None, :], (0.5 * k)[..., None])


def chalk_smudge(col, X, center, rad, seed, amt=0.55):
    d = np.linalg.norm((X - center[None, None, :]) / np.array(rad)[None, None, :], axis=-1)
    n = fbm(X[..., 0] * 3, X[..., 2] * 3, 0.05, seed)
    k = np.clip(1 - d, 0, 1) ** 1.5 * sstep(0.35, 0.75, n) * amt
    return lerp(col, CHALK[None, None, :], k[..., None])


def paint_part(p, a, b, At, Bt, X, u, v):
    kind = p.paint
    z = X[..., 2]
    if kind == 'tunica':
        col = cloth(PURPLE_IN, a, b, 1, PURPLE_IN * 1.3)
        # a barra dourada (estreita, sem bordado)
        col = trim(col, a, Bt - b, 0.045, (Bt - b) < 0.045, 1, motif=False)
        col = dirt(col, z, a, b, 2, 0.35)
        return col
    if kind == 'casaco':
        col = cloth(PURPLE, a, b, 3, PURPLE_HI)
        W = 0.062
        hem = Bt - b
        front_l = a
        front_r = At - a
        m_hem = hem < W
        m_fr = ((front_l < W) | (front_r < W)) & (z < 1.06)
        col = trim(col, np.where(m_hem, a, b), np.where(m_hem, hem, np.minimum(front_l, front_r)), W, m_hem | m_fr, 2)
        col = dirt(col, z, a, b, 4, 0.42)
        # giz: onde ele limpa as mãos, na frente, logo abaixo do cinto
        col = chalk_smudge(col, X, np.array([0.17, -0.27, 0.84]), (0.09, 0.2, 0.16), 7, 0.5)
        col = chalk_smudge(col, X, np.array([-0.2, -0.26, 0.8]), (0.07, 0.2, 0.12), 8, 0.35)
        return col
    if kind == 'capa':
        col = cloth(PURPLE, a, b, 5, PURPLE_HI)
        W = 0.058
        hem = Bt - b
        col = trim(col, a, hem, W, hem < W, 3)
        return col
    if kind == 'gola':
        return cloth(PURPLE * 0.92, a, b, 6, PURPLE_HI)
    if kind == 'capuz':
        col = cloth(PURPLE, a, b, 7, PURPLE_HI)
        # a ponta desbotada (luz de fora)
        col = lerp(col, PURPLE_HI[None, None, :], (0.25 * sstep(2.0, 2.28, z))[..., None])
        # a costura do alto (u = 0,5): um vinco escuro com pontos
        dseam = np.abs(a - At / 2)
        st = (np.floor(b * 90) % 2 == 0)
        col = np.where((dseam < 0.004)[..., None], col * 0.6, col)
        col = np.where(((dseam > 0.006) & (dseam < 0.009) & st)[..., None], col * 0.75, col)
        # o debrum da frente
        W = 0.05
        col = trim(col, a, b, W, b < W, 4)
        return col
    if kind == 'manga':
        col = cloth(PURPLE, a, b, 8, PURPLE_HI)
        cuff = Bt - b
        col = trim(col, a, cuff, 0.04, cuff < 0.04, 5)
        for c0 in (0.075, 0.135):
            m = (cuff > c0) & (cuff < c0 + 0.03)
            col = trim(col, a, cuff - c0, 0.03, m, 6, motif=False)
        # o cotovelo gasto
        k = np.exp(-((v - 0.5) / 0.1) ** 2) * sstep(0.5, 0.8, fbm(a, b, 0.04, 9))
        col = lerp(col, PURPLE_HI[None, None, :], (0.25 * k)[..., None])
        return col
    if kind == 'estola':
        col = cloth(RED, a, b, 10, RED * 1.25)
        e = np.minimum(a, At - a)
        col = np.where((e < 0.012)[..., None], RED_D[None, None, :], col)
        col = np.where(((e >= 0.014) & (e < 0.019))[..., None], GOLD[None, None, :], col)
        # o glifo (haste, duas travessas e o losango vazado), bordado no trecho que fica à vista
        mid = At / 2
        gx = a - mid
        L0, L1 = (0.42, 0.74) if p.name == 'estolaF' else (0.30, 0.62)
        gy = b - L0
        Lg = L1 - L0
        inside = (gy > 0) & (gy < Lg)
        stem = inside & (np.abs(gx) < 0.006)
        bars = ((np.abs(gy - 0.06) < 0.006) | (np.abs(gy - (Lg - 0.04)) < 0.006)) & (np.abs(gx) < 0.035)
        cy = Lg * 0.5
        dd = np.abs(gx) + np.abs(gy - cy)
        dia = (dd < 0.05) & (dd > 0.036)
        hole = dd <= 0.036
        g = (stem & ~hole) | bars | dia
        col = np.where(g[..., None], (GOLD * 1.02)[None, None, :], col)
        # a franja de ouro na ponta
        tipz = Bt - b
        fr = (tipz < 0.03) & ((np.floor(a * 160) % 2) == 0)
        col = np.where(fr[..., None], GOLD_D[None, None, :], col)
        return col
    if kind == 'ouro':
        # a aba enrolada: ouro mais escuro (é a borda que emoldura o escuro; clara demais, ela vira um contorno de néon perto da luz)
        col = trim(np.zeros(a.shape + (3,)), b, np.clip(a / np.maximum(At, 1e-6), 0, 1) * 0.02, 0.02, np.ones(a.shape, bool), 9, motif=False)
        return col * 0.82
    if kind in ('luva', 'luva_dedo'):
        col = cloth(GLOVE, a, b, 11, GLOVE_HI)
        col = lerp(col, GLOVE_HI[None, None, :], (0.3 * sstep(0.6, 0.9, fbm(a, b, 0.02, 12)))[..., None])
        if kind == 'luva_dedo':
            # pó de giz nas pontas
            tip = Bt - b
            k = sstep(0.05, 0.0, tip) * (0.4 + 0.6 * fbm(a, b, 0.01, 13))
            col = lerp(col, CHALK[None, None, :], (0.7 * k)[..., None])
        else:
            # o cano da luva (mais claro, gasto) e a costura que o separa da mão
            cuff = b < 0.05
            col = np.where(cuff[..., None], lerp(col, GLOVE_HI[None, None, :], 0.35), col)
            col = np.where((np.abs(b - 0.05) < 0.004)[..., None], col * 0.55, col)
            col = np.where(((b < 0.05) & (np.floor(a * 120) % 3 == 0) & (np.abs(b - 0.008) < 0.003))[..., None], GLOVE_HI[None, None, :], col)
        return col
    if kind == 'sapato':
        col = cloth(SHOE, a, b, 14)
        return dirt(col, z, a, b, 15, 0.06)
    if kind == 'corda':
        st = np.sin((a * 1.0 + b * 0.35) * TAU / 0.012)
        col = lerp(ROPE_D[None, None, :], ROPE[None, None, :], (0.5 + 0.5 * st)[..., None] ** 0.7)
        return col * (0.92 + 0.12 * fbm(a, b, 0.05, 16)[..., None])
    if kind == 'borla':
        st = (np.floor(a * 200) % 2 == 0)
        col = np.where(st[..., None], GOLD[None, None, :], GOLD_D[None, None, :])
        return col
    if kind == 'chave':
        n = fbm(a, b, 0.01, 17)
        return lerp(GOLD_D[None, None, :], GOLD_HI[None, None, :], (0.35 + 0.5 * n)[..., None])
    if kind == 'couro':
        col = cloth(LEATHER, a, b, 18)
        return chalk_smudge(col, X, POUCH + [0, -0.02, 0.04], (0.05, 0.1, 0.03), 19, 0.6)
    if kind == 'giz':
        return np.broadcast_to(CHALK, a.shape + (3,)) * (0.95 + 0.05 * fbm(a, b, 0.01, 20)[..., None])
    if kind == 'vazio':
        return np.zeros(a.shape + (3,))
    return np.broadcast_to(PURPLE, a.shape + (3,)).copy()


ALB = np.zeros((TEX, TEX, 3))
AOM = np.ones((TEX, TEX))
for p in PARTS:
    x0, y0, w, h = p.rect
    E = 2  # (pinta 2 px além da borda: com o filtro "mais perto", nada de fundo aparece nas emendas)
    xs = np.arange(x0 - E, x0 + w + E)
    ys = np.arange(y0 - E, y0 + h + E)
    U = np.clip((xs - x0 + 0.5) / w, 0, 1)[None, :].repeat(len(ys), 0)
    V = np.clip((ys - y0 + 0.5) / h, 0, 1)[:, None].repeat(len(xs), 1)
    if p.rot:
        U, V = V, U
    nv, nue = p.Pe.shape[0], p.Pe.shape[1]
    gi, gj = U * (nue - 1), V * (nv - 1)
    i0 = np.clip(np.floor(gi).astype(int), 0, nue - 2)
    j0 = np.clip(np.floor(gj).astype(int), 0, nv - 2)
    fi, fj = gi - i0, gj - j0

    def bil(G):
        if G.ndim == 2:
            return lerp(lerp(G[j0, i0], G[j0, i0 + 1], fi), lerp(G[j0 + 1, i0], G[j0 + 1, i0 + 1], fi), fj)
        return lerp(lerp(G[j0, i0], G[j0, i0 + 1], fi[..., None]), lerp(G[j0 + 1, i0], G[j0 + 1, i0 + 1], fi[..., None]), fj[..., None])

    a = bil(p.A)
    b = bil(p.Bv)
    At = bil(np.repeat(p.A[:, -1:], nue, 1))
    Bt = bil(np.repeat(p.Bv[-1:, :], nv, 0))
    X = bil(p.Pe)
    col = paint_part(p, a, b, At, Bt, X, U, V)
    yy0, yy1 = max(0, y0 - E), min(TEX, y0 + h + E)
    xx0, xx1 = max(0, x0 - E), min(TEX, x0 + w + E)
    ALB[yy0:yy1, xx0:xx1] = col[yy0 - (y0 - E): yy1 - (y0 - E), xx0 - (x0 - E): xx1 - (x0 - E)]

# a oclusão escurece as dobras e o que fica por baixo das camadas
FIN = ALB * (0.5 + 0.5 * AO[..., None])
FIN = np.clip(FIN, 0, 1)
# o fundo do atlas leva a cor da peça vizinha (com mipmaps, as emendas não puxam preto)
MASK = np.zeros((TEX, TEX), bool)
for p in PARTS:
    x0, y0, w, h = p.rect
    MASK[max(0, y0 - 2):y0 + h + 2, max(0, x0 - 2):x0 + w + 2] = True
for _ in range(24):
    if MASK.all():
        break
    acc = np.zeros_like(FIN)
    cnt = np.zeros((TEX, TEX))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        m = np.roll(MASK, (dy, dx), (0, 1))
        acc += np.roll(FIN, (dy, dx), (0, 1)) * m[..., None]
        cnt += m
    grow = (~MASK) & (cnt > 0)
    FIN[grow] = acc[grow] / cnt[grow][:, None]
    MASK |= grow
img = bpy.data.images.new('Escrivao_cor', TEX, TEX, alpha=False)
px = np.concatenate([FIN[::-1], np.ones((TEX, TEX, 1))], -1).astype(np.float32)
img.pixels.foreach_set(px.ravel())
img.filepath_raw = OUT.replace('.glb', '_cor.png')
img.file_format = 'PNG'
img.save()
img.pack()
for m in (M_PANO, M_FORRO):
    nt = m.node_tree
    tn = nt.nodes.new('ShaderNodeTexImage')
    tn.image = img
    tn.interpolation = 'Closest'
    bsdf = nt.nodes['Principled BSDF']
    nt.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
# (o forro é o mesmo pano, escurecido no jogo pelo nome do material: scribeRig.ts)

# ══ 7. os pesos (esqueleto) ══
def transfer(P):
    W = np.zeros((len(P), NB))
    for i, p in enumerate(P):
        hits = KD.find_n(Vector(p), 6)
        ds = np.array([h[2] for h in hits]) + 1e-4
        ws = 1 / ds ** 2
        for (co, idx, dist), wk in zip(hits, ws):
            W[i] += OW[idx] * wk
    W /= W.sum(1, keepdims=True)
    return W


LEG = re_leg = {i: ('Left' if n.startswith('mixamorig:Left') else 'Right') for i, n in enumerate(BN) if any(n.endswith(s) for s in ('UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End'))}


def robe_not_trousers(W):
    # (DESIGN.md §81: o pano que estava nas pernas passa para o quadril; só ROBE_SWAY fica na coxa do mesmo lado)
    hips = BI['Hips']
    for bi, side in LEG.items():
        w = W[:, bi].copy()
        W[:, bi] = 0
        W[:, BI[f'{side}UpLeg']] += w * ROBE_SWAY
        W[:, hips] += w * (1 - ROBE_SWAY)
    return W


def part_weights(p, P):
    W = np.zeros((len(P), NB))
    rule = p.weights
    if rule == 'transfer':
        W = robe_not_trousers(transfer(P))
    elif rule == 'noarms':
        # (a capa: o que o Mixamo deu ao braço, ao antebraço e à mão vai para o ombro do mesmo lado)
        W = robe_not_trousers(transfer(P))
        for side in ('Left', 'Right'):
            for bn in ('Arm', 'ForeArm', 'Hand'):
                W[:, BI[f'{side}Shoulder']] += W[:, BI[f'{side}{bn}']]
                W[:, BI[f'{side}{bn}']] = 0
    elif rule == 'hips':
        W[:, BI['Hips']] = 1
    elif rule == 'head':
        k = sstep(1.5, 1.62, P[:, 2])
        W[:, BI['Head']] = k
        W[:, BI['Neck']] = 1 - k
    elif rule[0] == 'hand':
        W[:, BI[f'{rule[1]}Hand']] = 1
    elif rule[0] == 'foot':
        side = rule[1]
        ank = B[f'{side}Foot'][0]
        ball = B[f'{side}ToeBase'][0]
        fwd = (ball - ank) * np.array([1, 1, 0])
        L = np.linalg.norm(fwd)
        t = ((P - ank) * np.array([1, 1, 0])) @ (fwd / L) / L
        k = sstep(0.6, 1.1, t)
        W[:, BI[f'{side}ToeBase']] = k
        W[:, BI[f'{side}Foot']] = 1 - k
    elif rule[0] == 'finger':
        side = rule[1]
        ch = [B[f'{side}HandIndex{k}'][0] for k in (1, 2, 3, 4)]
        Kb = ch[0]
        dch = ch[3] - ch[0]
        # ao longo do dedo: a parte da junta de cada osso
        t = ((P - Kb) @ (dch / np.linalg.norm(dch))) / np.linalg.norm(dch)
        segs = [-1e9, 0.02, 0.36, 0.7, 1e9]
        names = ['Hand', 'HandIndex1', 'HandIndex2', 'HandIndex3']
        for k, nmk in enumerate(names):
            lo_, hi_ = segs[k], segs[k + 1]
            w = sstep(lo_ - 0.06, lo_ + 0.06, t) * (1 - sstep(hi_ - 0.06, hi_ + 0.06, t))
            W[:, BI[f'{side}{nmk}']] += w
        W[:, BI[f'{side}HandIndex4']] += sstep(1.0, 1.15, t) * 0
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return W


def assign_weights(ob, parts):
    me = ob.data
    n = len(me.vertices)
    # o vértice → a peça (pela face)
    owner = np.full(n, -1)
    pl = me.attributes['part'].data
    for poly in me.polygons:
        for vi in poly.vertices:
            owner[vi] = pl[poly.index].value
    P = np.array([tuple(v.co) for v in me.vertices])
    W = np.zeros((n, NB))
    for pi, p in enumerate(PARTS):
        sel = np.where(owner == pi)[0]
        if len(sel):
            W[sel] = part_weights(p, P[sel])
    # no máximo 4 ossos por vértice
    idx = np.argsort(-W, 1)[:, 4:]
    np.put_along_axis(W, idx, 0, 1)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    groups = [ob.vertex_groups.new(name=nm) for nm in BN]
    for bi in range(NB):
        nz = np.where(W[:, bi] > 1e-4)[0]
        for vi in nz:
            groups[bi].add([int(vi)], float(W[vi, bi]), 'REPLACE')
    # a espessura do pano (o fator de cada peça)
    if parts[0].cloth:
        g = ob.vertex_groups.new(name='esp')
        for pi, p in enumerate(PARTS):
            sel = np.where(owner == pi)[0]
            if len(sel):
                g.add([int(i) for i in sel], float(p.thick), 'REPLACE')


for ob, ps in GROUPS.values():
    assign_weights(ob, ps)

# o pano ganha espessura SÓ NA BORDA (uma tira em cada beirada, com a cor da beirada da textura); o avesso do pano é a própria superfície,
# vista por trás, e o jogo o escurece (o forro: scribeRig.ts)
for (cl, g), (ob, _) in GROUPS.items():
    if not cl:
        continue
    mod = ob.modifiers.new('esp', 'SOLIDIFY')
    mod.thickness = 0.013
    mod.offset = -1
    mod.use_rim = True
    mod.use_rim_only = True
    mod.use_even_offset = True
    mod.material_offset = 1
    mod.material_offset_rim = 0
    mod.vertex_group = 'esp'
    mod.thickness_vertex_group = 0.3
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='esp')
    ob.vertex_groups.remove(ob.vertex_groups['esp'])

# junta tudo numa malha só, presa ao esqueleto
bpy.ops.object.select_all(action='DESELECT')
ESC = GROUPS[(False, 'corpo')][0]
for ob, _ in GROUPS.values():
    ob.select_set(True)
bpy.context.view_layer.objects.active = ESC
bpy.ops.object.join()
ESC.name = 'Escrivao'
ESC.data.name = 'Escrivao'
if 'part' in ESC.data.attributes:
    ESC.data.attributes.remove(ESC.data.attributes['part'])
for poly in ESC.data.polygons:
    poly.use_smooth = True
bpy.data.objects.remove(old, do_unlink=True)
ESC.parent = arm
ESC.matrix_parent_inverse = arm.matrix_world.inverted()
am = ESC.modifiers.new('esqueleto', 'ARMATURE')
am.object = arm
print('vértices:', len(ESC.data.vertices), 'faces:', len(ESC.data.polygons))

# as animações: uma faixa de NLA por ação, com os nomes que o jogo usa
ad = arm.animation_data
ad.action = None
for tr in list(ad.nla_tracks):
    ad.nla_tracks.remove(tr)
for nm in ('andar', 'olhar'):
    ac = [x for x in bpy.data.actions if x.name.startswith(nm)][0]
    tr = ad.nla_tracks.new()
    tr.name = nm
    tr.strips.new(nm, int(ac.frame_range[0]), ac)

# ══ 8. fotos de conferência (opcional) ══
if PREV:
    sc.cycles.samples = 24
    sc.render.resolution_x, sc.render.resolution_y = 420, 640
    w = sc.world
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.35, 0.33, 0.4, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    sc.collection.objects.link(sun)
    sun.data.energy = 3.0
    sun.rotation_euler = (math.radians(50), 0, math.radians(30))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 2.5
    views = {'frente': (0, -6, 1.12, 2.5), 'lado': (6, 0, 1.12, 2.5), 'costas': (0, 6, 1.12, 2.5), 'tres4': (4.2, -4.2, 1.12, 2.5), 'rosto': (1.2, -6, 1.75, 0.8), 'mao': (-3, -5, 0.95, 0.7)}
    # (em repouso, na pose A; e um quadro do andar, só a faixa do andar ligada)
    arm.data.pose_position = 'REST'
    for nm, (x, y, zc, osc) in views.items():
        cam.data.ortho_scale = osc
        tgt = Vector((0 if nm != 'mao' else -0.72, 0, zc))
        cam.location = tgt + Vector((x, y, 0))
        cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = f'{PREV}_{nm}.png'
        bpy.ops.render.render(write_still=True)
    arm.data.pose_position = 'POSE'
    ad.nla_tracks['olhar'].mute = True
    for fr in (int(1.4 * 60), int(2.1 * 60)):
        sc.frame_set(fr)
        for nm, (x, y, zc, osc) in (('andar_lado', (6, 0, 1.12, 2.5)), ('andar_tres4', (4.2, -4.2, 1.12, 2.5))):
            cam.data.ortho_scale = osc
            tgt = Vector((0, -0.6 if fr > 100 else -0.25, zc))
            cam.location = tgt + Vector((x, y, 0))
            cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
            sc.render.filepath = f'{PREV}_{nm}{fr}.png'
            bpy.ops.render.render(write_still=True)
    ad.nla_tracks['olhar'].mute = False
    sc.frame_set(1)
    sun.hide_render = True
    bpy.data.objects.remove(cam, do_unlink=True)
    bpy.data.objects.remove(sun, do_unlink=True)

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_frame_step=2,
    export_force_sampling=True, export_skins=True, export_morph=False, export_yup=True, export_apply=False,
    export_image_format='JPEG', export_jpeg_quality=92,
)
print('OK', OUT)
