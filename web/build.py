"""Builds the installable web app from ../game.

GitHub Pages or any plain host:   LINK=https://your-address/ python3 web/build.py      -> site/
Cloudflare, with friends' rooms:   python3 web/build.py                                 -> rooms/public/
"""
import os,re,shutil,json,hashlib
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=f'{ROOT}/game';A=f'{ROOT}/web'
LINK=os.environ.get('LINK','')  # the public address, for a plain host such as GitHub Pages
ROOMS=os.environ.get('ROOMS','wss://mountains-and-motors-rooms.swastik69.workers.dev')  # the room server the game talks to from there; ROOMS= (empty) hides the Friends button
P=os.path.abspath(os.environ.get('OUT') or (f'{ROOT}/site' if LINK else f'{ROOT}/rooms/public'))
os.makedirs(P,exist_ok=True)
if set(os.listdir(P))-{'.git'} and not os.path.exists(f'{P}/sw.js'):raise SystemExit(f'{P} holds other files. Choose an empty folder.')
lic=open(f'{ROOT}/THIRD-PARTY-LICENSES.txt').read()
for f in os.listdir(P):
    if f!='.git':os.remove(f'{P}/{f}')
open(f'{P}/THIRD-PARTY-LICENSES.txt','w').write(lic)
for d in(D,A):
    for f in os.listdir(d):
        if f!='build.py':shutil.copy(f'{d}/{f}',f'{P}/{f}')
t='Ride calm, dreamy mountain roads through Kashmir, Himachal, Uttarakhand, North Bengal, Sikkim, Arunachal and Meghalaya, alone or with up to nine friends. Turn into any road, uphill or downhill, stop for chai and photos, and travel on from the bonfire at each camp.'
if LINK and not ROOMS:t=t.replace(', alone or with up to nine friends','')
head=f'''<meta name="description" content="{t}">
<meta property="og:title" content="Mountains &amp; Motors">
<meta property="og:description" content="{t}">
<meta property="og:type" content="website">
<meta property="og:image" content="shot-1.jpg">
<meta name="theme-color" content="#2f9be8">
<meta name="application-name" content="Mountains &amp; Motors">
<meta name="apple-mobile-web-app-title" content="Mountains">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="manifest.webmanifest">'''
h=open(f'{P}/index.html').read()
def one(p,r):
    global h
    h,n=re.subn(p,lambda m:r,h);assert n==1,(p,n)
one(r'<meta name="claude:search"[^>]*>',head)
one(r'<link href="https://fonts\.googleapis[^>]*>','')
one(r'</style></head>','</style><link rel="stylesheet" href="pwa.css"></head>')
one(r'<script defer src="lib-three\.js"></script>','<script src="pwa.js"></script><script defer src="lib-three.js"></script>')
if LINK:
    one(r'content="shot-1\.jpg"',f'content="{LINK}shot-1.jpg"');one(r'<meta property="og:type" content="website">',f'<meta property="og:type" content="website">\n<meta property="og:url" content="{LINK}">\n<meta name="twitter:card" content="summary_large_image">')
    if ROOMS:one(r'<script src="pwa\.js"></script>',f'<script>window.GHAT_SERVER={json.dumps(ROOMS)}</script><script src="pwa.js"></script>')
    else:open(f'{P}/pwa.css','a').write('/* this address has no room server */#mates{display:none!important}\n')
open(f'{P}/index.html','w').write(h)
shots=[{'src':f'shot-{i}.jpg','sizes':'1280x592','type':'image/jpeg','label':l,**x} for i,l in((1,'Choose where to ride'),(2,'Take the road uphill or down'),(3,'Villagers wave you off')) for x in({},{'form_factor':'wide'})]
json.dump({'id':'./','name':'Mountains & Motors','short_name':'Mountains & Motors','description':t,'lang':'en','dir':'ltr','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'landscape','background_color':'#6fbdf0','theme_color':'#2f9be8','categories':['games','entertainment'],'icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'icon-mask-192.png','sizes':'192x192','type':'image/png','purpose':'maskable'},{'src':'icon-mask-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],'screenshots':shots},open(f'{P}/manifest.webmanifest','w'),indent=1)
if not LINK:open(f'{P}/_headers','w').write('/sw.js\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n')
if LINK:open(f'{P}/.nojekyll','w').close()
skip={'.git','.nojekyll','sw.js','_headers','THIRD-PARTY-LICENSES.txt','index.html','shot-1.jpg','shot-2.jpg','shot-3.jpg'}
# the films for two are only needed in a room, so they are fetched when they are wanted
files={'./':'index.html',**{f:f for f in sorted(os.listdir(P)) if f not in skip and not f.startswith('pair-')}}
fp={k:hashlib.sha256(open(f'{P}/{v}','rb').read()).hexdigest()[:10] for k,v in files.items()}
s=open(f'{A}/sw.js').read();open(f'{P}/sw.js','w').write(s.replace('__FILES__',json.dumps(fp,separators=(',',':'))))
big=[f for f in os.listdir(P) if os.path.getsize(f'{P}/{f}')>25*2**20];print(len(fp),'files kept offline; too big for hosting:',big,'; total MB',round(sum(os.path.getsize(f'{P}/{f}') for f in os.listdir(P) if f!='.git')/1e6,1))
