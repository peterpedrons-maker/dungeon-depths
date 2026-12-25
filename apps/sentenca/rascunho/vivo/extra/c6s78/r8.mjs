import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
const S=lerSala6('c6fundo'); const n=0.05,C=S.caixa;
const box=l=>l.eixo==='x'?[l.c-.07,l.de,l.c+.07,l.ate]:[l.de,l.c-.07,l.ate,l.c+.07];
const pat=[S.patamar.rect[0],-20,S.patamar.rect[2],-17.1]; // tratado como livre
function comp(rects,r){const W=Math.round((C.X1-C.X0)/n),H=Math.round((C.Z1-C.Z0)/n);const f=new Uint8Array(W*H);
 for(let i=0;i<W;i++)for(let j=0;j<H;j++){const x=C.X0+(i+.5)*n,z=C.Z0+(j+.5)*n;if(x<C.X0+r||x>C.X1-r||z<C.Z0+r||z>C.Z1-r)continue;if(!rects.some(([a,b,c,d])=>Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-d))<r))f[i*H+j]=1;}
 const cs=[];const id=new Int32Array(W*H).fill(-1);
 for(let s=0;s<W*H;s++)if(f[s]&&id[s]<0){const k=cs.length;let c=0,q=[s],m=[1e9,1e9,-1e9,-1e9];id[s]=k;while(q.length){const u=q.pop();c++;const i=u/H|0,j=u%H;const x=C.X0+(i+.5)*n,z=C.Z0+(j+.5)*n;m=[Math.min(m[0],x),Math.min(m[1],z),Math.max(m[2],x),Math.max(m[3],z)];for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=W||b>=H)continue;const v=a*H+b;if(f[v]&&id[v]<0){id[v]=k;q.push(v);}}}cs.push({c,m:m.map(v=>+v.toFixed(2))});}
 const at=(x,z)=>id[Math.floor((x-C.X0)/n)*H+Math.floor((z-C.Z0)/n)];return {cs,at};}
const R=['V1','V3','V4'];
const alvos={porta:[.5,-16.6],contador:[4.1,-16],ela:[-6,-4],fila:[-3.5,-2.9],saida:[6.5,-.6],tanqueO:[-3,-13.5],tanqueS:[0,-13],detrasV4:[5,-3],NE:[9,-13]};
for(const ela of [true,false])for(let m=0;m<8;m++){const s=R.filter((_,k)=>m>>k&1);if(s.length>2)continue;
 const rs=[...S.laminas,S.fronha].filter(l=>!s.includes(l.id)).map(box).concat(S.tanque.rects);if(ela)rs.push([S.corpo[0],S.corpo[2],S.corpo[3],S.corpo[5]]);
 const {cs,at}=comp(rs,.3);const p=at(...alvos.porta);
 console.log('ela',ela?'lá ':'foi',s.join('+')||'nada','ilhas:',JSON.stringify(cs.filter((_,k)=>k!==p)),Object.entries(alvos).filter(([,a])=>at(...a)!==p).map(q=>'FALTA '+q[0]).join(' ')||'todos os lugares');
}
// larguras: até que raio se passa
for(const r of [.4,.5,.6,.8,1,1.2]){const rs=[...S.laminas,S.fronha].map(box).concat(S.tanque.rects,[[S.corpo[0],S.corpo[2],S.corpo[3],S.corpo[5]]]);const {at}=comp(rs,r);const p=at(...alvos.porta);console.log('raio',r,Object.entries(alvos).map(([k,a])=>k+':'+(at(...a)===p&&p>=0?'s':'n')).join(' '));}
// a fronha tirada: da porta vê-se?  (a prova do verificador sem contar com ela)
const cx=S.laminas.map(box);const liv=(a,b,X)=>!X.some(c=>{let t0=0,t1=1;for(const k of [0,1]){const d=b[k]-a[k];if(Math.abs(d)<1e-9){if(a[k]<c[k]||a[k]>c[k+2])return false;continue;}const p=(c[k]-a[k])/d,q=(c[k+2]-a[k])/d;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));}return t0<t1;});
const E=[S.ela.x,S.ela.z],K=[E,[S.corpo[0],S.corpo[2]],[S.corpo[3],S.corpo[2]]];
for(const [nm,X] of [['sem fronha',cx],['com',[...cx,box(S.fronha)]]]){let v=0,t=0,b=0,u=0;for(let x=-.6;x<=1.6;x+=.1)for(let z=-20.4;z<=-16.8;z+=.2)for(const c of K){t++;liv([x,z],c,X)&&v++;}
for(let x=1.6;x<=5.3;x+=.2)for(let z=S.contador.z-3.8;z<=S.contador.z-1.2;z+=.2){u++;liv([x,z],E,X)&&b++;}console.log(nm,'da porta',v,'/',t,'do Contador',(100*b/u).toFixed(1)+'%');}
