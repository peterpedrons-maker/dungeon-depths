# A PLANTA DO CAPÍTULO 2 (PROPOSTA para o Pedro aprovar; docs/cap2/planta.md). Desenha o capítulo 2 junto com o 1, nos quatro andares
# (2º andar, térreo, subsolo, subsolo fundo), com o trajeto, os corredores, os atalhos, a porta nova da Biblioteca, o elevador, o salão de pesos
# e os furos (a face 4 em evidência), e confere tudo em 3D: salas que se cruzam, corredores que atravessam salas ou voltam para trás, salas que
# encostam no mapa do caderno, o poço de cada furo livre até o céu, e o QUADRADO da face 4 (lados iguais e ângulos retos).
# APROVADA pelo Pedro (DESIGN.md §125). Não mexe em src/scene/planta.json (a do capítulo 1: tools/planta/planta_cap1.py); grava
# src/scene/planta_cap2.json com as salas do capítulo 2 que já existem no jogo.
# Uso: python3 tools/planta/planta_cap2.py saida.png [faces]      (com `faces`, os desenhos das faces 1 a 4 por cima dos furos)
#      python3 tools/planta/planta_cap2.py --checar                (só as conferências, sem desenho)
import sys, os, math, json
sys.path.insert(0, os.path.dirname(__file__))
from plan import Room, S, route

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None
SHOW_FACES = len(ARGS) > 1 and ARGS[1] == 'faces'
HERE = os.path.dirname(os.path.abspath(__file__))

# ══ O CAPÍTULO 1, como está no jogo (planta.json + salas.json; as mesmas contas de planta_cap1.py) ══
P1 = json.load(open(os.path.join(HERE, '..', '..', 'src', 'scene', 'planta.json')))
NAME2I = {v['n']: k for k, v in S.items()}
R1 = {}
for e in P1['salas']:
    i = NAME2I[e['n']]
    r = Room(i, e['d'], e['x'], e['z'], e['saida'][0], e['saida'][1], e['entrada'][0], e['entrada'][1])
    r.fl = e['andar']
    R1[i] = r
LINKS1 = [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 10), (10, 11), (11, 12), (12, 13), (13, 14), (14, 15), (15, 16), (16, 17), (17, 18), (18, 19), (20, 21), (21, 22), (22, 23), (23, 24)]
SHORT1 = {1: 'Poço', 2: 'Vestíbulo', 3: 'Lousa', 4: 'Fio', 5: 'Cisterna', 6: 'Casa Escreve', 7: 'Chama Curta', 8: 'Confirma', 9: 'Banhos', 10: 'Pano', 11: 'Biblioteca',
          12: 'Balança', 13: 'Ponte Mad.', 14: 'Ponte Fr.', 15: 'Galeria', 16: 'Sombra', 17: 'Escuro', 18: 'Lei Peq.', 19: 'Escadaria', 20: 'Fogo Corre', 21: 'Claustro',
          22: 'Antecâmara', 23: 'Memória', 24: 'Tribunal'}

# ── os furos de verdade do capítulo 1 (window.__mdd.skyHoles(), no plano: mundo + a origem do Poço, 9,45 e 109,95) e a face de cada um ──
HOLES1 = {1: ((9.45, 106.35), 1), 3: ((26.95, 89.3), 2), 4: ((26.95, 74.0), 2), 5: ((24.0, 28.85), 3), 11: ((53.4, 58.25), 3), 9: ((82.8, 87.65), 3)}

# ── os andares do mapa (proposta; hoje o mapa só tem T e S, com o corte em -4 m): a aba de cada sala sai da altura do chão, da entrada e da porta ──
BANDS = [('2', 5.0), ('T', -3.5), ('S', -11.0), ('F', -99.0)]
TABS = ['2', 'T', 'S', 'F']
TAB_NAME = {'2': '2º ANDAR', 'T': 'TÉRREO', 'S': 'SUBSOLO', 'F': 'SUBSOLO FUNDO'}
TAB_SUB = {'2': 'de +5 m para cima (a Biblioteca alta: +7,3 m)', 'T': 'de -3,5 a +5 m (o claustro fica a +2,5)', 'S': 'de -11 a -3,5 m (o subsolo do cap. 1 fica a -9,5)', 'F': 'abaixo de -11 m (novo)'}


def tab_of(y):
    for t, lo in BANDS:
        if y >= lo:
            return t
    return 'F'


# volumes do capítulo 1: (retângulo, chão, teto). As salas são a caixa delas; a Biblioteca é o Átrio alto e as quatro alas baixas; a Cisterna
# tem o poço da cisterna mais fundo. (y = o chão de verdade da sala; h = a altura dela; salas.json)
VOL1 = []  # (nome, rect, y0, y1)
for i, r in R1.items():
    s = S[i]
    y0, y1 = s['y'], s['y'] + s['h']
    if i == 11:
        VOL1 += [('Biblioteca (Átrio)', (44.0, 34.0, 56.0, 62.0), -1.5, 15.8)]
        for nm, x0, x1, z0, z1 in [('pedras', 38.5, 44, 49.05, 57.05), ('papel', 38.5, 44, 39.05, 47.05), ('museu', 56, 61.5, 49.05, 57.05), ('aula', 56, 61.5, 39.05, 47.05)]:
            VOL1.append(('Biblioteca (ala ' + nm + ')', (x0, z0, x1, z1), -1.5, 3.0))
        continue
    VOL1.append((S[i]['n'], r.rect(), y0, y1))
VOL1.append(('a cisterna (o poço d’água)', (22.2, 26.2, 27.2, 31.2), -2.5, 0.0))
# corredores do capítulo 1 (o caminho de planta_cap1.py; a altura é a da porta da sala de onde saem) e a ponte alta
COR1 = []
for a, b in LINKS1:
    pts = route(R1[a], R1[b])
    y = S[a]['y'] + S[a].get('exitDy', 0)
    COR1.append(('corredor %d→%d' % (a, b), pts, y, 1.25, ('T' if tab_of(y) == 'T' else 'S')))
PONTE = P1['pontes'][0]
(ex24, ey24), _ = R1[24].door()
_vp = [tuple(p) for p in PONTE['via']]
COR1.append(('a ponte alta (Escadaria → Fogo que Corre)', _vp + [(R1[20].entrance()[0][0], _vp[-1][1]), R1[20].entrance()[0]], 2.5, 1.0, 'T'))
COR1.append(('o atalho secreto (Tribunal → Poço, ainda não feito)', [(33.8, 108.0), (13.9, 108.0)], 0.0, 1.25, 'T'))
DESVIOS1 = [('desvio (norte da Chama Curta)', (63.0, 2.0, 73.0, 10.0), 0.0, 4.0, 'T'), ('desvio (subsolo, oeste da Galeria)', (26.0, 92.0, 36.0, 101.0), -9.5, -5.5, 'S')]


# ══ O CAPÍTULO 2 ══
class R2:
    # uma sala do capítulo 2 no plano: o retângulo, a entrada e a porta (ponto, direção de quem anda), as alturas (o chão mais baixo, o teto mais
    # alto, a entrada e a porta) e o furo (no plano). Para as duas salas que já existem, `room` é a Room da planta (o desenho de verdade, girado).
    def __init__(self, i, short, name, rect, ent, ext, floor, top, yin, yout, hole=None, tabs=None, room=None, kind='puzzle', parts=None):
        self.i, self.short, self.name = i, short, name
        self._rect, self._ent, self._ext = rect, ent, ext
        self.floor, self.top, self.yin, self.yout, self.hole, self.room, self.kind = floor, top, yin, yout, hole, room, kind
        self.parts = parts or [(rect, floor, top)]
        self.tabs = tabs or sorted({tab_of(v) for v in (floor, yin, yout)}, key=TABS.index)

    def rect(self):
        return self.room.rect() if self.room else self._rect

    def door(self):
        return self.room.door() if self.room else self._ext

    def entrance(self):
        return self.room.entrance() if self.room else self._ent


