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
