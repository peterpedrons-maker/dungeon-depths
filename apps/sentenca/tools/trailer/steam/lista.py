"""A ORDEM DO TRAILER DA STEAM: (plano, segundo do clip em que começa, quantas BATIDAS dura, corte da imagem, parte da música).
A 96 por minuto, uma batida tem 0,625 s. monta.py monta a imagem e o som por aqui; musica.py escreve a música por aqui."""
BT = 0.625
# o caderno chega mais perto da folha, para a anotação se ler numa janela pequena: (x, y, tamanho), em fração do quadro
FOLHA = (0.16, 0.06, 0.76)
JANELA = (0.2, 0.2, 0.62)  # a janela de grade, com o Escrivão pequeno no fundo
LISTA = [
    ("parede_a", 0.2, 3, None, "A"),
    ("parede_b", 0.2, 3, None, "A"),
    ("parede_abre", 0.1, 7, None, "A"),
    ("caderno_porta", 0.1, 4, FOLHA, "B"),
    ("cartao_acha", 0, 3, None, "B"),
    ("parede_palpite1", 0.8, 5, None, "B"),
    ("cartao_errou", 0, 3, None, "B"),
    ("caderno_ponte", 0.1, 4, FOLHA, "B"),
    ("parede_palpite2", 0.8, 5, None, "B"),
    ("cartao_faces", 0, 3, None, "C"),
    ("face_fogo", 0.2, 6, None, "C"),
    ("face_peso", 0.1, 5, None, "C"),
    ("puz_lanterna", 0, 6, None, "C"),
    ("face_eco", 0.2, 7, None, "C"),
    ("face_deslizar", 0.2, 5, None, "C"),
    ("puz_entulho", 0, 5, None, "C"),
    ("mundo_agua", 0, 4, None, "D"),
    ("mundo_abismo", 0, 5, None, "D"),
    ("mundo_cidade", 0, 4, None, "D"),
    ("mundo_casacheia", 0, 4, None, "D"),
    ("mundo_escrivao", 0.6, 5, JANELA, "D"),
    ("parede_fim", 0.9, 4, None, "E"),
    ("fim_fogo", 0.1, 4, None, "E"),
    ("cartao_logo", 0, 9, None, "F"),
]
TEXTO = 1.7  # segundo do plano parede_abre em que a mensagem entra


def partes():
    P, t, ini = {}, 0.0, {}
    for nome, _, n, _, p in LISTA:
        ini[nome] = t
        P[p] = (P.get(p, (t,))[0], t + n * BT)
        t += n * BT
    P["texto"] = round((ini["parede_abre"] + TEXTO) / BT) * BT
    P["cortesC"] = [ini[x[0]] for x in LISTA if x[4] == "C"]
    return P
