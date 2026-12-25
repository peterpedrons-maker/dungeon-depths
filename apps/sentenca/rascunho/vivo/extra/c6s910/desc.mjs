import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
import { escuro, simbolos } from '/home/user/dungeon-depths/apps/sentenca/src/scene/sombraRegra.js';
const S=lerSala6('c6vistacansada');const P=S.patamar.rect,D=S.patamar.degraus,dp=(D.xLow-P[2])/D.n;const FIX=[P,[P[2],P[1],P[2]+2*dp,P[3]]];
const LAM=S.laminas.map(l=>[l.c-.07,l.de,l.c+.07,l.ate]);const bs=S.biombos.map(b=>b.paradas[b.comeca]);const F={x:-7.93,letra:.7,palavras:S.faixa.palavras};
const L0={fogos:S.fogos.filter(f=>f.aceso).map(f=>f.p),caixas:[...FIX,...LAM,...bs]};
let n=0,m=0;const g=[];for(let z=-15.5;z<-.4;z+=.5){let l='';for(let x=-7.5;x<7.6;x+=.5){const s=simbolos(F).filter(q=>escuro({...L0,corpo:[x,z]},F.x,q.z,.7)>.4).length;n++;if(s)m++;l+=s||'.'}g.push(l)}console.log(m,n);console.log(g.join('\n'));
