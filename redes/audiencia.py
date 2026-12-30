"""Informe de audiencia de @soyduenord: seguidores, alcance de la cuenta y resultados de las publicaciones recientes.
Solo lee datos; no publica nada."""
import os, json, time, urllib.request, urllib.error, urllib.parse
TOK = os.environ.get('IG_ACCESS_TOKEN') or ''
G = 'https://graph.facebook.com/v21.0'
q = urllib.parse.quote(TOK)
def get(u):
    try: return json.load(urllib.request.urlopen(u, timeout=30))
    except urllib.error.HTTPError as e:
        try: return {'error': json.loads(e.read().decode()).get('error', {})}
        except Exception: return {'error': {'code': e.code}}
me = get(f'{G}/me?fields=name,instagram_business_account&access_token={q}')
if 'soy due' not in (me.get('name') or '').lower(): raise SystemExit('El token no es de la página Soy Dueño.')
uid = me['instagram_business_account']['id']
c = get(f'{G}/{uid}?fields=username,followers_count,follows_count,media_count&access_token={q}')
print('R CUENTA', json.dumps(c, ensure_ascii=False))
hoy = int(time.time())
for dias in (1, 7, 28):
    desde = hoy - dias * 86400
    for m in ('reach', 'accounts_engaged', 'total_interactions', 'profile_views', 'website_clicks', 'follows_and_unfollows', 'views'):
        r = get(f'{G}/{uid}/insights?metric={m}&period=day&metric_type=total_value&since={desde}&until={hoy}&access_token={q}')
        v = ((r.get('data') or [{}])[0].get('total_value') or {}).get('value') if 'error' not in r else 'err:' + str(r['error'].get('message', ''))[:60]
        bd = ((r.get('data') or [{}])[0].get('total_value') or {}).get('breakdowns') if 'error' not in r else None
        print('R', f'{dias}d', m, v, json.dumps(bd) if bd else '')
L = get(f'{G}/{uid}/media?fields=id,timestamp,media_type,media_product_type,like_count,comments_count,caption,permalink&limit=100&access_token={q}').get('data', [])
for x in L:
    tipo = x.get('media_product_type')
    ms = 'reach,saved,shares,views,total_interactions' if tipo != 'STORY' else 'reach,views,replies,navigation'
    r = get(f"{G}/{x['id']}/insights?metric={ms}&access_token={q}")
    d = {i['name']: (i.get('values') or [{}])[0].get('value') for i in r.get('data', [])} if 'error' not in r else {'err': str(r['error'].get('message', ''))[:60]}
    print('R POST', x['timestamp'][:16], tipo, x.get('media_type'), 'likes', x.get('like_count'), 'coment', x.get('comments_count'), json.dumps(d), '|', (x.get('caption') or '').replace('\n', ' ')[:170], '|', x.get('permalink'))
S = get(f'{G}/{uid}/stories?fields=id,timestamp&access_token={q}').get('data', [])
for x in S:
    r = get(f"{G}/{x['id']}/insights?metric=reach,views,replies,navigation,follows,profile_visits&access_token={q}")
    d = {i['name']: (i.get('values') or [{}])[0].get('value') for i in r.get('data', [])} if 'error' not in r else {'err': str(r['error'].get('message', ''))[:60]}
    print('R HIST', x['timestamp'][:16], json.dumps(d))