def box(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


DIRV = {'N': (0, -1), 'S': (0, 1), 'E': (1, 0), 'W': (-1, 0)}


def side_pt(rect, side, t):
    # um ponto na parede `side` (N/S/E/W) do retângulo, `t` = a coordenada ao longo dela
    x0, y0, x1, y1 = rect
    return {'N': (t, y0), 'S': (t, y1), 'E': (x1, t), 'W': (x0, t)}[side]


def mk(i, short, name, rect, ent_side, ent_t, walk_in, ext_side, ext_t, walk_out, floor, top, yin, yout, **kw):
    # a entrada na parede `ent_side`, andando para `walk_in`; a porta na parede `ext_side`, saindo para `walk_out`
    return R2(i, short, name, rect, (side_pt(rect, ent_side, ent_t), DIRV[walk_in]), (side_pt(rect, ext_side, ext_t), DIRV[walk_out]), floor, top, yin, yout, **kw)


# ── as duas salas que já existem: SÓ o lugar, o giro e o lado da porta (pedido do Pedro). O desenho de verdade delas (window.__mdd.footprints()) ──
S[100] = {'n': 'O Poço de Carga', 'x0': -4.5, 'x1': 4.1, 'z0': -5.7, 'z1': 2.9, 'door': -5.2, 'ent': 2, 'exit': [2.3, -5.2, 0, -1], 'entry': [2.1, 2, 0, -1], 'y': -3.9, 'h': 13.6}
S[101] = {'n': 'A Placa', 'x0': -5.7, 'x1': 5.5, 'z0': -21.4, 'z1': 2.4, 'door': -21, 'ent': 2, 'exit': [0, -21, 0, -1], 'entry': [0, 2, 0, -1], 'y': -3.9, 'h': 4.0}
POCO = Room(100, 'W', 0, 0)  # gira para o OESTE: entra-se pelo leste (vindo do Tribunal), desce-se, sai-se pelo oeste
# (o lugar: o canto de cima, à direita, colado no corredor do Tribunal; a borda do leste a 2 m do Tribunal no mapa)
POCO.ox, POCO.oy = 31.8 - 2.9 - 1.5, 99.7
PLACA = Room(101, 'N', 12.0, 72.0)  # o mesmo giro de hoje (anda para o norte), no bolsão do oeste, entre a Cisterna, o Vestíbulo e o Fio

C2 = {}


def put(r):
    C2[r.i] = r
    return r


put(R2(100, 'Poço de Carga', 'O Poço de Carga', None, None, None, -5.1, 9.7, 2.5, -3.9, room=POCO, kind='passagem'))  # (o chão da cisterna dele fica a -5,1)
put(R2(101, 'A Placa', 'A Placa', None, None, None, -3.9, 0.1, -3.9, -3.9, room=PLACA))
# ── a 1ª metade: desce pelo OESTE, por baixo do capítulo 1, e dá a volta POR BAIXO do salão de pesos (no subsolo fundo) ──
# (a s2 já existe no jogo: rooms/c2pratos.ts; a caixa de verdade, a mesma da estimativa: 12 × 23 m, a 2ª metade 2,5 m abaixo, o teto a +3,3)
S[102] = {'n': 'Os Quatro Pratos', 'x0': -6.0, 'x1': 6.0, 'z0': -21.4, 'z1': 2.4, 'door': -21, 'ent': 2, 'exit': [0, -21, 0, -1], 'entry': [0, 2, 0, -1], 'y': -6.4, 'h': 5.8}
PRATOS = Room(102, 'N', 12.0, 33.5)
put(R2(102, 'Os Quatro Pratos', 'Os Quatro Pratos', None, None, None, -6.4, -0.6, -3.9, -6.4, room=PRATOS))
# (a s3 já existe no jogo: rooms/c2contrapeso.ts; a caixa de verdade, a mesma da estimativa: 25,5 × 11 m, os poços a -12, o teto a -2,4; entra-se
# pelo sul em x 14 e sai-se pela parede LESTE em z -4,5, as duas a -6,4)
S[103] = {'n': 'O Contrapeso', 'x0': -4.0, 'x1': 21.5, 'z0': -9.0, 'z1': 2.0, 'door': -9.0, 'ent': 2, 'exit': [21.5, -3.5, 1, 0], 'entry': [0, 2, 0, -1], 'y': -12.0, 'h': 9.6}
CONTRAPESO = Room(103, 'N', 14.0, -1.0, 'R', -3.5, 'F', 0.0)
put(R2(103, 'O Contrapeso', 'O Contrapeso', None, None, None, -12.0, -2.4, -6.4, -6.4, room=CONTRAPESO))
# (a s4 já existe no jogo: rooms/c2maquinas.ts; a caixa de verdade, a mesma da estimativa: 23 × 22 m, o patamar da entrada a -6,4, o salão de baixo a
# -14 (a grande descida, 7,6 m, pela rampa de carga rente às paredes oeste e norte), o teto a -2,9; entra-se pelo sul em x 40,5 e sai-se pela
# parede LESTE em z -38, no chão do salão; o furo em (52, -28), um dos quatro da face 4)
S[104] = {'n': 'A Casa das Máquinas', 'x0': -5.5, 'x1': 17.5, 'z0': -20.0, 'z1': 2.0, 'door': -20.0, 'ent': 2, 'exit': [17.5, -12.0, 1, 0], 'entry': [0, 2, 0, -1], 'y': -14.0, 'h': 11.1}
MAQUINAS = Room(104, 'N', 40.5, -26.0, 'R', -12.0, 'F', 0.0)
put(R2(104, 'Casa das Máquinas', 'A Casa das Máquinas', None, None, None, -14.0, -2.9, -6.4, -14.0, hole=(52.0, -28.0), room=MAQUINAS, kind='respiro'))
# (a s5 já existe no jogo: rooms/c2lousapedra.ts; a caixa de verdade: 10 × 24 m (a estimativa tinha 13 de largura: as três grades 3×3 e os
# corredores em volta pedem 10), o teto a -9,6; entra-se pelo oeste, em frente à porta da s4, e sai-se pelo leste, as duas a -14; a grade para o
# fundo do salão fica na parede sul, na lousa 2 (local z -10: plano x 74))
S[105] = {'n': 'A Lousa de Pedra', 'x0': -5.0, 'x1': 5.0, 'z0': -22.0, 'z1': 2.0, 'door': -22.0, 'ent': 2, 'exit': [0, -22, 0, -1], 'entry': [0, 2, 0, -1], 'y': -14.0, 'h': 4.4}
LOUSAP = Room(105, 'E', 64.0, -38.0)
put(R2(105, 'Lousa de Pedra', 'A Lousa de Pedra', None, None, None, -14.0, -9.6, -14.0, -14.0, room=LOUSAP))
# (a s6 já existe no jogo: rooms/c2gangorras.ts; a caixa de verdade é a da estimativa: 12 × 22 m, o teto a -9,6; girada para o SUL (anda do norte
# para o sul): entra-se pela parede norte em x 94, vindo do corredor em L da s5, e sai-se pela parede sul em x 94, para a s7. Sem furo)
S[106] = {'n': 'As Gangorras', 'x0': -6.0, 'x1': 6.0, 'z0': -20.0, 'z1': 2.0, 'door': -20.0, 'ent': 2, 'exit': [0, -20, 0, -1], 'entry': [0, 2, 0, -1], 'y': -14.0, 'h': 4.4}
GANGORRAS = Room(106, 'S', 94.0, -31.0)
put(R2(106, 'As Gangorras', 'As Gangorras', None, None, None, -14.0, -9.6, -14.0, -14.0, room=GANGORRAS))
# (a s7 já existe no jogo: rooms/c2balancaacesa.ts; a caixa de verdade é a da estimativa: 16 × 16 m, o teto a -9,6; girada para o SUL: entra-se pela
# parede norte em x 88, vindo do corredor em Z da s6, e sai-se pela parede sul em x 88, para a s8. O furo da face 4 em (84, 4), o canto sudeste do
# quadrado: no local da sala, (4, -7), à direita de quem entra, no meio da sala, a 4,5 m da balança)
S[107] = {'n': 'A Balança Acesa', 'x0': -8.0, 'x1': 8.0, 'z0': -14.0, 'z1': 2.0, 'door': -14.0, 'ent': 2, 'exit': [0, -14, 0, -1], 'entry': [0, 2, 0, -1], 'y': -14.0, 'h': 4.4}
BALACESA = Room(107, 'S', 88.0, -3.0)
put(R2(107, 'Balança Acesa', 'A Balança Acesa', None, None, None, -14.0, -9.6, -14.0, -14.0, hole=(84.0, 4.0), room=BALACESA))
# (a s8 já existe no jogo: rooms/c2levadicas.ts; a caixa de verdade é a da estimativa: 14 × 26 m, girada para o SUL: entra-se pela parede norte em
# x 88, vindo da porta da s7 por um corredor reto de 4 m, e sai-se pela parede sul em x 88, para o 8b. A sala SOBE 6 m em três lances (a entrada a
# -14, a porta a -8); os poços das pontes descem a -18,5; o teto a -4,5. Sem furo)
S[108] = {'n': 'As Pontes Levadiças', 'x0': -7.0, 'x1': 7.0, 'z0': -24.0, 'z1': 2.0, 'door': -24.0, 'ent': 2, 'exit': [0, -24, 0, -1], 'entry': [0, 2, 0, -1], 'y': -18.5, 'h': 14.0}
LEVADICAS = Room(108, 'S', 88.0, 17.0)
put(R2(108, 'Pontes Levadiças', 'As Pontes Levadiças', None, None, None, -18.5, -4.5, -14.0, -8.0, room=LEVADICAS))
# (a s9 já existe no jogo: rooms/c2elevador.ts; DESIGN.md §134. É O POÇO DO ELEVADOR, no lugar do «8b» desta planta, colado na Biblioteca, a leste
# das alas do Museu e da Aula: 4 × 15,9 m, girado para o SUL. Entra-se EMBAIXO pela parede norte em x 64,5 (-8), vindo da porta da s8 por um
# corredor em Z; a escada sobe pela parede da direita (oeste) até o PATAMAR (-1,5, o térreo da Biblioteca), onde fica, reservado, o lugar da porta
# nova (a parede oeste do caminho, em z 60, em frente a DOOR_BIB); a GAIOLA sobe do patamar ao ALTO (+7,3), e a porta da sala sai pela parede
# oeste em z 58,1, para o 2º andar da Biblioteca (a passarela do Átrio). O poço do contrapeso desce a -10,9; a roda fica a +13. Sem furo.
# O elevador saiu do canto do Átrio (LIFT, «a conferir com o escritório»): ali fica o escritório do Escrivão (biblioteca.ts, DX 4,1 · DZ -23,5)
S[109] = {'n': 'A Volta à Biblioteca', 'x0': -2.0, 'x1': 2.0, 'z0': -13.9, 'z1': 2.0, 'door': -13.9, 'ent': 2, 'exit': [2.0, -8.6, 1, 0], 'entry': [0, 2, 0, -1], 'y': -10.9, 'h': 24.4}
ELEVADOR = Room(109, 'S', 64.5, 49.5, 'R', -8.6, 'F', 0.0)
put(R2(109, 'Volta à Biblioteca', 'A Volta à Biblioteca', None, None, None, -10.9, 13.5, -8.0, 7.3, room=ELEVADOR))
# ── a Biblioteca: a porta nova (térreo, a partir do patamar da s9) e a porta alta (2º andar, a partir do alto da s9 e para o Arquivo) ──
DOOR_BIB = (56.0, 60.0)  # na parede leste do Átrio, perto da entrada, depois da Ala do Museu (o canto vazio entre a ala e a parede da frente)
LIFT = (65.1, 61.5)  # o elevador: a gaiola da s9 (no plano, o meio dela)
DOOR_BIB2 = (56.0, 37.0)  # a porta do 2º andar: na parede leste do Átrio, no fim da passarela alta da direita, depois da Sala de Aula
# ── a 2ª metade: o 2º andar (Arquivo e Mirante) e a ESPIRAL que desce em volta do salão de pesos ──
# (a s10 já existe no jogo: rooms/c2arquivo.ts; DESIGN.md §136. A caixa é a da estimativa, 18 × 14 m, o teto a +11,8, girada para o LESTE: entra-se
# pela parede oeste em z 37, vindo da porta alta da Biblioteca (DOOR_BIB2) por uma ligação fora da fila (a sala é a dona do corredor), e sai-se pela
# parede da ESQUERDA (a norte) em x 74, para o Mirante. Sem furo)
S[110] = {'n': 'O Arquivo Alto', 'x0': -7.0, 'x1': 7.0, 'z0': -16.0, 'z1': 2.0, 'door': -16.0, 'ent': 2, 'exit': [-7.0, -10.0, -1, 0], 'entry': [0, 2, 0, -1], 'y': 7.3, 'h': 4.5}
ARQUIVO = Room(110, 'E', 64.0, 37.0, 'L', -10.0, 'F', 0.0)
put(R2(110, 'Arquivo Alto', 'O Arquivo Alto', None, None, None, 7.3, 11.8, 7.3, 7.3, room=ARQUIVO))
# (a s11 já existe no jogo: rooms/c2mirante.ts; DESIGN.md §137. A caixa é a da estimativa, 32 × 10 m, o teto a +12, girada para o NORTE com a
# origem em (74, 6): entra-se pela parede sul em x 74, vindo do Arquivo por um corredor reto, e sai-se pela parede OESTE em z 3, para a s12, a
# +7,3, do terraço do oeste. O pátio de baixo (a lousa velha da C8) fica 2,25 m abaixo da galeria (+5,05: ainda o 2º andar no mapa, longe da
# Casa Escreve, que é do térreo). O furo em (52, 4) cai no terraço, local (-22, -2), um andar acima da lousa e a 3 m dela. A borda norte é
# aberta para o salão de pesos (a varanda do mirante sai 2,6 m para dentro dele: é o volume da s18))
S[111] = {'n': 'O Mirante dos Pesos', 'x0': -26.0, 'x1': 6.0, 'z0': -8.0, 'z1': 2.0, 'door': -8.0, 'ent': 2, 'exit': [-26.0, -3.0, -1, 0], 'entry': [0, 2, 0, -1], 'y': 5.05, 'h': 6.95}
MIRANTE = Room(111, 'N', 74.0, 6.0, 'L', -3.0, 'F', 0.0)
put(R2(111, 'Mirante dos Pesos', 'O Mirante dos Pesos', None, None, None, 5.05, 12.0, 7.3, 7.3, hole=(52.0, 4.0), room=MIRANTE, kind='respiro'))
# (a s12 já existe no jogo: rooms/c2lacuna.ts; DESIGN.md §139. A caixa é a da estimativa, 13 × 20 m (37–50 × -24–-4), girada para o NORTE com a
# origem em (43,5, -6): entra-se pela parede sul em x 43,5, no ALTO (+7,3: a galeria, que continua o terraço do Mirante), e a espiral desce DENTRO
# da sala, pela escada da parede leste, até o chão do puzzle (+2); sai-se pela parede do fundo (a norte) em x 43,5, no chão, para a s13. O teto a
# +11,5. Sem furo)
S[112] = {'n': 'A Lacuna', 'x0': -6.5, 'x1': 6.5, 'z0': -18.0, 'z1': 2.0, 'door': -18.0, 'ent': 2, 'exit': [0, -18, 0, -1], 'entry': [0, 2, 0, -1], 'y': 2.0, 'h': 9.5}
LACUNA = Room(112, 'N', 43.5, -6.0)
put(R2(112, 'A Lacuna', 'A Lacuna', None, None, None, 2.0, 11.5, 7.3, 2.0, room=LACUNA))
# (a s13 já existe no jogo: rooms/c2lousagiz.ts; DESIGN.md §140. A caixa é a da estimativa, 24 × 14 m (56–80 × -44–-30), girada para o LESTE com a
# origem em (58, -36): entra-se pela parede oeste em z -36 e sai-se pela parede leste em z -36, as duas no meio de x local 0. O chão da grade fica a
# -2, como a planta pedia; a ENTRADA, não: o corredor 12→13 é plano e chega na altura da porta da Lacuna (+2, `level_out(112)`), então a sala
# entra numa galeria a +2 e desce 4 m dentro dela, pela escada da parede sul (a espiral, como na s12). Por isso o teto subiu de +2,5 para +5,5
# (7,5 m acima da grade; não há nada em cima, conferido no `--checar`). Sem furo)
S[113] = {'n': 'A Lousa de Giz', 'x0': -8.0, 'x1': 6.0, 'z0': -22.0, 'z1': 2.0, 'door': -22.0, 'ent': 2, 'exit': [0, -22, 0, -1], 'entry': [0, 2, 0, -1], 'y': -2.0, 'h': 7.5}
LOUSAG = Room(113, 'E', 58.0, -36.0)
put(R2(113, 'Lousa de Giz', 'A Lousa de Giz', None, None, None, -2.0, 5.5, 2.0, -2.0, room=LOUSAG))
# (a s14 já existe no jogo: rooms/c2movel.ts; DESIGN.md §141. A caixa é a da estimativa, 16 × 18 m (82–98 × -33–-15), girada para o SUL com a
# origem em (90, -31): entra-se pela parede norte em x 90 e sai-se pela parede sul em x 90, as duas no meio de x local 0. O chão do móbile fica a
# -6, como a planta pedia; a ENTRADA, não: o corredor 13→14 é plano e chega na altura da porta da s13 (-2, `level_out(113)`), então a sala entra
# numa galeria a -2 e desce 4 m dentro dela, pela escada da parede da esquerda (a oeste no jogo é a direita: o giro é para o sul), como a s12 e a
# s13. Por isso o teto subiu de -1 para +1,5 (7,5 m acima do chão; nada em cima, conferido no `--checar`). A porta segue a -6, para a s15. O furo
# da face 4 fica onde estava, (84, -28): no local da sala, (6, -3), à direita de quem entra, logo depois da borda da galeria, a 6 m do móbile)
S[114] = {'n': 'O Móbile', 'x0': -8.0, 'x1': 8.0, 'z0': -16.0, 'z1': 2.0, 'door': -16.0, 'ent': 2, 'exit': [0, -16, 0, -1], 'entry': [0, 2, 0, -1], 'y': -6.0, 'h': 7.5}
MOVEL = Room(114, 'S', 90.0, -31.0)
put(R2(114, 'O Móbile', 'O Móbile', None, None, None, -6.0, 1.5, -2.0, -6.0, hole=(84.0, -28.0), room=MOVEL))
# (a s15 já existe no jogo: rooms/c2cestos.ts; DESIGN.md §142. A caixa é a da estimativa, 16 × 12 m (82–98 × -10–2), girada para o SUL com a
# origem em (90, -8): entra-se pela parede norte em x 90 e sai-se pela parede sul em x 90, as duas no meio de x local 0. O chão fica a -9, como a
# planta; a ENTRADA a -6 (a porta da s14, `level_out(114)`): uma galeria a -6 e a escada da parede da esquerda, como a s12 a s14; a PORTA a -8,
# num patamar 1 m acima do chão. A borda alta do Escrivão (+4,4 no local, -4,6 no mundo) corre pelas paredes do fundo e da direita, e um arco na
# da direita dá para o lado do salão. O POÇO do cesto do contrapeso da gema desce 4,85 m no canto da entrada à direita (local 5,95; 0,85): é a
# faixa da sala que não fica em cima da s7 (a s7 começa em y -5 no plano), e passa a 1,9 m do corredor 6→7. Sem furo)
S[115] = {'n': 'A Balança que Fala', 'x0': -8.0, 'x1': 8.0, 'z0': -10.0, 'z1': 2.0, 'door': -10.0, 'ent': 2, 'exit': [0, -10, 0, -1], 'entry': [0, 2, 0, -1], 'y': -9.0, 'h': 8.0}
BALFALA = Room(115, 'S', 90.0, -8.0)
_px, _py = BALFALA.P(5.95, 0.85)
put(R2(115, 'Balança que Fala', 'A Balança que Fala', None, None, None, -9.0, -1.0, -6.0, -8.0, room=BALFALA,
       parts=[(None, -9.0, -1.0), ((_px - 0.72, _py - 0.72, _px + 0.72, _py + 0.72), -13.85, -9.0)]))
# (a s16 já existe no jogo: rooms/c2fiopesado.ts; DESIGN.md §143. A caixa é a da estimativa, 20 × 11 m (58–78 × 2,5–13,5), girada para o OESTE
# com a origem em (76, 8): entra-se pela parede leste em z 8 (o corredor plano da porta da s15, a -8) e sai-se pela parede oeste em z 8, para a
# s17; o chão a -8, o teto a -3,5, como a planta. A parede da DIREITA de quem entra é a do norte, a do lado do salão de pesos (a 4,5 m dele): a
# porta da s16 que o Mirante vê sem título, no salão, fica no prolongamento da sala, no x 66 (local z -10, o meio da grade). Sem furo)
S[116] = {'n': 'O Fio Pesado', 'x0': -5.5, 'x1': 5.5, 'z0': -18.0, 'z1': 2.0, 'door': -18.0, 'ent': 2, 'exit': [0, -18, 0, -1], 'entry': [0, 2, 0, -1], 'y': -8.0, 'h': 4.5}
FIOPES = Room(116, 'W', 76.0, 8.0)
put(R2(116, 'O Fio Pesado', 'O Fio Pesado', None, None, None, -8.0, -3.5, -8.0, -8.0, room=FIOPES))
# (a s17 já existe no jogo: rooms/c2ensaio.ts; DESIGN.md §157. A caixa é a da estimativa, 12 × 22 m (43–55 × -21–1), girada para o NORTE com a
# origem em (49, -1): entra-se pela parede sul em x 49 (o corredor plano da porta da s16, a -8) e sai-se pela parede LESTE em z -12 (local -11), a
# do salão de pesos. O chão fica a -12, como a planta; a ENTRADA a -8 (`level_out(116)`): uma galeria a -8 e a escada da parede da esquerda (a
# oeste), como a s12 a s15. Por isso o teto subiu de -7,5 para -4,5 (nada em cima até a Lacuna, a +2; conferido no `--checar`). A PORTA fica no
# chão, a -12 (a estimativa dizia -16, o fundo do salão): o corredor do motor é plano, e a s18 entra no salão a -12 e desce os 4 m dentro dele,
# como as salas da espiral fazem desde a s12 (a aba do mapa não muda: -12 e -16 são do subsolo fundo). A GRADE para o salão fica no canto do fundo
# à direita (local 6; -18,3: plano 55; -19,3), dentro de um desvio, com o segredo da p27. Sem furo)
S[117] = {'n': 'O Ensaio', 'x0': -6.0, 'x1': 6.0, 'z0': -20.0, 'z1': 2.0, 'door': -20.0, 'ent': 2, 'exit': [6.0, -11.0, 1, 0], 'entry': [0, 2, 0, -1], 'y': -12.0, 'h': 7.5}
ENSAIO = Room(117, 'N', 49.0, -1.0, 'R', -11.0, 'F', 0.0)
put(R2(117, 'O Ensaio', 'O Ensaio', None, None, None, -12.0, -4.5, -8.0, -12.0, room=ENSAIO))
SALAO = (58.0, -22.0, 78.0, -2.0)
# (a s18 já existe no jogo: rooms/c2balancagrande.ts; DESIGN.md §160. A caixa é o SALÃO aprovado, sem mudar nada: 20 × 20 m (58–78 × -22–-2), do
# subsolo fundo ao 2º andar (-16 a +12), girada para o LESTE com a origem em (60,2, -12). Entra-se pela parede oeste em z -12 do plano, num patamar
# a -12 (a porta da s17, `level_out(117)`), e desce-se 4 m dentro do salão; a porta sai pela parede leste em z -12, no chão (-16), como a
# estimativa. A face de DENTRO da parede da entrada fica em x 58,2: a parede (40 cm) ocupa 57,8–58,2, e o corredor da porta da s17 (3,2 m, de 55 a
# 58,2) chega reto nela; o retângulo da planta continua o do salão (58–78), com os 20 cm da parede dentro dele. Sem furo, como a planta)
S[118] = {'n': 'A Balança Grande', 'x0': -10.0, 'x1': 10.0, 'z0': -17.8, 'z1': 2.2, 'door': -17.8, 'ent': 2.0, 'exit': [0, -17.8, 0, -1], 'entry': [0, 2.0, 0, -1], 'y': -16.0, 'h': 28.0}
BALGRANDE = Room(118, 'E', 60.2, -12.0)
assert BALGRANDE.rect() == SALAO, BALGRANDE.rect()
put(R2(118, 'Balança Grande', 'A Balança Grande (o fundo do salão de pesos)', None, None, None, -16.0, 12.0, -12.0, -16.0, tabs=['2', 'T', 'S', 'F'], kind='salao', room=BALGRANDE))

LINKS2 = [(24, 100), (100, 101), (101, 102), (102, 103), (103, 104), (104, 105), (105, 106), (106, 107), (107, 108), (108, 109),
          (110, 111), (111, 112), (112, 113), (113, 114), (114, 115), (115, 116), (116, 117)]
NUM = {100: 'C', 101: '1', 102: '2', 103: '3', 104: '4', 105: '5', 106: '6', 107: '7', 108: '8', 109: '9', 110: '10', 111: '11', 112: '12', 113: '13', 114: '14', 115: '15', 116: '16', 117: '17', 118: '18'}
SQUARE = [104, 114, 107, 111]  # as quatro salas da face 4, na ordem em volta do quadrado (s4 noroeste, s14 nordeste, s7 sudeste, s11 sudoeste)


def room_of(i):
    return C2[i] if i in C2 else R1[i]


def level_out(i):
    return C2[i].yout if i in C2 else S[i]['y'] + S[i].get('exitDy', 0)


# os corredores do capítulo 2 (a regra do jogo: sai reto da porta, vira, chega reto), e os caminhos especiais (a Biblioteca)
COR2 = []
for a, b in LINKS2:
    COR2.append(('corredor %s→%s' % (NUM.get(a, a), NUM.get(b, b)), route(room_of(a), room_of(b)), level_out(a), 1.25, a, b))
SPECIAL2 = [  # (nome, pontos, altura, meia largura, as salas das pontas)
    ('o patamar da s9 → a porta nova da Biblioteca (térreo; reservada)', [ELEVADOR.P(2.0, -10.5), DOOR_BIB], -1.5, 1.0, ('A Volta à Biblioteca', 'Biblioteca')),
    ('o alto da s9 → a porta alta: o 2º andar da Biblioteca (a passarela do Átrio)', [C2[109].door()[0], (56.0, C2[109].door()[0][1])], 7.3, 1.25, ('A Volta à Biblioteca', 'Biblioteca')),
    ('a Biblioteca, 2º andar → o Arquivo Alto', [DOOR_BIB2, C2[110].entrance()[0]], 7.3, 1.25, ('O Arquivo Alto', 'Biblioteca')),
    ('o salão: o Ensaio → a Balança Grande (no fundo)', [C2[117].door()[0], (60.0, -12.0)], -12.0, 1.0, ('O Ensaio', 'A Balança Grande')),  # (a -12, a porta da s17: a s18 desce dentro do salão)
]
ATALHOS2 = [
    ('o elevador da Biblioteca (s9), nos dois sentidos depois de usado', [LIFT, LIFT], 'elevador'),
    ('a escada de serviço do fundo do salão (s18) até o Mirante (s11)', [(76.5, -3.5), (76.5, -20.5), (59.5, -20.5)], 'escada'),
    ('a grade da Lousa de Pedra (s5) para o fundo do salão: abre por dentro, depois da s18', [(74.0, -33.0), (74.0, -22.0)], 'grade'),
]
VIEWS = [  # o que se vê de onde (as oportunidades de quem desenha as salas): de, para, o quê
    ((74.0, 0.0), (68.0, -14.0), 'Mirante: o salão inteiro, as portas de 12 a 16 e a Balança Grande lá no fundo'),
    ((74.0, -34.0), (70.0, -20.0), 'Lousa de Pedra (s5): por uma grade, o fundo do salão e a Balança Grande (o objetivo, 30 m antes)'),
    ((90.0, -8.0), (79.0, -10.0), 'Balança que Fala (s15): a borda alta do Escrivão, no salão'),
    ((54.0, -19.3), (68.0, -12.0), 'Ensaio (s17): a grade do desvio (parede leste, a -11) para a Balança Grande lá embaixo'),
]


# ══ AS CONFERÊNCIAS ══
problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


def inter(a, b, m=0.1):
    return a[0] < b[2] - m and b[0] < a[2] - m and a[1] < b[3] - m and b[1] < a[3] - m


def vinter(a0, a1, b0, b1, slab=0.3):
    return a0 < b1 + slab and b0 < a1 + slab


def seg_rect(p, q, half):
    return (min(p[0], q[0]) - half, min(p[1], q[1]) - half, max(p[0], q[0]) + half, max(p[1], q[1]) + half)


# todos os volumes (para as conferências em 3D)
VOLS = [('c1', n, r, y0, y1) for n, r, y0, y1 in VOL1]
VOLS += [('c1', n, r, y0, y1) for n, r, y0, y1, _ in DESVIOS1]
for i, r in C2.items():
    for (pr, y0, y1) in r.parts:
        VOLS.append(('c2', r.name, pr if pr else r.rect(), y0, y1))
CORS = [('c1', n, pts, y, h) for n, pts, y, h, _ in COR1] + [('c2', n, pts, y, h) for n, pts, y, h, _, _ in COR2] + [('c2', n, pts, y, h) for n, pts, y, h, _ in SPECIAL2]
COR_H = 2.65
# 1) salas que se cruzam (no plano E na altura), com as do capítulo 1 e entre si
for x in range(len(VOLS)):
    for y in range(x + 1, len(VOLS)):
        A, B = VOLS[x], VOLS[y]
        if A[0] == 'c1' and B[0] == 'c1':
            continue
        if A[1] == B[1]:
            continue
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1], ' (%.1f..%.1f × %.1f..%.1f m)' % (A[3], A[4], B[3], B[4]))
# 2) corredores do capítulo 2 que atravessam salas ou corredores (em 3D; o corredor da própria porta e a chegada não contam nas duas salas dele)
for nm, pts, y, half in [(n, p, y, h) for _, n, p, y, h in CORS if _ == 'c2']:
    own = [c for c in COR2 if c[0] == nm]
    ends = {C2[own[0][4]].name if own[0][4] in C2 else S[own[0][4]]['n'], C2[own[0][5]].name if own[0][5] in C2 else S[own[0][5]]['n']} if own else set()
    ends |= {e for sp in SPECIAL2 if sp[0] == nm for e in sp[4]}
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for src, vn, vr, y0, y1 in VOLS:
            if any(vn.startswith(e) for e in ends):
                continue
            if inter(sr, vr, 0.05) and vinter(y - 0.2, y + COR_H, y0, y1):
                warn('CORREDOR ATRAVESSA:', nm, '×', vn)
        for src, cn, cpts, cy, ch in CORS:
            if cn == nm or src == 'c2' and cn in [c[0] for c in COR2] and (set(cn.split(' ')[1].split('→')) & set(nm.split(' ')[1].split('→')) if nm.startswith('corredor') and cn.startswith('corredor') else False):
                continue
            for a_, b_ in zip(cpts, cpts[1:]):
                if inter(sr, seg_rect(a_, b_, ch), 0.05) and vinter(y - 0.2, y + COR_H, cy - 0.2, cy + COR_H):
                    warn('CORREDORES SE CRUZAM:', nm, '×', cn)
                    break
