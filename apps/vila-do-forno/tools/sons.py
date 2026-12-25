# OS EFEITOS E OS AMBIENTES. python3 sons.py [pasta das amostras]  → ../public/som/sons.mp3 (todos num arquivo só), sons.json (onde está cada um) e a_*.mp3 (ambientes)
# Gravações CC0 do OpenGameArt, descompactadas em <pasta>/x e soltas em <pasta>/oga (a lista e os autores: ../public/som/CREDITOS.txt), e os instrumentos de musica.py.
import sys,glob,json,subprocess,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
import musica as M; SR=M.SR; D=M.D; OUT=M.OUT
PASTA=dict(bicho='x/80-CC0-creature-SFX_0',soco='x/independent*',vento='x/swishes',agua='x/water-splash*',s2='x/sfx_100_v2',pedra='x/sfx_breaking*',pau='x/100-CC0-wood*',s1='x/100-CC0-SFX_0',laco='x/sfx_loops',ken='x/RPGsounds*',pe='x/Fantozzi*',oga='oga')
def acha(p): a,n=p.split(':'); r=[q for q in glob.glob(f'{D}/{PASTA[a]}/**/{n}.*',recursive=True) if '/._' not in q and '__MACOSX' not in q]; return sorted(r,key=lambda q:not q.endswith('.ogg'))[0]
mem={}
def grav(p): 
    if p not in mem: mem[p]=M.lê(acha(p))
    return mem[p]
def filtra(x,lo=0,hi=0):
    f=np.fft.rfftfreq(len(x),1/SR); H=np.ones(len(f))
    if lo: H/=np.sqrt(1+(f/lo)**4)
    if hi: H*=f/np.sqrt(f**2+hi**2)
    return np.fft.irfft(np.fft.rfft(x)*H,len(x))
