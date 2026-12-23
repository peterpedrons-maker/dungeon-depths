exec(open('f0.py').read().split("if __name__")[0])
import sys
x=rd(sys.argv[1]); e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'))[::320]; d=20*np.log10(e/e.max()+1e-4)
for k in range(0,len(d),22): pass
print(' '.join('%d'%v for v in d)); pk=[i for i in range(2,len(d)-2) if d[i]==d[i-2:i+3].max() and d[i]>min(d[max(0,i-7):i+8])+4]; print('silabas/s',len(pk)/(len(d)*.02))
