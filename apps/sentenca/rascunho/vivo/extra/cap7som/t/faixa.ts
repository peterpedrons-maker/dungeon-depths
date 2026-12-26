import { trecho7, creditos7, fecho7, creditosSecretos } from '/home/user/dungeon-depths/apps/sentenca/src/scene/music7';
import { readFileSync } from 'node:fs';
const man = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/public/audio/inst/manifest.json','utf8'));
const L:any[]=[]; const K:any={conf:['confirmado','marca','degrau','pedra','giz','passos','volta','clique','fogo','cinza'],nao:['boato','risco','atravessa','apaga','desfaz','manto','sobe','fora','vento'],denovo:['escreve','linhas','paratras','giz','pega','cai','baque','sacode','lanca']};
for (const id in K) for (const k of K[id]) { const T=trecho7(id as any,k); if(!T) console.log('SEM',id,k); T?.notas.forEach(n=>L.push([id+'.'+k,n])); }
for (const c of ['conf','nao','denovo'] as const){ const N=creditos7(c,85); console.log(c,'notas',N.length,'fim',N.at(-1)!.t.toFixed(1)); let mx=0; for(let t=0;t<85;t+=.25){mx=Math.max(mx,N.filter(n=>n.t<=t&&n.t+3>t).length)} console.log('vozes em 3 s max',mx); N.forEach(n=>L.push(['cred.'+c,n])); for(const k of[-1,0,1,2]) fecho7(c,k).forEach(n=>L.push(['fecho',n])); }
creditosSecretos(85).forEach(n=>L.push(['sec',n]));
const bad:any={}; for(const [w,n] of L){ const m=man[n.inst]; if(!m){console.log('SEM INST',n.inst);continue} const d=Math.min(...m.map((x:number)=>Math.abs(x-n.midi))); if(d>3){const q=n.inst+' '+n.midi; (bad[q]??=new Set()).add(w+'('+d+')');} }
for(const q in bad) console.log(q,[...bad[q]].join(' '));
