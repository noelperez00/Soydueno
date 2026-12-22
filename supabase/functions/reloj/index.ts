// Reloj de las redes: cada 30 minutos (pg_cron) avisa a GitHub que corra las publicaciones de Instagram.
// GitHub atrasa o salta sus propios horarios; este aviso es puntual. Las publicaciones no se repiten:
// el programa revisa qué pieza toca y si ya salió hoy.
// Necesita el secreto GH_TOKEN: clave de GitHub con permiso «Actions: lectura y escritura» solo en noelperez00/Soydueno.
const REPO = 'noelperez00/Soydueno';

async function disparar(flujo: string, inputs: Record<string, string>, token: string) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${flujo}/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'soydueno-reloj', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: 'main', inputs }),
  });
  return { flujo, estado: r.status };
}

Deno.serve(async () => {
  const token = Deno.env.get('GH_TOKEN') || '';
  if (!token) return Response.json({ ok: false, error: 'Falta GH_TOKEN' }, { status: 500 });
  // Hora de Santo Domingo (UTC-4, sin horario de verano).
  const rd = new Date(Date.now() - 4 * 3600e3);
  const dia = rd.getUTCDay(), h = rd.getUTCHours(), m = rd.getUTCMinutes();
  const hechos = [await disparar('instagram.yml', { pieza: 'auto' }, token)];
  // Reel con presentadora: lunes, miércoles y viernes entre 6:00 y 6:59 p. m. (dos intentos como máximo).
  if ([1, 3, 5].includes(dia) && h === 18 && (m < 10 || (m >= 30 && m < 40))) hechos.push(await disparar('reel-diario.yml', { modo: 'publicar' }, token));
  return Response.json({ ok: hechos.every((x) => x.estado === 204), hechos });
});
