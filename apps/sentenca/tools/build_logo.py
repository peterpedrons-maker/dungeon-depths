# O LOGO «SENTENÇA» em pixel, em pedra talhada (DESIGN.md §326; INTERFACE.md §7). Pedido do Pedro (28/12): as letras do jogo, grossas, só o nome.
# As formas são as da fonte do jogo (mdd-pixel) engrossadas: o T de pontas caídas, o N e o A em escada, os cantos em degrau.
# Tudo numa grade só, 1 pixel do logo = 1 pixel do jogo (a tela tem ~280 linhas): sem degradê automático, sem meio-tom, sem redimensionar.
# Três tamanhos, cada um DESENHADO no seu (nunca encolher o grande): grande (263x52), médio (176x36) e pequeno (89x19).
# Gera src/ui/logo.ts e os PNG de fundo transparente em loja/logo/ (o ícone do app é tools/build_app_icon.mjs).
# Rodar: python3 tools/build_logo.py
import os
import numpy as np
from PIL import Image

G={
'S':"""
.########.
##########
##########
###....###
###.......
#########.
##########
.#########
.......###
###....###
##########
##########
.########.""",
'E':"""
#########
#########
#########
###......
###......
#######..
#######..
#######..
###......
###......
#########
#########
#########""",
'N':"""
###....###
####...###
####...###
#####..###
#####..###
######.###
##########
###.######
###..#####
###..#####
###...####
###...####
###....###""",
'T':"""
###########
###########
###########
##..###..##
....###....
....###....
....###....
....###....
....###....
....###....
....###....
....###....
....###....""",
'C':"""
.########.
##########
##########
###....###
###.....##
###.......
###.......
###.......
###.....##
###....###
##########
##########
.########.
....####..
.....###..
....###...""",
'A':"""
....###....
...#####...
...#####...
..#######..
..###.###..
.####.####.
.###...###.
###########
###########
###########
###.....###
###.....###
###.....###"""}

AQUI = os.path.dirname(os.path.abspath(__file__))
# letra: (cor, nome) do pixel no logo.ts
CORES = {'t': '#fff0c4', 'o': '#efcd8c', 'e': '#ebe1cc', 'a': '#d0c6b3', 'b': '#b9afa3', 'd': '#918989', 'p': '#7a7278',
         '1': '#4b4653', '2': '#383440', '3': '#27242e', '#': '#07060b', 'f': '#554e58'}
# o gancho do Ç, à mão em cada tamanho: (de, até) em cada linha abaixo da letra
GANCHO = {3: [(12, 18), (12, 18), (12, 19), (13, 20), (12, 20), (9, 19), (9, 18)], 2: [(8, 12), (8, 12), (9, 13), (8, 13), (6, 12)], 1: [(4, 6), (4, 7), (3, 6)]}
GROSSURA = {3: 4, 2: 3, 1: 1}
# as rachaduras (só no grande): onde começam e o caminho (d desce, e/r desce para a esquerda/direita, E/R anda de lado)
FENDAS = [(32, 27, 'eEeddedd'), (94, 13, 'eEeddedrd'), (110, 27, 'RrRRrdr'), (197, 13, 'rRrddrdde'), (262, 32, 'eEedded')]


def grade():
    c = []
    for l in 'SENTENCA':
        g = [[x == '#' for x in r] for r in G[l].strip('\n').split('\n')]
        w = len(g[0])
        assert all(len(r) == w for r in g), l
        c += [np.array(g + [[False] * w] * (16 - len(g))), np.zeros((16, 1), bool)]
    return np.concatenate(c[:-1], 1)


