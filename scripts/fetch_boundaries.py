"""Download official geoBoundaries (gbOpen) administrative boundaries for Nigeria.

ADM1 = States, ADM2 = Local Government Areas. Source: https://www.geoboundaries.org
(licence: CC BY 4.0 / ODbL depending on upstream source; see metadata JSON saved alongside).
"""
import json
import os
import urllib.request

OUT = os.path.join(os.path.dirname(__file__), "geo")
os.makedirs(OUT, exist_ok=True)


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "we-rise-voices-map-builder"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.read()


for level in ("ADM1", "ADM2"):
    meta = json.loads(get(f"https://www.geoboundaries.org/api/current/gbOpen/NGA/{level}/"))
    with open(os.path.join(OUT, f"NGA-{level}-meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    url = meta["gjDownloadURL"]
    print(level, "->", url)
    data = get(url)
    with open(os.path.join(OUT, f"NGA-{level}.geojson"), "wb") as f:
        f.write(data)
    print("  saved", len(data), "bytes")
