import json,sys
m=json.load(open('med.json')); json.dump({k:v for k,v in m.items() if any(k.startswith(p) for p in sys.argv[2:])},open(sys.argv[1],'w'))
