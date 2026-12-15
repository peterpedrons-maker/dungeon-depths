// A MESA DE LUZ (a gema da volta, `volta`, na Ala das Pedras da Biblioteca; só com o capítulo 3 e depois de o dado ganhar o Eco; DESIGN.md §223;
// PUZZLES.md Sala 11.1). A regra num lugar só: a sala (rooms/biblioteca.ts) e o verificador (tools/verify_bib_volta.mjs) importam daqui.
// - Uma CAMA DE BRASAS de ferro, de pé como uma mesa: três fileiras de cinco casas (a casa cabe um dado). As três casas do meio de cada fileira
//   formam uma grade 3 × 3, a grade dos glifos; nela, cinco casas são FURADAS no desenho de MAIS (a cruz). Debaixo da mesa, no chão, uma laje com
//   três COVAS no desenho de MENOS (a fileira do meio).
// - A cama arde enquanto alguém a alimenta (a regra da vigília do capítulo 3): o dado de Fogo parado numa casa, ou o eco dele.
// - Acesa, a luz desce por todo furo ABERTO e faz uma mancha no chão, embaixo dele.
// - Um furo fecha de dois jeitos: o DADO parado em cima dele (qualquer face: o corpo dele tapa) ou o PESO numa casa (cada casa é uma plaquinha
//   que afunda com o Peso e passa o furo para baixo de um lábio de pedra). O eco não tem corpo: o eco do Fogo deixa o furo aberto; o eco do Peso
//   pesa (como em toda placa), e fecha.
// - O NICHO da gema abre quando a luz cai só nas covas: as três acesas e nenhuma mancha fora delas.

export const LINHAS = 3;
export const COLUNAS = 5;
export const CASAS = LINHAS * COLUNAS; // 15
// a casa (linha, coluna) da cama → a casa da grade 3 × 3 do glifo (0 a 8), ou −1 nas colunas da ponta (sem furo)
export const grade = (casa) => {
  const r = Math.floor(casa / COLUNAS);
  const c = casa % COLUNAS;
  return c >= 1 && c <= 3 ? r * 3 + (c - 1) : -1;
};
export const FUROS = [1, 3, 4, 5, 7]; // MAIS (lexicon.json: mais)
export const COVAS = [3, 4, 5]; // MENOS (lexicon.json: menos)
export const FOGO = 3;
export const PESO = 2;

// `dado` e `eco`: null (fora da cama) ou { casa, face }. Devolve as casas da grade com mancha de luz, em ordem
export function luz(dado, eco) {
  const arde = (dado && dado.face === FOGO) || (eco && eco.face === FOGO);
  if (!arde) return [];
  const fechado = new Set();
  if (dado) fechado.add(grade(dado.casa));
  if (eco && eco.face === PESO) fechado.add(grade(eco.casa));
  return FUROS.filter((g) => !fechado.has(g));
}
// as plaquinhas afundadas (para o desenho): onde há peso
export const afunda = (casa, dado, eco) => (dado && dado.casa === casa && dado.face === PESO) || (eco && eco.casa === casa && eco.face === PESO);
export function abre(dado, eco) {
  const l = luz(dado, eco);
  return l.length === COVAS.length && COVAS.every((g) => l.includes(g));
}
