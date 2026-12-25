import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/tools/verify_c6_fundo.mjs'
ed(P,[
("const cx = S.laminas.map((l) =>","// (a fronha, uma folha a mais ao lado da V3, tapa como as outras; o tanque é baixo: só fecha a passagem)\nconst cx = [...S.laminas, S.fronha].map((l) =>"),
("  if (menos.includes(S.laminas[i].id)) return false;","  if (menos.includes([...S.laminas, S.fronha][i].id)) return false;"),
("  const r = chega(S.caixa, [...cx, corpo], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);","  const TQ = S.tanque.rects;\n  const r = chega(S.caixa, [...cx, ...TQ, corpo], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);"),
("chega(S.caixa, [...cx, [ELA[0] - 3,","chega(S.caixa, [...cx, ...TQ, [ELA[0] - 3,"),
("  check(longe([S.mundo.saida.x, -0.7]), 'e sem passar a menos de 3 m dela');\n",
"""  check(longe([S.mundo.saida.x, -0.7]), 'e sem passar a menos de 3 m dela');
  // O CAMINHO: quem ainda não passou diante dele (não cruzou a linha que sai dele para o norte) só a vê de perto dele
  {
    check(S.tanque.alto < 1 && TQ.every((t) => t[1] - S.patamar.degraus.zLow > 2), 'o tanque vê-se por cima, e fica a mais de 2 m do pé da escada');
    const antes = chega(S.caixa, [...cx, ...TQ, corpo, [ELE[0] - 0.1, S.caixa.Z0, ELE[0] + 0.1, ELE[1] + 0.07]], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);
    let [vem, longeDele] = [0, 0];
    for (let x = S.caixa.X0 + 0.3; x < S.caixa.X1; x += 0.2) for (let z = S.caixa.Z0 + 0.3; z < S.caixa.Z1; z += 0.2) if (antes([x, z]) && [ELA, [S.corpo[0], S.corpo[2]], [S.corpo[3], S.corpo[2]]].some((c) => livre([x, z], c))) (vem++, Math.hypot(x - ELE[0], z - ELE[1]) > 4.6 && longeDele++);
    check(!longeDele, `antes de passar diante dele, ela só se vê a menos de 4,6 m dele (${vem} lugares; mais longe, ${longeDele})`);
  }
"""),
])
