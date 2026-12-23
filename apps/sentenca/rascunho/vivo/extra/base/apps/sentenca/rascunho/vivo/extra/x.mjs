import { arvores, grafo, salaDe, lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const {SALA:B}=lerSala('c5pedramolhada');const S=salaDe(B),G=grafo(S);const t=new Map(S.paradas.map(p=>[p.id,p.tipo]));
console.log('X marco',JSON.stringify(arvores(G,i=>i==='X'?'marco':t.get(i),'L',[],B.ordem,1e-6)));
console.log('X apagado',JSON.stringify(arvores(G,i=>t.get(i),'L',[],B.ordem,1e-6)));
for(const w of ['n3','n5','n1']){const o=B.ordem.filter(i=>B.paradas.find(p=>p.id===i).n!==w);console.log('sem',w,arvores(G,i=>t.get(i),'L',B.acesas,o,1e-6).length)}
let n=0;const perm=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perm(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));for(const p of perm(B.ordem))console.log(p.join(),arvores(G,i=>t.get(i),'L',B.acesas,p,1e-6).length);
