import {corre,iguais} from '/home/user/dungeon-depths/apps/sentenca/src/scene/cinzaRegra.js';
const G={fogueiras:[{nome:'n3',achas:3,cai:null},{nome:'n0',achas:2,cai:'n2'},{nome:'n4',achas:3,cai:'n2'},{nome:'n1',achas:3,cai:'n3'},{nome:'n5',achas:2,cai:'n1'},{nome:'n2',achas:2,cai:'n5'}]};
const alvo=corre(G,['n3','n0','n4','n1','n5']).marcas;console.log(JSON.stringify(alvo));
const N=G.fogueiras.map(f=>f.nome);const seqs=[];(function r(a){if(a.length)seqs.push(a);for(const x of N)if(!a.includes(x))r([...a,x])})([]);
console.log(seqs.length,seqs.filter(s=>{const r=corre(G,s);return !r.morreu&&iguais(r.marcas,alvo)}).join(' | '));
console.log('todas',seqs.filter(s=>{const r=corre(G,s);return !r.morreu&&r.acesas===6}).join(' | '));
// testador que olha quantas fogueiras ficaram iguais: sobe o morro com trocas/insercoes, sem repetir
const ac=s=>corre(G,s).marcas.filter((m,i)=>m.est===alvo[i].est&&m.pedras.join()===alvo[i].pedras.join()).length;
const viz=s=>{const o=[];for(let i=0;i<s.length;i++){for(let j=i+1;j<s.length;j++){const q=[...s];[q[i],q[j]]=[q[j],q[i]];o.push(q)}o.push(s.filter((_,k)=>k!==i));for(const x of N)if(!s.includes(x)){const q=[...s];q[i]=x;o.push(q)}}for(const x of N)if(!s.includes(x))for(let i=0;i<=s.length;i++)o.push([...s.slice(0,i),x,...s.slice(i)]);return o};
const res=[];for(let rep=0;rep<4000;rep++){const visto=new Set();let c=seqs[Math.random()*seqs.length|0],a=ac(c),n=1;visto.add(c.join());while(a<6){let v=viz(c).filter(q=>q.length&&!visto.has(q.join()));if(!v.length||Math.random()<.03){const r=seqs.filter(q=>!visto.has(q.join()));v=[r[Math.random()*r.length|0]];c=v[0];visto.add(c.join());n++;a=ac(c);continue}const q=v[Math.random()*v.length|0];visto.add(q.join());n++;const b=ac(q);if(b>=a){a=b;c=q}}res.push(n)}
res.sort((a,b)=>a-b);console.log('morro: mediana',res[2000],'media',res.reduce((a,b)=>a+b)/4000,'5%',res[200]);
