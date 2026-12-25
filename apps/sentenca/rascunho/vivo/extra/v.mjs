import { vocabulario } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const V=vocabulario();
for (const w of 'eu esperar sino todos ouvir ele voltar depois alguem lembrar dizer ninguem vir luz ficar ver longe perto ir acima abaixo seguir abrir porta igual verdade n2 medo cair dentro tempo antes silencio som'.split(' ')) console.log(w, JSON.stringify(V.get(w))?.slice(0,160));
