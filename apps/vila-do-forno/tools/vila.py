# Vila de ceramistas (cenário original): modelada e renderizada no Blender, câmera isométrica 2:1
import bpy, math, random, sys, json
from math import sin, cos, pi, sqrt, atan2
import numpy as np
A=sys.argv[sys.argv.index('--')+1:]
SS=int(A[0]); SPP=int(A[1]); OUT=A[2]; SEM='sem' in A or 'chao' in A; CHAO='chao' in A; PECA=next((a for a in A if a[0]=='g' and a[1:].isdigit()),None); ALTO=[0]; PECAS={}; PE={}; NOME={}; LUTA=len(A)>3 and A[3]=='luta'   # 'sem' = a camada de trás: árvores, casas e postes não aparecem, mas continuam fazendo sombra ('chao' = sem a sombra também, para o que fica debaixo deles)
#   # 'g0', 'g1'... = só as peças altas daquele grupo (as de um grupo nunca se cobrem na tela), com a sombra das outras; 'lista' = só escreve quais são as peças e quantos grupos há
#   # 'luta' = o fundo da batalha: câmera baixa dentro da praça, sem as barracas
W,H,PPM=1080,1020,36   # 36 pixels por metro: uma pessoa tem ~1,8 m, e a porta, 2,06 m
R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
OBST=[]   # obstáculos (x,y,r) para o personagem

def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in c]
def vary(c,a=.12,r=R):
    k=1+r.uniform(-a,a); return [max(0,min(1,v*k*(1+r.uniform(-a,a)*.35))) for v in c]
def mixc(a,b,t): return [x+(y-x)*t for x,y in zip(a,b)]

