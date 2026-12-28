"""A ORDEM DO TRAILER DA STEAM: (plano, segundo do clip em que começa, quantas BATIDAS dura, corte da imagem, parte da música).
A 96 por minuto, uma batida tem 0,625 s. monta.py monta a imagem e o som por aqui; musica.py escreve a música por aqui."""
BT = 0.625
# o caderno chega mais perto da folha, para a anotação se ler numa janela pequena: (x, y, tamanho), em fração do quadro
FOLHA = (0.16, 0.06, 0.76)
LISTA = [
    ("dado_acorda", 0.75, 9, None, "Z"),  # acorda, leva um susto, olha em volta e diz a 1ª frase
    ("dado_acorda", 9.35, 6, None, "Z"),  # a 2ª frase, no mesmo quadro (a câmera não muda de lugar: Pedro); daí, corte seco para a parede
    ("parede_a", 0.2, 4, None, "A"),
    ("parede_b", 0.2, 8, None, "A"),  # a mensagem por cima dela, e corte seco para as salas
    ("face_fogo", 0.3, 5, None, "C"),
    # um puzzle de fogo só, e o resto Eco, giz, Troca e Deslizar (Pedro, 28/12)
    ("eco_ponte", 0, 7, None, "C"),
    ("eco_sinos", 0.05, 4, None, "C"),
    ("puz_espelhos", 0.3, 4, None, "C"),
    ("caderno_porta", 0.1, 4, FOLHA, "B"),
    ("cartao_acha", 0, 3, None, "B"),
    ("parede_palpite1", 0.8, 5, None, "B"),  # a parede anotada aparece UMA vez (Pedro)
    ("cartao_faces", 0, 3, None, "G"),
    ("puz_lanterna", 0, 5, None, "G"),
    ("puz_relogio", 0, 6, None, "G"),
    ("giz_escreve", 0.05, 4, None, "G"),  # quem joga escreve, e corte seco para quem lê
    ("giz_responde", 0.6, 8, None, "G"),  # o eco chega, lê e responde: a última cena antes do mundo
    ("mundo_agua", 0, 5, None, "D"),
    ("mundo_cidade", 0.2, 5, None, "D"),
    ("mundo_abismo", 0.2, 5, None, "D"),
    ("mundo_escrivao", 0.4, 6, None, "D"),
    ("fim_tunel", 0.1, 6, None, "E"),
    ("fim_luz", 0.1, 5, None, "E"),
    ("cartao_logo", 0, 13, None, "F"),
]
FALAS = (4, 9)  # as batidas em que o dado fala a primeira vez e a segunda
TEXTO = 1.725  # segundo do plano parede_b em que o cartão da mensagem entra (a letra aparece 0,15 s depois, na 3ª batida)
AINDA = 1.875  # quantos segundos depois da mensagem vem o «Ainda.»


def partes():
    P, t, ini = {}, 0.0, {}
    for nome, _, n, _, p in LISTA:
        ini[nome] = t
        P[p] = (P.get(p, (t,))[0], t + n * BT)
        t += n * BT
    P["texto"] = round((ini["parede_b"] + TEXTO) / BT) * BT
    P["ainda"] = P["texto"] + AINDA
    P["falas"] = [x * BT for x in FALAS]
    P["cortes"] = {q: [ini[x[0]] for x in LISTA if x[4] == q] for q in "CG"}
    return P
