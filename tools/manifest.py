# Downloads Bungie manifest tables on demand, cached in .cache/
# Set D2DEFS to a folder of already-downloaded tables to skip the download.
import json,os,urllib.request
K=os.environ.get('D2KEY','');C=os.path.join(os.path.dirname(__file__),'..','.cache')+'/'
os.makedirs(C,exist_ok=True);_P=None;_M={}
def api(p):
  q=urllib.request.Request('https://www.bungie.net/Platform'+p,headers={'X-API-Key':K})
  r=json.load(urllib.request.urlopen(q));assert r['ErrorCode']==1,r.get('Message');return r['Response']
def L(name):
  global _P
  if name in _M:return _M[name]
  if os.environ.get('D2DEFS'):_M[name]=json.load(open(os.path.join(os.environ['D2DEFS'],name+'.json')));return _M[name]
  _P=_P or api('/Destiny2/Manifest/')['jsonWorldComponentContentPaths']['en']
  u=_P[name];f=C+u.rsplit('/',1)[-1]
  if not os.path.exists(f):urllib.request.urlretrieve('https://www.bungie.net'+u,f)
  _M[name]=json.load(open(f));return _M[name]
