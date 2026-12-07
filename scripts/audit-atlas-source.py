"""Read public atlas metadata for coordinate alignment. Never execute remote scripts."""
import re
import urllib.request
from urllib.parse import urljoin,urlparse
from html.parser import HTMLParser
class Page(HTMLParser):
 def __init__(self):
  super().__init__();self.scripts=[];self.links=[];self.inscript=False;self.inline=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=="script":
   if a.get("src"):self.scripts.append(a["src"])
   else:self.inscript=True
  if tag in ("link","a","img") and a.get("href",a.get("src")):self.links.append(a.get("href",a.get("src")))
 def handle_endtag(self,tag):
  if tag=="script":self.inscript=False
 def handle_data(self,d):
  if self.inscript:self.inline.append(d)
def read(url):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"SkyrimOnlineAtlasAudit/1.0"}),timeout=15) as r:
   if urlparse(r.url).hostname not in ("skyrimmap.ru","www.skyrimmap.ru","skyrimmap.com","www.skyrimmap.com"):return ""
   data=r.read(3_000_000).decode("utf-8",errors="replace")
   print("FETCH",url,r.status,len(data),flush=True);return data
 except Exception as e:
  print("UNAVAILABLE",url,str(e),flush=True);return ""
def inspect(url,data):
 print("FILE",url,len(data))
 for pattern in [r"(?i)riverwood|Ривервуд",r"(?i)(?:maxbounds|imagebounds|crs\.simple|imageoverlay|tilelayer|worldbounds)",r"(?i)(?:[\w/.-]+\.json)(?:\?[^\s\"']*)?",r"(?i)7168|5888"]:
  matches=list(re.finditer(pattern,data))
  for m in matches[:5]:print("MATCH",repr(data[max(0,m.start()-120):min(len(data),m.end()+150)]))
for url in ("https://skyrimmap.ru/","https://skyrimmap.com/map"):
 html=read(url);p=Page();p.feed(html)
 print("SCRIPTS",p.scripts);print("LINKS",[x for x in p.links if re.search(r"\.json|\.jpg|\.png|\.webp|download",x,re.I)][:30])
 inspect(url,html)
 for inline in p.inline:
  if len(inline)>40:inspect(url+"#inline",inline)
 candidates=[]
 for script in p.scripts:
  u=urljoin(url,script)
  if urlparse(u).hostname==urlparse(url).hostname and u not in candidates:candidates.append(u)
 for u in candidates[:12]:
  data=read(u);inspect(u,data)
  for match in re.findall(r'["\x27]([^"\x27]+\.json)["\x27]',data):
   if len(match)<120:
    j=urljoin(u,match)
    if urlparse(j).hostname==urlparse(url).hostname and j not in candidates:
     candidates.append(j)
 for u in candidates[12:20]:
  data=read(u);inspect(u,data)
