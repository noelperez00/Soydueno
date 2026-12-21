"""Publica en Instagram un reel ya armado (archivo del repositorio) con su texto.
Uso: python redes/publicar_video.py redes/reels/<archivo>.mp4 "<texto>"   (lo corre el flujo «Publicar reel»)"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import campana as C

archivo, texto = sys.argv[1], sys.argv[2].replace('\\n', '\n')
if not C.UID or not C.TOK: sys.exit('Instagram no está conectado a la cuenta de Soy Dueño. No se publicó nada.')
sello = time.strftime('%Y-%m-%d-') + os.path.splitext(os.path.basename(archivo))[0]
C.publicar_pieza('reel', None, archivo, texto + C.TAGS, sello)
