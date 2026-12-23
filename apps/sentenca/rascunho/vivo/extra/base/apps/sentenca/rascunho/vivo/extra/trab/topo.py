"""A FEITURA DO ESCRIVÃO (DIRECAO_DE_ARTE.md §10.1): o mesmo modelo (a silhueta aprovada, o esqueleto e as duas animações do Mixamo), com a
malha e a textura refeitas por código, sem arquivo de imagem e sem modelo novo.

Entrada: `tools/escrivao_pano.glb` (saída de `tools/escrivao_pano.py`: uma textura de 1024 px com cada triângulo solto na sua casa). Saída:
`public/models/escrivao.glb`:
· a textura vira uma folha de MOLDES de 512 × 256, como a de um alfaiate: cada peça da roupa tem o seu retângulo, com as dobras desenhadas em
  poucos tons, o debrum gasto, a costura, a barra puída e com pó. No alfa vai a INCLINAÇÃO de cada dobra (0 = buraco da barra), que o jogo usa
  para a luz pegar um lado dela e largar o outro (`scribeRig.ts`);
· as peças redondas (capuz, gola, capa, mangas) ganham uma subdivisão com curva; as cordas do cinto perdem as faces que ninguém via;
· a saia, a estola, a capa e as mangas são PANO DE VERDADE (`scribePano.ts`): aqui cada ponto diz em que lugar da sua folha mora (`_PANO`), e
  cada peça, em que camada está (`_CAMADA`);
· cada dedo das mãos vai inteiro na sua corrente; os sapatos são duros no osso do pé; saem os ossos de pano que o jogo não usa mais.

Uso: python3 tools/escrivao_feitura.py [saida.glb]    (FOLHA=arquivo.png grava também a folha de moldes, para olhar)
"""
import json, os, struct, sys, zlib
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRA = os.path.join(AQUI, 'escrivao_pano.glb')
SAI = next((a for a in sys.argv[1:] if a.endswith('.glb')), os.path.join(AQUI, '..', 'public', 'models', 'escrivao.glb'))
TAU = 2 * np.pi

# ══ ler o glb ══
_b = open(ENTRA, 'rb').read()
_n = struct.unpack('<I', _b[12:16])[0]
G = json.loads(_b[20:20 + _n])
BIN = _b[20 + _n + 8:]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def acc(i, cru=False):
    """um acessor do arquivo, em linhas; `cru`: como está gravado (sem virar número com vírgula)"""
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]
    t = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    ini = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', t.itemsize * n)
    r = np.ndarray((a['count'], n), t, BIN, ini, (st, t.itemsize)).copy()
    if a.get('normalized') and not cru:
        r = np.maximum(r / float(np.iinfo(t).max), -1.0)
    return r


def mundo():
    """a matriz de cada nó no mundo, na pose de ligação"""
    pai = {c: i for i, n in enumerate(G['nodes']) for c in n.get('children', [])}
    feito = {}

    def local(n):
        if 'matrix' in n:
            return np.array(n['matrix'], float).reshape(4, 4).T
        x, y, z, w = n.get('rotation', [0, 0, 0, 1])
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M = np.eye(4); M[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); M[:3, 3] = n.get('translation', [0, 0, 0])
        return M

    def w(i):
        if i not in feito:
            feito[i] = (w(pai[i]) if i in pai else np.eye(4)) @ local(G['nodes'][i])
        return feito[i]
    return w


w = mundo()


def malha(nome):
    """a malha: a primitiva, as posições, os pesos por osso, os uvs, as normais e a matriz que a leva ao mundo (na pose de ligação)"""
    mi = [k for k, m in enumerate(G['meshes']) if m['name'] == nome][0]
    p = G['meshes'][mi]['primitives'][0]; at = p['attributes']
    sk = G['skins'][[n for n in G['nodes'] if n.get('mesh') == mi][0]['skin']]
    ibm = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
    M = w(sk['joints'][0]) @ ibm[0]
    J, V = acc(at['JOINTS_0'], True), acc(at['WEIGHTS_0'])
    W = np.zeros((len(J), len(sk['joints'])))
    for k in range(4):
        np.add.at(W, (np.arange(len(J)), J[:, k]), V[:, k])
    W /= W.sum(1)[:, None]
    P = acc(at['POSITION']).astype(float)
    # (na pose de ligação, todos os ossos dizem o mesmo lugar)
    for k in range(len(sk['joints'])):
        assert np.abs(w(sk['joints'][k]) @ ibm[k] - M).max() < 2e-3, G['nodes'][sk['joints'][k]]['name']
    return p, P, W, acc(at['TEXCOORD_0']).astype(float), acc(at['NORMAL']).astype(float), M


