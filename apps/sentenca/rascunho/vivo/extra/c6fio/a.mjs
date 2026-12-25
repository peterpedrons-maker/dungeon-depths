import {S,cfgs,claros,nome} from './an.mjs';
const ex=7.93, h=1.62*0.45;
S.c12.grupos.forEach((g,i)=>{ const A=g.z-h,B=g.z+h; const limpos=new Map(),fio=new Map();
 for(const k of cfgs){ const c=claros(k,ex,A,B); const tot=c.reduce((t,q)=>t+q[1]-q[0],0);
  const esc=[]; if(tot===0){ // extensão do escuro
    const w=claros(k,ex,-18,0); const a=Math.max(-18,...w.filter(q=>q[1]<=A+1e-9).map(q=>q[1])), b=Math.min(0,...w.filter(q=>q[0]>=B-1e-9).map(q=>q[0]));
    const s=`escuro ${a.toFixed(2)}..${b.toFixed(2)} (folgas ${(A-a).toFixed(2)} ${(b-B).toFixed(2)})`; limpos.set(s,[...(limpos.get(s)??[]),nome(k)]);}
  else if(tot<0.45){ const s=c.map(q=>`${q[0].toFixed(3)}..${q[1].toFixed(3)} ${q[2]}`).join(' | '); fio.set(s,[...(fio.get(s)??[]),nome(k)]);} }
 console.log('GRUPO',i+1,A.toFixed(3),B.toFixed(3)); console.log(' limpos'); for(const [s,l] of limpos) console.log('  ',s,l.length,l.slice(0,5).join(' ; '));
 console.log(' quase'); for(const [s,l] of fio) console.log('  ',s,l.length,l.slice(0,4).join(' ; '));});
