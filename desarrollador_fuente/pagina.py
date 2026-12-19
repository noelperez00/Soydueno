# Genera /desarrollador/ con el mismo encabezado, letra y estilos del portal del dueño.
import re
P='/home/claude/soydueno/public/propietario/index.html'
s=open(P).read()
head=s[:s.index('<main')]
head=re.sub(r'<title>.*?</title>','<title>Mis propiedades | Soy Dueño</title>',head,count=1)
sym=''
for n in ['gift','alert-circle','trash-2','video','image','save','building-2','log-out','plus','x','eye','camera','play','check','pen-line','arrow-left']:
    if f'id="i-{n}"' in head: continue
    t=open(f'/home/claude/lu/package/icons/{n}.svg').read()
    sym+=f'<symbol id="i-{n}" viewBox="0 0 24 24">'+re.sub(r'\s+',' ',re.search(r'<svg[^>]*>(.*)</svg>',t,re.S).group(1)).strip()+'</symbol>'
head=head.replace('</svg><header>',sym+'</svg><header>',1)
# botón Salir en lugar del de WhatsApp
head=re.sub(r'<a class="b s" id="wa".*?</a>','<button class="b s" id="sal" hidden>'+'<svg class="i" aria-hidden="true"><use href="#i-log-out"/></svg>Salir</button>',head,count=1,flags=re.S)
css='''<style>
.tit{display:grid;gap:4px}.tit h1{font-size:26px;color:var(--navy);line-height:1.2}.tit .b{justify-self:start;margin-bottom:6px}.mut{color:var(--mut)}.sm{font-size:14px}.am{color:#8a4f00}
.fo{display:grid;gap:14px}.fo h1{color:var(--navy)}.cen{text-align:center;display:grid;gap:10px;justify-items:center}.gr{min-height:52px;font-size:17px}
.pc{display:grid}.pt{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:14px 16px;align-items:center}.pt img,.pt .im{width:96px;height:72px;object-fit:cover;border-radius:8px;background:var(--soft);display:grid;place-items:center;color:#9aa7b5}.pt h2{font-size:17px;color:var(--navy);line-height:1.25}.pt p{font-size:14px}.pt .num b{font-size:16px;color:var(--navy)}
.ch{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;border-radius:999px;padding:3px 9px;vertical-align:middle;background:#eef2f6;color:var(--mut)}.ch.ok{background:#e6f4ec;color:#157347}.ch.am{background:#fdf3e1;color:#8a4f00}.ch.no{background:#fdecea;color:#b42318}.ch.be{background:#e8f1fa;color:#145f9c}.ch svg{width:14px;height:14px}
.fl{display:flex;gap:10px;align-items:flex-start;background:#fdf3e1;color:#6b3f00;padding:11px 16px;font-size:14px;border-top:1px solid #f3dfb8}.fl.c{border:1px solid #f3dfb8;border-radius:10px}.fl svg{color:#8a4f00;margin-top:1px}
.pc .ft{display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid var(--line)}.pc .ft .b{flex:1 1 140px}
#fd{display:grid;gap:14px}.hd h2{font-size:16px;color:var(--navy)}.b.s{min-height:38px;padding:0 12px;font-size:14px}.b.q{color:#b42318;padding:0 10px}
.bn{display:grid;grid-template-columns:1fr 150px 44px;gap:10px;align-items:end}.bn+.bn{margin-top:12px}.bn .q{min-height:46px}@media(max-width:560px){.bn{grid-template-columns:1fr 44px}.bn label:nth-child(2){grid-column:1}.bn .q{grid-row:1/3;grid-column:2;align-self:center}}
.gf{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gf figure{position:relative;margin:0;aspect-ratio:4/3;border-radius:8px;overflow:hidden;background:var(--soft)}.gf img{width:100%;height:100%;object-fit:cover;display:block}
.fx{position:absolute;top:4px;right:4px;width:32px;height:32px;border-radius:50%;border:0;background:#0c2f48cc;color:#fff;display:grid;place-items:center;cursor:pointer}.fx svg{width:16px;height:16px}
.fb{position:absolute;left:4px;bottom:4px;border:0;border-radius:6px;background:#ffffffe6;color:var(--navy);font:inherit;font-size:12px;font-weight:700;padding:4px 8px;cursor:pointer}.fb.on{background:#145f9c;color:#fff;cursor:default}
.vr{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.vr span{flex:1;font-weight:600}.vr:last-child{border:0}
.oc{position:absolute;opacity:0;width:1px;height:1px}label.b{position:relative}
.pie{position:sticky;bottom:0;padding:12px 0 calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#f3f5f800,#f3f5f8 24%);z-index:5}.pie .b{width:100%}
.red{width:60px;height:60px;border-radius:50%;background:#e3eefa;color:var(--act);display:grid;place-items:center;justify-self:center}.red svg{width:28px;height:28px}
#toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:50;display:flex;gap:8px;align-items:center;max-width:min(92vw,460px);padding:12px 16px;border-radius:10px;color:#fff;background:#157347;font-weight:600;font-size:15px;box-shadow:0 10px 24px #0003;animation:up .2s ease both}#toast.no{background:#b42318}#toast[hidden]{display:none}
header #sal{background:#ffffff1a;color:#fff;border-color:#ffffff40}
</style>'''
head=head.replace('</head>',css+'</head>',1)
H=head+'<main class="w" id="m" aria-live="polite"><div class="c p"><p>Cargando.</p></div></main><script src="/panel/sb.js"></script><script src="/subida.js"></script><script>'+open('/home/claude/dev/app.js').read()+'</script></body></html>'
import os;os.makedirs('/home/claude/soydueno/public/desarrollador',exist_ok=True)
open('/home/claude/soydueno/public/desarrollador/index.html','w').write(H);print(len(H))