# 3) corredores que voltam para trás e portas encostadas na entrada seguinte (a regra do capítulo 1)
for a, b in LINKS2:
    A, B = room_of(a), room_of(b)
    (ex_, ey_), (dx_, dy_) = A.door()
    (nx_, ny_), (fx_, fy_) = B.entrance()
    along = (nx_ - ex_) * dx_ + (ny_ - ey_) * dy_
    lat = abs((nx_ - ex_) * dy_ - (ny_ - ey_) * dx_)
    if (dx_, dy_) == (fx_, fy_) and lat < 0.05:
        if along < 3.2 - 0.01:
            warn('CORREDOR CURTO', NUM.get(a, a), NUM.get(b, b), round(along, 2))
        continue
    P = route(A, B, raw=True)
    dirs = []
    for p, q in zip(P, P[1:]):
        d = (q[0] - p[0], q[1] - p[1])
        L = math.hypot(*d)
        if L > 0.05:
            dirs.append((round(d[0] / L), round(d[1] / L)))
    if any(u[0] == -v[0] and u[1] == -v[1] for u, v in zip(dirs, dirs[1:])):
        warn('CORREDOR VOLTA PARA TRÁS', NUM.get(a, a), '→', NUM.get(b, b))
# 4) no MAPA: salas do mesmo andar que se sobrepõem ou encostam (menos de 1,5 m entre as caixas)
MAPR = [(SHORT1[i], r.rect(), sorted({tab_of(S[i]['y']), tab_of(S[i]['y'] + S[i].get('entY', 0)), tab_of(S[i]['y'] + S[i].get('exitDy', 0))})) for i, r in R1.items()]
MAPR.append(('Biblioteca', (44.0, 34.0, 56.0, 62.0), ['2']))  # (no 2º andar, só o Átrio: as alas têm um andar)
MAPR += [(r.short, r.rect(), r.tabs) for r in C2.values()]
for x in range(len(MAPR)):
    for y in range(x + 1, len(MAPR)):
        A, B = MAPR[x], MAPR[y]
        if not (set(A[2]) & set(B[2])):
            continue
        if A[0] in SHORT1.values() and B[0] in SHORT1.values():
            continue
        if {A[0], B[0]} == {'Mirante dos Pesos', 'Balança Grande'}:
            continue  # (o Mirante é a borda alta do salão: um espaço só, aberto)
        if inter(A[1], B[1], -1.5):
            warn('NO MAPA, ENCOSTAM (aba %s):' % '/'.join(sorted(set(A[2]) & set(B[2]))), A[0], '×', B[0])
