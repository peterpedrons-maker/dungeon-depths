const q=(ps)=>{let n=0,out=[];for(const p of ps){let l='';for(const w of p.split(' ')){if((l+' '+w).trim().length>16){out.push(l);l=w}else l=(l+' '+w).trim()}out.push(l)}return out};
const T={pt:['Na pedra lisa vi alguém de capuz atrás de mim.','Virei. Era só eu.'],en:['In the smooth stone I saw someone hooded behind me.','I turned. It was only me.'],es:['En la piedra lisa vi a alguien con capucha detrás de mí.','Me di vuelta. Era solo yo.']};
for(const k in T){const o=q(T[k]);console.log(k,o.length,o.join(' | '))}
