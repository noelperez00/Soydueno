# Página pública de Soy Dueño: primero la propiedad. Genera ../soydueno/public/index.html
import re
h=open('/home/claude/sitio2/anterior.html').read()
LOGO=re.search(r'<a class="lo"[^>]*>(<svg.*?</svg>)',h,re.S).group(1)
sim={m.group(1):m.group(0) for m in re.finditer(r'<symbol id="i-([\w-]+)".*?</symbol>',h,re.S)}
ICO=''.join(sim[k] for k in ('wa','map-pin','x','check','building-2','house','calendar-days','camera','heart') if k in sim)
ICO+='<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-play" viewBox="0 0 24 24"><path d="M6 4.5v15l13-7.5z"/></symbol><symbol id="i-izq" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol><symbol id="i-der" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>'
priv=re.search(r"priv:\(\)=>open\('Privacidad',`(.*?)`\)",h,re.S).group(1)
priv=priv.replace('<p>Mientras visita','<p>Si crea una cuenta, su nombre, su número, su correo y sus propiedades guardadas quedan en este dispositivo. Su nombre, su número y su correo también nos llegan para atenderle.</p><p>Mientras visita')
assert 'Si crea una cuenta' in priv
import sys
sys.path[:0]=['/home/claude/logo2','/home/claude/soydueno/fuente'];import g2,barra
LOGO=g2.HB(1)
t=open('/home/claude/soydueno/fuente/plantilla.html').read().replace('{{BARRA}}',barra.FONDO+';'+barra.SOMBRA).replace('{{LOGO}}',LOGO).replace('{{ICO}}',ICO).replace('{{PRIV}}',priv)
assert '{{' not in t
open('/home/claude/soydueno/public/index.html','w').write(t);print(len(t),sorted(sim)[:60])
