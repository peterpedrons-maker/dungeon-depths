// A VIGA NUM PÉ SÓ (a s13 do capítulo 4, «Debaixo do Templo»; docs/cap4/puzzles.md §13). JavaScript puro, sem dependências: a sala
// (rooms/c4debaixodotemplo.ts) e o verificador (tools/verify_c4_debaixodotemplo.mjs) usam ESTE arquivo. Os tipos estão em viga.d.ts.
//
// A regra é a do mundo, sem exceção: uma viga de pedra, centrada no apoio do MEIO (o peso dela não puxa para lado nenhum), com outro apoio na
// ponta oeste. Cada coisa em cima ou pendurada nela puxa para o lado em que está: o PESO vezes a DISTÂNCIA até o meio (em casas da régua).
//   - sem o apoio do meio, a viga cai;
//   - com os dois apoios, ela fica enquanto não pender para o leste (o apoio do oeste segura o que pende para ele);
//   - só com o do meio, ela fica se os dois lados puxam igual.
// `em`: { casa: coisa | null } (as casas redondas e o gancho em que está o fardo); `solto`: o que está em cima da viga sem ser de casa (o dado de
// Peso, o eco dele), pela casa em que está.
export function vigaRegra(SALA) {
  const D = Object.fromEntries(SALA.casas.filter((c) => c.d !== undefined).map((c) => [c.id, c.d]));
  const MEIO = SALA.casas.find((c) => c.apoio === 'meio').id;
  const PONTA = SALA.casas.find((c) => c.apoio === 'ponta').id;
  const peso = (t) => (t ? SALA.pesos[t.replace(/\d+$/, '')] : 0);
  // para onde a viga pende: negativo = oeste, positivo = leste, 0 = parada
  const pende = (em, solto = []) => {
    let s = 0;
    for (const [id, d] of Object.entries(D)) s += peso(em[id]) * d;
    for (const id of solto) s += SALA.pesos.dado * D[id];
    return s;
  };
  const fica = (em, solto = []) => {
    if (!em[MEIO]) return false;
    const s = pende(em, solto);
    return em[PONTA] ? s <= 0 : s === 0;
  };
  // a passagem livre: a ponta sem apoio e a viga de pé
  const livre = (em, solto = []) => !em[PONTA] && fica(em, solto);
  return { D, MEIO, PONTA, peso, pende, fica, livre };
}