# 4b) no MAPA: corredor que passa por cima do desenho de uma sala do mesmo andar (fora as duas salas dele)
TAB_ROOMS = [(n, r, set(t)) for n, r, t in MAPR]
for nm, pts, y, half, a, b in COR2:
    ends = {(C2[a].short if a in C2 else SHORT1[a]), (C2[b].short if b in C2 else SHORT1[b])}
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for rn, rr, rt in TAB_ROOMS:
            if rn in ends or tab_of(y) not in rt:
                continue
            if inter(sr, rr, 0.05):
                warn('NO MAPA, O CORREDOR %s PASSA POR CIMA DE %s (aba %s)' % (nm, rn, tab_of(y)))
for nm, pts, y, half, tb in COR1:
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for r in C2.values():
            if tb in r.tabs and inter(sr, r.rect(), 0.05):
                warn('NO MAPA, A SALA %s FICA EMBAIXO DO %s (aba %s)' % (r.short, nm, tb))
# 5) cada furo: dentro da sala (a 1,5 m das paredes) e com o poço livre até o céu (nada por cima: sala, corredor, ponte)
HOLE_R = 1.5
for r in C2.values():
    if not r.hole:
        continue
    hx, hy = r.hole
    x0, y0, x1, y1 = r.rect()
    m = min(hx - x0, x1 - hx, hy - y0, y1 - hy)
    if m < 1.5:
        warn('FURO PERTO DA PAREDE', r.short, round(m, 2))
    col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
    for src, vn, vr, vy0, vy1 in VOLS:
        if vn == r.name:
            continue
        if inter(col, vr, 0.0) and vy1 > r.top - 0.1:
            warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DE', vn)
    for src, cn, cpts, cy, ch in CORS:
        for a_, b_ in zip(cpts, cpts[1:]):
            if inter(col, seg_rect(a_, b_, ch), 0.0) and cy + COR_H > r.top:
                warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DO', cn)
                break
