// calhas a..g = 0..6 na ordem certa. U sem nome. Distância (frases) de cada ordem inicial até a certa; com as duas palavras, só ACIMA, só ABAIXO
const key=p=>p.join('');
const viz=(p,U,ws)=>{const o=[];for(let s=0;s<7;s++)if(s!==U){const q=p.filter(x=>x!==s);for(let r=0;r<7;r++)if(r!==U&&r!==s)for(const w of ws){const i=q.indexOf(r)+(w<0?1:0);const n=[...q.slice(0,i),s,...q.slice(i)];if(key(n)!==key(p))o.push([n,s,w,r])}}return o};
const C=[[1,3,0],[2,6,1],[6,5,0],[4,6,2],[5,2,0],[4,0,1],[1,5,0]];const E=[2,4,1],X=[5,0,6];
const F=(c,s,x)=>s<c[2]?x:c[0]<c[1]?(x>=c[0]&&x<c[1]?c[1]:x):(x<=c[0]&&x>c[1]?c[1]:x);
export const certas=p=>[0,1,2].filter(s=>{let z=E[s];for(const i of p)z=F(C[i],s,z);return z===X[s]}).length;
const T=[0,1,2,3,4,5,6];
// de trás para a frente: distância com movimentos invertidos = BFS a partir de cada inicial é caro; BFS geral do grafo (arestas dirigidas) invertido
const perms=[];(function r(p,k){if(k===7){perms.push([...p]);return}for(let i=k;i<7;i++){[p[k],p[i]]=[p[i],p[k]];r(p,k+1);[p[k],p[i]]=[p[i],p[k]]}})([...T],0);
for(let U=1;U<=5;U++){
 const D={};for(const [nm,ws] of [['2',[1,-1]],['A',[1]],['B',[-1]]]){const rev=new Map();for(const p of perms){const k=key(p);for(const [n,s,w,r] of viz(p,U,ws)){const j=key(n);if(!rev.has(j))rev.set(j,[]);rev.get(j).push(k)}}
  const d=new Map([[key(T),0]]),cnt=new Map([[key(T),1]]);let f=[key(T)],q=0;while(f.length){q++;const g=[];for(const j of f)for(const k of rev.get(j)??[]){if(!d.has(k)){d.set(k,q);cnt.set(k,0);g.push(k)}if(d.get(k)===q)cnt.set(k,cnt.get(k)+cnt.get(j))}f=g}D[nm]={d,cnt}}
 const h={};for(const[,v]of D['2'].d)h[v]=(h[v]??0)+1;console.log('U'+'abcdefg'[U],JSON.stringify(h),'alcança',D['2'].d.size);
 for(const K of [3,4,5]){const L=perms.map(key).filter(k=>D['2'].d.get(k)===K&&(D['A'].d.get(k)??99)>K&&(D['B'].d.get(k)??99)>K);
  L.sort((x,y)=>D['2'].cnt.get(x)-D['2'].cnt.get(y));console.log('  K'+K,L.length,L.slice(0,8).map(k=>k.split('').map(c=>'abcdefg'[c]).join('')+':'+D['2'].cnt.get(k)+' A'+(D.A.d.get(k)??'-')+' B'+(D.B.d.get(k)??'-')+' c'+certas(k.split('').map(Number))).join('  '))}
}