pm, PM_, WM_, _u, _nn, MB = malha('Mesh_0')
OSSOS = [G['nodes'][j]['name'].replace('mixamorig:', '') for j in G['skins'][[n for n in G['nodes'] if n.get('mesh') == [m['name'] for m in G['meshes']].index('Mesh_0')][0]['skin']]['joints']]
osso = {n: i for i, n in enumerate(OSSOS)}
_ix = acc(pm['indices']).ravel().astype(int)
P0 = (np.c_[PM_, np.ones(len(PM_))] @ MB.T)[:, :3][_ix]  # (por canto de triângulo: o triângulo t são as linhas 3t, 3t+1, 3t+2)
W0 = WM_[_ix]
assert len(P0) == 1802 * 3

# ══ A FOLHA DE MOLDES ══
LW, LH = 512, 256
cor = np.zeros((LH, LW, 3)); inc = np.full((LH, LW), 128.0)
RECT = {}
_cab = {'tunica': (4, 4), 'casaco': (216, 4), 'corpo': (428, 4), 'capa': (4, 88), 'gola': (204, 88), 'capuz': (352, 88), 'estola': (4, 152), 'estola_cima': (40, 152), 'manga': (76, 152), 'sobremanga': (192, 152), 'fundo_capuz': (268, 152), 'fundo_manga': (320, 152), 'chapa': (372, 152), 'debrum': (40, 192), 'debrum2': (200, 192), 'corda': (360, 192)}


def folha(nome, w, h):
    x, y = _cab[nome]
    for n, r in RECT.items():
        assert x >= r[0] + r[2] or r[0] >= x + w or y >= r[1] + r[3] or r[1] >= y + h, (nome, n)
    RECT[nome] = (x, y, w, h)
    return RECT[nome]


def hexa(*cs):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cs], float)


def pinta(r, c, s=None, furo=None):
    """a cor `c`, a inclinação `s` (−1..1) e os furos no retângulo `r`, com um dedo de sobra em volta (para o mipmap não puxar o vizinho)"""
    x, y, w, h = r
    a = np.full((h, w), 128.0) if s is None else 128 + np.clip(s, -1, 1) * 118
    if furo is not None:
        a = np.where(furo, 0, a)
    m = 2
    ys = np.clip(np.arange(-m, h + m), 0, h - 1); xs = np.clip(np.arange(-m, w + m), 0, w - 1)
    cor[y - m:y + h + m, x - m:x + w + m] = np.broadcast_to(c, (h, w, 3))[ys][:, xs]
    inc[y - m:y + h + m, x - m:x + w + m] = a[ys][:, xs]


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32


def tons(ramp, k, pont=0.55):
    """0..1 vira um dos tons da rampa; na passagem de um para o outro, pontilhado (`pont`: a largura dele)"""
    k = np.clip(k, 0, 1) * (len(ramp) - 1)
    h, w = k.shape
    b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    i = np.floor(k + 0.5 + (b - 0.5) * pont).astype(int)
    return ramp[np.clip(i, 0, len(ramp) - 1)]


def ruido(w, h, cx, cy, sem):
    """ruído suave −1..1, com cx × cy manchas (fecha em volta)"""
    g = np.random.default_rng(sem).uniform(-1, 1, (cy + 2, cx))
    x = np.arange(w) / w * cx; y = np.arange(h) / h * cy
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j
    u, v = u * u * (3 - 2 * u), (v * v * (3 - 2 * v))[:, None]
    q = lambda jj, ii: g[jj][:, ii % cx]
    return (q(j, i) * (1 - u) + q(j, i + 1) * u) * (1 - v) + (q(j + 1, i) * (1 - u) + q(j + 1, i + 1) * u) * v


