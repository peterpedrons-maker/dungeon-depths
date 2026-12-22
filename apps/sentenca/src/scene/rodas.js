// AS RODAS DENTADAS (a s16 do capítulo 4, «Céu Pequeno»; docs/cap4/puzzles.md §16). JavaScript puro, sem dependências: a sala
// (rooms/c4ceupequeno.ts) e o verificador (tools/verify_c4_ceupequeno.mjs) usam ESTE arquivo. Os tipos estão em rodas.d.ts.
//
// Rodas iguais num quadro de eixos. Duas em eixos vizinhos engrenam e viram ao contrário uma da outra; três em roda (uma volta ímpar) travam. A do
// prato puxa todas as que se ligam a ela. A roda presa no grampo, se for puxada, trava tudo.
export function rodasRegra(SALA) {
  const Q = SALA.quadro;
  const EIXOS = SALA.eixos;
  const pos = Object.fromEntries(EIXOS.map((e) => [e.id, [Q.z0 + (e.c + (e.f % 2) / 2) * Q.passo, Q.y0 - e.f * Q.passo * 0.8660254]]));
  const IDS = EIXOS.map((e) => e.id);
  const VIZ = Object.fromEntries(IDS.map((a) => [a, IDS.filter((b) => b !== a && Math.abs(Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]) - Q.passo) < 0.01 * Q.passo)]));
  const FIXA = Object.fromEntries(EIXOS.filter((e) => e.fixa).map((e) => [e.fixa, e.id]));
  const LIVRES = EIXOS.filter((e) => !e.fixa).map((e) => e.id);
  // `tem(id)`: há roda no eixo? Devolve para que lado cada roda puxada vira (1 = como a do prato, -1 = ao contrário) e se a máquina trava
  const puxa = (tem) => {
    const lado = { [FIXA.prato]: 1 };
    const fila = [FIXA.prato];
    let trava = false;
    for (const a of fila)
      for (const b of VIZ[a]) {
        if (!tem(b)) continue;
        if (lado[b] === undefined) {
          lado[b] = -lado[a];
          fila.push(b);
        } else if (lado[b] === lado[a]) trava = true;
      }
    if (lado[FIXA.grampo] !== undefined) trava = true;
    return { lado, trava };
  };
  const cheio = (em) => (id) => !!EIXOS.find((e) => e.id === id).fixa || !!em[id];
  // a máquina faz o que tem de fazer: a porta sobe e a tranca corre, cada uma puxada para o lado dela
  const anda = (em) => {
    const { lado, trava } = puxa(cheio(em));
    return !trava && lado[FIXA.porta] === SALA.sentido.porta && lado[FIXA.tranca] === SALA.sentido.tranca;
  };
  return { pos, IDS, VIZ, FIXA, LIVRES, puxa, cheio, anda };
}
