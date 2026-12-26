s=open('novo.mjs').read()
import re
print([m.start() for m in re.finditer('corpo4',s)][:5], len(s))