# nenhum furo do capítulo 1 fica embaixo de sala nova
for i, ((hx, hy), f) in HOLES1.items():
    col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
    for r in C2.values():
        if inter(col, r.rect(), 0.0) and r.top > S[i]['y'] + S[i]['h'] - 0.5:
            warn('A SALA NOVA', r.short, 'TAMPA O FURO DO CAPÍTULO 1 EM', SHORT1[i])
    for nm, pts, y, half, a, b in COR2:
        for p, q in zip(pts, pts[1:]):
            if inter(col, seg_rect(p, q, half), 0.0) and y + COR_H > S[i]['y'] + S[i]['h'] - 0.5:
                warn('O CORREDOR', nm, 'TAMPA O FURO DO CAPÍTULO 1 EM', SHORT1[i])


# 6) A PROVA DO QUADRADO (a face 4): lados, diagonais e ângulos, com os furos no plano (o mapa do caderno usa a mesma escala nos dois eixos e
# só gira 90°, o norte para a direita: um quadrado no plano é um quadrado no caderno)
def square_proof():
    P = [C2[i].hole for i in SQUARE]
    sides = [math.dist(P[k], P[(k + 1) % 4]) for k in range(4)]
    diags = [math.dist(P[0], P[2]), math.dist(P[1], P[3])]
    angs = []
    for k in range(4):
        a, b, c = P[k - 1], P[k], P[(k + 1) % 4]
        u = (a[0] - b[0], a[1] - b[1])
        v = (c[0] - b[0], c[1] - b[1])
        angs.append(math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v)))))
    L = sum(sides) / 4
    return P, sides, diags, angs, L


