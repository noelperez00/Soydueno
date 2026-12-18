# Página pública de Soy Dueño: primero la propiedad. Genera ../soydueno/public/index.html
import re
h=open('/home/claude/sitio2/anterior.html').read()
LOGO=re.search(r'<a class="lo"[^>]*>(<svg.*?</svg>)',h,re.S).group(1)
sim={m.group(1):m.group(0) for m in re.finditer(r'<symbol id="i-([\w-]+)".*?</symbol>',h,re.S)}
ICO=''.join(sim[k] for k in ('wa','map-pin','x','check','building-2','house','calendar-days','camera','heart') if k in sim)
ICO+='''<symbol id="i-camera" viewBox="0 0 24 24"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /> <circle cx="12" cy="13" r="3" /></symbol><symbol id="i-pen-line" viewBox="0 0 24 24"><path d="M13 21h8" /> <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></symbol><symbol id="i-shield-check" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" /></symbol><symbol id="i-trending-up" viewBox="0 0 24 24"><path d="M16 7h6v6" /> <path d="m22 7-8.5 8.5-5-5L2 17" /></symbol><symbol id="i-map-pin" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" /></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /> <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /> <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" /></symbol>'''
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