# ── materiais ──
def mat(name,rough=.8,noise=.18,nscale=2.2,bump=0,bscale=8,tex=None,coat=0,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=n.get('Principled BSDF'); b.inputs['Roughness'].default_value=rough
    at=n.new('ShaderNodeAttribute'); at.attribute_name='Col'
    geo=n.new('ShaderNodeNewGeometry'); col=at.outputs['Color']
    def mul(c1,c2sock,fac=1):
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=fac
        l.new(c1,x.inputs[6]); l.new(c2sock,x.inputs[7]); return x.outputs[2]
    hgt=None
    if tex=='brick':
        uv=n.new('ShaderNodeUVMap'); br=n.new('ShaderNodeTexBrick'); l.new(uv.outputs[0],br.inputs['Vector'])
        br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.52; br.inputs['Row Height'].default_value=.27
        br.inputs['Mortar Size'].default_value=.03; br.inputs['Mortar Smooth'].default_value=.3
        br.inputs['Color1'].default_value=(1.18,1.1,1.0,1); br.inputs['Color2'].default_value=(.68,.66,.72,1); br.inputs['Mortar'].default_value=(.34,.3,.36,1)
        col=mul(col,br.outputs['Color']); hgt=(br.outputs['Fac'],-.5,.04)
    if tex=='flag':
        def vor(f):
            v=n.new('ShaderNodeTexVoronoi'); v.feature=f; v.inputs['Scale'].default_value=1.55; v.inputs['Randomness'].default_value=.72; l.new(geo.outputs['Position'],v.inputs['Vector']); return v
        e=vor('DISTANCE_TO_EDGE'); c=vor('F1')
        rp=n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.42,.38,.42,1); rp.color_ramp.elements[1].position=.075; rp.color_ramp.elements[1].color=(1,1,1,1)
        l.new(e.outputs['Distance'],rp.inputs[0]); col=mul(col,rp.outputs[0])
        sp=n.new('ShaderNodeSeparateColor'); l.new(c.outputs['Color'],sp.inputs[0]); r2=n.new('ShaderNodeValToRGB')
        r2.color_ramp.elements[0].color=(.74,.72,.78,1); r2.color_ramp.elements[1].color=(1.12,1.05,.96,1); l.new(sp.outputs[0],r2.inputs[0]); col=mul(col,r2.outputs[0]); hgt=(rp.outputs[0],.5,.05)
    if tex=='wood':
        uv=n.new('ShaderNodeUVMap'); w=n.new('ShaderNodeTexBrick'); l.new(uv.outputs[0],w.inputs['Vector']); w.inputs['Scale'].default_value=1
        w.inputs['Brick Width'].default_value=2.2; w.inputs['Row Height'].default_value=.24; w.inputs['Mortar Size'].default_value=.022
        w.inputs['Color1'].default_value=(1.15,1.1,1,1); w.inputs['Color2'].default_value=(.75,.72,.72,1); w.inputs['Mortar'].default_value=(.28,.24,.28,1); col=mul(col,w.outputs['Color'])
    if noise:
        ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=nscale; ns.inputs['Detail'].default_value=5; l.new(geo.outputs['Position'],ns.inputs['Vector'])
        rr=n.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.3; rr.color_ramp.elements[1].position=.7
        a=1-noise*1.5; rr.color_ramp.elements[0].color=(a*.95,a*.95,a*1.04,1); rr.color_ramp.elements[1].color=(1+noise*.7,1+noise*.6,1+noise*.4,1)
        l.new(ns.outputs[0],rr.inputs[0]); col=mul(col,rr.outputs[0])
    if hgt:
        bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=abs(hgt[1]); bp.invert=hgt[1]<0; bp.inputs['Distance'].default_value=hgt[2]; l.new(hgt[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    l.new(col,b.inputs['Base Color'])
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.18
    if emit: l.new(col,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    return m
M=dict(plaster=mat('plaster',.9,.2,1.3), brick=mat('brick',.85,.16,1.2,tex='brick'), flag=mat('flag',.85,.16,.45,tex='flag'),
 glaze=mat('glaze',.38,.1,2,coat=.5), wood=mat('wood',.75,.15,2,tex='wood'), plain=mat('plain',.7,.12,3), grass=mat('grass',.95,.35,1.4),
 leaf=mat('leaf',.8,.1,1), cloth=mat('cloth',.95,.08,3), glow=mat('glow',.6,0,emit=3.2), dark=mat('dark',.95,0), water=mat('water',.25,.12,.5))

def nova(pe=.42,nome=None):   # começa uma peça alta nova; pe = a altura (m) do que fica quando ela some
    k=len(PECAS)+1; PECAS[k]=[]; PE[k]=pe; nome and NOME.__setitem__(k,nome); return k
def some(ob,alto):
    if alto: PECAS[alto].append(ob)
    if SEM and alto:
        ob.visible_camera=False
        if CHAO or alto in NOME: ob.visible_shadow=ob.visible_diffuse=ob.visible_glossy=False
# ── malha com cor por face e UV em metros ──
class MB:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.uv=[]
    def q(s,p,c,uv=None):
        i=len(s.v); s.v+=[tuple(x) for x in p]; s.f.append(tuple(range(i,i+len(p)))); s.c.append(c); s.uv+= uv or [(0,0)]*len(p)
    def build(s,m,smooth=False,merge=False):
        me=bpy.data.meshes.new('m'); me.from_pydata(s.v,[],s.f); u=me.uv_layers.new(name='UVMap'); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        u.data.foreach_set('uv',[x for t in s.uv for x in t]); cs=[]
        for f,c in zip(s.f,s.c): cs+= [c[0],c[1],c[2],1]*len(f)
        a.data.foreach_set('color',cs); me.materials.append(M[m]); ob=bpy.data.objects.new('o',me); sc.collection.objects.link(ob)
        if merge:
            import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        ob.pass_index=R.randint(1,30000); some(ob,ALTO[0]); return ob
def rot(x,y,a): return x*cos(a)-y*sin(a), x*sin(a)+y*cos(a)
def boxf(mb,cx,cy,z0,sx,sy,sz,c,a=0,taper=1):
    P=[]
    for z,k in((z0,1),(z0+sz,taper)):
        for dx,dy in((-1,-1),(1,-1),(1,1),(-1,1)):
            x,y=rot(dx*sx/2*k,dy*sy/2*k,a); P.append((cx+x,cy+y,z))
    o=cx*.7+cy*.7
    for i in range(4):
        j=(i+1)%4; L=sx if i%2==0 else sy; mb.q([P[i],P[j],P[4+j],P[4+i]],c,[(o,z0),(o+L,z0),(o+L,z0+sz),(o,z0+sz)])
    mb.q(P[4:],c,[(0,0),(sx,0),(sx,sy),(0,sy)]); mb.q(P[3::-1],c)
def box(cx,cy,z0,sx,sy,sz,c,m='plain',a=0,bev=.06,taper=1):
    mb=MB(); boxf(mb,cx,cy,z0,sx,sy,sz,lin(c) if isinstance(c,str) else c,a,taper); o=mb.build(m,merge=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o
def sq(t,n):   # raio de um plano "quadrado redondo"
    return 1 if n<=2 else (abs(cos(t))**n+abs(sin(t))**n)**(-1/n)
def lathe(cx,cy,z0,prof,c,m='plaster',seg=40,n=2,smooth=True,cap=True):
    mb=MB(); cols=c if isinstance(c,list) and isinstance(c[0],(list,str)) else [c]*(len(prof)-1); cols=[lin(k) if isinstance(k,str) else k for k in cols]
    for i in range(len(prof)-1):
        (r0,a),(r1,b)=prof[i],prof[i+1]; ln=sum(prof[k][1]-prof[k-1][1] if prof[k][0]==prof[k-1][0] else math.hypot(prof[k][0]-prof[k-1][0],prof[k][1]-prof[k-1][1]) for k in range(1,i+1)); l2=ln+math.hypot(r1-r0,b-a)
        for j in range(seg):
            t0,t1=2*pi*j/seg,2*pi*(j+1)/seg; f=lambda r,t,z:(cx+r*sq(t,n)*cos(t),cy+r*sq(t,n)*sin(t),z0+z); rm=max(r0,r1,.3)
            mb.q([f(r0,t0,a),f(r0,t1,a),f(r1,t1,b),f(r1,t0,b)],cols[i],[(t0*rm,ln),(t1*rm,ln),(t1*rm,l2),(t0*rm,l2)])
    o=mb.build(m,smooth,merge=True)
    if smooth:
        e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(38)
    return o
def roof(cx,cy,z0,rf,h,n,c1,c2,tw=.36,rows=None,trim='#f0c060'):
    # telhado de escamas de cerâmica esmaltada: rf(t) = raio, t 0 (beiral) .. 1 (topo)
    L=sum(math.hypot(rf(k/30)-rf((k+1)/30),h(k/30)-h((k+1)/30)) for k in range(30)); rows=rows or max(4,round(L/.36)); mb=MB(); c1,c2=lin(c1),lin(c2)
    for i in range(rows):
        t0=i/rows-.35/rows; t1=(i+1)/rows; r0,r1=rf(max(t0,0))+(.05 if t0>0 else .1),rf(t1); hz0,hz1=h(max(t0,0))+.05,h(t1); cnt=max(5,round(2*pi*max(r0,.1)*(1.12 if n>2 else 1)/tw))
        for j in range(cnt):
            th=2*pi*(j+.5*(i%2))/cnt; hw=pi/cnt*.94; col=vary(mixc(c1,c2,min(1,max(0,i/rows+R.uniform(-.3,.3)))),.2)
            pts=[]
            for a,b in((-1,1),(-1,.35),(-.6,.08),(0,0),(.6,.08),(1,.35),(1,1)):
                r=r0+(r1-r0)*b; z=hz0+(hz1-hz0)*b; t=th+a*hw; bul=.05*(1-a*a); s=sq(t,n)
                pts.append((cx+(r+bul)*s*cos(t),cy+(r+bul)*s*sin(t),z0+z+bul))
            mb.q(pts,col); mid=(sum(p[0] for p in pts)/7,0)
            lo=pts[1:6]; mb.q([ (x,y,z) for x,y,z in lo]+[(x,y,z-.07) for x,y,z in lo[::-1]],[v*.45 for v in col])
    mb.build('glaze')
    lathe(cx,cy,z0,[(rf(k/16)-.03,h(k/16)) for k in range(17)],[v*.4 for v in c1],'plain',n=n)
def smoothstep(x): x=max(0,min(1,x)); return x*x*(3-2*x)

# ── aberturas: porta em arco e janela redonda, viradas para o ângulo a ──
def onwall(cx,cy,r,a,u,z,d,n):  # ponto na parede: u ao longo, d para fora
    base=r*sq(a,n); x,y=rot(base+d,u,a); return (cx+x,cy+y,z)
def door(cx,cy,z0,r,a,n=2,w=.95,h=1.75,c='#8a4a2c',fr='#e8d8b0',lamp=True):
    def arch(w,h,d,col,m,th=.0):
        mb=MB(); P=[(-w/2,0),(w/2,0)]+[(w/2*cos(t*pi/10),h-w/2+w/2*sin(t*pi/10)) for t in range(11)]
        F=[onwall(cx,cy,r,a,u,z0+z,d,n) for u,z in P]; B=[onwall(cx,cy,r,a,u,z0+z,d-.4,n) for u,z in P]
        mb.q(F,col,[(z,u) for u,z in P]); k=len(P)
        for i in range(k): j=(i+1)%k; mb.q([F[j],F[i],B[i],B[j]],col)
        mb.build(m)
    arch(w+.34,h+.17,.13,lin(fr),'plain'); arch(w,h,.16,lin(c),'wood')
    p=onwall(cx,cy,r,a,w*.3,z0+h*.45,.2,n); ball(p,.055,'#ffd060','plain')
    p=onwall(cx,cy,r,a,0,z0,.45,n); box(p[0],p[1],z0-.02,.7,w+.5,.12,'#b8a890',a=a,bev=.03)
    if lamp:
        p=onwall(cx,cy,r,a,w/2+.42,z0+1.55,.22,n); ball(p,.13,'#ffb850','glow')
def window(cx,cy,r,a,z,n=2,s=.42,sh='#3f7f86',glow=True):
    mb=MB(); 
    def disc(rr,d,col,m):
        mb=MB(); F=[onwall(cx,cy,r,a,rr*cos(t*pi/8),z+rr*sin(t*pi/8),d,n) for t in range(16)]; B=[onwall(cx,cy,r,a,rr*cos(t*pi/8),z+rr*sin(t*pi/8),d-.4,n) for t in range(16)]
        mb.q(F,col)
        for i in range(16): j=(i+1)%16; mb.q([F[j],F[i],B[i],B[j]],col)
        mb.build(m)
    disc(s+.13,.1,lin('#f2e4bf'),'plain'); disc(s,.13,lin('#ffc766') if glow else lin('#2c4a62'),'glow' if glow else 'glaze')
    for hz in(0,1):
        mb=MB(); L=s
        pts=[(-L,-.035),(L,-.035),(L,.035),(-L,.035)]; mb.q([onwall(cx,cy,r,a,*( (u,z+v) if hz else (v,z+u)),.16,n) for u,v in (pts if hz else pts[::-1])],lin('#7a4a30')); mb.build('plain')
    # floreira
    p=onwall(cx,cy,r,a,0,z-s-.27,.2,n); box(p[0],p[1],p[2]-.05,.32,s*2.3,.24,'#b8583a',a=a,bev=.03); flowers(p[0],p[1],p[2]+.24,.3,9,a,s*1.0)
ICO={}
def ball(p,r,c,m='plain',sub=2):
    if sub not in ICO:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1); o=bpy.context.object; ICO[sub]=([tuple(v.co) for v in o.data.vertices],[tuple(f.vertices) for f in o.data.polygons]); bpy.data.objects.remove(o)
    c=lin(c) if isinstance(c,str) else c; mb=BALLS.setdefault((m,ALTO[0]),([],[],[])); V,Fc=ICO[sub]; i=len(mb[0])
    mb[0].extend((p[0]+r*x,p[1]+r*y,p[2]+r*z) for x,y,z in V); mb[1].extend(tuple(i+k for k in f) for f in Fc); mb[2].extend([(c[0],c[1],c[2],1)]*len(Fc))
BALLS={}
def flushballs():
    for (m,alto_),(v,f,c) in BALLS.items():
        me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',[x for k in c for x in k*3]); me.materials.append(M[m]); me.polygons.foreach_set('use_smooth',[True]*len(f)); ob=bpy.data.objects.new('b',me); some(ob,alto_); sc.collection.objects.link(ob)

# ── vegetação: folhas soltas em volta de esferas ──
def leaves(mb,p,r,cnt,cols,s=.17,sq_=1):
    for _ in range(cnt):
        z=R.uniform(-.75,1); t=R.uniform(0,2*pi); k=sqrt(max(0,1-z*z)); d=np.array([k*cos(t),k*sin(t),z]); rr=r*R.uniform(.82,1.06)
        c=np.array(p)+d*rr*np.array([1,1,sq_]); nn=d+np.array([R.uniform(-.5,.5) for _ in range(3)]); nn/=np.linalg.norm(nn); u=np.cross(nn,[.3,.5,.8]); u/=np.linalg.norm(u); v=np.cross(nn,u)
        q=s*R.uniform(.7,1.25); col=vary(mixc(lin(cols[0]),lin(cols[1]),max(0,min(1,(z+.55)/1.5+R.uniform(-.2,.2)))),.16)
        mb.q([c-u*q,c-v*q*.6,c+u*q,c+v*q*.6],col)
def tree(x,y,z,h=2.6,r=1.25,cols=('#23603a','#9ccf4a'),fruit=None):
    e=max(1,r/1.25)*1.15; OBST.append((x,y,.38*e,z))   # o tronco engrossa com a copa
    for k in range(5):
        a=k*2*pi/5+R.random(); lathe(x+.22*e*cos(a),y+.22*e*sin(a),z,[(.17*e,0),(.1*e,.25*e),(.02,.6*e)],'#6a4630','plain',8)
    lathe(x,y,z,[(.26*e,0),(.18*e,.5),(.15*e,h*.6),(.12*e,h)],'#7a5236','plain',10); mb=MB(); 
    for k in range(7):
        a=k*2*pi/6; q=r*.62 if k<6 else 0; c=(x+q*cos(a),y+q*sin(a),z+h+(r*.18*(k%2) if k<6 else r*.62)); rr=r*(.58 if k<6 else .72); ball(c,rr*.86,cols[0],'leaf'); leaves(mb,c,rr,int(230*max(1,(r/1.2)**2)),cols,.15)
        if fruit:
            for _ in range(5): t=R.uniform(0,2*pi); e=R.uniform(-.1,.9); ball((c[0]+rr*cos(t)*cos(e),c[1]+rr*sin(t)*cos(e),c[2]+rr*sin(e)),.12,fruit,'plain',1)
    mb.build('leaf')
def bush(x,y,z,r=.5,cols=('#2c6b3c','#8cc850'),fl=None):
    mb=MB(); ball((x,y,z+r*.45),r*.85,cols[0],'leaf'); leaves(mb,(x,y,z+r*.45),r,int(150*r),cols,.13,.85); mb.build('leaf')
    if fl:
        for _ in range(int(14*r)+2): t=R.uniform(0,2*pi); e=R.uniform(.2,1.4); ball((x+r*cos(t)*cos(e),y+r*sin(t)*cos(e),z+r*.45+r*.85*sin(e)),.085,R.choice(fl),'plain',1)
FL=['#ff6f91','#ffd94f','#ffffff','#ff9a4a','#c58bff']
def flowers(x,y,z,rx,cnt,a=0,ry=None,fl=FL):
    mb=MB()
    for _ in range(cnt):
        u,v=rot(R.uniform(-rx,rx)*.6,R.uniform(-(ry or rx),(ry or rx)),a); hh=R.uniform(.02,.16); ball((x+u,y+v,z+hh),R.uniform(.07,.11),R.choice(fl),'plain',1); leaves(mb,(x+u,y+v,z-.02),.14,5,('#2c6b3c','#8cc850'),.1)
    mb.build('leaf')
def tufts(x0,x1,y0,y1,z,cnt,avoid=lambda x,y:False):
    mb=MB()
    for _ in range(cnt):
        x,y=R.uniform(x0,x1),R.uniform(y0,y1)
        if avoid(x,y): continue
        for k in range(4):
            a=R.uniform(0,2*pi); q=.08; h=R.uniform(.14,.3); mb.q([(x+q*cos(a),y+q*sin(a),z),(x-q*cos(a),y-q*sin(a),z),(x+.12*sin(a),y+.12*cos(a),z+h)],vary(mixc(lin('#3f8a3c'),lin('#b9dc5a'),R.random()),.15))
    mb.build('leaf')

# ── objetos ──
def pot(x,y,z,s=.4,c='#b8583a',band=None,obst=True):
    c=lin(c) if isinstance(c,str) else c; b=lin(band) if band else c
    lathe(x,y,z,[(.55*s,0),(.95*s,.45*s),(1.0*s,.85*s),(.9*s,1.2*s),(.5*s,1.6*s),(.62*s,1.8*s),(.45*s,1.8*s),(.4*s,1.45*s)],[c,c,b,c,c,c,[v*.2 for v in c]],'glaze' if band else 'plain',18)
    if obst: OBST.append((x,y,s+.12,z))
GC=['#1f8f8f','#d98a2b','#6b4a9a','#b8583a','#e8dcc0','#2c66a8']
def pots(x,y,z,cnt=6,sp=.8):
    for _ in range(cnt): c=R.choice(GC); pot(x+R.uniform(-sp,sp),y+R.uniform(-sp,sp),z,R.uniform(.22,.42),c,R.choice(GC+['#f0e0b0']))
def crate(x,y,z,s=.7,a=0):
    if LUTA and y<-5: return
    box(x,y,z,s,s,s,'#a87444','wood',a,.03); box(x,y,z+s*.0,s*1.06,s*1.06,s*.12,'#6e4628',a=a,bev=.01); box(x,y,z+s*.88,s*1.06,s*1.06,s*.12,'#6e4628',a=a,bev=.01); OBST.append((x,y,s*.6,z))
def lamp(x,y,z):
    if LUTA and z==0 and y<0: return
    lathe(x,y,z,[(.22,0),(.22,.18),(.09,.25),(.065,2.1),(.16,2.2),(.05,2.3)],'#3c4a5a','plain',12); ball((x,y,z+2.5),.23,'#ffc060','glow'); lathe(x,y,z+2.62,[(.32,0),(.18,.12),(.03,.28)],'#1f8f8f','glaze',12); OBST.append((x,y,.28,z))
    L=bpy.data.lights.new('l','POINT'); L.energy=38; L.color=(1,.62,.28); L.shadow_soft_size=.25; o=bpy.data.objects.new('l',L); o.location=(x,y,z+2.5); sc.collection.objects.link(o)
def bench(x,y,z,a=0):
    box(x,y,z+.36,1.6,.5,.12,'#b07a48','wood',a,.03)
    for s in(-.6,.6): u,v=rot(s,0,a); box(x+u,y+v,z,.18,.44,.38,'#8a8494',a=a,bev=.03)
    for s in(-.5,0,.5): u,v=rot(s,0,a); OBST.append((x+u,y+v,.4,z))
def rail(x0,y0,x1,y1,z,c='#d8c8a8',sp=1.1):
    if LUTA and z==0: return
    L=math.hypot(x1-x0,y1-y0); k=max(1,round(L/sp)); a=atan2(y1-y0,x1-x0)
    for i in range(k+1): t=i/k; X,Y=x0+(x1-x0)*t,y0+(y1-y0)*t; box(X,Y,z,.26,.26,.72,c,a=a,bev=.04); ball((X,Y,z+.82),.15,'#1f8f8f','glaze')
    box((x0+x1)/2,(y0+y1)/2,z+.42,L,.14,.14,c,a=a,bev=.03)
def house(x,y,z,r,h,n,wall,rc,doorA=None,wins=(),rh=2.2,kind='dome',base='#a8604a',over=.42,chim=None,dc='#8a4a2c'):
    OBST.append((x,y,r*(1.12 if n>2 else 1)+.2,z))
    lathe(x,y,z,[(r+.1,0),(r+.1,.55),(r+.02,.62)],base,'brick',n=n); lathe(x,y,z,[(r,.55),(r*1.012,h*.55),(r*.985,h)],wall,n=n)
    lathe(x,y,z,[(r+.02,h-.32),(r+.1,h-.28),(r+.1,h-.12),(r+.02,h-.08)],'#e8b050','plain',n=n)
    if kind=='dome': rf=lambda t:(r+over)*(1-t)**.62*(1+.16*sin(pi*t))+.12*t; hh=lambda t:rh*(t**1.15)
    elif kind=='gourd': rf=lambda t:(r+over)*(1-smoothstep(t*1.25)*.72)*(1-t**5)+.06; hh=lambda t:rh*t
    else: rf=lambda t:(r+over)*(1-t)**1.25+.1; hh=lambda t:rh*(t**.85)
    roof(x,y,z+h-.05,rf,hh,n,*rc); lathe(x,y,z+h+rh-.16,[(.24,0),(.3,.12),(.14,.3),(.2,.46),(.05,.8)],'#ffcf5a','glaze',14)
    if doorA is not None: door(x,y,z,r,doorA,n,w=1.1,h=min(2.06,h*.82),c=dc)   # mais alta que uma pessoa (1,8 m)
    for a,zz,g in wins: window(x,y,r,a,z+zz,n,glow=g)
    if chim: cx,cy=x+chim[0],y+chim[1]; lathe(cx,cy,z+h,[(.3,0),(.26,chim[2]),(.36,chim[2]+.1),(.36,chim[2]+.25),(.2,chim[2]+.25),(.18,chim[2])],'#b8684a','brick',14)
F,S=-pi/2,0.0   # as duas direções que a câmera vê: -y (esquerda da tela, ao sol) e +x (direita, na sombra)

def alto(f,pe=.42):   # marca uma peça como alta: alguém pode passar atrás dela, e então ela some e só fica o pé (pe=0: não tem pé)
    def g(*a,**k):
        fora=ALTO[0]
        if not fora: ALTO[0]=nova(pe)
        try: return f(*a,**k)
        finally: ALTO[0]=fora
    return g
tree,house,lamp=map(alto,(tree,house,lamp))

# ══ O TERRENO ══
Z2,Z3=2.4,4.8
def ground(x0,x1,y0,y1,z,m,c,depth): 
    mb=MB(); boxf(mb,(x0+x1)/2,(y0+y1)/2,z-depth,x1-x0,y1-y0,depth-.0,lin(c)); 
    return mb.build(m)
def slab(x0,x1,y0,y1,z,c,m='flag',wall='#a5604c',d=3.4):
    ground(x0,x1,y0,y1,z-.03,'brick',wall,d); mb=MB(); mb.q([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],lin(c)); mb.build(m)
def coping(x0,y0,x1,y1,z,w=.5,c='#dccaa6'): # beirada de pedra clara, em blocos
    L=math.hypot(x1-x0,y1-y0); k=max(1,round(L/.95)); a=atan2(y1-y0,x1-x0)
    for i in range(k): t=(i+.5)/k; box(x0+(x1-x0)*t,y0+(y1-y0)*t,z-.16,L/k-.03,w,.26,vary(lin(c),.09),a=a,bev=.05)
CX0,CX1=6.0,7.6  # o canal
slab(-7,CX0,-9,9,0,'#cdb08c'); slab(CX1,12,-9,9,0,'#cdb08c'); slab(-45,-7,-9,45,Z2,'#c9b48e'); slab(-7,CX0,9,45,Z2,'#c9b48e'); slab(CX1,40,9,45,Z2,'#c9b48e'); slab(CX0,CX1,9.0,45,Z2-.6,'#8fb0a0',d=3)
slab(-45,-13.2,14.2,45,Z3,'#c9b48e'); slab(-13.2,-2,24,45,Z3,'#c9b48e')
ground(-60,60,-60,60,-1.0,'water','#1b8f9a',.2); ground(CX0,CX1,-9,9,-.42,'water','#26a6a8',.1); ground(CX0,CX1,9,45,Z2-.35,'water','#26a6a8',.1)
mb=MB()
for k in range(9):  # a cascata
    x=CX0+(k+.5)*(CX1-CX0)/9; w=(CX1-CX0)/18; mb.q([(x-w,8.7-.12*(k%2),-.42),(x+w,8.7-.12*(k%2),-.42),(x+w,8.95,Z2-.34),(x-w,8.95,Z2-.34)],lin('#d8fbf6' if k%2 else '#5fd0cc'))
    ball((x,8.55,-.4),.2,'#f2fffb','plain'); ball((x,-9.05,-.95),.22,'#f2fffb','plain'); mb.q([(x-w,-9.3-.1*(k%2),-1),(x+w,-9.3-.1*(k%2),-1),(x+w,-9.02,-.42),(x-w,-9.02,-.42)],lin('#d8fbf6' if k%2 else '#5fd0cc'))
mb.build('plain')
for a in((-7,-9,CX0,-9),(CX1,-9,12,-9),(12,-9,12,9)): coping(*a,0.02)
for a in((CX0-.2,-9,CX0-.2,9),(CX1+.2,-9,CX1+.2,9)): coping(*a,0.02,.34)
STA=(-1.2,1.8); STB=(-3.4,-.4)  # escadas: a da esquerda (y) e a do fundo (x)
coping(-7,-9,-7,STA[0],Z2); coping(-7,STA[1],-7,9,Z2); coping(-45,-9,-7,-9,Z2); coping(-7,9,STB[0],9,Z2); coping(STB[1],9,CX0,9,Z2); coping(CX1,9,40,9,Z2); coping(-45,14.2,-13.2,14.2,Z3); coping(-13.2,14.2,-13.2,24,Z3)
N=8
for i in range(N):
    t=Z2*(N-i)/N; c=vary(lin('#d8c49e'),.06); box(-7+.21+i*.42,(STA[0]+STA[1])/2,0,.44,STA[1]-STA[0],t-.0,c,bev=.03); box((STB[0]+STB[1])/2,9-.21-i*.42,0,STB[1]-STB[0],.44,t,c,bev=.03)
for y in STA: box(-7+1.75,y,0,3.9,.34,.4,'#b8684a','plain',bev=.04); box(-3.35,y,0,.55,.55,1.1,'#dccaa6'); pot(-3.35,y,1.1,.3,'#1f8f8f','#f0c060',False); bush(-3.35,y,1.62,.32,fl=FL)
for x in STB: box(x,9-3.65,0,.55,.55,1.1,'#dccaa6'); pot(x,5.35,1.1,.3,'#d98a2b','#1f8f8f',False); bush(x,5.35,1.62,.32,fl=FL)
# muretas das escadas (rampas laterais)
def ramp(P,Q,w,z0,z1,c):
    mb=MB(); (x0,y0),(x1,y1)=P,Q; a=atan2(y1-y0,x1-x0); dx,dy=-sin(a)*w/2,cos(a)*w/2; c=lin(c)
    A_=[(x0+dx,y0+dy),(x1+dx,y1+dy),(x1-dx,y1-dy),(x0-dx,y0-dy)]; zt=[z0,z1,z1,z0]; T=[(p[0],p[1],z) for p,z in zip(A_,zt)]; B=[(p[0],p[1],0) for p in A_]; mb.q(T[::-1],c)
    for i in range(4): j=(i+1)%4; mb.q([B[j],B[i],T[i],T[j]],c,[(0,0),(3,0),(3,2),(0,2)])
    mb.build('brick',merge=True)
for y in STA: ramp((-7,y),(-3.6,y),.36,Z2+.35,.5,'#b8684a')
for x in STB: ramp((x,9),(x,5.6),.36,Z2+.35,.5,'#b8684a')
# relva e canteiros
def lawn(x0,x1,y0,y1,z,cnt,edge=True,avoid=lambda x,y:False):
    mb=MB(); boxf(mb,(x0+x1)/2,(y0+y1)/2,z-.1,x1-x0,y1-y0,.2,lin('#6aa844')); o=mb.build('grass'); tufts(x0,x1,y0,y1,z+.1,cnt,avoid)
    if edge:
        for a in((x0,y0,x1,y0),(x1,y0,x1,y1),(x0,y1,x1,y1),(x0,y0,x0,y1)): coping(*a,z+.08,.22,'#b8684a')
lawn(-30,-14.6,-8.4,-1,Z2,420); lawn(-24,-15,4,13.4,Z2,360); lawn(-6.2,-4.0,9.9,14.2,Z2,70); lawn(8.6,24,10,13.2,Z2,300); lawn(-1,5.2,18,28,Z2,300); lawn(8.6,22,18,30,Z2,300); lawn(-40,-19,22,40,Z3,300)
lawn(8.4,11.2,5.4,8.4,0,60); lawn(-6.4,-4.6,-8.2,-5.6,0,40)

# ══ A PRAÇA: mosaico em espiral e a fonte de jarros ══
def mosaic(cx,cy,z,r):
    mb=MB(); cols=['#1f8f8f','#f0e2c0','#d98a2b','#f0e2c0','#b8583a','#f0e2c0']; nr=15
    for i in range(nr):
        r0,r1=r*i/nr,r*(i+1)/nr; k=max(6,round(2*pi*r1/.3))
        for j in range(k):
            t0,t1=2*pi*(j+.06)/k,2*pi*(j+.94)/k; ph=((t0/(2*pi))*6+i*.42)%6; col=cols[int(ph)] if i<nr-2 else('#2c5c8a' if i==nr-2 else '#e8dcc0'); g=.02
            mb.q([(cx+(a)*cos(t),cy+a*sin(t),z) for a,t in((r0+g,t0),(r1-g,t0),(r1-g,t1),(r0+g,t1))],vary(lin(col),.16))
    mb.build('glaze'); mb=MB(); mb.q([(cx+(r+.06)*cos(t*pi/32),cy+(r+.06)*sin(t*pi/32),z-.012) for t in range(64)],lin('#6a5650')); mb.build('plain')
mosaic(1.2,-.4,.03,3.7)
ALTO[0]=nova(.68)   # a fonte: a bacia fica
lathe(1.2,-.4,0,[(1.5,0),(1.5,.5),(1.62,.52),(1.62,.66),(1.3,.66),(1.28,.3)],['#b8684a','#e8dcc0','#e8dcc0','#e8dcc0','#5a4a50'],'brick',36); lathe(1.2,-.4,.5,[(1.29,0),(.01,.001)],'#2fb3b0','water',36); OBST.append((1.2,-.4,1.85,0))
for k,(s,c,b,z) in enumerate(((.72,'#1f8f8f','#f0c060',.45),(.5,'#d98a2b','#f0e2c0',1.68),(.33,'#b8405a','#f0e2c0',2.52))): pot(1.2,-.4,z,s,c,b,False)
mb=MB()
for k in range(10):
    a=2*pi*k/10
    for (r0,z0),(r1,z1) in(((.22,3.05),(.62,3.0)),((.62,3.0),(.9,2.2)),((.9,2.2),(1.05,.55))):
        w=.05; mb.q([(1.2+r0*cos(a-w/r0*.7),-.4+r0*sin(a-w/r0*.7),z0),(1.2+r0*cos(a+w/r0*.7),-.4+r0*sin(a+w/r0*.7),z0),(1.2+r1*cos(a+w/r1),-.4+r1*sin(a+w/r1),z1),(1.2+r1*cos(a-w/r1),-.4+r1*sin(a-w/r1),z1)],lin('#dffcf8'))
    ball((1.2+1.05*cos(a),-.4+1.05*sin(a),.52),.1,'#ffffff','plain',1)
mb.build('plain')
ALTO[0]=0
# ponte sobre o canal
def bridge(y):
    mb=MB(); k=10; w=1.0; f=lambda t:.05+.42*sin(pi*t)
    for i in range(k):
        t0,t1=i/k,(i+1)/k; x0,x1=CX0-.5+(CX1-CX0+1)*t0,CX0-.5+(CX1-CX0+1)*t1; c=vary(lin('#e0cfa8'),.1); mb.q([(x0,y-w,f(t0)),(x1-.02,y-w,f(t1)),(x1-.02,y+w,f(t1)),(x0,y+w,f(t0))],c)
        for s in(-1,1): mb.q([(x0,y+s*w,f(t0)-.34),(x1,y+s*w,f(t1)-.34),(x1,y+s*w,f(t1)+.3),(x0,y+s*w,f(t0)+.3)],vary(lin('#b8684a'),.08)); mb.q([(x0,y+s*(w+.12),f(t0)+.3),(x1,y+s*(w+.12),f(t1)+.3),(x1,y+s*(w-.12),f(t1)+.3),(x0,y+s*(w-.12),f(t0)+.3)],lin('#f0e2c0'))
    mb.build('plain')
    for x in(CX0-.55,CX1+.55):
        for s in(-1,1): box(x,y+s*w,0,.34,.34,.75,'#e8dcc0'); ball((x,y+s*w,.9),.2,'#1f8f8f','glaze')
bridge(-.4)

# ══ AS CASAS ══
T1,T2='#0f6a74','#39bdb0'; P1,P2='#5a2a5e','#b8609a'; Y1,Y2='#b8661c','#f4c04a'; B1,B2='#1d3f86','#5a9ae0'; G1,G2='#2c6a3c','#8cc25a'
house(-10.8,-5.4,Z2,2.35,2.9,6,'#f0dcb8',(T1,T2),S,[(F-.0,1.75,True)],2.6,'gourd',chim=(-1.1,.9,1.6))
house(-11.2,4.3,Z2,2.1,2.5,2,'#f2c8a4',(Y1,Y2),S-.12,[(F+.2,1.55,True)],2.3,'dome',dc='#2c6a78')
house(1.6,13.0,Z2,2.35,2.7,6,'#e6e2dc',(P1,P2),F,[(S,1.65,True)],2.7,'gourd',dc='#3a5a8a')
house(10.6,15.6,Z2,2.0,2.4,2,'#f0dcb8',(T1,T2),F,[(S,1.5,False),(F-.95,1.5,True)],2.2,'dome')
house(-19.5,1.5,Z2,2.0,2.5,2,'#e6e2dc',(B1,B2),S,[(F,1.5,True)],2.3,'dome'); house(-19,-5,Z2,1.9,2.6,6,'#f2c8a4',(G1,G2),S,[(F,1.6,True)],2.2,'cone')
house(-2.6,22,Z2,2.2,2.6,2,'#f0dcb8',(Y1,Y2),F,[(S,1.5,True)],2.4,'dome'); house(17,14.6,Z2,2.1,2.5,6,'#f2c8a4',(B1,B2),F,[(S,1.5,True)],2.4,'gourd')
house(-17.5,18.5,Z3,2.3,2.8,6,'#e6e2dc',(T1,T2),F,[(S,1.6,True)],2.6,'gourd'); house(-9,27.5,Z3,2.4,2.6,2,'#f2c8a4',(P1,P2),F,[(S,1.5,True)],2.6,'dome'); house(-24,14.9,Z2,1.6,2.2,2,'#f0dcb8',(Y1,Y2),F,[],2,'dome')
house(10.0,2.4,0,1.45,2.55,2,'#f2c8a4',(P1,P2),F,[(S,1.35,True)],1.7,'dome',dc='#2c6a78')
house(6,24,Z2-0,2.2,2.5,6,'#f0dcb8',(G1,G2),F,[(S,1.5,True)],2.3,'cone')

# ══ O GRANDE FORNO (a garrafa) ══
ALTO[0]=nova()
kx,ky=-8.6,14.6; OBST.append((kx,ky,3.4,Z2)); hK=[(3.0,0),(3.05,.9),(3.0,2.2),(2.6,3.6),(1.95,4.9),(1.35,6.2),(1.0,7.6),(.92,8.8)]
lathe(kx,ky,Z2,hK,'#b8603e','brick',44); lathe(kx,ky,Z2,[(3.25,0),(3.25,.4),(3.05,.5)],'#dccaa6','plain',44)
def kr(z): return float(np.interp(z,[p[1] for p in hK],[p[0] for p in hK]))
for z,c in((2.35,'#1f8f8f'),(4.55,'#f0c050'),(7.2,'#1f8f8f')):
    mb=MB(); r=kr(z+.2)+.09; k=round(2*pi*r/.42)
    for j in range(k):
        t0,t1=2*pi*(j+.04)/k,2*pi*(j+.96)/k; cc=vary(lin(c if j%2 else '#f4e8c8'),.12); ra,rb=kr(z)+.1,kr(z+.42)+.1
        mb.q([(kx+ra*cos(t0),ky+ra*sin(t0),Z2+z),(kx+ra*cos(t1),ky+ra*sin(t1),Z2+z),(kx+rb*cos(t1),ky+rb*sin(t1),Z2+z+.42),(kx+rb*cos(t0),ky+rb*sin(t0),Z2+z+.42)],cc)
    mb.build('glaze')
lathe(kx,ky,Z2,[(.95,8.7),(1.25,8.8),(1.25,9.15),(.8,9.15),(.75,8.6),(.01,8.6)],['#f0c050','#f0c050','#e8dcc0','#3a2430','#ff8a3a'],'plain',30)
door(kx,ky,Z2,3.03,F+.05,2,1.5,2.0,'#ff8a30','#e8dcc0',False); door(kx,ky,Z2,3.03,S-.1,2,1.0,1.7,'#5a3a30','#e8dcc0')
mb=MB(); P=[(-.55,.12),(.55,.12)]+[(.55*cos(t*pi/10),1.2+.55*sin(t*pi/10)) for t in range(11)]; mb.q([onwall(kx,ky,3.03,F+.05,u,Z2+z,.2,2) for u,z in P],lin('#ff9a3a')); mb.build('glow')
for z in(3.3,5.7):
    for a in(F+.55,S-.55): p=onwall(kx,ky,kr(z),a,0,Z2+z,.02,2); ball(p,.2,'#ff9a40','glow')
L=bpy.data.lights.new('f','POINT'); L.energy=260; L.color=(1,.45,.15); L.shadow_soft_size=.4; o=bpy.data.objects.new('f',L); o.location=(kx+.1,ky-4.1,Z2+1); sc.collection.objects.link(o)
ALTO[0]=0
# lenha e jarros do forno
for i in range(3):
    for j in range(4-i): 
        mb=MB(); y=ky-3.6; x=kx+2.9+j*.34+i*.17; bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=1.2,location=(x+.2,y,Z2+.17+i*.29),rotation=(pi/2,0,0),vertices=10); o=bpy.context.object; o.data.materials.append(M['plain']); c=vary(lin('#a8794a'),.2); a=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',[*c,1]*len(o.data.loops)); o.pass_index=R.randint(1,30000)
OBST.append((kx+3.6,ky-3.6,.8,Z2)); pots(-12.4,10.6,Z2,8,.9)

# ══ MERCADO, CAIS, OBJETOS ══
def stall(x,y,z,a,c1,c2,goods):
    if LUTA: return
    w,d=3.0,1.7
    for s in(-1,1):
        for t in(-1,1): u,v=rot(s*w/2,t*d/2,a); box(x+u,y+v,z,.12,.12,2.1 if t>0 else 1.75,'#8a5a38',bev=.02)
    box(x,y,z,w-.1,d*.62,.8,'#b07a48','wood',a,.03); mb=MB(); k=10
    for i in range(k):
        u0,u1=-w/2-.2+(w+.4)*i/k,-w/2-.2+(w+.4)*(i+1)/k; c=lin(c1 if i%2 else c2); pr=[(d/2+.2,2.25),(0,2.22),(-d/2-.35,1.75),(-d/2-.38,1.5)]
        for (v0,z0),(v1,z1) in zip(pr,pr[1:]):
            q=[rot(u0,v0,a)+(z0,),rot(u0,v1,a)+(z1,),rot(u1,v1,a)+(z1,),rot(u1,v0,a)+(z0,)]; mb.q([(x+p[0],y+p[1],z+p[2]) for p in q],c)
    mb.build('cloth')
    for i in range(9): u,v=rot(-1.2+.3*i,R.uniform(-.35,.1),a); (pot(x+u,y+v,z+.8,.17,R.choice(GC),R.choice(GC),False) if goods=='pot' else [ball((x+u+R.uniform(-.1,.1),y+v+R.uniform(-.25,.25),z+.9),.13,goods[i%len(goods)]) for _ in range(4)])
    for s in(-1,0,1): u,v=rot(s,0,a); OBST.append((x+u,y+v,.95,z))
stall=alto(stall)
stall(-3.4,-5.2,0,0,'#d8483c','#fff0d8','pot'); stall(1.4,-6.3,0,0,'#1f8f8f','#fff0d8',['#ff7a3a','#ffd24a','#8cc850','#d8384a']); crate(-1.2,-6.7,0,.7,.2); crate(-1.1,-6.8,.7,.55,.6); crate(3.7,-7.0,0,.65,.1)
pots(-5.6,-3.4,0,7,.7); pots(4.9,4.6,0,5,.6); pots(9.6,-7.4,0,5,.6)
tree(-5.0,3.6,0,2.4,1.25); lathe(-5.0,3.6,0,[(1.05,0),(1.05,.4),(.9,.44),(.86,.3),(0,.32)],['#b8684a','#e8dcc0','#e8dcc0','#5a8a3c'],'brick',30); OBST.append((-5,3.6,1.25,0)); flowers(-5,3.6,.36,.8,16)
tree(9.8,6.9,.1,2.2,1.2,('#8a3a5a','#ffb0c0')); flowers(10.4,5.9,.12,.5,10); flowers(-5.5,-6.9,.12,.8,18); bush(-5.2,-7.5,.1,.5,fl=FL)
tree(3.6,7.2,0,2.2,1.05,('#8a3a5a','#ffb0c0')); lathe(3.6,7.2,0,[(.95,0),(.95,.4),(.8,.44),(.76,.3),(0,.32)],['#1f8f8f','#e8dcc0','#e8dcc0','#5a8a3c'],'brick',30); OBST.append((3.6,7.2,1.1,0)); flowers(3.6,7.2,.36,.7,12)
tree(-16.2,-2.4,Z2+.1,2.6,1.4); tree(-16.4,6.2,Z2+.1,2.6,1.4,('#23603a','#9ccf4a'),'#ff8a2a'); tree(-17.5,10.4,Z2+.1,2.8,1.5); tree(-15.5,-7.3,Z2+.1,2.3,1.2,('#8a3a5a','#ffb0c0')); tree(-5.1,12.2,Z2+.1,2.0,.95,('#23603a','#9ccf4a'),'#ff8a2a')
tree(9.4,12,Z2+.1,2.2,1.15); tree(14,11.6,Z2+.1,2.5,1.3,('#8a3a5a','#ffb0c0')); tree(1.2,20,Z2+.1,2.6,1.4); tree(3.8,19.6,Z2+.1,2.2,1.1,('#8a3a5a','#ffb0c0')); tree(10,20,Z2+.1,2.6,1.4); tree(-14.8,16.2,Z3,2.2,1.1); tree(-22,24,Z3+.1,2.8,1.5); tree(-14,26,Z3,2.6,1.4,('#23603a','#9ccf4a'),'#ff8a2a'); tree(-21,17,Z3,2.4,1.3); tree(-4.6,26,Z3,2.4,1.3); tree(-26,8,Z2,3,1.6); tree(20.4,11.5,Z2,2.6,1.3)
for x,y,z,r in((-8,-1.9,Z2,.45),(-8.1,2.3,Z2,.42),(-8.2,8,Z2,.55),(4.8,9.9,Z2,.45),(-.2,10,Z2,.4),(8.4,9.9,Z2,.5),(-13.8,-8,Z2,.6),(11.3,8.2,0,.45),(-14,12.8,Z2,.6),(11.3,-.2,0,.4),(-12.4,14.9,Z3,.4)): bush(x,y,z,r,fl=FL)
for x,y,z in((-3.0,-2.6,0),(5.2,-3.4,0),(4.7,2.0,0),(-8.3,-8.2,Z2),(-7.9,6.4,Z2),(5.2,10.2,Z2),(11.2,-4.6,0),(-14.2,2.3,Z2),(8.8,-1.9,0)): lamp(x,y,z)
bench(-.6,4.3,0,0); bench(-3.9,.5,0,pi/2) if False else None; bench(9.6,-3.4,0,pi/2); bench(4.4,-1.2,0,pi/2) if False else None
rail(-6.6,-8.75,CX0-.6,-8.75,0); rail(CX1+.6,-8.75,11.7,-8.75,0); rail(11.75,-8.6,11.75,-7.4,0); rail(11.75,-3.4,11.75,8.6,0); rail(-24,-8.7,-7.5,-8.7,Z2); rail(-7.3,-8.4,-7.3,-1.7,Z2) ; rail(-7.3,2.4,-7.3,8.6,Z2); rail(-6.6,9.3,-3.9,9.3,Z2); rail(.1,9.3,CX0-.4,9.3,Z2); rail(CX1+.4,9.3,24,9.3,Z2); rail(-13,14.6,-13,23.6,Z3)
# píer e barco
box(15,-5.4,-.45,6.2,2.0,.18,'#a87444','wood',bev=.02)
for x in(12.8,15,17.4):
    for y in(-6.4,-4.4): lathe(x,y,-1.6,[(.15,0),(.15,1.9),(.02,1.95)],'#6e4628','plain',10)
crate(17.2,-5.9,-.27,.6,.3); pots(16.2,-4.9,-.27,4,.4)
def boat(x,y,a):
    mb=MB(); n=12; secs=[]
    for i in range(n+1):
        t=i/n*2-1; w=.95*(1-abs(t)**2.6)+.02; zt=.42+.5*abs(t)**3; X=t*2.3; secs.append([(X,-w,zt),(X*.92,-w*.62,-.1),(X*.92,w*.62,-.1),(X,w,zt)])
    tr=lambda p:(x+rot(p[0],p[1],a)[0],y+rot(p[0],p[1],a)[1],-.95+p[2])
    for s,t in zip(secs,secs[1:]):
        for k in range(3): mb.q([tr(s[k]),tr(t[k]),tr(t[k+1]),tr(s[k+1])],vary(lin('#c8683c' if k!=1 else '#7a5236'),.08))
        for k in(0,3): e=.07*(1 if k==0 else -1); mb.q([tr(s[k]),tr(t[k]),tr((t[k][0],t[k][1]+e*1.6,t[k][2]+.04)),tr((s[k][0],s[k][1]+e*1.6,s[k][2]+.04))],lin('#fff0d8'))
    mb.build('plain'); u,v=rot(-.2,0,a); lathe(x+u,y+v,-.9,[(.07,0),(.05,3.4)],'#8a5a38','plain',8); mb=MB()
    for i in range(6):
        z0,z1=.9+i*.38,.9+(i+1)*.38; f=lambda z:1.5*(1-((z-.9)/2.4)**2*.8); g=lambda z:.35*sin((z-.9)/2.4*pi); c=lin('#fff0d8' if i%2 else '#1f8f8f')
        q=[(-.2,0,z0),(-.2+f(z0),g(z0),z0),(-.2+f(z1),g(z1),z1),(-.2,0,z1)]; mb.q([tr(p) for p in q],c)
    mb.build('cloth')
    for s in(.9,-1.2): u,v=rot(s,.1,a); pot(x+u,y+v,-.85,.3,R.choice(GC),R.choice(GC),False)
boat(14.4,-8.6,.1); boat(-1.5,-13.2,-.05)
# folhas de lótus e pedras na água
for _ in range(34):
    x,y=(R.uniform(-22,10),R.uniform(-17,-10.4)) if R.random()<.55 else (R.uniform(13.2,20),R.uniform(-3,9))
    if abs(x+1.5)<3.2 and abs(y+13.2)<1.8: continue
    for k in range(R.randint(2,4)): r=R.uniform(.22,.42); lathe(x+R.uniform(-.6,.6),y+R.uniform(-.6,.6),-.985,[(r,0),(r,.03),(.01,.02)],vary(lin('#5fae4a'),.2),'leaf',12)
    if R.random()<.5: ball((x,y,-.86),.15,'#ffb0d0'); ball((x,y,-.76),.08,'#fff0a0')
for x,y,r in((-12,-10.6,.6),(-11,-11.3,.4),(13.3,4,.55),(13.6,4.9,.35),(-20,-11,.7),(5.2,-10.1,.4)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,-1)); o=bpy.context.object; o.scale=(1,1,.7); o.data.materials.append(M['plain']); a=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); a.data.foreach_set('color',[*lin('#9a92a0'),1]*len(o.data.loops))
# varais de bandeirinhas
def bunting(p,q,sag=.6):
    mb=MB(); n=16; P=[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t-sag*4*t*(1-t)) for t in[i/n for i in range(n+1)]]; cs=['#d8483c','#ffd24a','#1f8f8f','#fff0d8','#6b4a9a']
    for i in range(n):
        a,b=P[i],P[i+1]; mb.q([a,b,(b[0],b[1],b[2]-.04),(a[0],a[1],a[2]-.04)],lin('#5a4030')); m=[(a[k]+b[k])/2 for k in range(3)]; mb.q([[a[k]+(b[k]-a[k])*.15 for k in range(3)],[a[k]+(b[k]-a[k])*.85 for k in range(3)],(m[0],m[1],m[2]-.42)],lin(cs[i%5]))
    mb.build('cloth')
