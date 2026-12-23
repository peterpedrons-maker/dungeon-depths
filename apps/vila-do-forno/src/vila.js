// O motor da Vila do Forno: chão andável, elenco, evoluções, poderes e a pintura pixel a pixel (ver README.md)
// @ts-nocheck
import { criaBatalha } from './batalha.js';
import { DESFEITOS, NV_QUEIMA } from './regras.js';
import { estado, guarda, recomeca } from './estado.js';
{
const W=720,H=680,PPM=24,CY=5,C=80,CHAO=68,LS=1200,R2=Math.SQRT2;
const ELENCO=[ // na ordem da folha de sprites: nome, apresentação, raio, meia largura da sombra, forma seguinte, poder
 ['Lia','Aprendiz de oleira. O poder dela é a pontaria: arremessa jarros.',.34,11,0,'jarro'],
 ['Tomé','Leva os jarros no cesto das costas, até a hora de jogar um.',.34,11,0,'jarro'],
 ['Brás','Mestre do forno. Bate o pé e o chão solta brasa.',.45,14,0,'pisao'],
 ['Telhinho','Tatu com casco de telha esmaltada. Cospe fagulhas; quando esquenta, evolui.',.42,13,4,'fogo'],
 ['Fornalho','A evolução do Telhinho: couraça de basalto e um forno aceso nas costas.',.55,21,3,'fogo'],
 ['Cobalto','Lince de porcelana pintada. Faz lascas azuis brotarem do chão.',.42,14,6,'lascas'],
 ['Lazúli','A evolução do Cobalto: duas caudas, juba de lascas e as rachaduras coladas com ouro.',.5,18,5,'lascas'],
 ['Vitral','Ave de penas de vidro. Atira um leque de luz colorida.',.42,13,8,'leque'],
 ['Rosácea','A evolução do Vitral: a cauda se abre numa janela de vidro inteira.',.5,18,7,'leque'],
 ['Lumari','Mariposa-lamparina. A barriga dela acende num anel de luz.',.4,13,0,'luz'],
 ['Bolota','Ursinho com casca de bolota na cabeça. Chama um redemoinho de folhas.',.4,13,0,'folhas'],
 ['Nuvelo','Ovelha de lã de nuvem. Guarda um raio para quem a acorda.',.42,14,0,'raio'],
 // os Desfeitos (12 a 14) e como ficam consertados (15 a 17): folha desfeitos.png
 ['Emaranho','',.5,14,0,''],['Toco','',.5,14,0,''],['Chaleirão','',.7,19,0,''],['Manta','',.5,14,0,''],['Balanço','',.5,14,0,''],['Chaleira','',.7,19,0,'']],VOA=9,MONSTROS=['emaranho','toco','chaleirao'],DO_TIME={3:'telhinho',4:'telhinho',5:'cobalto',6:'cobalto',7:'vitral',8:'vitral'};
const COR={fogo:['#fffbd0','#ffe060','#ffa82c','#f25a18','#a82410','#4a1820'],lascas:['#ffffff','#d0ecff','#78b4ff','#3c70e8','#1c30a8','#101c58'],leque:['#ffffff','#fc98c8','#40d8d8','#ffd84c','#f05c80','#3c60e0'],luz:['#ffffff','#fff4b0','#ffdc68','#e0a8ff','#9870e0','#5444a0'],folhas:['#f0ffb0','#b4e85c','#70c048','#d89030','#8a5028','#3c2818'],raio:['#ffffff','#fffbc0','#ffe860','#90d0ff','#5080e0','#283878'],barro:['#ffd8a8','#f09c68','#d06c44','#ac4a34','#7c2c2c','#4c1824'],agua:['#ffffff','#c8fff4','#60e0d8','#28a8b8','#186888','#0c3858']};
for(const k in COR)COR[k]=COR[k].map(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)));
const tela=document.getElementById('tela'),g=tela.getContext('2d'),VW=400,VH=300;
const img=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(s);i.src=s});
const proj=(x,y,z)=>[W/2+PPM*(x+y)/R2,H/2-PPM*((y-x)/R2*.5+z*.8660254-CY)];
const pix=i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(i,0,0);return k.getImageData(0,0,i.width,i.height).data};
Promise.all([img('vila.png'),img('fundo.png'),img('sprites.png'),img('desfeitos.png'),img('luta.png'),img('praca.png'),fetch('dados.json').then(r=>r.json())]).then(([bg,dp,sp,sd,sl,sv,D])=>{
 document.getElementById('erro').remove();
 const dd=pix(dp),S=pix(sp),SD=pix(sd),Z=new Float32Array(W*H);for(let i=0;i<W*H;i++)Z[i]=60+(dd[i*4]*256+dd[i*4+1])/65535*80;
 // onde é água: refaz o ponto do mundo a partir da profundidade
 const agua=[];for(let i=0;i<W*H;i++){const sx=i%W,sy=i/W|0,sv=(H/2-sy)/PPM+CY,q=100-Z[i],z=.8660254*sv+.5*q,v=.5*sv-.8660254*q,u=(sx-W/2)/PPM,x=(u-v)/R2,y=(u+v)/R2;
  const canal=x>6.05&&x<7.55;if(Math.abs(z+1)<.035||(canal&&(Math.abs(z+.42)<.04&&y<8.4||Math.abs(z-2.05)<.05&&y>9)))agua.push([sx,sy,x,y])}
 // ── chão andável ──
 const dentro=(x,y,a,b,c,d)=>x>=a&&x<=b&&y>=c&&y<=d;
 const alt=(x,y)=>{
  if(dentro(x,y,5.45,8.15,-1.15,.35))return .05+.42*Math.sin(Math.PI*Math.min(1,Math.max(0,(x-5.5)/2.6)));
  if(dentro(x,y,-7.45,-3.1,-.85,1.45))return 2.4*Math.min(1,Math.max(0,(-3.55-x)/3.45));
  if(dentro(x,y,-3.05,-.75,5.1,9.65))return 2.4*Math.min(1,Math.max(0,(y-5.55)/3.45));
  if(dentro(x,y,-7.3,-3.2,-1.5,2.1)||dentro(x,y,-3.7,-.1,5.2,9.3))return null;
  if(dentro(x,y,-6.75,5.6,-8.45,8.8)||dentro(x,y,8,11.45,-8.45,8.8))return 0;
  if(dentro(x,y,11.4,17.8,-6.15,-4.65))return -.27;
  if(x<-13&&y>14)return null;
  if(dentro(x,y,-24,-7.4,-8.4,24)||dentro(x,y,-7.5,5.6,9.6,24)||dentro(x,y,8,24,9.6,24))return 2.4;return null};
 const visivel=(x,y,z)=>{const[a,b]=proj(x,y,z);return a>12&&a<W-12&&b>40&&b<H-6};
 const pode=(a,x,y)=>{const z=alt(x,y);if(z===null||Math.abs(z-a.z)>.36||!visivel(x,y,z))return null;for(const o of D.obst)if(Math.abs(o[3]-z)<1&&Math.hypot(x-o[0],y-o[1])<o[2]+a.r&&Math.hypot(x-o[0],y-o[1])<Math.hypot(a.x-o[0],a.y-o[1]))return null;return z};
 const cria=(id,x,y,d)=>({id,x,y,z:alt(x,y),r:ELENCO[id][2],d,f:Math.random()*8,anda:false,t:Math.random()*2,vx:0,vy:0});
 const todos=[cria(0,3.8,-5.0,0),cria(1,-1.7,.6,1),cria(2,-6.6,10.4,1),cria(3,4.9,-7.0,7),cria(5,5.0,-4.7,7),cria(7,3.6,2.8,7),cria(9,4.6,-.6,7),cria(10,9.4,-1.2,6),cria(11,-9,1.2,1)];
 // os Desfeitos na vila: quem foi consertado fica morando nela
 const LUGAR={emaranho:[3.2,1.6],toco:[-9.4,.2],chaleirao:[-5.6,10.6]};let extras=[];
 const monta=()=>{extras=MONSTROS.map((m,i)=>[m,i]).filter(([m])=>estado.feitos[m]!=='quebrou').map(([m,i])=>{const e=cria(estado.feitos[m]?15+i:12+i,...LUGAR[m],1);e.mau=estado.feitos[m]?null:m;e.casa=LUGAR[m];return e})};monta();
 const palco=document.getElementById('palco'),fora=document.getElementById('mundo'),caixa=document.getElementById('batalha'),luta=criaBatalha(caixa,{luta:sl,praca:sv}),meta=document.getElementById('meta'),brasB=document.getElementById('bras');let folga=2,recado='';
 const conserta=()=>{for(const f of estado.time){f.emendas=Math.min(3,f.emendas+f.rachas);f.rachas=0}guarda();recado='Brás colou tudo com ouro. Cada emenda deixa o parceiro 5% mais forte.';objetivo()};
 const objetivo=()=>{const n=extras.filter(e=>e.mau).length,r=estado.time.reduce((q,f)=>q+f.rachas,0);meta.textContent=recado||(n?`${n===1?'Falta um Desfeito':`Há ${n} Desfeitos`} na vila. Encoste ${n===1?'nele':'num deles'} para lutar.`:'A vila está em paz. Por enquanto.')+(r?' Procure o Brás para colar as rachaduras.':'')+' '+estado.time.map(f=>({telhinho:'Telhinho',cobalto:'Cobalto',vitral:'Vitral'})[f.id]+' Nv '+f.nivel).join(' · ')};
 const comeca=e=>{const id=e.mau;tec.clear();dedo=null;fora.hidden=true;caixa.hidden=false;scrollTo(0,0);luta.abre(id,estado.time,como=>{if(como==='quebrou'||como==='consertou')estado.feitos[id]=como;guarda();monta();caixa.hidden=true;fora.hidden=false;folga=como==='fugiu'||como==='perdeu'?5:2;if(como==='perdeu'){const a=todos[eu];a.x=3.8;a.y=-5;a.z=0;recado='O time rachou. O Brás conserta: ele fica perto do forno grande.'}else recado='';pts.length=0;rastro.length=0;marca();objetivo()})};
 let eu=0,seg=4;const rastro=[];
 const mover=(a,vx,vy,dt)=>{const l=Math.hypot(vx,vy);if(l<.01){a.anda=false;return false}const v=a.v||2.9;vx*=v/l;vy*=v/l;let ok=false;let z=pode(a,a.x+vx*dt,a.y+vy*dt);if(z!==null){a.x+=vx*dt;a.y+=vy*dt;a.z=z;ok=true}else{z=pode(a,a.x+vx*dt,a.y);if(z!==null&&Math.abs(vx)>.1){a.x+=vx*dt;a.z=z;ok=true}else{z=pode(a,a.x,a.y+vy*dt);if(z!==null&&Math.abs(vy)>.1){a.y+=vy*dt;a.z=z;ok=true}}}
  // direção na tela -> uma das 8 poses (0 = de frente, sentido da direita)
  const sx=(vx+vy)/R2,sy=-(vy-vx)/R2;a.d=(Math.round(Math.atan2(sx,sy)/(Math.PI/4))+8)%8;a.anda=true;return ok};
 const tec=new Set;let dedo=null;const M={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1]};
 addEventListener('keydown',e=>{if(M[e.code]&&!e.ctrlKey&&!e.metaKey){tec.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>tec.delete(e.code));addEventListener('blur',()=>tec.clear());
 const pega=e=>{const r=tela.getBoundingClientRect();dedo=[(e.clientX-r.left)*VW/r.width,(e.clientY-r.top)*VH/r.height]};
 tela.addEventListener('pointerdown',e=>{tela.focus({preventScroll:true});tela.setPointerCapture(e.pointerId);pega(e)});tela.addEventListener('pointermove',e=>{if(dedo)pega(e)});for(const n of['pointerup','pointercancel'])tela.addEventListener(n,()=>dedo=null);
 // ── o elenco embaixo ──
 const cx=document.getElementById('gente'),fala=document.getElementById('fala'),evo=document.getElementById('evoluir'),bots=todos.map((p,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');b.type='button';c.width=c.height=C;b.append(c,n);b.onclick=()=>{eu=i;seg=i===4?0:4;rastro.length=0;marca()};cx.append(b);return[b,c.getContext('2d'),n]});
 const pronto=id=>(estado.time.find(f=>f.id===DO_TIME[id])?.nivel??0)>=NV_QUEIMA;
 const marca=()=>{bots.forEach(([b,,n],i)=>{b.setAttribute('aria-pressed',i===eu);n.textContent=ELENCO[todos[i].id][0]});const id=todos[eu].id;fala.textContent=ELENCO[id][0]+': '+ELENCO[id][1]+(ELENCO[id][4]>id&&!pronto(id)?` Evolui no nível ${NV_QUEIMA}.`:'');evo.hidden=!ELENCO[id][4]||!pronto(id);evo.textContent=ELENCO[id][4]<id?'Voltar ao normal':'Evoluir'};marca();
 const TE=1.6,evolui=()=>{const a=todos[eu];if(ELENCO[a.id][4]&&pronto(a.id)&&!a.evo&&!a.golpe){a.evo=TE;a.novo=ELENCO[a.id][4]}};evo.onclick=evolui;const TG=.95,golpe=a=>{if(!a.golpe&&!a.evo){a.golpe=TG;a.solto=false}};document.getElementById('poder').onclick=()=>golpe(todos[eu]);addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)golpe(todos[eu])}});addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)evolui()});
 const quadro=a=>a.golpe?(a.golpe>TG*.66?13:14):a.id===VOA?Math.floor(a.f)%8:a.anda?Math.floor(a.f)%8:a.pisca>0?12:8+Math.floor(a.f/2)%4;
 const cam=[0,0];let ult=0,T=0,ini=true;const fum=[];
 // ── PODERES: partículas no mundo (x, y, z em metros), pintadas pixel a pixel ──
 const pts=[];let clarao=0,treme=0;const ac=n=>Math.random()*n,mm=n=>(Math.random()*2-1)*n;
 const pt=o=>{if(pts.length<900)pts.push({vx:0,vy:0,vz:0,g:0,atr:0,t:0,vida:.6,r:1.5,atraso:0,...o})};
 const estoura=(x,y,z,c,n,v,r)=>{for(let i=0;i<n;i++){const k=ac(6.283),q=v*(.3+ac(.7));pt({x,y,z:z+.1,vx:Math.cos(k)*q,vy:Math.sin(k)*q,vz:1+ac(v*.8),g:7,vida:.4+ac(.5),r,cor:c})}};
 const solta=a=>{const s=a.d*Math.PI/4,sx=Math.sin(s),sy=-Math.cos(s),fx=(sx-sy)/R2,fy=(sx+sy)/R2,G=[4,6,8].includes(a.id),K=G?1.5:1,p=ELENCO[a.id][5],x=a.x+fx*.7*K,y=a.y+fy*.7*K,z=a.z+.75*K; // (fx, fy) = para onde ele olha, no chão
  clarao=G&&p!=='fogo'?.9:.5;treme=G?.35:p==='pisao'?.3:.08;
  if(p==='fogo')for(let i=0;i<(G?230:90);i++){const v=(3.6+ac(3.6))*K,e=mm(.3);pt({x,y,z,vx:fx*v-fy*v*e,vy:fy*v+fx*v*e,vz:mm(.5)+.2,g:-1.6,atr:1.6,vida:.45+ac(.5),r:(1.4+ac(2.6))*K,atraso:ac(G?.5:.3),cor:'fogo',cresce:2.2})}
  if(p==='lascas')for(let i=0;i<(G?9:5);i++){const q=.5+i*.55,l=G?mm(.7):mm(.2);pt({tipo:'lasca',x:a.x+fx*(q+.5)-fy*l,y:a.y+fy*(q+.5)+fx*l,z:a.z,alt:(G?1.7:1.15)*(.7+ac(.5)),larg:G?6:4.5,inc:mm(3),vida:.95,atraso:i*.045,cor:'lascas'})}
  if(p==='leque')for(let i=0;i<(G?17:7);i++){const e=(i/((G?17:7)-1)-.5)*(G?2.4:1.3),c=Math.cos(e),n=Math.sin(e),v=6.2;for(let k=0;k<7;k++)pt({x,y,z:z+.2,vx:(fx*c-fy*n)*v,vy:(fy*c+fx*n)*v,vz:.5,g:1.2,vida:.62,atraso:k*.022,r:2.6-k*.28,cor:'leque',fixo:k===0?0:1+i%5})}
  if(p==='luz')for(let j=0;j<3;j++)for(let i=0;i<54;i++){const k=i/54*6.283;pt({x:a.x,y:a.y,z:a.z+.5,vx:Math.cos(k)*4.4,vy:Math.sin(k)*4.4,vz:.1,atr:1.1,vida:.7,atraso:j*.13,r:2.6-j*.5,cor:'luz'})}
  if(p==='folhas')for(let i=0;i<130;i++)pt({tipo:'giro',x:a.x+fx*1.6,y:a.y+fy*1.6,z:a.z,ang:ac(6.283),raio:.25+ac(1),sobe:1+ac(2),vida:.7+ac(.5),atraso:ac(.25),r:1.6+ac(.8),cor:'folhas',fixo:ac(5)|0});
  if(p==='raio'){for(let k=0;k<3;k++)pt({tipo:'raio',x:a.x+fx*(1.3+k*.75)+mm(.2),y:a.y+fy*(1.3+k*.75)+mm(.2),z:a.z,sem:ac(99),vida:.3,atraso:k*.13,cor:'raio',fim:o=>{estoura(o.x,o.y,o.z,'raio',22,3,1.5);clarao=.8}})}
  if(p==='jarro')pt({x,y,z:z+.7,vx:fx*4,vy:fy*4,vz:2.6,g:9,vida:.62,r:4,cor:a.id?'agua':'barro',tipo:'jarro',fim:o=>{estoura(o.x,o.y,o.z,'barro',26,2.6,1.7);estoura(o.x,o.y,o.z,'agua',26,3.2,1.5)}});
  if(p==='pisao')for(let j=0;j<2;j++)for(let i=0;i<70;i++){const k=i/70*6.283;pt({x:a.x,y:a.y,z:a.z+.08,vx:Math.cos(k)*(4.6-j),vy:Math.sin(k)*(4.6-j),vz:.6+ac(1.6),g:5,atr:1.4,vida:.5+ac(.3),r:1.3+ac(1.2),atraso:j*.08,cor:'fogo'})}};
 const anima=dt=>{clarao=Math.max(0,clarao-dt*2.6);treme=Math.max(0,treme-dt);
  for(let i=pts.length;i--;){const o=pts[i];if(o.atraso>0){o.atraso-=dt;continue}o.t+=dt;const f=1-o.atr*dt;o.vx*=f;o.vy*=f;o.vz=o.vz*f-o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const h=o.g>0?alt(o.x,o.y):null;if(h!==null&&o.z<h){o.z=h;o.vz*=-.35;o.vx*=.6;o.vy*=.6;if(o.tipo==='jarro')o.t=9}if(o.t>=o.vida){if(o.fim)o.fim(o);pts.splice(i,1)}}
  for(const a of todos){a.pisca=(a.pisca||0)-dt;if(a.pisca<-2.2-(a.id*7%5)*.4)a.pisca=.13;if(a.golpe){a.golpe-=dt;if(!a.solto&&a.golpe<TG*.66){a.solto=true;solta(a)}if(a.golpe<=0)a.golpe=0}}};
 const passo=dt=>{anima(dt);
  const a=todos[eu];let ix=0,iy=0;for(const k of tec){ix+=M[k][0];iy+=M[k][1]}
  if(dedo){const[p,q]=proj(a.x,a.y,a.z);const dx=dedo[0]+cam[0]-p,dy=-(dedo[1]+cam[1]-q);if(Math.hypot(dx,dy)>8){ix=dx;iy=dy*2}}
  for(const b of todos)if(b.evo){b.evo-=dt;if(b.evo<=0){b.evo=0;b.id=b.novo;b.r=ELENCO[b.id][2];marca()}}if(a.evo||a.golpe)ix=iy=0;
  a.v=3.6;const n=Math.hypot(ix,iy)||1;ix/=n;iy/=n;mover(a,(ix-iy)/R2,(ix+iy)/R2,dt);
  const l=rastro[rastro.length-1];if(!l||Math.hypot(l[0]-a.x,l[1]-a.y)>.12)rastro.push([a.x,a.y,a.z]);if(rastro.length>90)rastro.shift();
  [...todos,...extras].forEach((b,i)=>{b.f+=dt*(b.anda?11:4.5);if(b.f>8000)b.f=0;if(i===eu)return;
   if(i===seg){const dist=Math.hypot(b.x-a.x,b.y-a.y);if(dist>1.5){let q=rastro.findIndex(p=>Math.hypot(p[0]-b.x,p[1]-b.y)<.6);const p=rastro[Math.min(rastro.length-1,(q<0?-1:q)+3)]||[a.x,a.y];b.v=dist>3?4.6:3.6;mover(b,p[0]-b.x,p[1]-b.y,dt)}else b.anda=false;return}
   b.t-=dt;if(b.t<0){const an=Math.floor(Math.random()*8)*Math.PI/4;if(b.casa&&Math.hypot(b.x-b.casa[0],b.y-b.casa[1])>1.8){b.vx=b.casa[0]-b.x;b.vy=b.casa[1]-b.y;b.t=1}else if(b.vx||b.vy){b.vx=b.vy=0;b.t=1.5+Math.random()*3}else{b.vx=Math.cos(an);b.vy=Math.sin(an);b.t=.7+Math.random()*1.6}}
   b.v=1.5;if(!mover(b,b.vx,b.vy,dt)&&b.anda){b.vx=b.vy=0;b.anda=false}});
  folga-=dt;if(folga<=0&&!a.evo&&!a.golpe){const e=extras.find(e=>e.mau&&Math.abs(e.z-a.z)<.5&&Math.hypot(e.x-a.x,e.y-a.y)<e.r+a.r+.4);if(e){comeca(e);return}}
  {const b=todos[2];brasB.hidden=!estado.time.some(f=>f.rachas)||eu!==2&&(Math.hypot(b.x-a.x,b.y-a.y)>2.2||Math.abs(b.z-a.z)>1)}
  // ninguém fica em cima de ninguém: quem não é o jogador abre espaço
  [...todos,...extras].forEach((b,i)=>{if(i===eu||b.evo||b.mau)return;for(const c of [...todos,...extras]){if(c===b||Math.abs(c.z-b.z)>1)continue;const dx=b.x-c.x,dy=b.y-c.y,d=Math.hypot(dx,dy)||.01,m=b.r+c.r+.45;if(d<m){const f=Math.min(m-d,dt*2.4)/d,z=pode(b,b.x+dx*f,b.y+dy*f);if(z!==null){b.x+=dx*f;b.y+=dy*f;b.z=z}}}});
  if(Math.random()<dt*3.2)fum.push({t:0,x:Math.random()*8-4,r:3+Math.random()*3});for(let k=fum.length;k--;)if((fum[k].t+=dt)>4)fum.splice(k,1)};
 const poe=(o,p,r,gg,b,a)=>{const i=p*4;o[i]+=(r-o[i])*a;o[i+1]+=(gg-o[i+1])*a;o[i+2]+=(b-o[i+2])*a};
 const pinta=()=>{
  const a=todos[eu],[px,py]=proj(a.x,a.y,a.z),tx=Math.max(0,Math.min(W-VW,px-VW/2)),ty=Math.max(0,Math.min(H-VH,py-VH/2-14)),k=ini?1:.12;cam[0]+=(tx-cam[0])*k;cam[1]+=(ty-cam[1])*k;ini=false;const X=Math.max(0,Math.min(W-VW,Math.round(cam[0]+(treme?mm(treme*9):0)))),Y=Math.max(0,Math.min(H-VH,Math.round(cam[1]+(treme?mm(treme*9):0))));
  g.drawImage(bg,-X,-Y);const id=g.getImageData(0,0,VW,VH),o=id.data,tt=Math.floor(T*8)/8;
  for(const[sx,sy,x,y]of agua){const p=sx-X,q=sy-Y;if(p<0||q<0||p>=VW||q>=VH)continue;const w=Math.sin(x*2.3+tt*1.1+Math.sin(y*1.7-tt*.7)*1.6)+Math.sin(y*2.9-tt*1.3+Math.sin(x*1.3+tt*.5)*1.8);if(w>1.72)poe(o,q*VW+p,190,250,240,.62);else if(w>1.45)poe(o,q*VW+p,90,215,215,.4);else if(w<-1.6)poe(o,q*VW+p,10,90,130,.22)}
  // sombra oval no chão, depois os corpos do fundo para a frente; cada pixel respeita o que está na frente dele no cenário
  const ord=[...todos,...extras].sort((m,n)=>(m.x-m.y)-(n.x-n.y));
  for(const b of ord){const[bx,by]=proj(b.x,b.y,b.z),cx=Math.round(bx),cy=Math.round(by)-1,rx=ELENCO[b.id][3],ry=rx*.46;for(let j=-9;j<=9;j++)for(let i=-rx;i<=rx;i++)if((i/rx)**2+(j/ry)**2<=1){const p=cx+i-X,q=cy+j-Y,m=(cy+j)*W+cx+i;if(p<0||q<0||p>=VW||q>=VH||cx+i<0||cx+i>=W||cy+j<0||cy+j>=H)continue;const v=-j/(PPM*.5),dz=100-(-.8660254*((b.y-b.x)/R2+v)+.5*b.z);if(Z[m]>dz-.3)poe(o,q*VW+p,34,30,48,.72)}}
  for(const b of ord){const[bx,by]=proj(b.x,b.y,b.z),ox=Math.round(bx)-C/2,oy=Math.round(by)-CHAO,fx=quadro(b)*C,troca=b.evo&&Math.floor((TE-b.evo)**2*7)%2,F=b.id>11?SD:S,fy=((troca?b.novo:b.id>11?b.id-12:b.id)*8+b.d)*C,base=100-(.6123724*(b.x-b.y)+.5*b.z);
   for(let j=0;j<C;j++)for(let i=0;i<C;i++){const s=((fy+j)*LS+fx+i)*4;if(F[s+3]<128)continue;const wx=ox+i,wy=oy+j,p=wx-X,q=wy-Y;if(p<0||q<0||p>=VW||q>=VH)continue;const alto=(CHAO-j)/(PPM*.8660254);if(Z[wy*W+wx]<base-.5*alto-.55)continue;const e=(q*VW+p)*4;if(b.evo){const c=(i+j)%7?1:.86;o[e]=255*c;o[e+1]=250*c;o[e+2]=200*c}else{o[e]=F[s];o[e+1]=F[s+1];o[e+2]=F[s+2]}}
   if(b.evo){const k=1-b.evo/TE;for(let q=0;q<26;q++){const an=q*2.4+k*5,ra=(1-(k*2+q*.13)%1)*34,p=Math.round(bx+Math.cos(an)*ra)-X,z=Math.round(by-14+Math.sin(an)*ra*.6-((k*2+q*.13)%1)*12)-Y;for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]])if(p+u>=0&&p+u<VW&&z+v>=0&&z+v<VH)poe(o,(z+v)*VW+p+u,...(q%3?[255,216,96]:[120,240,220]),1)}}}
  // os poderes: um disco de pixels por partícula, com a cor andando na rampa conforme envelhece
  const bola=(bx,by,r,c,prof,al=1)=>{for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){if(i*i+j*j>r*r+.3)continue;const wx=Math.round(bx+i),wy=Math.round(by+j),p=wx-X,q=wy-Y;if(p<0||q<0||p>=VW||q>=VH||Z[wy*W+wx]<prof-.35)continue;poe(o,q*VW+p,...c,al)}};
  const luz=[];
  for(const f of pts){if(f.atraso>0)continue;const k=f.t/f.vida,R=COR[f.cor],prof=100-(.6123724*(f.x-f.y)+.5*f.z),[bx,by]=proj(f.x,f.y,f.z);
   if(f.tipo==='lasca'){const s=k<.18?k/.18:k>.72?1-(k-.72)/.28:1,h=f.alt*s*PPM*.866;for(let j=0;j<h;j++){const l=f.larg*(1-j/(h+1))*(j<2?.7:1);for(let i=-Math.ceil(l);i<=l;i++){const wx=Math.round(bx+i+f.inc*j/14),wy=Math.round(by-j),p=wx-X,q=wy-Y;if(p<0||q<0||p>=VW||q>=VH||Z[wy*W+wx]<prof-.3)continue;const b=Math.abs(i)>l-1?4:i<-l*.25?1:i<l*.15?0:i<l*.6?2:3;poe(o,q*VW+p,...R[b],1)}}continue}
   if(f.tipo==='giro'){const an=f.ang+f.t*9,r=f.raio*(1+k*.5),[gx,gy]=proj(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r,f.z+f.sobe*k*1.3);bola(gx,gy,f.r*(k>.75?.6:1),R[f.fixo],prof);continue}
   if(f.tipo==='raio'){let px=bx,q=f.sem;for(let j=0;j<120;j++){if(j%7===0){q=(q*9301+49297)%233280;px+=(q/233280-.5)*9}bola(px,by-j,j%7<2?2:1.4,R[k<.5?0:2],50);bola(px+2,by-j,.6,R[3],50)}luz.push([bx,by,44,R[1],.2]);continue}
   if(f.tipo==='jarro'){bola(bx,by,5,R[5],prof);bola(bx,by,4,R[2],prof);bola(bx-1,by-1,2,R[0],prof);bola(bx,by-5,2,R[3],prof);continue}
   const r=f.cresce?f.r*(.5+k*f.cresce*.6)*(k>.8?.6:1):f.r*(1-k*.6);bola(bx,by,r,R[f.fixo??Math.min(5,Math.floor(f.cor==='fogo'?k*5.2+.8:k*6))],prof,k>.85?.6:1);if(f.cor==='fogo'&&k<.5&&Math.random()<.04)luz.push([bx,by+10,34,R[2],.16])}
  for(const[lx,ly,r,c,q]of luz)for(let j=-r>>1;j<=r>>1;j++)for(let i=-r;i<=r;i++){const l=(i/r)**2+(j/(r/2))**2;if(l>1)continue;const p=Math.round(lx)+i-X,w=Math.round(ly)+j-Y;if(p<0||w<0||p>=VW||w>=VH)continue;const e=(w*VW+p)*4,m=q*(1-l);o[e]=Math.min(255,o[e]+c[0]*m*.6);o[e+1]=Math.min(255,o[e+1]+c[1]*m*.6);o[e+2]=Math.min(255,o[e+2]+c[2]*m*.6)}
  if(clarao>.45){const m=(clarao-.45)*46;for(let e=0;e<o.length;e+=4){o[e]=Math.min(255,o[e]+m);o[e+1]=Math.min(255,o[e+1]+m);o[e+2]=Math.min(255,o[e+2]+m)}}
  const[kx,ky]=proj(-8.6,14.6,11.5);for(const f of fum){const r=f.r+f.t*2.6,mx=kx+f.x+f.t*9+Math.sin(f.t*2+f.x)*2-X,my=ky-f.t*15-Y,al=.75*(1-f.t/4);for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){const p=Math.round(mx+i),q=Math.round(my+j),l=i*i+j*j;if(l>r*r||p<0||q<0||p>=VW||q>=VH)continue;if(((p+X)*7+(q+Y)*3)%4/4>al*1.25)continue;const c=i+j<-r*.4?[255,246,232]:i+j>r*.6?[168,152,184]:[222,208,214];poe(o,q*VW+p,...c,.8)}}
  g.putImageData(id,0,0);
  // o aviso em cima de cada Desfeito, ou uma seta na beira da tela para o que está longe
  for(const e of extras){if(!e.mau)continue;const[bx,by]=proj(e.x,e.y,e.z),x=Math.round(bx-X),y=Math.round(by-Y)-(e.id===14?64:54)+Math.round(Math.sin(T*5)*2),d=x>8&&x<VW-8&&y>10&&y<VH-8;
   if(d){g.fillStyle='#1c1024';g.fillRect(x-3,y-9,6,14);g.fillStyle='#f0523c';g.fillRect(x-2,y-8,4,7);g.fillRect(x-2,y+1,4,3)}
   else{const cx=VW/2,cy=VH/2,k=Math.min((VW/2-12)/Math.abs(x-cx||1),(VH/2-12)/Math.abs(y-cy||1)),px=cx+(x-cx)*k,py=cy+(y-cy)*k,an=Math.atan2(y-cy,x-cx);for(const[c,r]of[['#1c1024',9],['#f0523c',6]]){g.fillStyle=c;g.beginPath();for(const q of[0,2.4,-2.4])g.lineTo(px+Math.cos(an+q)*r,py+Math.sin(an+q)*r);g.fill()}}}
  const vira=Math.floor(T/1.1)%8;bots.forEach(([,c],i)=>{const y=i===eu?todos[i].d:vira,f=i===eu?quadro(todos[i]):Math.floor(T*9)%8;c.clearRect(0,0,C,C);c.drawImage(sp,f*C,(todos[i].id*8+y)*C,C,C,0,0,C,C)})};
 const laco=t=>{const dt=Math.min(.05,(t-ult)/1000||0);ult=t;T+=dt;if(!luta.aberta){passo(dt);pinta()}requestAnimationFrame(laco)};requestAnimationFrame(laco);
 brasB.onclick=conserta;document.getElementById('zera').onclick=e=>{const b=e.currentTarget;if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Apagar mesmo?';setTimeout(()=>{b.dataset.s='';b.textContent='Recomeçar'},3000);return}b.dataset.s='';b.textContent='Recomeçar';recomeca();for(const t of todos)if(DO_TIME[t.id]&&ELENCO[t.id][4]<t.id)t.id=ELENCO[t.id][4];monta();recado='';marca();objetivo()};objetivo();
 globalThis.vila={luta,estado,comeca,extras:()=>extras,monta,golpe,pts,quem:i=>bots[i][0].click(),todos,alt,pode,passo,pinta,cam};
}).catch(e=>{const p=document.getElementById('erro');if(p)p.textContent='Não consegui carregar a vila. Recarregue a página.';console.error(e)});
}
export {};
