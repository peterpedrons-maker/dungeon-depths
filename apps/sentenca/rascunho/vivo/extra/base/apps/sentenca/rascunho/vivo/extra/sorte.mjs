import { readFileSync } from 'node:fs';
import { grafo, luz, passeios, aceita, salaDe } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const D='/tmp/claude-0/s/744101831698/scratchpad/';
const s1=JSON.parse(readFileSync(D+'s1.json'));const s2=JSON.parse(readFileSync(D+'s2.json'));
const key=h=>h.map((x,i)=>x.id+(i+1<h.length&&h[i+1].m-x.m<=0.375?'=':'>')).join('');
{const S=salaDe(s1);const G=grafo(S);const tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));
 for(const K of [8,9,10,11,12,13]){const H=new Set();let n=0,ok=0,p=0,meio=0,meioOk=0,meioH=new Set();passeios(G,'L',K,(ids,tr,pr)=>{n++;const h=luz(tr,x=>tp.get(x),'L',s1.acesas);H.add(key(h));const a=aceita(h,s1.ordem);if(a){ok++;if(tr.length===K)p+=pr;}
   const v=[...new Set(ids.filter(i=>/^B/.test(i)))];if(v.join()===s1.ordem.join()){meio++;meioH.add(key(h));if(a)meioOk++;}});
  console.log('s1 K',K,'passeios',n,'historias',H.size,'certos',ok,'p acaso(K exato)',p,'| visita 3,5,1:',meio,'certos',meioOk,'hist',meioH.size,K===10?[...meioH].join(' '):'');}}
{const S=salaDe(s2);const G=grafo(S);const tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));
 for(const K of [8,9,10,11]){const N=new Map(),Q=new Map();let n=0;
  passeios(G,'L',K,(ids,tr)=>{n++;const h=luz(tr,x=>tp.get(x),'L',[]);const norte=['n1'].includes(ids[1]);(norte?N:Q).set(h.map(x=>x.id+x.m).join(),h);},(id)=>id!=='L');
  const H=new Set();let ok=0,pares=0,meio=0,mo=new Set();N.set('',[]);Q.set('',[]);
  for(const a of N.values())for(const b of Q.values()){pares++;const h=[...a,...b].sort((x,y)=>x.m-y.m);H.add(key(h));if(aceita(h,s2.ordem))ok++;
   if(a.map(x=>x.id).join()==='PEGAR,E'&&b.map(x=>x.id).join()==='PEDRA,ABRIR,PORTA'){meio++;mo.add(key(h));}}
  console.log('s2 K',K,'passeios',n,'braco N',N.size,'braco S',Q.size,'pares',pares,'historias',H.size,'certos',ok,'| sabe a frase: tempos',meio,'ordens',mo.size,K===9?[...mo].join(' '):'');}}
