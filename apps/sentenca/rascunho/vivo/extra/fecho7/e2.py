from e1 import ed
ed('src/ui/conto/vivo.ts',[
("const grao = (W: number, H: number) => {\n  if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;\n","""// (os murais dos créditos, ui/final/mural.ts, pintam cada pessoa numa folha pequena: guardam-se `n` tamanhos; nos filmes, um só)
let GRAOS: NonNullable<typeof GRAO>[] = [];
let quantosGraos = 1;
export const guardaGraos = (n: number) => { quantosGraos = n; if (n < 2) { GRAOS = []; GRAO = null; } };
const grao = (W: number, H: number) => {
  if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
  const ja = GRAOS.find((q) => q.W === W && q.H === H);
  if (ja) return (GRAO = ja);
"""),
("  return (GRAO = G);\n","  if (quantosGraos > 1) GRAOS = [...GRAOS.slice(1 - quantosGraos), G];\n  return (GRAO = G);\n"),
])