SQ = square_proof()
P_SQ, SIDES, DIAGS, ANGS, LSQ = SQ
if max(SIDES) - min(SIDES) > 0.05 or max(abs(a - 90) for a in ANGS) > 0.1 or abs(DIAGS[0] - DIAGS[1]) > 0.05:
    warn('A FACE 4 NÃO É UM QUADRADO')
CEN = (sum(p[0] for p in P_SQ) / 4, sum(p[1] for p in P_SQ) / 4)
# a face 4 longe das outras: a distância de cada canto ao furo mais perto do capítulo 1, e a da reta da face 3 (a diagonal)
NEAR1 = min(math.dist(p, h) for p in P_SQ for (h, f) in HOLES1.values())
(a3, b3) = HOLES1[5][0], HOLES1[9][0]


def dist_line(p, a, b):
    return abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / math.dist(a, b)


NEAR3 = min(dist_line(p, a3, b3) for p in P_SQ)
CEN_HOLE = min(math.dist(CEN, h) for (h, f) in HOLES1.values())
# a escala do mapa do caderno (scene.ts, realWorld: a área útil é 236 × 122 px, o norte para a direita: o plano y vai na largura)


def map_scale(rects):
    u0 = min(r[1] for r in rects)
    u1 = max(r[3] for r in rects)
    v0 = min(r[0] for r in rects)
    v1 = max(r[2] for r in rects)
    return min(236 / (u1 - u0), 122 / (v1 - v0)), (v0, u0, v1, u1)


SC1, BB1 = map_scale([v[1] for v in VOL1 if not v[0].startswith('a cisterna')])
SC2, BB2 = map_scale([v[1] for v in VOL1 if not v[0].startswith('a cisterna')] + [r.rect() for r in C2.values()])

# o comprimento de cada corredor (para ver os longos: o jogador anda a 4,2 m/s)
COR_LEN = []
for nm, pts, y, half, a, b in COR2:
    COR_LEN.append((nm, sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))))

print('── conferências do capítulo 2 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza, nenhum corredor atravessa sala nem volta para trás, nada encosta no mapa, todo poço de furo sobe livre')
print('── a face 4 (s4, s7, s14, s11) ──')
for i, p in zip(SQUARE, P_SQ):
    print('  s%s %-18s furo em (%.2f, %.2f)  andar %s' % (NUM[i], C2[i].short, p[0], p[1], '/'.join(C2[i].tabs)))
print('  lados: ' + ', '.join('%.3f' % s for s in SIDES) + ' m;  diagonais: ' + ', '.join('%.3f' % d for d in DIAGS) + ' m (lado × √2 = %.3f)' % (LSQ * math.sqrt(2)))
print('  ângulos: ' + ', '.join('%.3f°' % a for a in ANGS))
print('  centro (%.1f, %.1f): o meio do salão de pesos; o furo mais perto do centro fica a %.1f m (nenhum furo no meio: lê como 4, não como 5)' % (CEN[0], CEN[1], CEN_HOLE))
print('  canto mais perto de um furo do capítulo 1: %.1f m; da reta da face 3: %.1f m' % (NEAR1, NEAR3))
print('── o mapa do caderno ──')
print('  escala hoje (só o capítulo 1): %.3f px/m; com o capítulo 2: %.3f px/m (%.0f%%)' % (SC1, SC2, 100 * SC2 / SC1))
print('  caixa do mundo (plano): x %.1f a %.1f, y %.1f a %.1f' % (BB2[0], BB2[2], BB2[1], BB2[3]))
print('── corredores do capítulo 2 ──')
for nm, L in COR_LEN:
    print('  %-28s %5.1f m  (%.1f s andando)' % (nm, L, L / 4.2))
print('── as duas salas que já existem (o que muda) ──')
for rr, nm in ((POCO, 'O Poço de Carga'), (PLACA, 'A Placa'), (PRATOS, 'Os Quatro Pratos'), (CONTRAPESO, 'O Contrapeso'), (MAQUINAS, 'A Casa das Máquinas'), (LOUSAP, 'A Lousa de Pedra'), (GANGORRAS, 'As Gangorras'), (BALACESA, 'A Balança Acesa'), (LEVADICAS, 'As Pontes Levadiças'), (ELEVADOR, 'A Volta à Biblioteca'), (ARQUIVO, 'O Arquivo Alto'), (MIRANTE, 'O Mirante dos Pesos'), (LACUNA, 'A Lacuna'), (LOUSAG, 'A Lousa de Giz'), (MOVEL, 'O Móbile'), (BALFALA, 'A Balança que Fala'), (FIOPES, 'O Fio Pesado'), (ENSAIO, 'O Ensaio'), (BALGRANDE, 'A Balança Grande')):
    print('  %s: giro %s, origem (%.2f, %.2f) no plano; porta %s; caixa %s' % (nm, rr.d, rr.ox, rr.oy, 'no fundo' if rr.exit_side == 'B' else 'na parede %s, em %.1f' % ({'L': 'esquerda', 'R': 'direita'}[rr.exit_side], rr.exit_off), tuple(round(v, 1) for v in rr.rect())))

# ── a planta do capítulo 2 para o jogo (src/scene/planta_cap2.json, aprovada pelo Pedro; DESIGN.md §125): só as salas que JÁ existem no jogo
# (as que têm `room`, a Room de verdade); as outras entram aqui quando forem feitas. plan.ts junta este arquivo ao do capítulo 1 com ?cap2=1. ──
JS2 = os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap2.json')
with open(JS2, 'w') as fh:
    json.dump({'_': 'gerado por tools/planta/planta_cap2.py (não edite à mão)',
               'salas': [{'n': S[i]['n'], 'd': r.room.d, 'x': round(r.room.ox, 3), 'z': round(r.room.oy, 3), 'andar': tab_of(r.yin),
                          'saida': [r.room.exit_side, r.room.exit_off], 'entrada': [r.room.ent_side, r.room.ent_off]}
                         for i, r in sorted(C2.items()) if getattr(r, 'room', None) is not None]},
              fh, ensure_ascii=False, indent=1)

