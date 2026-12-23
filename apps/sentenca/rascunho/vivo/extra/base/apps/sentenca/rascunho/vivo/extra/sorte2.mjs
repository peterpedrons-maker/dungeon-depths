import { readFileSync } from 'node:fs';
import { grafo, luz, passeios, aceita, salaDe } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const D='/tmp/claude-0/s/744101831698/scratchpad/';
const s1=JSON.parse(readFileSync(D+'s1.json'));const s2=JSON.parse(readFileSync(D+'s2.json'));
const key=h=>h.map((x,i)=>x.id+(i+1<h.length&&h[i+1].m-x.m<=0.375?'=':'>')).join('');
const uni=(a,b)=>{const m=new Map();for(const t of [...a,...b])m.set(t[0]+t[1],t);return [...m.values()]};
// s1: dois rastros quaisquer
{const S=salaDe(s1),G=grafo(S),tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));
 const W=new Map();passeios(G,'L',8,(ids,tr)=>{const u=uni(tr,[]);W.set(u.map(t=>t[0]+t[1]).sort().join(),u)});
 const E=[...W.values()];console.log('s1 conjuntos',E.length);const H=new Set();let c=0;
 const t0=Date.now();for(let i=0;i<E.length&&Date.now()-t0<40000;i++)for(let j=i;j<E.length;j+=1){H.add(key(luz(uni(E[i],E[j]),x=>tp.get(x),'L',s1.acesas)));c++;}
 console.log('s1 dois rastros ate 8: pares',c,'historias',H.size);
 // quem le a frase: rastros que visitam 3,5,1 nesta ordem, sem outra peca apagada, por tamanho
 const n={};let ok={};passeios(G,'L',10,(ids,tr)=>{const v=[...new Set(ids.filter(i=>/^B/.test(i)))];if(v.join()!==s1.ordem.join()||ids.at(-1)!=='B1')return;n[tr.length]=(n[tr.length]??0)+1;if(aceita(luz(tr,x=>tp.get(x),'L',s1.acesas),s1.ordem))ok[tr.length]=(ok[tr.length]??0)+1});
 console.log('s1 le a frase, acaba em B1: por tamanho',n,'certos',ok);}
{const S=salaDe(s2),G=grafo(S),tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));
 const N=new Map(),Q=new Map();passeios(G,'L',9,(ids,tr)=>{const u=uni(tr,[]);(ids[1]==='n1'?N:Q).set(u.map(t=>t[0]+t[1]).sort().join(),u)},id=>id!=='L');
 const f=(M)=>{const E=[...M.values()],H=new Map([['',[]]]);for(let i=0;i<E.length;i++)for(let j=i;j<E.length;j++){const h=luz(uni(E[i],E[j]),x=>tp.get(x),'L',[]);H.set(h.map(x=>x.id+x.m).join(),h)}return[E.length,H]};
 const[en,HN]=f(N);console.log('N',en,HN.size);const[es,HS]=f(Q);console.log('S',es,HS.size);
 const H=new Set();let ok=0;for(const a of HN.values())for(const b of HS.values()){const h=[...a,...b].sort((x,y)=>x.m-y.m);H.add(key(h));if(aceita(h,s2.ordem))ok++}
 console.log('s2 historias',H.size,'tempos',HN.size*HS.size,'certos',ok);
 // quem le a frase e poe cada palavra no braco certo, um passeio por braco
 const c=(arm,ord,fim)=>{const o={};passeios(G,'L',10,(ids,tr)=>{if(ids[1]!==arm)return;const v=[...new Set(ids.filter(i=>tp.get(i)==='estado'&&i!=='L'))];if(v.join()===ord&&ids.at(-1)===fim)o[tr.length]=(o[tr.length]??0)+1},id=>id!=='L');return o};
 console.log('le a frase N',c('n1','PEGAR,E','E'),'S',c('s1','PEDRA,ABRIR,PORTA','PORTA'));}
