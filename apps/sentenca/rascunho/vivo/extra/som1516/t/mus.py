from lib import *
def m(ch,s): 
    a=amb(0,16,chapter=ch); return {'secs':s,'ops':[[0,'vol',1,1,0],a,[0,'scene','game',0],[0,'musicTest',{'chords':8,'rest':200}]]}
bota('m.json',{'mus5':m(5,138)}); bota('m4.json',{'mus4':m(4,60)})
