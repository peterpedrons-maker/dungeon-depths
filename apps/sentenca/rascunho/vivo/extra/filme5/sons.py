# gera sons_ms.tsv: plano, ms no plano, ms no filme (sem a parede), ms no vídeo (com os 3 s da parede), o que acontece
D='/tmp/claude-0/s/744101831698/scratchpad/filme5/'
d=[5.5,5.5,5.5,6.5,4.5,7.5,5,5,5.5,5.5,6,4.5,6,7.5]
ini=[sum(d[:i]) for i in range(14)]
giz={5:"0-875 1083-1167 1500-1750 1875-2125 2292-2542 2667-2917 3125-3209 3375-3459 3583-3709 3833-3917 4083-4167 4458-4500",
6:"0-625 833-917 1250-1459 1583-1834 2000-2209 2333-2584 2750-2875 3000-3125 3208-3334 3458-3542 3708-3792 4083-4167 4292-4375 4500-4625 4792-4917 5000-5125 5250-5334 5542-5625 5750-5875 5958-6084 6333-6625 6792-7000 7125-7375",
7:"0-84 292-667 958-1292 1542-1625 1750-1834 2042-2125 2292-2375 2583-3875 3958-4209 4333-4584 4792-5000",
8:"42-292 500-750 917-959 1083-1125 1250-1292 1417-1459 1625-2500 2583-2750 2833-3000 3125-3292 3417-3459 3583-3625 3750-3834 3917-3959",
9:"4458-5500",11:"0-84 167-209 250-334 500-1250 1292-1459 1500-1667 1792-1917 2000-2125 2250-2292 2375-2417 2542-2584 2667-2709 5125-6000",
12:"42-125 167-209 250-334 375-417 458-500 542-584 625-667 708-750 792-834 2125-4417",
13:"0-42 333-459 917-1250 1458-1667 1875-2000 2167-2292 2458-2625 2792-2959 3375-5417 5542-5917",
14:"0-209 458-542 917-1084 1167-1334 1500-1875 2042-2125 2375-2500 2708-4000 4292-4417 4667-5959 6208-6334",
4:"3920-4550 4550-5450 5450-6020 6200-6230"}
ev={
1:[(0,'o ar da Casa; longe, à direita, o giz de outro (contínuo)'),(250,'o pó começa a juntar-se, dos pés para cima'),(2350,'inteiro; primeira respiração'),(2450,'abraça os ombros: frio (respira a tremer)'),(3150,'põe-se na ponta dos pés, olha para cima'),(4450,'pousa os calcanhares'),(4750,'vira a cabeça: ouviu o giz')],
2:[(0,'anda descalço, devagar'),(1250,'para diante do glifo grande; a mão chega-se a ele'),(1750,'volta a andar, a mão ao longo da linha (pele na pedra, leve); passada longa: um pé pousa por volta dos 3570'),(0,'o giz do outro, cada vez mais perto, até ao fim do plano')],
3:[(0,'o giz do outro CALA-SE no corte'),(420,'o banco bate, 1.ª'),(1020,'o banco bate, 2.ª'),(1580,'o banco bate, 3.ª, mais fraca'),(750,'ele para'),(1950,'o giz, que rolava no chão, para contra o pé dele'),(2200,'o banco assenta: silêncio'),(2450,'olha para um lado'),(3050,'olha para o outro'),(3700,'baixa-se para o pano'),(4020,'dois dedos no pano, 1.º toque, mole'),(4380,'2.º toque')],
4:[(0,'puxa o pano do banco'),(620,'ergue-o'),(900,'fá-lo rodar para as costas'),(1420,'o pano cai nos ombros'),(1800,'vestido; os ombros descem: suspiro'),(2300,'larga a gola, baixa-se'),(2950,'apanha o giz do chão'),(3420,'levanta-se'),(3600,'a mão FOGE para a parede'),(3920,'o giz toca a parede; escreve (igual ao de antes)'),(4720,'agarra o pulso com a outra mão, puxa (esforço; os pés escorregam até ao fim, fora do quadro)'),(6200,'o ponto do glifo: um toque')],
5:[(300,'o glifo solta-se da parede e vira balão'),(3000,'o balão sai pelo buraquinho; a luz treme'),(3150,'um fio de pó cai'),(3720,'sobe o capuz (pano)')],
6:[(0,'passos leves de quatro pessoas, da esquerda para a direita, a passar por nós (quase contínuo até 4500)'),(600,'linha do Contador: 4 palavras, de 420 em 420 ms'),(3600,'a da trança para; os outros seguem'),(3950,'a mão livre dele abre-se'),(4950,'ela aconchega a manta (pano)'),(5350,'ela segue; passos só dela, até ao fim')],
7:[(200,'balão 1 nasce'),(1180,'balão 1 chega ao buraquinho'),(1100,'balão 2 nasce'),(2080,'balão 2 chega'),(2200,'linha do Contador: 3 palavras'),(3250,'o pó engrossa na coluna de luz'),(4000,'UMA BOTA pousa, pesada'),(4450,'a outra bota')],
8:[(420,'bota'),(900,'bota'),(1380,'bota'),(1860,'bota; para'),(2950,'o braço sobe (pano)'),(3600,'toca no ombro, 1.º'),(3950,'2.º toque: o giz CALA-SE')],
9:[(300,'o capuz vira-se'),(1150,'estende o giz'),(1750,'o alto pega nele'),(2250,'o manto começa a escorregar, devagar'),(2840,'solto, no ar'),(3400,'sobe pelos ombros do alto'),(3720,'assenta'),(4360,'o capuz'),(4400,'o giz na parede: recomeça')],
10:[(250,'abre e fecha a mão, 1.ª'),(620,'2.ª'),(850,'ri (sopro, sem voz)'),(1120,'salta'),(1620,'pousa, descalço'),(1950,'o frio: treme'),(2350,'os pontinhos começam, dos pés para cima (até 3850)'),(3400,'olha a luz através da palma'),(3800,'anda, sem peso'),(4600,'senta-se no banco comprido (quase nada)')],
11:[(20,'tamancos de 190 em 190 ms, sete vezes, até 1160'),(800,'linha do Contador: 4 palavras'),(1680,'salta'),(2080,'os tamancos caem juntos'),(2420,'puxa a barra do manto, 1.ª'),(2660,'2.ª'),(2700,'o giz CALA-SE'),(3050,'o giz passa de mão; e a trouxa cai no chão (3210)'),(3220,'o manto escorrega'),(3700,'cai em cima dela; sobra pano no chão'),(4100,'ela arrasta o pano até ao banco'),(4720,'salta para o banco'),(4980,'em cima (madeira)'),(5120,'o giz recomeça')],
12:[(185,'passo pesado; outro aos 450'),(550,'toca no ombro, 1.º'),(800,'2.º: o giz CALA-SE'),(1120,'o giz passa'),(1180,'o manto escorrega'),(1580,'assenta, com esforço'),(1860,'ela salta do banco (tamancos), e desfaz-se em pontinhos'),(2020,'o capuz'),(2100,'o giz recomeça, mais grosso'),(2550,'a câmera abre até 3750: três no banco, mãos para o braseiro apagado (nada arde)')],
13:[(250,'conta: 1.º dedo'),(550,'2.º'),(850,'3.º'),(1150,'4.º; a câmera começa a recuar'),(1450,'5.º'),(1800,'fecha a mão'),(5300,'a câmera para; o giz, muito longe, sem parar')],
14:[(350,'1.º dedo'),(1350,'2.º'),(2350,'3.º'),(3350,'4.º (fica em quatro)'),(700,'a sombra entra; passos, sem se saber de quem'),(3700,'a sombra para'),(4400,'o braço da sombra sobe'),(6100,'a mão da sombra junto ao ombro'),(6300,'o giz CALA-SE. Nada mais, nem respiração'),(7000,'escurece até preto (7500)')]}
L=['plano\tms_no_plano\tms_no_filme\tms_no_video\to que se ouve']
for t,n in [(350,'risco do Contador: o tampo'),(780,'risco: 1.º pé'),(1130,'risco: 2.º pé'),(1480,'risco: 3.º pé'),(2050,'a tela entra por entre as pernas (até 3000)')]: L.append(f'parede abre\t{t}\t\t{t}\t{n}')
for p in range(1,15):
    i=round(ini[p-1]*1000)
    e=[(t,n) for t,n in ev[p]]
    for t,n in sorted(e): L.append(f'{p}\t{t}\t{i+t}\t{i+t+3000}\t{n}')
    if p in giz: L.append(f'{p}\tgiz\t\t\tgiz na parede, traço a traço (ms no plano): '+giz[p])
for t,n in [(0,'do preto, o desenho encolhe para o muro (até 1150)'),(1950,'o Contador fecha a mão: a harpa, uma nota')]: L.append(f'parede fecha\t{t}\t\t{83000+t}\t{n}')
open(D+'sons_ms.tsv','w').write('\n'.join(L)+'\n'); print(len(L), sum(d))
