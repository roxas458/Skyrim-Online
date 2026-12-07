"""Inspect public coordinate data used with our existing raster. Do not execute remote code."""
import json,re,urllib.request
from urllib.parse import urljoin
def read(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"SkyrimOnlineAtlasAudit/1.0"}),timeout=20) as r:
  return r.read(4_000_000).decode("utf-8")
page=read("https://skyrimmap.com/map")
script=re.search(r'src="([^"]*MapApp[^"]*\.js)"',page).group(1)
js=read(urljoin("https://skyrimmap.com",script))
for pattern in [r"contentSize",r"function v\(",r"v=\(",r"lngLat:v\(",r"imageSize",r"function [\w$]+\(e,t,n\)"]:
 for m in list(re.finditer(pattern,js))[:3]:print("PROJECTION",js[max(0,m.start()-80):m.end()+450])
data=json.loads(read("https://skyrimmap.com/data/skyrim.json"))
print("DATA KEYS",list(data), "ROWS",len(data["rows"]))
for row in data["rows"]:
 if len(row)<6:continue
 id,name,kind,x,y,hold=row[:6]
 if kind not in ("house","inn","guild-hall","skill-book","treasure-chest","treasure-map","word-wall","stone-of-barenziah","dragon-priest-mask","smelter","blacksmith","alchemist","general-store","jeweler","trainer","follower","marriage","fence","carriage","shrine","cemetery"):
  print("COORD",json.dumps([id,name,kind,x,y,hold],ensure_ascii=False,separators=(",",":")))