def grao(w, h, sem):
    return np.random.default_rng(sem).uniform(-1, 1, (h, w))


def dobras(w, h, lista, larg, queda=1.0, ond=0.0, sem=1):
    """as dobras que caem: cada uma em `lista` = (onde, força[, onde começa, onde acaba]) em 0..1; `larg`: a largura (0..1); `queda`: abrem para baixo.
    Devolve a altura (o claro) e a inclinação de lado"""
    u = (np.arange(w) + 0.5) / w; v = ((np.arange(h) + 0.5) / h)[:, None]
    alt = np.zeros((h, w)); s = np.zeros((h, w)); g = np.random.default_rng(sem)
    for d in lista:
        x, f = d[0], d[1]; a, b = (d[2], d[3]) if len(d) > 2 else (-1, 2)
        fase = g.uniform(0, TAU)
        cx = x + ond * np.sin(v * g.uniform(2, 5) + fase)
        l = larg * (1 + (queda - 1) * v) * g.uniform(0.8, 1.25)
        t = u - cx; t = (t + 0.5) % 1 - 0.5
        q = t / l
        e = f * np.exp(-q * q) * np.clip((v - a) / 0.18, 0, 1) * np.clip((b - v) / 0.18, 0, 1)
        alt += e; s += -2 * q * e
    return alt, s


# (o roxo dela, do escuro da dobra ao fio de luz; o de baixo da túnica, mais fundo; o ouro velho; a faixa; a luva; a corda)
ROXO = hexa('#20123a', '#301c50', '#41276a', '#533483', '#68489a', '#8566b4')
FUNDO = hexa('#130d22', '#1c132f', '#271b3f', '#33254f', '#423261')
OURO = hexa('#6e4a28', '#93683a', '#b98a50', '#d6ad70', '#eccb90')
VERM = hexa('#561a2c', '#762338', '#972f43', '#ab3b49', '#c25450')
LUVA = hexa('#1d1826', '#292334', '#383145', '#4b425a', '#625872')
CORDA = hexa('#3d2616', '#6a4426', '#936538', '#b98a50', '#d3a868')
PO = hexa('#6d5f63')[0]


