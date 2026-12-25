"""Lectura de cuentas públicas de la competencia en Instagram (business discovery): seguidores, ritmo de publicación,
qué formatos les funcionan y sus publicaciones con más interacción. Solo lee datos públicos; no publica nada."""
import os, sys, json, statistics, urllib.request, urllib.error, urllib.parse, datetime, collections
TOK = os.environ.get('IG_ACCESS_TOKEN') or ''
G = 'https://graph.facebook.com/v21.0'
q = urllib.parse.quote(TOK)
def get(u):
    try: return json.load(urllib.request.urlopen(u, timeout=40))
    except urllib.error.HTTPError as e:
        try: return {'error': json.loads(e.read().decode()).get('error', {})}
        except Exception: return {'error': {'code': e.code}}
me = get(f'{G}/me?fields=name,instagram_business_account&access_token={q}')
uid = me['instagram_business_account']['id']
cuentas = [c.strip().lstrip('@') for c in (sys.argv[1] if len(sys.argv) > 1 else 'novartedr').split(',') if c.strip()]
for u in cuentas:
    campos = f'business_discovery.username({u}){{username,name,followers_count,media_count,biography,website,media.limit(40){{timestamp,media_type,media_product_type,like_count,comments_count,caption,permalink}}}}'
    r = get(f'{G}/{uid}?fields={urllib.parse.quote(campos)}&access_token={q}')
    if 'error' in r: print('R', u, 'ERROR', str(r['error'].get('message', ''))[:160]); continue
    b = r['business_discovery']; M = (b.get('media') or {}).get('data', [])
    print('R ====', '@' + b['username'], '|', b.get('name'), '| seguidores', b.get('followers_count'), '| publicaciones', b.get('media_count'))
    print('R bio:', (b.get('biography') or '').replace('\n', ' / ')[:220], '| web:', b.get('website'))
    if not M: continue
    F = [datetime.datetime.fromisoformat(x['timestamp'].replace('+0000', '+00:00')) for x in M]
    dias = max(1, (F[0] - F[-1]).days)
    print('R ritmo:', len(M), 'publicaciones en', dias, 'días =', round(len(M) / dias * 7, 1), 'por semana')
    H = collections.Counter(f.astimezone(datetime.timezone(datetime.timedelta(hours=-4))).hour for f in F)
    print('R horas más usadas:', ', '.join(f'{h}:00 ({n})' for h, n in H.most_common(4)))
    T = collections.defaultdict(list)
    for x in M: T[x.get('media_product_type') + '/' + x.get('media_type')].append((x.get('like_count') or 0) + (x.get('comments_count') or 0))
    for t, v in sorted(T.items(), key=lambda kv: -statistics.mean(kv[1])): print('R formato', t, 'n', len(v), 'interacción media', round(statistics.mean(v), 1))
    for x in sorted(M, key=lambda x: -((x.get('like_count') or 0) + (x.get('comments_count') or 0)))[:6]:
        print('R TOP', x['timestamp'][:10], x.get('media_product_type'), 'likes', x.get('like_count'), 'coment', x.get('comments_count'), '|', (x.get('caption') or '').replace('\n', ' / ')[:170], '|', x.get('permalink'))