bunting=alto(bunting,0)
if not LUTA: bunting((-8.4,-4.6,Z2+2.9),(-3.0,-2.6,2.7)); bunting((-3.0,-2.6,2.7),(5.2,-3.4,2.7),.5); bunting((4.7,2.0,2.7),(1.6,10.7,Z2+2.7),.6)

flushballs()
import time; print('MONTADO',time.process_time())
# ══ LUZ, CÂMERA ══
sun=bpy.data.lights.new('s','SUN'); sun.energy=4.6; sun.color=(1,.86,.66); sun.angle=.035; o=bpy.data.objects.new('s',sun); sc.collection.objects.link(o)
from mathutils import Vector
o.rotation_euler=Vector((-.42,-.8,.95)).to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.58,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.85
CY=globals().get('CY0',5)   # deslocamento vertical (m na tela)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W/PPM; cam.clip_end=300; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
d=Vector((cos(pi/6)/sqrt(2),-cos(pi/6)/sqrt(2),.5)); co.rotation_euler=d.to_track_quat('Z','Y').to_euler(); up=Vector((-.5/sqrt(2),.5/sqrt(2),cos(pi/6))); co.location=d*100+up*CY
if LUTA:
    W,H=480,300; cam.type='PERSP'; cam.lens=30; cam.clip_start=.1; p0,p1=map(Vector,globals().get('MIRA',((5.2,-11.5,4.3),(-2.6,5.0,1.7)))); co.location=p0; co.rotation_euler=(p0-p1).to_track_quat('Z','Y').to_euler()
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=False; c.max_bounces=5; c.sample_clamp_indirect=3; c.caustics_reflective=False; c.caustics_refractive=False; c.pixel_filter_type='BOX'; c.filter_width=1.0
r.threads_mode='AUTO'; r.resolution_x=W*SS; r.resolution_y=H*SS; sc.view_settings.view_transform='Standard'
sc.view_layers[0].use_pass_z=True; sc.view_layers[0].use_pass_object_index=True; sc.view_layers[0].use_pass_normal=True
r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='32'; r.image_settings.exr_codec='NONE'; r.filepath=OUT
# as peças altas: a caixa de cada uma na tela, o chão dela, e a separação em grupos sem ninguém cobrindo ninguém
sc.view_layers[0].update(); up_=np.array(up); L_=[]
for k,obs in PECAS.items():
    V_=[np.array([tuple(o.matrix_world@v.co) for v in o.data.vertices]) for o in obs if o.data.vertices]
    if not V_: continue
    V_=np.concatenate(V_); sx=W/2+(V_[:,0]+V_[:,1])/sqrt(2)*PPM; sy=H/2-(V_@up_-CY)*PPM; b=[int(sx.min())-3,int(sy.min())-3,int(sx.max())+4,int(sy.max())+4]; b=[max(0,b[0]),max(0,b[1]),min(W,b[2]),min(H,b[3])]
    if b[0]<b[2] and b[1]<b[3]: L_.append(dict(id=k,caixa=b,z=round(float(V_[:,2].min()),2),pe=PE[k],nome=NOME.get(k)))
