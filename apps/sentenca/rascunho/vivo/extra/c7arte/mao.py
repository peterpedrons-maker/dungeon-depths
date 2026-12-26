import json,struct,numpy as np
d=open('/home/user/dungeon-depths/apps/sentenca/public/models/escrivao.glb','rb').read()
n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); B=d[28+n:]
T={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; f,s=T[a['componentType']]; c=C[a['type']]; st=v.get('byteStride',s*c); o=v.get('byteOffset',0)+a.get('byteOffset',0)
    r=np.array([struct.unpack_from('<%d%s'%(c,f),B,o+k*st) for k in range(a['count'])],float)
    if a.get('normalized'): r/={5120:127,5121:255,5122:32767,5123:65535}[a['componentType']]
    return r
p=[m for m in j['meshes'] if m['name']=='Mesh_0'][0]['primitives'][0]; A={k:acc(v) for k,v in p['attributes'].items()}; I=acc(p['indices']).astype(int).reshape(-1,3)
sk=j['skins'][1]; J=[j['nodes'][q]['name'] for q in sk['joints']]; IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
# mesh -> joint space; world bind = usa a matriz do nó
def mat(nn):
    if 'matrix' in nn: return np.array(nn['matrix']).reshape(4,4).T
    t=np.eye(4); q=nn.get('rotation',[0,0,0,1]); x,y,z,w=q
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    t[:3,:3]=R*np.array(nn.get('scale',[1,1,1])); t[:3,3]=nn.get('translation',[0,0,0]); return t
par={c:i for i,nn in enumerate(j['nodes']) for c in nn.get('children',[])}
def W(i):
    m=mat(j['nodes'][i]); 
    while i in par: i=par[i]; m=mat(j['nodes'][i])@m
    return m
P=A['POSITION']; Ph=np.c_[P,np.ones(len(P))]; M=[W(q)@IB[k] for k,q in enumerate(sk['joints'])]
out=np.zeros((len(P),3))
for c in range(4):
    ji=A['JOINTS_0'][:,c].astype(int); w=A['WEIGHTS_0'][:,c]
    out+=w[:,None]*np.einsum('nij,nj->ni',np.array(M)[ji],Ph)[:,:3]
print('bind bbox',out.min(0),out.max(0))
cam=A['_CAMADA'][:,0] if A['_CAMADA'].ndim>1 else A['_CAMADA']; pa=A['_PANO']
print('camadas',np.unique(np.round(cam,2),return_counts=True)); print('pano0',np.unique(np.round(pa[:,0],1))[:60])
O=np.array([-0.28246,1.3212,0.01604]);D=np.array([-0.7513,-0.65914,-0.03294]);E1=np.array([-0.02476,-0.02173,0.99946]);E2=np.array([-0.65949,0.75171,0])
dom=np.array([J[int(q)] for q in A['JOINTS_0'][np.arange(len(P)),A['WEIGHTS_0'].argmax(1)]])
m=np.char.find(dom.astype(str),'RightHand')>=0
L=np.c_[(out-O)@D,(out-O)@E1,(out-O)@E2]
print('mao verts',m.sum(),'cam',np.unique(cam[m],return_counts=True)); 
for q in np.unique(dom[m]): s=dom==q; print(q,s.sum(),L[s].min(0).round(3),L[s].max(0).round(3))
for q in ['mixamorig:RightForeArm','mixamorig:RightHand','mixamorig:RightHandIndex1','mixamorig:RightHandIndex2','mixamorig:RightHandIndex3','mixamorig:RightHandIndex4']:
    w=[W(i)[:3,3] for i,nn in enumerate(j['nodes']) if nn.get('name')==q][0]; w=w-O; print(q,(w@D).round(3),(w@E1).round(3),(w@E2).round(3))
np.savez('/tmp/claude-0/s/744101831698/scratchpad/c7arte/mao.npz',L=L,I=I,cam=cam,pa=pa,m=m,out=out,uv=A['TEXCOORD_0'])
# componentes ligados da mão
import collections
key={}; rep=[key.setdefault(tuple(np.round(v,4)),i) for i,v in enumerate(L)]
par2=list(range(len(L)))
def f(a):
    while par2[a]!=a: a=par2[a]
    return a
for t in I:
    if m[t].all():
        a,b,c=[f(rep[q]) for q in t]; par2[b]=a; par2[f(c)]=a
g=collections.defaultdict(list)
for i in np.where(m)[0]: g[f(rep[i])].append(i)
for k,v in g.items(): print(len(v),L[v].min(0).round(3),L[v].max(0).round(3))
