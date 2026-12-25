import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/src/';
const L=Object.fromEntries(JSON.parse(readFileSync(R+'story/lexicon.json')).map(e=>[e.id,e]));
const partes=(w)=>L[w].g?1:L[w].c.reduce((a,b)=>a+partes(b),0);
for (const f of ['papelempe','porumtriz','bocafechada','retrato','corrente','letramiuda','fundo','vistacansada','malcontado']) {
  const S=JSON.parse(readFileSync(R+`scene/rooms/c6${f}.ts`,'utf8').match(/const SALA(?:: [^=]+)? = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
  for (const l of [...(S.laminas??[]),...(S.fronha?[S.fronha]:[])]) { const m=l.palavras?.length; if(!m) continue; const len=l.ate-l.de;
    const s=l.tamanho??Math.min(.5,len*.85/(m*1.12)), n=Math.max(1,Math.floor(len/(m*s*1.12+2.4)));
    const tinta=s*(l.palavras.reduce((a,w)=>a+partes(w),0)+.2917*(m-1)+(l.vao??.55)*(m-1));
    console.log(f,l.id,'pedra',(len).toFixed(2),'frases',n,'letra',s.toFixed(2),'tinta',tinta.toFixed(2),'margem',((len/n-tinta)/2).toFixed(2),(len/n-tinta)<0?'<<< PASSA':''); }
}
const { claro } = await import(R+'scene/sombraRegra.js');
const T=readFileSync(R+'scene/rooms/c6vistacansada.ts','utf8'); const S=JSON.parse(T.match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim/)[1]);
console.log(T.split('\n').filter(l=>/FIXAS =|LAMR =|JUNTAS =/.test(l)).join('\n').slice(0,900));
