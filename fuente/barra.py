# Barra superior de Soy Dueño, igual en la página, el enlace del propietario y el panel.
import urllib.parse
def edificios():
    # Silueta de la propia marca, repetida con alturas distintas.
    x=0;o=''
    for a,h in((34,64),(26,40),(30,78),(22,52),(36,88),(26,58),(30,72),(24,44),(34,96),(28,66),(32,82),(24,50)):
        o+=f'M{x} 100V{100-h+9}L{x+a} {100-h}V100Z';x+=a+7
    return x,o
W,D=edificios()
SIL="url(\"data:image/svg+xml,"+urllib.parse.quote(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} 100' preserveAspectRatio='xMaxYMax'><path fill='white' fill-opacity='.075' d='{D}'/></svg>",safe="/:=' ")+"\")"
FONDO=f"background:{SIL} right bottom/auto 92% no-repeat,linear-gradient(100deg,#0a2438 0%,#0c2f48 45%,#145f9c 130%)"
SOMBRA="box-shadow:0 1px 0 #ffffff14 inset,0 6px 18px #0c2f4826"