def ouro_gasto(w, h, sem, falha=0.12):
    """uma tira de debrum: o fio de cima claro, o de baixo escuro, o meio bordado em pontos, e onde o fio se foi, o pano de baixo"""
    g = np.random.default_rng(sem)
    y = ((np.arange(h) + 0.5) / h)[:, None]
    k = 0.66 - 0.34 * y + 0.12 * ruido(w, h, max(2, w // 14), 1, sem) + 0.10 * ((np.arange(w) % 4 < 2) ^ ((np.arange(h)[:, None] % 4) < 2)) - 0.05
    k = np.broadcast_to(k, (h, w)).copy()
    gasto = ruido(w, h, max(3, w // 7), 2, sem + 1) * 0.5 + 0.5 + g.uniform(-0.18, 0.18, (h, w))
    k[gasto < falha * 2] -= 0.32
    c = tons(OURO, k, 0.35)
    return np.where((gasto < falha)[..., None], hexa('#4a3040')[0], c)


def sulcos(w, h, larg, borda):
    """a sombra de um pixel embaixo e em cima de uma tira"""
    return None


def barra_puida(w, h, sem, fundo=3):
    """os furos da franja: dentes de comprimento diferente nas últimas `fundo` linhas"""
    g = np.random.default_rng(sem)
    n = np.repeat(g.uniform(0, 1, w // 2 + 1), 2)[:w] * 0.6 + g.uniform(0, 1, w) * 0.4
    den = np.floor(n * (fundo + 0.9)).astype(int)  # (quantas linhas faltam em cada coluna)
    f = np.zeros((h, w), bool)
    for y in range(fundo):
        f[h - 1 - y] = den > y
    return f


def poeira(c, r_, sem, forca=0.5):
    """o pó do chão, subindo pela barra: `r_` linhas"""
    h, w = c.shape[:2]
    k = np.clip((np.arange(h)[:, None] - (h - r_)) / r_, 0, 1) * forca * (0.75 + 0.5 * ruido(w, h, 17, 3, sem))
    m = k > np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    return np.where(m[..., None], c * 0.6 + PO * 0.4, c)


def costura(c, y, cor_, passo=5, cheio=3, de=0, ate=None):
    """uma linha de pontos à mão"""
    x = np.arange(de, ate if ate is not None else c.shape[1])
    x = x[x % passo < cheio]
    c[y, x] = c[y, x] * 0.45 + cor_ * 0.55


def pregas(n, forca=0.5, fora=1):
    """as pregas da malha (uma crista a cada dois lados, `ringGeo` em scribe.ts)"""
    return [((i + 0.0) / n, forca) for i in range(n) if i % 2 == fora % 2]


# ── a túnica de baixo: 20 pregas fundas, a barra dourada, a franja puída e o pó ──
R_TUN = folha('tunica', 208, 80)
_, _, W_, H_ = R_TUN
g = np.random.default_rng(3)
a_, s_ = dobras(W_, H_, pregas(20, 0.55, 0), 0.016, 1.15, 0.0, 3)
b_, t_ = dobras(W_, H_, [(g.uniform(), g.uniform(0.15, 0.4), g.uniform(-0.2, 0.6), g.uniform(0.7, 1.4)) for _ in range(34)], 0.007, 1.8, 0.006, 4)
k = 0.26 + 0.62 * a_ + 0.42 * b_ + 0.09 * ruido(W_, H_, 26, 5, 5) + 0.05 * grao(W_, H_, 6) - 0.1 * np.linspace(1, 0, H_)[:, None]
c = tons(FUNDO, k, 0.5)
c[70:75] = ouro_gasto(W_, 5, 7, 0.14)
c[69] = FUNDO[0]; c[75] = FUNDO[1]
costura(c, 67, OURO[1], 6, 2)
c = poeira(c, 15, 8, 0.55)
s = 0.75 * s_ + 0.5 * t_; s[70:75] *= 0.5
pinta(R_TUN, c, s, barra_puida(W_, H_, 9, 4))

# ── o casaco: aberto na frente; o debrum nas duas beiras e na barra; dobras compridas que nascem no cinto ──
R_CAS = folha('casaco', 208, 62)
_, _, W_, H_ = R_CAS
g = np.random.default_rng(11)
a_, s_ = dobras(W_, H_, pregas(18, 0.42, 0), 0.017, 1.25, 0.004, 12)
b_, t_ = dobras(W_, H_, [((i + g.uniform(0.1, 0.9)) / 30, g.uniform(0.18, 0.5), g.uniform(-0.3, 0.35), g.uniform(0.6, 1.4)) for i in range(30)], 0.0075, 1.9, 0.008, 13)
k = 0.36 + 0.46 * a_ + 0.42 * b_ + 0.09 * ruido(W_, H_, 22, 4, 14) + 0.045 * grao(W_, H_, 15) - 0.08 * np.linspace(1, 0, H_)[:, None] ** 2
c = tons(ROXO, k, 0.5)
s = 0.7 * s_ + 0.55 * t_
c[55:60] = ouro_gasto(W_, 5, 16, 0.12); s[55:60] *= 0.5
c[54] = ROXO[0]; c[60:] = ROXO[1]
costura(c, 52, ROXO[5], 6, 3)
lado_ = ouro_gasto(H_, 5, 17, 0.10).transpose(1, 0, 2)
c[:60, :5] = lado_[:60]; c[:60, -5:] = lado_[:60, ::-1]; s[:, :5] = 0.25; s[:, -5:] = -0.25
c[:55, 5] = ROXO[0]; c[:55, -6] = ROXO[0]
c = poeira(c, 6, 18, 0.35)
pinta(R_CAS, c, s, barra_puida(W_, H_, 19, 2))

# ── o corpo do casaco: as dobras apertadas pelo cinto ──
R_COR = folha('corpo', 72, 34)
_, _, W_, H_ = R_COR
g = np.random.default_rng(21)
a_, s_ = dobras(W_, H_, [((i + g.uniform(0.2, 0.8)) / 13, g.uniform(0.3, 0.6), g.uniform(-0.3, 0.3), 2) for i in range(13)], 0.018, 0.85, 0.01, 22)
k = 0.34 + 0.55 * a_ + 0.08 * ruido(W_, H_, 9, 4, 23) + 0.05 * grao(W_, H_, 24)
pinta(R_COR, tons(ROXO, k, 0.5), 0.8 * s_)

# ── a capa curta: a barra dourada em V ──
R_CAP = folha('capa', 196, 26)
_, _, W_, H_ = R_CAP
g = np.random.default_rng(31)
a_, s_ = dobras(W_, H_, [((i + g.uniform(0.1, 0.9)) / 26, g.uniform(0.25, 0.6), g.uniform(-0.6, 0.2), 2) for i in range(26)], 0.009, 1.6, 0.004, 32)
k = 0.36 + 0.52 * a_ + 0.09 * ruido(W_, H_, 20, 3, 33) + 0.045 * grao(W_, H_, 34)
c = tons(ROXO, k, 0.5); s = 0.8 * s_
c[20:25] = ouro_gasto(W_, 5, 35, 0.10); s[20:25] *= 0.45
c[19] = ROXO[0]; c[25] = ROXO[0]
pinta(R_CAP, c, s, barra_puida(W_, H_, 36, 1))

# ── a gola: o pano enrolado em volta do pescoço (as dobras correm em volta) ──
R_GOL = folha('gola', 144, 20)
_, _, W_, H_ = R_GOL
u = (np.arange(W_) + 0.5) / W_; v = ((np.arange(H_) + 0.5) / H_)[:, None]
o_ = v * 3.0 + 0.16 * np.sin(u * TAU * 2 + 0.7) + 0.09 * np.sin(u * TAU * 5 + 2)
k = 0.34 + 0.24 * np.cos(o_ * TAU) + 0.10 * np.cos(o_ * TAU * 2 + 1) + 0.11 * ruido(W_, H_, 26, 3, 42) + 0.06 * grao(W_, H_, 43)
pinta(R_GOL, tons(ROXO, k, 0.55), 0.22 * ruido(W_, H_, 24, 3, 44))

# ── o capuz: as dobras saem do debrum e vão para a nuca; a costura do meio, em cima ──
R_CPZ = folha('capuz', 156, 60)
_, _, W_, H_ = R_CPZ
u = (np.arange(W_) + 0.5) / W_; v = ((np.arange(H_) + 0.5) / H_)[:, None]
a_ = np.zeros((H_, W_)); s_ = np.zeros((H_, W_))
for x0, x1, f, l, v0, v1 in ((0.045, 0.10, 0.5, 0.011, -0.2, 0.95), (0.10, 0.19, 0.62, 0.013, 0.02, 1.0), (0.17, 0.25, 0.42, 0.012, 0.2, 1.1), (0.245, 0.30, 0.5, 0.012, -0.1, 0.8), (0.32, 0.36, 0.42, 0.013, 0.1, 1.1), (0.42, 0.41, 0.34, 0.012, -0.1, 0.9)):
    for x, sg in ((x0, 1), (1 - x0, -1)):
        cx = x + sg * (x1 - x0) * v ** 0.8 + sg * 0.012 * np.sin(v * 4 + x * 9)
        q = ((u - cx + 0.5) % 1 - 0.5) / (l * (0.8 + 0.9 * v))
        e = f * np.exp(-q * q) * np.clip((v - v0) / 0.2, 0, 1) * np.clip((v1 - v) / 0.25, 0, 1)
        a_ += e; s_ += -2 * q * e
        a_ -= 0.45 * f * np.exp(-(q - sg * 1.9) ** 2) * np.clip((v - v0) / 0.2, 0, 1) * np.clip((v1 - v) / 0.25, 0, 1)  # (o sulco ao lado)
k = 0.42 + 0.55 * a_ + 0.09 * ruido(W_, H_, 14, 5, 52) + 0.045 * grao(W_, H_, 53) + 0.06 * (1 - v)
c = tons(ROXO, k, 0.5)
c[:2] = ROXO[0]
costura(c, 4, ROXO[5], 6, 3)
pinta(R_CPZ, c, 0.75 * s_)

# ── a boca do capuz: o debrum de frente e a espessura para dentro; o escuro ──
R_DEB = folha('debrum', 156, 6)
c = ouro_gasto(156, 6, 61, 0.09); c[0] = OURO[0] * 0.6
pinta(R_DEB, c)
R_DE2 = folha('debrum2', 156, 4)
pinta(R_DE2, tons(OURO, np.linspace(0.42, 0.0, 4)[:, None] + 0.08 * ruido(156, 4, 30, 2, 62), 0.4) * np.linspace(0.85, 0.3, 4)[:, None, None])
R_VAZ = folha('fundo_capuz', 48, 24)
v = ((np.arange(24) + 0.5) / 24)[:, None]
u = (np.arange(48) + 0.5) / 48
k = np.clip(0.55 - 2.2 * v, 0, 1) * (0.55 + 0.45 * np.sin(u * TAU * 7)) * (np.abs((u - 0.5)) < 0.3)
pinta(R_VAZ, tons(hexa('#000000', '#0b0714', '#150d24', '#20143a'), k, 0.5))

# ── a manga em sino: duas listras de ouro ──
R_MAN = folha('manga', 112, 34)
_, _, W_, H_ = R_MAN
g = np.random.default_rng(71)
a_, s_ = dobras(W_, H_, [((i + g.uniform(0.1, 0.9)) / 15, g.uniform(0.3, 0.6), g.uniform(-0.5, 0.2), 2) for i in range(15)], 0.014, 1.5, 0.006, 72)
k = 0.37 + 0.5 * a_ + 0.09 * ruido(W_, H_, 14, 4, 73) + 0.045 * grao(W_, H_, 74)
c = tons(ROXO, k, 0.5); s = 0.75 * s_
c[30:33] = ouro_gasto(W_, 3, 75, 0.10); c[24:26] = ouro_gasto(W_, 2, 76, 0.12)
c[29] = ROXO[0]; c[33] = ROXO[1]; c[23] = ROXO[1]; c[26] = ROXO[0]
s[24:26] *= 0.5; s[30:33] *= 0.5
pinta(R_MAN, c, s, barra_puida(W_, H_, 77, 1))
R_SOB = folha('sobremanga', 72, 18)
_, _, W_, H_ = R_SOB
a_, s_ = dobras(W_, H_, [((i + g.uniform(0.1, 0.9)) / 9, g.uniform(0.3, 0.55)) for i in range(9)], 0.02, 1.4, 0.006, 82)
c = tons(ROXO, 0.38 + 0.5 * a_ + 0.09 * ruido(W_, H_, 9, 3, 83) + 0.045 * grao(W_, H_, 84), 0.5); s = 0.75 * s_
c[14:17] = ouro_gasto(W_, 3, 85, 0.10); c[13] = ROXO[0]; c[17] = ROXO[1]; s[14:17] *= 0.5
pinta(R_SOB, c, s)
R_VZM = folha('fundo_manga', 48, 16)
pinta(R_VZM, hexa('#0d0818')[0])


# ── a estola: carmim, com o fio escuro nas beiras; na de baixo, o bordado de sempre (a haste, as travessas e o losango de `stoleTex`) ──
def estola(glifo, h=80, sem=95):
    w_ = 32
    x = np.arange(w_)
    a, s = dobras(w_, h, [(0.27, 0.3, -1, 2), (0.62, 0.24, -1, 2), (0.83, 0.2, -1, 2)], 0.06, 1.1, 0.02, sem)
    k = 0.52 + 0.5 * a - 0.07 + 0.10 * ruido(w_, h, 5, 8, sem + 1) + 0.05 * grao(w_, h, sem + 2)
    c = tons(VERM, k, 0.5)
    c[:, [0, 1, 30, 31]] = VERM[0]
    c[:, [3, 28]] = tons(OURO, 0.22 + 0.12 * ruido(2, h, 2, 9, sem + 3), 0.4)
    if glifo:
        def ouro(x_, y_, l, a_):
            for yy in range(y_, y_ + a_):
                for xx in range(x_, x_ + l):
                    q = grao(1, 1, yy * 41 + xx * 7 + sem)[0, 0]
                    c[yy, xx] = OURO[3] if q > -0.4 else OURO[2] if q > -0.85 else OURO[1]
        cx, top, bot, ly = 15, 10, 60, 34
        ouro(cx, top, 2, bot - top); ouro(cx - 4, top + 7, 10, 2); ouro(cx - 4, bot - 5, 10, 2)
        c[ly - 7:ly + 7, cx - 6:cx + 8] = tons(VERM, k, 0.5)[ly - 7:ly + 7, cx - 6:cx + 8]
        for i in range(7):
            for x_, y_ in ((cx + 1 - i, ly - 6 + i), (cx + i, ly - 6 + i), (cx + 1 - i, ly + 6 - i), (cx + i, ly + 6 - i), (cx - i, ly - 6 + i), (cx + 1 + i, ly - 6 + i), (cx - i, ly + 6 - i), (cx + 1 + i, ly + 6 - i)):
                ouro(x_, y_, 1, 1)
        c[-3:] = np.where((np.arange(w_) % 3 < 2)[None, :, None], VERM[1], c[-3:])
    return c, 0.6 * s


R_EST = folha('estola', 32, 80)
c, s = estola(True); pinta(R_EST, c, s)
R_ESU = folha('estola_cima', 32, 34)
c, s = estola(False, 34, 101); pinta(R_ESU, c, s)

# ── o cinto de corda: trançado ──
R_COD = folha('corda', 128, 6)
x = np.arange(128); y = np.arange(6)[:, None]
k = 0.44 + 0.42 * np.where(((x + (y // 2) * 2) // 2) % 2 == 0, 1, -0.7) * np.where(y % 2 == 0, 1, 0.55) + 0.07 * grao(128, 6, 111) + 0.12 * ruido(128, 6, 11, 1, 112)
pinta(R_COD, tons(CORDA, k, 0.3))

# ── a chapa de tons lisos (as mãos, a chave, os sapatos): 12 casas de 4 px ──
R_CHA = folha('chapa', 48, 12)
OURO0, SAPATO, SAPATO2 = 5, 10, 11
pinta(R_CHA, np.repeat(np.concatenate([LUVA, OURO, hexa('#17121d', '#2b2431')]), 4, 0)[None])

# ══ as peças ══
VERT, TRI = [], []
_solda = lambda p: np.unique(np.round(np.asarray(p) / 4e-4).astype(int), axis=0, return_inverse=True)[1].ravel()


def _normais(tri_, sol, p_):
    """a normal de cada ponto soldado (a de cada face pesa pela área e pelo ângulo)"""
    f = np.cross(p_[tri_[:, 1]] - p_[tri_[:, 0]], p_[tri_[:, 2]] - p_[tri_[:, 0]])
    f /= np.maximum(np.linalg.norm(f, axis=1), 1e-12)[:, None]
    n_ = np.zeros((sol.max() + 1, 3))
    for k_ in range(3):
        a, b, c = (p_[tri_[:, (k_ + q) % 3]] for q in range(3))
        x_, y_ = b - a, c - a
        an = np.arccos(np.clip((x_ * y_).sum(1) / np.maximum(np.linalg.norm(x_, axis=1) * np.linalg.norm(y_, axis=1), 1e-12), -1, 1))
        np.add.at(n_, sol[tri_[:, k_]], f * an[:, None])
    return n_ / np.maximum(np.linalg.norm(n_, axis=1), 1e-9)[:, None], f


# (para a curva: a normal de cada canto contando TODAS as peças que se encontram nele. A beira do capuz e o debrum curvam juntos, sem fresta)
_sg = _solda(P0)
_todos = np.arange(len(P0)).reshape(-1, 3)
_curva = {}
for a, b in ((906, 1002), (1002, 1074), (1074, 1146), (1146, 1290), (1290, 1308), (1546, 1564)):
    ix_ = np.arange(a * 3, b * 3); sl = _solda(P0[ix_])
    _curva[a, b] = (ix_[0], ix_[-1], _normais((ix_ - ix_[0]).reshape(-1, 3), sl, P0[ix_])[0][sl])


def peca(tris, uvs, r, sub=0, alfa=0.6, pos=None, pes=None, liso=True, vira_uv=None):
    """uma peça: `tris` (índices em `pos`, ou em P0) com os `uvs` de cada canto (0..1 no molde `r`). `sub`: cada face vira 4^sub, e os pontos novos
    saem para a curva (`alfa`). Devolve quantos triângulos"""
    pos = P0 if pos is None else np.asarray(pos, float); pes = W0 if pes is None else np.asarray(pes, float)
    tris = np.asarray(tris).reshape(-1, 3); q = np.asarray(uvs, float).reshape(-1, 3, 2)
    if vira_uv is not None:
        q = vira_uv(q)
    ix = tris.ravel()
    P = list(pos[ix]); W = list(pes[ix]); U = list(q.reshape(-1, 2)); T_ = [tuple(range(3 * t, 3 * t + 3)) for t in range(len(tris))]
    if sub:
        nc = None
        for (a, b), (i0, i1, n_) in _curva.items():
            if len(pos) == len(P0) and ix.min() >= i0 and ix.max() <= i1:
                nc = n_[ix - i0]
        if nc is None:
            sl = _solda(pos[ix]); nc = _normais(np.arange(len(ix)).reshape(-1, 3), sl, pos[ix])[0][sl]
        N = list(nc)
        for _ in range(sub):
            novo, T2 = {}, []

            def meio(i, k_):
                ch = (min(i, k_), max(i, k_))
                if ch not in novo:
                    m = (P[i] + P[k_]) / 2
                    # (a projeção do meio nos planos das duas pontas: a curva passa por elas)
                    d = ((m - P[i]) @ N[i]) * N[i] + ((m - P[k_]) @ N[k_]) * N[k_]
                    P.append(m - alfa * d / 2); W.append((W[i] + W[k_]) / 2); U.append((U[i] + U[k_]) / 2)
                    n_ = N[i] + N[k_]; N.append(n_ / max(np.linalg.norm(n_), 1e-9)); novo[ch] = len(P) - 1
                return novo[ch]
            for a, b, c_ in T_:
                x_, y_, z_ = meio(a, b), meio(b, c_), meio(c_, a)
                T2 += [(a, x_, z_), (x_, b, y_), (z_, y_, c_), (x_, y_, z_)]
            T_ = T2
    P = np.array(P); W = np.array(W); U = np.array(U); T_ = np.array(T_)
    ar = np.linalg.norm(np.cross(P[T_[:, 1]] - P[T_[:, 0]], P[T_[:, 2]] - P[T_[:, 0]]), axis=1)
    T_ = T_[ar > 1e-9]
    if liso:
        sl = _solda(P); N_ = _normais(T_, sl, P)[0][sl]
    else:
        T_ = T_.reshape(-1); P, W, U = P[T_], W[T_], U[T_]; T_ = np.arange(len(T_)).reshape(-1, 3)
        N_ = np.repeat(_normais(T_, np.arange(len(P)), P)[1], 3, 0)
    # (o molde: 0 e 1 são o meio do primeiro e do último pixel)
    UV = (np.array(r[:2]) + 0.5 + np.clip(U, 0, 1) * (np.array(r[2:]) - 1)) / [LW, LH]
    ch = np.c_[np.round(P / 1e-4), np.round(UV * [LW, LH] * 20), np.round(N_ * 60)].astype(int)
    _, pri, inv = np.unique(ch, axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel(); base = len(VERT)
    for i in pri:
        VERT.append((P[i], W[i], UV[i], N_[i]))
    TRI.extend((inv[T_] + base).tolist())
    return len(T_)


def aneis(a, seg, niv, v_de=None):
    """os triângulos e os uvs de uma peça em anéis (`ringGeo`, de baixo para cima)"""
    v_de = v_de or [1 - j / (niv - 1) for j in range(niv)]
    out = []
    for j in range(niv - 1):
        for i in range(seg):
