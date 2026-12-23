2026-12-22T15:40:18.583Z
{
"subagent_type": "cenografo",
"description": "Objetos do 2º grupo de salas",
"run_in_background": true,
"prompt": "Você é o cenógrafo de «Sentença» (/home/user/dungeon-depths/apps/sentenca). Tarefa: a 2ª LEVA de objetos, aprovada pelo Pedro, em três salas PUBLICADAS do capítulo 2:
- s28 «O Moinho»: src/scene/rooms/c2contrapeso.ts (sacos, mó, farinha: era um lugar de trabalho);
- s29 «Onde Dormi»: src/scene/rooms/c2maquinas.ts (alguém dormiu ali);
- s37 «O Caracol»: src/scene/rooms/c2lacuna.ts (a parede enorme de frente, nua).
Confira pelo nome em src/story/roomnames.ts e nas salas que os arquivos são esses.

S=/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad

LEIA ANTES: CLAUDE.md da raiz; docs/props_salas.md (como foi a 1ª leva, o padrão a repetir); $S/props/pedido12.md; DIRECAO_DE_ARTE.md; as fichas das três salas no PUZZLES.md e os verificadores delas em tools/. O kit de objetos já existe: src/scene/quemPassou.ts (classe Passou: bancos, panos, potes, baldes, cestos, camas, tábuas...) e src/scene/rooms/cap1Props.ts (exemplo de uso). Reaproveite e só acrescente peça ao kit se faltar; as peças de moinho são novas. Faça um cap2Props.ts para estas salas. Os scripts de foto e de jogar da 1ª leva estão em $S/props/leva1/scripts (copie para $S/props/leva2/, não edite os originais).

REGRAS
1. Ande na sala INTEIRA antes (não só entrada e saída) e fotografe o ANTES.
2. Nada muda no puzzle: solução, alvos, alcance, visão, tempos. Nenhum objeto novo pode parecer pista, alvo, peça, glifo, gema ou furo redondo de luz, nem entrar na frente do arremesso ou da leitura. Nestas salas há peso, cordas, balança, giz: nada de saco, pedra ou roda nova que pareça PESO ou peça de reserva perto da máquina. Nenhum eco novo.
3. Todo objeto grande com colisão, passagem livre de 1,2 m, nada onde o dado ou o jogador fique preso; o jogador nunca atravessa.
4. Custo: até +15% de chamadas por vista (junte geometria), celular sem perda.
5. O motivo de cada objeto escrito (quem usou, por que está ali), coerente com HISTORIA.md. Textos novos: nenhum.
6. Assente tudo no chão, sem objetos se sobrepondo nem flutuando (o Pedro reparou nisso antes), com a mesma qualidade de textura e luz das salas.
7. Não mude forma da sala, portas nem planta.

VIZINHOS: outros três agentes trabalham na mesma árvore. NÃO toque em: scribe*.ts, engine/die.ts, types.ts, audio*.ts, ambience.ts, vestibulo.ts, chamaCurta.ts, respiro2.ts, cap1Props.ts, salas c4*. Se precisar mexer em quemPassou.ts, só acrescente. Não edite ROTEIRO.md nem DESIGN.md. Não encerre servidores nem navegadores que não sejam seus. Sem commit, sem git stash/checkout/reset.

MÁQUINA: 4 núcleos já cheios. Um navegador de cada vez; use o servidor que já está em http://127.0.0.1:5317 (sem recarga automática: recarregue a página); se ele cair, `bash $S/vivo/sobe.sh`. Comandos de até um minuto; o que for longo, em partes ou em segundo plano.

CONFERIR no fim: verificador de cada sala, colisão das três, cada puzzle resolvido no navegador com os objetos no lugar, tsc, i18n, contagem de chamadas antes/depois, sem erro na página.

ENTREGAR: em $S/props/leva2/, uma folha de antes e depois por sala (mesmo formato da 1ª leva: antes_depois_28_o_moinho.jpg, antes_depois_29_onde_dormi.jpg, antes_depois_37_o_caracol.jpg, sem interface na frente); docs/props_salas.md com a 2ª leva; a lista de sons que os objetos pedem (com posição), para o sonoplasta. No relato: o que pôs e por quê, o que foi testado e o que não foi, os custos, e qualquer defeito antigo que achar, sem esconder nada."
}