for p in sorted(L_,key=lambda p:-(p['caixa'][2]-p['caixa'][0])*(p['caixa'][3]-p['caixa'][1])):
    q=p['caixa']; usa={o['g'] for o in L_ if 'g' in o and o['caixa'][0]<q[2] and q[0]<o['caixa'][2] and o['caixa'][1]<q[3] and q[1]<o['caixa'][3]}; p['g']=next(i for i in range(99) if i not in usa)
print('PECAS',len(L_),'GRUPOS',1+max(p['g'] for p in L_))
if PECA:
    ficam={p['id'] for p in L_ if p['g']==int(PECA[1:])}
    for k,obs in PECAS.items():
        for o in obs: o.visible_camera=k in ficam
    ag_=[NOME[k] for k in ficam if str(NOME.get(k)).startswith('agua')]
    for k,n_ in NOME.items():   # a água de baixo se desenha sem a de cima: quando ela aparece, a outra já desceu, e a luz chega
        if ag_ and n_.startswith('agua') and n_<min(ag_):
            for o in PECAS[k]: o.hide_render=True
json.dump(dict(obst=OBST,ppm=PPM,W=W,H=H,cy=CY,pecas=L_),open(OUT+'.json','w'))
if 'lista' in A: sys.exit()
bpy.ops.render.render(write_still=True)