def leva(m, dy, dx):
    r = np.zeros_like(m)
    H, W = m.shape
    r[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = m[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]
    return r


def faz(K):
    b = np.kron(grade(), np.ones((K, K), bool))
    m = np.zeros((b.shape[0] + 8, b.shape[1] + 4), bool)
    m[2:2 + b.shape[0], 2:2 + b.shape[1]] = b
    cx, pe = 2 + K * 65, 2 + K * 13
    m[pe:] = False
    for y, (a, z) in enumerate(GANCHO[K]):
        m[pe + y, cx + a:cx + z] = True
    o = np.full(m.shape, '.')
    Y, X = np.mgrid[0:m.shape[0], 0:m.shape[1]]
    # a pedra muda de tom numa linha quebrada, em blocos, como lascada
    q = np.array([0, 0, 0, 1, 1, 1, 1, 0, 0, -1, -1, -1, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 0])[X // 2 % 23]
    o[m] = 'a'
    o[m & (Y >= 1 + K * 8 + (q if K == 3 else 0))] = 'b'
    U, B, L, R = leva(m, 1, 0), leva(m, -1, 0), leva(m, 0, 1), leva(m, 0, -1)
    o[m & ~R] = 'd'
    o[m & ~L] = 'e'
    o[m & ~B] = 'p'
    if K > 1:
        o[m & U & ~leva(m, 2, 0)] = 'o'
    o[m & ~U] = 't'
    if K == 3:
        for x, y, cam in FENDAS:
            s = [(x, y)]
            for c in cam:
                x += {'d': 0, 'e': -1, 'r': 1, 'E': -1, 'R': 1}[c]
                y += {'d': 1, 'e': 1, 'r': 1, 'E': 0, 'R': 0}[c]
                s.append((x, y))
            for x, y in s:
                if m[y, x]:
                    o[y, x] = 'f'
            for x, y in s:
                if (x, y + 1) not in s and o[y + 1, x] in 'ab':
                    o[y + 1, x] = 'e'  # a beira de baixo da rachadura pega a luz
    # a grossura para baixo e o contorno
    F = GROSSURA[K]
    r = np.full(m.shape, '.')
    t = m.copy()
    f = r.copy()
    for k in range(F, 0, -1):
        s = leva(m, k, 0)
        f[s] = '1' if k == 1 else '3' if k == F else '2'
        t |= s
    v = t | leva(t, 1, 0) | leva(t, -1, 0) | leva(t, 0, 1) | leva(t, 0, -1)
    r[v] = '#'
    r[t] = f[t]
    r[m] = o[m]
    a = r != '.'
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    return [''.join(l) for l in r[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]]


def png(rows, k):
    a = np.zeros((len(rows), len(rows[0]), 4), np.uint8)
    for y, l in enumerate(rows):
        for x, c in enumerate(l):
            if c != '.':
                h = CORES[c]
                a[y, x] = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    i = Image.fromarray(a)
    return i.resize((i.width * k, i.height * k), Image.NEAREST)


if __name__ == '__main__':
    tam = {'LOGO': 3, 'LOGO_MEDIO': 2, 'LOGO_PEQUENO': 1}
    s = "// GERADO por tools/build_logo.py: o logo «SENTENÇA» em pedra talhada, pixel a pixel (DESIGN.md §326). Cada letra é uma cor de LOGO_CORES; '.' = vazio.\n"
    s += 'export const LOGO_CORES: Record<string, string> = {\n' + ''.join(f"  '{k}': '{v}',\n" for k, v in CORES.items()) + '};\n'
    pasta = os.path.join(AQUI, '..', 'loja', 'logo')
    os.makedirs(pasta, exist_ok=True)
    for nome, K in tam.items():
        rows = faz(K)
        s += f'export const {nome}: readonly string[] = [\n' + ''.join(f"  '{r}',\n" for r in rows) + '];\n'
        print(nome, len(rows[0]), 'x', len(rows))
        for k in {3: (1, 5), 2: (1, 2), 1: (1,)}[K]:
            png(rows, k).save(os.path.join(pasta, f'sentenca_{len(rows[0]) * k}.png'))
    open(os.path.join(AQUI, '..', 'src', 'ui', 'logo.ts'), 'w', encoding='utf-8').write(s)
