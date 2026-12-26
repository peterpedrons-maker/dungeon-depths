import math
cl=lambda x:max(0,min(1,x)); su=lambda x:x*x*(3-2*x)
de=lambda t,a,b: su(cl((t-a)/(b-a))); mix=lambda a,b,k:a+(b-a)*k
def quedas(dist,h,T,a=0,anda=lambda t:1):
    r=[];ant=None
    n=int(T*1000)
    f=lambda t:math.floor((dist(t)/(0.36*h)*math.pi/2+math.pi/2)/math.pi)
    for i in range(n):
        t=a+i/1000
        if t>T:break
        v=f(t)
        if ant is not None and v!=ant and anda(t)>.35: r.append(round(t,2))
        ant=v
    return r
x2=lambda t:-13+10*de(t,-.6,1.25)+8.7*(max(0,t-1.75)**2/(max(0,t-1.75)+.45))
print('2',quedas(lambda t:x2(t)+40,46,5.5))
def xt(t):
    s0=cl((t-1.35)/2.25); s1=max(0,t-5.35); return mix(-30,13.6,1-(1-s0)**1.35)+41*s1*s1/(s1+.42)
print('6 tranca',quedas(lambda t:xt(t)+40,44.5,7.5,1.0))
