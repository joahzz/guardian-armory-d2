# Downloads Bungie manifest tables on demand, cached in .cache/
import json,os,urllib.request
K=os.environ['D2KEY'];C=os.path.join(os.path.dirname(__file__),'..','.cache')+'/'
os.makedirs(C,exist_ok=True);_P=None;_M={}
def _paths():
  global _P
  if _P is None:
    q=urllib.request.Request('https://www.bungie.net/Platform/Destiny2/Manifest/',headers={'X-API-Key':K})
    _P=json.load(urllib.request.urlopen(q))['Response']['jsonWorldComponentContentPaths']['en']
  return _P
def L(name):
  if name in _M:return _M[name]
  u=_paths()[name];f=C+u.rsplit('/',1)[-1]
  if not os.path.exists(f):urllib.request.urlretrieve('https://www.bungie.net'+u,f)
  _M[name]=json.load(open(f));return _M[name]
