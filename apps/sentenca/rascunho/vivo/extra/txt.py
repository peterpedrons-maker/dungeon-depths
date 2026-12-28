import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
i=s.find('documentation_bbcode'); s=s[i-20:] if i>0 else s
s=re.sub(r'(?s)<(script|style).*?</\1>','',s); s=re.sub(r'<(br|/p|/div|/li|/tr|/h\d)[^>]*>','\n',s); s=re.sub(r'<[^>]+>',' ',s)
s=html.unescape(s); s=re.sub(r'[ \t\r]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s); print(s)
