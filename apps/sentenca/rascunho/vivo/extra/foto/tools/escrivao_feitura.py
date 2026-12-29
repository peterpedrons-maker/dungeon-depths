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
ROXO = hexa('#281a48', '#392861', '#4a3678', '#5d4891', '#7560a8', '#9583c4')
FUNDO = hexa('#17142f', '#211d40', '#2c2753', '#3b3569', '#565089')
OURO = hexa('#6e4a28', '#96693a', '#bb8a4e', '#d2a666', '#e8c58a')
VERM = hexa('#5c1732', '#86203e', '#ac2c4a', '#c03c58', '#d2566a')
LUVA = hexa('#262338', '#37344d', '#4b4863', '#625f7f', '#7d7a9a')
CORDA = hexa('#4a2c1a', '#754a28', '#9a6434', '#b98046', '#d09c5c')
PO = hexa('#6d5f63')[0]


def ouro_gasto(w, h, sem, falha=0.12):
    """uma tira de debrum: o fio de cima claro, o de baixo escuro, o meio bordado em pontos, e onde o fio se foi, o pano de baixo"""
    g = np.random.default_rng(sem)
    y = ((np.arange(h) + 0.5) / h)[:, None]
    k = 0.62 - 0.26 * y + 0.12 * ruido(w, h, max(2, w // 14), 1, sem) + 0.045 * ((np.arange(w) % 4 < 2) ^ ((np.arange(h)[:, None] % 4) < 2)) - 0.02
    k = np.broadcast_to(k, (h, w)).copy()
    gasto = ruido(w, h, max(3, w // 7), 2, sem + 1) * 0.5 + 0.5 + g.uniform(-0.1, 0.1, (h, w))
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
b_, t_ = dobras(W_, H_, [(g.uniform(), g.uniform(0.15, 0.4), g.uniform(-0.2, 0.6), g.uniform(0.7, 1.4)) for _ in range(34)], 0.0048, 1.6, 0.006, 4)
k = 0.3 + 0.5 * a_ + 0.6 * b_ + 0.09 * ruido(W_, H_, 26, 5, 5) + 0.05 * grao(W_, H_, 6) - 0.1 * np.linspace(1, 0, H_)[:, None]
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
b_, t_ = dobras(W_, H_, [((i + g.uniform(0.1, 0.9)) / 30, g.uniform(0.18, 0.5), g.uniform(-0.3, 0.35), g.uniform(0.6, 1.4)) for i in range(30)], 0.0055, 1.8, 0.008, 13)
k = 0.38 + 0.34 * a_ + 0.55 * b_ + 0.08 * ruido(W_, H_, 22, 4, 14) + 0.045 * grao(W_, H_, 15) - 0.08 * np.linspace(1, 0, H_)[:, None] ** 2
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
for x0, x1, f, l, v0, v1 in ((0.05, 0.13, 0.62, 0.0052, 0.0, 1.0), (0.115, 0.215, 0.7, 0.0058, 0.02, 1.05), (0.19, 0.27, 0.36, 0.006, 0.35, 1.1), (0.25, 0.30, 0.42, 0.006, -0.1, 0.62), (0.34, 0.37, 0.36, 0.007, 0.3, 1.1), (0.43, 0.42, 0.3, 0.007, -0.1, 0.7)):
    for x, sg in ((x0, 1), (1 - x0, -1)):
        cx = x + sg * (x1 - x0) * v ** 0.8 + sg * 0.012 * np.sin(v * 4 + x * 9)
        q = ((u - cx + 0.5) % 1 - 0.5) / (l * (0.8 + 0.9 * v))
        e = f * np.exp(-q * q) * np.clip((v - v0) / 0.2, 0, 1) * np.clip((v1 - v) / 0.25, 0, 1)
        a_ += e; s_ += -2 * q * e
        a_ -= 0.45 * f * np.exp(-(q - sg * 1.9) ** 2) * np.clip((v - v0) / 0.2, 0, 1) * np.clip((v1 - v) / 0.25, 0, 1)  # (o sulco ao lado)
k = 0.46 + 0.6 * a_ + 0.08 * ruido(W_, H_, 14, 5, 52) + 0.045 * grao(W_, H_, 53) + 0.06 * (1 - v)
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
k = 0.36 + 0.3 * np.where(((x + (y // 2) * 2) // 2) % 2 == 0, 1, -0.8) * np.where(y % 2 == 0, 1, 0.6) + 0.07 * grao(128, 6, 111) + 0.12 * ruido(128, 6, 11, 1, 112)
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
            q = lambda ii, jj: (ii / seg, v_de[jj])
            out += [[q(i, j), q(i + 1, j), q(i, j + 1)], [q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]]
    n_ = len(out)
    return np.arange(a * 3, (a + n_) * 3).reshape(-1, 3), out


conta = {}
# (os panos; a ordem dos triângulos é a de `tools/escrivao_mixamo.ts`: sapatos, túnica, casaco, estolas, cordas, corpo, capa, gola, capuz, braços)
# (a saia, a estola e as mangas são refeitas numa malha com as MESMAS linhas do pano simulado, `YA` e `SM` em scribePano.ts: entre uma linha e a
# outra o pano é reto, na malha e na conta, e uma camada não corta a outra no meio do caminho. A forma é a de antes, ponto a ponto)
YA = [1.02, 0.88, 0.735, 0.59, 0.44, 0.29, 0.155, 0.03]


def anel_de(a, seg, niv):
    """os pontos de uma peça em anéis, [volta][coluna], de baixo para cima"""
    g = np.zeros((niv, seg + 1, 3))
    for j in range(niv - 1):
        for i in range(seg):
            t = (a + 2 * (j * seg + i)) * 3
            g[j, i], g[j, i + 1], g[j + 1, i] = P0[t], P0[t + 1], P0[t + 2]
            g[j + 1, i + 1] = P0[t + 4]
    return g


def tece(g, u, v, r, vale=lambda c: True):
    """uma grade de pontos [linha][coluna], de baixo para cima, vira peça"""
    n, m = g.shape[:2]
    pp = g.reshape(-1, 3); t = []; q = []
    for j in range(n - 1):
        for i in range(m - 1):
            A, B = j * m + i, (j + 1) * m + i
            if not vale(pp[[A, B, A + 1, B + 1]].mean(0)):
                continue
            t += [(A, A + 1, B), (A + 1, B + 1, B)]
    qq = np.stack([np.broadcast_to(u, (n, m)), np.broadcast_to(v if np.ndim(v) == 2 else np.asarray(v)[:, None], (n, m))], -1).reshape(-1, 2)
    t = np.array(t)
    w = np.zeros((len(pp), W0.shape[1])); w[:, osso['Hips']] = 1
    return peca(t, qq[t], r, pos=pp, pes=w)


def saia(a, seg, r, y0, sub, vale=lambda c: True):
    g = anel_de(a, seg, 5)
    # duas colunas onde havia uma (a prega continua reta de lado a lado)
    c = np.arange(0, seg + 1e-6, 1 / sub); i0 = np.minimum(c.astype(int), seg - 1); f = (c - i0)[None, :, None]
    g = g[:, i0] * (1 - f) + g[:, i0 + 1] * f
    linhas = [None] + [y for y in sorted(YA + ([0.36] if a == 24 else [])) if y > g[0, :, 1].max() + 0.03]
    out = []; vs = []
    for y in linhas:
        if y is None:
            out.append(g[0]); continue
        L = np.zeros((g.shape[1], 3))
        for i in range(g.shape[1]):
            for k in range(3):
                L[i, k] = np.interp(y, g[:, i, 1], g[:, i, k])
        out.append(L)
    out = np.array(out)
    v = 1 - np.clip((out[..., 1] - y0) / (1.02 - y0), 0, 1)
    v[0] = 1
    return tece(out, c / seg, v, r, vale)


# (do joelho para cima, a túnica só existe onde a abertura do casaco a mostra, e um palmo para cada lado: pano que ninguém vê não tem como atravessar)
conta['tunica'] = saia(24, 20, R_TUN, 0.03, 2, lambda c: c[1] < 0.36 or abs(np.degrees(np.arctan2(c[0], c[2]))) < 24 + np.interp(c[1], [0.33, 0.42, 0.62, 0.84, 1.02], [42, 35, 28, 20, 13]))
conta['casaco'] = saia(184, 18, R_CAS, 0.27, 2)
conta['corpo'] = peca(*aneis(790, 14, 5, [1, 1 - 0.16 / 0.5, 1 - 0.29 / 0.5, 1 - 0.41 / 0.5, 0]), R_COR)
conta['capa'] = peca(*aneis(906, 16, 4, [1, 0.84, 0.42, 0]), R_CAP, 1)
conta['gola'] = peca(*aneis(1002, 12, 4), R_GOL, 1) + peca(*aneis(1074, 12, 4), R_GOL, 1)


def estola_uv(a, n_, r, sinal, sub):
    t = np.arange(a * 3, (a + n_) * 3).reshape(-1, 3)
    p = P0[t]
    y0, y1 = p[..., 1].min(), p[..., 1].max(); wmax = np.abs(p[..., 0]).max()
    q = np.stack([(sinal * p[..., 0] + wmax) / (2 * wmax), 1 - (p[..., 1] - y0) / (y1 - y0)], -1)
    return peca(t, q, r, sub, 0.0)




def estola_baixo(a, n_, sinal):
    p = P0[np.arange(a * 3, (a + n_) * 3)]
    w = np.abs(p[:, 0]).max(); y1 = p[:, 1].max(); y0 = p[:, 1].min(); L = y1 - y0
    z = lambda y: np.interp(y, *[np.array(q) for q in zip(*sorted({(round(float(a_[1]), 3), float(a_[2])) for a_ in p}))])
    # a ponta, coluna por coluna (o recorte de `stolePiece`, scribe.ts)
    xs = np.array([-1, -0.45, 0, 0.35, 1]) * w; ponta = y0 + np.array([0.08, 0.05, 0, 0.03, 0.07]) * (L / (0.62 if sinal > 0 else 0.72))
    if sinal < 0:
        xs, ponta = -xs, ponta
        xs, ponta = xs[::-1], ponta[::-1]
    ys = [y for y in YA[::-1] if y > ponta.max() + 0.03 and y < y1 - 0.02] + [y1]
    g = [np.stack([xs, ponta, z(ponta)], 1)] + [np.stack([xs, np.full(5, y), np.full(5, z(y))], 1) for y in ys]
    g = np.array(g)
    if sinal < 0:
        g = g[:, ::-1]
    u = (sinal * g[0, :, 0] + w) / (2 * w)
    return tece(g, u, 1 - (g[..., 1] - y0) / L, R_EST)


conta['estola'] = estola_baixo(328, 5, 1) + estola_baixo(333, 5, -1) + estola_uv(902, 2, R_ESU, 1, 1) + estola_uv(904, 2, R_ESU, -1, 1)
# o capuz: quatro faixas (debrum → aba → volume → nuca) e o leque de trás
FX = [0, 0.33, 0.58, 0.82, 1.0]
uv = []
for j in range(3):
    for i in range(12):
        q = lambda ii, jj: (ii / 12, FX[jj])
        uv += [[q(i, j), q(i + 1, j), q(i, j + 1)], [q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]]
for i in range(12):
    uv.append([(i / 12, FX[3]), ((i + 1) / 12, FX[3]), ((i + 0.5) / 12, 1.0)])
conta['capuz'] = peca(np.arange(1146 * 3, 1230 * 3).reshape(-1, 3), uv, R_CPZ, 1, 0.55)
fx1 = []
for i in range(12):
    fx1 += [[(i / 12, 0), ((i + 1) / 12, 0), (i / 12, 1)], [((i + 1) / 12, 0), ((i + 1) / 12, 1), (i / 12, 1)]]
conta['debrum'] = peca(np.arange(1230 * 3, 1254 * 3).reshape(-1, 3), fx1, R_DEB, 1, 0.55)
conta['debrum'] += peca(np.arange(1254 * 3, 1278 * 3).reshape(-1, 3), [[(u_, 1 - v_) for u_, v_ in t] for t in fx1], R_DE2, 1, 0.55)
PV = P0.copy()
tv = np.arange(1278 * 3, 1290 * 3).reshape(-1, 3)
cen = PV[tv].reshape(-1, 3); ch = np.round(cen / 4e-4).astype(int)
_, iv, nv_ = np.unique(ch, axis=0, return_inverse=True, return_counts=True)
fundo = [t[a] for t in tv for a in range(3)]
c3 = tv[:, 2]  # (o meio do leque é sempre o 3º canto)
PV[c3, 2] -= 0.09  # o fundo do capuz recua: há espaço lá dentro
conta['fundo'] = peca(tv, [[(i / 12, 0), ((i + 1) / 12, 0), ((i + 0.5) / 12, 1)] for i in range(12)], R_VAZ, 1, 0.0, pos=PV)


def cilindro(a, seg, r, sub):
    uv = []
    for i in range(seg):
        A, B, C, D = (i / seg, 0), (i / seg, 1), ((i + 1) / seg, 1), ((i + 1) / seg, 0)
        uv += [[A, B, D], [B, C, D]]
    return peca(np.arange(a * 3, (a + 2 * seg) * 3).reshape(-1, 3), uv, r, sub, 0.6)


SM = [0.16, 0.265, 0.35, 0.44, 0.53]


def manga(base):
    """a manga em sino, com as linhas do pano: 20 colunas em volta do eixo do braço, do cotovelo à boca (o raio é o de antes)"""
    sb = P0[np.arange(base * 3, (base + 18) * 3)]; mg = P0[np.arange((base + 18) * 3, (base + 38) * 3)]
    D = mg.mean(0) - sb.mean(0); D /= np.linalg.norm(D)
    t_ = (sb - sb.mean(0)) @ D; O = sb[t_ < t_.min() + 0.02].mean(0)
    tm = (mg - O) @ D; B_ = mg[tm > tm.max() - 0.03].mean(0); D = B_ - O; D /= np.linalg.norm(D)
    E1 = np.array([0, 0, 1.0]); E1 -= D * (E1 @ D); E1 /= np.linalg.norm(E1); E2 = np.cross(D, E1)
    tm = (mg - O) @ D; rr = np.linalg.norm(mg - O - tm[:, None] * D, axis=1)
    s0, s1 = tm.min(), tm.max(); r0, r1 = rr[tm < s0 + 0.03].mean(), rr[tm > s1 - 0.03].mean()
    # (o sentido da volta é o da malha de antes, para o molde não sair espelhado)
    tr = np.arange((base + 18) * 3, (base + 18) * 3 + 3); ang = np.arctan2((P0[tr] - O) @ E2, (P0[tr] - O) @ E1); passo_ = np.angle(np.exp(1j * (ang[2] - ang[0])))
    a0 = ang[0]; sg = 1 if passo_ > 0 else -1
    N = 20; g = []; ss = [s for s in SM if s0 - 0.01 < s < s1 - 0.02]; ss = [s0] + [s for s in ss if s > s0 + 0.03] + [s1]
    for s in ss[::-1]:
        r = r0 + (r1 - r0) * (s - s0) / (s1 - s0)
        a = a0 + sg * np.arange(N + 1) / N * TAU
        g.append(O + D * s + np.cos(a)[:, None] * E1 * r + np.sin(a)[:, None] * E2 * r)
    g = np.array(g); v = [(s - s0) / (s1 - s0) for s in ss[::-1]]
    # o lado de fora para fora
    fn = np.cross(g[0, 1] - g[0, 0], g[1, 0] - g[0, 0])
    u = np.arange(N + 1) / N
    if fn @ (g[0, 0] - O - D * s1) < 0:
        g = g[:, ::-1]; u = u[::-1]
    return tece(g, u, v, R_MAN)


LUZ = np.array([-0.42, 0.78, 0.46]); LUZ /= np.linalg.norm(LUZ)
for lado, base in (('Left', 1290), ('Right', 1546)):
    conta['manga'] = conta.get('manga', 0) + cilindro(base, 9, R_SOB, 1) + manga(base)
    ombro = P0[np.arange(base * 3, (base + 18) * 3)].mean(0)
    boca = P0[np.arange((base + 38) * 3, (base + 48) * 3)].mean(0)
    eixo = (boca - ombro) / np.linalg.norm(boca - ombro)  # (por dentro da manga só se vê o avesso dela, escuro: PANO_LUZ, scribeRig.ts)
    # A MÃO: a mesma luva; cada dedo inteiro na sua corrente (antes a mão esquerda quase não dobrava e as falanges da direita se misturavam), o
    # punho some dentro da manga, e cinco tons pelo lado de cada face (o dorso claro, a palma escura, as pontas gastas)
    I = osso[lado + 'Hand']; d1, d2 = osso[lado + 'HandIndex1'], osso[lado + 'HandIndex2']
    WM = W0.copy(); PM = P0.copy()
    ini = base + 48  # punho 28, palma 12, 4 × (nó 12 + falange 12 + falange 12), polegar 12 + 12
    peso = np.zeros((1802, 3))
    peso[ini:ini + 40] = (1, 0, 0)
    for f in range(4):
        q0 = ini + 40 + f * 36
        fk = (0.82, 0.94, 1.0, 1.0)[f]
        peso[q0:q0 + 12] = (0.7, 0.3, 0)
        peso[q0 + 12:q0 + 24] = (1 - fk, fk, 0)
        peso[q0 + 24:q0 + 36] = (1 - fk, 0, fk)
    peso[ini + 184:ini + 208] = (1, 0, 0)
    for tr in range(ini, ini + 208):
        for v3 in range(tr * 3, tr * 3 + 3):
            WM[v3] = 0
            WM[v3, I], WM[v3, d1], WM[v3, d2] = peso[tr]
    pun = np.arange(ini * 3, (ini + 28) * 3)
    al = (PM[pun] - PM[pun].mean(0)) @ eixo
    PM[pun[al < 0]] -= eixo * 0.05
    tm = np.arange(ini * 3, (ini + 208) * 3).reshape(-1, 3)
    fn = np.cross(PM[tm[:, 1]] - PM[tm[:, 0]], PM[tm[:, 2]] - PM[tm[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1), 1e-12)[:, None]
    dorso = -fn[:, 2]  # (na pose de ligação a palma olha para a frente)
    cima = fn @ np.array([(-1 if lado == 'Right' else 1) * 0.7, 0.7, 0])
    tom = np.clip(np.round(2.0 + 1.1 * dorso + 0.7 * cima), 0, 4).astype(int)
    tom[:28] = np.minimum(tom[:28], 1)
    for f in range(4):
        q0 = 40 + f * 36
        tom[q0:q0 + 12] = np.minimum(3, tom[q0:q0 + 12] + 1)  # o nó do dedo, gasto
        tom[q0 + 12:q0 + 36] = np.minimum(3, tom[q0 + 12:q0 + 36])
    uvm = [[((t_ * 4 + 2) / 48, 0.5)] * 3 for t_ in tom]
    conta['mao'] = conta.get('mao', 0) + peca(tm, uvm, R_CHA, pos=PM, pes=WM, liso=False)
# os sapatos: duros no osso do pé
for lado, base in (('Left', 0), ('Right', 12)):
    WM = W0.copy(); t = np.arange(base * 3, (base + 12) * 3).reshape(-1, 3)
    WM[t.ravel()] = 0; WM[t.ravel(), osso[lado + 'Foot']] = 1
    fn = np.cross(P0[t[:, 1]] - P0[t[:, 0]], P0[t[:, 2]] - P0[t[:, 0]])
    cima = fn[:, 1] > np.abs(fn[:, 0]) + np.abs(fn[:, 2])
    conta['sapato'] = conta.get('sapato', 0) + peca(t, [[(((SAPATO2 if c_ else SAPATO) * 4 + 2) / 48, 0.5)] * 3 for c_ in cima], R_CHA, pes=WM, liso=False)
# as duas voltas de corda, refeitas com menos faces (eram 440 triângulos), e o nó
for a in (338, 558):
    t = np.arange(a * 3, (a + 220) * 3); p = P0[t]
    y = p[:, 1].mean(); th = np.arctan2(p[:, 0], p[:, 2]); rr = np.hypot(p[:, 0], p[:, 2])
    seg, S = 22, 4
    np_, nw, nq, nt = [], [], [], []
    for i in range(seg + 1):
        a0 = TAU * i / seg - np.pi
        perto = np.abs(np.arctan2(np.sin(th - a0), np.cos(th - a0))) < 0.16
        rm = (rr[perto].min() + rr[perto].max()) / 2; ym = p[perto, 1].mean(); w_ = W0[t][perto].mean(0)
        for s_ in range(S + 1):
            f = TAU * s_ / S + np.pi / 4
            np_.append((np.sin(a0) * (rm + 0.021 * np.cos(f)), ym + 0.021 * np.sin(f), np.cos(a0) * (rm + 0.021 * np.cos(f)))); nw.append(w_); nq.append((i / seg, s_ / S))
    for i in range(seg):
        for s_ in range(S):
            a1 = i * (S + 1) + s_; b1 = a1 + S + 1
            nt += [(a1, b1, a1 + 1), (b1, b1 + 1, a1 + 1)]
    np_ = np.array(np_); nt = np.array(nt); nq = np.array(nq)
    f0 = np.cross(np_[nt[0, 1]] - np_[nt[0, 0]], np_[nt[0, 2]] - np_[nt[0, 0]]); cc = np_[nt[0]].mean(0); ax = np.array([0, y, 0]); rad = cc * [1, 0, 1] / np.linalg.norm(cc * [1, 0, 1]) * 0.293 + ax
    if f0 @ (cc - rad) < 0:
        nt = nt[:, ::-1]
    conta['corda'] = conta.get('corda', 0) + peca(nt, nq[nt], R_COD, pos=np_, pes=np.array(nw))
t = np.arange(778 * 3, 790 * 3).reshape(-1, 3)
conta['corda'] += peca(t, [[((0.1 + 0.02 * (k_ % 3)), 0.2), (0.13, 0.8), (0.16, 0.3)] for k_ in range(12)], R_COD, liso=False)

# ══ a malha de saída ══
pos = np.array([v[0] for v in VERT]); pes = np.array([v[1] for v in VERT]); uvf = np.array([v[2] for v in VERT]); nor = np.array([v[3] for v in VERT]); tri = np.array(TRI)

# ══ O PANO DE VERDADE (22/12, `src/scene/scribePano.ts`): a túnica, o casaco, a estola, a capa e as mangas não vão mais com ossos: são panos
# simulados, e aqui cada ponto deles diz em que lugar do seu pano mora (`_PANO` = peça, em volta, ao longo). O resto do tronco (o peito do
# casaco, a estola de cima, a gola, a beira de baixo do capuz) passa a dobrar JUNTO, com os mesmos pesos na mesma altura: camadas que se dobram
# iguais não se cruzam ══
px_ = uvf * [LW, LH]
MOLDE = {'tunica': R_TUN, 'casaco': R_CAS, 'corpo': R_COR, 'capa': R_CAP, 'gola': R_GOL, 'capuz': R_CPZ, 'debrum': R_DEB, 'debrum2': R_DE2, 'fundo': R_VAZ, 'manga': R_MAN, 'sob': R_SOB, 'fundo_manga': R_VZM, 'estola': R_EST, 'estola_cima': R_ESU}
eh = {n: (px_[:, 0] >= r[0]) & (px_[:, 0] <= r[0] + r[2]) & (px_[:, 1] >= r[1]) & (px_[:, 1] <= r[1] + r[3]) for n, r in MOLDE.items()}
molde = lambda n: (px_[eh[n]] - np.array(MOLDE[n][:2]) - 0.5) / (np.array(MOLDE[n][2:]) - 1)
trde = lambda n: tri[eh[n][tri[:, 0]]]


def altura(ts, x, z):
    """a altura de uma superfície em cima do ponto (x, z), ou −1 se ela não passa ali"""
    a, b, c = pos[ts[:, 0]], pos[ts[:, 1]], pos[ts[:, 2]]
    d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2])
    d = np.where(np.abs(d) < 1e-9, 1e-9, d)
    u = ((b[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (z - c[:, 2])) / d
    v = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / d
    w = 1 - u - v
    ok = (u >= -1e-4) & (v >= -1e-4) & (w >= -1e-4)
    return (u * a[:, 1] + v * b[:, 1] + w * c[:, 1])[ok].max() if ok.any() else -1.0


# (a volta de cima da gola abraça a beira do capuz: um dedo mais alta e mais aberta)
g_ = eh['gola']
q_ = np.hypot(pos[:, 0], pos[:, 2]); alto_ = g_ & (pos[:, 1] > 1.5) & (q_ < 0.24)
f_ = np.where(alto_, np.clip(0.235 / np.maximum(q_, 1e-3), 1, 1.6), 1)
pos[:, 0] *= f_; pos[:, 2] *= f_; pos[alto_, 1] += 0.02
# a gola assenta EM CIMA da capa, e o capuz em cima da gola (antes a beira de baixo de cada um entrava um palmo dentro do outro: por fora não se
# via, mas cada giro da cabeça mostrava a emenda andando)
c_ = pos[eh['capa']]
for i in np.where(eh['gola'])[0]:
    x, y, z = pos[i]
    h_ = altura(trde('capa'), x, z)
    if h_ < 0 and np.hypot(x, z) < 0.26:  # (no vão do pescoço: por cima da beira da capa)
        h_ = c_[:, 1].max()
    pos[i, 1] = max(y, h_ + 0.018)
# (a estola um dedo mais para fora, e a sobremanga mais justa embaixo da capa: a boca dela fica igual)
m_ = eh['estola']
pos[m_, 2] += np.sign(pos[m_, 2]) * 0.008
g_ = pos[eh['gola']]
beico = lambda x, z: (lambda d: g_[d < 0.35][:, 1].max())(np.abs(np.arctan2(np.sin(np.arctan2(g_[:, 0], g_[:, 2]) - np.arctan2(x, z)), np.cos(np.arctan2(g_[:, 0], g_[:, 2]) - np.arctan2(x, z)))))
baixo = np.concatenate([trde('gola'), trde('capa')])
cabeca = eh['capuz'] | eh['debrum'] | eh['debrum2'] | eh['fundo']
for i in np.where(cabeca)[0]:
    x, y, z = pos[i]
    if y < 1.6:
        h_ = altura(baixo, x, z) + 0.008
        if np.hypot(x, z) < 0.27:
            h_ = max(h_, beico(x, z) + 0.008)
        pos[i, 1] = max(y, h_)
# (e as arestas dele também passam por cima: entre dois pontos a gola podia furar)
tc_ = tri[cabeca[tri[:, 0]]]
ar_ = np.unique(np.sort(np.concatenate([tc_[:, [0, 1]], tc_[:, [1, 2]], tc_[:, [2, 0]]]), 1), axis=0)
ar_ = ar_[(pos[ar_[:, 0], 1] < 1.66) & (pos[ar_[:, 1], 1] < 1.66)]
for a_, b_ in ar_:
    falta = 0
    for k_ in np.arange(0.03, 0.98, 0.04):
        q_ = pos[a_] * (1 - k_) + pos[b_] * k_
        h_ = altura(baixo, q_[0], q_[2])
        if h_ > 0:
            falta = max(falta, h_ + 0.006 - q_[1])
    if falta > 0:
        for i in (a_, b_):  # (os pontos repetidos nas costuras sobem juntos)
            pos[np.linalg.norm(pos - pos[i], axis=1) < 1e-4, 1] += falta


def tronco(y):
    """os pesos do tronco, só pela altura"""
    w = np.zeros((len(y), len(OSSOS)))
    alt = [0.99, 1.09, 1.2, 1.31]; os_ = ['Hips', 'Spine', 'Spine1', 'Spine2']
    for k in range(4):
        sobe = np.ones(len(y)) if k == 0 else sst(alt[k - 1], alt[k], y)
        desce = np.zeros(len(y)) if k == 3 else sst(alt[k], alt[k + 1], y)
        w[:, osso[os_[k]]] = sobe * (1 - desce)
    return w


def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


for n in ('corpo', 'estola_cima'):
    pes[eh[n]] = tronco(pos[eh[n], 1])
pes[eh['gola']] = tronco(np.full(eh['gola'].sum(), 1.5))
m_ = eh['estola_cima']
pos[m_, 2] += np.sign(pos[m_, 2]) * 0.008
# (o capuz: a beira fica com a gola, a cabeça leva o resto; o bico continua nas duas molas dele)
bico = pes[:, osso['pano_capuz_1']] + pes[:, osso['pano_capuz_2']]
k_ = sst(1.56, 1.8, pos[:, 1])[:, None]
cab = pes.copy()
for j_, o_ in enumerate(OSSOS):
    if o_ not in ('Head', 'pano_capuz_1', 'pano_capuz_2'):
        cab[:, osso['Head']] += cab[:, j_]; cab[:, j_] = 0
pes[cabeca] = (tronco(np.full(len(pos), 1.5)) * (1 - k_) + cab * k_)[cabeca]

PANO = np.zeros((len(pos), 3), np.float32)
for n, k in (('tunica', 1), ('casaco', 2), ('estola', 3)):
    PANO[eh[n], 0] = k
PANO[eh['capa'], 0] = 4
# (a gola deita na capa: se o ombro levanta a capa, a gola sobe com ela)
m_ = eh['gola']
PANO[m_, 0] = 9; PANO[m_, 1] = np.arctan2(pos[m_, 0], pos[m_, 2]) / TAU; PANO[m_, 2] = np.hypot(pos[m_, 0], pos[m_, 2])
PANO[eh['capa'], 1:] = molde('capa')
# (e a beira do capuz com a gola: `k_` é o quanto cada ponto já é da cabeça)
m_ = cabeca & (k_[:, 0] < 0.999)
PANO[m_, 0] = 10; PANO[m_, 1] = np.arctan2(pos[m_, 0], pos[m_, 2]) / TAU; PANO[m_, 2] = np.hypot(pos[m_, 0], pos[m_, 2])
BRACO = {}
for lado, base, k in (('L', 1290, 5), ('R', 1546, 6)):
    sb = P0[np.arange(base * 3, (base + 18) * 3)]; mg = P0[np.arange((base + 18) * 3, (base + 38) * 3)]
    D = mg.mean(0) - sb.mean(0); D /= np.linalg.norm(D)
    t_ = (sb - sb.mean(0)) @ D
    O = sb[t_ < t_.min() + 0.02].mean(0)
    # (o eixo passa pelo meio da boca da manga)
    tm_ = (mg - O) @ D; B_ = mg[tm_ > tm_.max() - 0.03].mean(0)
    D = B_ - O; D /= np.linalg.norm(D)
    E1 = np.array([0, 0, 1.0]); E1 -= D * (E1 @ D); E1 /= np.linalg.norm(E1); E2 = np.cross(D, E1)
    BRACO[lado] = [[round(float(v), 5) for v in q] for q in (O, D, E1, E2)]
    m_ = eh['sob'] & ((pos[:, 0] > 0) == (lado == 'L'))
    q = pos[m_] - O; s_ = q @ D; rd = q - s_[:, None] * D
    pos[m_] = O + s_[:, None] * D + rd * np.interp(s_, [0, 0.1, 0.19], [0.5, 0.68, 1.0])[:, None]
    m_ = (eh['manga'] | eh['sob']) & ((pos[:, 0] > 0) == (lado == 'L'))
    q = pos[m_] - O
    PANO[m_, 0] = k; PANO[m_, 1] = np.arctan2(q @ E2, q @ E1) / TAU; PANO[m_, 2] = q @ D
    print('braço', lado, BRACO[lado][:2], 'manga até', round(float(PANO[PANO[:, 0] == k, 2].max()), 3))
# a CAMADA de cada ponto (em centímetros): quanto a peça de fora vale mais que a de dentro na hora de decidir quem aparece
CAMADA = np.zeros(len(pos), np.float32)
for n, k in {'casaco': 3, 'corpo': 2, 'estola_cima': 3, 'estola': 4.2, 'sob': 3.5, 'capa': 5.5, 'gola': 6.5, 'capuz': 7.5, 'debrum': 7.5, 'debrum2': 7.5}.items():
    CAMADA[eh[n]] = k
CAMADA[(px_[:, 0] >= R_COD[0]) & (px_[:, 0] <= R_COD[0] + R_COD[2]) & (px_[:, 1] >= R_COD[1]) & (px_[:, 1] <= R_COD[1] + R_COD[3])] = 3.6
m_ = eh['manga']; CAMADA[m_] = np.interp(PANO[m_, 2], [0.3, 0.42], [2, 4.6])  # (o antebraço passa na frente da capa; o ombro, embaixo dela)
m_ = pes[:, [osso[l + h] for l in ('Left', 'Right') for h in ('Hand', 'HandIndex1', 'HandIndex2')]].sum(1) > 0.5
CAMADA[m_ & (PANO[:, 0] == 0)] = -4  # (as mãos: 4, menos quando seguram ou mostram o dado)
# (o pano na frente da lista: só esse pedaço da malha é refeito a cada quadro)
ord_ = np.argsort(PANO[:, 0] == 0, kind='stable')
inv_ = np.empty(len(ord_), int); inv_[ord_] = np.arange(len(ord_))
pos, pes, uvf, nor, PANO, tri = pos[ord_], pes[ord_], uvf[ord_], nor[ord_], PANO[ord_], inv_[tri]
CAMADA = CAMADA[ord_]
NPANO = int((PANO[:, 0] > 0).sum())
pes[:NPANO] = 0; pes[:NPANO, osso['Hips']] = 1  # (só para o caso de a simulação não estar ligada)
fn_ = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]); vira_ = (fn_ * nor[tri].sum(1)).sum(1) < 0
print('faces viradas do avesso', {n: f'{int(vira_[eh[n][ord_][tri[:, 0]]].sum())}/{int(eh[n][ord_][tri[:, 0]].sum())}' for n in MOLDE})
MI = np.linalg.inv(MB)
pq = (np.c_[pos, np.ones(len(pos))] @ MI.T)[:, :3]
nq = nor @ np.linalg.inv(MI[:3, :3]); nq /= np.linalg.norm(nq, axis=1)[:, None]
print('triângulos', conta, 'soma', len(tri), '· vértices', len(pos), '(eram 1802 e 5406) · do pano', NPANO)
assert np.abs(pq).max() <= 1


def quatro(w):
    ix = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, ix, 1); v /= v.sum(1)[:, None]
    q = np.floor(v * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    ix = np.where(q > 0, ix, 0)
    return ix.astype(np.uint8), q.astype(np.uint8)


# ── a chave: a mesma malha, com o ouro da paleta (o tom de cada face é o que ela tinha) ──
def png_rgb(b):
    p_ = 8; dados = b''
    while p_ < len(b):
        n_, t_ = struct.unpack('>I4s', b[p_:p_ + 8]); d_ = b[p_ + 8:p_ + 8 + n_]
        if t_ == b'IHDR':
            W_, H_, bd, ct = struct.unpack('>IIBB', d_[:10])
        elif t_ == b'PLTE':
            pal = np.frombuffer(d_, np.uint8).reshape(-1, 3)
        elif t_ == b'IDAT':
            dados += d_
        p_ += 12 + n_
    ch_ = {0: 1, 2: 3, 3: 1, 6: 4}[ct]; r_ = zlib.decompress(dados); st = (W_ * ch_ * bd + 7) // 8; bpp = max(1, ch_ * bd // 8)
    ant = np.zeros(st, np.uint8); L = []
    for y in range(H_):
        f = r_[y * (st + 1)]; l = bytearray(r_[y * (st + 1) + 1:(y + 1) * (st + 1)])
        if f == 2:
            l = bytearray((np.frombuffer(bytes(l), np.uint8) + ant).astype(np.uint8).tobytes())
        elif f:
            a = ant.tolist()
            for x in range(st):
                e = l[x - bpp] if x >= bpp else 0; c_ = a[x - bpp] if x >= bpp else 0
                if f == 1: k_ = e
                elif f == 3: k_ = (e + a[x]) >> 1
                else:
                    pp = e + a[x] - c_; pa, pb, pc = abs(pp - e), abs(pp - a[x]), abs(pp - c_); k_ = e if pa <= pb and pa <= pc else (a[x] if pb <= pc else c_)
                l[x] = (l[x] + k_) & 255
        ant = np.frombuffer(bytes(l), np.uint8); L.append(ant)
    A_ = np.array(L)
    if ct == 3:
        if bd < 8:
            A_ = np.unpackbits(A_, axis=1).reshape(H_, -1, bd) @ (1 << np.arange(bd)[::-1])
        return pal[A_[:, :W_]]
    return A_.reshape(H_, W_, ch_)[..., :3]


bv = G['bufferViews'][G['images'][0]['bufferView']]
velha = png_rgb(BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
pk, PK, WK, UK, _n, MK = malha('Chave')
ik = acc(pk['indices']).ravel().reshape(-1, 3)
cu = UK[ik].mean(1)
lum = velha[np.clip((cu[:, 1] * 1024).astype(int), 0, 1023), np.clip((cu[:, 0] * 1024).astype(int), 0, 1023)].astype(float).mean(1)
tk = np.clip(np.round(1 + 3 * (lum - lum.min()) / max(1, np.ptp(lum))), 1, 4).astype(int)
uk = np.zeros((len(PK), 2))
for t_, q in zip(tk, ik):
    uk[q] = ((R_CHA[0] + (OURO0 + t_) * 4 + 2) / LW, (R_CHA[1] + 6) / LH)

# ══ escrever ══
saida = bytearray(); BV = []; AC = []


def guarda(arr, alvo=None, **extra):
    while len(saida) % 4:
        saida.append(0)
    b = arr.tobytes()
    BV.append({'buffer': 0, 'byteOffset': len(saida), 'byteLength': len(b), **({'target': alvo} if alvo else {}), **({'byteStride': extra.pop('passo')} if 'passo' in extra else {})})
    saida.extend(b)
    AC.append({'bufferView': len(BV) - 1, **extra})
    return len(AC) - 1


tipo = {v: k for k, v in CT.items()}


def cheio(a, n_):  # (os atributos andam em múltiplos de 4 bytes)
    f = np.zeros((len(a), n_), a.dtype); f[:, :a.shape[1]] = a
    return f


def grava_malha(p_, n_, u_, j_, w_, t_, pano=None, camada=None):
    I16 = lambda x: np.round(np.clip(x, -1, 1) * 32767).astype(np.int16)
    p4 = I16(p_)
    at = {
        'POSITION': guarda(cheio(p4, 4), 34962, passo=8, componentType=5122, count=len(p_), type='VEC3', normalized=True, min=p4.min(0).tolist(), max=p4.max(0).tolist()),
        'NORMAL': guarda(cheio(np.round(np.clip(n_, -1, 1) * 127).astype(np.int8), 4), 34962, passo=4, componentType=5120, count=len(p_), type='VEC3', normalized=True),
        'TEXCOORD_0': guarda(np.round(u_ * 65535).astype(np.uint16), 34962, passo=4, componentType=5123, count=len(p_), type='VEC2', normalized=True),
        'JOINTS_0': guarda(j_, 34962, passo=4, componentType=5121, count=len(p_), type='VEC4'),
        'WEIGHTS_0': guarda(w_, 34962, passo=4, componentType=5121, count=len(p_), type='VEC4', normalized=True),
    }
    if pano is not None:
        at['_PANO'] = guarda(pano.astype(np.float32), 34962, passo=12, componentType=5126, count=len(p_), type='VEC3')
    if camada is not None:
        at['_CAMADA'] = guarda(camada.astype(np.float32), 34962, componentType=5126, count=len(p_), type='SCALAR')
    return at, guarda(t_.ravel().astype(np.uint16), 34963, componentType=5123, count=t_.size, type='SCALAR')


def copia(i):
    a = G['accessors'][i]
    c_ = acc(i, True)
    e = {k: a[k] for k in ('componentType', 'count', 'type', 'normalized', 'min', 'max') if k in a}
    return guarda(np.ascontiguousarray(c_), **e)


def png(rgba):
    H_, W_ = rgba.shape[:2]
    cr = b''.join(b'\0' + rgba[y].tobytes() for y in range(H_))
    f = lambda t_, d_: struct.pack('>I', len(d_)) + t_ + d_ + struct.pack('>I', zlib.crc32(t_ + d_))
    return b'\x89PNG\r\n\x1a\n' + f(b'IHDR', struct.pack('>IIBBBBB', W_, H_, 8, 6, 0, 0, 0)) + f(b'IDAT', zlib.compress(cr, 9)) + f(b'IEND', b'')


SAI_J = lambda mi: [k for k, j_ in enumerate(G['skins'][[n for n in G['nodes'] if n.get('mesh') == mi][0]['skin']]['joints']) if not (G['nodes'][j_]['name'].startswith('pano_') and not G['nodes'][j_]['name'].startswith(('pano_capuz', 'pano_chave')))]
for mi_, m in enumerate(G['meshes']):
    p = m['primitives'][0]
    novo_ = np.zeros(256, np.uint8); novo_[SAI_J(mi_)] = np.arange(len(SAI_J(mi_)))
    if m['name'] == 'Mesh_0':
        j4, w4 = quatro(pes)
        p['attributes'], p['indices'] = grava_malha(pq, nq, uvf, novo_[j4], w4, tri, PANO, CAMADA)
        m['extras'] = {'braco': BRACO, 'nPano': NPANO}
    else:
        A = {a: acc(v_) for a, v_ in pk['attributes'].items()}
        p['attributes'], p['indices'] = grava_malha(A['POSITION'], A['NORMAL'], uk, novo_[acc(pk['attributes']['JOINTS_0'], True)], acc(pk['attributes']['WEIGHTS_0'], True), ik)
# os ossos de pano que saíram (a barra, a capa, as mangas, a estola): só ficam o bico do capuz e o pêndulo da chave
sai = {i for i, n in enumerate(G['nodes']) if n['name'].startswith('pano_') and not n['name'].startswith(('pano_capuz', 'pano_chave'))}
for n in G['nodes']:
    if 'children' in n:
        n['children'] = [c for c in n['children'] if c not in sai]
        if not n['children']:
            del n['children']
for s_ in G['skins']:
    fica_ = [k for k, j_ in enumerate(s_['joints']) if j_ not in sai]
    s_['joints'] = [s_['joints'][k] for k in fica_]
    s_['inverseBindMatrices'] = guarda(np.ascontiguousarray(acc(s_['inverseBindMatrices'], True)[fica_]), componentType=5126, count=len(fica_), type='MAT4')
for an in G['animations']:
    fica = []
    for c_ in an['channels']:
        no = G['nodes'][c_['target']['node']]['name']
        cam = c_['target']['path']
        if 'pano_' in no or cam == 'scale' or (cam == 'translation' and not no.endswith('Hips')):
            continue  # (os ossos de pano são molas; o tamanho dos ossos não muda)
        fica.append(c_)
    novos = []; feito = {}
    for c_ in fica:
        s_ = an['samplers'][c_['sampler']]
        inp = feito.setdefault(s_['input'], None) or copia(s_['input']); feito[s_['input']] = inp
        novos.append({**s_, 'input': inp, 'output': copia(s_['output'])}); c_['sampler'] = len(novos) - 1
    an['channels'], an['samplers'] = fica, novos
rgba = np.dstack([np.round(cor), np.round(inc)]).clip(0, 255).astype(np.uint8)
b = png(rgba)
while len(saida) % 4:
    saida.append(0)
BV.append({'buffer': 0, 'byteOffset': len(saida), 'byteLength': len(b)}); saida.extend(b)
G['images'] = [{'name': 'escrivao_moldes', 'mimeType': 'image/png', 'bufferView': len(BV) - 1}]
G['bufferViews'], G['accessors'] = BV, AC
while len(saida) % 4:
    saida.append(0)
G['buffers'] = [{'byteLength': len(saida)}]
js = json.dumps(G, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
with open(SAI, 'wb') as f:
    f.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(saida)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(saida), b'BIN\0') + bytes(saida))
if '--folha' in sys.argv or os.environ.get('FOLHA'):
    open(os.environ.get('FOLHA', 'folha.png'), 'wb').write(png(np.dstack([rgba[..., :3], np.full((LH, LW), 255, np.uint8)])))
print('ok', os.path.getsize(SAI) // 1024, 'KB (era', os.path.getsize(ENTRA) // 1024, 'KB) · textura', len(b) // 1024, 'KB')
