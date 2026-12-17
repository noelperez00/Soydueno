# Página pública de Soy Dueño: primero la propiedad. Genera ../soydueno/public/index.html
import re
h=open('/home/claude/sitio2/anterior.html').read()
LOGO=re.search(r'<a class="lo"[^>]*>(<svg.*?</svg>)',h,re.S).group(1)
sim={m.group(1):m.group(0) for m in re.finditer(r'<symbol id="i-([\w-]+)".*?</symbol>',h,re.S)}
ICO=''.join(sim[k] for k in ('wa','map-pin','x','check','building-2','house','calendar-days','camera') if k in sim)
ICO+='<symbol id="i-izq" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol><symbol id="i-der" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>'
priv=re.search(r"priv:\(\)=>open\('Privacidad',`(.*?)`\)",h,re.S).group(1)
t=open('/home/claude/soydueno/fuente/plantilla.html').read().replace('{{LOGO}}',LOGO).replace('{{ICO}}',ICO).replace('{{PRIV}}',priv)
assert '{{' not in t
open('/home/claude/soydueno/public/index.html','w').write(t);print(len(t),sorted(sim)[:60])