# uma camada de gravação: (arquivo, força, velocidade, atraso, de, duração, passa-baixa, passa-alta)
def camada(p,v=1,r=1,t=0,de=0,dur=9,lo=0,hi=0):
    x=grav(p); a=np.abs(x); k=np.argmax(a>.05*a.max()); x=x[max(0,k-90)+int(de*SR):][:int(dur*SR)]; x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
    if lo or hi: x=filtra(x,lo,hi)
    s=min(len(x)//3,int(.05*SR)); x=x.copy(); x[-s:]*=np.linspace(1,0,s); return t,x/np.abs(x).max()*v
# notas de instrumento: 'marimba D5:0 G5:.07' (nota:quando), com força e duração
def toque(t,v=1,d=.5):
    i,*ns=t.split(); r=[]
    for n in ns: m,q=n.split(':'); y=M.amostra(i,M.midi(m))[:int(d*SR)].copy(); s=min(len(y)-1,int(d*.6*SR)); y[-s:]*=np.cos(np.linspace(0,np.pi/2,s))**2; r.append((float(q),y*v*3.2))
    return r
c=camada
SONS=dict(
 passa=toque('marimba D6:0',.16,.12), clica=toque('marimba G5:0 D6:.055',.42,.3), volta=toque('marimba D6:0 G5:.06',.34,.3), nega=toque('marimba Bb4:0 A4:.09',.45,.3), fala=toque('woodblock D5:0',.10,.12),
 abre=[c('ken:bookOpen',.6)]+toque('celesta G5:.05 D6:.12',.18,.6), fecha=[c('ken:bookClose',.55)], aba=[c('ken:bookFlip2',.5)], moedas=[c('ken:handleCoins',.6)], guarda=[c('ken:handleSmallLeather',.6)],
 vez=toque('glockenspiel D6:0 G6:.07',.22,.6), encontro=toque('xylophone G4:0 C5:.05 E5:.1 G5:.15 C6:.2',.5,.4)+[c('s1:gong_01',.22,1.7,.2,0,1.1)],
 grama1=[c('pe:Fantozzi-SandL1',.5,1.05,lo=5200)], grama2=[c('pe:Fantozzi-SandR2',.5,1.08,lo=5200)], grama3=[c('pe:Fantozzi-SandL3',.5,1.02,lo=5200)], pedra1=[c('pe:Fantozzi-StoneL1',.5,1.05)], pedra2=[c('pe:Fantozzi-StoneR1',.5)], pedra3=[c('pe:Fantozzi-StoneL2',.5,1.04)],
 terra1=[c('pe:Fantozzi-SandL2',.5,.8,lo=2200)], terra2=[c('pe:Fantozzi-SandR1',.5,.82,lo=2200)], terra3=[c('pe:Fantozzi-SandR3',.5,.78,lo=2200)],
 investe=[c('vento:swish-9',.7,.8),c('vento:swish-7',.5,.62,.05)], bate1=[c('soco:hit12',.85,dur=.5),c('soco:hit02',.5,1.1,dur=.35)], bate2=[c('soco:hit10',.85,dur=.5),c('soco:hit07',.5,1.1,dur=.35)], bate3=[c('soco:hit14',.85,dur=.5),c('soco:hit02',.5,.95,dur=.35)], forte=[c('soco:hit08',1,.9,dur=.8),c('soco:hit11',.7,.85,dur=.5),c('pedra:bfh1_hit_05',.45,.8)],
 junta=[c('oga:magical_2',.42,1.1,dur=.9)], juntao=[c('oga:magical_1_0',.55,.95,dur=1.1)],
 fogo=[c('oga:fire-1',.95,1.15,dur=1.2),c('s2:sfx100v2_air_02',.35,.7,lo=3000)], agua=[c('agua:splash_01',.8,.9),c('agua:splash_04',.7,1,.04)], folha=[c('s2:sfx100v2_air_02',.4,1.2,lo=5000),c('pe:Fantozzi-SandL1',.6,1.5,.05),c('pe:Fantozzi-SandR1',.55,1.7,.16),c('pe:Fantozzi-SandL2',.5,1.6,.27)],
 terra=[c('pedra:bfh1_rock_falling_01',.8,.8),c('pedra:bfh1_rock_hit_01',.7,.6,.3),c('pedra:bfh1_rock_falling_03',.6,.75,.3)], ceu=[c('s2:sfx100v2_thunder_01',1,1.25,0,.75,1.7),c('pau:wood_cracking_01',.5,.8,.02)], luz=toque('celesta G5:0 B5:.05 D6:.1 G6:.15 B6:.2 D7:.26',.4,.8)+[c('oga:magical_5',.3,1.1,.05,dur=1.1)],
 cura=toque('orchestral_harp G4:0 B4:.07 D5:.14 G5:.21 B5:.28 D6:.35',.5,.9)+toque('celesta G6:.42',.25,.8), bom=toque('celesta D5:0 G5:.07 B5:.14',.38,.6), ruim=toque('vibraphone Bb4:0 A4:.09 Ab4:.18',.4,.5), escudo=[c('agua:bubble_01',.6,.9)]+toque('vibraphone G4:0 D5:.03',.3,.7), acorda=toque('glockenspiel G5:0 D6:.08',.3,.5),
 cansa=toque('clarinet E4:0 Eb4:.16 D4:.32',.38,.34)+[c('s1:plop_02',.5,.8,.5)], foge=[c('pe:Fantozzi-SandL1',.5,1.5),c('pe:Fantozzi-SandR1',.45,1.5,.11),c('pe:Fantozzi-SandL2',.4,1.5,.22),c('pe:Fantozzi-SandR3',.3,1.5,.33)], pulo=[c('s1:spring_07',.28,1.35,dur=.4)],
 carinho=toque('kalimba G5:0 B5:.08 D6:.16',.45,.7), come=[c('bicho:eat_01',.5,1.2)], treina=toque('xylophone D5:0 G5:.08 A5:.16 D6:.24',.4,.4), achou=toque('celesta D5:0 G5:.1 A5:.2 B5:.3 D6:.42 G6:.54',.45,1.0)+toque('orchestral_harp G4:.54 D5:.56 B5:.58',.4,1.2),
 pira=[c('oga:fire-1',1,.9,dur=2.2),c('s2:sfx100v2_air_02',.4,.6,lo=2500)]+toque('tubular_bells D4:.1',.22,2.0), raiz=[c('pau:wood_cracking_02',.7,.55),c('pau:wood_cracking_04',.8,.5,.22),c('pau:wood_squeak_01',.4,.55,.1),c('pau:wood_cracking_03',.7,.5,.5),c('pedra:bfh1_rock_falling_03',.6,.6,.6),c('laco:rolling',.5,.7,0)],
 rola=[c('laco:rolling',.9,.75),c('pau:wood_misc_07',.7,.8,.3),c('laco:rolling',.8,.7,.9),c('pau:wood_misc_06',.8,.8,1.6)], barco=[c('agua:splash_04',.6,.8),c('pau:wood_squeak_02',.35,.7,.4),c('agua:splash_11',.6,.8,.7)], porta=[c('ken:doorOpen_1',.6,.8)], tranca=[c('pau:lock_open_01',.6,.8)],
 # os golpes, um som para cada tipo de movimento e de efeito
 corte=[c('ken:knifeSlice',.7,1.1),c('vento:swish-10',.6,1.2)], garra=[c('ken:knifeSlice2',.6,1.25),c('ken:knifeSlice',.5,1.45,.09),c('vento:swish-3',.5,1.3,.05)], bico=[c('pau:wood_hit_01',.0)] if 0 else toque('woodblock G5:0',.5,.12)+[c('soco:hit02',.6,1.5,dur=.2)], mordida=[c('bicho:eat_02',.7,1.1,dur=.3),c('soco:hit07',.6,1.3,.05,dur=.25)],
 chicote=[c('vento:swish-12',.8,1.3),c('soco:hit05',.6,1.4,.12,dur=.2)], salta=[c('vento:swish-6',.7,1.0),c('s1:spring_04',.18,1.3,dur=.35)], baque=[c('soco:hit08',1,.7,dur=.6),c('pedra:bfh1_rock_falling_02',.7,.7,.03,dur=.8),c('pedra:bfh1_hit_03',.6,.6,dur=.5)], gira=[c('vento:swish-1',.6,.9),c('vento:swish-2',.6,1.0,.13),c('vento:swish-4',.6,1.1,.26)], rolando=[c('laco:rolling',.9,1.25,dur=.7)],
 vento=[c('s2:sfx100v2_air_01',.8,.8,dur=1.2),c('vento:swish-8',.5,.5,.05)], gelo=[c('s1:glass_03',.5,1.2,dur=.6),c('pedra:bfh1_glass_falling_01',.5,1.2,.05,dur=.8)]+toque('celesta E6:0 B6:.05 E7:.1',.16,.6), bolha=[c('agua:bubble_01',.6,1.1),c('agua:bubble_02',.6,1.2,.12),c('agua:bubble_03',.5,1.3,.24)], onda=[c('agua:splash_09',.8,.6,dur=1.6),c('agua:splash_12',.8,.7,.35),c('agua:splash_01',.7,.8,.6)], lamacento=[c('agua:slime_05',.8,.9),c('agua:slime_09',.7,.8,.12)],
 cancao=toque('ocarina D5:0 G5:.22 A5:.44 B5:.66',.35,.4)+toque('orchestral_harp G4:0 D5:.44',.25,.9), zap=[c('pau:wood_cracking_01',.6,1.6,dur=.25),c('s2:sfx100v2_thunder_01',.5,2.4,.02,.75,.5)], raiada=[c('s2:sfx100v2_thunder_01',.9,1.6,0,.75,.9),c('s2:sfx100v2_thunder_01',.8,1.9,.16,.75,.7),c('pau:wood_cracking_01',.5,1.1,.05)], encolhe=[c('pau:wood_hit_metal_01',.0)] if 0 else [c('ken:doorClose_2',.5,1.4,dur=.3)]+toque('marimba G4:.02 D4:.1',.35,.3),
 estufa=[c('bicho:breath',.6,.9,dur=.6),c('vento:swish-5',.5,.6,.1)], brota=[c('pau:wood_cracking_04',.6,1.0,dur=.5),c('pe:Fantozzi-SandL3',.6,.9,.04),c('pe:Fantozzi-SandR2',.5,1.0,.12)], rugido=[c('bicho:roar_02',.6,1.25,dur=1.0)], explode=[c('oga:fire-1',.9,1.0,dur=1.0),c('s1:explosion',.6,1.2,dur=.9)], enxame=toque('glockenspiel G6:0 B6:.06 A6:.12 D7:.18 B6:.24 E7:.3',.16,.3)+[c('oga:magical_3',.4,1.2,dur=.9)],
 conta=toque('marimba D6:0',.3,.08), resumo=[c('ken:bookFlip1',.4)]+toque('celesta G5:.05 D6:.12 G6:.19',.25,.6), ganhou=toque('celesta A5:0 D6:.07 F#6:.14',.35,.6)+[c('ken:handleSmallLeather',.35)] if 0 else toque('celesta A5:0 D6:.07 Gb6:.14',.35,.6),
 brilho=toque('glockenspiel D6:0 G6:.04 A6:.08 B6:.12 D7:.16',.22,.5), passo_mapa=[c('oga:magical_6_0',.3,1.2,dur=.7)],
 **{f'voz{k}':[c(f'bicho:cute_{k:02d}',.55)] for k in range(1,11)}, vozgrande=[c('bicho:troll_02',.7,1.05),c('bicho:cute_08',.4,.55)], dor1=[c('bicho:cute_07',.5,1.15)], dor2=[c('bicho:cute_04',.45,1.1)], dor3=[c('bicho:cute_01',.5,.95)])
# o volume de cada um (dB, no trecho mais forte): os golpes na frente, os botões e os passos bem atrás
NIVEL={-26:'passa fala',-22:'aba pulo grama1 grama2 grama3 terra1 terra2 terra3 pedra1 pedra2 pedra3',-19:'conta resumo clica volta fecha abre guarda moedas foge passo_mapa vez junta',-17:'ganhou salta encolhe estufa brota bolha gira rolando corte garra bico mordida chicote nega investe porta tranca treina brilho acorda bom ruim come dor1 dor2 dor3 '+' '.join(f'voz{k}' for k in range(1,11)),-15:'carinho escudo cansa juntao barco cura',-13:'baque vento gelo onda lamacento cancao zap raiada rugido explode enxame encontro achou pira raiz rola vozgrande bate1 bate2 bate3 fogo agua folha terra ceu luz',-10:'forte'}
ALVO={n:v for v,t in NIVEL.items() for n in t.split()}
def ajusta(n,y): w=2205; e=max(np.sqrt(np.mean(y[i:i+w]**2)) for i in range(0,max(1,len(y)-w//2),w//2)); y=y*10**(ALVO[n]/20)/e; return np.where(np.abs(y)>.7,np.sign(y)*(.7+.28*np.tanh((np.abs(y)-.7)/.28)),y)
def monta(cs):
    n=max(int(t*SR)+len(x) for t,x in cs)+64; y=np.zeros(n)
    for t,x in cs: k=int(t*SR); y[k:k+len(x)]+=x
    p=np.abs(y).max(); return y if p<.95 else y/p*.95
# os ambientes dão a volta: o fim se mistura com o começo
def volta(x,s=1.5): n=int(s*SR); f=np.linspace(0,1,n); y=x[:-n].copy(); y[:n]=y[:n]*np.sqrt(f)+x[-n:]*np.sqrt(1-f); return y
def nivel(x,a): return x*a/np.sqrt(np.mean(x**2))
def ladrilha(p,seg,r=1):
    x=grav(p); x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x); x=volta(x,min(.6,len(x)/SR/4)); return np.resize(x,int(seg*SR))
def ambientes():
    F=grav('oga:Forest_Ambience'); S=28; n=S*SR; mata=F[SR*4:SR*4+n]; mar=nivel(filtra(grav('oga:VistulaShort_0')[SR*3:SR*3+n],1500),.035); fg=nivel(ladrilha('oga:fire-1',S,1.0),.03); g=grav('oga:water_drops')[SR*2:SR*2+n]; g=np.pad(g,(0,max(0,n-len(g))))
    eco=np.random.default_rng(2).standard_normal(int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR*2.6); m=n+len(eco); g=np.fft.irfft(np.fft.rfft(g,m)*np.fft.rfft(filtra(eco,2600),m),m)[:n]
    # o brejo de noite: água encostando nas estacas, grilos ao longe e, de vez em quando, um sapo que responde a outro
    rs=np.random.default_rng(11); agua=nivel(ladrilha('agua:loop_water_01',S,.8),.02); gr=np.zeros(n); tt=np.arange(n)/SR
    for f0,ta,fa in((4150,.62,0),(4480,.81,.3),(3890,1.13,.55)): pul=(np.sin(2*np.pi*(tt/ta+fa))>.35)*(.5+.5*np.sin(2*np.pi*31*tt)); gr+=np.sin(2*np.pi*f0*tt)*np.convolve(pul,np.ones(400)/400,'same')*(.6+.4*np.sin(2*np.pi*tt/(S/3)+fa*9))
    sapos=np.zeros(n)
    for k in range(15):
        x=camada('bicho:'+('burp_01','burp_02','burble_01')[k%3],1,(1.5,1.25,.8)[k%3]*rs.uniform(.92,1.08),dur=.5,lo=1500)[1]; p=int((k+rs.uniform(.1,.8))*n/15.6); v=rs.uniform(.25,1)
        for e in range(rs.integers(1,4)): q=p+int(e*.42*SR); m_=min(len(x),n-q); sapos[q:q+max(0,m_)]+=x[:max(0,m_)]*v*(1-.2*e) if m_>0 else 0
    noite=nivel(gr,.007)+nivel(sapos,.010)
    return dict(vila=nivel(mata,.03)+mar*.8+fg*.35,brejo=agua+noite,candeia=agua*1.2+noite*.6+fg*.2,estrada=nivel(mata,.045)+mar*.25,nogueiral=nivel(filtra(mata,4200),.05)+nivel(filtra(grav('oga:VistulaShort_0')[SR*3:SR*3+n],2600,500),.012),raizes=nivel(ladrilha('laco:ambient_01',S,.8),.035)+nivel(g,.022)+nivel(filtra(grav('oga:VistulaShort_0')[SR*3:SR*3+n],700),.018))
def mp3(x,p,br): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,p],input=x.astype(np.float32).tobytes(),check=True); print(os.path.basename(p),round(len(x)/SR,1),'s',os.path.getsize(p)//1024,'KB')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); json_={}; tudo=[np.zeros(int(.2*SR))]; t=.2
    for n,cs in SONS.items(): y=ajusta(n,monta(cs)); json_[n]=[round(t,4),round(len(y)/SR,3)]; tudo+=[y,np.zeros(int(.15*SR))]; t+=(len(y)+int(.15*SR))/SR
    mp3(np.concatenate(tudo),f'{OUT}/sons.mp3','80k'); json.dump(json_,open(f'{OUT}/sons.json','w'),separators=(',',':')); B=int(.3*SR)
    for n,x in ambientes().items(): x=volta(x); mp3(np.concatenate([x[-B:],x,x[:B]]),f'{OUT}/a_{n}.mp3','56k'); json_['a_'+n]=0; print(n,'volta',round(.3+len(x)/SR,4))
    j=f'{OUT}/musicas.json'; v=json.load(open(j)); v.update({'a_'+n:[.3,round(.3+len(volta(x))/SR,5)] for n,x in ambientes().items()}); json.dump(v,open(j,'w'),separators=(',',':'))