if ONLY_CHECK or not OUT:
    sys.exit(0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    for p in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/TTF/DejaVuSans.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


X0, Y0, X1, Y1 = -2.0, -52.0, 106.0, 147.0
K = 5.4
PW, PH = int((X1 - X0) * K), int((Y1 - Y0) * K)
GAP = 22
TOP = 150
PROF_H = 330
W = 4 * PW + 5 * GAP
H = TOP + PH + PROF_H + 330
im = Image.new('RGB', (W, H), (232, 220, 190))
g = ImageDraw.Draw(im)
INK = (52, 40, 28)
PAPER = (240, 231, 207)
C1FILL = (226, 216, 192)
C1LINE = (168, 150, 120)
C2FILL = {'2': (236, 226, 248), 'T': (250, 242, 222), 'S': (222, 232, 240), 'F': (214, 230, 214)}
ROUTE = (176, 52, 32)
F_NUM, F_NAME, F_SM, F_TAB, F_T = font(30, True), font(17, True), font(14), font(30, True), font(40, True)
F_LEG = font(20)
F_C1 = font(13)


def T(panel, x, y):
    return (GAP + panel * (PW + GAP) + (x - X0) * K, TOP + (y - Y0) * K)


def dashed(pts, fill, width, dash=10):
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        L = math.hypot(bx - ax, by - ay)
        n = max(2, int(L // dash))
        for j in range(0, n, 2):
            g.line([(ax + (bx - ax) * j / n, ay + (by - ay) * j / n), (ax + (bx - ax) * min(n, j + 1) / n, ay + (by - ay) * min(n, j + 1) / n)], fill=fill, width=width)


def arrow_mid(pts, col, panel):
    # uma seta no meio do trecho mais longo do caminho (o sentido do trajeto)
    best = max(zip(pts, pts[1:]), key=lambda s: math.dist(s[0], s[1]))
    (ax, ay), (bx, by) = T(panel, *best[0]), T(panel, *best[1])
    mx, my = (ax + bx) / 2, (ay + by) / 2
    L = math.hypot(bx - ax, by - ay) or 1
    ux, uy = (bx - ax) / L, (by - ay) / L
    g.polygon([(mx + ux * 9, my + uy * 9), (mx - ux * 7 - uy * 7, my - uy * 7 + ux * 7), (mx - ux * 7 + uy * 7, my - uy * 7 - ux * 7)], fill=col)


c1_tabs = {i: sorted({tab_of(S[i]['y']), tab_of(S[i]['y'] + S[i].get('entY', 0)), tab_of(S[i]['y'] + S[i].get('exitDy', 0))} | ({'2'} if i == 11 else set())) for i in R1}
cor1_tab = {n: tb for n, pts, y, h, tb in COR1}


def hole_tabs_above(tabs_own):
    # o poço de um furo sobe da sala até o céu: aparece nas abas dela (cheio) e, como um anel, nas abas de cima
    k = min(TABS.index(t) for t in tabs_own)
    return TABS[:k]


ALL_HOLES = [(h, f, ['T'], SHORT1[i]) for i, (h, f) in HOLES1.items()]  # (o furo fica no teto do Átrio, no térreo; o 2º andar o vê como anel)
ALL_HOLES += [(C2[i].hole, 4, C2[i].tabs, C2[i].short) for i in SQUARE]
for panel, tb in enumerate(TABS):
    ox = GAP + panel * (PW + GAP)
    g.rectangle([ox, TOP, ox + PW, TOP + PH], fill=PAPER, outline=(150, 130, 100), width=2)
    for x in range(int(X0) // 10 * 10, int(X1) + 1, 10):
        g.line([T(panel, x, Y0), T(panel, x, Y1)], fill=(229, 218, 192))
    for y in range(int(Y0) // 10 * 10, int(Y1) + 1, 10):
        g.line([T(panel, X0, y), T(panel, X1, y)], fill=(229, 218, 192))
    g.text((ox + 8, TOP - 70), TAB_NAME[tb], fill=INK, font=F_TAB)
    g.text((ox + 8, TOP - 30), TAB_SUB[tb], fill=(90, 74, 52), font=F_SM)
    # o capítulo 1: as salas deste andar (pardas, com o nome pequeno); as dos outros andares, só o contorno apagado
    for i, r in R1.items():
        x0, y0, x1, y1 = r.rect()
        if tb in c1_tabs[i]:
            if i == 11:
                for vn, vr, vy0, vy1 in VOL1:
                    if vn.startswith('Biblioteca') and (tb != '2' or 'Átrio' in vn):
                        g.rectangle([T(panel, vr[0], vr[1]), T(panel, vr[2], vr[3])], fill=C1FILL, outline=C1LINE, width=2)
            else:
                g.rectangle([T(panel, x0, y0), T(panel, x1, y1)], fill=C1FILL, outline=C1LINE, width=2)
            cx, cy = T(panel, (x0 + x1) / 2, (y0 + y1) / 2)
            g.text((cx, cy), SHORT1[i], fill=(130, 112, 86), font=F_C1, anchor='mm')
        else:
            g.rectangle([T(panel, x0, y0), T(panel, x1, y1)], outline=(222, 210, 184), width=1)
    for n, pts, y, h, ctb in COR1:
        if ctb == tb and 'atalho' not in n:
            g.line([T(panel, *p) for p in pts], fill=(214, 200, 172), width=6)
    # o salão de pesos (o poço largo: aparece nos quatro andares)
    sx0, sy0, sx1, sy1 = SALAO
    g.rectangle([T(panel, sx0, sy0), T(panel, sx1, sy1)], fill=(206, 196, 170) if tb != 'F' else (196, 214, 196), outline=INK, width=3)
    for k in range(8):
        dashed([T(panel, sx0 + 1 + k * 2.4, sy0 + 1), T(panel, sx0 + 1 + k * 2.4, sy1 - 1)], (190, 178, 150), 1, 6)
    cx, cy = T(panel, (sx0 + sx1) / 2, (sy0 + sy1) / 2)
    if tb == 'F':
        g.text((cx, cy - 26), '18', fill=ROUTE, font=F_NUM, anchor='mm')
        g.text((cx, cy), 'Balança', fill=INK, font=F_NAME, anchor='mm')
        g.text((cx, cy + 18), 'Grande', fill=INK, font=F_NAME, anchor='mm')
        g.text((cx, cy + 38), '(o fundo)', fill=INK, font=F_SM, anchor='mm')
    else:
        g.text((cx, cy - 8), 'SALÃO', fill=INK, font=F_NAME, anchor='mm')
        g.text((cx, cy + 12), 'DE PESOS', fill=INK, font=F_NAME, anchor='mm')
        g.text((cx, cy + 32), {'2': '(o vão)', 'T': '(o vão)', 'S': '(o vão)'}[tb], fill=(90, 74, 52), font=F_SM, anchor='mm')
    # as salas do capítulo 2 deste andar
    for i, r in C2.items():
        if i == 118:
            continue
        x0, y0, x1, y1 = r.rect()
        if tb not in r.tabs:
            dashed([T(panel, x0, y0), T(panel, x1, y0), T(panel, x1, y1), T(panel, x0, y1), T(panel, x0, y0)], (176, 160, 140), 1, 8)
            continue
        col = C2FILL[tb]
        g.rectangle([T(panel, x0, y0), T(panel, x1, y1)], fill=col, outline=INK, width=3)
    # os corredores e o trajeto do capítulo 2 neste andar
    for nm, pts, y, half, a, b in COR2:
        if tab_of(y) != tb:
            continue
        P = [T(panel, *p) for p in pts]
        g.line(P, fill=(120, 86, 52), width=12)
        g.line(P, fill=(222, 196, 152), width=7)
        g.line(P, fill=ROUTE, width=3)
        arrow_mid(pts, ROUTE, panel)
    for nm, pts, y, half, _e in SPECIAL2:
        if tab_of(y) != tb:
            continue
        P = [T(panel, *p) for p in pts]
        g.line(P, fill=(120, 86, 52), width=12)
        g.line(P, fill=(222, 196, 152), width=7)
        g.line(P, fill=ROUTE, width=3)
    # os atalhos (verdes, tracejados) e as vistas (azuis, pontilhadas: o que se vê de onde)
    for nm, pts, kind in ATALHOS2:
        if kind == 'elevador':
            if tb in ('T', '2'):
                x, y = T(panel, *pts[0])
                g.rectangle([x - 9, y - 9, x + 9, y + 9], fill=(70, 140, 80), outline=INK, width=2)
                g.text((x - 12, y), 'elevador', fill=(40, 100, 50), font=F_SM, anchor='rm')
        elif kind == 'escada' and tb == 'F':
            dashed([T(panel, *p) for p in pts], (60, 130, 70), 5, 12)
        elif kind == 'grade' and tb == 'F':
            dashed([T(panel, *p) for p in pts], (60, 130, 70), 5, 12)
    if tb == '2':
        for a_, b_, txt in VIEWS[:1]:
            dashed([T(panel, *a_), T(panel, *b_)], (60, 90, 170), 3, 5)
    if tb == 'F':
        for a_, b_, txt in VIEWS[1:2] + VIEWS[3:]:
            dashed([T(panel, *a_), T(panel, *b_)], (60, 90, 170), 3, 5)
    # as portas novas da Biblioteca
    if tb == 'T':
        x, y = T(panel, *DOOR_BIB)
        g.rectangle([x - 6, y - 6, x + 6, y + 6], fill=(220, 120, 40), outline=INK, width=2)
        g.text((x - 10, y + 2), 'porta nova', fill=(160, 70, 20), font=F_SM, anchor='rt')
    if tb == '2':
        x, y = T(panel, *DOOR_BIB2)
        g.rectangle([x - 6, y - 6, x + 6, y + 6], fill=(220, 120, 40), outline=INK, width=2)
        g.text((x - 10, y + 2), 'porta alta', fill=(160, 70, 20), font=F_SM, anchor='rt')
    # o Poço de Carga e o Tribunal: o começo
    # os números e os nomes (por cima de tudo)
    for i, r in C2.items():
        if i == 118 or tb not in r.tabs:
            continue
        x0, y0, x1, y1 = r.rect()
        cx, cy = T(panel, (x0 + x1) / 2, (y0 + y1) / 2)
        num = NUM[i]
        if x1 - x0 < 6:
            g.text((cx, cy - 16), num, fill=ROUTE, font=F_NUM, anchor='mm')
            g.text((cx, T(panel, 0, y1)[1] + 4), 'o poço', fill=INK, font=F_NAME, anchor='mt')
            g.text((cx, T(panel, 0, y1)[1] + 22), 'que sobe', fill=INK, font=F_NAME, anchor='mt')
            continue
        g.text((cx, cy - 16), num, fill=ROUTE, font=F_NUM, anchor='mm')
        words = r.short.split(' ')
        lines, cur = [], ''
        for w_ in words:
            if len(cur + ' ' + w_) > 11 and cur:
                lines.append(cur)
                cur = w_
            else:
                cur = (cur + ' ' + w_).strip()
        lines.append(cur)
        for k, ln in enumerate(lines[:3]):
            g.text((cx, cy + 10 + k * 18), ln, fill=INK, font=F_NAME, anchor='mm')
        # sobe / desce: um triângulo no canto quando a sala muda de altura (para cima = sai mais alto do que entra)
        dy = r.yout - r.yin
        if abs(dy) > 0.5:
            tx, ty = T(panel, x1 - 2.2, y0 + 2.2)
            up = dy > 0
            g.polygon([(tx, ty - 9), (tx - 9, ty + 7), (tx + 9, ty + 7)] if up else [(tx, ty + 9), (tx - 9, ty - 7), (tx + 9, ty - 7)], fill=(60, 110, 190) if not up else (200, 120, 30))
            g.text((tx - 13, ty), ('%+.1f' % dy).replace('.', ','), fill=INK, font=F_SM, anchor='rm')
    # os furos: o da sala (céu claro dentro) e, nos andares de cima, o poço dele passando (anel); com `faces`, os desenhos das faces
    for (hx, hy), f, htab, nm in ALL_HOLES:
        x, y = T(panel, hx, hy)
        rr = HOLE_R * K
        if tb in htab:
            g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 250, 225), outline=(150, 110, 30) if f < 4 else (190, 60, 20), width=4)
        elif tb in hole_tabs_above(htab):
            g.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(150, 110, 30) if f < 4 else (190, 60, 20), width=3)
    if SHOW_FACES:
        groups = {}
        for (hx, hy), f, htab, nm in ALL_HOLES:
            if tb in htab or tb in hole_tabs_above(htab):
                groups.setdefault(f, []).append((hx, hy))
        need = {1: 1, 2: 2, 3: 3, 4: 4}
        for f, pts in groups.items():
            if len(pts) < need[f]:
                continue
            colf = (200, 140, 20) if f < 4 else (200, 60, 20)
            if f == 4:
                PP = [C2[i].hole for i in SQUARE] + [C2[SQUARE[0]].hole]
                dashed([T(panel, *p) for p in PP], colf, 4, 9)
            elif len(pts) > 1:
                dashed([T(panel, *p) for p in sorted(pts)], colf, 3, 8)
            xs = [p[0] for p in pts]
            ys = [p[1] for p in pts]
            lx, ly_ = T(panel, min(xs), min(ys))
            if f == 1:
                g.text((lx - 8, ly_ + 16), 'face 1', fill=colf, font=font(24, True))
            else:
                g.text((lx - 30, ly_ - 46), 'face %d' % f, fill=colf, font=font(24, True))
    # a rosa dos ventos e a escala
    nx_, ny_ = ox + PW - 40, TOP + 40
    g.polygon([(nx_, ny_ - 22), (nx_ - 9, ny_ + 6), (nx_ + 9, ny_ + 6)], fill=INK)
    g.text((nx_, ny_ + 18), 'N', fill=INK, font=F_SM, anchor='mm')
    sx, sy = ox + 14, TOP + PH - 20
    g.line([(sx, sy), (sx + 20 * K, sy)], fill=INK, width=3)
    g.text((sx + 10 * K, sy - 14), '20 m', fill=INK, font=F_SM, anchor='mm')

# o título
g.text((GAP, 18), 'Capítulo 2 · a planta (PROPOSTA) · os 4 andares, com o capítulo 1 em pardo' + (' · com as faces' if SHOW_FACES else ' · sem as faces'), fill=INK, font=F_T)

# ══ O PERFIL: a altura do jogador, sala por sala (por onde desce, por onde sobe, onde volta) ══
py0 = TOP + PH + 40
g.text((GAP, py0 - 6), 'O TRAJETO EM CORTE: a altura do chão por onde o jogador passa, sala por sala (o capítulo 1 termina no Tribunal, a +2,5 m)', fill=INK, font=font(24, True))
PROF = {100: 'Poço de|Carga', 101: 'A Placa', 102: 'Quatro|Pratos', 103: 'Contra-|peso', 104: 'Casa das|Máquinas', 105: 'Lousa de|Pedra', 106: 'Gangorras', 107: 'Balança|Acesa',
        108: 'Pontes', 109: 'Volta à|Biblioteca', 112: 'Lacuna', 113: 'Lousa|de Giz', 114: 'Móbile', 115: 'Balança|que Fala', 116: 'Fio|Pesado', 117: 'Ensaio'}
seq = [('Tribunal', 'cap. 1', 2.5, 2.5)] + [(('C' if i == 100 else 's' + NUM[i]), PROF[i], C2[i].yin, C2[i].yout) for i in [100, 101, 102, 103, 104, 105, 106, 107, 108, 109]]
seq += [('s9', 'Biblio-|teca', -1.5, 7.3), ('s10', 'Arquivo|Alto', 7.3, 7.3), ('s11', 'Mirante', 7.3, 7.3)] + [('s' + NUM[i], PROF[i], C2[i].yin, C2[i].yout) for i in [112, 113, 114, 115, 116, 117]] + [('s18', 'Balança|Grande', -16.0, -16.0)]
gx0, gx1 = GAP + 120, W - GAP - 20
gy_top, gy_bot = py0 + 50, py0 + PROF_H - 40
YMAX, YMIN = 10.0, -17.0


def GY(y):
    return gy_top + (YMAX - y) / (YMAX - YMIN) * (gy_bot - gy_top)


for lab, lo in [('2º andar', 5.0), ('térreo', -4.0), ('subsolo', -11.0), ('subsolo fundo', YMIN)]:
    pass
for y, lab in [(10, '+10'), (5, '+5'), (0, '0'), (-4, '-4'), (-11, '-11'), (-16, '-16')]:
    g.line([(gx0, GY(y)), (gx1, GY(y))], fill=(214, 200, 172) if y not in (5, -4, -11) else (170, 150, 120), width=1 if y not in (5, -4, -11) else 2)
    g.text((gx0 - 8, GY(y)), lab + ' m', fill=INK, font=F_SM, anchor='rm')
for lab, a, b in [('2º andar', 10, 5), ('térreo', 5, -4), ('subsolo', -4, -11), ('subsolo fundo', -11, -17)]:
    g.text((gx0 - 112, (GY(a) + GY(b)) / 2), lab, fill=(110, 90, 60), font=F_SM, anchor='lm')
n = len(seq)
step = (gx1 - gx0) / n
prev = None
for k, (lab, nm2, yin, yout) in enumerate(seq):
    xa, xb = gx0 + k * step + 6, gx0 + (k + 1) * step - 6
    col = ROUTE
    g.line([(xa, GY(yin)), (xb, GY(yout))], fill=col, width=6)
    if prev is not None:
        g.line([(prev[0], GY(prev[1])), (xa, GY(prev[1])), (xa, GY(yin))], fill=(120, 86, 52), width=3)
    prev = (xb, yout)
    g.text(((xa + xb) / 2, gy_bot + 8), lab, fill=ROUTE, font=font(18, True), anchor='mt')
    for j, ln in enumerate(nm2.split('|')):
        g.text(((xa + xb) / 2, gy_bot + 30 + j * 17), ln, fill=INK, font=font(14), anchor='mt')
# a legenda
ly = TOP + PH + PROF_H + 60
items = [(PAPER, C1FILL, 'sala do capítulo 1 (o andar dela)'), (PAPER, C2FILL['T'], 'sala do capítulo 2 (a cor é o andar)'), (PAPER, (206, 196, 170), 'o salão de pesos (um poço, nos 4 andares)'),
         (PAPER, (222, 196, 152), 'corredor, com o TRAJETO em vermelho (a seta é o sentido)'), (PAPER, (255, 250, 225), 'furo redondo de luz (o anel: o poço dele passando no andar de cima)')]
x = GAP
row = 0
for bg, col, t in items:
    wtxt = 70 + int(g.textlength(t, font=F_LEG))
    if x + wtxt > W - GAP:
        x, row = GAP, row + 1
    yy = ly + row * 34
    g.rectangle([x, yy, x + 30, yy + 22], fill=col, outline=INK, width=2)
    g.text((x + 40, yy + 1), t, fill=INK, font=F_LEG)
    x += wtxt
ly2 = ly + (row + 1) * 34 + 12
g.text((GAP, ly2), 'Números = as salas do capítulo 2 (C = o Poço de Carga). Triângulo azul = a sala desce (quanto, em metros); laranja = sobe. Verde: atalhos (elevador, escada de serviço do salão, grade da s5). Azul pontilhado: o que se vê de onde.', fill=INK, font=F_LEG)
g.text((GAP, ly2 + 32), 'O caminho: Tribunal → Poço de Carga (desce) → 1 a 3 pelo oeste, por baixo do capítulo 1 → 4 desce ao subsolo fundo → 5, 6 e 7 dão a volta POR BAIXO do salão → 8 e o poço que sobe → a Biblioteca (9) pela porta nova →', fill=INK, font=F_LEG)
g.text((GAP, ly2 + 62), 'elevador → 2º andar: 10 e 11 (o Mirante, de onde se vê o salão inteiro) → a espiral desce em volta do salão: 12 (oeste), 13 (norte), 14 (nordeste), 15 (leste), 16 (sul), 17 (oeste, embaixo) → 18, o fundo do salão.', fill=INK, font=F_LEG)
g.text((GAP, ly2 + 92), 'Face 4 = os furos das salas 4, 7, 11 e 14, nos cantos de um quadrado de %.0f m em volta do salão de pesos (no 2º andar, os quatro aparecem juntos; nos outros, o poço de quem está embaixo passa como um anel).' % LSQ, fill=INK, font=F_LEG)
im.save(OUT)
print('ok', W, H, OUT)
