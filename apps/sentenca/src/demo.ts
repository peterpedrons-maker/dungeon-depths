// A VERSÃO DEMO (DESIGN.md §224, docs/DEMO_VERCEL.md): `npm run build:demo` (`vite build --mode demo`) monta, do mesmo projeto, um jogo só
// com o capítulo 1 (na versão dura, o padrão), para o link neutro do Vercel. Na demo, nenhuma chave da URL abre outro capítulo, sala de teste ou
// vitrine; as estatísticas, os jogadores e os relatórios vão marcados DEMO (desde 16/12, só no vercel.app); o salvamento fica num espaço próprio do aparelho (o prefixo `demo:`).
// O Vite troca `import.meta.env.MODE` pelo texto do modo na hora do build: no jogo normal isto é `false` e os ramos da demo somem do pacote;
// na demo é `true` e os dos outros capítulos somem (o Rollup corta as importações que ficam sem uso).
export const DEMO = import.meta.env.MODE === 'demo';
// ATÉ QUE CAPÍTULO (DESIGN.md §337): o playtest leva só o começo do jogo (`node instalavel/monta.mjs --playtest --ate 3`); no jogo normal, 7. O Vite troca
// `__ATE__` pelo número, e as salas dos capítulos de depois saem do pacote, como na demo.
declare const __ATE__: number;
export const PARCIAL = __ATE__ < 7;
