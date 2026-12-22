"""Mejora las fotos para Instagram sin cambiar lo que muestran: balance de blancos, luz, contraste,
color y nitidez. No agrega ni quita nada de la foto (ni cielos, ni muebles, ni objetos)."""
import cv2, numpy as np

def mejorar(img):
    """img: BGR uint8. Devuelve BGR uint8 mejorada."""
    x = img.astype(np.float32)
    # 1. Balance de blancos suave, medido solo en los tonos medios: quita el tono de la cámara
    #    sin volver azules las paredes blancas. Luego un toque cálido, como las fotos de revista.
    lum = x.mean(2); sel = (lum > 60) & (lum < 200)
    m = x[sel].mean(0) if sel.sum() > 500 else x.reshape(-1, 3).mean(0); g = m.mean()
    x = x * (1 + 0.3 * (g / np.maximum(m, 1) - 1))
    x[..., 2] *= 1.03; x[..., 0] *= 0.97
    x = np.clip(x, 0, 255).astype(np.uint8)
    # 2. Luz: estira los niveles (0.3 % y 99.7 %), aclara si la foto está oscura y da una curva en S.
    lab = cv2.cvtColor(x, cv2.COLOR_BGR2LAB); L, A, B = cv2.split(lab)
    lo, hi = np.percentile(L, (0.3, 99.7))
    Lf = L.astype(np.float32)
    if hi - lo > 40: Lf = (Lf - lo) * 255.0 / (hi - lo)
    Lf = np.clip(Lf, 0, 255) / 255.0
    if Lf.mean() < 0.55: Lf = Lf ** 0.88
    s_ = Lf * Lf * (3 - 2 * Lf)
    Lf = 0.78 * Lf + 0.22 * s_
    L = np.clip(Lf * 255, 0, 255).astype(np.uint8)
    # 3. Contraste local: más suave en fotos pequeñas o comprimidas, para no marcar los defectos.
    w = img.shape[1]; chica = w < 1400
    L = cv2.createCLAHE(clipLimit=1.1 if chica else 1.4, tileGridSize=(8, 8)).apply(L)
    x = cv2.cvtColor(cv2.merge([L, A, B]), cv2.COLOR_LAB2BGR)
    # 4. Color vivo pero natural: sube más la saturación de lo que está apagado.
    hsv = cv2.cvtColor(x, cv2.COLOR_BGR2HSV).astype(np.float32)
    s = hsv[..., 1] / 255.0
    hsv[..., 1] = np.clip((s + 0.14 * (1 - s) * s * 2.2) * 255, 0, 255)
    x = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    # 5. Fotos pequeñas: se limpia el grano y los cuadritos de compresión, sin enfocar.
    #    Fotos grandes: nitidez suave.
    if chica:
        x = cv2.fastNlMeansDenoisingColored(x, None, 3, 3, 5, 15)
    else:
        bl = cv2.GaussianBlur(x, (0, 0), 1.4)
        x = cv2.addWeighted(x, 1.35, bl, -0.35, 0)
    return x

def archivo(entrada, salida, ancho=2160, minimo=1440):
    """Para Instagram: ajusta la foto y, si es pequeña, la agranda con buen filtro hasta 1440 px de ancho."""
    img = cv2.imdecode(np.frombuffer(open(entrada, 'rb').read(), np.uint8), cv2.IMREAD_COLOR)
    if img is None: raise ValueError('No se pudo leer la foto')
    x = mejorar(img); h, w = x.shape[:2]
    if w > ancho: x = cv2.resize(x, (ancho, int(h * ancho / w)), interpolation=cv2.INTER_AREA)
    elif minimo and w < minimo:
        x = cv2.resize(x, (minimo, int(h * minimo / w)), interpolation=cv2.INTER_LANCZOS4)
        x = cv2.addWeighted(x, 1.25, cv2.GaussianBlur(x, (0, 0), 2.0), -0.25, 0)
    cv2.imwrite(salida, x, [cv2.IMWRITE_JPEG_QUALITY, 93])
    return salida

def ya_ajustada(url):
    """Las fotos de soydueno.com/img que ya se ajustaron no se vuelven a ajustar."""
    import json, os, re
    m = re.search(r'/img/([\w-]+/\d+\.jpg)', url or '')
    if not m: return False
    try:
        L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'img', 'ajustadas.json')))['fotos']
    except Exception: return False
    return m.group(1) in L
