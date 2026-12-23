import {readFileSync} from 'node:fs';import * as M from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
for(const f of ['s1','s2']){const B=JSON.parse(readFileSync(new URL(f+'.json',import.meta.url)));const S=M.salaDe(B);const G=M.grafo(S);
 let e=0;for(const[k,v]of G)e+=v.length;console.log(f,'arestas',e/2,'faixas',B.faixas.length);
 const tp=Object.fromEntries(B.paradas.map(p=>[p.id,p.tipo]));
 console.time('arv');const A=M.arvores(G,k=>tp[k],'L',B.acesas,B.ordem,1e-6);console.timeEnd('arv');console.log(A.length,JSON.stringify(A));
 console.log(M.historia(S,B.solucao,'L',B.acesas).map(x=>x.id+'@'+(x.t*2.5).toFixed(1)).join(' '));}
